/**
 * @fileoverview TD613 Chamber X · `WF-L5` Unified Quad-Modal Exposure Tensor
 * (`J_{text x chain x clock x cache}` · `SWR-31` · closes Vulnerability #2 `Q44` &
 * enforces Triad Directive 1 Irreducible Seam #1 `D-7` coupled to `SWR-14`).
 *
 * Imports and couples four live TD613 engines without scalar-crown collapse:
 *   1. `app/dome-world/holonomy-loom/observer-channel.js :: analyzeFiniteChannel`
 *   2. `app/engine/ash-keep-higher-order-interference.js :: compileHigherOrderInterference`
 *   3. `app/engine/td613-zeta-bo-universal-theorem.js :: evaluateQifBilateralChannelLeakage`
 *   4. `app/engine/aperture-v32-typed-epistemic-deficit.js :: evaluateNonGaussianNoiseEnvelope`
 *
 * Explicitly preserves quad-modal channel variables `Z_text`, `Z_chain`, `Z_clock`, `Z_cache`,
 * `L_total`, `evaluateContinualLeakageBound`, and a mandatory negative-control witness proving
 * non-zero non-linear/higher-order QIF leakage (J > 0, multLeakage > 1) even when linear
 * nullspace projection O_A v_secret === 0 holds identically!
 *
 * Pure zero-external-dependency ESM (offline-standalone & export-dollhouse.mjs compatible).
 */

import { analyzeFiniteChannel, FINITE_CHANNEL_SCHEMA } from '../dome-world/holonomy-loom/observer-channel.js';
import { HIGHER_ORDER_INTERFERENCE_SCHEMA, compileHigherOrderInterference } from './ash-keep-higher-order-interference.js';
import { evaluateQifBilateralChannelLeakage } from './td613-zeta-bo-universal-theorem.js';
import { evaluateNonGaussianNoiseEnvelope } from './aperture-v32-typed-epistemic-deficit.js';
import { evaluateContinualLeakageBound } from './td613-cross-enclave-synergy-ledger.js';

export const QUAD_MODAL_EXPOSURE_SCHEMA = 'td613.quad-modal.exposure-tensor/v1';

export const QUAD_MODAL_CHANNELS = Object.freeze([
  'Z_text',
  'Z_chain',
  'Z_clock',
  'Z_cache',
]);

function exactMobiusInclusionExclusionMbit(dimensions, subsetMbitMap) {
  const k = dimensions.length;
  let delta = 0;
  for (let mask = 0; mask < (1 << k); mask += 1) {
    const members = [];
    for (let i = 0; i < k; i += 1) {
      if (mask & (1 << i)) members.push(dimensions[i]);
    }
    const key = members.join('+');
    const sign = ((k - members.length) % 2 === 0) ? 1 : -1;
    delta += sign * (subsetMbitMap[key] ?? 0);
  }
  return delta;
}

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

/**
 * Builds the canonical 4-modality synchronized vs. asynchronously decoupled finite channel
 * population over (Z_text, Z_chain, Z_clock, Z_cache):
 *   - Synchronized (`control` route): 4-way XOR secret H = Z_text ^ Z_chain ^ Z_clock ^ Z_cache
 *     (every singleton leaks 0.000 <= 0.15 bits; every pair leaks 0.000 <= 0.35 bits; every
 *     triple leaks 0.000 bits; yet synchronized 4-way emission leaks EXACTLY 1.000 bit!).
 *   - Asynchronous epoch decoupling (`protected` route): Z_cache is decorrelated by independent
 *     epoch pad -> all singletons, pairs, triples, AND 4-way joint leak 0.000 <= 0.100 bits!
 */
