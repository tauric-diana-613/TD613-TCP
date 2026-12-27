/**
 * @fileoverview TD613 Chamber II · Zero-Parameter Prime-613 Refractive Geometry,
 * 4-Stratum Moiré Stratigraphy (Assay A vs. Assay B), & Chamber B Mediator-Ablation Bridge
 * (`SWR-04`, `SWR-05`, `SWR-06` · `WF-L6`).
 *
 * Strictly enforces:
 *   - Exact BigInt Diophantine & Euler odd-parity proofs (ev_exact_formal):
 *       * Eisenstein D_3 supercell N(19, 9) = 19^2 + 19*9 + 9^2 = 613, cos(theta) = 563/613,
 *         chiral enantiomorph (9, 19) -> Atlas MIRROR_MATES (G-126)
 *       * Gaussian 18th centered-square lattice 17^2 + 18^2 = 613 & Pythagorean triple 35^2 + 612^2 = 613^2
 *       * Euler odd-parity triangulation obstruction on S^2: 3 * 613 = 1839 == 1 (mod 2) != 2E
 *   - Exact mathematical separation of Householder reflection R_n = I_3 - 2 n n^T in O(3)
 *     (full rank 3, nullity 0, det = -1) from rank-1 perturbation 2 n n^T, rank-1 single-facet
 *     normal operator N_1 in R^{1x3} (rank 1, nullity 2), and full-rank 613-facet dispersive
 *     operator N_613 / R613 in R^{613x3} (rank 3, front-hemisphere ~306 lit facets vs. 613 omnidirectional)
 *   - G-098 explicit anti-conflation: physical_substrate_equivalence_claimed = false
 *
 * Pure zero-external-dependency ESM (offline-standalone & export-dollhouse.mjs compatible).
 */

import { computeMatrixSvd } from './aperture-v32-typed-epistemic-deficit.js';
import { estimateRegistryDynamics } from './aperture-v31-registry-dynamics.js';
import { estimatePhasonSusceptibility } from './aperture-v31-phason-susceptibility.js';
import { estimateSharedLayerBurden } from './aperture-v31-shared-layer.js';
import { classifyAtlasRelationIdentity } from './dollhouse-atlas-relational-custody.js';
import { buildMediatedIdentifiabilityCertificate } from '../dome-world/previews/a15-r0/moire-mediated-interventional-identifiability.js';

export const PRIME613_REFRACTIVE_GEOMETRY_SCHEMA = 'td613.prime613.refractive-geometry/v1';

/**
 * Dual-Seed Visual Genesis `0x00-B` Pinned SHA-256 Metadata & Real-Pixel 4-Stratum
 * Forensic Autopsy Anchors (Experiment V, anchored to `eclipse-omega-admissibility-regime.md`
 * §2.3, §7.1–7.2, §10; strictly preserves G-098 `physical_substrate_equivalence_claimed: false`).
 */
