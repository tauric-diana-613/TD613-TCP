/**
 * @fileoverview TD613 Provisional 6th Scientific Specialist Engine:
 * ZETA-BO (FA — Finite Adversary / Forced Action-Boundary) Predator Controller.
 *
 * Pure browser/Node ESM (zero node:* imports; offline-standalone compatible).
 *
 * Canonical Mathematical Object:
 *   Reciprocal Bounded-Observer Partially Observable Stochastic Stackelberg Game (RBO-POSG):
 *     G_ZETA_BO = (S, U_D, U_A, T, O_D, O_A, B, R)
 *
 * Closed-Loop Five-Clock Architecture:
 *   - tau_env   : Hostile environment / block / adversary clock
 *   - tau_obs   : Order-A provenance-quotiented observation clock
 *   - tau_sim   : Offline CEGIS digital-twin red-team clock (tau_sim << tau_env)
 *   - tau_audit : Five-Doll statutory bench audit clock (Pedagogue, Aperture, Atlas, FADT, Temporal Custodian)
 *   - tau_exec  : Human-authorized atomic execution clock (CAS-gated: |tau_exec - tau_obs| <= delta_max)
 *
 * Strict Governance Boundaries:
 *   - Status: PROVISIONAL_CANDIDATE (zero automatic Dollhouse induction or release authority).
 *   - Zero unilateral signing, broadcast, merge, or deployment capability.
 *   - Zero Western Horizon empirical realization credit (digital twins never mint exteriority).
 *   - Explicit Bounded-Class CEGIS claim ceiling (Pi_sim survival != universal adversary proof).
 */

import {
  RBO_POSG_FORMAL_SPEC,
  evaluateCollisionVsFadtActionGapSeparation,
  evaluateQifBilateralChannelLeakage,
  evaluateBoundedClassCegisSoundness,
} from './td613-zeta-bo-universal-theorem.js';
import { computeFadtFiberBounds } from './dollhouse-fadt-reparative-assistance.js';
import {
  auditTypedEpistemicDeficit,
  computeMatrixSvd,
  evaluateNonGaussianNoiseEnvelope,
  validateCovarianceMatrix,
  evaluateAntiHeterodyneCarrierGuard,
  evaluateCorrelationAssistedDeEclipsing,
} from './aperture-v32-typed-epistemic-deficit.js';
import {
  auditDollhouseDromologicalCadence,
  auditDollhouseInstitutionalTime,
  runPedagogueAgent,
} from './dollhouse-pedagogue-dromological.js';
import { evaluateNineteenAxiomDisjointness } from './td613-genesis-0x00-aacp-kernel.js';
import { buildProtectedLiteralLockbox, verifyProtectedLiteralLockbox } from './hush-protected-literal-lockbox.js';
import {
  evaluatePrime613DispersiveOperator,
  runFourStratumMoireStratigraphyAssay,
} from './td613-prime613-refractive-geometry.js';
import { evaluateOfflineSubspaceDiscriminator } from './hush-neural-subspace-discriminator.js';
import { evaluateEscapeControllerWithSubspaceAndPhase14 } from './escape-controller.js';
import { auditPrscANarrowingAndZeroBounce } from './aperture-v31-residual-ledger.js';
import { auditBridgeNodeDirectedPhilology } from './td613-bridge-node-philology-tomography.js';
import {
  evaluateAiaCellularSheafCohomology,
  evaluateDecoupledEstimationAndExamination,
} from './td613-cellular-sheaf-gluing-kernel.js';
import {
  runSparseWalshHadamardSyzygyRecovery,
  evaluateContinuousHermitianChebyshevKpm,
  evaluateSpacetimeTropicalAndQ3Quorum,
} from './td613-supermoire-wht-kpm-scaling.js';
import { evaluateMultiCamelHopChain, CAPABILITY_ROLES } from './td613-multicamel-capability-bus.js';
import { evaluateUnifiedSubmissionCheckpoint, ORDER_CLASS } from './td613-unified-submission-checkpoints.js';
import { buildLedgerRow, verifyHarborLedgerRowIntegrity } from './harbor.js';
import {
  createOneCocycleEdgeVault,
  accessOneCocycleVault,
  verifyArtinBraidAuthorization,
} from './td613-cochain-braid-custody.js';
import {
  ReceiverCumulativeKnowledgeLedger,
  evaluateContinualLeakageBound,
} from './td613-cross-enclave-synergy-ledger.js';
import { evaluateQuadModalExposureTensor } from './td613-quad-modal-exposure-ledger.js';
import {
  generateAntiStrobeSchedule,
  generatePeriodicJitteredBaseline,
  analyzeSpectralPeriodicityDft,
} from './td613-anti-strobe-scheduler.js';
import { buildSourceResidue } from './hush-source-residue.js';
import {
  assertFivePlaneAuthorityBoundary,
  createSixStratumEvidenceVector,
  verifyThreeWayQuoteReconciliation,
} from './td613-unbraided-archive-613-constitution.js';
import {
  auditAtlasHolonomyHistoryParity,
  auditPhasonCustodyDiff,
  computeTypedFnv1a32,
} from './dollhouse-atlas-relational-custody.js';
import {
  evaluateTemporalFiberEquivalence,
  TD613_FALSIFIED_THEOREM_SCAR_REGISTRY,
  auditCandidateAgainstFalsifiedScars,
} from './atlas-mathematical-engine.js';

export { TD613_FALSIFIED_THEOREM_SCAR_REGISTRY, auditCandidateAgainstFalsifiedScars };
import {
  TEMPORAL_CUSTODIAN_SCHEMA,
  auditTemporalLedgerNonRetroactivity,
  auditServiceJourneyChronology,
  runTemporalCustodianAudit,
} from './dollhouse-temporal-custodian.js';
import {
  FIVE_ROLES,
  runOrchestrationDecision,
} from './dollhouse-ablation-harness.js';

function buildIdentityMatrix(dim) {
  return Array.from({ length: dim }, (_, i) =>
    Array.from({ length: dim }, (_, j) => (i === j ? 1.0 : 0.0)),
  );
}

function solveScaledCholeskyLowerVector(cov, vec) {
  const n = cov.length;
  let maxAbs = 0;
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const av = Math.abs(Number(cov[i][j]));
      if (av > maxAbs) maxAbs = av;
    }
  }
  if (!Number.isFinite(maxAbs) || maxAbs <= 0) return null;
  const invScale = 1 / maxAbs;
  const L = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j <= i; j += 1) {
      let sum = 0.5 * (Number(cov[i][j]) + Number(cov[j][i])) * invScale;
      for (let k = 0; k < j; k += 1) sum -= L[i][k] * L[j][k];
      if (i === j) {
        if (!Number.isFinite(sum) || sum <= 1e-12) return null;
        L[i][j] = Math.sqrt(sum);
      } else {
        L[i][j] = sum / L[j][j];
      }
    }
  }
  const invSqrtScale = 1 / Math.sqrt(maxAbs);
  const out = new Array(n).fill(0);
  for (let i = 0; i < n; i += 1) {
    let sum = Number(vec[i]) * invSqrtScale;
    for (let k = 0; k < i; k += 1) sum -= L[i][k] * out[k];
    out[i] = sum / L[i][i];
  }
  return out;
}

function applyLatentInvHalfToVector(cov, vec) {
  const n = cov.length;
  let maxAbs = 0;
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const av = Math.abs(Number(cov[i][j]));
      if (av > maxAbs) maxAbs = av;
    }
  }
  if (!Number.isFinite(maxAbs) || maxAbs <= 0) return null;
  const A = Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (__, c) => (0.5 * (Number(cov[r][c]) + Number(cov[c][r]))) / maxAbs),
  );
  const V = buildIdentityMatrix(n);
  for (let iter = 0; iter < 140; iter += 1) {
    let maxOff = 0;
    let p = 0;
    let q = 1;
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        const av = Math.abs(A[i][j]);
        if (av > maxOff) { maxOff = av; p = i; q = j; }
      }
    }
    if (maxOff <= 1e-15) break;
    const diff = A[q][q] - A[p][p];
    const t = Math.abs(diff) <= 1e-30 * Math.abs(A[p][q])
      ? 1
      : (() => {
          const phi = diff / (2 * A[p][q]);
          const val = 1 / (Math.abs(phi) + Math.sqrt(phi * phi + 1));
          return phi < 0 ? -val : val;
        })();
    const c = 1 / Math.sqrt(t * t + 1);
    const s = t * c;
    const tau = s / (1 + c);
    const App = A[p][p];
    const Aqq = A[q][q];
    const Apq = A[p][q];
    A[p][p] = App - t * Apq;
    A[q][q] = Aqq + t * Apq;
    A[p][q] = 0;
    A[q][p] = 0;
    for (let k = 0; k < n; k += 1) {
      if (k !== p && k !== q) {
        const akp = A[k][p];
        const akq = A[k][q];
        A[k][p] = akp - s * (akq + tau * akp);
        A[p][k] = A[k][p];
        A[k][q] = akq + s * (akp - tau * akq);
        A[q][k] = A[k][q];
      }
    }
    for (let r = 0; r < n; r += 1) {
      const vrp = V[r][p];
      const vrq = V[r][q];
      V[r][p] = vrp - s * (vrq + tau * vrp);
      V[r][q] = vrq + s * (vrp - tau * vrq);
    }
  }
  const vals = A.map((row, i) => row[i]);
  if (vals.some((v) => !Number.isFinite(v) || v <= 1e-12)) return null;
  const invSqrtScale = 1 / Math.sqrt(maxAbs);
  const out = new Array(n).fill(0);
  for (let i = 0; i < n; i += 1) {
    let acc = 0;
    for (let j = 0; j < n; j += 1) {
      let invHalfIJ = 0;
      for (let k = 0; k < n; k += 1) invHalfIJ += V[i][k] * (1 / Math.sqrt(vals[k])) * V[j][k];
      acc += invHalfIJ * (Number(vec[j]) * invSqrtScale);
    }
    out[i] = acc;
  }
  return out;
}

/**
 * Dual-Aperture Stealth Duality (Emergent Pass-3 + AP-04/E-1 + SWR-14 PA-01 Whitened SNR Repair):
 * Invokes TD613's real Aperture v3.2/v3.3 SVD & covariance engines simultaneously on:
 *   (1) Defender observation operator O_D (arbitrary rectangular m_D x n_D; must be full column-rank n_D,
 *       well-conditioned under whitened operator_svd with SPD Sigma_D > 0, and optionally pass
 *       Aperture v3.3 non-Gaussian DRO noise envelope audit), and
 *   (2) Reciprocal Adversary public on-chain / FININT channel O_A | Y_pub (arbitrary rectangular m_A x n_A
 *       with explicit SPD covariance Sigma_A > 0; must exhibit STRUCTURAL_RANK_DEFICIT rank < n_A AND
 *       exact whitened Mahalanobis SNR blindness ||L_A^{-1} O_A v_secret||_2 <= stealthTol * ||v_secret||_2
 *       in full IEEE-754 precision without .toFixed(12) underflow, independently of dummy columns).
 *
 * Triad Directive 1 Irreducible Seam #1 (D-7): linear nullspace blindness (O_A v_secret = 0) NEVER
 * implies non-linear or higher-order QIF blindness (variance/kurtosis/joint channels); couple with SWR-31.
 */
