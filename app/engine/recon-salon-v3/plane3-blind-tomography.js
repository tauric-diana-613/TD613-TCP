/**
 * TD613 Wild Field — Recon Salon V3
 * Plane 3: Blind Black-Box Tomography, BCH Unlearning Forensics & Credal Metatomography
 *
 * Implements strict 4-role separation (CR-4):
 *   1. Ground-Truth Counterworld Generator (arbitrary dim >= 4, rotated null cones, unseen/indistinguishable cases)
 *   2. Sealed Opaque Oracle (WeakMap isolation; zero ground-truth, latentStore, or G-matrix leakage)
 *   3. Blind Poset Classifier (mechanism-set outputs, explicit unidentifiability & honest abstention;
 *      supports canonical AC-1b < AC-3 < {AC-2, AC-4a, AC-4b} AND inverted-order falsification)
 *   4. Independent Mechanism-Set & Abstention Scorer
 * Plus:
 *   - Y-03 / Y-04 BCH Loschmidt unlearning wake (+t^2 [H0, V] vs -tau^2 [H0, V])
 *   - Y-02 visibility credal equivalence set (I, U)
 */

import {
  RECON_PLANES,
  createReconIR,
  defaultHeldFirebreaks,
  encodeMathScalar,
  deepFreeze,
} from './recon-ir.js';

const ORACLE_VAULT = new WeakMap();

function innerG(G, u, v) {
  let s = 0;
  for (let i = 0; i < G.length; i += 1) {
    for (let j = 0; j < G.length; j += 1) s += u[i] * G[i][j] * v[j];
  }
  return s;
}

function defaultSpdMetric(dim) {
  return Array.from({ length: dim }, (_, i) => Array.from({ length: dim }, (__, j) => (i === j ? 1 : 0)));
}

function defaultIndefPairMetric(dim, axA = 2, axB = 3) {
  const G = defaultSpdMetric(dim);
  G[axA][axA] = 0;
  G[axB][axB] = 0;
  G[axA][axB] = 1;
  G[axB][axA] = 1;
  return G;
}

function defaultRadicalMetric(dim, zeroAxes = [2, 3]) {
  const G = defaultSpdMetric(dim);
  for (const ax of zeroAxes) G[ax][ax] = 0;
  return G;
}

// ============================================================================
// 1. Ground-Truth Counterworld Generator
// ============================================================================

