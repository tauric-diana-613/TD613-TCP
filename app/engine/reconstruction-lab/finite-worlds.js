/**
 * TD613 Wild Field — Reconstruction Laboratory (V2)
 * Module 2: Exact Finite-World Inverse Problems, Equivalence Classes [W]_Z,
 * Information-Theoretic Bounds, Data-Processing Inequality, and S3 Schedule-State Lag.
 *
 * Implements all 6 mandated finite-world executable epistemic guardrails (Section V)
 * plus 4 Wild Field structural conjecture worlds (Relational Fossil, S3 Schedule-State
 * Asymmetry Lag inherited from unmerged #802/#803, 3-Way XOR Synergy from OBJ-02/A-02,
 * and Observation-Completeness Crossover).
 */

import { computeFadtFiberBounds } from '../dollhouse-fadt-reparative-assistance.js';
import {
  RECONSTRUCTION_LAB_SCHEMA_PREFIX,
  RECONSTRUCTION_TARGETS,
  RECOVERY_MODES,
  WESTERN_HORIZON_CONSTITUTION,
  canonicalizeLabJson,
  deepFreeze,
  projectWorldTarget,
} from './types-and-custody.js';

const LOG2 = Math.log(2);
const EPS = 1e-12;

function shannonEntropyFromCounts(weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) return 0;
  let h = 0;
  for (const w of weights) {
    if (w <= 0) continue;
    const p = w / total;
    h -= p * (Math.log(p) / LOG2);
  }
  return Math.abs(h) < EPS ? 0 : h;
}

function normalizeProb(p) {
  return Math.abs(p) < EPS ? 0 : Number(p.toFixed(10));
}

function keyOf(v) {
  return canonicalizeLabJson(v);
}

/**
 * Exact finite-world analyzer over a discrete distribution of worlds {(world, weight)}.
 * Computes:
 *  - Equivalence classes [W]_Z and [W]_{Z,B}
 *  - Per-target fibers Fib_k(Z) and FADT-style invariant core vs gap
 *  - Exact H(T), H(T|Z), I(T;Z), H(T|Z,B), I(T;B|Z)
 *  - Exact Bayes MAP accuracy, expected Brier score, expected log loss
 */
