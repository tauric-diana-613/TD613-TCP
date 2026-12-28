// TD613 · Dome-World Ash & Pedagogue ZETA-BO Automatic Assay Violation Guard (RPB-B-20)
// Composes `app/engine/td613-zeta-bo-universal-theorem.js` with
// `app/engine/pedagogue-research-assay-witness.js` so multi-probe Dome-World / Ash / Pedagogue
// assay designs automatically flag H1 fiber collapse, H2 monotonicity violation,
// H3 non-submodular coupling (NS-01..NS-07), and H4 shared-upstream aliasing (m_eff < m).
//
// Pure browser/Node ESM (zero node:* imports; offline-standalone compatible).

import {
  ZETA_BO_UNIVERSAL_HYPOTHESES,
  ZETA_BO_UNIVERSAL_STATUS,
  verifyNecessaryAndSufficientUniversalZetaFadtTheorem,
  verifyUniversalBoundedObserverCollisionTheorem,
} from './td613-zeta-bo-universal-theorem.js';
import {
  compilePedagogueResearchAssayWitness,
} from './pedagogue-research-assay-witness.js';
import {
  evaluateNc3ProvenanceQuotientTriple,
  evaluateLiveNc4TwoLayerLightningSettlement,
  evaluateLiveNc5Eip7702DelegationLift,
  evaluateLiveNc6CondensationMobius,
} from './recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';
import { auditHypergraphQ3MhsV3 } from './td613-janus613-v3-coupled-engine.js';

export const PEDAGOGUE_ZETA_BO_GUARD_SCHEMA = 'td613.pedagogue.zeta-bo-assay-guard/v0.1';

function deepFreeze(obj) {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.values(obj).forEach(deepFreeze);
    Object.freeze(obj);
  }
  return obj;
}

function allSubsets(items) {
  const out = [[]];
  for (const item of items) {
    const len = out.length;
    for (let i = 0; i < len; i += 1) out.push([...out[i], item]);
  }
  return out;
}

function evaluateSeparationUtility(probesSubset, hypotheses, observations, utilityFn) {
  const sorted = [...new Set(probesSubset)].sort();
  if (typeof utilityFn === 'function') return Number(utilityFn(sorted));
  let sep = 0;
  for (let i = 0; i < hypotheses.length; i += 1) {
    for (let j = i + 1; j < hypotheses.length; j += 1) {
      const h1 = hypotheses[i];
      const h2 = hypotheses[j];
      if (sorted.some((p) => observations?.[p]?.[h1] !== observations?.[p]?.[h2])) sep += 1;
    }
  }
  return sep;
}

function checkH2H3OverPowerSet({ probes, hypotheses, observations, utilityFn }) {
  const powersetTruncated = probes.length > 10;
  const uncheckedProbes = powersetTruncated ? probes.slice(10) : [];
  const capped = probes.slice(0, 10);
  const subsets = allSubsets(capped);
  const valCache = new Map();
  let nonFiniteUtilityDetected = false;
  const valOf = (arr) => {
    const k = [...new Set(arr)].sort().join('\u0001');
    if (!valCache.has(k)) {
      const v = evaluateSeparationUtility(arr, hypotheses, observations, utilityFn);
      if (!Number.isFinite(v)) nonFiniteUtilityDetected = true;
      valCache.set(k, v);
    }
    return valCache.get(k);
  };

  let h2Monotone = true;
  let h2Witness = null;
  let h3Submodular = true;
  let h3Witness = null;

  for (const A of subsets) {
    const setA = new Set(A);
    const fA = valOf(A);
    for (const e of capped) {
      if (setA.has(e)) continue;
      const gainA = valOf([...A, e]) - fA;
      if (!Number.isFinite(gainA)) {
        nonFiniteUtilityDetected = true;
        continue;
      }
      if (gainA < -1e-12 && h2Monotone) {
        h2Monotone = false;
        h2Witness = { A, probe: e, marginal_gain: gainA };
      }
      for (const B of subsets) {
        if (B.length <= A.length) continue;
        const setB = new Set(B);
        if (setB.has(e)) continue;
        if (!A.every((x) => setB.has(x))) continue;
        const gainB = valOf([...B, e]) - valOf(B);
        if (!Number.isFinite(gainB)) {
          nonFiniteUtilityDetected = true;
          continue;
        }
        if (gainB > gainA + 1e-12 && h3Submodular) {
          h3Submodular = false;
          h3Witness = { A, B, probe: e, gain_A: gainA, gain_B: gainB };
        }
      }
    }
  }

  // ZU-2a: When probes.length > 10, run pairwise-synergy spot check covering all unchecked tail probes
  if (powersetTruncated) {
    const fEmpty = valOf([]);
    for (let i = 0; i < probes.length; i += 1) {
      for (let j = i + 1; j < probes.length; j += 1) {
        if (i < 10 && j < 10) continue;
        const a = probes[i];
        const b = probes[j];
        const fA = valOf([a]);
        const fB = valOf([b]);
        const fAB = valOf([a, b]);
        const gainEmpty = fB - fEmpty;
        const gainWithA = fAB - fA;
        if (!Number.isFinite(gainEmpty) || !Number.isFinite(gainWithA)) {
          nonFiniteUtilityDetected = true;
          continue;
        }
        if (gainEmpty < -1e-12 && h2Monotone) {
          h2Monotone = false;
          h2Witness = { A: [], probe: b, marginal_gain: gainEmpty };
        }
        if (gainWithA > gainEmpty + 1e-12 && h3Submodular) {
          h3Submodular = false;
          h3Witness = { A: [], B: [a], probe: b, gain_A: gainEmpty, gain_B: gainWithA, tail_spot_check: true };
        }
      }
    }
  }

  if (nonFiniteUtilityDetected) {
    h2Monotone = false;
    h3Submodular = false;
  }

  return {
    probes_checked: capped.length,
    powerset_truncated: powersetTruncated,
    unchecked_probes: uncheckedProbes,
    non_finite_utility_detected: nonFiniteUtilityDetected,
    h2_monotone: h2Monotone,
    h2_violation_witness: h2Witness,
    h3_submodular: h3Submodular,
    h3_violation_witness: h3Witness,
  };
}

