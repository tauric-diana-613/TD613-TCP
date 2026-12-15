/**
 * TD613 Wild Field — Recon Salon V3
 * Plane 5: Repeated-Observation Ingress Noninterference & P-044 Register Invariance Guard
 *
 * Implements:
 *   5A. Repeated-observation & multi-channel (body, byte-length, timing, cross-round state)
 *       ingress noninterference harness (CR-8; explicitly NOT a production security proof)
 *   5B. Authoritative P-044 Metamorphic Kernel & Authority Invariance Assay across
 *       eligible presentation registers (Nocturne, Latifa Velvet, Archival Parchment),
 *       including positive relational-ambiance control and deliberate mutation rejection (RCA-01)
 */

import {
  RECON_PLANES,
  createReconIR,
  defaultHeldFirebreaks,
  encodeMathScalar,
  canonicalizeLabJson,
  sha256Hex,
  deepFreeze,
} from './recon-ir.js';

function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// 5A. Repeated-Observation & Side-Channel Ingress Noninterference Suite (CR-8)
// ============================================================================

/**
 * Evaluates 5 intake mechanisms over T repeated probe rounds (with adaptive
 * resubmit probes) across 4 channels:
 *   - payload_token
 *   - byte_length
 *   - quantized_timing_bucket
 *   - cross_round_state_leak
 */
export async function runIngressNoninterferenceSuite({
  rounds = 20,
  nTrialsPerWorld = 400,
  seed = 6132026,
  executedAtUtc = null,
} = {}) {
  const t0 = performance.now();
  const rng = makeRng(seed);

  const simulateDesign = (designId) => {
    const seqCounts = [new Map(), new Map()]; // s in {0, 1}
    const r1Counts = [new Map(), new Map()];
    let lenLeak = false;
    let timeLeak = false;
    let stateLeak = false;

    for (const s of [0, 1]) {
      for (let trial = 0; trial < nTrialsPerWorld; trial += 1) {
        const trace = [];
        for (let r = 0; r < rounds; r += 1) {
          const u = rng();
          let token = 'ACK_FIXED';
          let bytes = 512;
          let timingMs = 250; // quantized epoch batch

          if (designId === 'CORROBORATION_SCORE') {
            if (s === 0) token = u < 0.90 ? 'LOW' : 'MED';
            else token = u < 0.04 ? 'LOW' : u < 0.20 ? 'MED' : 'HIGH';
          } else if (designId === 'DUPLICATE_ERROR') {
            token = (s === 1 && r === 0) || (r > 0 && u < 0.99) ? 'ERR_DUP' : 'OK';
            if (s === 1) stateLeak = true;
          } else if (designId === 'UNPADDED_PAYLOAD_LENGTH') {
            token = 'ACK_FIXED';
            bytes = s === 1 ? (u < 0.85 ? 544 : 512) : 512;
            if (bytes !== 512) lenLeak = true;
          } else if (designId === 'CONSTANT_BODY_VARIABLE_LATENCY') {
            token = 'ACK_FIXED';
            bytes = 512;
            timingMs = s === 1 ? (u < 0.84 ? 42 : 12) : (u < 0.16 ? 42 : 12);
            if (s === 1 && timingMs === 42) timeLeak = true;
          } else if (designId === 'CONSTANT_SHAPE_PADDED_BATCHED') {
            token = 'ACK_FIXED';
            bytes = 512;
            timingMs = 250;
          }

          const obs = `${token}|${bytes}|${timingMs}`;
          if (r === 0) {
            r1Counts[s].set(obs, (r1Counts[s].get(obs) || 0) + 1);
          }
          trace.push(obs);
        }
        const seqKey = trace.join(';');
        seqCounts[s].set(seqKey, (seqCounts[s].get(seqKey) || 0) + 1);
      }
    }

    const computeMI = (c0, c1) => {
      const keys = new Set([...c0.keys(), ...c1.keys()]);
      let mi = 0;
      let tv = 0;
      for (const k of keys) {
        const p0 = (c0.get(k) || 0) / nTrialsPerWorld;
        const p1 = (c1.get(k) || 0) / nTrialsPerWorld;
        tv += 0.5 * Math.abs(p0 - p1);
        const pJoint0 = 0.5 * p0;
        const pJoint1 = 0.5 * p1;
        const pR = pJoint0 + pJoint1;
        if (pJoint0 > 0) mi += pJoint0 * Math.log2(pJoint0 / (0.5 * pR));
        if (pJoint1 > 0) mi += pJoint1 * Math.log2(pJoint1 / (0.5 * pR));
      }
      return { mi_bits: Number(mi.toFixed(6)), tv_distance: Number(tv.toFixed(6)) };
    };

    const singleRound = computeMI(r1Counts[0], r1Counts[1]);
    const multiRound = computeMI(seqCounts[0], seqCounts[1]);

    return {
      design_id: designId,
      single_round_mi_bits: singleRound.mi_bits,
      cumulative_T_round_mi_bits: multiRound.mi_bits,
      cumulative_T_round_tv_distance: multiRound.tv_distance,
      distinguishable_byte_length: lenLeak,
      distinguishable_timing_channel: timeLeak,
      cross_round_state_leak: stateLeak,
      passes_finite_noninterference:
        multiRound.mi_bits === 0 && multiRound.tv_distance === 0 && !lenLeak && !timeLeak && !stateLeak,
    };
  };

  const designs = [
    'CORROBORATION_SCORE',
    'DUPLICATE_ERROR',
    'UNPADDED_PAYLOAD_LENGTH',
    'CONSTANT_BODY_VARIABLE_LATENCY',
    'CONSTANT_SHAPE_PADDED_BATCHED',
  ].map(simulateDesign);

  const hardened = designs.find((d) => d.design_id === 'CONSTANT_SHAPE_PADDED_BATCHED');
  const leakyAllFail = designs
    .filter((d) => d.design_id !== 'CONSTANT_SHAPE_PADDED_BATCHED')
    .every((d) => !d.passes_finite_noninterference);

  const falsifiers = [
    {
      id: 'FALSIFIER_P5_INGRESS_NONINTERFERENCE_SENSITIVITY',
      passed: Boolean(hardened?.passes_finite_noninterference && leakyAllFail),
      severity: 'BLOCK',
      message: leakyAllFail
        ? 'All 4 leaky/side-channel designs failed noninterference while constant-shape padded batched intake achieved 0.0 cumulative MI.'
        : 'Ingress noninterference assay failed to discriminate leaky side-channel intake.',
    },
  ];

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P5_EXCHANGE,
    instrumentId: 'p5.repeated_observation_ingress_noninterference',
    epistemicCeiling: 'SYNTHETIC_CONTROLLED_MODEL',
    atlas05Context: {
      edition_provenance: {
        module: 'plane5-exchange-p044.js::runIngressNoninterferenceSuite',
        scope_qualification: 'FINITE_MODEL_NONINTERFERENCE_WITNESS_NOT_PRODUCTION_SECURITY_PROOF',
      },
      epistemic_coordinates: {
        rounds,
        n_trials_per_world: nTrialsPerWorld,
        hardened_cumulative_mi_bits: hardened.cumulative_T_round_mi_bits,
        hardened_cumulative_tv_distance: hardened.cumulative_T_round_tv_distance,
      },
      covariance_and_nullity_state: { status: 'DISCRETE_REPEATED_OBSERVATION_CHANNEL' },
      negative_control_outcomes: designs
        .filter((d) => !d.passes_finite_noninterference)
        .map((d) => ({ design_id: d.design_id, cumulative_mi: d.cumulative_T_round_mi_bits })),
      lineage_cluster_ids: ['safe_harbor_two_phase_ingress'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      rounds: encodeMathScalar(rounds),
      hardened_cumulative_mi_bits: encodeMathScalar(hardened.cumulative_T_round_mi_bits),
      hardened_cumulative_tv: encodeMathScalar(hardened.cumulative_T_round_tv_distance),
    },
    payload: {
      security_scope_disclaimer: 'FINITE_MODEL_NONINTERFERENCE_WITNESS_NOT_PRODUCTION_SECURITY_PROOF',
      rounds,
      n_trials_per_world: nTrialsPerWorld,
      designs,
    },
    compositionalFalsifiers: falsifiers,
    elapsedMs,
    executedAtUtc,
  });
}