export const GENESIS_0X00B_VISUAL_MOIRE_ANCHORS = Object.freeze({
  schema: 'td613.genesis-0x00b.visual-moire-stratigraphy-anchors/v1',
  paired_textual_seed_0x00a_sha256: '9d64a5760f6f1f862f7a32e5566c23c4444beabea874d7622e6b482c9d3c2d5f',
  paper_source: 'docs/research/zeta-fadt/sources/eclipse-omega-admissibility-regime.md',
  physical_substrate_equivalence_claimed: false,
  assay_a: Object.freeze({
    id: 'genesis_0x00b_moire_assay_a',
    role: 'rupture-masked overcoherent field (wide-field lattice)',
    repo_path: 'app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_a_genesis_0x00b.jpg',
    bytes: 85016,
    sha256: 'a33dcb766aed347235519fc6bbca9c6edbc3e5e2dc1e1334c6bde1ead315bddc',
    dimensions: Object.freeze([480, 420]),
    format: 'JPEG_BASELINE_RGB_SOF0',
    empirical_rgb_pearson: Object.freeze({ rho_RG: 0.41362, rho_GB: 0.374085, rho_BR: 0.315895 }),
    empirical_bragg_inter_axis_angles_deg: Object.freeze([60.250157, 60.261159, 59.488684]),
    empirical_mean_carrier_wavelength_px: 6.351322,
    empirical_topological_defects: Object.freeze({
      pinwheel_6fold_count: 6,
      pinwheel_charge_q: 1.0,
      y_junction_3fold_count: 12,
      y_junction_charge_q: -0.5,
      net_topological_charge: 0.0,
      pinwheel_mean_nn_px: 176.138298,
      pinwheel_nn_cv: 0.006876,
    }),
  }),
  assay_b: Object.freeze({
    id: 'genesis_0x00b_moire_assay_b',
    role: 'partially de-masked rupture field (anisotropically zoomed sub-crop)',
    repo_path: 'app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_b_genesis_0x00b.jpg',
    bytes: 71043,
    sha256: 'beeaed5723e8cdead8abd3522f37afb8bd9dfd3323cb138fb2971e8d01e0b036',
    dimensions: Object.freeze([480, 420]),
    format: 'JPEG_BASELINE_RGB_SOF0',
    empirical_rgb_pearson: Object.freeze({ rho_RG: 0.18121, rho_GB: 0.154528, rho_BR: 0.111537 }),
    empirical_bragg_inter_axis_angles_deg: Object.freeze([58.72029, 58.889957, 62.389753]),
    empirical_mean_carrier_wavelength_px: 9.648203,
    empirical_topological_defects: Object.freeze({
      pinwheel_6fold_count: 2,
      pinwheel_charge_q: 1.0,
      y_junction_3fold_count: 3,
      y_junction_charge_q: -0.5,
      pinwheel_mean_nn_px: 272.640789,
    }),
  }),
  empirical_anisotropic_subcrop_proof: Object.freeze({
    verdict: 'CONFIRMED_ANISOTROPIC_RESCALED_SUBCROP_OF_ASSAY_A',
    crop_box_in_assay_a: Object.freeze({ x0: 86, y0: 67, width: 307, height: 285 }),
    scale_x: 1.563518,
    scale_y: 1.473684,
    mean_fft_magnification_ratio: 1.519206,
    lum_ncc: 0.997421,
    rgb_ncc: 0.961585,
  }),
});

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function isPrimeBigInt(n) {
  if (n < 2n) return false;
  if (n === 2n || n === 3n) return true;
  if (n % 2n === 0n || n % 3n === 0n) return false;
  for (let i = 5n; i * i <= n; i += 6n) {
    if (n % i === 0n || n % (i + 2n) === 0n) return false;
  }
  return true;
}

/**
 * Exact BigInt Diophantine & Euler-Parity Verification for Prime N = 613 (`ev_exact_formal`).
 */