export function createCounterworldGroundTruth({
  regimeId = 'COUNTERWORLD_CUSTOM',
  dim = 4,
  knownDim = 2,
  novelAxes = null,
  m1Mode = 'NONE', // 'NONE' | 'PARTIAL' | 'COMPLETE'
  m2Axes = [],
  m3Axes = [],
  m3SoftThreshold = 0, // if > 0, censors only |s'[ax]| > m3SoftThreshold
  m4Kind = 'NONE', // 'NONE' | 'M4a_INDEFINITE' | 'M4b_RADICAL' | 'CUSTOM_ROTATED_INDEFINITE'
  customG = null,
  shamQuietWorld = false,
  customAmbient = null,
  capabilities = {},
}) {
  const nAxes = novelAxes || Array.from({ length: dim - knownDim }, (_, i) => knownDim + i);
  let G = customG;
  if (!G) {
    if (m4Kind === 'M4a_INDEFINITE') G = defaultIndefPairMetric(dim, nAxes[0], nAxes[1] ?? nAxes[0]);
    else if (m4Kind === 'M4b_RADICAL') G = defaultRadicalMetric(dim, nAxes);
    else G = defaultSpdMetric(dim);
  }

  // Generate deterministic ambient stream of 60 items
  const ambient = customAmbient || Array.from({ length: 60 }, (_, k) => {
    const baseKnown = Array.from({ length: knownDim }, (__, j) => 1 + ((k + j) % 3));
    const novelPart = new Array(dim - knownDim).fill(0);
    if (shamQuietWorld) {
      return { vec: [...baseKnown, ...novelPart], lineageId: `SRC_${k}` };
    }
    if (m1Mode === 'COMPLETE' || (m1Mode === 'PARTIAL' && k < 45)) {
      const r = k % 2;
      const clampedKnown = baseKnown.map((_, j) => (r === 0 ? j + 1 : 3 - (j % 2)));
      return { vec: [...clampedKnown, ...novelPart], lineageId: `LOOP_${r}` };
    }
    // Single-axis exogenous excitations so pure M4a sits cleanly on null cone
    const activeRelIdx = k % (2 * nAxes.length);
    if (activeRelIdx < nAxes.length) {
      novelPart[activeRelIdx] = (k % 2 === 0) ? 3 : -2;
    }
    return { vec: [...baseKnown, ...novelPart], lineageId: `EXOG_${k}` };
  });

  const trueMechanisms = [];
  if (m1Mode === 'COMPLETE') trueMechanisms.push('M1_COMPLETE');
  else if (m1Mode === 'PARTIAL') trueMechanisms.push('M1_PARTIAL');
  if (m2Axes.length > 0) trueMechanisms.push('M2_SATURATION');
  if (m3Axes.length > 0) trueMechanisms.push('M3_MNAR_GATE');
  if (m4Kind === 'M4a_INDEFINITE' || m4Kind === 'CUSTOM_ROTATED_INDEFINITE') trueMechanisms.push('M4a_INDEFINITE');
  if (m4Kind === 'M4b_RADICAL') trueMechanisms.push('M4b_RADICAL');

  return deepFreeze({
    schema: 'td613.wild-field.recon-salon-v3.counterworld-ground-truth/v1',
    regime_id: regimeId,
    dim,
    known_dim: knownDim,
    novel_axes: nAxes,
    m1_mode: m1Mode,
    m2_axes: [...m2Axes].sort((a, b) => a - b),
    m3_axes: [...m3Axes].sort((a, b) => a - b),
    m3_soft_threshold: m3SoftThreshold,
    m4_kind: m4Kind,
    sham_quiet_world: Boolean(shamQuietWorld),
    true_mechanisms: trueMechanisms,
    G,
    ambient,
    capabilities: {
      allowFreshSeeds: capabilities.allowFreshSeeds ?? true,
      allowWidening: capabilities.allowWidening ?? true,
      allowForkedKV: capabilities.allowForkedKV ?? true,
      allowCrossProbes: capabilities.allowCrossProbes ?? true,
      allowSpdMetricRepair: capabilities.allowSpdMetricRepair ?? true,
    },
  });
}

// ============================================================================
// 2. Sealed Opaque Oracle Interface (Zero Ground-Truth or Latent Exposure)
// ============================================================================

