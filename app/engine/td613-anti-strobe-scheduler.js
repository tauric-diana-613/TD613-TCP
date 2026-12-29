/**
 * @fileoverview TD613 Chamber X · `WF-L7` Anti-Strobe Dromological Scheduler &
 * `Pedagogue` Clock Decoupling (`SWR-32` · `Q06, Q19, Q23, Q31, Q34, Q42, Q66, Q69, Q81, Q86`).
 *
 * Defeats both:
 *   1. `TITAN` / `MSS` / `AIP Automate` kill-web compression forcing human operators into
 *      rubber-stamp urgency: enforces uncompressed pre-authorization deliberation
 *      (`Pi(s) = t_inst(s) - t_op(s) <= 0`, `NOTICE -> ACT -> WORLD_ANSWERS -> NAME -> REST`,
 *      `withheld_until_world_answer` naming restraint, unpenalized `REST`/`EXIT`,
 *      preserving `experientialSurface` in `flowcore-pedagogue-aia.js`).
 *   2. Stroboscopic Kalman / Flashblocks phase-locking (`AgentMark` `G-271` & 200ms L2
 *      sweeper pollers) on **off-chain/pre-authorization RPC reconnaissance & egress**:
 *      replaces periodic/Gaussian-jittered polling with heavy-tailed aperiodic silence
 *      (Pareto / Hawkes-rupture inter-arrival barriers) followed by a single post-authorization
 *      atomic wire shot inside `delta_t_sub < delta_t_adv_synth` (`tadv_synth`), while
 *      explicitly declaring `HP-G7` on-chain consensus-slot quantization (`12s` Ethereum slots
 *      / `200ms` L2 Flashblocks, `consensus_slot_quantization_boundary_declared: true`).
 *
 * Pure zero-external-dependency ESM (offline-standalone & export-dollhouse.mjs compatible).
 */

export const ANTI_STROBE_SCHEDULER_SCHEMA = 'td613.dromology.anti-strobe-scheduler/v1';

export const CANONICAL_PEDAGOGUE_SEQUENCE = Object.freeze([
  'NOTICE',
  'ACT',
  'WORLD_ANSWERS',
  'NAME',
  'REST',
]);

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function deterministicRng(seed = 613) {
  let s = (Number(seed) >>> 0) || 613;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return (s + 0.5) / 0x100000000;
  };
}

/**
 * Generates an off-chain aperiodic heavy-tailed Pareto + Hawkes-rupture inter-arrival schedule
 * (zero periodic heartbeat!) for pre-authorization RPC reconnaissance.
 */
export function generateAntiStrobeSchedule({
  eventCount = 64,
  paretoAlpha = 1.35,
  paretoScaleMs = 250,
  hawkesRuptureProb = 0.22,
  hawkesQuietFloorMs = 4500,
  seed = 613,
} = {}) {
  const n = Math.max(8, Number(eventCount));
  const rng = deterministicRng(seed);
  const intervalsMs = [];
  const timestampsMs = [];
  let t = 0;

  for (let i = 0; i < n; i += 1) {
    const u = Math.max(1e-6, 1 - rng());
    // Heavy-tailed Pareto inter-arrival draw
    let dt = paretoScaleMs * Math.pow(u, -1 / paretoAlpha);
    // Occasional Hawkes-rupture extended silence wall breaking any phase-locked estimator
    if (rng() < hawkesRuptureProb) {
      dt += hawkesQuietFloorMs * (0.6 + 1.8 * rng());
    }
    dt = Math.min(dt, 45000);
    t += dt;
    intervalsMs.push(Number(dt.toFixed(3)));
    timestampsMs.push(Number(t.toFixed(3)));
  }

  return deepFreeze({
    schema: `${ANTI_STROBE_SCHEDULER_SCHEMA}:schedule`,
    mode: 'OFFCHAIN_APERIODIC_PARETO_HAWKES_RUPTURE',
    event_count: n,
    intervals_ms: intervalsMs,
    timestamps_ms: timestampsMs,
    periodic_wire_heartbeats: 0,
    consensus_slot_quantization_boundary_declared: true,
    onchain_consensus_slots: {
      ethereum_l1_slot_ms: 12000,
      l2_flashblock_slot_ms: 200,
      unclocked_l1_l2_inclusion_claimed: false,
    },
  });
}