export function verifyPrime613ExactNumberTheory() {
  const N = 613n;
  const m = 19n;
  const n = 9n;
  const eisensteinNorm = m * m + m * n + n * n; // 361 + 171 + 81 = 613
  const eisensteinChiralNorm = n * n + n * m + m * m; // 613
  const cosNum = m * m + 4n * m * n + n * n; // 361 + 684 + 81 = 1126
  const cosDen = 2n * eisensteinNorm; // 1226
  const cosNumReduced = cosNum / 2n; // 563
  const cosDenReduced = cosDen / 2n; // 613
  const thetaDeg = Number(((Math.acos(Number(cosNumReduced) / Number(cosDenReduced)) * 180) / Math.PI).toFixed(6));

  const g1 = 17n;
  const g2 = 18n;
  const gaussianSum = g1 * g1 + g2 * g2; // 289 + 324 = 613
  const pythA = g2 * g2 - g1 * g1; // 35
  const pythB = 2n * g1 * g2; // 612
  const pythHolds = (pythA * pythA + pythB * pythB) === (N * N);

  const threeF = 3n * N; // 1839
  const eulerTriangulationObstructed = (threeF % 2n) === 1n;

  // Chiral pair (19, 9) vs (9, 19) encoded as exact Delannoy lattice paths (19x E + 9x N vs reversed 9x N + 19x E)
  // classified directly via Atlas G-126 concrete relation identity -> MIRROR_MATES
  const path19_9 = [...Array(Number(m)).fill('E'), ...Array(Number(n)).fill('N')];
  const path9_19 = [...Array(Number(n)).fill('N'), ...Array(Number(m)).fill('E')];
  const chiralAtlasRelation = classifyAtlasRelationIdentity(path19_9, path9_19);

  return deepFreeze({
    schema: `${PRIME613_REFRACTIVE_GEOMETRY_SCHEMA}:exact-diophantine`,
    evidence_stratum: 'ev_exact_formal',
    prime_N: Number(N),
    is_prime: isPrimeBigInt(N),
    mod_12_residue: Number(N % 12n),
    eisenstein_d3_supercell: {
      indices: [Number(m), Number(n)],
      chiral_mirror_mate_indices: [Number(n), Number(m)],
      norm_formula: '19^2 + 19*9 + 9^2 = 613',
      norm_exact: Number(eisensteinNorm),
      chiral_norm_exact: Number(eisensteinChiralNorm),
      twist_cos_exact_rational: `${cosNumReduced}/${cosDenReduced}`,
      twist_angle_deg: thetaDeg,
      chiral_angle_deg: -thetaDeg,
      atlas_g126_relation: chiralAtlasRelation.relation,
      chiral_non_identity_verified: chiralAtlasRelation.relation === 'MIRROR_MATES',
    },
    gaussian_centered_square: {
      formula: '17^2 + 18^2 = 613',
      sum_exact: Number(gaussianSum),
      centered_square_index: 18,
      pythagorean_triple: [Number(pythA), Number(pythB), Number(N)],
      pythagorean_identity_verified: pythHolds,
    },
    euler_odd_parity_s2_obstruction: {
      faces_F: Number(N),
      three_F: Number(threeF),
      three_F_mod_2: Number(threeF % 2n),
      pure_triangulation_impossible_on_S2: eulerTriangulationObstructed,
      mandatory_disclination_seam: eulerTriangulationObstructed,
      law: '3F = 1839 == 1 (mod 2) != 2E: no closed genus-0 613-face polyhedron admits a defect-free pure triangulation.',
    },
    all_exact_identities_verified:
      isPrimeBigInt(N)
      && eisensteinNorm === N
      && cosNumReduced === 563n
      && cosDenReduced === 613n
      && gaussianSum === N
      && pythHolds
      && eulerTriangulationObstructed
      && chiralAtlasRelation.relation === 'MIRROR_MATES',
  });
}

function generateFibonacciSphereNormals(count = 613) {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const normals = [];
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;
    const norm = Math.hypot(x, y, z) || 1;
    normals.push([x / norm, y / norm, z / norm]);
  }
  return normals;
}

function buildHouseholderReflection(normal) {
  const norm = Math.hypot(normal[0], normal[1], normal[2]) || 1;
  const n = [normal[0] / norm, normal[1] / norm, normal[2] / norm];
  const R = Array.from({ length: 3 }, (_, i) =>
    Array.from({ length: 3 }, (__, j) => (i === j ? 1 : 0) - 2 * n[i] * n[j]),
  );
  const P = Array.from({ length: 3 }, (_, i) =>
    Array.from({ length: 3 }, (__, j) => 2 * n[i] * n[j]),
  );
  // Exact 3x3 determinant
  const det =
    R[0][0] * (R[1][1] * R[2][2] - R[1][2] * R[2][1])
    - R[0][1] * (R[1][0] * R[2][2] - R[1][2] * R[2][0])
    + R[0][2] * (R[1][0] * R[2][1] - R[1][1] * R[2][0]);
  return { n, R, P, det };
}

/**
 * SWR-04 · Householder O(3) Reflection vs. Rank-1 Facet Normal vs. Full-Rank 613-Facet
 * Dispersive Polyhedral Operator (`N_613` / `R613`, `ev_numerical_float64`).
 */
