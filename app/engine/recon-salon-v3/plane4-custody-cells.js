/**
 * TD613 Wild Field — Recon Salon V3
 * Plane 4: Longitudinal Pinch Firewall, Separately Typed Harbor/Escalation Coordinates,
 *          Parameter-Dependent Stage-5 Multistate Survival, and U_{3,6} Threshold Cells
 *
 * Implements:
 *   4A. Longitudinal multi-release G4 x G5 pinch audit (4 separated CR-3 coordinates)
 *   4B. Preserved historical Aperture emergency predicate + separate preventive_preservation,
 *       emergency_escalation, and human_authorization coordinates (CR-6; zero Aperture mutation)
 *   4C. Parameter-dependent Stage-5 competing-risks Markov ODE + Monte Carlo model separating
 *       cryptographic_contestability, semantic_causal_fidelity, institutional_social_recognition,
 *       and sovereign_disclosure_authority (CR-7)
 *   4D. Bounded-distance U_{3,6} over F_257 / F_7 threshold cell compiler & syndrome decoder
 *       (1-error correction, 2-error zero-framing HOLD, explicit 3-error ceiling break; CR-5)
 */

import {
  RECON_PLANES,
  createReconIR,
  defaultHeldFirebreaks,
  encodeMathScalar,
  deepFreeze,
} from './recon-ir.js';

// ============================================================================
// 4A. Longitudinal Multi-Release G4 x G5 Pinch Firewall
// ============================================================================

export async function auditLongitudinalPinch({
  states,
  releases, // array of { surfaceId, projectionMap, observedToken, unfoldingCosts }
  kFloor = 2,
  beta = 1.0,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  const X = states.map(String);
  let jointCandidates = new Set(X);
  const marginalFibers = [];

  for (const rel of releases) {
    const fiber = X.filter((x) => rel.projectionMap[x] === rel.observedToken);
    marginalFibers.push({
      surface_id: rel.surfaceId,
      observed_token: rel.observedToken,
      marginal_size: fiber.length,
      passes_marginal_k: fiber.length >= kFloor,
      members: fiber,
    });
    const fSet = new Set(fiber);
    jointCandidates = new Set([...jointCandidates].filter((x) => fSet.has(x)));
  }

  const jointList = [...jointCandidates].sort();
  const jointSize = jointList.length;
  const allMarginalsPass = marginalFibers.every((m) => m.passes_marginal_k);
  const pinchCollapse = jointSize > 0 && jointSize < kFloor;
  const alibiIncompatibility = jointSize === 0 && marginalFibers.every((m) => m.marginal_size > 0);

  // Separate probability / unfolding cost coordinate (Maslov free energy on joint fiber)
  let jointMaslov = null;
  if (jointList.length > 0 && releases[0]?.unfoldingCosts) {
    const es = jointList.map((x) => releases[0].unfoldingCosts[x] ?? 0);
    const w = es.map((e) => Math.exp(-beta * e));
    const Z = w.reduce((a, b) => a + b, 0);
    const F = (-1 / beta) * Math.log(Z);
    const mu = w.map((v) => v / Z);
    const S = -mu.reduce((acc, p) => acc + (p > 0 ? p * Math.log(p) : 0), 0);
    jointMaslov = {
      beta,
      F_beta: Number(F.toFixed(6)),
      S_beta: Number(S.toFixed(6)),
      inf_E: Math.min(...es),
      sup_E: Math.max(...es),
    };
  }

  const falsifiers = [
    {
      id: 'FALSIFIER_P4_LONGITUDINAL_PINCH_COLLAPSE',
      passed: !pinchCollapse,
      severity: 'BLOCK',
      message: pinchCollapse
        ? `Cross-surface pullback intersection collapsed to |F_joint|=${jointSize} < k=${kFloor} despite marginal clearance.`
        : `Joint intersection |F_joint|=${jointSize} satisfies threshold or disjoint alibi.`,
    },
  ];

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P4_CUSTODY,
    instrumentId: 'p4.longitudinal_pinch_firewall',
    epistemicCeiling: 'FINITE_EXACT_WITNESS',
    interventionAuthority: {
      class: 'RECOMMENDATION_ONLY',
      authorized_environment: 'SYNTHETIC_LOCAL_RESEARCH',
      private_person_inference: 'PROHIBITED',
      human_closure_required: true,
      automatic_execution: false,
    },
    atlas05Context: {
      edition_provenance: { module: 'plane4-custody-cells.js::auditLongitudinalPinch' },
      epistemic_coordinates: {
        release_count: releases.length,
        k_floor: kFloor,
        joint_fiber_size: jointSize,
        all_marginals_pass: allMarginalsPass,
        pinch_collapse: pinchCollapse,
        alibi_incompatibility: alibiIncompatibility,
      },
      covariance_and_nullity_state: { status: 'DISCRETE_PULLBACK_INTERSECTION' },
      negative_control_outcomes: [],
      lineage_cluster_ids: releases.map((r) => r.surfaceId),
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      joint_fiber_size: encodeMathScalar(jointSize),
      k_floor: encodeMathScalar(kFloor),
      pinch_collapse_flag: encodeMathScalar(pinchCollapse ? 1 : 0),
    },
    payload: {
      boolean_compatibility: {
        alibi_incompatibility: alibiIncompatibility,
        all_marginals_pass: allMarginalsPass,
      },
      cardinality_multiplicity: {
        marginal_fibers: marginalFibers,
        joint_fiber_size: jointSize,
        joint_members: jointList,
        k_floor: kFloor,
        pinch_collapse: pinchCollapse,
      },
      unfolding_cost_maslov: jointMaslov,
    },
    compositionalFalsifiers: falsifiers,
    elapsedMs,
    executedAtUtc,
  });
}