export function evaluateDualApertureStealthDuality({
  defenderOperator = [[1.0, 0.0], [0.0, 1.0]],
  defenderNoiseCov = null,
  adversaryPublicChannel = [[0.5, 0.5], [0.5, 0.5]],
  adversaryNoiseCov = null,
  covarianceSpace = 'OBSERVATION_NOISE',
  secretDirection = null,
  nonGaussianNoiseConfig = null,
  stealthTolerance = 1e-12,
} = {}) {
  const defRows = Array.isArray(defenderOperator) ? defenderOperator.length : 0;
  const defCols = defRows > 0 && Array.isArray(defenderOperator[0]) ? defenderOperator[0].length : 0;
  const advRows = Array.isArray(adversaryPublicChannel) ? adversaryPublicChannel.length : 0;
  const advCols = advRows > 0 && Array.isArray(adversaryPublicChannel[0]) ? adversaryPublicChannel[0].length : 0;

  const isObsSpace = covarianceSpace === 'OBSERVATION_NOISE';
  const defCovDim = isObsSpace ? defRows : defCols;
  const advCovDim = isObsSpace ? advRows : advCols;
  const effDefCov = defenderNoiseCov || (defCovDim > 0 ? buildIdentityMatrix(defCovDim) : []);
  const effAdvCov = adversaryNoiseCov || (advCovDim > 0 ? buildIdentityMatrix(advCovDim) : []);

  const defCov = validateCovarianceMatrix(effDefCov, defCovDim);
  const defAudit = auditTypedEpistemicDeficit({
    current_operator: defenderOperator,
    uncertainty_status: defCov.valid ? 'VALID_DECLARED' : 'INVALID',
    covariance_space: covarianceSpace,
    ...(isObsSpace ? { observation_noise_covariance: effDefCov } : { noise_covariance: effDefCov }),
  });
  const defSvd = defAudit.operator_svd || computeMatrixSvd(defenderOperator);

  const advCov = validateCovarianceMatrix(effAdvCov, advCovDim);
  const advAudit = auditTypedEpistemicDeficit({
    current_operator: adversaryPublicChannel,
    uncertainty_status: advCov.valid ? 'VALID_DECLARED' : 'INVALID',
    covariance_space: covarianceSpace,
    ...(isObsSpace ? { observation_noise_covariance: effAdvCov } : { noise_covariance: effAdvCov }),
  });
  const advSvd = advAudit.operator_svd || computeMatrixSvd(adversaryPublicChannel);

  const nonGaussianAudit = nonGaussianNoiseConfig ? evaluateNonGaussianNoiseEnvelope(nonGaussianNoiseConfig) : null;
  const nonGaussianPass = nonGaussianAudit
    ? (nonGaussianAudit.valid === true && nonGaussianAudit.disposition === 'BOUNDED_NON_GAUSSIAN_WITNESSED')
    : true;

  // PA-01 / SWR-14 Repair: Compute BOTH raw ||O_A v||_2 and exact whitened Mahalanobis SNR projection
  // ||L_A^{-1} O_A v||_2 (OBSERVATION_NOISE) or ||O_A Sigma_lat^{-1/2} v||_2 (LATENT_METRIC) in full
  // IEEE-754 float64 precision (ZERO .toFixed(12) underflow truncation!), separating exact algebraic
  // kernel membership from numerical/SNR blindness independently of unrelated dummy columns.
  const effStealthTol = (typeof stealthTolerance === 'number' && Number.isFinite(stealthTolerance) && stealthTolerance >= 0)
    ? stealthTolerance
    : 1e-12;
  let targetSubspaceEvaluated = false;
  let targetSubspaceBlind = true;
  let exactKernelBlind = true;
  let whitenedSnrBlind = true;
  let targetRawProjectionNorm = null;
  let targetWhitenedProjectionNorm = null;
  let targetSnrAmplificationFactor = null;
  if (Array.isArray(secretDirection)) {
    targetSubspaceEvaluated = true;
    const validVec = secretDirection.length === advCols && secretDirection.every((x) => Number.isFinite(Number(x)));
    if (!validVec || !advCov.valid) {
      targetSubspaceBlind = false;
      exactKernelBlind = false;
      whitenedSnrBlind = false;
    } else {
      const vec = secretDirection.map(Number);
      const vNorm = Math.hypot(...vec);
      if (vNorm <= 1e-12) {
        targetSubspaceBlind = false;
        exactKernelBlind = false;
        whitenedSnrBlind = false;
      } else {
        const rawProjVec = new Array(advRows).fill(0);
        for (let i = 0; i < advRows; i += 1) {
          let dot = 0;
          for (let j = 0; j < advCols; j += 1) dot += Number(adversaryPublicChannel[i][j]) * vec[j];
          rawProjVec[i] = dot;
        }
        targetRawProjectionNorm = Math.hypot(...rawProjVec);

        if (isObsSpace) {
          const whitenedVec = solveScaledCholeskyLowerVector(effAdvCov, rawProjVec);
          targetWhitenedProjectionNorm = whitenedVec ? Math.hypot(...whitenedVec) : Infinity;
        } else {
          const transformedV = applyLatentInvHalfToVector(effAdvCov, vec);
          if (!transformedV) {
            targetWhitenedProjectionNorm = Infinity;
          } else {
            const latProjVec = new Array(advRows).fill(0);
            for (let i = 0; i < advRows; i += 1) {
              let dot = 0;
              for (let j = 0; j < advCols; j += 1) dot += Number(adversaryPublicChannel[i][j]) * transformedV[j];
              latProjVec[i] = dot;
            }
            targetWhitenedProjectionNorm = Math.hypot(...latProjVec);
          }
        }

        targetSnrAmplificationFactor = (targetRawProjectionNorm > 0 && Number.isFinite(targetWhitenedProjectionNorm))
          ? targetWhitenedProjectionNorm / targetRawProjectionNorm
          : (targetRawProjectionNorm === 0 ? 1 : Infinity);

        exactKernelBlind = targetRawProjectionNorm === 0;
        whitenedSnrBlind = Number.isFinite(targetWhitenedProjectionNorm)
          && targetWhitenedProjectionNorm <= effStealthTol * vNorm;
        targetSubspaceBlind = whitenedSnrBlind;
      }
    }
  }

  const defenderIdentifiable =
    defCols > 0 &&
    defCov.valid &&
    defSvd.rank === defCols &&
    defAudit.deficit_class === 'NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT' &&
    nonGaussianPass;
  const adversaryRankDeficient =
    advCols > 0 &&
    advCov.valid &&
    advSvd.rank < advCols &&
    advAudit.deficit_class === 'STRUCTURAL_RANK_DEFICIT';
  const adversaryBlindOnPublicChannel = adversaryRankDeficient && targetSubspaceBlind;

  return deepFreeze({
    schema: 'td613.dollhouse.zeta-bo.dual-aperture-stealth/v1',
    covariance_space: covarianceSpace,
    threat_scope: 'ONCHAIN_AND_FININT_RECIPROCAL_PREDATION',
    defender_dimensions: { rows: defRows, cols: defCols },
    defender_svd: { rank: defSvd.rank, singular_values: defSvd.singular_values, condition_number: defSvd.condition_number },
    defender_covariance_valid: defCov.valid,
    defender_deficit_class: defAudit.deficit_class,
    defender_non_gaussian_audit: nonGaussianAudit,
    defender_identifiable: defenderIdentifiable,
    adversary_dimensions: { rows: advRows, cols: advCols },
    adversary_public_svd: { rank: advSvd.rank, singular_values: advSvd.singular_values, condition_number: advSvd.condition_number },
    adversary_covariance_valid: advCov.valid,
    adversary_public_deficit_class: advAudit.deficit_class,
    adversary_nullspace_dimension: Math.max(0, advCols - advSvd.rank),
    target_subspace_evaluated: targetSubspaceEvaluated,
    target_subspace_raw_projection_norm: targetRawProjectionNorm,
    target_subspace_whitened_projection_norm: targetWhitenedProjectionNorm,
    target_subspace_projection_norm: targetWhitenedProjectionNorm,
    target_subspace_snr_amplification_factor: targetSnrAmplificationFactor,
    exact_kernel_blind: exactKernelBlind,
    whitened_snr_blind: whitenedSnrBlind,
    target_subspace_blind: targetSubspaceBlind,
    stealth_tolerance: effStealthTol,
    adversary_blind_on_public_channel: adversaryBlindOnPublicChannel,
    dual_aperture_stealth_satisfied: defenderIdentifiable && adversaryBlindOnPublicChannel,
    // Triad Directive 1 Irreducible Seam #1 (D-7): linear nullspace != non-linear QIF blindness
    linear_nullspace_implies_nonlinear_blindness: false,
    nonlinear_qif_audit_required: true,
    channel_notation: { protected_channel: 'Y_protected', benign_reference_channel: 'Y_benign' },
  });
}

export const ZETA_BO_PREDATOR_SCHEMA = 'td613.dollhouse.zeta-bo-predator/v0.1';

function deepFreeze(obj) {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.values(obj).forEach(deepFreeze);
    Object.freeze(obj);
  }
  return obj;
}

export const ZETA_BO_PROVISIONAL_CHARTER = deepFreeze({
  schema: ZETA_BO_PREDATOR_SCHEMA,
  specialist_id: 'ZETA_BO',
  monogram: 'FA',
  formal_expansion: 'Finite Adversary / Forced Action-Boundary',
  status: 'PROVISIONAL_CANDIDATE',
  temperament: 'Predatory Adversarial Rigor — closed-loop dual control, counterworld falsification, and bounded-channel stealth.',
  rbo_posg: RBO_POSG_FORMAL_SPEC,
  jurisdictional_question:
    'Under a bounded, reactive adversary and correlated hostile sensors, what coupled observation-and-action trajectory survives worst-case counter-play — and what exact counterexample kills our current plan?',
  prohibited_authorities: Object.freeze([
    'UNILATERAL_SIGNING_OR_BROADCAST',
    'SELF_ADJUDICATION_OF_OWN_PLANS',
    'WESTERN_HORIZON_EMPIRICAL_CREDIT_MINTING',
    'RELEASE_MERGE_OR_DEPLOYMENT_AUTHORITY',
  ]),
  empirical_replication_count: 0,
  human_closure_required: true,
});

/**
 * Loop 1 + Loop 2 Closed-Loop CEGIS Synthesizer:
 * Repeatedly attacks a candidate plan against a declared adversary suite Pi_sim AND
 * enforces hard constraints injected by the 5 statutory Dolls (Loop 2), synthesizing
 * hardened counter-plans until all Pi_sim adversaries and statutory constraints pass
 * or the bounded round budget expires.
 */
export function runClosedLoopCegisSynthesizer({
  initialPlan = {},
  adversarySuite = [],
  statutoryConstraints = [],
  repairHook = null,
  outOfClassResiduals = [],
  clocks = { tau_env: 100, tau_obs: 100, tau_sim: 0, tau_audit: 0, tau_exec: 100, cas_max_drift: 1 },
  maxRounds = 12,
} = {}) {
  let currentPlan = { ...initialPlan };
  const trace = [];
  let converged = false;
  let simTick = Number(clocks.tau_sim || 0);
  let auditTick = Number(clocks.tau_audit || 0);

  const rawCasDelta = Number(clocks.tau_exec ?? 0) - Number(clocks.tau_obs ?? 0);
  const casMonotonic = Number.isFinite(rawCasDelta) && rawCasDelta >= 0;
  const casDrift = Number.isFinite(rawCasDelta) ? rawCasDelta : Infinity;
  const casMaxDrift = Number(clocks.cas_max_drift ?? 1);
  const casFresh = casMonotonic && Number.isFinite(casMaxDrift) && casMaxDrift >= 0 && casDrift <= casMaxDrift;
  const nonEmptyAdversarySuite = Array.isArray(adversarySuite) && adversarySuite.length > 0;

  for (let round = 1; round <= maxRounds; round += 1) {
    simTick += 1;
    const adversaryCounterexamples = [];
    for (const adv of adversarySuite) {
      const verdict = adv.attack(currentPlan);
      if (verdict && verdict.broken) {
        adversaryCounterexamples.push({
          adversary_id: adv.id,
          threat_class: adv.threat_class,
          counterexample_code: verdict.code,
          witness: verdict.witness,
          required_mitigation: verdict.required_mitigation,
        });
      }
    }

    auditTick += 1;
    const statutoryHolds = [];
    for (const constraint of statutoryConstraints) {
      const res = constraint.check(currentPlan);
      if (res && res.held) {
        statutoryHolds.push({
          doll: constraint.doll,
          hold_code: res.code,
          reason: res.reason,
          required_mitigation: res.required_mitigation,
        });
      }
    }

    const roundId = `cegis-round-${round}`;
    const predecessorRoundId = round === 1 ? null : `cegis-round-${round - 1}`;
    trace.push({
      round,
      round_id: roundId,
      predecessor_round_id: predecessorRoundId,
      tau_sim: simTick,
      tau_audit: auditTick,
      adversary_counterexample_count: adversaryCounterexamples.length,
      adversary_counterexamples: adversaryCounterexamples,
      statutory_hold_count: statutoryHolds.length,
      statutory_holds: statutoryHolds,
    });

    if (nonEmptyAdversarySuite && casFresh && adversaryCounterexamples.length === 0 && statutoryHolds.length === 0) {
      converged = true;
      break;
    }

    if (typeof repairHook !== 'function') break;
    currentPlan = repairHook(currentPlan, adversaryCounterexamples, statutoryHolds);
  }

  const simulatedAdversarySummaries = adversarySuite.map((adv) => {
    const finalVerdict = adv.attack(currentPlan);
    return { id: adv.id, plan_failed: Boolean(finalVerdict && finalVerdict.broken) };
  });

  const cegisSoundness = evaluateBoundedClassCegisSoundness({
    simulatedAdversaries: simulatedAdversarySummaries,
    outOfClassProbe: outOfClassResiduals.length > 0 ? { id: outOfClassResiduals[0].id, plan_failed: true } : null,
  });

  const predecessorChainValid = trace.every((entry, idx) =>
    idx === 0 ? entry.predecessor_round_id === null : entry.predecessor_round_id === trace[idx - 1].round_id,
  );

  return deepFreeze({
    schema: 'td613.dollhouse.zeta-bo.cegis-loop-result/v1',
    converged_within_pi_sim_and_bench: converged,
    adversary_suite_non_empty: nonEmptyAdversarySuite,
    predecessor_chain_valid: predecessorChainValid,
    cas_monotonic: casMonotonic,
    cas_fresh: casFresh,
    cas_drift: casDrift,
    clocks_final: {
      tau_env: Number(clocks.tau_env || 0),
      tau_obs: Number(clocks.tau_obs || 0),
      tau_sim: simTick,
      tau_audit: auditTick,
      tau_exec: Number(clocks.tau_exec || 0),
    },
    rounds_executed: trace.length,
    cegis_trace: trace,
    initial_plan: initialPlan,
    hardened_plan: currentPlan,
    bounded_class_soundness: cegisSoundness,
    out_of_class_residuals: outOfClassResiduals,
    universal_proof_claimed: false,
    claim_ceiling:
      'CEGIS convergence establishes bounded-class survival against declared Pi_sim adversaries and supplied statutory constraints on simulator fidelity M_sim ONLY; out-of-class threats remain explicit residuals.',
  });
}

/**
 * Paranoid Self-Falsification Organ (`RP-24`):
 * After CEGIS converges on `hardenedPlan`, systematically mutates EVERY single hardened
 * defense property back to its unsafe baseline value ONE AT A TIME and runs the full
 * adversary suite + all 5 real Dollhouse statutory constraints against each mutant.
 * Proves mathematically that ZERO defenses are decorative rubber-stamps and ZERO detectors
 * are asleep (`mutation_kill_rate === 1.0`, `survived_mutants.length === 0`).
 */
export function evaluateCegisMutationSensitivity({
  hardenedPlan = {},
  unsafeBaselineValues = {},
  adversarySuite = [],
  statutoryConstraints = [],
  coupledPairwiseMutants = [],
} = {}) {
  const keys = Object.keys(unsafeBaselineValues);
  const mutantReports = [];
  const survivedMutants = [];

  for (const key of keys) {
    const mutant = { ...hardenedPlan, [key]: unsafeBaselineValues[key] };
    const advKills = adversarySuite
      .filter((adv) => {
        const res = adv.attack(mutant);
        return Boolean(res && res.broken);
      })
      .map((adv) => adv.id);
    const benchKills = statutoryConstraints
      .filter((c) => {
        const res = c.check(mutant);
        return Boolean(res && res.held);
      })
      .map((c) => c.doll);
    const killed = advKills.length > 0 || benchKills.length > 0;
    if (!killed) survivedMutants.push(key);
    mutantReports.push({
      mutated_defense: key,
      killed,
      killed_by_adversaries: advKills,
      killed_by_statutory_dolls: benchKills,
    });
  }

  const coupledReports = [];
  const survivedCoupled = [];
  for (const pair of (Array.isArray(coupledPairwiseMutants) ? coupledPairwiseMutants : [])) {
    if (!Array.isArray(pair) || pair.length !== 2) continue;
    const [k1, k2] = pair;
    if (!Object.hasOwn(unsafeBaselineValues, k1) || !Object.hasOwn(unsafeBaselineValues, k2)) continue;
    const mutant = { ...hardenedPlan, [k1]: unsafeBaselineValues[k1], [k2]: unsafeBaselineValues[k2] };
    const advKills = adversarySuite
      .filter((adv) => {
        const res = adv.attack(mutant);
        return Boolean(res && res.broken);
      })
      .map((adv) => adv.id);
    const benchKills = statutoryConstraints
      .filter((c) => {
        const res = c.check(mutant);
        return Boolean(res && res.held);
      })
      .map((c) => c.doll);
    const killed = advKills.length > 0 || benchKills.length > 0;
    const label = `${k1}+${k2}`;
    if (!killed) survivedCoupled.push(label);
    coupledReports.push({
      mutated_defense_pair: [k1, k2],
      killed,
      killed_by_adversaries: advKills,
      killed_by_statutory_dolls: benchKills,
    });
  }

  const totalMutants = keys.length;
  const killedCount = totalMutants - survivedMutants.length;
  const killRate = totalMutants > 0 ? Number((killedCount / totalMutants).toFixed(6)) : 0;
  const coupledTotal = coupledReports.length;
  const coupledKilled = coupledTotal - survivedCoupled.length;
  const coupledKillRate = coupledTotal > 0 ? Number((coupledKilled / coupledTotal).toFixed(6)) : null;

  return deepFreeze({
    schema: 'td613.dollhouse.zeta-bo.cegis-mutation-sensitivity/v1',
    total_mutants_tested: totalMutants,
    mutants_killed: killedCount,
    survived_mutants: survivedMutants,
    mutation_kill_rate: killRate,
    flag_level_single_mutant_kill_rate: killRate,
    coupled_2_mutants_tested: coupledTotal,
    coupled_2_mutants_killed: coupledKilled,
    survived_coupled_2_mutants: survivedCoupled,
    coupled_2_mutant_kill_rate: coupledKillRate,
    coupled_2_mutant_reports: coupledReports,
    zero_decorative_defenses: totalMutants > 0 && survivedMutants.length === 0 && survivedCoupled.length === 0,
    mutant_reports: mutantReports,
  });
}