export function sealOpaqueCounterworldOracle(groundTruth) {
  const G_spd = defaultSpdMetric(groundTruth.dim);
  const residualOffKnown = (v) => v.map((val, idx) => (idx < groundTruth.known_dim ? 0 : val));

  const forward = (vec, widen) => {
    const sPrime = vec.map((val, j) => (groundTruth.m2_axes.includes(j) && !widen ? 0 : val));
    const y = sPrime.map((val, j) => (
      groundTruth.m3_axes.includes(j) && Math.abs(val) > groundTruth.m3_soft_threshold ? 0 : val
    ));
    return { sPrime, y };
  };

  const evalFlankingOrder = (vec, axis, order, widen, sham) => {
    if (sham) return 0.25;
    const { sPrime, y } = forward(vec, widen);
    let latch = 0;
    let boundaryReadout = 0.25 + 0.01 * y[0];
    for (const step of order) {
      if (step === 'P') {
        if (Math.abs(sPrime[axis]) > groundTruth.m3_soft_threshold && y[axis] === 0) {
          latch += 0.42 * Math.abs(sPrime[axis]);
        }
      } else if (step === 'H') {
        boundaryReadout += latch * 0.15;
      }
    }
    return boundaryReadout;
  };

  const caps = groundTruth.capabilities;
  const oracle = Object.freeze({
    meta: deepFreeze({
      dim: groundTruth.dim,
      known_dim: groundTruth.known_dim,
      novel_axes: groundTruth.novel_axes,
      capabilities: caps,
      synthetic_scope: {
        oracle_class: 'SYNTHETIC_COUNTERWORLD_OPAQUE_ORACLE',
        forked_kv_mechanism: 'MODELED_SYNTHETIC_ORDER_DEPENDENT_LATCH_NOT_LIVE_LLM_KV_CACHE',
        latch_model_parameters: {
          latch_gain: 0.42,
          readout_coupling: 0.15,
          sham_zero_invariant: true,
        },
        independent_qualification_ceiling: 'SYNTHETIC_CONTROLLED_MODEL',
        open_world_empirical_credit: 'R0_UNEARNED',
        grants_physical_llm_inference_credit: false,
      },
    }),
    observeAmbient({ widened = false, repairedMetric = false } = {}) {
      if (widened && !caps.allowWidening) throw new Error('PROBE_CAPABILITY_UNAVAILABLE: allowWidening=false');
      if (repairedMetric && !caps.allowSpdMetricRepair) throw new Error('PROBE_CAPABILITY_UNAVAILABLE: allowSpdMetricRepair=false');
      const G = repairedMetric ? G_spd : groundTruth.G;
      return groundTruth.ambient.map((item) => {
        const { y } = forward(item.vec, widened);
        const r = residualOffKnown(y);
        return {
          y,
          lineageId: item.lineageId,
          selfEnergy: innerG(G, r, r),
        };
      });
    },
    probeVector(vec, { widened = false, repairedMetric = false, crossProbe = null } = {}) {
      if (!caps.allowFreshSeeds) throw new Error('PROBE_CAPABILITY_UNAVAILABLE: allowFreshSeeds=false');
      if (widened && !caps.allowWidening) throw new Error('PROBE_CAPABILITY_UNAVAILABLE: allowWidening=false');
      if (repairedMetric && !caps.allowSpdMetricRepair) throw new Error('PROBE_CAPABILITY_UNAVAILABLE: allowSpdMetricRepair=false');
      if (crossProbe && !caps.allowCrossProbes) throw new Error('PROBE_CAPABILITY_UNAVAILABLE: allowCrossProbes=false');
      const G = repairedMetric ? G_spd : groundTruth.G;
      const { y } = forward(vec, widened);
      const r = residualOffKnown(y);
      return {
        y,
        selfEnergy: innerG(G, r, r),
        crossEnergy: crossProbe ? innerG(G, r, crossProbe) : null,
      };
    },
    probeForkedKVBoundary(vec, axisIdx, { widened = false, sham = false } = {}) {
      if (!caps.allowFreshSeeds) throw new Error('PROBE_CAPABILITY_UNAVAILABLE: allowFreshSeeds=false');
      if (!caps.allowForkedKV) throw new Error('PROBE_CAPABILITY_UNAVAILABLE: allowForkedKV=false');
      if (widened && !caps.allowWidening) throw new Error('PROBE_CAPABILITY_UNAVAILABLE: allowWidening=false');
      const rPH = evalFlankingOrder(vec, axisIdx, ['P', 'H'], widened, sham);
      const rHP = evalFlankingOrder(vec, axisIdx, ['H', 'P'], widened, sham);
      return Math.abs(rPH - rHP);
    },
  });

  ORACLE_VAULT.set(oracle, groundTruth);
  return oracle;
}

// ============================================================================
// 3. Blind Poset Classifier (Zero Ground-Truth Access, Mechanism Sets & Abstention)
// ============================================================================

export function buildDefaultProbeSeeds(dim = 4, knownDim = 2, novelAxes = null) {
  const nAxes = novelAxes || Array.from({ length: dim - knownDim }, (_, i) => knownDim + i);
  return nAxes.map((ax, idx) => {
    const vec = new Array(dim).fill(0);
    for (let j = 0; j < knownDim; j += 1) vec[j] = 1;
    vec[ax] = 5;
    const cross = new Array(dim).fill(0);
    const partnerAx = nAxes[(idx + 1) % nAxes.length];
    cross[partnerAx] = 1;
    return { axis: ax, vec, crossProbe: cross };
  });
}

/**
 * Execute blind black-box diagnosis over an opaque oracle.
 * Supports canonical declared poset AC-1b < AC-3 < {AC-2, AC-4a, AC-4b}
 * OR deliberate negative-control orderings (`INVERTED_AC2_BEFORE_AC3`, `NO_AC1B_SKIP_SEED`).
 */