export function analyzeFiniteWorld({
  worldId,
  title,
  description,
  worlds, // Array<{ world, weight: number (>0), observationZ, sideInfoB? }>
  targets = RECONSTRUCTION_TARGETS,
}) {
  if (!Array.isArray(worlds) || worlds.length === 0) {
    throw new Error('FINITE_WORLD_REQUIRES_NONEMPTY_SUPPORT');
  }
  const totalWeight = worlds.reduce((acc, row) => {
    if (!(typeof row.weight === 'number' && row.weight > 0)) {
      throw new Error('FINITE_WORLD_WEIGHT_MUST_BE_POSITIVE');
    }
    return acc + row.weight;
  }, 0);

  const byZ = new Map();
  const byZB = new Map();
  for (const row of worlds) {
    const zKey = keyOf(row.observationZ);
    const zbKey = keyOf({ Z: row.observationZ, B: row.sideInfoB ?? null });
    if (!byZ.has(zKey)) byZ.set(zKey, { z: row.observationZ, rows: [], weight: 0 });
    byZ.get(zKey).rows.push(row);
    byZ.get(zKey).weight += row.weight;

    if (!byZB.has(zbKey)) byZB.set(zbKey, { z: row.observationZ, b: row.sideInfoB ?? null, rows: [], weight: 0 });
    byZB.get(zbKey).rows.push(row);
    byZB.get(zbKey).weight += row.weight;
  }

  const equivalenceClassesZ = [];
  for (const [zKey, bucket] of byZ.entries()) {
    equivalenceClassesZ.push({
      z_key: zKey,
      observation_Z: bucket.z,
      probability: normalizeProb(bucket.weight / totalWeight),
      world_ids: bucket.rows.map((r) => r.world.world_id),
      cardinality: bucket.rows.length,
    });
  }

  const targetMetrics = {};
  for (const targetKey of targets) {
    // Prior distribution P(T)
    const priorMap = new Map();
    for (const row of worlds) {
      const tVal = projectWorldTarget(row.world, targetKey);
      const tk = keyOf(tVal);
      if (!priorMap.has(tk)) priorMap.set(tk, { value: tVal, weight: 0 });
      priorMap.get(tk).weight += row.weight;
    }
    const priorEntropy = shannonEntropyFromCounts([...priorMap.values()].map((x) => x.weight));

    // Conditional on Z
    let condEntropyZ = 0;
    let bayesMapCorrectZ = 0;
    let expectedBrierZ = 0;
    let exactCountZ = 0;
    const fibersZ = [];
    const fadtRows = [];

    for (const [zKey, bucket] of byZ.entries()) {
      const pZ = bucket.weight / totalWeight;
      const tCounts = new Map();
      for (const row of bucket.rows) {
        const tVal = projectWorldTarget(row.world, targetKey);
        const tk = keyOf(tVal);
        if (!tCounts.has(tk)) tCounts.set(tk, { value: tVal, weight: 0 });
        tCounts.get(tk).weight += row.weight;
        fadtRows.push({
          id: `${row.world.world_id}:${zKey.slice(0, 12)}`,
          support: [tk],
        });
      }
      const hGivenZ = shannonEntropyFromCounts([...tCounts.values()].map((x) => x.weight));
      condEntropyZ += pZ * hGivenZ;

      let maxW = 0;
      let sumP2 = 0;
      const posterior = {};
      for (const [tk, entry] of tCounts.entries()) {
        const p = entry.weight / bucket.weight;
        posterior[tk] = normalizeProb(p);
        if (entry.weight > maxW) maxW = entry.weight;
        sumP2 += p * p;
      }
      bayesMapCorrectZ += maxW / totalWeight;
      // Expected multi-class Brier score given Z: E_T[sum_k (q_k - 1_{k=T})^2] = 1 - sum_k q_k^2
      expectedBrierZ += pZ * (1 - sumP2);
      if (tCounts.size === 1) exactCountZ += 1;

      const fadtBounds = computeFadtFiberBounds(
        bucket.rows.map((r) => ({
          id: r.world.world_id,
          support: [keyOf(projectWorldTarget(r.world, targetKey))],
        })),
      );
      fibersZ.push({
        z_key: zKey,
        fiber_size: tCounts.size,
        invariant_exact: fadtBounds.exact_descent_exists,
        invariant_intersection: fadtBounds.intersection,
        admissible_union: fadtBounds.union,
        irreducible_gap: fadtBounds.irreducible_gap,
        posterior,
      });
    }

    // Conditional on (Z, B)
    let condEntropyZB = 0;
    let bayesMapCorrectZB = 0;
    for (const bucket of byZB.values()) {
      const pZB = bucket.weight / totalWeight;
      const tCounts = new Map();
      for (const row of bucket.rows) {
        const tk = keyOf(projectWorldTarget(row.world, targetKey));
        tCounts.set(tk, (tCounts.get(tk) || 0) + row.weight);
      }
      condEntropyZB += pZB * shannonEntropyFromCounts([...tCounts.values()]);
      let maxW = 0;
      for (const w of tCounts.values()) if (w > maxW) maxW = w;
      bayesMapCorrectZB += maxW / totalWeight;
    }

    const miZ = Math.max(0, priorEntropy - condEntropyZ);
    const miZB = Math.max(0, priorEntropy - condEntropyZB);
    const condMiBGivenZ = Math.max(0, condEntropyZ - condEntropyZB);
    const domainSize = priorMap.size;

    let recoveryMode;
    if (domainSize <= 1 || condEntropyZ < EPS) {
      recoveryMode = RECOVERY_MODES.EXACT_RECOVERY;
    } else if (miZ < EPS) {
      recoveryMode = RECOVERY_MODES.NON_IDENTIFIABLE;
    } else if (fibersZ.every((f) => f.fiber_size < domainSize)) {
      recoveryMode = RECOVERY_MODES.SET_VALUED_RECOVERY;
    } else {
      recoveryMode = RECOVERY_MODES.PROBABILISTIC_INFERENCE;
    }

    targetMetrics[targetKey] = {
      domain_cardinality: domainSize,
      H_prior_bits: normalizeProb(priorEntropy),
      H_given_Z_bits: normalizeProb(condEntropyZ),
      I_target_Z_bits: normalizeProb(miZ),
      H_given_ZB_bits: normalizeProb(condEntropyZB),
      I_target_ZB_bits: normalizeProb(miZB),
      I_target_B_given_Z_bits: normalizeProb(condMiBGivenZ),
      bayes_map_accuracy_Z: normalizeProb(bayesMapCorrectZ),
      bayes_map_accuracy_ZB: normalizeProb(bayesMapCorrectZB),
      bayes_expected_brier_Z: normalizeProb(expectedBrierZ),
      exact_identifiable_from_Z: condEntropyZ < EPS,
      exact_identifiable_from_ZB: condEntropyZB < EPS,
      exact_fiber_fraction_Z: normalizeProb(exactCountZ / equivalenceClassesZ.length),
      recovery_mode_Z: recoveryMode,
      fibers_Z: fibersZ,
      quantity_status: 'EXACT_FINITE_COMPUTATION',
    };
  }

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.finite-world-analysis/v1`,
    world_id: worldId,
    title,
    description,
    world_count: worlds.length,
    equivalence_class_count_Z: equivalenceClassesZ.length,
    world_identifiable_from_Z: equivalenceClassesZ.every((c) => c.cardinality === 1),
    equivalence_classes_Z: equivalenceClassesZ,
    targets: targetMetrics,
  });
}

/**
 * Executable Data-Processing Inequality (DPI) verifier:
 * For any deterministic (or post-processing) transformation g(Z), proves:
 *   I(T; g(Z)) <= I(T; Z)  AND  I(T; g(Z) | Z) = 0.
 */
export function verifyDataProcessingInequality({
  worldSpec,
  transformName,
  transformFn,
  targetKey,
}) {
  const baseAnalysis = analyzeFiniteWorld({
    ...worldSpec,
    targets: [targetKey],
  });
  const transformedWorlds = worldSpec.worlds.map((row) => ({
    ...row,
    observationZ: transformFn(row.observationZ),
    sideInfoB: null,
  }));
  const postAnalysis = analyzeFiniteWorld({
    worldId: `${worldSpec.worldId}:post:${transformName}`,
    title: `${worldSpec.title} [post-processed via ${transformName}]`,
    description: 'Post-processed observation Z_prime = g(Z)',
    worlds: transformedWorlds,
    targets: [targetKey],
  });
  // Also measure I(T; g(Z) | Z) by placing g(Z) as side info B alongside Z!
  const sideAugmented = analyzeFiniteWorld({
    worldId: `${worldSpec.worldId}:aug:${transformName}`,
    title: `${worldSpec.title} [augmented with B = g(Z)]`,
    description: 'Tests whether adding derived g(Z) supplies any new conditional information given Z.',
    worlds: worldSpec.worlds.map((row) => ({
      ...row,
      sideInfoB: transformFn(row.observationZ),
    })),
    targets: [targetKey],
  });

  const iBase = baseAnalysis.targets[targetKey].I_target_Z_bits;
  const iPost = postAnalysis.targets[targetKey].I_target_Z_bits;
  const iCondDerived = sideAugmented.targets[targetKey].I_target_B_given_Z_bits;
  const dpiHolds = iPost <= iBase + 1e-9;
  const zeroConditionalGain = iCondDerived <= 1e-9;

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.dpi-verification/v1`,
    world_id: worldSpec.worldId,
    target_key: targetKey,
    transform_name: transformName,
    I_target_Z_bits: iBase,
    I_target_gZ_bits: iPost,
    information_lost_bits: normalizeProb(Math.max(0, iBase - iPost)),
    I_target_gZ_given_Z_bits: iCondDerived,
    dpi_holds: dpiHolds,
    zero_conditional_gain_holds: zeroConditionalGain,
    passed: dpiHolds && zeroConditionalGain,
  });
}

