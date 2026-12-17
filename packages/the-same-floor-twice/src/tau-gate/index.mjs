/**
 * ◆ NEW CAPABILITY BARREL · τ-Gate (`wildfield.same-floor.tau-gate/v1`)
 *
 * Independently callable, side-effect-free ESM package exporting:
 *   - `zt`: exact BigInt golden-integer arithmetic Z[τ] with readable sign proofs
 *   - `cupola6d`: exact BigInt Z[τ] 6D → 3D icosahedral cut-and-project cupola
 *   - `sha256Hex`: synchronous offline UTF-8 SHA-256
 *   - `tauGate`: Parseval-certified 5D → 2D cut-and-project rhombic Penrose P3 engine
 *   - `floorVocabularyText` / `floorVocabularyTokens`: collision-free alphabetic
 *     Bias-Grain-compatible spatial vocabulary serializer (`TSFT-02`)
 *   - `TAU_GATE_OPEN_FORM_PROPOSAL`: declarative Open-Form F6 descriptor
 */
export * as zt from './zt.mjs';
export * as cupola6d from './cupola-6d.mjs';
export { sha256Hex } from './sha256.mjs';
export * from './tau-gate.mjs';

import {
  TAU_GATE_SCHEMA,
  vertexTypeName
} from './tau-gate.mjs';

const VOCAB_WORD = Object.freeze({
  alpha: 'star-alpha',
  beta: 'star-beta',
  gamma: 'star-gamma',
  delta: 'star-delta',
  epsilon: 'star-epsilon',
  zeta: 'star-zeta',
  theta: 'star-theta',
  kappa: 'star-kappa',
  outlier: 'star-outlier'
});

// Pure-alphabetic hyphenated identifiers (matching Bias Grain `/[a-z][a-z-]{3,}[a-z]/g`, ZERO digits!)
const LAYER_TOKENS = Object.freeze([
  'layer-zero',
  'layer-one',
  'layer-two',
  'layer-three',
  'layer-four',
  'layer-five'
]);

const ANNULUS_TOKENS = Object.freeze([
  'annulus-core',
  'annulus-inner',
  'annulus-medial',
  'annulus-outer',
  'annulus-perimeter',
  'annulus-fringe'
]);

const SECTOR_TOKENS = Object.freeze([
  'sector-east',
  'sector-eneast',
  'sector-nneast',
  'sector-nnwest',
  'sector-wnwest',
  'sector-west',
  'sector-wswest',
  'sector-sswest',
  'sector-sseast',
  'sector-eseast'
]);

export const FLOOR_VOCABULARY_CONTRACT = Object.freeze({
  schema: 'wildfield.same-floor.vocabulary-adapter/v2',
  tokenizer_compatibility: '^[a-z][a-z-]{3,}[a-z]$ (lossless across Bias Grain tokenizer)',
  surviving_geometry: Object.freeze([
    'canonical_vertex_star_class (star-alpha..star-kappa | star-outlier)',
    'exact_five_dimensional_index_layer (layer-zero..layer-five)',
    'discretized_radial_annulus_band (annulus-core..annulus-fringe, width=3)',
    'azimuthal_tenfold_sector_and_angular_radial_sequence'
  ]),
  lost_geometry: Object.freeze([
    'exact_euclidean_coordinates',
    'direct_edge_adjacency_graph',
    'inverse_lattice_point_recoverability'
  ]),
  legacy_defect_fixed: 'Replaced numeric layer-k0..5 / annulus-r0..5 suffixes (which collapsed to identical "layer" and "annulus" tokens under Bias Grain alphabetic tokenizer) with collision-free alphabetic tokens.',
  empirical_credit: 0
});

/**
 * Returns typed collision-free vocabulary records for each vertex ordered by
 * azimuthal angle then radius (`TSFT-02`).
 */
export function floorVocabularyTokens(floor) {
  const ordered = Array.from(floor.vertices.values()).sort((a, b) => {
    const angA = Math.atan2(a.y, a.x);
    const angB = Math.atan2(b.y, b.x);
    if (Math.abs(angA - angB) > 1e-4) return angA - angB;
    return (a.x * a.x + a.y * a.y) - (b.x * b.x + b.y * b.y);
  });

  return ordered.map((v) => {
    const type = vertexTypeName(floor.accepted, v.key);
    const starToken = VOCAB_WORD[type] || 'star-outlier';
    const layerToken = LAYER_TOKENS[v.k] || 'layer-outlier';
    const rBand = Math.min(ANNULUS_TOKENS.length - 1, Math.max(0, Math.floor(Math.hypot(v.x, v.y) / 3)));
    const annulusToken = ANNULUS_TOKENS[rBand];
    const ang = Math.atan2(v.y, v.x);
    const normAng = ang < 0 ? ang + 2 * Math.PI : ang;
    const secIdx = Math.min(9, Math.max(0, Math.floor((normAng / (2 * Math.PI)) * 10)));
    const sectorToken = SECTOR_TOKENS[secIdx];
    return {
      key: v.key,
      k: v.k,
      rBand,
      sector: secIdx,
      starToken,
      layerToken,
      annulusToken,
      sectorToken
    };
  });
}

/**
 * Serializes a floor's vertices into a collision-free pure-alphabetic spatial word stream
 * compatible with Bias Grain's `/[a-z][a-z-]{3,}[a-z]/g` tokenizer (`TSFT-02`).
 */