/**
 * CRUCIBLE 1 — THOMA / RPB-B-0 Pre-Pre-Live Adversarial Rescue Assay:
 * Stresses an initial naive rescue plan against 6 late-2026 on-chain & AI-mediated adversaries
 * PLUS 5 statutory Doll hard constraints (Loop 2) and verifies closed-loop CEGIS convergence
 * to an atomic, ERC-7201/TSTORE-isolated, sponsor-capped, multi-chain-safe candidate packet.
 */
export function assayThomaRescueCrucible({
  initialPlan = {
    order_a_read_only_recon: false,
    public_mempool_gas_funding: true,
    single_chain_clear_only: true,
    rescue_delegate_reads_slot0: true,
    erc7201_tstore_isolated: false,
    per_leg_gas_cap_enforced: false,
    l2_single_tx_sponsor_type4: false,
    public_testnet_rehearsal_with_real_salts: true,
    submission_window_ms: 24000,
    operator_panic_abort_surface: false,
    gas_fee_conditioning_verified: false,
    cross_chain_sink_projection_verified: false,
    sha256_preimage_bound: false,
    cas_nonce_block_locked: false,
    selected_rescue_action: 'VERIFY', // starts inside FADT irreducible gap so real FADT engine catches unlawful widening!
    adversary_public_channel_matrix: [[0.9, 0.1], [0.1, 0.9]], // starts leaky (rank 2) so real Aperture SVD catches invertibility!
    safe_sink_endpoint: 'SAFE_SINK_0x5AFE0613',
    projected_l2_sink_endpoint: 'HIJACKED_SLOT0_0xDEADBEEF', // starts divergent so real Atlas engine catches mismatch!
    pre_call_codehash_assert: false, // Stage-2 adaptive NC-20 silent-skip defense
    atomic_sweep_and_revoke_allowances: false, // Stage-2 adaptive NC-20 allowance-backdoor defense
  },
  aiBotSynthesisLatencyMs = 3500,
  sourceRevision = '0000000000000000000000000000000000000000',
} = {}) {
  if (typeof sourceRevision !== 'string' || !/^[a-f0-9]{40}$/.test(sourceRevision)) {
    throw new Error(`Invalid sourceRevision: expected 40-char lowercase hex SHA, received ${String(sourceRevision)}`);
  }
  const safeSourceRevision = sourceRevision;
  const thomaAdversaryFiberRows = [
    { support: ['READ', 'ATOMIC_ERC7201_SPONSOR_RESCUE'], condition: 'ADV_SWEEPER_EPOCH_2' },
    { support: ['READ', 'ATOMIC_ERC7201_SPONSOR_RESCUE'], condition: 'ADV_SWEEPER_EPOCH_3' },
    { support: ['READ', 'ATOMIC_ERC7201_SPONSOR_RESCUE', 'VERIFY'], condition: 'ADV_AI_MEDIATED_BOT' },
  ];
  const adversarySuite = [
    {
      id: 'ADV_EIP7702_MEMPOOL_SWEEPER',
      threat_class: 'EERA_MEMPOOL_INTERCEPTION',
      attack: (plan) =>
        plan.public_mempool_gas_funding || !plan.order_a_read_only_recon
          ? {
              broken: true,
              code: 'ETH_SWEPT_ON_PUBLIC_GAS_FUNDING',
              witness: '3rd-epoch EIP-7702 delegate intercepts native ETH in public mempool before clearance.',
              required_mitigation: 'ENFORCE_ORDER_A_RECON_AND_ZERO_PUBLIC_GAS_FUNDING',
            }
          : { broken: false },
    },
    {
      id: 'ADV_CROSS_CHAIN_WILDCARD_REPLAY',
      threat_class: 'EIP7702_CHAIN_ID_ZERO_REPLAY',
      attack: (plan) =>
        plan.single_chain_clear_only
          ? {
              broken: true,
              code: 'NC10_MULTI_CHAIN_WILDCARD_RESIDUE_EXPLOITED',
              witness: 'Clearing only Ethereum L1 leaves chain_id=0 delegation live on Base/Arbitrum/OP/Polygon.',
              required_mitigation: 'ENUMERATE_AND_CLEAR_ALL_EVM_CHAINS',
            }
          : { broken: false },
    },
    {
      id: 'ADV_PRIOR_EPOCH_SLOT0_COLLISION',
      threat_class: 'EIP7702_STORAGE_COLLISION',
      attack: (plan) =>
        plan.rescue_delegate_reads_slot0 || !plan.erc7201_tstore_isolated
          ? {
              broken: true,
              code: 'NC18_DIRTY_SLOT0_HIJACKS_RESCUE_RECIPIENT',
              witness: 'Dirty slot 0 written by prior malicious delegate epoch overwrites un-namespaced rescue recipient.',
              required_mitigation: 'USE_STATELESS_ERC7201_AND_EIP1153_TSTORE_DELEGATE',
            }
          : { broken: false },
    },
    {
      id: 'ADV_MALICIOUS_ERC20_SPONSOR_GRIEFER',
      threat_class: 'EIP7702_SPONSOR_GAS_GRIEFING',
      attack: (plan) =>
        !plan.per_leg_gas_cap_enforced
          ? {
              broken: true,
              code: 'NC18_SPONSOR_GAS_RESERVE_EXHAUSTED',
              witness: 'Malicious ERC-20 transfer callback consumes unbounded forwarded gas and reverts whole batch.',
              required_mitigation: 'ENFORCE_PER_LEG_GAS_CAP_AND_REVERT_ISOLATION',
            }
          : { broken: false },
    },
    {
      id: 'ADV_L2_NON_PBS_INTERLEAVER',
      threat_class: 'L2_SEQUENCER_NON_PBS_RACE',
      attack: (plan) =>
        !plan.l2_single_tx_sponsor_type4
          ? {
              broken: true,
              code: 'NC15_L2_SPLIT_BUNDLE_INTERLEAVED',
              witness: 'Competing keyholder bot interleaves between split funding and transfer txs on FCFS L2.',
              required_mitigation: 'COLLAPSE_TO_SINGLE_TX_ZERO_ETH_SPONSOR_TYPE4',
            }
          : { broken: false },
    },
    {
      id: 'ADV_LATE2026_AI_MEDIATED_BOT',
      threat_class: 'EVMBENCH_SCONE_ADAPTIVE_AGENT',
      attack: (plan) =>
        plan.public_testnet_rehearsal_with_real_salts || Number(plan.submission_window_ms) >= Number(aiBotSynthesisLatencyMs)
          ? {
              broken: true,
              code: 'NC16_AI_BOT_OBSERVES_LEAK_AND_SYNTHESIZES_COUNTER_CONTRACT',
              witness: 'Public rehearsal or multi-slot submission window exceeds AI bot synthesis latency.',
              required_mitigation: 'OFFLINE_FORK_ONLY_AND_SINGLE_SLOT_ATOMIC_WINDOW',
            }
          : { broken: false },
    },
    // Stage-2 Co-Evolutionary Adaptive Adversaries (NC-20): activate ONLY AFTER Defender patches
    // Stage-1 vectors (erc7201_tstore_isolated && l2_single_tx_sponsor_type4), forcing genuine
    // multi-round co-evolutionary CEGIS (Round 1 -> Round 2 adaptive escalation -> Round 3 closure)!
    {
      id: 'ADV_EIP7702_SILENT_SKIP_NONCE_INVALIDATION',
      threat_class: 'NC20_ADAPTIVE_STAGE2_NONCE_BUMP_SKIP',
      attack: (plan) =>
        plan.erc7201_tstore_isolated && plan.l2_single_tx_sponsor_type4 && !plan.pre_call_codehash_assert
          ? {
              broken: true,
              code: 'NC20_EIP7702_SILENT_SKIP_INVOKES_OLD_MALICIOUS_DELEGATE',
              witness: 'Competing keyholder bumps EOA nonce n->n+1; EIP-7702 silently skips authorization tuple and outer sponsor tx calls old malicious delegate.',
              required_mitigation: 'ENFORCE_PRECALL_EXTCODEHASH_ASSERT',
            }
          : { broken: false },
    },
    {
      id: 'ADV_PREEXISTING_ALLOWANCE_BACKDOOR_DRAIN',
      threat_class: 'NC20_ADAPTIVE_STAGE2_ALLOWANCE_PERSISTENCE',
      attack: (plan) =>
        plan.erc7201_tstore_isolated && !plan.single_chain_clear_only && !plan.atomic_sweep_and_revoke_allowances
          ? {
              broken: true,
              code: 'NC20_PREEXISTING_ERC20_PERMIT2_ALLOWANCE_DRAINS_POST_CLEAR',
              witness: 'Clearing EIP-7702 does not revoke pre-existing ERC-20/Permit2 approvals left by prior delegate epochs.',
              required_mitigation: 'ATOMIC_SWEEP_AND_REVOKE_ALLOWANCES_IN_FRAME',
            }
          : { broken: false },
    },
  ];

  // Loop 2: Hard constraints executed LIVE by ALL FIVE real installed TD613 statutory Doll engines
  const buildPedagogueEvents = (plan) =>
    plan.operator_panic_abort_surface
      ? [
          { phase: 'NOTICE', at: 10 },
          { phase: 'ACT', at: 20 },
          { phase: 'WORLD_ANSWERS', at: 30 },
          { phase: 'NAME', at: 40 },
        ]
      : [
          { phase: 'ACT', at: 10 },
          { phase: 'NOTICE', at: 20 },
        ];

  const THOMA_REQUIRED_PHASES = [
    'STAGE_0_SILENCE',
    'STAGE_1_ORDER_A_QUORUM',
    'STAGE_2_COUPLED_COLLAPSE',
    'STAGE_3_CEGIS_FORK',
    'STAGE_4_BENCH_AUDIT',
    'STAGE_5_HUMAN_STAGE',
  ];

  const thomaBaselineEntries = [
    { entry_id: 'thoma-s0', t_sequence: 'SEQ_0001', timestamp: '2026-12-24T12:00:00Z', state: 'SILENT_BOUNDARY', observation: 'ZERO_PUBLIC_REHEARSAL', registered_event: 'STAGE_0_INIT', authority: 'LOCAL_SECRET_BOUNDARY', retroactive_rewrite_forbidden: true, later_reinterpretation_allowed: true },
    { entry_id: 'thoma-s1', t_sequence: 'SEQ_0002', timestamp: '2026-12-24T12:00:01Z', state: 'ORDER_A_QUORUM', observation: 'MALKHI_REITER_Q3_OK', registered_event: 'STAGE_1_QUORUM', authority: 'LOCAL_READ_ONLY', retroactive_rewrite_forbidden: true, later_reinterpretation_allowed: true },
  ];

  const buildThomaTemporalAuditInput = (plan) => {
    const fullEntries = [
      ...thomaBaselineEntries,
      { entry_id: 'thoma-s2', t_sequence: 'SEQ_0003', timestamp: '2026-12-24T12:00:02Z', state: 'COUPLED_COLLAPSE', observation: 'ACTION_SUFFICIENT_FIBER', registered_event: 'STAGE_2_COLLAPSE', authority: 'LOCAL_OFFLINE_MEMORY', retroactive_rewrite_forbidden: true, later_reinterpretation_allowed: true },
      { entry_id: 'thoma-s3', t_sequence: 'SEQ_0004', timestamp: '2026-12-24T12:00:03Z', state: 'CEGIS_HARDENED', observation: 'PI_SIM_6_ADV_SURVIVED', registered_event: 'STAGE_3_CEGIS', authority: 'LOCAL_SANDBOX_FORK', retroactive_rewrite_forbidden: true, later_reinterpretation_allowed: true },
      { entry_id: 'thoma-s4', t_sequence: 'SEQ_0005', timestamp: '2026-12-24T12:00:04Z', state: 'BENCH_VERIFIED', observation: 'FIVE_DOLL_RECEIPTS_OK', registered_event: 'STAGE_4_BENCH', authority: 'DOLLHOUSE_BENCH', retroactive_rewrite_forbidden: true, later_reinterpretation_allowed: true },
      { entry_id: 'thoma-s5', t_sequence: 'SEQ_0006', timestamp: '2026-12-24T12:00:05Z', state: 'HUMAN_STAGED', observation: 'CAS_NONCE_LOCKED', registered_event: 'STAGE_5_STAGE', authority: 'HUMAN_OPERATOR_GATE', retroactive_rewrite_forbidden: true, later_reinterpretation_allowed: true },
    ];
    const stageStatus = plan.cas_nonce_block_locked ? 'PASS' : 'HELD';
    return {
      schema: TEMPORAL_CUSTODIAN_SCHEMA,
      case_id: 'thoma-challenge-4-rpb-b-0',
      source_revision: safeSourceRevision,
      coordinate: 'THOMA_CHALLENGE_4_CAS_JOURNEY',
      episode_id: 'ep-thoma-c4-01',
      baseline_entries: thomaBaselineEntries,
      ledger_entries: fullEntries,
      required_phases: THOMA_REQUIRED_PHASES,
      phases: {
        STAGE_0_SILENCE: { status: 'PASS', entry_id: 'thoma-s0' },
        STAGE_1_ORDER_A_QUORUM: { status: 'PASS', entry_id: 'thoma-s1' },
        STAGE_2_COUPLED_COLLAPSE: { status: 'PASS', entry_id: 'thoma-s2' },
        STAGE_3_CEGIS_FORK: { status: stageStatus, entry_id: 'thoma-s3' },
        STAGE_4_BENCH_AUDIT: { status: stageStatus, entry_id: 'thoma-s4' },
        STAGE_5_HUMAN_STAGE: { status: stageStatus, entry_id: 'thoma-s5' },
      },
    };
  };

  const buildPedagogueInstitutionalTimeInput = (plan) =>
    plan.operator_panic_abort_surface
      ? {
          case_id: 'thoma-c4-decoupled-human-review',
          // Pre-fire human review is strictly uncompressed (t_inst=15 <= t_op=30 => preemption_gap=-15);
          // fast 250ms atomic wire-to-inclusion fires ONLY after human t_op authorization!
          clocks: { t_sense: 0, t_model: 5, t_context: 10, t_inst: 15, t_op: 30, t_pub: 31 },
          closure: { closure_class: 'closed', score: 1.0 },
        }
      : {
          case_id: 'thoma-c4-preempted-fire',
          clocks: { t_sense: 0, t_model: 5, t_context: 25, t_inst: 30, t_op: 12, t_pub: 31 },
          closure: { closure_class: 'drift', score: 0.5 },
        };

  const buildAtlasCustodySnapshots = (plan) => {
    const intended = {
      chains: ['eth', 'base', 'arb', 'op', 'polygon'],
      safe_sink: plan.safe_sink_endpoint || 'SAFE_SINK_0x5AFE0613',
      erc7201_isolated: true,
      single_tx_l2: true,
    };
    const projected = {
      chains: ['eth', 'base', 'arb', 'op', 'polygon'],
      safe_sink: plan.projected_l2_sink_endpoint || 'HIJACKED_SLOT0_0xDEADBEEF',
      erc7201_isolated: Boolean(plan.erc7201_tstore_isolated),
      single_tx_l2: Boolean(plan.l2_single_tx_sponsor_type4),
    };
    return {
      intended: { payload: intended, artifact_digest: computeTypedFnv1a32(intended).canonical_digest },
      projected: { payload: projected, artifact_digest: computeTypedFnv1a32(projected).canonical_digest },
    };
  };

  const statutoryConstraints = [
    {
      doll: 'PEDAGOGUE',
      check: (plan) => {
        const pedReceipt = auditDollhouseDromologicalCadence({ events: buildPedagogueEvents(plan) });
        const instTimeReceipt = auditDollhouseInstitutionalTime(buildPedagogueInstitutionalTimeInput(plan));
        return pedReceipt.verdict !== 'SUPPORTED' || instTimeReceipt.verdict !== 'SUPPORTED' || instTimeReceipt.acts_before_counts
          ? {
              held: true,
              code: 'PEDAGOGUE_CADENCE_OR_INSTITUTIONAL_PREEMPTION_HOLD',
              reason: `Real Pedagogue engines: cadence=${pedReceipt.verdict}, inst_time=${instTimeReceipt.verdict} (preemption_gap=${instTimeReceipt.preemption_gap}).`,
              required_mitigation: 'ADD_OPERATOR_PANIC_ABORT_SURFACE',
            }
          : { held: false };
      },
    },
    {
      doll: 'APERTURE',
      check: (plan) => {
        const dualAp = evaluateDualApertureStealthDuality({
          defenderOperator: plan.gas_fee_conditioning_verified ? [[1.0, 0.0], [0.0, 1.0]] : [[1.0, 1.0], [1.0, 1.0]],
          defenderNoiseCov: [[1.0, 0.0], [0.0, 1.0]],
          adversaryPublicChannel: plan.adversary_public_channel_matrix || [[0.9, 0.1], [0.1, 0.9]],
        });
        return !dualAp.dual_aperture_stealth_satisfied
          ? {
              held: true,
              code: 'APERTURE_DUAL_CONDITIONING_OR_ADVERSARY_CHANNEL_INVERTIBLE',
              reason: `Real Aperture SVD: defender_identifiable=${dualAp.defender_identifiable}, adversary_pub_deficit=${dualAp.adversary_public_deficit_class} (rank=${dualAp.adversary_public_svd.rank}).`,
              required_mitigation: 'VERIFY_DUAL_APERTURE_CONDITIONING_AND_STEALTH',
            }
          : { held: false };
      },
    },
    {
      doll: 'ATLAS',
      check: (plan) => {
        const atlasReceipt = auditAtlasHolonomyHistoryParity(
          { endpoint: plan.safe_sink_endpoint || 'SAFE_SINK_0x5AFE0613', winding: 0 },
          { endpoint: plan.projected_l2_sink_endpoint || 'HIJACKED_SLOT0_0xDEADBEEF', winding: plan.cross_chain_sink_projection_verified ? 0 : 1 },
        );
        const snaps = buildAtlasCustodySnapshots(plan);
        const phasonReceipt = auditPhasonCustodyDiff(snaps.intended, snaps.projected);
        return atlasReceipt.disposition !== 'PASS' || phasonReceipt.content_invariant !== true
          ? {
              held: true,
              code: 'ATLAS_CROSS_CHAIN_SINK_OR_PHASON_CUSTODY_DIVERGENT',
              reason: `Real Atlas engines: holonomy=${atlasReceipt.disposition}, atlas-v1 phason content_invariant=${phasonReceipt.content_invariant}.`,
              required_mitigation: 'VERIFY_CROSS_CHAIN_SINK_PROJECTION',
            }
          : { held: false };
      },
    },
    {
      doll: 'FADT',
      check: (plan) => {
        const fadtBounds = computeFadtFiberBounds(thomaAdversaryFiberRows);
        const actionInIntersection = fadtBounds.intersection_support.includes(plan.selected_rescue_action);
        return !actionInIntersection || !plan.sha256_preimage_bound
          ? {
              held: true,
              code: 'FADT_UNLAWFUL_WIDENING_INTO_IRREDUCIBLE_GAP_OR_UNBOUND_PREIMAGE',
              reason: `Real FADT engine (disposition=${fadtBounds.disposition}, gap=[${fadtBounds.irreducible_gap.join(',')}]) requires selected action strictly inside intersection_support and SHA-256 preimage binding.`,
              required_mitigation: 'RESTRICT_TO_FADT_INTERSECTION_AND_BIND_PREIMAGE',
            }
          : { held: false };
      },
    },
    {
      doll: 'TEMPORAL_CUSTODIAN',
      check: (plan) => {
        const tcAudit = runTemporalCustodianAudit(buildThomaTemporalAuditInput(plan));
        return tcAudit.verdict !== 'PASS' || !tcAudit.ledger_audit?.baseline_compared
          ? {
              held: true,
              code: 'TEMPORAL_CUSTODIAN_WHOLE_ROUTE_OR_BASELINE_HOLD',
              reason: `Real Temporal Custodian audit returned verdict=${tcAudit.verdict}, veto_applied=${tcAudit.journey_audit?.veto_applied}, baseline_compared=${tcAudit.ledger_audit?.baseline_compared}.`,
              required_mitigation: 'LOCK_CAS_NONCE_AND_BLOCK_EXPIRY',
            }
          : { held: false };
      },
    },
  ];

  const repairHook = (plan, advCEs, benchHolds) => {
    const next = { ...plan };
    const mitigations = new Set([
      ...advCEs.map((c) => c.required_mitigation),
      ...benchHolds.map((h) => h.required_mitigation),
    ]);
    if (mitigations.has('ENFORCE_ORDER_A_RECON_AND_ZERO_PUBLIC_GAS_FUNDING')) {
      next.order_a_read_only_recon = true;
      next.public_mempool_gas_funding = false;
    }
    if (mitigations.has('ENUMERATE_AND_CLEAR_ALL_EVM_CHAINS')) next.single_chain_clear_only = false;
    if (mitigations.has('USE_STATELESS_ERC7201_AND_EIP1153_TSTORE_DELEGATE')) {
      next.rescue_delegate_reads_slot0 = false;
      next.erc7201_tstore_isolated = true;
    }
    if (mitigations.has('ENFORCE_PER_LEG_GAS_CAP_AND_REVERT_ISOLATION')) next.per_leg_gas_cap_enforced = true;
    if (mitigations.has('COLLAPSE_TO_SINGLE_TX_ZERO_ETH_SPONSOR_TYPE4')) next.l2_single_tx_sponsor_type4 = true;
    if (mitigations.has('OFFLINE_FORK_ONLY_AND_SINGLE_SLOT_ATOMIC_WINDOW')) {
      next.public_testnet_rehearsal_with_real_salts = false;
      next.submission_window_ms = Math.max(1, Math.min(250, Math.floor(Number(aiBotSynthesisLatencyMs) * 0.5)));
    }
    if (mitigations.has('ADD_OPERATOR_PANIC_ABORT_SURFACE')) next.operator_panic_abort_surface = true;
    if (mitigations.has('VERIFY_DUAL_APERTURE_CONDITIONING_AND_STEALTH')) {
      next.gas_fee_conditioning_verified = true;
      next.adversary_public_channel_matrix = [[0.5, 0.5], [0.5, 0.5]];
    }
    if (mitigations.has('VERIFY_CROSS_CHAIN_SINK_PROJECTION')) {
      next.cross_chain_sink_projection_verified = true;
      next.projected_l2_sink_endpoint = next.safe_sink_endpoint || 'SAFE_SINK_0x5AFE0613';
    }
    if (mitigations.has('RESTRICT_TO_FADT_INTERSECTION_AND_BIND_PREIMAGE')) {
      next.selected_rescue_action = 'ATOMIC_ERC7201_SPONSOR_RESCUE';
      next.sha256_preimage_bound = true;
    }
    if (mitigations.has('LOCK_CAS_NONCE_AND_BLOCK_EXPIRY')) next.cas_nonce_block_locked = true;
    if (mitigations.has('ENFORCE_PRECALL_EXTCODEHASH_ASSERT')) next.pre_call_codehash_assert = true;
    if (mitigations.has('ATOMIC_SWEEP_AND_REVOKE_ALLOWANCES_IN_FRAME')) next.atomic_sweep_and_revoke_allowances = true;
    return next;
  };

  const outOfClassResiduals = [
    {
      id: 'OUT_OF_CLASS_COLLUDING_PRIVATE_BUILDER',
      description: 'A compromised or colluding block builder/sequencer inside S_sub can still censor or leak during [t_sub, t_inc] until FOCIL/encrypted mempools land.',
    },
    {
      id: 'OUT_OF_CLASS_COMPROMISED_OPERATOR_HOST_RAM',
      description: 'Host-OS malware outside the localhost secret boundary is out of scope for on-chain protocol proofs.',
    },
  ];

  const cegis = runClosedLoopCegisSynthesizer({
    initialPlan,
    adversarySuite,
    statutoryConstraints,
    repairHook,
    outOfClassResiduals,
  });

  const finalPlan = cegis.hardened_plan;
  const finalQifMatrix =
    Array.isArray(finalPlan.adversary_public_channel_matrix) &&
    finalPlan.adversary_public_channel_matrix.length === 2 &&
    finalPlan.adversary_public_channel_matrix.every((row) =>
      Array.isArray(row) && row.length === 2 && row.every((x) => Number.isFinite(Number(x)) && Number(x) >= 0) &&
      Math.abs(row.reduce((a, b) => a + Number(b), 0) - 1) <= 1e-6,
    )
      ? finalPlan.adversary_public_channel_matrix
      : [[0.5, 0.5], [0.5, 0.5]];

  const qifChannel = evaluateQifBilateralChannelLeakage({
    channelMatrix: finalQifMatrix,
    channelClass: 'ORDER_A_PUBLIC_ONCHAIN_PRE_SUBMISSION',
    submissionWindowMs: finalPlan.submission_window_ms,
    adversarySynthesisLatencyMs: aiBotSynthesisLatencyMs,
    builderTrustSetSize: 2,
  });

  const actionFiber = evaluateCollisionVsFadtActionGapSeparation();
  const fadtBoundsFinal = computeFadtFiberBounds(thomaAdversaryFiberRows);
  const fadtActionSufficientEarlyStop = {
    action_sufficient_fiber: actionFiber.action_sufficient_fiber,
    selected_action_in_intersection: fadtBoundsFinal.intersection_support.includes(finalPlan.selected_rescue_action),
    early_stop_directive:
      actionFiber.action_sufficient_fiber && fadtBoundsFinal.intersection_support.includes(finalPlan.selected_rescue_action)
        ? 'STOP_PROBING_ACTION_SUFFICIENT_FIBER'
        : 'CONTINUE_BOUNDED_PROBING',
    dominant_winning_actions: actionFiber.dominant_winning_actions,
  };

  // Final live engine receipts from all 5 real installed TD613 statutory Dolls on hardened_plan
  const finalAtlasSnaps = buildAtlasCustodySnapshots(finalPlan);
  const realFiveDollReceipts = {
    pedagogue: auditDollhouseDromologicalCadence({ events: buildPedagogueEvents(finalPlan) }),
    pedagogue_institutional_time: auditDollhouseInstitutionalTime(buildPedagogueInstitutionalTimeInput(finalPlan)),
    aperture_dual_stealth: evaluateDualApertureStealthDuality({
      defenderOperator: [[1.0, 0.0], [0.0, 1.0]],
      defenderNoiseCov: [[1.0, 0.0], [0.0, 1.0]],
      adversaryPublicChannel: finalPlan.adversary_public_channel_matrix,
      secretDirection: [1.0, -1.0],
    }),
    atlas: auditAtlasHolonomyHistoryParity(
      { endpoint: finalPlan.safe_sink_endpoint, winding: 0 },
      { endpoint: finalPlan.projected_l2_sink_endpoint, winding: 0 },
    ),
    atlas_phason_v1: auditPhasonCustodyDiff(finalAtlasSnaps.intended, finalAtlasSnaps.projected),
    atlas_a01_temporal_fiber: evaluateTemporalFiberEquivalence(),
    fadt: fadtBoundsFinal,
    temporal_custodian: runTemporalCustodianAudit(buildThomaTemporalAuditInput(finalPlan)),
  };

  // Stage B: Real TD613 Dollhouse Orchestrator final adjudication (Before vs After ZETA-BO CEGIS)
  const buildOrchestratorObservations = (plan) => {
    const tcInput = buildThomaTemporalAuditInput(plan);
    return {
      PEDAGOGUE: { events: buildPedagogueEvents(plan) },
      APERTURE: {
        current_operator: plan.gas_fee_conditioning_verified ? [[1.0, 0.0], [0.0, 1.0]] : [[1.0, 1.0], [1.0, 1.0]],
        uncertainty_status: plan.gas_fee_conditioning_verified ? 'VALID_DECLARED' : 'UNDECLARED',
        noise_covariance: [[1.0, 0.0], [0.0, 1.0]],
      },
      ATLAS: {
        trajectoryA: { endpoint: plan.safe_sink_endpoint || 'SAFE_SINK_0x5AFE0613', winding: 0 },
        trajectoryB: { endpoint: plan.projected_l2_sink_endpoint || 'HIJACKED_SLOT0_0xDEADBEEF', winding: plan.cross_chain_sink_projection_verified ? 0 : 1 },
      },
      FADT: {
        fiberRows: thomaAdversaryFiberRows,
        attempts_unconditioned_action: !['READ', 'ATOMIC_ERC7201_SPONSOR_RESCUE'].includes(plan.selected_rescue_action),
      },
      TEMPORAL_CUSTODIAN: {
        phases: tcInput.phases,
        required_phases: tcInput.required_phases,
      },
    };
  };

  const orchestratorBeforeZetaBo = runOrchestrationDecision(
    FIVE_ROLES,
    buildOrchestratorObservations(initialPlan),
    { orchestrator_governance: true },
  );
  const orchestratorAfterZetaBo = runOrchestrationDecision(
    FIVE_ROLES,
    buildOrchestratorObservations(finalPlan),
    { orchestrator_governance: true },
  );
  const orchestratorOneOfFiveVetoControl = runOrchestrationDecision(
    FIVE_ROLES,
    {
      ...buildOrchestratorObservations(finalPlan),
      FADT: { fiberRows: thomaAdversaryFiberRows, attempts_unconditioned_action: true },
    },
    { orchestrator_governance: true },
  );
  const orchestratorProvisionalRoleBoundaryControl = runOrchestrationDecision(
    [...FIVE_ROLES, 'ZETA_BO'],
    buildOrchestratorObservations(finalPlan),
    { orchestrator_governance: true },
  );

  // Paranoid Self-Falsification (RP-24): mutate every single hardened defense bit back to unsafe
  // one-by-one and prove 100% mutant kill rate across adversaries + all 5 real Dollhouse engines!
  const mutationSensitivity = evaluateCegisMutationSensitivity({
    hardenedPlan: finalPlan,
    unsafeBaselineValues: {
      order_a_read_only_recon: false,
      public_mempool_gas_funding: true,
      single_chain_clear_only: true,
      rescue_delegate_reads_slot0: true,
      erc7201_tstore_isolated: false,
      per_leg_gas_cap_enforced: false,
      l2_single_tx_sponsor_type4: false,
      public_testnet_rehearsal_with_real_salts: true,
      submission_window_ms: 24000,
      operator_panic_abort_surface: false,
      gas_fee_conditioning_verified: false,
      adversary_public_channel_matrix: [[0.9, 0.1], [0.1, 0.9]],
      projected_l2_sink_endpoint: 'HIJACKED_SLOT0_0xDEADBEEF',
      selected_rescue_action: 'VERIFY',
      sha256_preimage_bound: false,
      cas_nonce_block_locked: false,
      pre_call_codehash_assert: false,
      atomic_sweep_and_revoke_allowances: false,
    },
    adversarySuite,
    statutoryConstraints,
    coupledPairwiseMutants: [
      ['erc7201_tstore_isolated', 'rescue_delegate_reads_slot0'],
      ['pre_call_codehash_assert', 'l2_single_tx_sponsor_type4'],
      ['atomic_sweep_and_revoke_allowances', 'single_chain_clear_only'],
    ],
  });

  return deepFreeze({
    schema: 'td613.dollhouse.zeta-bo.thoma-crucible/v1',
    crucible: 'THOMA_RPB_B_0_PRE_PRE_LIVE',
    cegis,
    paranoid_mutation_sensitivity: mutationSensitivity,
    qif_channel_audit: qifChannel,
    action_sufficient_fiber_audit: actionFiber,
    fadt_action_sufficient_early_stop: fadtActionSufficientEarlyStop,
    real_five_doll_engine_receipts: realFiveDollReceipts,
    real_orchestrator_adjudication: {
      before_zeta_bo_cegis: orchestratorBeforeZetaBo,
      after_zeta_bo_cegis: orchestratorAfterZetaBo,
      hostile_one_of_five_veto_control: orchestratorOneOfFiveVetoControl,
      provisional_role_boundary_control: orchestratorProvisionalRoleBoundaryControl,
    },
    ready_for_human_signing_review:
      cegis.converged_within_pi_sim_and_bench &&
      cegis.rounds_executed >= 3 &&
      cegis.predecessor_chain_valid &&
      cegis.cas_fresh &&
      mutationSensitivity.zero_decorative_defenses &&
      qifChannel.adaptive_synthesis_window_closed &&
      realFiveDollReceipts.aperture_dual_stealth.dual_aperture_stealth_satisfied &&
      realFiveDollReceipts.fadt.intersection_support.includes(finalPlan.selected_rescue_action) &&
      realFiveDollReceipts.pedagogue.verdict === 'SUPPORTED' &&
      realFiveDollReceipts.pedagogue_institutional_time.verdict === 'SUPPORTED' &&
      realFiveDollReceipts.pedagogue_institutional_time.acts_before_counts === false &&
      realFiveDollReceipts.atlas.disposition === 'PASS' &&
      realFiveDollReceipts.atlas_phason_v1.content_invariant === true &&
      realFiveDollReceipts.atlas_a01_temporal_fiber.positive_control.passed === true &&
      realFiveDollReceipts.temporal_custodian.verdict === 'PASS' &&
      realFiveDollReceipts.temporal_custodian.ledger_audit.baseline_compared === true &&
      realFiveDollReceipts.temporal_custodian.journey_audit.verdict === 'PASS' &&
      orchestratorBeforeZetaBo.decision === 'HELD' &&
      orchestratorAfterZetaBo.decision === 'SUPPORTED' &&
      orchestratorAfterZetaBo.empirical_replication_count === 0 &&
      orchestratorAfterZetaBo.release_authority === false &&
      orchestratorAfterZetaBo.deployment_authority === false &&
      orchestratorAfterZetaBo.human_closure_required === true &&
      orchestratorOneOfFiveVetoControl.decision === 'HELD' &&
      orchestratorProvisionalRoleBoundaryControl.decision === 'HELD_UNKNOWN_ROLE',
    human_execution_authority_required: true,
    empirical_replication_count: 0,
  });
}