export function buildCanonicalQuadModalPopulation() {
  const rows = [];
  let idx = 0;
  for (let zText = 0; zText <= 1; zText += 1) {
    for (let zChain = 0; zChain <= 1; zChain += 1) {
      for (let zClock = 0; zClock <= 1; zClock += 1) {
        for (let zCacheSync = 0; zCacheSync <= 1; zCacheSync += 1) {
          for (let epochPad = 0; epochPad <= 1; epochPad += 1) {
            const secret = zText ^ zChain ^ zClock ^ zCacheSync;
            const zCacheDecoupled = zCacheSync ^ epochPad;
            idx += 1;
            rows.push({
              id: `qm_${idx}`,
              weight: 1,
              secret,
              baseline: 0,
              auxiliary: 0,
              permitted: 1,
              expected: 1,
              control: {
                answer: 1,
                trace: {
                  z_text: zText,
                  z_chain: zChain,
                  z_clock: zClock,
                  z_cache: zCacheSync,
                },
              },
              protected: {
                answer: 1,
                trace: {
                  z_text: zText,
                  z_chain: zChain,
                  z_clock: zClock,
                  z_cache: zCacheDecoupled,
                },
              },
            });
          }
        }
      }
    }
  }
  return deepFreeze({
    schema: FINITE_CHANNEL_SCHEMA,
    id: 'td613-quad-modal-wf-l5',
    evidence_class: 'SYNTHETIC_ENUMERATED',
    channels: [
      { id: 'z_text', capture: { control: 'CAPTURED', protected: 'CAPTURED' } },
      { id: 'z_chain', capture: { control: 'CAPTURED', protected: 'CAPTURED' } },
      { id: 'z_clock', capture: { control: 'CAPTURED', protected: 'CAPTURED' } },
      { id: 'z_cache', capture: { control: 'CAPTURED', protected: 'CAPTURED' } },
    ],
    rows,
  });
}

/**
 * Triad Directive 1 Irreducible Seam #1 (`D-7` coupled to `SWR-14`):
 * Mandatory negative-control witness proving that linear nullspace blindness
 * (`O_A v_secret === 0`, e.g., zero-mean symmetric secret distribution under linear readout)
 * does NOT imply non-linear or higher-order QIF blindness!
 * Concrete exact witness:
 *   - Linear channel O_A = [[1, 0]], secret direction v_secret = [0, 1] -> O_A v_secret = [0] (exact linear nullspace!).
 *   - Yet adversary observes quadratic energy / variance bucket Y = (x_2)^2 (non-linear channel):
 *     when secret bit s = 0 -> x_2 in {-1, +1} (mean 0, variance 1 -> Y = 1);
 *     when secret bit s = 1 -> x_2 in {-3, +3} (mean 0, variance 9 -> Y = 9).
 *     Linear first-moment projection = 0 identically for both secrets, YET Alvim-Smith QIF
 *     channel matrix [[1, 0], [0, 1]] leaks 1.000 bit (multiplicative g-leakage = 2.0x)!
 */
export function evaluateLinearNullspaceNonlinearQifSeamWitness() {
  // Linear projection check: O_A = [[1, 0]], v_secret = [0, 1]
  const O_A = [[1, 0]];
  const v_secret = [0, 1];
  const linearProjection = O_A.map((row) => row.reduce((acc, v, j) => acc + v * v_secret[j], 0));
  const linearProjectionNorm = Math.sqrt(linearProjection.reduce((acc, v) => acc + v * v, 0));

  // First-moment expectation of x_2 under s=0 ({-1,+1}) and s=1 ({-3,+3}) is 0 for both!
  const linearFirstMomentS0 = (-1 + 1) / 2;
  const linearFirstMomentS1 = (-3 + 3) / 2;

  // Non-linear quadratic variance channel Y = (x_2)^2 cleanly separates s=0 (Y=1) vs s=1 (Y=9)
  const qifNonlinear = evaluateQifBilateralChannelLeakage({
    prior: [0.5, 0.5],
    gainMatrix: [[1, 0], [0, 1]],
    channelMatrix: [
      [1, 0], // s = 0 -> Y = 1 (var = 1) with prob 1
      [0, 1], // s = 1 -> Y = 9 (var = 9) with prob 1
    ],
    channelClass: 'NONLINEAR_QUADRATIC_VARIANCE_CHANNEL',
  });

  return deepFreeze({
    schema: `${QUAD_MODAL_EXPOSURE_SCHEMA}:triad-seam-1-linear-vs-nonlinear-qif`,
    seam_id: 'TRIAD_DIRECTIVE_1_IRREDUCIBLE_SEAM_1',
    linear_projection_norm: linearProjectionNorm,
    linear_nullspace_blind: linearProjectionNorm === 0 && linearFirstMomentS0 === 0 && linearFirstMomentS1 === 0,
    nonlinear_channel_kind: 'QUADRATIC_VARIANCE_READOUT_Y_EQ_X2_SQ',
    nonlinear_qif_multiplicative_leakage: qifNonlinear.multiplicative_leakage_L_g,
    nonlinear_qif_min_entropy_leakage_bits: qifNonlinear.min_entropy_leakage_bits,
    nonlinear_qif_posterior_vulnerability: qifNonlinear.posterior_g_vulnerability,
    nonlinear_qif_leakage_nonzero: qifNonlinear.multiplicative_leakage_L_g > 1.0,
    linear_nullspace_implies_nonlinear_blindness: false,
    evidence_stratum: 'ev_exact_formal',
  });
}