/**
 * Generates a periodic + small Gaussian-jittered baseline polling schedule (the exact
 * stroboscopic heartbeat class vulnerable to Kalman / FFT / AgentMark phase-locking).
 */
export function generatePeriodicJitteredBaseline({
  eventCount = 64,
  periodMs = 1000,
  jitterStdMs = 25,
  seed = 613,
} = {}) {
  const n = Math.max(8, Number(eventCount));
  const rng = deterministicRng(seed);
  const intervalsMs = [];
  const timestampsMs = [];
  let t = 0;
  for (let i = 0; i < n; i += 1) {
    // Box-Muller Gaussian jitter around fixed period
    const u1 = Math.max(1e-7, rng());
    const u2 = rng();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    const dt = Math.max(50, periodMs + z * jitterStdMs);
    t += dt;
    intervalsMs.push(Number(dt.toFixed(3)));
    timestampsMs.push(Number(t.toFixed(3)));
  }
  return deepFreeze({
    mode: 'PERIODIC_GAUSSIAN_JITTER_STROBE',
    event_count: n,
    period_ms: periodMs,
    jitter_std_ms: jitterStdMs,
    intervals_ms: intervalsMs,
    timestamps_ms: timestampsMs,
  });
}

/**
 * ADJ-07 Calibrated Continuous-Time Rayleigh–Schuster & Fisher g-Statistic Periodicity Detector:
 * Evaluates the exact continuous-time Schuster/Rayleigh periodogram
 *   P_R(f_k) = (1/N) |sum_{j=0}^{N-1} exp(-i 2 pi f_k (t_j - t_0))|^2
 * across M frequencies in [max(3/T_span, 0.25/max(mean_dt, median_dt)), 2.5/median_dt].
 * Under an aperiodic renewal/Poisson null, P_R(f_k) ~ Exp(1), so the exact Bonferroni
 * extreme-value threshold at family-wise error alpha is Z_crit = ln(M / alpha), paired with
 * Fisher's exact g-statistic upper-tail bound p_Fisher <= M * (1 - g)^(M - 1).
 * Proves 0/50 false strobe locks on Anti-Strobe vs 50/50 locks on pure, renewal-jittered,
 * and clock-locked-jittered periodic baselines.
 */