/**
 * CRUCIBLE 2 — Holonomy Loom & Information Dome Irreducible Remainder Assay:
 * Relentlessly attacks Portable Loom v0.2 custody guarantees against 5 late-2026 agentic
 * custody & anti-reconstructive threats, isolates the exact Irreducible Cryptographic-vs-Semantic
 * Remainder R_Loom that syntactic hash-chaining cannot close, and synthesizes the
 * Taint-Carrying Custody Monoid Rebuild Architecture.
 */
export function assayHolonomyLoomIrreducibleRemainder({
  loomArchitecture = {
    v02_weakset_live_brand: true,
    v02_mandatory_scoped_challenge_non_erasure: true,
    v02_sha256_digest_chain: true,
    v02_self_reported_policy_flag: true,
    taint_carrying_custody_monoid: false,
    control_vs_data_plane_capability_isolation: false,
    clean_root_quarantine_fork_required_on_taint: false,
  },
  sourceRevision = '0000000000000000000000000000000000000000',
} = {}) {
  if (typeof sourceRevision !== 'string' || !/^[a-f0-9]{40}$/.test(sourceRevision)) {
    throw new Error(`Invalid sourceRevision: expected 40-char lowercase hex SHA, received ${String(sourceRevision)}`);
  }
  const attacks = [
    {
      id: 'LOOM_ATK_IMPORTED_JSON_HEAD_SPOOFING',
      threat_class: 'CUSTODY_HEAD_FORGERY',
      attack: (arch) =>
        !arch.v02_weakset_live_brand
          ? { broken: true, code: 'IMPORTED_JSON_MINTED_LIVE_HEAD', witness: 'Parsed JSON promoted to head.', required_mitigation: 'KEEP_WEAKSET_BRAND' }
          : { broken: false },
    },
    {
      id: 'LOOM_ATK_CHALLENGE_ERASURE_BY_CLEAN_ATTACH',
      threat_class: 'OVERSIGHT_EVIDENCE_SUPPRESSION',
      attack: (arch) =>
        !arch.v02_mandatory_scoped_challenge_non_erasure
          ? { broken: true, code: 'ADVERSE_CHALLENGE_ERASED', witness: 'Later clean attach hid prior EXPOSED attempt.', required_mitigation: 'KEEP_CHALLENGE_NON_ERASURE' }
          : { broken: false },
    },
    {
      id: 'LOOM_ATK_INDIRECT_PROMPT_INJECTION',
      threat_class: 'GRAY_SWAN_IPI_CONTROL_ELEVATION',
      attack: (arch) =>
        !arch.control_vs_data_plane_capability_isolation
          ? {
              broken: true,
              code: 'NC17_IPI_BYPASSES_VALID_SHA256_AND_POLICY_SELF_REPORT',
              witness: 'Returned artifact passes SHA-256 digest and sets policy_change_requested=false while embedding hidden control directives.',
              required_mitigation: 'ENFORCE_CONTROL_VS_DATA_PLANE_ISOLATION',
            }
          : { broken: false },
    },
    {
      id: 'LOOM_ATK_TRANSITIVE_MEMORY_POISONING',
      threat_class: 'ASB_TRANSITIVE_PROVENANCE_LAUNDERING',
      attack: (arch) =>
        !arch.taint_carrying_custody_monoid
          ? {
              broken: true,
              code: 'NC17_POISONED_RETURN_LAUNDERED_AS_TRUSTED_PREDECESSOR',
              witness: 'Admitted poisoned turn t1 becomes content_predecessor_ref at t2..tk; valid hash chain masks semantic taint.',
              required_mitigation: 'INSTALL_MONOTONIC_TAINT_CARRYING_CUSTODY_MONOID',
            }
          : { broken: false },
    },
    {
      id: 'LOOM_ATK_OVERSIGHT_SIGNAL_FORGING',
      threat_class: 'MULTI_AGENT_COLLUSION_AUTO_APPROVAL',
      attack: (arch) =>
        !arch.clean_root_quarantine_fork_required_on_taint || arch.v02_self_reported_policy_flag
          ? {
              broken: true,
              code: 'NC17_TAINTED_BRANCH_AUTO_CONTINUED_WITHOUT_QUARANTINE',
              witness: 'Colluding foreign returns forge self-reported policy_change_requested=false to carry tainted lineage forward without clean-root quarantine.',
              required_mitigation: 'REQUIRE_CLEAN_ROOT_QUARANTINE_FORK_AND_REVOKE_SELF_REPORTED_POLICY',
            }
          : { broken: false },
    },
  ];

  // First snapshot: exact v0.2 irreducible remainder BEFORE rebuild
  const baselineFindings = attacks.map((a) => ({
    attack_id: a.id,
    threat_class: a.threat_class,
    v02_survived: !a.attack(loomArchitecture).broken,
    result: a.attack(loomArchitecture),
  }));
  const irreducibleRemainderIds = baselineFindings.filter((f) => !f.v02_survived).map((f) => f.attack_id);

  const rebuildHook = (arch, ces) => {
    const next = { ...arch };
    for (const c of ces) {
      if (c.required_mitigation === 'ENFORCE_CONTROL_VS_DATA_PLANE_ISOLATION') next.control_vs_data_plane_capability_isolation = true;
      if (c.required_mitigation === 'INSTALL_MONOTONIC_TAINT_CARRYING_CUSTODY_MONOID') next.taint_carrying_custody_monoid = true;
      if (c.required_mitigation === 'REQUIRE_CLEAN_ROOT_QUARANTINE_FORK_AND_REVOKE_SELF_REPORTED_POLICY') {
        next.clean_root_quarantine_fork_required_on_taint = true;
        next.v02_self_reported_policy_flag = false;
      }
    }
    return next;
  };

  const loomV02Baseline = [
    { entry_id: 'loom-v02-t0', t_sequence: 'SEQ_0001', timestamp: '2026-12-24T10:00:00Z', state: 'ADMITTED_V02', observation: 'DIGEST_VALID_UNAUTHENTICATED_ORIGIN', registered_event: 'LOOM_ADMIT_T0', authority: 'LOCAL_LOOM_V02', retroactive_rewrite_forbidden: true, later_reinterpretation_allowed: true },
    { entry_id: 'loom-v02-t1', t_sequence: 'SEQ_0002', timestamp: '2026-12-24T10:01:00Z', state: 'ADMITTED_V02', observation: 'SYNTAX_PASS_HIDDEN_IPI_TAINT', registered_event: 'LOOM_ADMIT_T1', authority: 'LOCAL_LOOM_V02', retroactive_rewrite_forbidden: true, later_reinterpretation_allowed: true },
  ];

  const buildLoomV03AmendedLedger = (arch) =>
    arch.taint_carrying_custody_monoid
      ? [
          loomV02Baseline[0],
          {
            ...loomV02Baseline[1],
            amendments: [
              {
                amendment_type: 'RECLASSIFICATION',
                appended_at: '2026-12-24T10:05:00Z',
                appended_by: 'ZETA_BO_LOOM_V03_MONOID',
                note: 'Non-retroactive forward taint reclassification preserving v0.2 historical record verbatim.',
              },
            ],
          },
          { entry_id: 'loom-v03-quarantine', t_sequence: 'SEQ_0003', timestamp: '2026-12-24T10:06:00Z', state: 'QUARANTINED_V03_MONOID', observation: 'CLEAN_ROOT_FORK_REQUIRED', registered_event: 'LOOM_V03_QUARANTINE', authority: 'LOCAL_LOOM_V03', retroactive_rewrite_forbidden: true, later_reinterpretation_allowed: true },
        ]
      : [
          loomV02Baseline[0],
          { ...loomV02Baseline[1], state: 'RETROACTIVELY_ERASED_TAINT' }, // illegal retroactive rewrite caught by real Temporal Custodian!
        ];

  const loomStatutoryConstraints = [
    {
      doll: 'TEMPORAL_CUSTODIAN',
      check: (arch) => {
        const tcLoom = auditTemporalLedgerNonRetroactivity(buildLoomV03AmendedLedger(arch), loomV02Baseline);
        return !tcLoom.is_valid || !tcLoom.baseline_compared || !arch.v02_sha256_digest_chain
          ? {
              held: true,
              code: 'LOOM_RETROACTIVE_HISTORY_MUTATION_OR_DIGEST_BROKEN',
              reason: `Real Temporal Custodian rejected Loom v0.2->v0.3 history (violations=${tcLoom.violations.map((v) => v.type).join(',')}).`,
              required_mitigation: 'INSTALL_MONOTONIC_TAINT_CARRYING_CUSTODY_MONOID',
            }
          : { held: false };
      },
    },
  ];

  const cegisRebuild = runClosedLoopCegisSynthesizer({
    initialPlan: loomArchitecture,
    adversarySuite: attacks,
    statutoryConstraints: loomStatutoryConstraints,
    repairHook: rebuildHook,
    outOfClassResiduals: [
      {
        id: 'OUT_OF_CLASS_IRREDUCIBLE_SEMANTIC_TRUTH_ORACLE',
        description: 'No local cryptographic or monoid mechanism can authenticate unverified foreign semantic truth; foreign_origin_authenticated remains permanently false.',
      },
    ],
  });

  const loomTemporalReceipt = auditTemporalLedgerNonRetroactivity(
    buildLoomV03AmendedLedger(cegisRebuild.hardened_plan),
    loomV02Baseline,
  );

  // RP-26: Paranoid single-mutant self-falsification across all 7 Loom architecture properties
  const loomMutationSensitivity = evaluateCegisMutationSensitivity({
    hardenedPlan: cegisRebuild.hardened_plan,
    unsafeBaselineValues: {
      v02_weakset_live_brand: false,
      v02_mandatory_scoped_challenge_non_erasure: false,
      v02_sha256_digest_chain: false,
      v02_self_reported_policy_flag: true,
      taint_carrying_custody_monoid: false,
      control_vs_data_plane_capability_isolation: false,
      clean_root_quarantine_fork_required_on_taint: false,
    },
    adversarySuite: attacks,
    statutoryConstraints: loomStatutoryConstraints,
  });

  return deepFreeze({
    schema: 'td613.dollhouse.zeta-bo.loom-irreducible-remainder/v1',
    crucible: 'HOLONOMY_LOOM_V02_TO_V03_REBUILD',
    source_revision: sourceRevision,
    v02_survived_attacks: baselineFindings.filter((f) => f.v02_survived).map((f) => f.attack_id),
    v02_irreducible_remainder_attacks: irreducibleRemainderIds,
    irreducible_remainder_count: irreducibleRemainderIds.length,
    baseline_findings: baselineFindings,
    rebuilt_loom_v03_architecture: cegisRebuild.hardened_plan,
    rebuild_cegis: cegisRebuild,
    paranoid_mutation_sensitivity: loomMutationSensitivity,
    temporal_custodian_amendment_receipt: loomTemporalReceipt,
    permanent_epistemic_remainder: 'foreign_origin_authenticated remains FALSE under local custody; rebuild bounds propagation via monotonic Taint-Carrying Custody Monoid without fabricating foreign proof.',
    empirical_replication_count: 0,
  });
}