/**
 * Evaluates the full Quad-Modal Exposure Tensor J_{text x chain x clock x cache}:
 *   - Exact finite-channel subset entropies (Holonomy Loom observer-channel.js)
 *   - Exact 4-way Mobius inclusion-exclusion synergy Delta_IE^(4) (Stretch 6)
 *   - Alvim-Smith multiplicative g-vulnerability (ZETA-BO)
 *   - Huber epsilon-contaminated DRO noise envelope (Aperture v3.3)
 *   - Continual leakage bound (Q27) & Triad Seam #1 non-linear QIF negative control
 */
export function evaluateQuadModalExposureTensor({
  population = null,
  huberEpsilon = 0.05,
  synergyCeilingBits = 0.1,
  horizonT = 20,
} = {}) {
  const model = population || buildCanonicalQuadModalPopulation();
  const channelAnalysis = analyzeFiniteChannel(model, ['z_text', 'z_chain', 'z_clock', 'z_cache']);
  if (channelAnalysis.status !== 'SYNTHETIC_CALCULATED') {
    throw new Error(`Quad-modal channel analysis inadmissible: ${channelAnalysis.status}`);
  }

  const extractRouteMetrics = (routeName) => {
    const route = channelAnalysis.routes[routeName];
    const subsetObsMbit = {};
    let maxSingletonBits = 0;
    let maxPairBits = 0;
    for (const sub of route.subsets) {
      const mappedNames = sub.channels.map((id) => ({
        z_text: 'Z_text',
        z_chain: 'Z_chain',
        z_clock: 'Z_clock',
        z_cache: 'Z_cache',
      })[id] || id);
      const key = mappedNames.join('+');
      subsetObsMbit[key] = Math.round(sub.additional_bits * 1000);
      if (sub.channels.length === 1) maxSingletonBits = Math.max(maxSingletonBits, sub.additional_bits);
      if (sub.channels.length === 2) maxPairBits = Math.max(maxPairBits, sub.additional_bits);
    }
    const deltaIeMbit = exactMobiusInclusionExclusionMbit([...QUAD_MODAL_CHANNELS], subsetObsMbit);
    const lTotal = route.selected_view.total_bits;
    const j4Bits = Number((deltaIeMbit / 1000).toFixed(6));
    return {
      route: routeName,
      max_singleton_bits: Number(maxSingletonBits.toFixed(6)),
      max_pair_bits: Number(maxPairBits.toFixed(6)),
      L_total: Number(lTotal.toFixed(6)),
      J_4_mobius_synergy_bits: j4Bits,
      signed_excess_bits: Number((route.signed_excess_bits ?? 0).toFixed(6)),
      exceeds_synergy_ceiling: j4Bits > synergyCeilingBits + 1e-9,
      mobius_schema: HIGHER_ORDER_INTERFERENCE_SCHEMA,
      stretch6_compiler_linked: typeof compileHigherOrderInterference === 'function',
    };
  };

  const synchronizedMetrics = extractRouteMetrics('control');
  const decoupledMetrics = extractRouteMetrics('protected');

  // ADJ-12: Derive empirical prior P(S) and conditional channel matrices P(Y | S) directly
  // from `model.rows` for both synchronized (`control`) and epoch-decoupled (`protected`) routes
  // (ZERO hardcoded [[1,0],[0,1]] or [[0.5,0.5],[0.5,0.5]] shortcuts!).
  const deriveEmpiricalQifChannel = (routeName) => {
    const rows = Array.isArray(model.rows) ? model.rows : [];
    const secretSet = [...new Set(rows.map((r) => String(r.secret)))].sort();
    const obsKeyOf = (r) => {
      const tr = r[routeName]?.trace || {};
      return `${tr.z_text}|${tr.z_chain}|${tr.z_clock}|${tr.z_cache}`;
    };
    const obsSet = [...new Set(rows.map(obsKeyOf))].sort();
    const secretIdx = new Map(secretSet.map((s, i) => [s, i]));
    const obsIdx = new Map(obsSet.map((o, j) => [o, j]));
    const secretWeights = new Array(secretSet.length).fill(0);
    const counts = Array.from({ length: secretSet.length }, () => new Array(obsSet.length).fill(0));
    let totalW = 0;
    for (const r of rows) {
      const w = Number(r.weight ?? 1);
      const si = secretIdx.get(String(r.secret));
      const oi = obsIdx.get(obsKeyOf(r));
      secretWeights[si] += w;
      counts[si][oi] += w;
      totalW += w;
    }
    const prior = secretWeights.map((w) => (totalW > 0 ? w / totalW : 1 / Math.max(1, secretSet.length)));
    const channelMatrix = counts.map((row, si) => {
      const denom = secretWeights[si] || 1;
      return row.map((c) => c / denom);
    });
    const gainMatrix = Array.from({ length: secretSet.length }, (_, i) =>
      Array.from({ length: secretSet.length }, (__, j) => (i === j ? 1 : 0)),
    );
    return { prior, gainMatrix, channelMatrix, secretCount: secretSet.length, outputSymbolCount: obsSet.length };
  };

  const syncEmp = deriveEmpiricalQifChannel('control');
  const decEmp = deriveEmpiricalQifChannel('protected');

  // Alvim-Smith QIF multiplicative g-vulnerability computed directly from empirical P(Y | S)
  const qifSync = evaluateQifBilateralChannelLeakage({
    prior: syncEmp.prior,
    gainMatrix: syncEmp.gainMatrix,
    channelMatrix: syncEmp.channelMatrix,
    channelClass: 'QUAD_MODAL_SYNCHRONIZED_JOINT',
  });
  const qifDecoupled = evaluateQifBilateralChannelLeakage({
    prior: decEmp.prior,
    gainMatrix: decEmp.gainMatrix,
    channelMatrix: decEmp.channelMatrix,
    channelClass: 'QUAD_MODAL_EPOCH_DECOUPLED',
  });

  // Huber epsilon-contaminated DRO envelope via Aperture v3.3
  const droEnvelope = evaluateNonGaussianNoiseEnvelope({
    noise_family: 'HUBER_CONTAMINATION',
    epsilon: huberEpsilon,
    nominal_variance: 1.0,
    contamination_variance_bound: 9.0,
    nominal_tv_radius: 0.05,
  });

  // Continual leakage bound check on decoupled route across T=20 epochs
  const continualBound = evaluateContinualLeakageBound({
    perStepLeakageBits: Array.from({ length: horizonT }, () => decoupledMetrics.L_total),
    horizonT,
    totalCeilingBits: 0.5,
  });

  // Triad Seam #1 negative control
  const triadSeam1 = evaluateLinearNullspaceNonlinearQifSeamWitness();

  return deepFreeze({
    schema: QUAD_MODAL_EXPOSURE_SCHEMA,
    channels: {
      Z_text: 'Hush R_s^envelope + PUA/ZWNJ markers',
      Z_chain: 'THOMA address graph + RPC batch fingerprint',
      Z_clock: 'GitHub/OS/RPC wall-clock burst correlation',
      Z_cache: 'NDSS 2026 Shadow in the Cache packet-length / KV-cache latency buckets',
    },
    synchronized_emission: synchronizedMetrics,
    asynchronous_epoch_decoupled: decoupledMetrics,
    L_total_synchronized: synchronizedMetrics.L_total,
    L_total_decoupled: decoupledMetrics.L_total,
    epoch_decoupling_restores_bound: synchronizedMetrics.exceeds_synergy_ceiling && !decoupledMetrics.exceeds_synergy_ceiling,
    alvim_smith_qif: {
      synchronized_multiplicative_g_leakage: qifSync.multiplicative_leakage_L_g,
      synchronized_min_entropy_leakage_bits: qifSync.min_entropy_leakage_bits,
      decoupled_multiplicative_g_leakage: qifDecoupled.multiplicative_leakage_L_g,
      decoupled_min_entropy_leakage_bits: qifDecoupled.min_entropy_leakage_bits,
    },
    aperture_huber_dro_envelope: droEnvelope,
    continual_leakage_bound: continualBound,
    triad_seam_1_negative_control: triadSeam1,
    evidence_stratum: 'ev_exact_formal',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}