// ============================================================================
// 4B. Separately Typed Harbor, Emergency & Human-Authorization Coordinates (CR-6)
// ============================================================================

/**
 * Evaluates Harbor & Escalation geometry WITHOUT mutating canonical Aperture:
 *   - historical_aperture_emergency_predicate: exact Aperture v3.3-alpha lines 11316-11337
 *     (including its documented chi=0 => R_c <= 0.502 < 0.52 dead-zone behavior)
 *   - preventive_preservation: low-chi refractive protection recommendation
 *   - emergency_escalation: high-recapture crisis evacuation recommendation
 *   - human_authorization: always explicitly HELD for sovereign operator closure
 */
export async function evaluateHarborAndEscalationCoordinates({
  deltaObs,
  etaN,
  sigma,
  gamma,
  chi,
  beta,
  rho,
  persistence = 0.8,
  activeSigma = true,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const etaTilde = Math.min(etaN / 0.12, 1);
  const sigmaTilde = Math.min(sigma / 0.08, 1);
  const gammaTilde = Math.min(gamma / 0.35, 1);

  // Exact historical Aperture v3.3-alpha formula (lines 11316-11337)
  const harborE = clamp01(
    0.20 * deltaObs +
    0.18 * etaTilde +
    0.14 * sigmaTilde +
    0.12 * gammaTilde +
    0.12 * chi +
    0.24 * beta -
    0.14 * rho
  );
  const recapture = clamp01(0.48 * chi + 0.22 * deltaObs + 0.15 * harborE + 0.15 * beta);
  const deltaMorpheus = harborE - recapture;

  let historicalRouteState = 'play';
  if (harborE >= 0.58 && (persistence >= 0.45 || activeSigma) && recapture >= 0.52) {
    historicalRouteState = 'harbor-eligible';
  } else if (harborE >= 0.44 || persistence >= 0.50 || (activeSigma && recapture >= 0.46)) {
    historicalRouteState = 'buffer';
  } else if (harborE >= 0.30 || recapture >= 0.35 || persistence >= 0.35) {
    historicalRouteState = 'warning';
  }

  const preventivePreservationSignal =
    harborE >= 0.58 && deltaMorpheus > 0 && (persistence >= 0.45 || activeSigma);
  const emergencyEscalationSignal = recapture >= 0.52;
  const historicalDeadZoneObserved =
    chi === 0 && preventivePreservationSignal && historicalRouteState !== 'harbor-eligible';

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P4_CUSTODY,
    instrumentId: 'p4.harbor_escalation_and_human_auth_coordinates',
    epistemicCeiling: 'SYNTHETIC_CONTROLLED_MODEL',
    interventionAuthority: {
      class: 'RECOMMENDATION_ONLY',
      authorized_environment: 'SYNTHETIC_LOCAL_RESEARCH',
      private_person_inference: 'PROHIBITED',
      human_closure_required: true,
      automatic_execution: false,
    },
    atlas05Context: {
      edition_provenance: {
        module: 'plane4-custody-cells.js::evaluateHarborAndEscalationCoordinates',
        canonical_aperture_mutated: false,
      },
      epistemic_coordinates: {
        H_E: Number(harborE.toFixed(6)),
        R_c: Number(recapture.toFixed(6)),
        delta_morpheus: Number(deltaMorpheus.toFixed(6)),
        historical_route_state: historicalRouteState,
        historical_chi0_deadzone_observed: historicalDeadZoneObserved,
      },
      covariance_and_nullity_state: { status: 'SYNTHETIC_ROUTING_FIELD_MODEL' },
      negative_control_outcomes: [],
      lineage_cluster_ids: ['aperture_v33_historical_predicate'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      H_E: encodeMathScalar(Number(harborE.toFixed(6))),
      R_c: encodeMathScalar(Number(recapture.toFixed(6))),
      delta_morpheus: encodeMathScalar(Number(deltaMorpheus.toFixed(6))),
    },
    payload: {
      historical_aperture_emergency_predicate: {
        canonical_aperture_mutated: false,
        H_E: Number(harborE.toFixed(6)),
        R_c: Number(recapture.toFixed(6)),
        route_state: historicalRouteState,
        harbor_eligible_v33: historicalRouteState === 'harbor-eligible',
        chi0_deadzone_observed: historicalDeadZoneObserved,
      },
      preventive_preservation: {
        recommended: preventivePreservationSignal,
        delta_morpheus: Number(deltaMorpheus.toFixed(6)),
        low_chi_refractive_regime: chi <= 0.3,
        posture: 'RECOMMENDATION_ONLY',
      },
      emergency_escalation: {
        recommended: emergencyEscalationSignal,
        recapture_risk: Number(recapture.toFixed(6)),
        posture: 'RECOMMENDATION_ONLY',
      },
      human_authorization: {
        granted: false,
        status: 'HUMAN_AUTHORIZATION_REQUIRED',
        automatic_transition_prohibited: true,
      },
    },
    elapsedMs,
    executedAtUtc,
  });
}