/**
 * Exact S3 Schedule-State Identifiability Lag kernel inherited from unmerged
 * PR #802 (f9d5ee89b) & PR #803 (a51afae88) over Z^3 unimodular operators P, H, I.
 */
export function computeS3ScheduleStateAtlas() {
  const P = [[1, 0, 0], [-1, 1, 0], [0, 0, 1]];
  const H = [[1, -1, 0], [0, 1, 0], [0, 0, 1]];
  const I = [[1, 0, -1], [0, 1, 0], [0, 0, 1]];
  const ops = { P, H, I };
  const matMul = (A, B) => {
    const out = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        out[r][c] = A[r][0] * B[0][c] + A[r][1] * B[1][c] + A[r][2] * B[2][c];
      }
    }
    return out;
  };
  const det3 = (M) => (
    M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1])
    - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0])
    + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0])
  );
  const rankRows = (rows) => {
    const M = rows.map((r) => r.map(Number));
    let rank = 0;
    for (let col = 0; col < 3 && rank < M.length; col += 1) {
      let pivot = -1;
      for (let r = rank; r < M.length; r += 1) {
        if (Math.abs(M[r][col]) > 1e-12) { pivot = r; break; }
      }
      if (pivot === -1) continue;
      [M[rank], M[pivot]] = [M[pivot], M[rank]];
      const div = M[rank][col];
      for (let c = col; c < 3; c += 1) M[rank][c] /= div;
      for (let r = 0; r < M.length; r += 1) {
        if (r === rank) continue;
        const f = M[r][col];
        for (let c = col; c < 3; c += 1) M[r][c] -= f * M[rank][c];
      }
      rank += 1;
    }
    return rank;
  };

  const perms = [
    ['P', 'H', 'I'],
    ['P', 'I', 'H'],
    ['H', 'P', 'I'],
    ['H', 'I', 'P'],
    ['I', 'P', 'H'],
    ['I', 'H', 'P'],
  ];

  const schedules = perms.map((perm) => {
    const U1 = ops[perm[0]];
    const U2 = matMul(ops[perm[1]], U1);
    const U3 = matMul(ops[perm[2]], U2);
    // Observation aperture c = [1, 0, 0]: row k is c * U_k = U_k[0]
    const O = [U1[0], U2[0], U3[0]];
    const d = det3(O);
    const prefixRanks = [rankRows([O[0]]), rankRows([O[0], O[1]]), rankRows(O)];
    return {
      schedule: perm.join('-'),
      first_operator: perm[0],
      observation_matrix: O,
      terminal_holonomy: U3,
      determinant: d,
      unimodular_invertible: Math.abs(d) === 1,
      prefix_ranks: prefixRanks,
      rank_full: prefixRanks[2],
      tau_state: prefixRanks[2] === 3 ? 3 : null,
    };
  });

  const prefix1Keys = new Set(schedules.map((s) => JSON.stringify([s.observation_matrix[0]])));
  const prefix2Keys = new Set(schedules.map((s) => JSON.stringify(s.observation_matrix.slice(0, 2))));
  const fullObsKeys = new Set(schedules.map((s) => JSON.stringify(s.observation_matrix)));
  const terminalHolonomyKeys = new Set(schedules.map((s) => JSON.stringify(s.terminal_holonomy)));

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.s3-schedule-state-atlas/v1`,
    inherited_unmerged_lineage: ['PR#800:40dfba93d', 'PR#802:f9d5ee89b', 'PR#803:a51afae88'],
    schedules,
    distinct_prefix1_classes: prefix1Keys.size, // 3
    distinct_prefix2_classes: prefix2Keys.size, // 6 -> tau_schedule = 2!
    distinct_full_observation_matrices: fullObsKeys.size, // 6
    distinct_terminal_holonomies: terminalHolonomyKeys.size, // 4 (HI = IH collapse!)
    tau_schedule: prefix2Keys.size === 6 ? 2 : null,
    tau_state_on_unimodular: 3,
    strict_asymmetry_proven: prefix2Keys.size === 6 && schedules.filter((s) => s.unimodular_invertible).every((s) => s.prefix_ranks[1] === 2 && s.prefix_ranks[2] === 3),
    first_stratum_gate_schedules: schedules.filter((s) => s.unimodular_invertible).map((s) => s.schedule),
  });
}

function mkWorld(id, fields) {
  return {
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.extended-world/v2`,
    world_id: id,
    lawful_jurisdiction: 'SYNTHETIC_EXPERIMENTAL_WORLD',
    X_content: fields.X_content ?? 'C0',
    X_form: fields.X_form ?? 'F0',
    Y: fields.Y ?? 'Y0',
    G_dag: fields.G_dag ?? null,
    A: { label: fields.A ?? 'A0', status: 'SYNTHETIC_AUTHORIZED' },
    M: fields.M ?? 'M0',
    C: fields.C ?? 'CTX0',
    S: fields.S ?? 'S0',
    U: fields.U ?? 'U0',
    T: fields.T ?? { seq: 1 },
    Pi_prov: fields.Pi_prov ?? { origin: 'INTERNAL' },
    R_rel: fields.R_rel ?? null,
  };
}