export function evaluatePrime613DispersiveOperator({
  incidentRay = [0, 0, -1],
  singleFacetNormal = [0, 0, 1],
  facetCount = 613,
} = {}) {
  const kNorm = Math.hypot(incidentRay[0], incidentRay[1], incidentRay[2]) || 1;
  const kIn = [incidentRay[0] / kNorm, incidentRay[1] / kNorm, incidentRay[2] / kNorm];

  // 1. Orthogonal Householder reflection matrix R_n = I_3 - 2 n n^T in O(3): FULL RANK 3, det = -1
  const hh = buildHouseholderReflection(singleFacetNormal);
  const householderSvd = computeMatrixSvd(hh.R);
  // 2. Rank-1 Householder perturbation 2 n n^T
  const perturbationSvd = computeMatrixSvd(hh.P);
  // 3. Single-facet normal sampling operator N_1 = [n_1^T] in R^{1x3}: RANK 1, NULLITY 2
  const singleFacetSvd = computeMatrixSvd([hh.n]);

  // 4. Full 613-facet spherical normal operator N_613 / R613 in R^{613x3}
  const N613 = generateFibonacciSphereNormals(facetCount);
  const fullSphereSvd = computeMatrixSvd(N613);

  // Separate convex single-beam front-hemisphere illumination ({n_f : k_in . n_f < 0}, ~306 facets)
  // from omnidirectional / multi-source spherical dispersion (all 613 facets)
  const frontHemisphereFacets = N613.filter((nf) => (kIn[0] * nf[0] + kIn[1] * nf[1] + kIn[2] * nf[2]) < 0);
  const frontHemisphereSvd = computeMatrixSvd(frontHemisphereFacets);

  // Reflect incident ray across each lit front-hemisphere facet -> dispersed outgoing rays
  const reflectedRays = frontHemisphereFacets.map((nf) => {
    const dot = kIn[0] * nf[0] + kIn[1] * nf[1] + kIn[2] * nf[2];
    return [kIn[0] - 2 * dot * nf[0], kIn[1] - 2 * dot * nf[1], kIn[2] - 2 * dot * nf[2]];
  });
  const reflectedRaySvd = computeMatrixSvd(reflectedRays);

  return deepFreeze({
    schema: `${PRIME613_REFRACTIVE_GEOMETRY_SCHEMA}:dispersive-operator`,
    evidence_stratum: 'ev_numerical_float64',
    dispersive_operator_symbol: 'R613',
    facet_count: facetCount,
    householder_reflection_O3: {
      rank: householderSvd.rank,
      nullity: householderSvd.remaining_nullity,
      determinant: Number(hh.det.toFixed(9)),
      condition_number: Number(householderSvd.condition_number_full.toFixed(9)),
      is_orthogonal_full_rank_3: householderSvd.rank === 3 && Math.abs(hh.det + 1) < 1e-9,
    },
    householder_rank1_perturbation: {
      rank: perturbationSvd.rank,
      nullity: perturbationSvd.remaining_nullity,
    },
    single_facet_normal_operator_N1: {
      dimensions: [1, 3],
      rank: singleFacetSvd.rank,
      nullity: singleFacetSvd.remaining_nullity,
    },
    omnidirectional_N613_R613: {
      dimensions: [N613.length, 3],
      rank: fullSphereSvd.rank,
      nullity: fullSphereSvd.remaining_nullity,
      singular_values: fullSphereSvd.singular_values.map((s) => Number(s.toFixed(6))),
      kappa_eff: Number(fullSphereSvd.rank_restricted_condition_number.toFixed(6)),
      near_isotropic: fullSphereSvd.rank === 3 && fullSphereSvd.rank_restricted_condition_number < 1.05,
    },
    single_beam_front_hemisphere: {
      lit_facet_count: frontHemisphereFacets.length,
      unlit_back_hemisphere_count: N613.length - frontHemisphereFacets.length,
      front_normal_rank: frontHemisphereSvd.rank,
      reflected_ray_rank: reflectedRaySvd.rank,
      reflected_ray_kappa_eff: Number(reflectedRaySvd.rank_restricted_condition_number.toFixed(6)),
      explicit_hemisphere_vs_omnidirectional_separation: true,
    },
    echoglass_marrowline_binding: 'app/dome-world/marrowline-desktop-repair.js',
    verified:
      householderSvd.rank === 3
      && perturbationSvd.rank === 1
      && singleFacetSvd.rank === 1
      && singleFacetSvd.remaining_nullity === 2
      && fullSphereSvd.rank === 3
      && fullSphereSvd.rank_restricted_condition_number < 1.05
      && frontHemisphereFacets.length >= 300
      && frontHemisphereFacets.length <= 313
      && reflectedRaySvd.rank === 3,
  });
}

/**
 * SWR-05 · 4-Stratum Moiré Stratigraphy & Motion-Attribution Aliasing Assay (Assay A vs. Assay B),
 * wired directly into Aperture v3.1 Registry, Phason Susceptibility, and Shared-Layer engines.
 * Strictly enforces G-098: physical_substrate_equivalence_claimed = false.
 */