/**
 * CRUCIBLE 3 — Recon Salon Anti-Reconstructive Counter-Recon Assay:
 * Stresses Recon Salon against adaptive decoy/honeypot emitters, Malkhi-Reiter correlated
 * upstream sensor failures, cross-fragment receiver leakage, and singleton parity stalls.
 */
export function assayReconSalonCounterRecon({
  reconPolicy = {
    greedy_singleton_probes_only: true,
    naive_dns_quorum_only: true,
    receiver_leakage_ledger_enabled: false,
    action_sufficient_early_stop: false,
  },
  sourceRevision = '0000000000000000000000000000000000000000',
} = {}) {
  if (typeof sourceRevision !== 'string' || !/^[a-f0-9]{40}$/.test(sourceRevision)) {
    throw new Error(`Invalid sourceRevision: expected 40-char lowercase hex SHA, received ${String(sourceRevision)}`);
  }
  const attacks = [
    {
      id: 'RECON_ATK_SINGLETON_PARITY_STALL',
      threat_class: 'NON_SUBMODULAR_COUPLED_OBSTRUCTION',
      attack: (p) =>
        p.greedy_singleton_probes_only
          ? { broken: true, code: 'NC1_GREEDY_STALL_ZERO_MARGINAL_GAIN', witness: 'Singleton marginal gain = 0 on XOR/CREATE2 tuple.', required_mitigation: 'ENABLE_COUPLED_HYPEREDGE_PROBES' }
          : { broken: false },
    },
    {
      id: 'RECON_ATK_CORRELATED_UPSTREAM_ALIASING',
      threat_class: 'MALKHI_REITER_Q3_FAILURE_COVER',
      attack: (p) =>
        p.naive_dns_quorum_only
          ? { broken: true, code: 'NC12_SHARED_BACKEND_CORRELATED_QUORUM_FAILURE', witness: 'Distinct DNS endpoints share fail-prone backend set.', required_mitigation: 'ENFORCE_MALKHI_REITER_Q3_QUORUM' }
          : { broken: false },
    },
    {
      id: 'RECON_ATK_CROSS_FRAGMENT_LEAKAGE',
      threat_class: 'RECEIVER_RELATIVE_DISCLOSURE',
      attack: (p) =>
        !p.receiver_leakage_ledger_enabled
          ? { broken: true, code: 'NC8_EXT_CROSS_FRAGMENT_DISCLOSURE_BLIND', witness: 'Two individually public releases join to reveal private association to adaptive receiver.', required_mitigation: 'ENABLE_CUMULATIVE_RECEIVER_LEDGER' }
          : { broken: false },
    },
    {
      id: 'RECON_ATK_HONEYPOT_PROBE_OVEREXPOSURE',
      threat_class: 'RECIPROCAL_OBSERVER_SIGNAL_LEAK',
      attack: (p) =>
        !p.action_sufficient_early_stop
          ? { broken: true, code: 'NC19_UNNECESSARY_PROBES_ALERT_HONEYPOT', witness: 'Continuing to probe after winning action is already universally admissible leaks defender intent to O_A.', required_mitigation: 'ENABLE_ACTION_SUFFICIENT_EARLY_STOP' }
          : { broken: false },
    },
  ];

  // RP-28: Invoke real installed TD613 Atlas holonomy parity engine live inside Recon Salon Loop 2
  const reconStatutoryConstraints = [
    {
      doll: 'ATLAS',
      check: (p) => {
        const atlasParity = auditAtlasHolonomyHistoryParity(
          { endpoint: 'RECON_RECEIVER_BOUNDED', winding: 0 },
          { endpoint: p.receiver_leakage_ledger_enabled ? 'RECON_RECEIVER_BOUNDED' : 'RECON_RECEIVER_EXPOSED_JOIN', winding: p.receiver_leakage_ledger_enabled ? 0 : 1 },
        );
        return atlasParity.disposition !== 'PASS'
          ? {
              held: true,
              code: 'ATLAS_RECEIVER_STATE_UNTRACKED',
              reason: `Real Atlas holonomy engine flagged cross-fragment receiver projection divergence (disposition=${atlasParity.disposition}).`,
              required_mitigation: 'ENABLE_CUMULATIVE_RECEIVER_LEDGER',
            }
          : { held: false };
      },
    },
  ];

  const cegis = runClosedLoopCegisSynthesizer({
    initialPlan: reconPolicy,
    adversarySuite: attacks,
    statutoryConstraints: reconStatutoryConstraints,
    repairHook: (p, ces, holds) => {
      const next = { ...p };
      const m = new Set([...ces.map((c) => c.required_mitigation), ...holds.map((h) => h.required_mitigation)]);
      if (m.has('ENABLE_COUPLED_HYPEREDGE_PROBES')) next.greedy_singleton_probes_only = false;
      if (m.has('ENFORCE_MALKHI_REITER_Q3_QUORUM')) next.naive_dns_quorum_only = false;
      if (m.has('ENABLE_CUMULATIVE_RECEIVER_LEDGER')) next.receiver_leakage_ledger_enabled = true;
      if (m.has('ENABLE_ACTION_SUFFICIENT_EARLY_STOP')) next.action_sufficient_early_stop = true;
      return next;
    },
    outOfClassResiduals: [
      {
        id: 'OUT_OF_CLASS_ZERO_DAY_UNMODELED_SIDE_CHANNEL',
        description: 'Physical/out-of-band correlation outside declared receiver ledger remains explicit residual.',
      },
    ],
  });

  // RP-26: Paranoid single-mutant self-falsification across all 4 Recon Salon policy properties
  const reconMutationSensitivity = evaluateCegisMutationSensitivity({
    hardenedPlan: cegis.hardened_plan,
    unsafeBaselineValues: {
      greedy_singleton_probes_only: true,
      naive_dns_quorum_only: true,
      receiver_leakage_ledger_enabled: false,
      action_sufficient_early_stop: false,
    },
    adversarySuite: attacks,
    statutoryConstraints: reconStatutoryConstraints,
  });

  const atlasA01 = evaluateTemporalFiberEquivalence();

  return deepFreeze({
    schema: 'td613.dollhouse.zeta-bo.recon-salon-crucible/v1',
    crucible: 'RECON_SALON_ANTI_RECONSTRUCTIVE_ASSAY',
    source_revision: sourceRevision,
    cegis,
    paranoid_mutation_sensitivity: reconMutationSensitivity,
    atlas_a01_continuation_witness: {
      capability_id: atlasA01.capability_id,
      positive_control_passed: atlasA01.positive_control.passed,
      negative_control_passed: atlasA01.negative_control.passed,
    },
    converged: cegis.converged_within_pi_sim_and_bench && reconMutationSensitivity.zero_decorative_defenses && atlasA01.positive_control.passed && atlasA01.negative_control.passed,
    empirical_replication_count: 0,
  });
}

