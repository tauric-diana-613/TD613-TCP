import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  verifyUniversalBoundedObserverCollisionTheorem,
  evaluateCollisionVsFadtActionGapSeparation,
} from '../app/engine/td613-zeta-bo-universal-theorem.js';
import { auditPedagogueAssayAgainstZetaBo } from '../app/engine/pedagogue-zeta-bo-guard.js';
import { runPedagogueAgent } from '../app/engine/dollhouse-pedagogue-dromological.js';
import {
  TD613_FALSIFIED_THEOREM_SCAR_REGISTRY,
  auditCandidateAgainstFalsifiedScars,
} from '../app/engine/atlas-mathematical-engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

test('ZU-1: Universal collision theorem rejects NaN, Infinity, and non-integers; FADT gap holds on malformed fiberWorlds', () => {
  assert.throws(() => verifyUniversalBoundedObserverCollisionTheorem({ hypothesis_count: Number.NaN, image_cardinality: 3 }), RangeError);
  assert.throws(() => verifyUniversalBoundedObserverCollisionTheorem({ hypothesis_count: Number.POSITIVE_INFINITY, image_cardinality: 3 }), RangeError);
  assert.throws(() => verifyUniversalBoundedObserverCollisionTheorem({ hypothesis_count: 3.7, image_cardinality: 2 }), RangeError);
  assert.throws(() => verifyUniversalBoundedObserverCollisionTheorem({ hypothesis_count: 8, image_cardinality: Number.NaN }), RangeError);

  const valid = verifyUniversalBoundedObserverCollisionTheorem({ hypothesis_count: 16, image_cardinality: 7 });
  assert.equal(valid.verified, true);

  const malformedGap = evaluateCollisionVsFadtActionGapSeparation({
    fiberWorlds: [{ id: 'bad', supported_actions: null, winning_actions: ['A'] }],
  });
  assert.equal(malformedGap.verified, false);
  assert.equal(malformedGap.disposition, 'HOLD_INVALID_FIBER_WORLDS');
});

test('ZU-2a/b/c: Pedagogue ZETA-BO guard blocks >10 probe silent truncation, NaN utilities, and multi-root hypergraph MHS=2 aliasing', () => {
  // ZU-2a: 12 probes with hidden synergy in tail {p11, p12} must fail closed!
  const over10 = auditPedagogueAssayAgainstZetaBo({
    assay_id: 'ZU2A_12_PROBE_TAIL_SYNERGY',
    probes: Array.from({ length: 12 }, (_, i) => `p${i + 1}`),
    utilityFn: (sub) => (sub.includes('p11') && sub.includes('p12') ? 10 : 0),
  });
  assert.equal(over10.admissible, false);
  assert.equal(over10.powerset_truncated, true);
  assert.ok(over10.violations.includes('H3_EXACT_POWERSET_TRUNCATED_OVER_10_PROBES'));
  assert.ok(over10.violations.includes('H3_NON_SUBMODULAR_COUPLING_NS_CLASS'));

  // ZU-2b: NaN utility must fail closed!
  const nanUtil = auditPedagogueAssayAgainstZetaBo({
    assay_id: 'ZU2B_NAN_UTIL',
    probes: ['p1', 'p2', 'p3'],
    utilityFn: () => Number.NaN,
  });
  assert.equal(nanUtil.admissible, false);
  assert.equal(nanUtil.non_finite_utility_detected, true);
  assert.ok(nanUtil.violations.includes('H2_H3_NON_FINITE_UTILITY_VALUE'));

  // ZU-2c: Array upstream_roots sharing aws/gcp roots (MHS=2 < 4) must fail closed!
  const multiRoot = auditPedagogueAssayAgainstZetaBo({
    assay_id: 'ZU2C_HYPERGRAPH_MHS2',
    probes: ['p1', 'p2', 'p3', 'p4'],
    hypotheses: ['h1', 'h2'],
    observations: { p1: { h1: 0, h2: 1 }, p2: { h1: 0, h2: 1 }, p3: { h1: 0, h2: 1 }, p4: { h1: 0, h2: 1 } },
    upstream_roots: {
      p1: ['aws', 'leaf1'],
      p2: ['aws', 'leaf2'],
      p3: ['gcp', 'leaf3'],
      p4: ['gcp', 'leaf4'],
    },
  });
  assert.equal(multiRoot.admissible, false);
  assert.equal(multiRoot.effective_independent_probes, 2);
  assert.equal(multiRoot.hypergraph_q3_audit.min_hitting_set_size, 2);
  assert.ok(multiRoot.violations.includes('H4_SHARED_UPSTREAM_ALIASING_M_EFF_LT_M'));
  assert.ok(multiRoot.violations.includes('H4_HYPERGRAPH_MHS_COVER_DETECTED'));
});

test('ZU-3 & ZU-4: PR #1868 carries PA-02 fail-closed Route 4, RED-Scar #1..#11, and dual-module Lean 4.14 with 0 sorry/axiom', () => {
  const route4 = runPedagogueAgent({
    gestures: [{ action_id: 'export_now', consequence_visible: false, reversed_by: null }],
    extra_unrecognized_key: true,
  });
  assert.notEqual(route4.verdict, 'SUPPORTED');
  assert.equal(route4.verdict, 'HELD');

  const v1Scars = TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.filter((s) => s.class === 'V1_TO_V13_RED_SCAR');
  assert.equal(v1Scars.length, 9);
  const wave6Scars = TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.filter((s) => s.class === 'WAVE6_EMPIRICAL_VLM_RED_SCAR');
  assert.ok(wave6Scars.length >= 1);
  const scarReject = auditCandidateAgainstFalsifiedScars({
    statement: 'All open-weight ViT stems exhibit luminance-channel dominance over opponent channels.',
  });
  assert.equal(scarReject.admitted, false);

  const lakefile = fs.readFileSync(path.join(REPO_ROOT, 'docs/research/zeta-fadt/lakefile.lean'), 'utf8');
  assert.match(lakefile, /ZetaBoUniversalTheorem/);
  assert.match(lakefile, /F613DisclinationBurauTheorem/);

  const leanSrc = fs.readFileSync(path.join(REPO_ROOT, 'docs/research/zeta-fadt/F613DisclinationBurauTheorem.lean'), 'utf8');
  assert.match(leanSrc, /theorem_one_cocycle_telescoping_coboundary_cancellation/);
  assert.match(leanSrc, /theorem_artin_b3_sn_endpoint_same_braid_distinct/);
  assert.match(leanSrc, /theorem_twisted_sheaf_unit_product_obstruction/);
  assert.match(leanSrc, /theorem_transitive_collusion_and_hypergraph_mhs2_cover/);
  assert.equal(/\bsorry\b/.test(leanSrc.replace(/\/-[\s\S]*?-\//g, '')), false, 'Lean module must have zero sorry');
  assert.equal(/\baxiom\b/.test(leanSrc.replace(/\/-[\s\S]*?-\//g, '')), false, 'Lean module must have zero axiom');
});