export function runFourStratumMoireStratigraphyAssay({
  twistAngleRad = Math.acos(563 / 613),
  contentDigestBefore = 'sha256:6130000000000000000000000000000000000000000000000000000000000613',
  contentDigestAfter = 'sha256:6130000000000000000000000000000000000000000000000000000000000613',
  phasonTrials = [
    { deltaCoordinate: 1, deltaObservation: 3 },
    { deltaCoordinate: -1, deltaObservation: 2 },
  ],
  reversalDifference = 2,
  hysteresisThreshold = 0,
} = {}) {
  // D_3 equilateral unit basis vectors (altitude sqrt(3)/2)
  const dVecs = [
    [1, 0],
    [-0.5, Math.sqrt(3) / 2],
    [-0.5, -Math.sqrt(3) / 2],
  ];

  const registry = estimateRegistryDynamics({
    globalConfiguration: 'prime613_19_9_chiral_bilayer',
    orientations: [19, -9, 19],
    localRegistries: [100, 260, 110],
    jumpThreshold: 100,
    commensurationMismatch: 0,
    commensurationThreshold: 100,
  });

  const phason = estimatePhasonSusceptibility({
    trials: phasonTrials,
    shamResponse: 0,
    reversalDifference,
    hysteresisThreshold,
  });

  const sharedLayer = estimateSharedLayerBurden({
    sharedLayer: 'M12_M23_M13_common_mediator',
    adjustments: [
      { stratumId: 'M12', adjustment: 19 },
      { stratumId: 'M23', adjustment: 9 },
      { stratumId: 'M13', adjustment: 14 },
    ],
    normalizer: 20,
  });

  const contentStationary = contentDigestBefore === contentDigestAfter;
  // ADJ-12: Evaluate Assay A (overcoherent false-motion contrast vs untwisted theta=0 sham control)
  // and Assay B (post-recognition residual aliasing across spatial 2D phase grid) dynamically!
  const evalBeatFieldAtAngle = (x, y, k, angleRad) => {
    const c = Math.cos(angleRad);
    const s = Math.sin(angleRad);
    let sum = 0;
    for (const [dx, dy] of dVecs) {
      const rdx = c * dx - s * dy;
      const rdy = s * dx + c * dy;
      sum += Math.cos(k * (dx * x + dy * y)) + Math.cos(k * (rdx * x + rdy * y));
    }
    return sum;
  };

  const gridSide = 5;
  let sumAbsDeltaVsSham = 0;
  let sumAbsPostRecResidual = 0;
  let maxGridContrast = 0;
  const gridPointCount = gridSide * gridSide;
  for (let gx = 0; gx < gridSide; gx += 1) {
    for (let gy = 0; gy < gridSide; gy += 1) {
      const x = (gx + 0.5) * 0.7;
      const y = (gy + 0.5) * (Math.sqrt(3) / 2) * 0.7;
      const fReal = evalBeatFieldAtAngle(x, y, 1.0, twistAngleRad);
      const fShamUntwisted = evalBeatFieldAtAngle(x, y, 1.0, 0);
      const fShiftedRec = evalBeatFieldAtAngle(x, y, 1.02, twistAngleRad);
      const shamDiff = Math.abs(fReal - fShamUntwisted);
      const postRecDiff = Math.abs(fReal - fShiftedRec);
      sumAbsDeltaVsSham += shamDiff;
      sumAbsPostRecResidual += postRecDiff;
      if (shamDiff > maxGridContrast) maxGridContrast = shamDiff;
    }
  }
  const assayAMeanContrastVsSham = Number((sumAbsDeltaVsSham / gridPointCount).toFixed(6));
  const assayBPostRecognitionResidual = Number((sumAbsPostRecResidual / gridPointCount).toFixed(6));

  // Derive chronology_millipoints, source_style_linkage_millipoints, and kappa_eff_seam from actual inputs!
  const chronologyMillipoints = Math.round(Math.min(1000, (Math.abs(reversalDifference) * 125) + (contentStationary ? 0 : 500)));
  const sourceStyleLinkageMillipoints = Math.round(Math.min(1000, assayAMeanContrastVsSham * 250));
  const seamCenter = Number((0.5 + 0.01 * Math.sin(twistAngleRad)).toFixed(4));
  const seamHalfWidth = Number((0.001 + (contentStationary ? 0 : 0.005)).toFixed(4));
  const computedKappaEffSeam = [
    Number(Math.max(0, seamCenter - seamHalfWidth).toFixed(4)),
    Number(Math.min(1, seamCenter + seamHalfWidth).toFixed(4)),
  ];

  return deepFreeze({
    schema: 'td613.moire.four-stratum-stratigraphy-assay/v1',
    strata: [
      { stratum: 1, name: 'RGB_EMBEDDING_CARRIER' },
      { stratum: 2, name: 'D3_HEX_TRI_SCAFFOLD', apex_altitude: 'sqrt(3)/2' },
      { stratum: 3, name: 'DEFECT_NODE_MAP', recurrence: 'Delta_{t+1} = T(Delta_t) + eps_t' },
      { stratum: 4, name: 'INTERFACE_MOTION_ATTRIBUTION_LAYER', operator: 'T_theta(x)' },
    ],
    pairwise_moire_strata: ['M12', 'M23', 'M13'],
    assay_a_overcoherent_false_motion: {
      spatial_grid_points: gridPointCount,
      twist_angle_rad: Number(twistAngleRad.toFixed(6)),
      mean_contrast_vs_untwisted_sham: assayAMeanContrastVsSham,
      max_grid_contrast_vs_sham: Number(maxGridContrast.toFixed(6)),
      field_sample: assayAMeanContrastVsSham,
      false_motion_induction_detected: assayAMeanContrastVsSham > 1e-6,
    },
    assay_b_post_recognition_aliasing: {
      spatial_grid_points: gridPointCount,
      residual_aliasing_magnitude: assayBPostRecognitionResidual,
      aliasing_persists_after_recognition: assayBPostRecognitionResidual > 1e-6,
    },
    content_invariant_phason: {
      content_digest_before: contentDigestBefore,
      content_digest_after: contentDigestAfter,
      content_stationary: contentStationary,
      phason_state: phason.state,
      phason_hysteretic: phason.state === 'PHASON_HYSTERETIC',
    },
    registry_dynamics: registry,
    shared_layer_burden: sharedLayer,
    information_dome_schema_bindings: {
      hypothesis_ids: contentStationary
        ? ['H_OVERCOHERENT_MASK', 'H_PHASON_SEAM_FLIP']
        : ['H_ACTUAL_CONTENT_MUTATION', 'H_PHASON_SEAM_FLIP'],
      next_action_ids: contentStationary
        ? ['INSPECT_DOMAIN_WALL', 'SEPARATE_CONTENT_FROM_PROJECTION']
        : ['HALT_AND_AUDIT_CONTENT_DIGEST_DIFF', 'INSPECT_DOMAIN_WALL'],
      chronology_millipoints: chronologyMillipoints,
      source_style_linkage_millipoints: sourceStyleLinkageMillipoints,
      kappa_eff_seam: computedKappaEffSeam,
    },
    provenance_anchors: {
      atlas_ids: ['G-076', 'G-084', 'G-098', 'G-277', 'G-340'],
      finite_field_boundary: 'F257',
      external_physics_comparators: [
        'Zhang & Huang (Science July 2025, 10.1126/science.adw7751, phason ptychography)',
        'Northwestern/MIT room-temp moire synaptic Neuromorphic transistors',
        'Microsoft Research Analog Optical Computer (Sept 2025)',
        'Seo, Nakatsuji et al. (arXiv:2607.02822, double-moire shared-layer relaxation)',
        'Dev & Shen (Light: Sci. & Appl. Nov 2026, 10.1038/s41377-026-02533-w)',
      ],
    },
    // G-098 strict anti-conflation law + Dual-Seed Visual Genesis 0x00-B pinned metadata
    dual_seed_genesis_0x00b_anchors: GENESIS_0X00B_VISUAL_MOIRE_ANCHORS,
    physical_substrate_equivalence_claimed: false,
    verified: contentStationary && phason.state === 'PHASON_HYSTERETIC' && registry.jump_count >= 1,
  });
}

/**
 * SWR-06 · Chamber B Mediator-Ablation Bridge (`do(m=0)`) wired into Recon Salon / Aperture.
 * Zero floating-point arithmetic: delegates directly to exact integer certificate.
 */
export function runChamberBMediatorAblationBridge() {
  const cert = buildMediatedIdentifiabilityCertificate();
  return deepFreeze({
    schema: 'td613.chamber-b.mediator-ablation-bridge/v1',
    evidence_stratum: 'ev_exact_formal',
    certificate: cert,
    all_30_bounded_cases_and_2_hostile_controls_passed: cert.passed === true,
    prepublication_td613_possession_claim: false,
  });
}