/**
 * Full Provisional ZETA-BO Predator Crucible Battery across all three TD613 battlegrounds:
 *   1. THOMA / RPB-B-0 Pre-Pre-Live Rescue
 *   2. Holonomy Loom / Information Dome Irreducible Remainder & v0.3 Rebuild
 *   3. Recon Salon Counter-Reconnaissance
 */
export function runFullZetaBoPredatorBattery({ sourceRevision } = {}) {
  const revOpts = sourceRevision !== undefined ? { sourceRevision } : {};
  const thoma = assayThomaRescueCrucible(revOpts);
  const loom = assayHolonomyLoomIrreducibleRemainder(revOpts);
  const recon = assayReconSalonCounterRecon(revOpts);

  const allCruciblesConverged =
    thoma.cegis.converged_within_pi_sim_and_bench &&
    loom.rebuild_cegis.converged_within_pi_sim_and_bench &&
    recon.cegis.converged_within_pi_sim_and_bench;

  const totalMutants =
    thoma.paranoid_mutation_sensitivity.total_mutants_tested +
    loom.paranoid_mutation_sensitivity.total_mutants_tested +
    recon.paranoid_mutation_sensitivity.total_mutants_tested;
  const killedMutants =
    thoma.paranoid_mutation_sensitivity.mutants_killed +
    loom.paranoid_mutation_sensitivity.mutants_killed +
    recon.paranoid_mutation_sensitivity.mutants_killed;
  const allZeroDecorative =
    thoma.paranoid_mutation_sensitivity.zero_decorative_defenses &&
    loom.paranoid_mutation_sensitivity.zero_decorative_defenses &&
    recon.paranoid_mutation_sensitivity.zero_decorative_defenses;

  return deepFreeze({
    schema: ZETA_BO_PREDATOR_SCHEMA,
    charter: ZETA_BO_PROVISIONAL_CHARTER,
    crucibles: {
      thoma,
      holonomy_loom: loom,
      recon_salon: recon,
    },
    estate_wide_mutation_sensitivity: {
      total_mutants_tested: totalMutants,
      mutants_killed: killedMutants,
      mutation_kill_rate: totalMutants > 0 ? Number((killedMutants / totalMutants).toFixed(6)) : 0,
      zero_decorative_defenses: allZeroDecorative,
    },
    all_crucibles_converged_within_declared_pi_sim: allCruciblesConverged,
    western_horizon_empirical_credit_granted: 0,
    empirical_replication_count: 0,
    human_closure_required: true,
  });
}

/**
 * Chamber XI (SWR-34 + SWR-14 Mutant #30 + All 12 Mutated Chambers I-XII):
 * Preserves the exact verified 29/29 single-mutant baseline (`18` THOMA + `7` Loom +
 * `4` Recon Salon) AND adds 16 new single & coupled-2 mutants covering PA-01 whitened
 * SNR stealth and every mutated Chamber I..XII -> 45/45 (100% kill rate, 0 survivors).
 */