// ============================================================================
// 4C. Parameter-Dependent Stage-5 Competing-Risks Multistate Survival Model (CR-7)
// ============================================================================

function matMulDense(A, B) {
  const n = A.length;
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => {
      let s = 0;
      for (let k = 0; k < n; k += 1) s += A[i][k] * B[k][j];
      return s;
    })
  );
}

function matrixExpTaylorScaleSquare(Qmat, T) {
  const n = Qmat.length;
  const QT = Qmat.map((r) => r.map((v) => v * T));
  let maxRow = 0;
  for (let i = 0; i < n; i += 1) {
    const s = QT[i].reduce((a, b) => a + Math.abs(b), 0);
    if (s > maxRow) maxRow = s;
  }
  const sPow = Math.max(0, Math.ceil(Math.log2(Math.max(1, maxRow))));
  const scale = 2 ** sPow;
  const A = QT.map((r) => r.map((v) => v / scale));

  let P = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? 1 : 0)));
  let term = P.map((r) => r.slice());
  for (let k = 1; k <= 18; k += 1) {
    term = matMulDense(term, A).map((r) => r.map((v) => v / k));
    P = P.map((r, i) => r.map((v, j) => v + term[i][j]));
  }
  for (let i = 0; i < sPow; i += 1) P = matMulDense(P, P);
  return P;
}

function makeMulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 7-State Competing-Risks Multistate Survival Model:
 *   States: 0=S1_Dismissal, 1=S2_Silence, 2=S3_PartialAck, 3=S4_Normalization,
 *           4=S5_Reframing, 5=HARBOR_AW_SECURED, 6=SUPPRESSED_CAPTURED
 *
 * Computes BOTH exact Kolmogorov forward ODE probabilities P(t) = e^{QT}[0, *]
 * AND seeded Monte Carlo trajectories, cross-checking numerical agreement.
 * Strictly separates all 4 non-fungible coordinates (CR-7).
 */
