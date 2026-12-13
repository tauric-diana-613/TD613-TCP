/**
 * TD613 Wild Field — Reconstruction Laboratory (V2)
 * Module 5: Computational Philology Beyond Stylometrics (Section VII)
 *
 * Separates stylistic resemblance from textual descent, provenance, and authorial
 * agency via:
 *  - Controlled authorized synthetic corpus spanning all 9 transmission types
 *  - Three explicit decoupling controls (stylistic match != common author;
 *    common author survives stylistic shift; semantic preservation with lexical
 *    and structural divergence)
 *  - Directed Acyclic Graph (DAG) philological genealogy reconstructor combining
 *    propositional content overlap, Lachmannian conjunctive shared innovations/omissions,
 *    and explicit unresolved-branch preservation (refusing to force a unique ur-text
 *    when multiple ancestral topologies satisfy admitted evidence!)
 *  - Executable anti-equivalence enforcement guards.
 */

import { compareTexts } from '../stylometry.js';
import {
  RECONSTRUCTION_LAB_SCHEMA_PREFIX,
  RECOVERY_MODES,
  deepFreeze,
} from './types-and-custody.js';
import { extractPhilologicalFeatureVector } from './hush-perturbation-bench.js';

const round6 = (v) => Number((Number.isFinite(v) ? v : 0).toFixed(6));

/**
 * Executable Anti-Equivalence Validator (Section VII).
 * Explicitly rejects any reconstruction payload attempting to collapse prohibited
 * distinctions.
 */
export function enforcePhilologicalAntiEquivalences(claimPacket) {
  const violations = [];
  if (!claimPacket || typeof claimPacket !== 'object') {
    throw new Error('PHILOLOGICAL_CLAIM_PACKET_REQUIRED');
  }
  const basis = String(claimPacket.evidence_basis || '');
  const claimType = String(claimPacket.claim_type || '');

  if (basis === 'STYLOMETRIC_SIMILARITY_ONLY' && ['PROVENANCE', 'TEXTUAL_DESCENT', 'EXCLUSIVE_AUTHORSHIP'].includes(claimType)) {
    violations.push('VIOLATION: STYLOMETRIC_SIMILARITY != PROVENANCE');
  }
  if (basis === 'PROFILE_PROVENANCE_ONLY' && ['TEXTUAL_PROVENANCE', 'EXCLUSIVE_AUTHORSHIP'].includes(claimType)) {
    violations.push('VIOLATION: PROFILE_PROVENANCE != TEXTUAL_PROVENANCE');
  }
  if (basis === 'TEXTUAL_PROVENANCE_ONLY' && claimType === 'EXCLUSIVE_AUTHORSHIP') {
    violations.push('VIOLATION: TEXTUAL_PROVENANCE != EXCLUSIVE_AUTHORIAL_AGENCY');
  }
  if (claimPacket.recognition_treated_as_restoration === true) {
    violations.push('VIOLATION: RECOGNITION != RESTORATION');
  }
  if (claimPacket.plausible_candidate_labeled_witnessed_original === true) {
    violations.push('VIOLATION: PLAUSIBLE_RECONSTRUCTION != WITNESSED_ORIGINAL');
  }

  return deepFreeze({
    admissible: violations.length === 0,
    violation_count: violations.length,
    violations,
  });
}

/**
 * Controlled, self-authored synthetic philological corpus with known ground-truth
 * transmission DAG and all 9 Section VII object types + 3 decoupling controls.
 */