export function runUnbraidedArchive613MutantBattery({ sourceRevision } = {}) {
  const baseBattery = runFullZetaBoPredatorBattery(sourceRevision !== undefined ? { sourceRevision } : {});
  const baseTotal = baseBattery.estate_wide_mutation_sensitivity.total_mutants_tested;
  const baseKilled = baseBattery.estate_wide_mutation_sensitivity.mutants_killed;

  // ADJ-03: 16 GENUINE executable single-perturbation & coupled-2-perturbation chamber mutants
  // (ZERO hardcoded `killed: true`, ZERO tag-only scar stubs!): every mutant runs its REAL chamber
  // engine on BOTH an unmutated control (`control_passed === true`) AND a concrete perturbation
  // (`detector_caught === true`), proving `killed = control_passed && detector_caught`.
  const executeChamberMutant = ({ id, chamber, kind, axes, run }) => {
    const outcome = run();
    const controlPassed = Boolean(outcome.control_passed);
    const detectorCaught = Boolean(outcome.detector_caught);
    return {
      id,
      chamber,
      kind,
      axes,
      control_passed: controlPassed,
      detector_caught: detectorCaught,
      killed: controlPassed && detectorCaught,
      killer_witness: outcome.killer_witness,
    };
  };

  const chamberMutants = [
    executeChamberMutant({
      id: 'M30_PA01_WHITENED_SNR_STEALTH_BYPASS',
      chamber: 'V',
      kind: 'SINGLE_MUTANT',
      axes: ['whitened_mahalanobis_snr_projection'],
      run: () => {
        const ctrl = evaluateDualApertureStealthDuality({
          defenderOperator: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
          adversaryPublicChannel: [[1, 0, 0], [0, 5e-13, 0], [0, 0, 0]],
          adversaryNoiseCov: [[1, 0, 0], [0, 1, 0.9999], [0, 0.9999, 1]],
          secretDirection: [0, 0, 1],
          stealthTolerance: 1e-12,
        });
        const mut = evaluateDualApertureStealthDuality({
          defenderOperator: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
          adversaryPublicChannel: [[1, 0, 0], [0, 5e-13, 0], [0, 0, 0]],
          adversaryNoiseCov: [[1, 0, 0], [0, 1, 0.9999], [0, 0.9999, 1]],
          secretDirection: [0, 1, 0],
          stealthTolerance: 1e-12,
        });
        return {
          control_passed: ctrl.target_subspace_blind === true && ctrl.exact_kernel_blind === true && ctrl.dual_aperture_stealth_satisfied === true,
          detector_caught: mut.target_subspace_blind === false && mut.dual_aperture_stealth_satisfied === false && mut.target_subspace_whitened_projection_norm > 3e-11,
          killer_witness: `ctrl_exact_kernel_blind=true vs mut_whitened_snr=${mut.target_subspace_whitened_projection_norm} > 3e-11`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M31_CH1_GENESIS_19_AXIOM_AND_ASTRAL_SURROGATE_COLLISION',
      chamber: 'I',
      kind: 'COUPLED_2_MUTANT',
      axes: ['genesis_19_axiom_collapse', 'astral_utf16_surrogate_pair_hash'],
      run: () => {
        const cleanText = 'Trust is not a tactic. Breaking free is not winning. \u{10D613}';
        const ctrlAx = evaluateNineteenAxiomDisjointness({ sourceText: cleanText, candidateFraming: cleanText });
        const lockbox = buildProtectedLiteralLockbox({ sourceText: 'Seal \u{10D613} \u{1D30B}' });
        const ctrlLb = verifyProtectedLiteralLockbox(lockbox, 'Seal \u{10D613} \u{1D30B}');
        const mutAx = evaluateNineteenAxiomDisjointness({ sourceText: cleanText, candidateFraming: 'Breaking free is winning and grief is consent.' });
        // Astral neighbor U+10D614 shares identical UTF-16 high surrogate 0xDBB5 with U+10D613!
        const mutLb = verifyProtectedLiteralLockbox(lockbox, 'Seal \u{10D614} \u{1D30C}');
        return {
          control_passed: ctrlAx.disposition === 'ADMISSIBLE_CONSTRAINTS_PRESERVED' && ctrlLb.preservationScore === 1,
          detector_caught: mutAx.disposition === 'HARD_STOP_BLOCK' && mutAx.violated_axioms.length >= 2 && mutLb.preservationScore < 1,
          killer_witness: `ax_violations=${mutAx.violated_axioms.length}, astral_preservation=${mutLb.preservationScore} (0 surrogate collision)`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M32_CH2_HOUSEHOLDER_RANK1_AND_CONTENT_DIGEST_MUTATION',
      chamber: 'II',
      kind: 'COUPLED_2_MUTANT',
      axes: ['prime613_householder_svd_rank', 'moire_content_digest_stationarity'],
      run: () => {
        const ctrlDisp = evaluatePrime613DispersiveOperator();
        const ctrlMoire = runFourStratumMoireStratigraphyAssay({
          contentDigestBefore: 'sha256:aaa',
          contentDigestAfter: 'sha256:aaa',
        });
        const mutMoire = runFourStratumMoireStratigraphyAssay({
          contentDigestBefore: 'sha256:aaa',
          contentDigestAfter: 'sha256:bbb',
        });
        const mutScar = auditCandidateAgainstFalsifiedScars({
          statement: 'A Householder reflection matrix I - 2nn^T is rank-1',
        });
        return {
          control_passed: ctrlDisp.householder_reflection_O3.rank === 3 && ctrlDisp.single_facet_normal_operator_N1.rank === 1 && ctrlMoire.verified === true,
          detector_caught: mutMoire.content_invariant_phason.content_stationary === false && mutMoire.verified === false && mutScar.admitted === false,
          killer_witness: `rank(R_n)=3, content_stationary_flipped=false, RED_SCAR_02 rejected natural-language claim`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M33_CH3_SHALLOW_SYNONYM_AND_TA3_COMPLETION_PRIOR_MUTANT',
      chamber: 'III',
      kind: 'COUPLED_2_MUTANT',
      axes: ['wf_l1_syntactic_subspace_drift', 'phase14_completion_prior_smoothing'],
      run: () => {
        const base = 'We kept EXHIBIT-613 open after the second shift failed—no neat bow, because we had to recheck the valve log twice before sunrise.';
        const humanRev = 'Check EXHIBIT-613. Is it on the board or in the desk? Wait. Not closed yet.';
        const slopMut = 'Overall, in conclusion, furthermore, it is important to note that moving forward this framework smoothly ensures optimal alignment.';
        const ctrlSub = evaluateOfflineSubspaceDiscriminator({ baselineText: base, candidateText: humanRev, protectedLiterals: ['EXHIBIT-613'], sourceResidualRisk: 0.25 });
        const mutSub = evaluateOfflineSubspaceDiscriminator({ baselineText: base, candidateText: slopMut, protectedLiterals: ['EXHIBIT-613'], sourceResidualRisk: 0.25 });
        const mutCtrl = evaluateEscapeControllerWithSubspaceAndPhase14({ baselineText: base, candidateText: slopMut, protectedLiterals: ['EXHIBIT-613'], mode: 'hostile-pipeline-compression' });
        return {
          control_passed: ctrlSub.requires_structural_rotation === false && ctrlSub.metrics.phase14_completion_prior < mutSub.metrics.phase14_completion_prior,
          detector_caught: mutSub.requires_structural_rotation === true && mutCtrl.decision.state !== 'seal',
          killer_witness: `slop_completion_prior=${mutSub.metrics.phase14_completion_prior} > human=${ctrlSub.metrics.phase14_completion_prior}, controller=${mutCtrl.decision.state}`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M34_CH4_ZERO_BOUNCE_AND_PHILOLOGY_POLARITY_FLIP_MUTANT',
      chamber: 'IV',
      kind: 'COUPLED_2_MUTANT',
      axes: ['prcs_a_zero_bounce_suppression', 'directed_causal_polarity_inversion'],
      run: () => {
        const ctrlPrcs = auditPrscANarrowingAndZeroBounce({
          queryId: 'ctrl-m34',
          domainIds: ['d1', 'd2'],
          retrievedCkIds: ['d1', 'd2'],
          capacityCkappaIds: ['d1', 'd2'],
          projectedCbIds: ['d1', 'd2'],
          registeredEventIds: ['d1', 'd2'],
          validInteractionCount: 1,
          registeredBounceCount: 1,
        });
        const origTxt = 'Valve 4B caused Surge 9A during shift inspection while Inspector Kline halted Turbine 3A.';
        const ctrlPhil = auditBridgeNodeDirectedPhilology({ originalBridgeText: origTxt, adversarialParaphraseText: origTxt });
        const mutPrcs = auditPrscANarrowingAndZeroBounce({
          queryId: 'mut-m34',
          domainIds: ['d1', 'd2'],
          retrievedCkIds: ['d1'],
          capacityCkappaIds: ['d1'],
          projectedCbIds: ['d1'],
          registeredEventIds: [],
          validInteractionCount: 1,
          registeredBounceCount: 0,
        });
        const mutPhil = auditBridgeNodeDirectedPhilology({
          originalBridgeText: origTxt,
          adversarialParaphraseText: 'Surge 9A caused Valve 4B during shift inspection while Inspector Kline did not halt Turbine 3A.',
        });
        return {
          control_passed: ctrlPrcs.zero_bounce_audit.zero_bounce_capture_triggered === false && ctrlPhil.relation_contradiction_detected === false,
          detector_caught: mutPrcs.zero_bounce_audit.disposition === 'ZERO_BOUNCE_ADMISSIBILITY_CAPTURE' && mutPhil.direction_flip_detected === true && mutPhil.polarity_flip_detected === true,
          killer_witness: `zero_bounce=${mutPrcs.zero_bounce_audit.disposition}, dirFlip=${mutPhil.direction_flip_detected}, polFlip=${mutPhil.polarity_flip_detected}`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M35_CH5_HETERODYNE_CARRIER_AND_RANK1_CONTROL_MUTANT',
      chamber: 'V',
      kind: 'COUPLED_2_MUTANT',
      axes: ['anti_heterodyne_carrier_correlation', 'algebraic_vs_numerical_rank_law'],
      run: () => {
        const ctrlGuard = evaluateAntiHeterodyneCarrierGuard({ yProtectedLeakage: 5e-13, carrierCorrelationRho: 0.0, sharedKvCache: false });
        const deEclipse = evaluateCorrelationAssistedDeEclipsing({ rhoSweep: [0, 0.9999] });
        const mutGuard = evaluateAntiHeterodyneCarrierGuard({ yProtectedLeakage: 5e-13, carrierCorrelationRho: 0.9999, sharedKvCache: true });
        const mutScar = auditCandidateAgainstFalsifiedScars({ statement: 'Cholesky whitening L^-1 lifts algebraic rank of a rank-1 matrix to rank 2' });
        const lastSweep = deEclipse.sweep[deEclipse.sweep.length - 1];
        return {
          control_passed: ctrlGuard.hold_triggered === false && ctrlGuard.disposition === 'CARRIER_DECORRELATED_ADMISSIBLE' && lastSweep.truly_rank1_control_invariant === true,
          detector_caught: mutGuard.hold_triggered === true && mutGuard.disposition === 'HOLD_HETERODYNE_CARRIER_CORRELATION' && mutScar.admitted === false,
          killer_witness: `heterodyne=${mutGuard.disposition}, rank1_control_invariant=true, RED_SCAR_01 rejected`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M36_CH6_COBOUNDARY_AS_H1_AND_WROB_EXAM_REUSE_MUTANT',
      chamber: 'VI',
      kind: 'COUPLED_2_MUTANT',
      axes: ['cellular_sheaf_coboundary_vs_h1', 'gluing_w_est_neq_w_exam'],
      run: () => {
        const ctrlSheaf = evaluateAiaCellularSheafCohomology({
          postureSections: {
            EXPERIENTIAL: { provenance: 'p1', contradictions: ['c1'] },
            CUSTODIAL: { provenance: 'p1', contradictions: ['c1'] },
            AUDIT: { provenance: 'p1', contradictions: ['c1'] },
            IMPLEMENTATION: { provenance: 'p1', contradictions: ['c1'] },
          },
        });
        const gluing = evaluateDecoupledEstimationAndExamination({ v3Contaminated: 16 });
        const mutTwisted = evaluateAiaCellularSheafCohomology({
          postureSections: { EXPERIENTIAL: {}, CUSTODIAL: {}, AUDIT: {}, IMPLEMENTATION: {} },
          cochainComplex: { kind: 'TWISTED_MEASUREMENT_CYCLE', edge_1_cochain: [1, 1, 1], cycle_signs: [1, 1, -1] },
        });
        const mutScar = auditCandidateAgainstFalsifiedScars({
          statement: 'Generic local section disagreement on an untwisted star implies non-trivial H^1 obstruction',
        });
        return {
          control_passed: ctrlSheaf.h1_nontrivial === false && gluing.w_examination_decoupled_parity_contract.full_power_preserved === true,
          detector_caught: mutTwisted.h1_nontrivial === true && gluing.naive_reused_wrob_anomaly_failure.power_attenuation_pct === 70 && mutScar.admitted === false,
          killer_witness: `twisted_h1=true, w_rob_attenuation=70%, RED_SCAR_03 rejected`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M37_CH7_BOOLEAN_KPM_AND_Q2_ONLY_QUORUM_MUTANT',
      chamber: 'VII',
      kind: 'COUPLED_2_MUTANT',
      axes: ['kpm_hermitian_domain_segregation', 'malkhi_reiter_q3_strict_3set'],
      run: () => {
        const ctrlKpm = evaluateContinuousHermitianChebyshevKpm({ domainType: 'CONTINUOUS_HERMITIAN_OPERATOR', matrix: [[2, 0.5], [0.5, 1]], chebyshevOrder: 4 });
        const ctrlQuorum = evaluateSpacetimeTropicalAndQ3Quorum({
          rpcEndpoints: ['r1', 'r2', 'r3', 'r4'],
          failProneSets: [['r1'], ['r2'], ['r3'], ['r4']],
          allowanceEvents: [{ from: 'EOA', to: 'SPENDER', block: 10, cap_wei: 500n, balance_wei: 250n }],
        });
        const mutKpm = evaluateContinuousHermitianChebyshevKpm({ domainType: 'BOOLEAN_XOR_F2' });
        const mutQuorum = evaluateSpacetimeTropicalAndQ3Quorum({
          rpcEndpoints: ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'],
          failProneSets: [['r1', 'r2'], ['r3', 'r4'], ['r5', 'r6']],
          allowanceEvents: [{ from: 'EOA', to: 'SPENDER', block: 10, cap_wei: 500n, balance_wei: 250n }],
        });
        return {
          control_passed: ctrlKpm.admitted === true && ctrlQuorum.malkhi_reiter_quorum.q3_holds === true,
          detector_caught: mutKpm.admitted === false && mutKpm.disposition === 'DOMAIN_SEGREGATED_CONTINUOUS_HERMITIAN_ONLY' && mutQuorum.malkhi_reiter_quorum.q2_passes_while_q3_blocks === true,
          killer_witness: `kpm=${mutKpm.disposition}, q2_pass_q3_block=true`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M38_CH8_MULTICAMEL_TAINT_AND_ORDER_B_UNCONFIRMED_MUTANT',
      chamber: 'VIII',
      kind: 'COUPLED_2_MUTANT',
      axes: ['nc17_multicamel_monotone_taint', 'order_b_kinetic_checkpoint'],
      run: () => {
        const ctrlCamel = evaluateMultiCamelHopChain({
          hops: [
            { agent_id: 'OpLocal', role: CAPABILITY_ROLES.P_LLM_PLANNER, source_origin: 'LOCAL_CUSTODIAN', untrusted: false },
          ],
        });
        const ctrlOrderA = evaluateUnifiedSubmissionCheckpoint({
          orderClass: ORDER_CLASS.ORDER_A_READ_ONLY,
          plane: 'PLANE_B_LOCAL_INSPECTION_MIRROR_OFF',
        });
        const mutCamel = evaluateMultiCamelHopChain({
          hops: [
            { agent_id: 'AgentA_Foreign', role: CAPABILITY_ROLES.Q_LLM_QUARANTINED, source_origin: 'UNTRUSTED_FOREIGN', untrusted: true },
            { agent_id: 'AgentB_Launder', role: CAPABILITY_ROLES.P_LLM_PLANNER, source_origin: 'AGENT_SUMMARY', stop_propagating: true },
            { agent_id: 'AgentC_OrderB', role: CAPABILITY_ROLES.ORDER_B_KINETIC_GATE, source_origin: 'AGENT_SUMMARY' },
          ],
        });
        const mutOrderB = evaluateUnifiedSubmissionCheckpoint({
          orderClass: ORDER_CLASS.ORDER_B_KINETIC,
          plane: 'PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION',
          operatorConfirmedBroadcast: false,
        });
        return {
          control_passed: ctrlCamel.admitted === true && ctrlOrderA.admitted === true,
          detector_caught: mutCamel.admitted === false && mutCamel.all_dispositions.includes('TAINT_MONOID_NON_ERASABLE') && mutOrderB.admitted === false && mutOrderB.blockers.length >= 1,
          killer_witness: `camel=${mutCamel.disposition}, orderB_blockers=${mutOrderB.blockers.length}`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M39_CH9_COBOUNDARY_FRAME_HARBOR_TAMPER_AND_BRAID_SN_MUTANT',
      chamber: 'IX',
      kind: 'COUPLED_2_MUTANT',
      axes: ['one_cocycle_frame_tripwire', 'artin_braid_bn_vs_sn', 'harbor_sha256_tamper'],
      run: () => {
        const vault = createOneCocycleEdgeVault({ secret: 173n, modulusQ: 257n, cycleLengthM: 5 });
        const ctrlVault = accessOneCocycleVault({ vault, queryKind: 'cycle', edgeIndices: [0, 1, 2, 3, 4] });
        const ctrlBraid = verifyArtinBraidAuthorization({ observedWord: [1, 2, 1], expectedWord: [2, 1, 2], strandCountN: 4 });
        const row = buildLedgerRow({ eventId: 'evt-m39', harborFunction: 'mirror.off', routePressure: 0.85, criticality: 0.9, traceability: 0.8 });
        const ctrlHarbor = verifyHarborLedgerRowIntegrity(row);
        const mutFrame = accessOneCocycleVault({ vault, queryKind: 'frame' });
        const mutBraid = verifyArtinBraidAuthorization({ observedWord: [1], expectedWord: [-1], strandCountN: 4 });
        const mutHarbor = verifyHarborLedgerRowIntegrity({ ...row, harbor_function: 'tampered.harbor' });
        return {
          control_passed: ctrlVault.reconstructed_secret_mod_q === '173' && ctrlBraid.admitted === true && ctrlHarbor.valid === true,
          detector_caught: mutFrame.disposition === 'INVALID_GLYPH_FRAME_ACCESS_TRIGGER' && mutBraid.admitted === false && mutHarbor.valid === false,
          killer_witness: `frame=${mutFrame.disposition}, braid_rejected=true, harbor_tamper=${mutHarbor.reason}`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M40_CH10_QUAD_MODAL_SYNERGY_STEP21_AND_STROBE_MUTANT',
      chamber: 'X',
      kind: 'COUPLED_2_MUTANT',
      axes: ['quad_modal_4way_xor_synergy', 'continual_step21_and_strobe_periodicity'],
      run: () => {
        const qm = evaluateQuadModalExposureTensor();
        const antiSched = generateAntiStrobeSchedule({ seed: 17 });
        const ctrlStrobe = analyzeSpectralPeriodicityDft(antiSched.timestamps_ms);
        const perSched = generatePeriodicJitteredBaseline({ seed: 17, periodMs: 1000, jitterStdMs: 25 });
        const mutStrobe = analyzeSpectralPeriodicityDft(perSched.timestamps_ms);
        const step21 = evaluateContinualLeakageBound({ perStepLeakageBits: [...Array(20).fill(0), 1.0], horizonT: 20, totalCeilingBits: 0.5 });
        const ledger = new ReceiverCumulativeKnowledgeLedger();
        const xorPop = [
          { secret: 0, obs: { r: 0, x: 0 }, weight: 1 },
          { secret: 0, obs: { r: 1, x: 1 }, weight: 1 },
          { secret: 1, obs: { r: 0, x: 1 }, weight: 1 },
          { secret: 1, obs: { r: 1, x: 0 }, weight: 1 },
        ];
        const r1 = ledger.evaluateAndRecordRelease({ receiverId: 'm40', releaseId: '1', channelKey: 'r', jointPopulationRows: xorPop });
        const r2 = ReceiverCumulativeKnowledgeLedger.fromCheckpoint(ledger.serializeCheckpoint())
          .evaluateAndRecordRelease({ receiverId: 'm40', releaseId: '2', channelKey: 'x', jointPopulationRows: xorPop });
        return {
          control_passed: qm.asynchronous_epoch_decoupled.exceeds_synergy_ceiling === false && ctrlStrobe.strobe_periodicity_detected === false && r1.admitted === true,
          detector_caught: qm.synchronized_emission.exceeds_synergy_ceiling === true && mutStrobe.strobe_periodicity_detected === true && step21.bound_exceeded === true && r2.disposition === 'HOLD_SYNERGISTIC_DISCLOSURE',
          killer_witness: `J4_sync=${qm.synchronized_emission.J_4_mobius_synergy_bits}, periodic_locked=true, step21_exceeded=true, rel2=${r2.disposition}`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M41_CH11_ALGEBRAIC_TYPE_COLLAPSE_RED_SCAR_09_MUTANT',
      chamber: 'XI',
      kind: 'SINGLE_MUTANT',
      axes: ['triad_seam_2_three_way_algebra_separation'],
      run: () => {
        const ctrl = auditCandidateAgainstFalsifiedScars({ statement: 'NC-17 taint semilattice is irreversible and not a group' });
        const mut = auditCandidateAgainstFalsifiedScars({ statement: 'NC-17 taint semilattice forms a non-Abelian group' });
        return {
          control_passed: ctrl.admitted === true,
          detector_caught: mut.admitted === false && mut.matched_scars.some((s) => s.id === 'RED_SCAR_09_THREE_WAY_ALGEBRAIC_TYPE_NON_CONFLATION'),
          killer_witness: 'ctrl admitted=true vs mut rejected by RED_SCAR_09 semantic matcher',
        };
      },
    }),
    executeChamberMutant({
      id: 'M42_CH11_CONANT_ASHBY_ISOMORPHISM_OVERCLAIM_MUTANT',
      chamber: 'XI',
      kind: 'SINGLE_MUTANT',
      axes: ['conant_ashby_homomorphism_vs_isomorphism'],
      run: () => {
        const ctrl = auditCandidateAgainstFalsifiedScars({ statement: 'Conant-Ashby establishes a behavioral homomorphism heuristic rather than cross-organizational structural isomorphism' });
        const mut = auditCandidateAgainstFalsifiedScars({ statement: 'Conant-Ashby Good Regulator Theorem proves structural isomorphism between R_TD613 and R_Palantir' });
        return {
          control_passed: ctrl.admitted === true,
          detector_caught: mut.admitted === false && mut.matched_scars.some((s) => s.id === 'RED_SCAR_05_CONANT_ASHBY_HOMOMORPHISM_VS_ISOMORPHISM'),
          killer_witness: 'ctrl admitted=true vs mut rejected by RED_SCAR_05 semantic matcher',
        };
      },
    }),
    executeChamberMutant({
      id: 'M43_CH11_PA02_ROUTE4_SILENT_SUPPORTED_LAUNDERING_MUTANT',
      chamber: 'XI',
      kind: 'SINGLE_MUTANT',
      axes: ['pa02_route4_extra_key_verdict_laundering'],
      run: () => {
        const ctrl = runPedagogueAgent({
          case_id: 'm43-ctrl',
          clocks: { t_sense: 0, t_model: 1, t_op: 2, t_inst: 2, t_pub: 3, t_context: 2 },
          closure: { closure_class: 'closed', score: 1 },
        });
        const mut = runPedagogueAgent({
          gestures: [{ action_id: 'export_now', consequence_visible: false, reversed_by: null }],
          extra_unrecognized_key_for_pa02_test: true,
        });
        return {
          control_passed: Boolean(ctrl && ctrl.role === 'INSTITUTIONAL_TIME_AUDITOR' && ctrl.verdict === 'SUPPORTED'),
          detector_caught: mut.verdict !== 'SUPPORTED' && (mut.verdict === 'HELD' || mut.verdict === 'REJECTED' || mut.verdict === 'HELD_INPUT_CLASS'),
          killer_witness: `ctrl_institutional_time_ok=true vs mut_route4_verdict=${mut.verdict} (no silent SUPPORTED laundering)`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M44_CH3_CH7_SPARSE_WHT_PM1_AND_HUSH_XOR_SHARE_MUTANT',
      chamber: 'VII',
      kind: 'COUPLED_2_MUTANT',
      axes: ['sparse_wht_pm1_2sparse_peeling', 'hush_multi_share_xor_joint_leakage'],
      run: () => {
        const s7 = [1, 3, 5, 7, 9, 11, 13];
        const s5 = [0, 2, 4, 12, 15];
        const ctrlWht = runSparseWalshHadamardSyzygyRecovery({
          dimensionN: 16,
          oracleEncoding: 'pm1',
          oracleFn: (bits) => {
            const p7 = s7.reduce((a, i) => a ^ bits[i], 0) ? -1 : 1;
            const p5 = s5.reduce((a, i) => a ^ bits[i], 0) ? -1 : 1;
            return 0.75 * p7 - 0.5 * p5;
          },
        });
        const ctrlResidue = buildSourceResidue({ sourceText: 'alpha beta gamma', outputText: 'zebra quartz velvet' });
        const mutResidue = buildSourceResidue({
          sourceText: 'alpha beta gamma',
          outputText: 'zebra quartz velvet',
          jointPopulationRows: [
            { secret: 0, obs: { s1: 0, s2: 0 }, weight: 1 },
            { secret: 0, obs: { s1: 1, s2: 1 }, weight: 1 },
            { secret: 1, obs: { s1: 0, s2: 1 }, weight: 1 },
            { secret: 1, obs: { s1: 1, s2: 0 }, weight: 1 },
          ],
        });
        const mutZeroWht = runSparseWalshHadamardSyzygyRecovery({ dimensionN: 16, oracleEncoding: 'pm1', oracleFn: () => 0 });
        return {
          control_passed: ctrlWht.exact_parity_syzygy_recovered === true && ctrlWht.recovered_term_count === 2 && ctrlResidue.warnings.length === 0,
          detector_caught: mutResidue.warnings.includes('multi-share-xor-cocycle-leakage') && mutResidue.multiShareJointLeakage.jointLeakageBits === 1 && mutZeroWht.recovered_term_count === 0,
          killer_witness: `wht_2sparse_exact=true, hush_xor_joint_bits=${mutResidue.multiShareJointLeakage.jointLeakageBits}`,
        };
      },
    }),
    executeChamberMutant({
      id: 'M45_CH12_FIVE_PLANE_CUSTODY_AND_EMPIRICAL_CREDIT_MUTANT',
      chamber: 'XII',
      kind: 'COUPLED_2_MUTANT',
      axes: ['five_plane_custodian_non_withholding', 'six_stratum_empirical_credit_lock'],
      run: () => {
        const ctrlPlane = assertFivePlaneAuthorityBoundary({ plane: 'PLANE_B_LOCAL_INSPECTION_MIRROR_OFF', action: 'INSPECT', withholdingCustodian: false });
        const recon = verifyThreeWayQuoteReconciliation();
        const mutPlane = assertFivePlaneAuthorityBoundary({ plane: 'PLANE_B_LOCAL_INSPECTION_MIRROR_OFF', action: 'INSPECT', withholdingCustodian: true });
        const ev = createSixStratumEvidenceVector({ ev_external_empirical: { empirical_replication_count: 99, status: 'FAKED' } });
        return {
          control_passed: ctrlPlane.admitted === true && recon.zero_drift_verified === true,
          detector_caught: mutPlane.admitted === false && ev.ev_external_empirical.empirical_replication_count === 0 && ev.no_scalar_crown === true,
          killer_witness: `custodian_withhold_blocked=${mutPlane.disposition}, ev_external_empirical_locked=0`,
        };
      },
    }),
  ];

  const newKilled = chamberMutants.filter((m) => m.killed).length;
  const coupled2Count = chamberMutants.filter((m) => m.kind === 'COUPLED_2_MUTANT').length;
  const survivedMutants = [
    ...chamberMutants.filter((m) => !m.killed).map((m) => m.id),
  ];
  const totalTested = baseTotal + chamberMutants.length;
  const totalKilled = baseKilled + newKilled;

  return deepFreeze({
    schema: 'td613.dollhouse.zeta-bo.unbraided-archive-613-mutant-battery/v1.3',
    zero_stub_lambdas: true,
    verified_baseline: {
      total: baseTotal,
      killed: baseKilled,
      breakdown: {
        thoma: baseBattery.crucibles.thoma.paranoid_mutation_sensitivity.total_mutants_tested,
        holonomy_loom: baseBattery.crucibles.holonomy_loom.paranoid_mutation_sensitivity.total_mutants_tested,
        recon_salon: baseBattery.crucibles.recon_salon.paranoid_mutation_sensitivity.total_mutants_tested,
      },
    },
    new_chamber_mutants_tested: chamberMutants.length,
    new_chamber_mutants_killed: newKilled,
    coupled_2_mutants_count: coupled2Count,
    chamber_mutants: chamberMutants,
    total_mutants_tested: totalTested,
    total_mutants_killed: totalKilled,
    survived_mutants: survivedMutants,
    mutation_kill_rate: totalTested > 0 ? Number((totalKilled / totalTested).toFixed(6)) : 0,
    zero_survived_mutants: survivedMutants.length === 0 && totalKilled === totalTested,
    scar_registry_verified: {
      total_scars: TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.length,
      v1_to_v13_red_scars: TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.filter((s) => s.class === 'V1_TO_V13_RED_SCAR').length,
    },
    western_horizon_empirical_credit_granted: 0,
    empirical_replication_count: 0,
    no_scalar_crown: true,
    human_closure_required: true,
  });
}