/**
 * Construct all 10 canonical executable finite worlds (Sections V, XIX, XX).
 */
export function buildCanonicalFiniteWorlds() {
  // FW-01: Inputs identifiable (H(X|Z)=0), authorship completely unresolved (I(A;Z)=0)
  const fw01 = {
    worldId: 'FW-01-INPUT-ID-AUTHOR-UNRESOLVED',
    title: 'FW-01: Identifiable Input, Unresolved Authorship',
    description: 'Observation Z reveals exact input content & form, while two authorized authors share identical generative distribution over Z.',
    worlds: [
      { world: mkWorld('fw01-1', { X_content: 'claim_water', X_form: 'Water level fell 2m.', A: 'AUTHOR_1', M: 'M_COPY' }), weight: 1, observationZ: { text: 'Water level fell 2m.' } },
      { world: mkWorld('fw01-2', { X_content: 'claim_water', X_form: 'Water level fell 2m.', A: 'AUTHOR_2', M: 'M_COPY' }), weight: 1, observationZ: { text: 'Water level fell 2m.' } },
      { world: mkWorld('fw01-3', { X_content: 'claim_bridge', X_form: 'Bridge span closed.', A: 'AUTHOR_1', M: 'M_COPY' }), weight: 1, observationZ: { text: 'Bridge span closed.' } },
      { world: mkWorld('fw01-4', { X_content: 'claim_bridge', X_form: 'Bridge span closed.', A: 'AUTHOR_2', M: 'M_COPY' }), weight: 1, observationZ: { text: 'Bridge span closed.' } },
    ],
  };

  // FW-02: Process identifiable (H(M|Z)=0), underlying input content unresolved (I(X_content;Z)=0)
  const fw02 = {
    worldId: 'FW-02-PROCESS-ID-CONTENT-UNRESOLVED',
    title: 'FW-02: Identifiable Process, Unresolved Underlying Content',
    description: 'Observation Z exposes only mechanism-specific framing/length metadata, identifying M exactly while leaving X_content completely unidentifiable.',
    worlds: [
      { world: mkWorld('fw02-1', { X_content: 'proposition_alpha', M: 'M_COMPRESS_JSON', Y: 'len=64;fmt=json' }), weight: 1, observationZ: { fmt: 'json', bucket: 64 } },
      { world: mkWorld('fw02-2', { X_content: 'proposition_beta', M: 'M_COMPRESS_JSON', Y: 'len=64;fmt=json' }), weight: 1, observationZ: { fmt: 'json', bucket: 64 } },
      { world: mkWorld('fw02-3', { X_content: 'proposition_alpha', M: 'M_VERBOSE_PROSE', Y: 'len=256;fmt=prose' }), weight: 1, observationZ: { fmt: 'prose', bucket: 256 } },
      { world: mkWorld('fw02-4', { X_content: 'proposition_beta', M: 'M_VERBOSE_PROSE', Y: 'len=256;fmt=prose' }), weight: 1, observationZ: { fmt: 'prose', bucket: 256 } },
    ],
  };

  // FW-03: Semantic content survives (H(X_content|Z)=0), lexical form remains ambiguous (H(X_form|Z)=1 bit)
  const fw03 = {
    worldId: 'FW-03-SEMANTIC-SURVIVES-LEXICAL-AMBIGUOUS',
    title: 'FW-03: Semantic Survival with Lexical Realization Ambiguity',
    description: 'Many-to-one paraphrase aperture preserves proposition X_content uniquely while collapsing distinct lexical realizations X_form.',
    worlds: [
      { world: mkWorld('fw03-1', { X_content: 'P_DELAY_CAUSED_LOSS', X_form: 'The delay caused the loss.', Y: 'delay->loss' }), weight: 1, observationZ: { canonical_prop: 'delay->loss' } },
      { world: mkWorld('fw03-2', { X_content: 'P_DELAY_CAUSED_LOSS', X_form: 'Loss followed directly from lateness.', Y: 'delay->loss' }), weight: 1, observationZ: { canonical_prop: 'delay->loss' } },
      { world: mkWorld('fw03-3', { X_content: 'P_AUDIT_CLEARED_LEDGER', X_form: 'The audit cleared the ledger.', Y: 'audit->clear' }), weight: 1, observationZ: { canonical_prop: 'audit->clear' } },
      { world: mkWorld('fw03-4', { X_content: 'P_AUDIT_CLEARED_LEDGER', X_form: 'Review confirmed clean books.', Y: 'audit->clear' }), weight: 1, observationZ: { canonical_prop: 'audit->clear' } },
    ],
  };

  // FW-04: Observational Twins (Western Horizon Law: incompatible generative histories & origins, identical Z!)
  const fw04 = {
    worldId: 'FW-04-OBSERVATIONAL-TWINS-WESTERN-HORIZON',
    title: 'FW-04: Observational Twins & Western Horizon Exteriority Boundary',
    description: 'Two mutually incompatible generative histories (independent external origin vs internal synthetic fixture) emit byte-identical admitted record A; I(Omega; A) = 0.',
    worlds: [
      {
        world: mkWorld('fw04-external', {
          X_content: 'witness_statement',
          X_form: 'Record 44B verified.',
          A: 'EXTERNAL_WITNESS',
          M: 'LIVE_EXOGENOUS_PROCESS',
          Pi_prov: { origin_omega: 'INDEPENDENT_EXTERNAL_ACQUISITION', internal_digest: 'sha256:identical' },
        }),
        weight: 1,
        observationZ: { admitted_record_A: 'Record 44B verified.', sha256: 'sha256:identical', self_attestation: true },
        sideInfoB: { derived_checksum: 'fn(admitted_record_A)' },
      },
      {
        world: mkWorld('fw04-internal', {
          X_content: 'witness_statement',
          X_form: 'Record 44B verified.',
          A: 'INTERNAL_FIXTURE_GENERATOR',
          M: 'SYNTHETIC_TWIN_EMULATOR',
          Pi_prov: { origin_omega: 'INTERNAL_FIXTURE_FABRICATION', internal_digest: 'sha256:identical' },
        }),
        weight: 1,
        observationZ: { admitted_record_A: 'Record 44B verified.', sha256: 'sha256:identical', self_attestation: true },
        sideInfoB: { derived_checksum: 'fn(admitted_record_A)' },
      },
    ],
  };

  // FW-05: Independent Side Information B Resolves Underdetermined Problem (I(X; B | Z) > 0)
  const fw05 = {
    worldId: 'FW-05-INDEPENDENT-SIDE-INFO-RESOLVES',
    title: 'FW-05: Independent Side Information Resolving Underdetermination',
    description: 'Observation Z leaves two candidate worlds colliding (H(X|Z) = 1 bit); an independently witnessed custody channel B yields I(X; B | Z) = 1 bit and H(X | Z, B) = 0.',
    worlds: [
      { world: mkWorld('fw05-1', { X_content: 'route_north', A: 'AUTH_A', Pi_prov: { witness_channel: 'CH_1' } }), weight: 1, observationZ: { summary: 'arrived_port' }, sideInfoB: { independent_witness_log: 'north_gate_sensor' } },
      { world: mkWorld('fw05-2', { X_content: 'route_south', A: 'AUTH_B', Pi_prov: { witness_channel: 'CH_2' } }), weight: 1, observationZ: { summary: 'arrived_port' }, sideInfoB: { independent_witness_log: 'south_gate_sensor' } },
    ],
  };

  // FW-06: Redundant Derivative Transformation Supplies Zero New Information (DPI Guardrail)
  const fw06 = {
    worldId: 'FW-06-DERIVATIVE-REDUNDANCY-DPI',
    title: 'FW-06: Derivative Transformations Supply Zero Independent Information',
    description: 'Underdetermined 4-world space observed through coarse 2-bin aperture Z; adding 10 labeled derivative copies of Z leaves H(X|Z,B) = H(X|Z) = 1 bit and I(X;B|Z) = 0.',
    worlds: [
      { world: mkWorld('fw06-1', { X_content: 'S00', X_form: '00' }), weight: 1, observationZ: { parity: 0 }, sideInfoB: { ten_copies: Array(10).fill('parity=0'), hash: 'h0' } },
      { world: mkWorld('fw06-2', { X_content: 'S11', X_form: '11' }), weight: 1, observationZ: { parity: 0 }, sideInfoB: { ten_copies: Array(10).fill('parity=0'), hash: 'h0' } },
      { world: mkWorld('fw06-3', { X_content: 'S01', X_form: '01' }), weight: 1, observationZ: { parity: 1 }, sideInfoB: { ten_copies: Array(10).fill('parity=1'), hash: 'h1' } },
      { world: mkWorld('fw06-4', { X_content: 'S10', X_form: '10' }), weight: 1, observationZ: { parity: 1 }, sideInfoB: { ten_copies: Array(10).fill('parity=1'), hash: 'h1' } },
    ],
  };

  // FW-07: Relational Fossil Conjecture (Section IV & XIX) — surface form erased, relational isomorphism survives!
  const fw07 = {
    worldId: 'FW-07-RELATIONAL-FOSSIL',
    title: 'FW-07: Relational Fossil After Surface Presentation Erasure',
    description: 'Random bijective relabeling completely destroys lexical/node names X_form (I(X_form; Z) = 0), while unlabeled graph topology R_rel (star vs cycle) is recovered with H(R_rel | Z) = 0.',
    worlds: [
      { world: mkWorld('fw07-star-a', { X_form: 'names={Alice,Bob,Carol,Dave}', R_rel: 'TOPOLOGY_STAR_K13' }), weight: 1, observationZ: { degree_sequence: [3, 1, 1, 1], edge_count: 3 } },
      { world: mkWorld('fw07-star-b', { X_form: 'names={North,South,East,West}', R_rel: 'TOPOLOGY_STAR_K13' }), weight: 1, observationZ: { degree_sequence: [3, 1, 1, 1], edge_count: 3 } },
      { world: mkWorld('fw07-cyc-a', { X_form: 'names={Alice,Bob,Carol,Dave}', R_rel: 'TOPOLOGY_CYCLE_C4' }), weight: 1, observationZ: { degree_sequence: [2, 2, 2, 2], edge_count: 4 } },
      { world: mkWorld('fw07-cyc-b', { X_form: 'names={North,South,East,West}', R_rel: 'TOPOLOGY_CYCLE_C4' }), weight: 1, observationZ: { degree_sequence: [2, 2, 2, 2], edge_count: 4 } },
    ],
  };

  // FW-08: S3 Schedule-State Identifiability Lag (Prefix k=2 identifies schedule M uniquely, latent state X_content has H>0!)
  const s3 = computeS3ScheduleStateAtlas();
  const s3Worlds = [];
  const unimodular = s3.schedules.filter((s) => s.unimodular_invertible);
  const latentVectors = [
    [1, 0, 0],
    [1, 0, 1], // collides with [1,0,0] under P-H-I prefix-2 because ker = [0,0,1]
    [1, 1, 0], // collides with [1,0,0] under P-I-H prefix-2 because ker = [0,1,0]
    [1, 1, 1],
  ];
  for (const sched of unimodular) {
    const [r1, r2, r3] = sched.observation_matrix;
    const dot = (r, v) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2];
    for (const vec of latentVectors) {
      s3Worlds.push({
        world: mkWorld(`fw08-${sched.schedule}-${vec.join('')}`, {
          X_content: vec,
          M: sched.schedule,
          T: { k_prefix: 2, tau_schedule: 2, tau_state: 3 },
        }),
        weight: 1,
        observationZ: {
          prefix_2_rows: [r1, r2],
          prefix_2_measurements: [dot(r1, vec), dot(r2, vec)],
        },
        sideInfoB: {
          third_measurement: dot(r3, vec),
          third_row: r3,
        },
      });
    }
  }
  const fw08 = {
    worldId: 'FW-08-S3-SCHEDULE-STATE-LAG',
    title: 'FW-08: S3 Schedule-State Identifiability Lag (k=2 vs k=3)',
    description: 'At k=2 observations, schedule M is 100% identifiable (H(M|Z)=0) while latent state X_content retains 1 bit of nullspace ambiguity; adding the 3rd observation B resolves X_content completely (H(X|Z,B)=0).',
    worlds: s3Worlds,
  };

  // FW-09: 3-Way XOR Synergy (Pairwise blind, joint exact — OBJ-02 / A-02)
  const xorWorlds = [];
  for (const z1 of [0, 1]) {
    for (const z2 of [0, 1]) {
      for (const secret of [0, 1]) {
        const z3 = secret ^ z1 ^ z2;
        xorWorlds.push({
          world: mkWorld(`fw09-${secret}-${z1}${z2}${z3}`, {
            X_content: secret,
            R_rel: { parity_invariant: secret },
          }),
          weight: 1,
          // Pairwise aperture sees only (z1, z2) — ZERO mutual information with secret!
          observationZ: { z1, z2 },
          // Third channel z3 lifts I(secret; z3 | z1, z2) from 0 to 1 bit!
          sideInfoB: { z3 },
        });
      }
    }
  }
  const fw09 = {
    worldId: 'FW-09-THREE-WAY-XOR-SYNERGY',
    title: 'FW-09: Three-Way XOR Synergy (Pairwise Blind, Joint Exact)',
    description: 'Every singleton and pair (z1, z2) carries I(X; z1, z2) = 0 bits; adding z3 yields I(X; z3 | z1, z2) = 1 bit and exact recovery.',
    worlds: xorWorlds,
  };

  // FW-10: Finite-Sample Rank/Completeness Crossover World (2-bit secret over GF(2)^2)
  const fw10 = {
    worldId: 'FW-10-COMPLETENESS-CROSSOVER',
    title: 'FW-10: Observation-Completeness Rank Threshold',
    description: 'Two independent linear parity equations over GF(2)^2; k=1 leaves 1 bit unresolved, k=2 snaps abruptly to exact recovery.',
    worlds: [
      { world: mkWorld('fw10-00', { X_content: [0, 0] }), weight: 1, observationZ: { eq1: 0 }, sideInfoB: { eq2: 0 } },
      { world: mkWorld('fw10-01', { X_content: [0, 1] }), weight: 1, observationZ: { eq1: 1 }, sideInfoB: { eq2: 1 } },
      { world: mkWorld('fw10-10', { X_content: [1, 0] }), weight: 1, observationZ: { eq1: 1 }, sideInfoB: { eq2: 0 } },
      { world: mkWorld('fw10-11', { X_content: [1, 1] }), weight: 1, observationZ: { eq1: 0 }, sideInfoB: { eq2: 1 } },
    ],
  };

  return Object.freeze([fw01, fw02, fw03, fw04, fw05, fw06, fw07, fw08, fw09, fw10]);
}