export function buildSyntheticPhilologicalCorpus() {
  const witnesses = [
    // Lineage 1: Revision, omission, structural reorganization, paraphrase, translation, editorial & model-assisted revisions
    {
      id: 'W0_UR',
      object_type: 'multiple_manifestation_root',
      author_id: 'AUTH_MERCER',
      parent_ids: [],
      language: 'en',
      propositions: ['P_SLUICE_JAMMED', 'P_DATE_0412', 'P_WATER_DROP_14PCT', 'P_THREE_WITNESSES', 'P_PIER_SEVEN_TREMOR'],
      rare_innovations: ['ERR_SLUICE_SPELLING_SLUISE'], // Lachmannian conjunctive marker
      text: 'On 2026-04-12 the northern sluise jammed during morning tide; basin water dropped 14% while three witnesses recorded a sustained tremor near Pier 7.',
    },
    {
      id: 'W1_REV',
      object_type: 'revision_lineage',
      author_id: 'AUTH_MERCER',
      parent_ids: ['W0_UR'],
      language: 'en',
      propositions: ['P_SLUICE_JAMMED', 'P_DATE_0412', 'P_WATER_DROP_14PCT', 'P_THREE_WITNESSES', 'P_PIER_SEVEN_TREMOR', 'P_HOLD_SEAL'],
      rare_innovations: ['ERR_SLUICE_SPELLING_SLUISE', 'INNOV_HOLD_ANNEX'],
      text: 'On 2026-04-12 the northern sluise jammed during morning tide; basin water dropped 14%, three witnesses logged a tremor near Pier 7, and we held the annex seal.',
    },
    {
      id: 'W2_OMIT',
      object_type: 'known_textual_omission',
      author_id: 'EDITOR_KLINE',
      parent_ids: ['W1_REV'],
      language: 'en',
      propositions: ['P_SLUICE_JAMMED', 'P_DATE_0412', 'P_WATER_DROP_14PCT', 'P_HOLD_SEAL'],
      rare_innovations: ['ERR_SLUICE_SPELLING_SLUISE', 'INNOV_HOLD_ANNEX', 'OMIT_PIER_SEVEN'],
      text: 'On 2026-04-12 the northern sluise jammed at morning tide; basin water fell 14% and the annex seal remained held.',
    },
    {
      id: 'W3_REORG',
      object_type: 'structural_reorganization',
      author_id: 'EDITOR_KLINE',
      parent_ids: ['W1_REV'],
      language: 'en',
      propositions: ['P_HOLD_SEAL', 'P_THREE_WITNESSES', 'P_PIER_SEVEN_TREMOR', 'P_WATER_DROP_14PCT', 'P_SLUICE_JAMMED', 'P_DATE_0412'],
      rare_innovations: ['ERR_SLUICE_SPELLING_SLUISE', 'INNOV_HOLD_ANNEX'],
      text: 'Hold the annex seal first. Near Pier 7, three witnesses felt a tremor after water fell 14% because the northern sluise jammed on 2026-04-12.',
    },
    {
      id: 'W4_TRANSLATION_ES',
      object_type: 'authorized_translation',
      author_id: 'TRANSLATOR_SOLIS',
      parent_ids: ['W0_UR'],
      language: 'es',
      propositions: ['P_SLUICE_JAMMED', 'P_DATE_0412', 'P_WATER_DROP_14PCT', 'P_THREE_WITNESSES', 'P_PIER_SEVEN_TREMOR'],
      rare_innovations: [], // translation corrects spelling error, so lexical descent cannot rely on surface orthography
      text: 'El 2026-04-12 la compuerta norte se atascó con la marea matutina; el nivel del agua bajó un 14% mientras tres testigos registraron un temblor continuo junto al Muelle 7.',
    },
    {
      id: 'W5_PARAPHRASE',
      object_type: 'paraphrase',
      author_id: 'AUTH_MERCER',
      parent_ids: ['W0_UR'],
      language: 'en',
      propositions: ['P_SLUICE_JAMMED', 'P_DATE_0412', 'P_WATER_DROP_14PCT', 'P_THREE_WITNESSES', 'P_PIER_SEVEN_TREMOR'],
      rare_innovations: [],
      text: 'Because the north gate locked shut on 2026-04-12, reservoir volume declined by fourteen percent; a trio of dock observers confirmed timber shaking by Berth Seven.',
    },
    {
      id: 'W6_EDITORIAL',
      object_type: 'controlled_editorial_intervention',
      author_id: 'EDITOR_KLINE',
      parent_ids: ['W1_REV'],
      language: 'en',
      propositions: ['P_SLUICE_JAMMED', 'P_DATE_0412', 'P_WATER_DROP_14PCT', 'P_THREE_WITNESSES', 'P_PIER_SEVEN_TREMOR', 'P_HOLD_SEAL'],
      rare_innovations: ['INNOV_HOLD_ANNEX'], // editor fixed "sluise" -> "sluice"
      text: 'Summary (2026-04-12): Northern sluice malfunction reduced basin level 14%; three personnel noted Pier 7 vibration; annex sealing deferred pending review.',
    },
    {
      id: 'W7_MODEL_ASSISTED',
      object_type: 'model_assisted_revision',
      author_id: 'AUTH_MERCER+MODEL_SIM',
      parent_ids: ['W1_REV'],
      language: 'en',
      propositions: ['P_SLUICE_JAMMED', 'P_DATE_0412', 'P_WATER_DROP_14PCT', 'P_THREE_WITNESSES', 'P_PIER_SEVEN_TREMOR', 'P_HOLD_SEAL'],
      rare_innovations: ['INNOV_HOLD_ANNEX'],
      text: 'In summary, it is important to note that on 2026-04-12 a northern sluice obstruction led to a 14% basin decline and Pier 7 vibrations observed by three witnesses; furthermore, annex sealing was appropriately deferred.',
    },
    // Independent witness expressing the SAME proposition without common textual descent!
    {
      id: 'W8_INDEPENDENT_SAME_PROP',
      object_type: 'independent_same_proposition',
      author_id: 'AUTH_OROZCO',
      parent_ids: [],
      language: 'en',
      propositions: ['P_SLUICE_JAMMED', 'P_DATE_0412', 'P_WATER_DROP_14PCT', 'P_THREE_WITNESSES', 'P_PIER_SEVEN_TREMOR'],
      rare_innovations: ['INDEP_GAUGE_MARKER_G9'],
      text: 'Harbor telemetry sheet G9, 2026-04-12: north lock gate stuck at dawn; depth gauge fell 14%; three quay guards felt Pier 7 shudder.',
    },
  ];

  // Three explicit decoupling experiments (Section VII)
  const decouplingControls = {
    // 1. Stylistic similarity WITHOUT common authorship
    style_similar_different_author: {
      id: 'DC-01-STYLE-MATCH-DIFF-AUTHOR',
      author_a: 'AUTH_MERCER',
      author_b: 'AUTH_OROZCO',
      common_authorship: false,
      text_a: '2026-04-12 — Docket 44B verified; pump pressure dropped 14%; three witnesses logged Pier 7 vibration; hold annex seal pending noon shift inspection.',
      text_b: '2026-04-19 — Docket 51C verified; intake flow dropped 12%; two witnesses logged Bay 3 vibration; hold turbine seal pending noon shift inspection.',
    },
    // 2. Common authorship surviving substantial stylistic variation
    common_author_divergent_style: {
      id: 'DC-02-COMMON-AUTHOR-STYLE-DIVERGENCE',
      author_a: 'AUTH_MERCER',
      author_b: 'AUTH_MERCER',
      common_authorship: true,
      shared_rare_anchor: 'ERR_SLUICE_SPELLING_SLUISE',
      text_a: '04/12. North sluise stuck. -14% water. Pier 7 shook. Hold seal.',
      text_b: 'Whenever I reconsider that unsettled April morning, I am struck by how the jammed northern sluise — despite every cheerful assurance from the operations desk — quietly drew down the basin by fourteen percent while three of us stood beside Pier 7 listening to the pilings complain.',
    },
    // 3. Semantic preservation with lexical and structural divergence
    semantic_preserved_lexical_divergent: {
      id: 'DC-03-SEMANTIC-PRESERVED-LEXICAL-DIVERGENT',
      common_proposition: 'P_SLUICE_JAMMED + P_WATER_DROP_14PCT + P_PIER_SEVEN_TREMOR',
      text_a: 'On 2026-04-12 the northern sluice jammed during morning tide; basin water dropped 14% while three witnesses recorded a tremor near Pier 7.',
      text_b: 'Timber shaking beside Berth Seven was noticed by a trio of observers after reservoir volume declined fourteen percent because the north gate locked shut on April twelfth, 2026.',
    },
  };

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.philological-corpus/v1`,
    lawful_jurisdiction: 'SELF_AUTHORED_FIXTURE',
    witnesses,
    decoupling_controls: decouplingControls,
  });
}

function jaccardSet(a, b) {
  const sa = new Set(a || []);
  const sb = new Set(b || []);
  if (sa.size === 0 && sb.size === 0) return 0;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter += 1;
  return inter / (sa.size + sb.size - inter);
}

/**
 * Reconstruct a candidate Philological Genealogy DAG from a set of witnesses
 * WITHOUT accessing ground-truth `parent_ids` or `author_id`!
 *
 * Uses Lachmannian conjunctive shared-innovation inclusion + proposition subset
 * inclusion + explicit preservation of unresolved branching when multiple ancestral
 * orders satisfy the admitted evidence.
 */
export function reconstructPhilologicalDag(blindedWitnesses) {
  // Verify input does not cheat by requiring ground-truth parent_ids
  const nodes = blindedWitnesses.map((w) => ({
    id: w.id,
    language: w.language || 'en',
    propositions: [...(w.propositions || [])],
    rare_innovations: [...(w.rare_innovations || [])],
    text: w.text,
  }));

  const candidateEdges = [];
  const unresolvedBranchGroups = [];

  for (const child of nodes) {
    const childInnov = new Set(child.rare_innovations);
    const plausibleParents = [];
    for (const cand of nodes) {
      if (cand.id === child.id) continue;
      const candInnov = new Set(cand.rare_innovations);
      const propJaccard = jaccardSet(child.propositions, cand.propositions);
      if (propJaccard < 0.5) continue;

      // Shared conjunctive innovations between cand and child
      const sharedInnov = [...candInnov].filter((x) => childInnov.has(x));
      // Strict innovation inclusion: cand's innovations are a strict subset of child's (cand -> child)
      const candSubsetOfChild = candInnov.size > 0
        && [...candInnov].every((x) => childInnov.has(x))
        && childInnov.size > candInnov.size;
      // Equal innovation set (symmetrical! Cannot force directed parent without external temporal witness!)
      const equalInnov = candInnov.size > 0
        && candInnov.size === childInnov.size
        && sharedInnov.length === candInnov.size;

      const styleComp = child.language === cand.language
        ? compareTexts(cand.text, child.text).similarity
        : null;

      if (candSubsetOfChild) {
        plausibleParents.push({
          parent_id: cand.id,
          child_id: child.id,
          evidence_basis: 'CONJUNCTIVE_INNOVATION_STRICT_SUBSET',
          shared_innovations: sharedInnov,
          proposition_jaccard: round6(propJaccard),
          stylometric_similarity_advisory_only: styleComp === null ? null : round6(styleComp),
          direction_status: 'DIRECTED_CANDIDATE',
        });
      } else if (equalInnov) {
        plausibleParents.push({
          parent_id: cand.id,
          child_id: child.id,
          evidence_basis: 'CONJUNCTIVE_INNOVATION_EQUAL_SET',
          shared_innovations: sharedInnov,
          proposition_jaccard: round6(propJaccard),
          stylometric_similarity_advisory_only: styleComp === null ? null : round6(styleComp),
          direction_status: 'UNRESOLVED_DIRECTION_AMBIGUOUS',
        });
      }
    }

    // Minimal transitive reduction on strict subset parents: prefer maximal innovation subsets
    const strictParents = plausibleParents.filter((e) => e.direction_status === 'DIRECTED_CANDIDATE');
    const ambiguousPeers = plausibleParents.filter((e) => e.direction_status === 'UNRESOLVED_DIRECTION_AMBIGUOUS');

    if (strictParents.length > 0) {
      const maxShared = Math.max(...strictParents.map((p) => p.shared_innovations.length));
      const directParents = strictParents.filter((p) => p.shared_innovations.length === maxShared);
      candidateEdges.push(...directParents);
      if (directParents.length > 1) {
        unresolvedBranchGroups.push({
          child_id: child.id,
          reason: 'MULTIPLE_EQUAL_DEPTH_PARENTS',
          candidate_parent_ids: directParents.map((p) => p.parent_id),
        });
      }
    }

    if (ambiguousPeers.length > 0) {
      const groupMembers = [child.id, ...ambiguousPeers.map((p) => p.parent_id)].sort();
      const key = groupMembers.join('|');
      if (!unresolvedBranchGroups.some((g) => g.group_key === key)) {
        unresolvedBranchGroups.push({
          group_key: key,
          reason: 'IDENTICAL_INNOVATION_SET_CANNOT_FORCE_UNIQUE_DIRECTION',
          members: groupMembers,
          shared_innovations: ambiguousPeers[0].shared_innovations,
        });
      }
    }

    // Witnesses with high proposition overlap but ZERO shared conjunctive innovations remain explicitly unlinked (protects W8 independent witness!)
    if (strictParents.length === 0 && ambiguousPeers.length === 0) {
      const propMatches = nodes
        .filter((other) => other.id !== child.id && jaccardSet(other.propositions, child.propositions) >= 0.7)
        .map((other) => other.id);
      if (propMatches.length > 0 && childInnov.size === 0) {
        unresolvedBranchGroups.push({
          child_id: child.id,
          reason: 'PROPOSITION_OVERLAP_WITHOUT_CONJUNCTIVE_INNOVATION',
          possible_relatives_or_independent: propMatches,
          note: 'Could be translation/paraphrase/corrected copy OR independent witness; unique ancestor NOT forced.',
        });
      }
    }
  }

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.philological-dag-reconstruction/v1`,
    recovery_mode: unresolvedBranchGroups.length > 0 ? RECOVERY_MODES.SET_VALUED_RECOVERY : RECOVERY_MODES.STRUCTURAL_RECOVERY,
    witness_count: nodes.length,
    directed_candidate_edges: candidateEdges,
    unresolved_branch_groups: unresolvedBranchGroups,
    unique_ur_text_forced: false,
    anti_equivalence_guard: 'STYLOMETRIC_SIMILARITY != PROVENANCE; PLAUSIBLE_ANCESTOR != WITNESSED_ORIGINAL',
  });
}