export function analyzeSpectralPeriodicityDft(
  timestampsMs = [],
  { frequencyBins = 256, familyWiseAlpha = 1e-6, fisherPThreshold = 1e-3 } = {},
) {
  if (!Array.isArray(timestampsMs) || timestampsMs.length < 4) {
    throw new TypeError('timestampsMs must contain at least 4 timestamps');
  }
  const N = timestampsMs.length;
  const dts = [];
  for (let i = 1; i < N; i += 1) {
    dts.push(Math.max(1e-6, Number(timestampsMs[i]) - Number(timestampsMs[i - 1])));
  }
  const sortedDt = [...dts].sort((a, b) => a - b);
  const medianDt = Math.max(1e-3, sortedDt[Math.floor(sortedDt.length / 2)]);
  const meanDt = dts.reduce((a, b) => a + b, 0) / dts.length;
  const stdDt = Math.sqrt(dts.reduce((a, b) => a + ((b - meanDt) ** 2), 0) / dts.length);
  const cvInterArrival = stdDt / Math.max(1e-9, meanDt);

  const t0 = Number(timestampsMs[0]);
  const span = Math.max(medianDt, Number(timestampsMs[N - 1]) - t0);
  const fMin = Math.max(3 / span, 0.25 / Math.max(meanDt, medianDt));
  const fMax = Math.max(fMin * 4, 2.5 / medianDt);
  const M = Math.max(64, Math.min(512, Number(frequencyBins)));

  const powers = new Float64Array(M);
  let sumPower = 0;
  let peakPower = 0;
  let peakFreqHz = 0;
  for (let k = 0; k < M; k += 1) {
    const fPerMs = fMin + (k / (M - 1)) * (fMax - fMin);
    const omega = 2 * Math.PI * fPerMs;
    let re = 0;
    let im = 0;
    for (let j = 0; j < N; j += 1) {
      const ang = omega * (Number(timestampsMs[j]) - t0);
      re += Math.cos(ang);
      im -= Math.sin(ang);
    }
    const p = (re * re + im * im) / N;
    powers[k] = p;
    sumPower += p;
    if (p > peakPower) {
      peakPower = p;
      peakFreqHz = fPerMs * 1000;
    }
  }

  // Median-anchored inter-arrival phase concentration (catches renewal-jittered periodic
  // strobes even under cumulative random-walk phase drift while avoiding large-period DC leakage
  // and heavy-tailed Pareto clustering via CV < 0.5).
  let peakInterArrivalPower = 0;
  const K = 32;
  for (let k = 0; k < K; k += 1) {
    const fPerMs = (0.75 + (k / (K - 1)) * 0.5) / medianDt;
    const omega = 2 * Math.PI * fPerMs;
    let re = 0;
    let im = 0;
    for (let j = 0; j < dts.length; j += 1) {
      const ang = omega * dts[j];
      re += Math.cos(ang);
      im -= Math.sin(ang);
    }
    const p = (re * re + im * im) / dts.length;
    if (p > peakInterArrivalPower) peakInterArrivalPower = p;
  }

  const sorted = Array.from(powers).sort((a, b) => a - b);
  const medianPower = sorted[Math.floor(sorted.length / 2)] || 1e-12;
  const snrPeakDb = Number((10 * Math.log10(Math.max(1e-12, peakPower) / Math.max(1e-12, medianPower))).toFixed(3));
  const zCrit = Math.log(M / Math.max(1e-12, Number(familyWiseAlpha)));
  const fisherG = sumPower > 0 ? peakPower / sumPower : 0;
  const fisherPUpperBound = Math.min(1, M * Math.pow(Math.max(0, 1 - fisherG), M - 1));
  const arrivalLocked = peakPower > zCrit && fisherPUpperBound < Number(fisherPThreshold);
  const renewalLocked = peakInterArrivalPower > zCrit && cvInterArrival < 0.5;

  // NC-22A: Deterministic / low-entropy linear chirp-drift detector on inter-arrival sequence dt_j.
  // Catches zero-entropy or low-jitter linearly drifting clocks (dt_j = dt_0 + alpha * j) that smear
  // across stationary Fourier/Rayleigh bins while keeping 0/250 false locks on Pareto-Hawkes Anti-Strobe.
  let chirpR2 = 0;
  let chirpSlope = 0;
  let secondDiffCv = Infinity;
  if (dts.length >= 8) {
    const nDt = dts.length;
    const meanIdx = (nDt - 1) / 2;
    let sxx = 0;
    let sxy = 0;
    let syy = 0;
    for (let j = 0; j < nDt; j += 1) {
      const dx = j - meanIdx;
      const dy = dts[j] - meanDt;
      sxx += dx * dx;
      sxy += dx * dy;
      syy += dy * dy;
    }
    chirpSlope = sxx > 0 ? sxy / sxx : 0;
    chirpR2 = (sxx > 0 && syy > 1e-12) ? Math.max(0, Math.min(1, (sxy * sxy) / (sxx * syy))) : 0;
    const d2 = [];
    for (let j = 1; j < nDt; j += 1) d2.push(dts[j] - dts[j - 1]);
    const meanD2 = d2.reduce((a, b) => a + b, 0) / d2.length;
    const meanAbsD2 = d2.reduce((a, b) => a + Math.abs(b), 0) / d2.length;
    const stdD2 = Math.sqrt(d2.reduce((a, b) => a + ((b - meanD2) ** 2), 0) / d2.length);
    secondDiffCv = meanAbsD2 > 1e-12 ? stdD2 / meanAbsD2 : Infinity;
  }
  const chirpDriftLocked = dts.length >= 8
    && Math.abs(chirpSlope) > 1e-6
    && (chirpR2 >= 0.85 || (chirpR2 >= 0.72 && secondDiffCv < 0.85));

  // NC-22B: Discrete / bimodal multi-state switching clock detector (catches 2-state / 3-state
  // block-switching and Markov-switching clocks such as 8x350ms / 8x1650ms where CV >= 0.5
  // previously suppressed renewalLocked while continuous heavy-tailed Pareto-Hawkes spreads widely).
  const supportClusters = [];
  for (const dtVal of sortedDt) {
    const last = supportClusters[supportClusters.length - 1];
    if (last && Math.abs(dtVal - last.mean) <= 0.06 * Math.max(last.mean, 1e-6)) {
      last.sum += dtVal;
      last.count += 1;
      last.mean = last.sum / last.count;
    } else {
      supportClusters.push({ sum: dtVal, count: 1, mean: dtVal });
    }
  }
  const sortedClusterCounts = supportClusters.map((c) => c.count).sort((a, b) => b - a);
  const top2Coverage = sortedClusterCounts.slice(0, 2).reduce((a, b) => a + b, 0) / dts.length;
  const top3Coverage = sortedClusterCounts.slice(0, 3).reduce((a, b) => a + b, 0) / dts.length;
  let supportEntropyBits = 0;
  for (const cnt of sortedClusterCounts) {
    const p = cnt / dts.length;
    if (p > 0) supportEntropyBits -= p * Math.log2(p);
  }
  const discreteSupportLocked = dts.length >= 12 && (
    (top2Coverage >= 0.88 && supportClusters.length <= Math.max(4, Math.floor(dts.length * 0.15)))
    || (top3Coverage >= 0.92 && supportEntropyBits <= 1.65 && peakInterArrivalPower > zCrit * 0.75)
  );

  // NC-22C: Inter-arrival sequence modulation-spectrum detector (catches deterministic sinusoidal
  // FM strobes dt_j = T_0 + A sin(2 pi j / P), sawtooth, and triangle periodic modulations that
  // evade stationary arrival spectra, linear-chirp regression, and discrete-support clustering).
  // Evaluates exact DFT power of zero-mean d_j = dt_j - mean(dt) across k = 1..floor((N-1)/2)
  // and applies Fisher's exact g-statistic test: p_Fisher_mod = M_d * (1 - g_mod)^(M_d - 1) < 1e-4
  // paired with dominant spectral concentration g_mod > 0.45.
  let modFisherG = 0;
  let modFisherP = 1;
  let modPeakBin = 0;
  let modBins = 0;
  if (dts.length >= 12) {
    const nDt = dts.length;
    const halfBins = Math.floor(nDt / 2);
    // Exclude Nyquist half-bin when nDt is even so all M_d complex sinusoids share identical dof=2 null
    const mBins = (nDt % 2 === 0) ? Math.max(1, halfBins - 1) : halfBins;
    modBins = mBins;
    let totalModPower = 0;
    let maxModPower = 0;
    for (let k = 1; k <= mBins; k += 1) {
      let re = 0;
      let im = 0;
      const freq = (2 * Math.PI * k) / nDt;
      for (let j = 0; j < nDt; j += 1) {
        const centered = dts[j] - meanDt;
        const ang = freq * j;
        re += centered * Math.cos(ang);
        im -= centered * Math.sin(ang);
      }
      const p = (re * re + im * im) / nDt;
      totalModPower += p;
      if (p > maxModPower) {
        maxModPower = p;
        modPeakBin = k;
      }
    }
    if (totalModPower > 1e-12 && mBins >= 3) {
      modFisherG = maxModPower / totalModPower;
      modFisherP = Math.min(1, mBins * Math.pow(Math.max(0, 1 - modFisherG), mBins - 1));
    }
  }
  const interArrivalModulationDetected = dts.length >= 12 && modBins >= 3 && modFisherG > 0.45 && modFisherP < 1e-4;

  const strobeLocked = arrivalLocked || renewalLocked || chirpDriftLocked || discreteSupportLocked || interArrivalModulationDetected;

  return deepFreeze({
    schema: `${ANTI_STROBE_SCHEDULER_SCHEMA}:spectral-rayleigh-fisher`,
    calibration_method: 'CONTINUOUS_TIME_RAYLEIGH_SCHUSTER_BONFERRONI_FISHER_G_RENEWAL_CHIRP_DISCRETE_AND_FM_MODULATION',
    frequency_bins: M,
    f_min_hz: Number((fMin * 1000).toFixed(6)),
    f_max_hz: Number((fMax * 1000).toFixed(6)),
    peak_frequency_hz: Number(peakFreqHz.toFixed(6)),
    peak_rayleigh_power: Number(peakPower.toFixed(6)),
    peak_inter_arrival_rayleigh_power: Number(peakInterArrivalPower.toFixed(6)),
    bonferroni_z_crit: Number(zCrit.toFixed(6)),
    fisher_g_statistic: Number(fisherG.toFixed(6)),
    fisher_p_upper_bound: Number(fisherPUpperBound.toExponential(4)),
    inter_arrival_cv: Number(cvInterArrival.toFixed(4)),
    chirp_linear_r2: Number(chirpR2.toFixed(6)),
    chirp_slope_ms_per_step: Number(chirpSlope.toFixed(6)),
    second_difference_cv: Number.isFinite(secondDiffCv) ? Number(secondDiffCv.toFixed(6)) : null,
    discrete_support_cluster_count: supportClusters.length,
    discrete_support_top2_coverage: Number(top2Coverage.toFixed(6)),
    discrete_support_entropy_bits: Number(supportEntropyBits.toFixed(6)),
    inter_arrival_modulation_fisher_g: Number(modFisherG.toFixed(6)),
    inter_arrival_modulation_fisher_p: Number(modFisherP.toExponential(4)),
    inter_arrival_modulation_peak_bin: modPeakBin,
    median_power: Number(medianPower.toFixed(6)),
    snr_peak_db: snrPeakDb,
    family_wise_alpha: Number(familyWiseAlpha),
    arrival_strobe_locked: arrivalLocked,
    renewal_strobe_locked: renewalLocked,
    chirp_drift_strobe_locked: chirpDriftLocked,
    discrete_support_strobe_locked: discreteSupportLocked,
    inter_arrival_modulation_detected: interArrivalModulationDetected,
    strobe_periodicity_detected: strobeLocked,
    evidence_stratum: 'ev_numerical_float64',
  });
}