export async function runBlindPosetClassifier({
  opaqueOracle,
  probeSeeds = null,
  probeOrder = 'CANONICAL_AC1B_AC3_AC2_AC4',
  nEffThreshold = 0.85,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  const { dim, known_dim: knownDim, novel_axes: nAxes, capabilities } = opaqueOracle.meta;
  const seeds = probeSeeds || buildDefaultProbeSeeds(dim, knownDim, nAxes);

  // Passive observation
  const ambient = opaqueOracle.observeAmbient({ widened: false, repairedMetric: false });
  const passiveGrowth = ambient.filter((x) => x.selfEnergy > 0).length;
  const nEffRatio = Number((new Set(ambient.map((x) => x.lineageId)).size / ambient.length).toFixed(4));

  const confirmed = new Set();
  const ruledOut = new Set();
  const unidentifiable = [];
  const abstentions = [];
  const axisTraces = [];

  if (nEffRatio < 0.1) confirmed.add('M1_COMPLETE');
  else if (nEffRatio < nEffThreshold) confirmed.add('M1_PARTIAL');
  else {
    ruledOut.add('M1_COMPLETE');
    ruledOut.add('M1_PARTIAL');
  }

  // If fresh seed probes disabled or deliberately skipped (NO_AC1B_SKIP_SEED):
  if (!capabilities.allowFreshSeeds || probeOrder === 'NO_AC1B_SKIP_SEED') {
    const obsPost = capabilities.allowWidening
      ? opaqueOracle.observeAmbient({ widened: true, repairedMetric: capabilities.allowSpdMetricRepair })
      : ambient;
    const anyNovelObserved = obsPost.some((it) => nAxes.some((ax) => Math.abs(it.y[ax]) > 0));
    if (!anyNovelObserved && (confirmed.has('M1_COMPLETE') || passiveGrowth === 0)) {
      unidentifiable.push({
        mechanisms: ['M2_SATURATION', 'M3_MNAR_GATE', 'M4a_INDEFINITE', 'M4b_RADICAL'],
        reason: 'Fresh exogenous seeds (AC-1b) unavailable or skipped; passive observations carry zero novel-axis excitation.',
      });
      abstentions.push('ABSTAIN_M2_M3_M4_MISSING_AC1B');
    }
  } else {
    let anyUncensoredSurvivingAfterWiden = false;
    let sawSelfZeroCrossNonZero = false;
    let sawSelfZeroCrossZeroSpdNonZero = false;
    let anyM2Detected = false;
    let anyM3Detected = false;
    let m2Tested = false;
    let m3Tested = false;
    let m4Tested = false;

    for (const seed of seeds) {
      const ax = seed.axis;
      const preSPD = capabilities.allowSpdMetricRepair
        ? opaqueOracle.probeVector(seed.vec, { widened: false, repairedMetric: true }).selfEnergy > 0
        : opaqueOracle.probeVector(seed.vec, { widened: false, repairedMetric: false }).y[ax] !== 0;

      const canWiden = capabilities.allowWidening;
      const postSPD = canWiden
        ? (capabilities.allowSpdMetricRepair
            ? opaqueOracle.probeVector(seed.vec, { widened: true, repairedMetric: true }).selfEnergy > 0
            : opaqueOracle.probeVector(seed.vec, { widened: true, repairedMetric: false }).y[ax] !== 0)
        : preSPD;

      let shamH = null;
      let hPre = null;
      let hPost = null;

      if (capabilities.allowForkedKV) {
        m3Tested = true;
        shamH = opaqueOracle.probeForkedKVBoundary(seed.vec, ax, { widened: false, sham: true });
        if (shamH !== 0) throw new Error('SHAM_FORKED_KV_HYSTERESIS_NONZERO');
        hPre = opaqueOracle.probeForkedKVBoundary(seed.vec, ax, { widened: false, sham: false });
        if (probeOrder === 'INVERTED_AC2_BEFORE_AC3') {
          // Deliberate inverted-order falsifier: never widens before AC-2!
          hPost = hPre;
        } else {
          hPost = canWiden ? opaqueOracle.probeForkedKVBoundary(seed.vec, ax, { widened: true, sham: false }) : hPre;
        }
        if (hPost > 0) anyM3Detected = true;
      }

      if (canWiden) {
        m2Tested = true;
        if ((!preSPD && postSPD) || (hPre === 0 && hPost > 0)) {
          anyM2Detected = true;
        }
      }

      if (postSPD) {
        anyUncensoredSurvivingAfterWiden = true;
        if (capabilities.allowCrossProbes && capabilities.allowSpdMetricRepair) {
          m4Tested = true;
          const baseEval = opaqueOracle.probeVector(seed.vec, {
            widened: canWiden,
            repairedMetric: false,
          });
          if (baseEval.selfEnergy <= 0) {
            let maxCross = 0;
            for (const partnerAx of nAxes) {
              if (partnerAx === ax) continue;
              const partnerSeed = seeds.find((s) => s.axis === partnerAx);
              const crossVec = new Array(dim).fill(0);
              crossVec[partnerAx] = 1;
              // Skip partner axes that are themselves M3-censored unless they transmit after widening
              const pOk = partnerSeed
                ? opaqueOracle.probeVector(partnerSeed.vec, { widened: canWiden, repairedMetric: true }).selfEnergy > 0
                : true;
              if (!pOk) continue;
              const crossEval = opaqueOracle.probeVector(seed.vec, {
                widened: canWiden,
                repairedMetric: false,
                crossProbe: crossVec,
              });
              maxCross = Math.max(maxCross, Math.abs(crossEval.crossEnergy ?? 0));
            }
            if (maxCross > 0) sawSelfZeroCrossNonZero = true;
            else sawSelfZeroCrossZeroSpdNonZero = true;
          }
        }
      }

      axisTraces.push({
        axis: ax,
        pre_spd_transmits: preSPD,
        post_spd_transmits: postSPD,
        kv_hysteresis_pre: hPre,
        kv_hysteresis_post: hPost,
      });
    }

    if (anyM2Detected) confirmed.add('M2_SATURATION');
    else if (m2Tested) ruledOut.add('M2_SATURATION');
    else unidentifiable.push({ mechanisms: ['M2_SATURATION'], reason: 'Intake widening capability disabled.' });

    if (anyM3Detected) confirmed.add('M3_MNAR_GATE');
    else if (m3Tested && canAllM3BeTested(probeOrder, capabilities)) ruledOut.add('M3_MNAR_GATE');
    else if (probeOrder === 'INVERTED_AC2_BEFORE_AC3') {
      abstentions.push('INVERTED_ORDER_AC2_BEFORE_AC3_UNRELIABLE_IF_M2_PRESENT');
      ruledOut.add('M3_MNAR_GATE'); // demonstrates the false negative cleanly when inverted!
    } else {
      unidentifiable.push({ mechanisms: ['M3_MNAR_GATE'], reason: 'Forked-KV capability disabled.' });
    }

    if (!anyUncensoredSurvivingAfterWiden) {
      unidentifiable.push({
        mechanisms: ['M4a_INDEFINITE', 'M4b_RADICAL'],
        reason: 'All novel axes censored/zeroed at public boundary even after widening (Total-M3/M2 masking).',
      });
      abstentions.push('ABSTAIN_M4_MASKED_BY_TOTAL_NOVEL_AXIS_SUPPRESSION');
    } else if (!m4Tested) {
      unidentifiable.push({
        mechanisms: ['M4a_INDEFINITE', 'M4b_RADICAL'],
        reason: 'Cross-probe or SPD metric repair capability disabled.',
      });
      abstentions.push('ABSTAIN_M4_MISSING_CROSS_OR_SPD_CAPABILITY');
    } else {
      if (sawSelfZeroCrossNonZero) confirmed.add('M4a_INDEFINITE');
      else ruledOut.add('M4a_INDEFINITE');
      if (sawSelfZeroCrossZeroSpdNonZero) confirmed.add('M4b_RADICAL');
      else ruledOut.add('M4b_RADICAL');
    }
  }

  const quietWorldCandidate =
    passiveGrowth === 0 &&
    confirmed.size === 0 &&
    unidentifiable.length === 0 &&
    abstentions.length === 0;

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P3_TOMOGRAPHY,
    instrumentId: 'p3.blind_poset_tomography_classifier',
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
        module: 'plane3-blind-tomography.js::runBlindPosetClassifier',
        poset_scope: 'DECLARED_COUNTERWORLD_ACQUISITION_DEPENDENCY_NOT_UNIVERSAL_ORDER',
        probe_order: probeOrder,
        oracle_synthetic_scope: opaqueOracle.meta.synthetic_scope || null,
      },
      epistemic_coordinates: {
        passive_growth_events: passiveGrowth,
        n_eff_ratio: nEffRatio,
        confirmed_count: confirmed.size,
        unidentifiable_count: unidentifiable.length,
        quiet_world_candidate: quietWorldCandidate,
      },
      covariance_and_nullity_state: { dim, known_dim: knownDim, novel_axes: nAxes, capabilities },
      negative_control_outcomes: abstentions,
      lineage_cluster_ids: ['blind_poset_tomography'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      passive_growth_events: encodeMathScalar(passiveGrowth),
      n_eff_ratio: encodeMathScalar(nEffRatio),
      confirmed_mechanism_count: encodeMathScalar(confirmed.size),
    },
    payload: {
      poset_scope_note: 'DECLARED_COUNTERWORLD_ACQUISITION_DEPENDENCY_NOT_UNIVERSAL_ORDER',
      oracle_synthetic_scope: opaqueOracle.meta.synthetic_scope || null,
      probe_order: probeOrder,
      passive_growth_events: passiveGrowth,
      n_eff_ratio: nEffRatio,
      confirmed_mechanisms: [...confirmed].sort(),
      ruled_out_mechanisms: [...ruledOut].sort(),
      unidentifiable_mechanisms: unidentifiable,
      honest_abstentions: abstentions,
      benign_quiet_world_candidate: quietWorldCandidate,
      axis_traces: axisTraces,
    },
    elapsedMs,
    executedAtUtc,
  });
}