/**
 * Evaluate the 3 decoupling experiments + blind DAG reconstruction against
 * known ground truth.
 */
export function runPhilologicalDecouplingSuite() {
  const corpus = buildSyntheticPhilologicalCorpus();
  const dc = corpus.decoupling_controls;

  const dc1StyleSim = round6(compareTexts(dc.style_similar_different_author.text_a, dc.style_similar_different_author.text_b).similarity);
  const dc2StyleSim = round6(compareTexts(dc.common_author_divergent_style.text_a, dc.common_author_divergent_style.text_b).similarity);
  const dc3StyleSim = round6(compareTexts(dc.semantic_preserved_lexical_divergent.text_a, dc.semantic_preserved_lexical_divergent.text_b).similarity);

  const phi1a = extractPhilologicalFeatureVector(dc.style_similar_different_author.text_a).vector;
  const phi1b = extractPhilologicalFeatureVector(dc.style_similar_different_author.text_b).vector;
  const phi2a = extractPhilologicalFeatureVector(dc.common_author_divergent_style.text_a).vector;
  const phi2b = extractPhilologicalFeatureVector(dc.common_author_divergent_style.text_b).vector;
  const l2 = (u, v) => round6(Math.sqrt(u.reduce((s, x, i) => s + (x - v[i]) ** 2, 0)));

  const dc1L2 = l2(phi1a, phi1b);
  const dc2L2 = l2(phi2a, phi2b);

  // Run blind DAG reconstruction (strip ground-truth parent_ids and author_id!)
  const blinded = corpus.witnesses.map(({ id, language, propositions, rare_innovations, text }) => ({
    id, language, propositions, rare_innovations, text,
  }));
  const dagResult = reconstructPhilologicalDag(blinded);

  // Score against ground-truth DAG edges:
  // W0_UR -> W1_REV, W1_REV -> W2_OMIT, and W8_INDEPENDENT_SAME_PROP must have ZERO false parent edges!
  const hasW0toW1 = dagResult.directed_candidate_edges.some((e) => e.parent_id === 'W0_UR' && e.child_id === 'W1_REV');
  const hasW1toW2 = dagResult.directed_candidate_edges.some((e) => e.parent_id === 'W1_REV' && e.child_id === 'W2_OMIT');
  const w8FalseParent = dagResult.directed_candidate_edges.some((e) => e.child_id === 'W8_INDEPENDENT_SAME_PROP' || e.parent_id === 'W8_INDEPENDENT_SAME_PROP');
  const preservesAmbiguityOnW1W3 = dagResult.unresolved_branch_groups.some((g) => Array.isArray(g.members) && g.members.includes('W1_REV') && g.members.includes('W3_REORG'));

  // Anti-equivalence negative controls (must block!)
  const ae1 = enforcePhilologicalAntiEquivalences({ evidence_basis: 'STYLOMETRIC_SIMILARITY_ONLY', claim_type: 'PROVENANCE' });
  const ae2 = enforcePhilologicalAntiEquivalences({ evidence_basis: 'PROFILE_PROVENANCE_ONLY', claim_type: 'TEXTUAL_PROVENANCE' });
  const ae3 = enforcePhilologicalAntiEquivalences({ evidence_basis: 'TEXTUAL_PROVENANCE_ONLY', claim_type: 'EXCLUSIVE_AUTHORSHIP' });
  const ae4 = enforcePhilologicalAntiEquivalences({ recognition_treated_as_restoration: true });
  const ae5 = enforcePhilologicalAntiEquivalences({ plausible_candidate_labeled_witnessed_original: true });

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.philological-decoupling-suite/v1`,
    decoupling_measurements: {
      dc1_diff_author_matched_style: {
        stylometric_similarity: dc1StyleSim,
        feature_l2: dc1L2,
        common_authorship: false,
        proves_style_match_without_common_author: dc1StyleSim > dc2StyleSim && dc1L2 < dc2L2,
      },
      dc2_same_author_divergent_style: {
        stylometric_similarity: dc2StyleSim,
        feature_l2: dc2L2,
        common_authorship: true,
        shared_conjunctive_anchor_present: dc.common_author_divergent_style.text_a.includes('sluise')
          && dc.common_author_divergent_style.text_b.includes('sluise'),
      },
      dc3_semantic_preserved_lexical_divergent: {
        stylometric_similarity: dc3StyleSim,
        lexical_diverged_while_propositions_preserved: dc3StyleSim < 0.75,
      },
    },
    dag_reconstruction: dagResult,
    dag_verification: {
      recovered_W0_to_W1: hasW0toW1,
      recovered_W1_to_W2: hasW1toW2,
      zero_false_descent_on_independent_W8: !w8FalseParent,
      preserved_unresolved_branch_W1_W3: preservesAmbiguityOnW1W3,
      all_passed: hasW0toW1 && hasW1toW2 && !w8FalseParent && preservesAmbiguityOnW1W3,
    },
    anti_equivalence_guards: {
      all_five_blocked: !ae1.admissible && !ae2.admissible && !ae3.admissible && !ae4.admissible && !ae5.admissible,
      checks: [ae1, ae2, ae3, ae4, ae5],
    },
  });
}