export async function runStage5MultistateModel({
  strategyId = 'SAC_PLUS_S3_FLIP',
  lamHarbor = [0.18, 0.20, 0.22, 0.08],
  lamCap = [0.04, 0.04, 0.03, 0.02],
  lamNext = [0.30, 0.25, 0.30, 0.35],
  lamSkipS5 = 0.12,
  preCommittedSAC = true,
  flipOnS3 = true,
  dualTriggerCorroboration = false,
  horizonT = 10.0,
  nTrajectories = 1500,
  seed = 6132026,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  // Build 7x7 generator Q
  const Qmat = Array.from({ length: 7 }, () => new Array(7).fill(0));
  for (let s = 0; s < 4; s += 1) {
    const lH = lamHarbor[s];
    const lC = lamCap[s];
    const lN = lamNext[s];
    const lSk = s <= 1 ? lamSkipS5 : 0;
    Qmat[s][5] = lH;
    Qmat[s][6] = lC;
    Qmat[s][s + 1] = lN;
    if (lSk > 0) Qmat[s][4] += lSk;
    Qmat[s][s] = -(lH + lC + lN + lSk);
  }

  const P_ode = matrixExpTaylorScaleSquare(Qmat, horizonT);
  const odeProbs = {
    harbor_secured: Number(P_ode[0][5].toFixed(5)),
    suppressed_captured: Number(P_ode[0][6].toFixed(5)),
    stage5_reframing: Number(P_ode[0][4].toFixed(5)),
    right_censored_unresolved: Number((P_ode[0][0] + P_ode[0][1] + P_ode[0][2] + P_ode[0][3]).toFixed(5)),
  };

  // Seeded Monte Carlo trajectories (tracks path-dependent S3-visit flag vs direct S3-skip!)
  const rng = makeMulberry32(seed);
  let nH = 0;
  let nC = 0;
  let nS5 = 0;
  let nCens = 0;
  let nSkip = 0;
  let sumProp = 0;
  let sumFid = 0;
  let sumCrypto = 0;
  let sumSocial = 0;

  for (let i = 0; i < nTrajectories; i += 1) {
    let st = 0;
    let t = 0;
    let flipped = false;
    let harbor = false;
    let cap = false;

    while (t < horizonT && st < 4 && !harbor && !cap) {
      const lH = lamHarbor[st];
      const lC = lamCap[st];
      const lN = lamNext[st];
      const lSk = st <= 1 ? lamSkipS5 : 0;
      const tot = lH + lC + lN + lSk;
      const dt = -Math.log(Math.max(1e-12, rng())) / tot;
      if (t + dt > horizonT) {
        t = horizonT;
        break;
      }
      t += dt;
      const u = rng() * tot;
      if (u < lH) harbor = true;
      else if (u < lH + lC) cap = true;
      else if (u < lH + lC + lN) {
        st += 1;
        if (st === 2 && flipOnS3) flipped = true;
      } else {
        st = 4;
        nSkip += 1;
        if (dualTriggerCorroboration) flipped = true;
      }
    }

    let prop;
    let fid;
    let crypto;
    let social;
    if (cap) {
      nC += 1;
      prop = 0.05;
      fid = 0.05;
      crypto = preCommittedSAC ? 1.0 : 0.0;
      social = 0.0;
    } else if (harbor) {
      nH += 1;
      prop = 0.85;
      fid = 0.90;
      crypto = preCommittedSAC ? 1.0 : 0.5;
      social = preCommittedSAC ? 0.85 : 0.35;
    } else if (st === 4) {
      nS5 += 1;
      prop = 0.98;
      fid = flipped ? 0.65 : 0.12;
      crypto = preCommittedSAC ? 1.0 : 0.0;
      social = flipped ? 0.72 : (preCommittedSAC ? 0.15 : 0.0);
    } else {
      nCens += 1;
      prop = st >= 2 ? 0.60 : 0.20;
      fid = st >= 3 ? 0.40 : 0.75;
      crypto = preCommittedSAC ? 1.0 : 0.0;
      social = flipped ? 0.55 : 0.10;
    }
    sumProp += prop;
    sumFid += fid;
    sumCrypto += crypto;
    sumSocial += social;
  }

  const mcRates = {
    harbor_secured: Number((nH / nTrajectories).toFixed(5)),
    suppressed_captured: Number((nC / nTrajectories).toFixed(5)),
    stage5_reframing: Number((nS5 / nTrajectories).toFixed(5)),
    right_censored_unresolved: Number((nCens / nTrajectories).toFixed(5)),
    direct_s3_skip_ambushes: Number((nSkip / nTrajectories).toFixed(5)),
  };

  const odeMaxDiff = Math.max(
    Math.abs(odeProbs.harbor_secured - mcRates.harbor_secured),
    Math.abs(odeProbs.suppressed_captured - mcRates.suppressed_captured),
    Math.abs(odeProbs.stage5_reframing - mcRates.stage5_reframing),
    Math.abs(odeProbs.right_censored_unresolved - mcRates.right_censored_unresolved)
  );

  const sCrypto = Number((sumCrypto / nTrajectories).toFixed(4));
  const sSocial = Number((sumSocial / nTrajectories).toFixed(4));
  const sFid = Number((sumFid / nTrajectories).toFixed(4));
  const sProp = Number((sumProp / nTrajectories).toFixed(4));

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P4_CUSTODY,
    instrumentId: 'p4.stage5_competing_risks_multistate_model',
    epistemicCeiling: 'SYNTHETIC_CONTROLLED_MODEL',
    interventionAuthority: {
      class: 'SYNTHETIC_COUNTERWORLD_PROBE',
      authorized_environment: 'SYNTHETIC_LOCAL_RESEARCH',
      private_person_inference: 'PROHIBITED',
      human_closure_required: true,
      automatic_execution: false,
    },
    atlas05Context: {
      edition_provenance: {
        module: 'plane4-custody-cells.js::runStage5MultistateModel',
        model_scope: 'PARAMETER_DEPENDENT_SYNTHETIC_MODEL_NO_EMPIRICAL_FIT',
        strategy_id: strategyId,
      },
      epistemic_coordinates: {
        ode_vs_mc_max_diff: Number(odeMaxDiff.toFixed(5)),
        cryptographic_contestability: sCrypto,
        semantic_causal_fidelity: sFid,
        institutional_social_recognition: sSocial,
        sovereign_disclosure_authority: 'HUMAN_SOVEREIGN_RESERVED',
      },
      covariance_and_nullity_state: { horizon_T: horizonT, n_trajectories: nTrajectories, seed },
      negative_control_outcomes: [],
      lineage_cluster_ids: [`stage5_${strategyId}`],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      ode_vs_mc_max_diff: encodeMathScalar(Number(odeMaxDiff.toFixed(5))),
      cryptographic_contestability: encodeMathScalar(sCrypto),
      semantic_causal_fidelity: encodeMathScalar(sFid),
      institutional_social_recognition: encodeMathScalar(sSocial),
    },
    payload: {
      model_scope_warning: 'PARAMETER_DEPENDENT_SYNTHETIC_MODEL_NO_EMPIRICAL_FIT',
      strategy_id: strategyId,
      parameters: { lamHarbor, lamCap, lamNext, lamSkipS5, preCommittedSAC, flipOnS3, dualTriggerCorroboration, horizonT },
      exact_markov_ode_probabilities: odeProbs,
      monte_carlo_rates: mcRates,
      ode_vs_mc_max_diff: Number(odeMaxDiff.toFixed(5)),
      four_non_fungible_coordinates: {
        propositional_circulation: sProp,
        cryptographic_contestability: sCrypto,
        semantic_causal_fidelity: sFid,
        institutional_social_recognition: sSocial,
        recognition_gap_crypto_minus_social: Number((sCrypto - sSocial).toFixed(4)),
        sovereign_disclosure_authority: 'HUMAN_SOVEREIGN_RESERVED',
      },
    },
    elapsedMs,
    executedAtUtc,
  });
}