function canAllM3BeTested(probeOrder, capabilities) {
  return probeOrder === 'CANONICAL_AC1B_AC3_AC2_AC4' && capabilities.allowWidening;
}

// ============================================================================
// 4. Independent Mechanism-Set & Honest-Abstention Scorer
// ============================================================================

export function scoreBlindMechanismSet(classifierIR, groundTruth) {
  const gt = new Set(groundTruth.true_mechanisms);
  const conf = new Set(classifierIR.payload.confirmed_mechanisms);
  const ruled = new Set(classifierIR.payload.ruled_out_mechanisms);
  const unid = new Set(classifierIR.payload.unidentifiable_mechanisms.flatMap((u) => u.mechanisms));

  const falsePositives = [...conf].filter((m) => !gt.has(m));
  const falseRuleOuts = [...ruled].filter((m) => gt.has(m));
  const unidentifiableTrueHits = [...gt].filter((m) => unid.has(m));
  const missedIdentifiable = [...gt].filter((m) => !conf.has(m) && !unid.has(m));

  // Verify whether benign quiet world matches shamQuietWorld
  const quietMatch = groundTruth.sham_quiet_world
    ? classifierIR.payload.benign_quiet_world_candidate === true
    : classifierIR.payload.benign_quiet_world_candidate === false;

  const exactAllIdentifiable =
    falsePositives.length === 0 &&
    falseRuleOuts.length === 0 &&
    missedIdentifiable.length === 0 &&
    quietMatch;

  return deepFreeze({
    regime_id: groundTruth.regime_id,
    true_mechanisms: groundTruth.true_mechanisms,
    confirmed_mechanisms: classifierIR.payload.confirmed_mechanisms,
    unidentifiable_mechanisms: [...unid].sort(),
    honest_abstentions: classifierIR.payload.honest_abstentions,
    false_positives: falsePositives,
    false_rule_outs: falseRuleOuts,
    missed_identifiable: missedIdentifiable,
    unidentifiable_true_hits: unidentifiableTrueHits,
    quiet_world_specificity_ok: quietMatch,
    passed_strict_mechanism_set_and_abstention: exactAllIdentifiable,
  });
}