export function floorVocabularyText(floor, { includeSector = true } = {}) {
  const records = floorVocabularyTokens(floor);
  const tokens = [];
  for (const rec of records) {
    tokens.push(rec.starToken, rec.layerToken, rec.annulusToken);
    if (includeSector) tokens.push(rec.sectorToken);
  }
  return tokens.join(' ');
}

export const TAU_GATE_OPEN_FORM_PROPOSAL = Object.freeze({
  id: 'WILDFIELD_TAU_GATE_PENROSE_FLOOR',
  family: 'EXACT_CUT_AND_PROJECT',
  title: 'The Same Floor Twice — Exact Z[tau] Cut-and-Project Penrose P3 Floor',
  evidence: {
    source_ids: ['TAU_GATE_V1', 'PHI_QUASI', 'HOLONOMY'],
    locators: [
      { source_id: 'TAU_GATE_V1', locator: 'src/tau-gate/tau-gate.mjs#decide', supports: 'Exact Z[tau] acceptance window proof & certified IEEE-754 filter' },
      { source_id: 'PHI_QUASI', locator: 'apparatus/fields/foundry-kernel.mjs#quasiperiodic', supports: 'Tenfold golden quasiperiodic field shadow underlight' },
      { source_id: 'HOLONOMY', locator: 'companions/atlas-goa/atlas-relational-custody.mjs#auditAtlasHolonomyHistoryParity', supports: 'Exact return digest paired with non-erased geometric winding and transition history' }
    ]
  },
  mathematical_model: {
    schema: TAU_GATE_SCHEMA,
    observables: ['exact_vertex_set_sha256', 'cumulative_phason_flips', 'exact_winding_number', 'tile_coverage_ratio', 'naive_float64_disagreements'],
    transformations: ['Z5_to_Epar_Eperp_cut_and_project', 'certified_ieee754_bound_to_bigint_zt_escalation', 'symbolic_approach_tie_resolution'],
    assumptions: ['index_layer_gamma0_equals_zero', 'phason_shift_within_parseval_domain_1_53', 'finite_disk_interior_patch_verification'],
    falsifiers: ['zero_divergence_against_pure_zt_oracle', 'zero_disk_norm_discrepancies', 'zero_sat_tile_overlaps_for_all_10_center_approach_sectors']
  },
  data_mapping: {
    channels: [
      { observable: 'exact_vertex_set_sha256', visual_channel: 'return_seal_and_stone_geometry', units: 'hex-256', interpretation: 'Full 256-bit SHA-256 geometric equality of accepted disk vertices' },
      { observable: 'cumulative_phason_flips', visual_channel: 'teal_edge_scar_stroke_and_kintsugi_glyphs', units: 'count', interpretation: 'Recorded flip history preserved across both nonzero- and zero-winding closed returns' },
      { observable: 'naive_float64_disagreements', visual_channel: 'rust_phantom_circles_and_ochre_contested_diamonds', units: 'vertices', interpretation: 'Disagreement between uncertified float64 and exact Z[tau] proof' }
    ]
  },
  visual_grammar: {
    description: 'Full-bleed 3D/6D optical Penrose P3 floor over WebGL2/CPU Foundry caustics with kintsugi phason scars, quaternion arcball navigation, independent 6D internal phason controls, and living Z[τ] typography.',
    primitives: ['rhombus_tile_polygon', 'teal_scar_segment', 'brass_singular_web_dial', 'cupola_6d_rhombic_shell', 'rust_phantom_ring'],
    composition_rules: ['one_host_clock_only', 'hidden_rooms_draw_zero', 'impossible_forms_visibly_distinguished_from_valid_limit_floors'],
    preview_scene: {
      layers: [
        { kind: 'circle', cx: 0.5, cy: 0.5, r: 0.42, stroke: '#1a2538', fill: 'none' },
        { kind: 'polygon', points: '0.5,0.14 0.84,0.39 0.71,0.79 0.29,0.79 0.16,0.39', stroke: '#b88628', fill: 'none' },
        { kind: 'line', x1: 0.16, y1: 0.39, x2: 0.84, y2: 0.39, stroke: '#2b6e78' },
        { kind: 'text', x: 0.5, y: 0.52, text: 'Z[tau] FLOOR' }
      ]
    }
  },
  interaction_contract: {
    interaction_model: 'Quaternion 360-degree arcball orbit, zoom, pan, recenter; drag E_perp phason astrolabe; independently adjust 6D cupola coordinates; switch APPROACH/INCLUDE_ALL/EXCLUDE_ALL; inspect Z[tau] proofs.',
    reduced_motion_fallback: 'Ambient clock freezes immediately under prefers-reduced-motion or Rest while preserving camera manipulation, exact geometry inspection, and deterministic loop waypoints.',
    nonvisual_equivalent: 'Full 64-char SHA-256 digest, vertex/rhombus/flip counters, honest geometric winding status, Atlas holonomy audit, and step-by-step BigInt Z[tau] edge proof table.'
  },
  transition: {
    replaces_lab_id: 'PHI_QUASI',
    rollback_form_id: 'PHI_QUASI',
    failure_modes: ['sigma_outside_parseval_domain_flagged_not_silently_dropped', 'webgl2_failure_falls_back_to_cpu_2d_caustic']
  },
  renderer_plan: {
    implementation_strategy: 'Standalone Canvas 2D exact algebraic Penrose P3 + 6D Cupola renderer with cached glow sprites, decoupled Foundry caustics, and quaternion camera separation.',
    validation_plan: 'Offline Node capability + edition suites (qualify_tau_gate.mjs, verify_capabilities.mjs, verify_edition.mjs) plus live HTTP/file Playwright browser witness.'
  }
});
