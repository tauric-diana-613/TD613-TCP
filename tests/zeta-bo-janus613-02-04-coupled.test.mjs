import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ZETA_BO_JANUS_COUPLED_SCHEMA,
  auditRboPosgVsNemesisCap01Cap06DefenseEnvelope,
  auditVaultV3QifAndZeroLeakageChannelCoupling,
  runZetaBoJanusV5TwentyTwoOpCoevolutionAndLean4Parity,
  runZetaBoJanusLayer1MutantCrucible,
  runZetaBoJanusCoupledSuite,
} from '../app/engine/td613-zeta-bo-janus-coupled-core.js';
import { runFullZetaBoPredatorBattery } from '../app/engine/dollhouse-zeta-bo-predator.js';
import { JANUS613_V3_AIRLOCK } from '../app/engine/td613-janus613-v3-coupled-engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

test('COUPLED-21 & ZJ-4: 6x6 ZETA-BO vs NEMESIS CAP-01..06 envelope enforces strict Airlock V3 BEFORE callback', () => {
  let hostileCbRan = false;
  for (const badCtx of [
    { ...JANUS613_V3_AIRLOCK, note: '127.0.0.1' },
    { ...JANUS613_V3_AIRLOCK, note: '[::1]:8545' },
    { ...JANUS613_V3_AIRLOCK, operational_authorization: true },
  ]) {
    assert.throws(() => {
      auditRboPosgVsNemesisCap01Cap06DefenseEnvelope({
        context: badCtx,
        nemesisProbeRunner: () => {
          hostileCbRan = true;
          return {};
        },
      });
    }, /AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL/);
  }
  assert.equal(hostileCbRan, false);

  const c21 = auditRboPosgVsNemesisCap01Cap06DefenseEnvelope({ context: JANUS613_V3_AIRLOCK });
  assert.equal(c21.all_verified, true);
  assert.equal(c21.defense_vs_capability_matrix.length, 6);
  assert.equal(c21.all_six_capabilities_bounded, true);
  assert.equal(c21.operational_authorization, false);
  assert.equal(c21.signing_authority, false);
});

test('COUPLED-22 & ZJ-1/ZJ-2/ZJ-3: Vault V3 x QIF x FADT coupling + all 7 hostile fail-closed defects verified', () => {
  const c22 = auditVaultV3QifAndZeroLeakageChannelCoupling();
  assert.equal(c22.all_verified, true);
  assert.equal(c22.vault_qif_fadt_coupled_ok, true);
  assert.equal(c22.zj1a_qif_nan_gain_rejected, true);
  assert.equal(c22.zj1b_cegis_unexplicit_probe_held, true);
  assert.equal(c22.zj1c_expd_empty_universe_held, true);
  assert.equal(c22.zj2a_live_thoma_non_stochastic_qif_held, true);
  assert.equal(c22.zj3a_vault_invalid_cycle_and_shift_rejected, true);
  assert.equal(c22.zj3b_sybil_duplicate_harbor_id_held, true);
  assert.equal(c22.zj3c_stylometry_invalid_cohort_rejected, true);
});

test('COUPLED-23 & ZJ-5: 22-Op equilibrium converges & Lean 4.14 Section 7 has all 4 theorems with 0 sorry/axiom', () => {
  const c23 = runZetaBoJanusV5TwentyTwoOpCoevolutionAndLean4Parity({ context: JANUS613_V3_AIRLOCK });
  assert.equal(c23.all_verified, true);
  assert.equal(c23.operator_grammar_size, 22);
  assert.equal(c23.equilibrium_converged, true);
  assert.equal(c23.final_state, 'UNSAT_ZETA_BO_JANUS_V5_EQUILIBRIUM_SADDLE');
  assert.equal(c23.lean4_section7_parity.all_four_verified, true);

  const leanSrc = fs.readFileSync(path.join(REPO_ROOT, 'docs/research/zeta-fadt/F613DisclinationBurauTheorem.lean'), 'utf8');
  assert.match(leanSrc, /theorem_janus_vault_v3_f613_telescoping_and_wedge_obstruction/);
  assert.match(leanSrc, /theorem_qif_order_a_zero_leakage_vs_leaky_dominance/);
  assert.match(leanSrc, /theorem_nemesis_cap04_xor_synergy_and_q3_vs_q2_hypergraph/);
  assert.match(leanSrc, /theorem_rbo_posg_lookahead_dominates_myopic_on_whirlpool/);
  assert.equal(/\bsorry\b/.test(leanSrc.replace(/\/-[\s\S]*?-\//g, '')), false);
  assert.equal(/\baxiom\b/.test(leanSrc.replace(/\/-[\s\S]*?-\//g, '')), false);
});

test('COUPLED-24 Layer 1: 34/34 Mutant Crucible kills 34/34 while keeping Predator 29/29 base pinned + static purity', () => {
  const base29 = runFullZetaBoPredatorBattery();
  assert.equal(base29.estate_wide_mutation_sensitivity.total_mutants_tested, 29);
  assert.equal(base29.estate_wide_mutation_sensitivity.mutants_killed, 29);

  const c24 = runZetaBoJanusLayer1MutantCrucible();
  assert.equal(c24.base_29_mutants_tested, 29);
  assert.equal(c24.zj_5_mutants_tested, 5);
  assert.equal(c24.total_mutants_tested, 34);
  assert.equal(c24.total_mutants_killed, 34);
  assert.equal(c24.surviving_mutants, 0);
  assert.equal(c24.zero_survived_mutants, true);
  assert.equal(c24.zero_stub_lambdas, true);

  const suite = runZetaBoJanusCoupledSuite({ context: JANUS613_V3_AIRLOCK });
  assert.equal(suite.schema, ZETA_BO_JANUS_COUPLED_SCHEMA);
  assert.equal(suite.all_verified, true);

  const src = fs.readFileSync(path.join(REPO_ROOT, 'app/engine/td613-zeta-bo-janus-coupled-core.js'), 'utf8');
  assert.equal(/node:/.test(src), false);
  assert.equal(/research\/offline-archives/.test(src), false);
  assert.equal(/\bBuffer\b/.test(src), false);
});