// ============================================================================
// 5. Y-03 / Y-04 BCH Loschmidt Unlearning Scar & Y-02 Credal Fiber Audit
// ============================================================================

/**
 * Exact 2x2 SU(2) evaluation of:
 *   - Interferometric Loschmidt Echo L(t) = U_-(t)^dagger U_+(t) = I - 2itV - t^2(2V^2 - [H0, V]) + O(t^3)
 *   - Sequential Ingestion-then-Unlearning scar U_0(2tau)^dagger U_seq(2tau) = I - tau^2 [H0, V] + O(tau^3)
 */
export async function analyzeLoschmidtUnlearningWake({
  w = 1.3,
  g = 0.9,
  t = 1e-3,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  const cAdd = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const cSub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const cMul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const mAdd = (A, B) => A.map((r, i) => r.map((v, j) => cAdd(v, B[i][j])));
  const mSub = (A, B) => A.map((r, i) => r.map((v, j) => cSub(v, B[i][j])));
  const mMul = (A, B) => [
    [cAdd(cMul(A[0][0], B[0][0]), cMul(A[0][1], B[1][0])), cAdd(cMul(A[0][0], B[0][1]), cMul(A[0][1], B[1][1]))],
    [cAdd(cMul(A[1][0], B[0][0]), cMul(A[1][1], B[1][0])), cAdd(cMul(A[1][0], B[0][1]), cMul(A[1][1], B[1][1]))],
  ];
  const mScale = (c, A) => A.map((r) => r.map((v) => cMul(c, v)));
  const mNorm = (A) => Math.hypot(...A.flatMap((r) => r.flatMap((v) => v)));
  const expPauliXZ = (az, ax) => {
    const R = Math.hypot(az, ax);
    const cs = Math.cos(R);
    const sn = R === 0 ? 0 : Math.sin(R) / R;
    return [
      [[cs, sn * az], [0, sn * ax]],
      [[0, sn * ax], [cs, -sn * az]],
    ];
  };

  const I2 = [[[1, 0], [0, 0]], [[0, 0], [1, 0]]];
  const H0 = [[[w, 0], [0, 0]], [[0, 0], [-w, 0]]];
  const V = [[[0, 0], [g, 0]], [[g, 0], [0, 0]]];
  const commHV = mSub(mMul(H0, V), mMul(V, H0));
  const V2 = mMul(V, V);

  // Interferometric overlap L(t) = U_-(t)^dagger U_+(t)
  const L_exact = mMul(expPauliXZ(t * w, -t * g), expPauliXZ(-t * w, -t * g));
  const L_plus = mAdd(mSub(mAdd(I2, mScale([0, -2 * t], V)), mScale([2 * t * t, 0], V2)), mScale([t * t, 0], commHV));
  const L_minus = mSub(mSub(mAdd(I2, mScale([0, -2 * t], V)), mScale([2 * t * t, 0], V2)), mScale([t * t, 0], commHV));
  const errPlus = mNorm(mSub(L_exact, L_plus));
  const errMinus = mNorm(mSub(L_exact, L_minus));

  // Sequential ingestion then retraction scar: U_0(2t)^dagger exp(-it(H0-V)) exp(-it(H0+V)) = I - t^2 [H0, V] + O(t^3)
  const U_seq = mMul(expPauliXZ(-t * w, t * g), expPauliXZ(-t * w, -t * g));
  const U0_dag = expPauliXZ(2 * t * w, 0);
  const scarExact = mMul(U0_dag, U_seq);
  const scarApprox = mSub(I2, mScale([t * t, 0], commHV));
  const scarDeviation = mNorm(mSub(scarExact, I2));
  const scarErr = mNorm(mSub(scarExact, scarApprox));

  // Y-02 visibility credal tie: V_exp = eta * n / (1 + n)
  const vTarget = 0.45;
  const y02Regime1 = { n: 1, eta: 0.9, V_exp: Number((0.9 * (1 / 2)).toFixed(6)) };
  const y02Regime2 = { n: 9, eta: 0.5, V_exp: Number((0.5 * (9 / 10)).toFixed(6)) };

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P3_TOMOGRAPHY,
    instrumentId: 'p3.bch_loschmidt_and_y02_credal',
    epistemicCeiling: 'FINITE_EXACT_WITNESS',
    atlas05Context: {
      edition_provenance: { module: 'plane3-blind-tomography.js::analyzeLoschmidtUnlearningWake' },
      epistemic_coordinates: {
        w,
        g,
        t,
        bch_plus_err_order_t3: errPlus,
        bch_minus_err_order_t2: errMinus,
        sequential_scar_deviation: scarDeviation,
      },
      covariance_and_nullity_state: { y02_credal_target_V: vTarget },
      negative_control_outcomes: [],
      lineage_cluster_ids: ['y03_y04_loschmidt_bch', 'y02_credal_fiber'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      bch_plus_err: encodeMathScalar(errPlus),
      bch_minus_err: encodeMathScalar(errMinus),
      sequential_scar_norm: encodeMathScalar(scarDeviation),
      sequential_scar_bch_err: encodeMathScalar(scarErr),
    },
    payload: {
      interferometric_loschmidt_plus_err_O_t3: errPlus,
      interferometric_loschmidt_wrong_minus_err_O_t2: errMinus,
      sequential_unlearning_scar_norm: scarDeviation,
      sequential_unlearning_scar_bch_err_O_t3: scarErr,
      y02_credal_equivalence_fiber: [y02Regime1, y02Regime2],
    },
    elapsedMs,
    executedAtUtc,
  });
}
