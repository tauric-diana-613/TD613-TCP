import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  NOVEL_CRYPTANALYTIC_SCHEMA,
  runNovelCryptanalyticPropositionsSuite,
  verifyNC1CrossCurveNonSubmodularObstruction,
  verifyNC2AllowanceHypergraphMobiusAndCausalCollision,
  verifyNC3ByzantineProvenanceQuotientThreshold,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';

test('RPB-B-7 NC-1: Cross-curve secp256k1 + ed25519 + CREATE2 non-submodular obstruction verified', () => {
  const nc1 = verifyNC1CrossCurveNonSubmodularObstruction();
  assert.equal(nc1.verified, true);
  assert.equal(nc1.delta_given_A, 0);
  assert.equal(nc1.delta_given_B, 4);
  assert.equal(nc1.strict_supermodularity_witnessed, true);
  assert.equal(nc1.independent_sweep_fails_uniqueness, true);
  assert.equal(nc1.coupled_lift_resolves_uniquely, true);
});

test('RPB-B-7 NC-2: ERC-20 allowance hypergraph Mobius inversion & flat-scanner false-zero countermodel verified', () => {
  const nc2 = verifyNC2AllowanceHypergraphMobiusAndCausalCollision();
  assert.equal(nc2.verified, true);
  assert.equal(nc2.mobius_exact_recovery_verified, true);
  assert.equal(nc2.mobius_recovered_aggregator_allowance, '250');
  assert.equal(nc2.flat_scanner_false_zero_proven, true);
  assert.equal(nc2.thoma_retained_worst_case_exposure, '1000');
});

test('RPB-B-7 NC-3: Sharp Byzantine breakdown threshold under shared-upstream RPC aliasing verified', () => {
  const nc3 = verifyNC3ByzantineProvenanceQuotientThreshold();
  assert.equal(nc3.verified, true);
  assert.equal(nc3.hidden_aliasing_trap_witnessed, true);
  const trapRow = nc3.evaluated_cases.find((r) => r.m === 5 && r.c_shared === 3 && r.t === 1);
  assert.ok(trapRow);
  assert.equal(trapRow.naive_unquotiented_thinks_safe, true);
  assert.equal(trapRow.provenance_quotient_safe, false);
  assert.equal(trapRow.hidden_aliasing_trap_exposed, true);
});

test('RPB-B-7 Suite & formal proofs document preserve HUMAN_CLOSURE_RESERVED on Cryptanalyst Tiara', () => {
  const suite = runNovelCryptanalyticPropositionsSuite();
  assert.equal(suite.schema, NOVEL_CRYPTANALYTIC_SCHEMA);
  assert.equal(suite.all_verified, true);
  assert.equal(suite.rpb22_criteria_addressed, 8);
  assert.equal(suite.rpb23_criteria_addressed, 6);
  assert.equal(suite.cryptanalyst_tiara_status, 'HUMAN_CLOSURE_RESERVED');
  assert.equal(suite.human_closure_required, true);
  assert.equal(suite.empirical_replication_count, 0);

  const doc = fs.readFileSync(
    path.join(process.cwd(), 'docs/research/wild-field/house-of-many-addresses/TD613_THOMA_V4.1_NOVEL_CRYPTANALYTIC_PROPOSITIONS_AND_PROOFS.md'),
    'utf8',
  );
  assert.match(doc, /HUMAN_CLOSURE_RESERVED/);
  assert.match(doc, /Proposition `NC-1`/);
  assert.match(doc, /Proposition `NC-2`/);
  assert.match(doc, /Proposition `NC-3`/);
});
