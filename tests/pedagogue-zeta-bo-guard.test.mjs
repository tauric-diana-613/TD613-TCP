import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  PEDAGOGUE_ZETA_BO_GUARD_SCHEMA,
  auditPedagogueAssayAgainstZetaBo,
} from '../app/engine/pedagogue-zeta-bo-guard.js';

test('RPB-B-20: Clean Dome-World Ash / Pedagogue assay satisfies H1-H4 and returns ADMISSIBLE_BOUNDED_H1_H4', () => {
  const res = auditPedagogueAssayAgainstZetaBo({
    assay_id: 'ASH-CLEAN-01',
    mechanism_id: 'SEQUENTIAL_OBSERVATION_DISCRIMINATION',
    context_family: 'DOME_WORLD_ASH',
    hypotheses: ['H_A', 'H_B', 'H_C', 'H_D'],
    probes: ['p1', 'p2'],
    observations: {
      p1: { H_A: 0, H_B: 0, H_C: 1, H_D: 1 },
      p2: { H_A: 0, H_B: 1, H_C: 0, H_D: 1 },
    },
    upstream_roots: { p1: 'sensor-alpha', p2: 'sensor-beta' },
  });
  assert.equal(res.schema, PEDAGOGUE_ZETA_BO_GUARD_SCHEMA);
  assert.equal(res.admissible, true);
  assert.equal(res.disposition, 'ADMISSIBLE_BOUNDED_H1_H4');
  assert.deepEqual(res.violations, []);
  assert.equal(res.effective_independent_probes, 2);
  assert.equal(res.pedagogue_assay_witness.outcome, 'SUPPORTED_BOUNDED');
  assert.equal(res.human_closure_required, true);
});

test('RPB-B-20: Guard flags H1 fiber collapse, H2 non-monotonicity, H3 XOR non-submodularity (NS-01), and H4 upstream aliasing', () => {
  // H1 violation (2 hypotheses collide across all probes)
  const h1 = auditPedagogueAssayAgainstZetaBo({
    assay_id: 'ASH-H1-COLLAPSE',
    hypotheses: ['H_A', 'H_B', 'H_C'],
    probes: ['p1'],
    observations: { p1: { H_A: 0, H_B: 0, H_C: 1 } },
  });
  assert.equal(h1.admissible, false);
  assert.equal(h1.disposition, 'HELD_ZETA_BO_HYPOTHESIS_VIOLATION');
  assert.ok(h1.violations.includes('H1_FIBER_COLLAPSE_IRREDUCIBLE_GAP'));
  assert.equal(h1.pedagogue_assay_witness.outcome, 'COUNTEREXAMPLED_BOUNDED');

  // H2 violation (retroactive destructive probe drops utility)
  const h2 = auditPedagogueAssayAgainstZetaBo({
    assay_id: 'ASH-H2-NONMONOTONE',
    probes: ['p1', 'p_erase'],
    utilityFn: (S) => (S.includes('p_erase') ? 0 : (S.includes('p1') ? 2 : 0)),
    target_max: 2,
  });
  assert.equal(h2.admissible, false);
  assert.ok(h2.violations.includes('H2_NON_MONOTONE_SEPARATION_DEGRADATION'));

  // H3 violation (NS-01 XOR synergy: f({p1})=0, f({p2})=0, f({p1,p2})=1)
  const h3 = auditPedagogueAssayAgainstZetaBo({
    assay_id: 'ASH-H3-NS01-XOR',
    probes: ['p1', 'p2'],
    utilityFn: (S) => (S.includes('p1') && S.includes('p2') ? 1 : 0),
    target_max: 1,
  });
  assert.equal(h3.admissible, false);
  assert.ok(h3.violations.includes('H3_NON_SUBMODULAR_COUPLING_NS_CLASS'));
  assert.equal(h3.boundary_audit.h3_submodular, false);

  // H4 violation (shared upstream aliasing: m_eff = 1 < m = 2)
  const h4 = auditPedagogueAssayAgainstZetaBo({
    assay_id: 'ASH-H4-ALIAS',
    hypotheses: ['H_A', 'H_B'],
    probes: ['rpc_a', 'rpc_b'],
    observations: {
      rpc_a: { H_A: 0, H_B: 1 },
      rpc_b: { H_A: 0, H_B: 1 },
    },
    upstream_roots: { rpc_a: 'shared-provider-pool-1', rpc_b: 'shared-provider-pool-1' },
  });
  assert.equal(h4.admissible, false);
  assert.equal(h4.effective_independent_probes, 1);
  assert.ok(h4.violations.includes('H4_SHARED_UPSTREAM_ALIASING_M_EFF_LT_M'));
});

test('RPB-B-19: Lean 4 formal build infrastructure (lean-toolchain & lakefile.lean) exists beside ZetaBoUniversalTheorem.lean', () => {
  const dir = path.join(process.cwd(), 'docs', 'research', 'zeta-fadt');
  const tc = fs.readFileSync(path.join(dir, 'lean-toolchain'), 'utf8').trim();
  const lake = fs.readFileSync(path.join(dir, 'lakefile.lean'), 'utf8');
  assert.match(tc, /^leanprover\/lean4:v4\./);
  assert.match(lake, /lean_lib\s+«?ZetaBoUniversalTheorem»?/);
  assert.ok(fs.existsSync(path.join(dir, 'ZetaBoUniversalTheorem.lean')));
});