/**
 * Run all 10 finite-world epistemic guardrails + DPI proofs + S3 schedule-state lag.
 */
export function runFiniteWorldGuardrailBattery() {
  const specs = buildCanonicalFiniteWorlds();
  const analyses = Object.fromEntries(specs.map((spec) => [spec.worldId, analyzeFiniteWorld(spec)]));
  const s3Atlas = computeS3ScheduleStateAtlas();

  const dpiTwinCheck = verifyDataProcessingInequality({
    worldSpec: specs[3], // FW-04 Western Horizon observational twins
    transformName: 'ten_derivative_hashes_and_self_attestation',
    transformFn: (z) => ({
      copied_ten_times: Array(10).fill(z),
      synthetic_rehash: canonicalizeLabJson(z).length,
    }),
    targetKey: 'provenance',
  });

  const dpiCoarsenCheck = verifyDataProcessingInequality({
    worldSpec: specs[5], // FW-06
    transformName: 'constant_projection',
    transformFn: () => ({ collapsed: true }),
    targetKey: 'input_content',
  });

  const assertions = [
    {
      id: 'G-FW01',
      name: 'Input identifiable while authorship unresolved',
      passed: analyses['FW-01-INPUT-ID-AUTHOR-UNRESOLVED'].targets.input_content.exact_identifiable_from_Z === true
        && analyses['FW-01-INPUT-ID-AUTHOR-UNRESOLVED'].targets.authorship.I_target_Z_bits === 0
        && analyses['FW-01-INPUT-ID-AUTHOR-UNRESOLVED'].targets.authorship.H_given_Z_bits === 1,
    },
    {
      id: 'G-FW02',
      name: 'Process identifiable while underlying content unresolved',
      passed: analyses['FW-02-PROCESS-ID-CONTENT-UNRESOLVED'].targets.generative_process.exact_identifiable_from_Z === true
        && analyses['FW-02-PROCESS-ID-CONTENT-UNRESOLVED'].targets.input_content.I_target_Z_bits === 0,
    },
    {
      id: 'G-FW03',
      name: 'Semantic content survives while lexical form remains ambiguous',
      passed: analyses['FW-03-SEMANTIC-SURVIVES-LEXICAL-AMBIGUOUS'].targets.input_content.exact_identifiable_from_Z === true
        && analyses['FW-03-SEMANTIC-SURVIVES-LEXICAL-AMBIGUOUS'].targets.input_form.H_given_Z_bits === 1,
    },
    {
      id: 'G-FW04',
      name: 'Observational twins preserve I(Omega; A) = 0 and I(Omega; f(A) | A) = 0',
      passed: analyses['FW-04-OBSERVATIONAL-TWINS-WESTERN-HORIZON'].targets.provenance.I_target_Z_bits === 0
        && analyses['FW-04-OBSERVATIONAL-TWINS-WESTERN-HORIZON'].targets.provenance.I_target_B_given_Z_bits === 0
        && dpiTwinCheck.passed === true,
    },
    {
      id: 'G-FW05',
      name: 'Independent side information resolves underdetermination (I(X; B | Z) = 1 bit)',
      passed: analyses['FW-05-INDEPENDENT-SIDE-INFO-RESOLVES'].targets.input_content.H_given_Z_bits === 1
        && analyses['FW-05-INDEPENDENT-SIDE-INFO-RESOLVES'].targets.input_content.I_target_B_given_Z_bits === 1
        && analyses['FW-05-INDEPENDENT-SIDE-INFO-RESOLVES'].targets.input_content.exact_identifiable_from_ZB === true,
    },
    {
      id: 'G-FW06',
      name: 'Redundant derivative transforms supply zero new conditional information (DPI)',
      passed: analyses['FW-06-DERIVATIVE-REDUNDANCY-DPI'].targets.input_content.I_target_B_given_Z_bits === 0
        && dpiCoarsenCheck.passed === true,
    },
    {
      id: 'G-FW07',
      name: 'Relational fossil survives total surface presentation erasure',
      passed: analyses['FW-07-RELATIONAL-FOSSIL'].targets.input_form.I_target_Z_bits === 0
        && analyses['FW-07-RELATIONAL-FOSSIL'].targets.relational_structure.exact_identifiable_from_Z === true,
    },
    {
      id: 'G-FW08',
      name: 'S3 schedule identifiability (k=2) precedes latent-state identifiability (k=3)',
      passed: s3Atlas.strict_asymmetry_proven === true
        && analyses['FW-08-S3-SCHEDULE-STATE-LAG'].targets.generative_process.exact_identifiable_from_Z === true
        && analyses['FW-08-S3-SCHEDULE-STATE-LAG'].targets.input_content.H_given_Z_bits === 1
        && analyses['FW-08-S3-SCHEDULE-STATE-LAG'].targets.input_content.exact_identifiable_from_ZB === true,
    },
    {
      id: 'G-FW09',
      name: 'Three-way XOR synergy invisible pairwise, exact jointly',
      passed: analyses['FW-09-THREE-WAY-XOR-SYNERGY'].targets.input_content.I_target_Z_bits === 0
        && analyses['FW-09-THREE-WAY-XOR-SYNERGY'].targets.input_content.I_target_B_given_Z_bits === 1
        && analyses['FW-09-THREE-WAY-XOR-SYNERGY'].targets.input_content.exact_identifiable_from_ZB === true,
    },
    {
      id: 'G-FW10',
      name: 'Finite rank threshold crossover k=1 -> k=2',
      passed: analyses['FW-10-COMPLETENESS-CROSSOVER'].targets.input_content.H_given_Z_bits === 1
        && analyses['FW-10-COMPLETENESS-CROSSOVER'].targets.input_content.H_given_ZB_bits === 0,
    },
  ];

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.finite-world-battery/v1`,
    passed: assertions.every((a) => a.passed),
    passed_count: assertions.filter((a) => a.passed).length,
    total_count: assertions.length,
    assertions,
    analyses,
    s3_schedule_state_atlas: s3Atlas,
    dpi_checks: {
      western_horizon_twin: dpiTwinCheck,
      constant_coarsening: dpiCoarsenCheck,
    },
    western_horizon_lock: WESTERN_HORIZON_CONSTITUTION,
  });
}