// ============================================================================
// 4D. Bounded-Distance Threshold Cell Compiler: U_{3,6} Default vs U_{3,5}
// ============================================================================

function modP(x, p) {
  return ((x % p) + p) % p;
}

function modInvP(a, p) {
  let r = 1;
  let b = modP(a, p);
  let e = p - 2;
  while (e > 0) {
    if (e & 1) r = modP(r * b, p);
    b = modP(b * b, p);
    e >>= 1;
  }
  return r;
}

function interpolateQuadCoeffs(pts3, vals3, p) {
  let c0 = 0;
  let c1 = 0;
  let c2 = 0;
  for (let i = 0; i < 3; i += 1) {
    const others = pts3.filter((_, idx) => idx !== i);
    const den = modP((pts3[i] - others[0]) * (pts3[i] - others[1]), p);
    const scale = modP(vals3[i] * modInvP(den, p), p);
    c2 = modP(c2 + scale, p);
    c1 = modP(c1 - scale * (others[0] + others[1]), p);
    c0 = modP(c0 + scale * others[0] * others[1], p);
  }
  return [c0, c1, c2];
}

function getTriples(m) {
  const tris = [];
  for (let i = 0; i < m; i += 1) {
    for (let j = i + 1; j < m; j += 1) {
      for (let k = j + 1; k < m; k += 1) tris.push([i, j, k]);
    }
  }
  return tris;
}