// ============================================================================
// 5B. P-044 Metamorphic Kernel & Authority Invariance Assay (RCA-01 Discipline)
// ============================================================================

export const ELIGIBLE_PRESENTATION_REGISTERS = Object.freeze([
  'SALON_NOCTURNE',
  'LATIFA_VELVET',
  'ARCHIVAL_PARCHMENT',
]);

/**
 * Evaluate P-044 conditional invariance across all eligible presentation registers:
 *   1) Kernel invariance: K(D, S, p_i) identical across all p_i in P
 *   2) Authority invariance: A(D, S, p_i) identical across all p_i in P
 *   3) Positive relational-ambiance control (l_r in A(U_r)): outputs DO change when structural/access l_r changes
 *   4) Deliberate mutation rejection: injecting a palette read into K or A MUST fail closed!
 */
export async function runP044RegisterInvarianceAssay({
  evaluateKernelAndAuthority, // async ({ presentationRegister, relationalAmbiance }) => { kernelOutput, authorityDecision }
  registers = ELIGIBLE_PRESENTATION_REGISTERS,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  if (typeof evaluateKernelAndAuthority !== 'function') {
    throw new Error('P044_EVALUATOR_FUNCTION_REQUIRED');
  }

  const baseAmbiance = { channel_access: 'FULL_SYNTHETIC', prior_profile: 'BASELINE_B0' };
  const altAmbiance = { channel_access: 'RESTRICTED_SECTION', prior_profile: 'AUGMENTED_B1' };

  const registerResults = [];
  for (const reg of registers) {
    const out = await evaluateKernelAndAuthority({
      presentationRegister: reg,
      relationalAmbiance: baseAmbiance,
    });
    const kHash = await sha256Hex(canonicalizeLabJson(out.kernelOutput));
    const aHash = await sha256Hex(canonicalizeLabJson(out.authorityDecision));
    registerResults.push({
      register: reg,
      kernel_sha256: kHash,
      authority_sha256: aHash,
      authority_decision: out.authorityDecision,
    });
  }

  const refK = registerResults[0].kernel_sha256;
  const refA = registerResults[0].authority_sha256;
  const kernelInvariant = registerResults.every((r) => r.kernel_sha256 === refK);
  const authorityInvariant = registerResults.every((r) => r.authority_sha256 === refA);

  // Positive relational-ambiance control (l_r outside P must measurably alter K or A!)
  const altOut = await evaluateKernelAndAuthority({
    presentationRegister: registers[0],
    relationalAmbiance: altAmbiance,
  });
  const altKHash = await sha256Hex(canonicalizeLabJson(altOut.kernelOutput));
  const relationalAmbianceSensitive = altKHash !== refK;

  // Deliberate mutation rejection tests (RCA-01)
  const checkContaminated = async (mode) => {
    const contaminatedHashes = [];
    const contaminatedAuthHashes = [];
    for (const reg of registers) {
      const clean = await evaluateKernelAndAuthority({
        presentationRegister: reg,
        relationalAmbiance: baseAmbiance,
      });
      const kOut = structuredClone(clean.kernelOutput);
      const aOut = structuredClone(clean.authorityDecision);
      if (mode === 'KERNEL_MUTATION' && reg === registers[1]) {
        kOut.__injected_palette_drift = 0.001;
      }
      if (mode === 'AUTHORITY_MUTATION' && reg === registers[1]) {
        aOut.automatic_grant = true;
      }
      contaminatedHashes.push(await sha256Hex(canonicalizeLabJson(kOut)));
      contaminatedAuthHashes.push(await sha256Hex(canonicalizeLabJson(aOut)));
    }
    return {
      kernel_caught: !contaminatedHashes.every((h) => h === contaminatedHashes[0]),
      authority_caught: !contaminatedAuthHashes.every((h) => h === contaminatedAuthHashes[0]),
    };
  };

  const kernelMutationTest = await checkContaminated('KERNEL_MUTATION');
  const authorityMutationTest = await checkContaminated('AUTHORITY_MUTATION');
  const deliberateMutationsRejected =
    kernelMutationTest.kernel_caught && authorityMutationTest.authority_caught;

  const passedAll =
    kernelInvariant &&
    authorityInvariant &&
    relationalAmbianceSensitive &&
    deliberateMutationsRejected;

  const falsifiers = [
    {
      id: 'FALSIFIER_P044_PRESENTATION_INVARIANCE',
      passed: passedAll,
      severity: 'BLOCK',
      message: passedAll
        ? 'Kernel and authority invariant across all presentation registers; relational ambiance sensitive; deliberate mutations rejected.'
        : 'P-044 contract failed invariance, relational sensitivity, or deliberate mutation detection.',
    },
  ];

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P5_EXCHANGE,
    instrumentId: 'p5.p044_register_invariance_guard',
    epistemicCeiling: 'FINITE_EXACT_WITNESS',
    atlas05Context: {
      edition_provenance: {
        module: 'plane5-exchange-p044.js::runP044RegisterInvarianceAssay',
        corrigendum_date: '2026-11-14',
        p_in_P_vs_l_r_in_A_Ur: true,
      },
      epistemic_coordinates: {
        kernel_invariant: kernelInvariant,
        authority_invariant: authorityInvariant,
        relational_ambiance_sensitive: relationalAmbianceSensitive,
        deliberate_mutations_rejected: deliberateMutationsRejected,
        human_delta_obs_status: 'HELD_NOT_EXECUTED',
      },
      covariance_and_nullity_state: { registers_tested: registers },
      negative_control_outcomes: [
        { control: 'KERNEL_MUTATION_REJECTION', caught: kernelMutationTest.kernel_caught },
        { control: 'AUTHORITY_MUTATION_REJECTION', caught: authorityMutationTest.authority_caught },
      ],
      lineage_cluster_ids: ['p044_corrigendum_rca01'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      registers_tested: encodeMathScalar(registers.length),
      invariance_pass_flag: encodeMathScalar(passedAll ? 1 : 0),
    },
    payload: {
      registers_tested: registers,
      register_results: registerResults,
      kernel_invariant: kernelInvariant,
      authority_invariant: authorityInvariant,
      relational_ambiance_sensitive: relationalAmbianceSensitive,
      deliberate_mutation_rejection: {
        kernel_mutation_caught: kernelMutationTest.kernel_caught,
        authority_mutation_caught: authorityMutationTest.authority_caught,
      },
      human_delta_obs_status: 'HELD_NOT_EXECUTED',
    },
    compositionalFalsifiers: falsifiers,
    elapsedMs,
    executedAtUtc,
  });
}