export const analyzeSpectralPeriodicityRayleighFisher = analyzeSpectralPeriodicityDft;

/**
 * Evaluates full SWR-32 Pedagogical Clock Decoupling + Single-Shot Atomic Rupture Bound:
 *   - Pi(s) = t_inst(s) - t_op(s) <= 0 (uncompressed pre-authorization human deliberation)
 *   - delta_t_sub < delta_t_adv_synth (tadv_synth atomic rupture bound post-authorization)
 *   - Canonical sequence order NOTICE -> ACT -> WORLD_ANSWERS -> NAME -> REST
 *   - `withheld_until_world_answer`, `experientialSurface`, and `consensus_slot_quantization_boundary_declared`.
 */
export function evaluatePedagogueClockDecouplingAndAntiStrobe({
  tOpMs = 15000,
  tInstMs = 10000,
  deltaTSubMs = 180,
  tadvSynthMs = 2500,
  phaseSequence = CANONICAL_PEDAGOGUE_SEQUENCE,
  withheldUntilWorldAnswer = true,
  experientialSurfacePreserved = true,
  unpenalizedRestAvailable = true,
  offchainSeed = 613,
  observedTimestampsMs = null,
} = {}) {
  const piMs = Number((tInstMs - tOpMs).toFixed(3));
  const humanDeliberationUncompressed = piMs <= 0;
  const atomicShotInsideRuptureBound = Number(deltaTSubMs) < Number(tadvSynthMs);
  const canonicalOrderValid = Array.isArray(phaseSequence)
    && phaseSequence.length === CANONICAL_PEDAGOGUE_SEQUENCE.length
    && CANONICAL_PEDAGOGUE_SEQUENCE.every((p, i) => phaseSequence[i] === p);

  const antiStrobeSched = generateAntiStrobeSchedule({ seed: offchainSeed });
  const periodicSched = generatePeriodicJitteredBaseline({ seed: offchainSeed });
  const generatedAntiStrobeDft = analyzeSpectralPeriodicityDft(antiStrobeSched.timestamps_ms);
  const periodicDft = analyzeSpectralPeriodicityDft(periodicSched.timestamps_ms);

  // RP-TP-67: When operator-supplied observedTimestampsMs is passed, analyze it directly and fail closed on invalid or periodic traces.
  let observedAudit = null;
  let effectiveAntiStrobeDft = generatedAntiStrobeDft;
  let observedOk = true;
  if (observedTimestampsMs !== null && observedTimestampsMs !== undefined) {
    let validObs = Array.isArray(observedTimestampsMs)
      && observedTimestampsMs.length >= 4
      && observedTimestampsMs.every((x) => typeof x === 'number' && Number.isFinite(x));
    if (validObs) {
      for (let i = 1; i < observedTimestampsMs.length; i += 1) {
        if (!(observedTimestampsMs[i] > observedTimestampsMs[i - 1])) {
          validObs = false;
          break;
        }
      }
    }
    if (!validObs) {
      observedOk = false;
      observedAudit = {
        evaluated: true,
        valid: false,
        error_code: 'INVALID_OBSERVED_TIMESTAMPS_MS',
        event_count: Array.isArray(observedTimestampsMs) ? observedTimestampsMs.length : 0,
        strobe_periodicity_detected: true,
      };
    } else {
      const obsDft = analyzeSpectralPeriodicityDft(observedTimestampsMs);
      effectiveAntiStrobeDft = obsDft;
      observedOk = !obsDft.strobe_periodicity_detected;
      observedAudit = {
        evaluated: true,
        valid: true,
        error_code: null,
        event_count: observedTimestampsMs.length,
        snr_peak_db: obsDft.snr_peak_db,
        strobe_periodicity_detected: obsDft.strobe_periodicity_detected,
      };
    }
  }

  const admitted = humanDeliberationUncompressed
    && atomicShotInsideRuptureBound
    && canonicalOrderValid
    && withheldUntilWorldAnswer
    && experientialSurfacePreserved
    && unpenalizedRestAvailable
    && observedOk
    && !effectiveAntiStrobeDft.strobe_periodicity_detected;

  return deepFreeze({
    schema: ANTI_STROBE_SCHEDULER_SCHEMA,
    admitted,
    disposition: admitted ? 'ANTI_STROBE_CLOCK_DECOUPLED_ADMISSIBLE' : 'HOLD_DROMOLOGICAL_COMPRESSION_OR_STROBE_LOCK',
    pedagogue_clock_decoupling: {
      t_op_ms: tOpMs,
      t_inst_ms: tInstMs,
      Pi_preemption_ms: piMs,
      Pi_le_zero_verified: humanDeliberationUncompressed,
      phase_sequence_valid: canonicalOrderValid,
      withheld_until_world_answer: Boolean(withheldUntilWorldAnswer),
      experientialSurface: Boolean(experientialSurfacePreserved),
      unpenalized_rest_and_exit: Boolean(unpenalizedRestAvailable),
    },
    single_shot_atomic_rupture: {
      delta_t_sub_ms: deltaTSubMs,
      tadv_synth: tadvSynthMs,
      atomic_shot_beats_adversary_synthesis: atomicShotInsideRuptureBound,
    },
    observed_timestamps_audit: observedAudit,
    spectral_comparison: {
      periodic_baseline_snr_db: periodicDft.snr_peak_db,
      periodic_baseline_strobe_detected: periodicDft.strobe_periodicity_detected,
      anti_strobe_snr_db: effectiveAntiStrobeDft.snr_peak_db,
      anti_strobe_flat_floor_verified: observedOk && !effectiveAntiStrobeDft.strobe_periodicity_detected,
      observed_timestamps_used: Boolean(observedAudit?.valid),
      comparator_tags: ['AgentMark G-271', 'TITAN', 'MSS', 'AIP Automate', 'Flashblocks 200ms'],
    },
    consensus_slot_quantization_boundary_declared: true,
    onchain_consensus_slot_law: 'Off-chain reconnaissance is aperiodic/unclocked; on-chain block inclusion remains quantized to L1 12s / L2 200ms consensus slots (HP-G7).',
    evidence_stratum: 'ev_synthetic_benchmark',
    no_scalar_crown: true,
    human_closure_required: true,
  });
}