export const CELL_SCHEMES = Object.freeze({
  U36_F257: Object.freeze({ m: 6, k: 3, q: 257, d_min: 4, clean_triple_count: 20, single_error_triple_threshold: 10 }),
  U36_F7: Object.freeze({ m: 6, k: 3, q: 7, d_min: 4, clean_triple_count: 20, single_error_triple_threshold: 10 }),
  U35_F7: Object.freeze({ m: 5, k: 3, q: 7, d_min: 3, clean_triple_count: 10, single_error_triple_threshold: 4 }),
});

export function compileThresholdCell(secretInt, {
  scheme = 'U36_F257',
  maskR1 = 19,
  maskR2 = 43,
} = {}) {
  const cfg = CELL_SCHEMES[scheme];
  if (!cfg) throw new Error(`UNKNOWN_CELL_SCHEME: ${scheme}`);
  const q = cfg.q;
  const s = modP(secretInt, q);
  const r1 = modP(maskR1, q);
  const r2 = modP(maskR2, q);
  const evalPoints = Array.from({ length: cfg.m }, (_, i) => i + 1);
  const shares = evalPoints.map((t) => modP(s + r1 * t + r2 * t * t, q));
  return deepFreeze({
    scheme,
    m: cfg.m,
    k: cfg.k,
    q,
    d_min: cfg.d_min,
    eval_points: evalPoints,
    shares,
  });
}

/**
 * Bounded-distance syndrome decoder over U_{3,6} (default) or U_{3,5} (historical).
 * On U_{3,6}:
 *   - 20/20 agreeing triples => CLEAN_RECOVERED
 *   - 10/20 agreeing triples => SINGLE_ERROR_CORRECTED_NODE_IDENTIFIED
 *   - <10 agreeing triples   => MULTI_ERROR_DETECTED_HOLD (0% silent framing, refuses actor attribution)
 */
export async function decodeThresholdCell({
  scheme = 'U36_F257',
  shares,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  const cfg = CELL_SCHEMES[scheme];
  if (!cfg) throw new Error(`UNKNOWN_CELL_SCHEME: ${scheme}`);
  if (!Array.isArray(shares) || shares.length !== cfg.m) {
    throw new Error(`EXPECTED_${cfg.m}_SHARES_FOR_${scheme}`);
  }
  const q = cfg.q;
  const evalPoints = Array.from({ length: cfg.m }, (_, i) => i + 1);
  const tris = getTriples(cfg.m);
  const polyVotes = new Map();
  const triPolys = [];

  for (const tri of tris) {
    const coeffs = interpolateQuadCoeffs(
      tri.map((i) => evalPoints[i]),
      tri.map((i) => modP(shares[i], q)),
      q
    );
    const key = coeffs.join(',');
    polyVotes.set(key, (polyVotes.get(key) || 0) + 1);
    triPolys.push({ tri, coeffs, key });
  }

  let bestKey = null;
  let bestCount = 0;
  let tieCount = 0;
  for (const [key, count] of polyVotes.entries()) {
    if (count > bestCount) {
      bestCount = count;
      bestKey = key;
      tieCount = 1;
    } else if (count === bestCount) {
      tieCount += 1;
    }
  }

  let status = 'MULTI_ERROR_DETECTED_HOLD';
  let recoveredSecret = null;
  let identifiedCorruptedNode = null;

  if (bestCount === cfg.clean_triple_count && tieCount === 1) {
    status = 'CLEAN_RECOVERED';
    recoveredSecret = Number(bestKey.split(',')[0]);
  } else if (bestCount === cfg.single_error_triple_threshold && tieCount === 1) {
    status = 'SINGLE_ERROR_CORRECTED_NODE_IDENTIFIED';
    recoveredSecret = Number(bestKey.split(',')[0]);
    const cleanSet = new Set();
    for (const item of triPolys) {
      if (item.key === bestKey) item.tri.forEach((idx) => cleanSet.add(idx));
    }
    const suspects = evalPoints.map((_, i) => i).filter((idx) => !cleanSet.has(idx));
    identifiedCorruptedNode = suspects.length === 1 ? suspects[0] : null;
  }

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P4_CUSTODY,
    instrumentId: 'p4.threshold_cell_syndrome_decoder',
    epistemicCeiling: 'FORMAL_ALGEBRAIC_THEOREM',
    atlas05Context: {
      edition_provenance: {
        module: 'plane4-custody-cells.js::decodeThresholdCell',
        scheme,
        bounded_distance_ceiling: '1_ERROR_CORRECT_2_ERROR_REJECT_ON_U36',
      },
      epistemic_coordinates: {
        status,
        max_agreeing_triples: bestCount,
        total_triples: tris.length,
        recovered_secret: recoveredSecret,
        identified_corrupted_node: identifiedCorruptedNode,
      },
      covariance_and_nullity_state: { m: cfg.m, k: cfg.k, q: cfg.q, d_min: cfg.d_min },
      negative_control_outcomes: [],
      lineage_cluster_ids: [`cell_${scheme}`],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      max_agreeing_triples: encodeMathScalar(bestCount),
      recovered_secret: encodeMathScalar(recoveredSecret, { notApplicable: recoveredSecret === null }),
    },
    payload: {
      scheme,
      m: cfg.m,
      k: cfg.k,
      q: cfg.q,
      d_min: cfg.d_min,
      status,
      max_agreeing_triples: bestCount,
      total_triples: tris.length,
      tie_count: tieCount,
      recovered_secret: recoveredSecret,
      identified_corrupted_node: identifiedCorruptedNode,
      malicious_actors_identified: status === 'SINGLE_ERROR_CORRECTED_NODE_IDENTIFIED' ? [identifiedCorruptedNode] : null,
      beyond_bounded_distance_warning: status === 'MULTI_ERROR_DETECTED_HOLD'
        ? 'Detected >=2 errors (no silent framing; refuses multi-liar attribution).'
        : null,
    },
    elapsedMs,
    executedAtUtc,
  });
}