/**
 * Evaluates a Pedagogue / Dome-World Ash multi-probe assay specification against
 * Universal ZETA-BO hypotheses H1-H4 and the 7 canonical non-submodular failure classes.
 */
export function auditPedagogueAssayAgainstZetaBo(spec = {}) {
  const assayId = String(spec.assay_id || 'ASSAY_UNSPECIFIED').trim();
  const mechanismId = String(spec.mechanism_id || 'MULTI_PROBE_DISCRIMINATION').trim().toUpperCase();
  const contextFamily = String(spec.context_family || 'DOME_WORLD_ASH').trim().toUpperCase();
  const hypotheses = Array.isArray(spec.hypotheses) ? spec.hypotheses.map(String) : [];
  const probes = Array.isArray(spec.probes) ? spec.probes.map(String) : [];
  const observations = spec.observations && typeof spec.observations === 'object' ? spec.observations : {};
  const utilityFn = typeof spec.utilityFn === 'function' ? spec.utilityFn : null;
  const upstreamRoots = spec.upstream_roots && typeof spec.upstream_roots === 'object' ? spec.upstream_roots : null;

  if (probes.length === 0 || (!utilityFn && hypotheses.length < 2)) {
    return deepFreeze({
      schema: PEDAGOGUE_ZETA_BO_GUARD_SCHEMA,
      assay_id: assayId,
      disposition: 'HELD_MALFORMED_ASSAY_SPECIFICATION',
      admissible: false,
      violations: ['MISSING_PROBES_OR_HYPOTHESIS_UNIVERSE'],
      human_closure_required: true,
    });
  }

  const boundaryCheck = checkH2H3OverPowerSet({
    probes,
    hypotheses,
    observations,
    utilityFn,
  });

  // H1: Finite-quotient admissibility preservation (full bank separates all hypotheses)
  let h1Pass = true;
  let fiberAudit = null;
  if (!utilityFn && hypotheses.length >= 2) {
    const signatureMap = hypotheses.map((h) => probes.map((p) => String(observations?.[p]?.[h] ?? '')).join('|'));
    const uniqueImages = new Set(signatureMap).size;
    fiberAudit = verifyUniversalBoundedObserverCollisionTheorem({
      hypothesis_count: hypotheses.length,
      image_cardinality: Math.max(1, uniqueImages),
      fiber_map: signatureMap,
    });
    h1Pass = uniqueImages === hypotheses.length;
  } else if (spec.target_max !== undefined && utilityFn) {
    const fullVal = Number(utilityFn([...probes].sort()));
    h1Pass = fullVal >= Number(spec.target_max);
  }

  // H4: Provenance-stratified upstream independence (m_eff === m) + ZU-2c multi-root hypergraph Q3 MHS
  let h4Pass = true;
  let effectiveIndependentProbes = probes.length;
  const aliasedGroups = [];
  let hypergraphQ3Audit = null;
  if (upstreamRoots) {
    const byRoot = new Map();
    const normalizedDepsByProbe = new Map();
    let hasMultiRootDeps = false;
    for (const p of probes) {
      const rawSpec = upstreamRoots[p];
      if (Array.isArray(rawSpec)) {
        hasMultiRootDeps = true;
        const cleaned = rawSpec
          .filter((r) => typeof r === 'string' || typeof r === 'number')
          .map((r) => String(r).trim().toLowerCase())
          .filter((r) => r.length > 0);
        normalizedDepsByProbe.set(p, cleaned);
        for (const root of cleaned) {
          if (!byRoot.has(root)) byRoot.set(root, []);
          byRoot.get(root).push(p);
        }
      } else {
        const root = String(rawSpec ?? `isolated:${p}`).trim();
        normalizedDepsByProbe.set(p, root ? [root.toLowerCase()] : []);
        if (!byRoot.has(root)) byRoot.set(root, []);
        byRoot.get(root).push(p);
      }
    }
    for (const [root, members] of byRoot.entries()) {
      if (members.length > 1) {
        aliasedGroups.push({ upstream_root: root, aliased_probes: members });
      }
    }
    if (hasMultiRootDeps) {
      hypergraphQ3Audit = auditHypergraphQ3MhsV3(
        probes.map((p) => ({ id: p, deps: normalizedDepsByProbe.get(p) || [] })),
      );
      effectiveIndependentProbes = hypergraphQ3Audit.min_hitting_set_size;
      h4Pass = aliasedGroups.length === 0 && hypergraphQ3Audit.admitted === true;
    } else {
      effectiveIndependentProbes = byRoot.size;
      h4Pass = aliasedGroups.length === 0;
    }
  }

  const h2Pass = Boolean(boundaryCheck.h2_monotone);
  const h3Pass = Boolean(boundaryCheck.h3_submodular);

  const nc3H4Audit = evaluateNc3ProvenanceQuotientTriple(
    probes.length,
    Math.max(0, probes.length - effectiveIndependentProbes),
    Number(spec.max_byzantine_faults_t ?? 1),
  );
  const nc4TwoLayerAudit = spec.nc4_context ? evaluateLiveNc4TwoLayerLightningSettlement(spec.nc4_context) : null;
  const nc5OrderAGuard = spec.nc5_evm_rows || spec.nc5_from_address
    ? evaluateLiveNc5Eip7702DelegationLift({
        evmRows: spec.nc5_evm_rows || [],
        contractAudits: spec.nc5_contract_audits || [],
        fromAddress: spec.nc5_from_address || null,
        fromCodeHex: spec.nc5_from_code_hex !== undefined ? spec.nc5_from_code_hex : null,
      })
    : null;
  const normalizedNc6Graph = spec.nc6_graph && typeof spec.nc6_graph === 'object'
    ? {
        ...spec.nc6_graph,
        customNodes: Array.isArray(spec.nc6_graph.customNodes)
          ? spec.nc6_graph.customNodes
          : (Array.isArray(spec.nc6_graph.nodes) ? spec.nc6_graph.nodes : []),
        customEdges: Array.isArray(spec.nc6_graph.customEdges)
          ? spec.nc6_graph.customEdges
          : (Array.isArray(spec.nc6_graph.edges) ? spec.nc6_graph.edges : []),
      }
    : null;
  const nc6CondensationAudit = normalizedNc6Graph ? evaluateLiveNc6CondensationMobius(normalizedNc6Graph) : null;

  const violations = [];
  if (!h1Pass) violations.push('H1_FIBER_COLLAPSE_IRREDUCIBLE_GAP');
  if (boundaryCheck.non_finite_utility_detected) violations.push('H2_H3_NON_FINITE_UTILITY_VALUE');
  if (!h2Pass) violations.push('H2_NON_MONOTONE_SEPARATION_DEGRADATION');
  if (!h3Pass) violations.push('H3_NON_SUBMODULAR_COUPLING_NS_CLASS');
  if (boundaryCheck.powerset_truncated) violations.push('H3_EXACT_POWERSET_TRUNCATED_OVER_10_PROBES');
  if (!h4Pass) violations.push('H4_SHARED_UPSTREAM_ALIASING_M_EFF_LT_M');
  if (hypergraphQ3Audit && !hypergraphQ3Audit.admitted) violations.push('H4_HYPERGRAPH_MHS_COVER_DETECTED');
  if ((spec.max_byzantine_faults_t !== undefined || spec.enforce_byzantine_quorum === true) && !nc3H4Audit.provenance_quotient_safe) {
    violations.push('NC3_BYZANTINE_PROVENANCE_QUORUM_INSUFFICIENT');
  }
  if (nc5OrderAGuard && nc5OrderAGuard.status === 'BALANCE_ONLY_FIBER_COLLAPSE_ORDER_A_CODE_MISSING') {
    violations.push('NC5_EIP7702_ORDER_A_CODE_PROBE_OMITTED');
  }
  if (nc4TwoLayerAudit && nc4TwoLayerAudit.l1_observer_blind_to_offchain_htlc && spec.require_two_layer_settlement_lift === true) {
    violations.push('NC4_L1_UTXO_BLIND_TO_OFFCHAIN_HTLC_SETTLEMENT');
  }
  if (
    nc6CondensationAudit
    && nc6CondensationAudit.cyclic_scc_count > 0
    && (spec.admit_condensed_scc !== true || spec.require_acyclic_nc6_condensation === true)
  ) {
    violations.push('NC6_CYCLIC_SCC_OBSTRUCTION_DETECTED');
  }

  const admissible = violations.length === 0;
  const disposition = admissible
    ? 'ADMISSIBLE_BOUNDED_H1_H4'
    : 'HELD_ZETA_BO_HYPOTHESIS_VIOLATION';

  const canonicalTheoremRef = verifyNecessaryAndSufficientUniversalZetaFadtTheorem();

  const witness = compilePedagogueResearchAssayWitness({
    witness_id: `ZETA-BO-GUARD-${assayId}`,
    mechanism_id: mechanismId,
    context_family: contextFamily,
    assay_reference: `zeta-bo-guard:${assayId}`,
    assay_schema: PEDAGOGUE_ZETA_BO_GUARD_SCHEMA,
    assay_source_status: 'BOUNDED_INTERNAL_FORMAL_GUARD',
    outcome: admissible ? 'SUPPORTED_BOUNDED' : 'COUNTEREXAMPLED_BOUNDED',
    declared_controls: [
      `H1=${h1Pass ? 'PASS' : 'VIOLATED'}`,
      `H2=${h2Pass ? 'PASS' : 'VIOLATED'}`,
      `H3=${h3Pass ? 'PASS' : 'VIOLATED'}`,
      `H4=${h4Pass ? 'PASS' : 'VIOLATED'} (m_eff=${effectiveIndependentProbes}/${probes.length})`,
    ],
    observations: [
      `disposition=${disposition}`,
      `violations=${violations.join(',') || 'NONE'}`,
      `universal_zeta_status=${ZETA_BO_UNIVERSAL_STATUS}`,
      `canonical_ns_counterexamples_verified=${canonicalTheoremRef.all_seven_counterexamples_verified}`,
    ],
    falsifier_outcome: admissible
      ? 'No H1-H4 falsifier witness detected across the declared finite probe bank.'
      : `Falsifier witness triggered: ${violations.join('; ')}`,
    alternative_explanations_remaining: [
      'Finite-probe-bank H1-H4 check does not assert universal unmodeled-regime submodularity.',
    ],
    claim_ceiling: 'Bounded Pedagogue/Ash assay guard under explicit H1-H4 hypotheses; human closure reserved.',
  });

  return deepFreeze({
    schema: PEDAGOGUE_ZETA_BO_GUARD_SCHEMA,
    assay_id: assayId,
    disposition,
    admissible,
    hypotheses_checked: Object.keys(ZETA_BO_UNIVERSAL_HYPOTHESES),
    hypothesis_status: {
      H1: h1Pass,
      H2: h2Pass,
      H3: h3Pass,
      H4: h4Pass,
    },
    effective_independent_probes: effectiveIndependentProbes,
    declared_probe_count: probes.length,
    aliased_upstream_groups: aliasedGroups,
    hypergraph_q3_audit: hypergraphQ3Audit,
    powerset_truncated: boundaryCheck.powerset_truncated,
    non_finite_utility_detected: boundaryCheck.non_finite_utility_detected,
    nc3_h4_provenance_audit: nc3H4Audit,
    nc4_two_layer_audit: nc4TwoLayerAudit,
    nc5_eip7702_order_a_guard: nc5OrderAGuard,
    nc6_whirlpool_condensation_audit: nc6CondensationAudit,
    violations,
    boundary_audit: boundaryCheck,
    fiber_audit: fiberAudit,
    pedagogue_assay_witness: witness,
    promotion_authority: false,
    automatic_experiment_execution: false,
    human_closure_required: true,
  });
}