/**
 * Explicit witness proving U_{3,6} is bounded-distance ONLY (NOT general multi-error immune):
 * Under a 3-liar coordinated forgery on nodes [0,1,2] forming a valid alternate quadratic g(t),
 * g(t) ties clean nodes [3,4,5] with 1 triple each (if independent) or can reach 4 agreeing
 * triples if 1 clean node happens to intersect g(t) — and if 4 liars collude, they overpower!
 * Moreover, even when 3 liars are detected as HOLD, malicious actors are NOT identifiable.
 */
export async function demonstrateThreeErrorCeilingBreak() {
  const cell = compileThresholdCell(3, { scheme: 'U36_F7', maskR1: 2, maskR2: 5 });
  const evalPts = cell.eval_points;
  // 3 liars [0,1,2] forge shares on fake polynomial g(t) = 1 + 0*t + 0*t^2 (secret 1 != 3)
  const forgedShares = cell.shares.slice();
  for (const i of [0, 1, 2]) forgedShares[i] = 1;
  const res3Liars = await decodeThresholdCell({ scheme: 'U36_F7', shares: forgedShares });

  // 4 liars [0,1,2,3] forge shares on fake polynomial g(t) = 1 + 0*t + 0*t^2 -> 4 agreeing triples < 10 still HOLDs on U36!
  // Wait: at >= 5 liars (or 4 liars matching 1 clean node => 5 nodes on g(t) => 10 triples!!):
  // Let's find a fake quadratic g(t) passing through clean node 4's value and forged on 4 nodes [0,1,2,3] -> 5 nodes on fake g(t)!
  const t4 = evalPts[4];
  const y4 = cell.shares[4];
  // Fake g(t) = y4 + 0*t + 0*t^2 (constant y4 != cell polynomial unless s=y4,r1=0,r2=0)
  const fake5Shares = cell.shares.slice();
  for (const i of [0, 1, 2, 3]) fake5Shares[i] = y4;
  const resOverpower = await decodeThresholdCell({ scheme: 'U36_F7', shares: fake5Shares });

  return deepFreeze({
    three_liar_result_status: res3Liars.payload.status,
    three_liar_malicious_actors_identified: res3Liars.payload.malicious_actors_identified,
    four_liar_plus_one_collision_status: resOverpower.payload.status,
    four_liar_plus_one_recovered_wrong_secret: resOverpower.payload.recovered_secret,
    true_secret: 3,
    proves_general_multi_error_immunity_false: resOverpower.payload.recovered_secret !== 3,
  });
}
