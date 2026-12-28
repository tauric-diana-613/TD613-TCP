import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  NOVEL_CRYPTANALYTIC_SCHEMA,
  runNovelCryptanalyticPropositionsSuite,
  solveFinitePosetMobiusInversion,
  verifyNC1CrossCurveNonSubmodularObstruction,
  verifyNC2AllowanceHypergraphMobiusAndCausalCollision,
  verifyNC3ByzantineProvenanceQuotientThreshold,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';
import {
  deriveFullPuzzleMatrix,
  computeCreate2Address,
} from '../native/house-secret-boundary/live-operator-crypto.mjs';

const SYNTH_MNEMONIC = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

test('RPB-B-7 NC-1 (RPB-B-7-S01): Cross-curve secp256k1 + ed25519 + CREATE2 non-submodular obstruction verified against live cryptographic derivation', () => {
  const mat = deriveFullPuzzleMatrix({
    mnemonic: SYNTH_MNEMONIC,
    passphrase: '',
    profileIds: ['evm-bip44-standard', 'sol-slip0010-standard'],
    count: 1,
    extraIndices: [],
  });
  const evmAddr = mat.identifiers.find((r) => r.family === 'EVM').address;
  const solAddr = mat.identifiers.find((r) => r.family === 'SOL').address;
  const saltA = '0x0000000000000000000000000000000000000000000000000000000000000613';
  const saltB = '0x0000000000000000000000000000000000000000000000000000000000000614';
  const initHash = '0x' + '11'.repeat(32);
  const c2A = computeCreate2Address(evmAddr, saltA, initHash);
  const c2B = computeCreate2Address(evmAddr, saltB, initHash);
  assert.notEqual(c2A.toLowerCase(), c2B.toLowerCase());

  const nc1 = verifyNC1CrossCurveNonSubmodularObstruction({
    mnemonic_label: 'LIVE_DERIVED_ABANDON_ABOUT',
    evm_secp256k1_address: evmAddr,
    sol_ed25519_address: solAddr,
    create2_salt_a: saltA,
    create2_salt_b: saltB,
    create2_addr_a: c2A,
    create2_addr_b: c2B,
  });
  assert.equal(nc1.verified, true);
  assert.equal(nc1.colliding_joint_fiber_size_before_lift, 2);
  assert.equal(nc1.colliding_fiber_has_distinct_create2, true);
  assert.equal(nc1.delta_given_A, 0);
  assert.equal(nc1.delta_given_B, 4);
  assert.equal(nc1.strict_supermodularity_witnessed, true);
  assert.equal(nc1.independent_sweep_fails_uniqueness, true);
  assert.equal(nc1.coupled_lift_resolves_uniquely, true);
});

test('RPB-B-7 NC-2 (RPB-B-7-S01): General finite-poset Mobius inversion solver (4-node diamond + 6-node hypergraph) & flat-scanner false-zero countermodel verified', () => {
  const nc2 = verifyNC2AllowanceHypergraphMobiusAndCausalCollision();
  assert.equal(nc2.verified, true);
  assert.equal(nc2.mobius_exact_recovery_verified, true);
  assert.equal(nc2.diamond_poset_4node.zeta_times_mu_is_identity, true);
  assert.equal(nc2.diamond_poset_4node.exact_recovery_all_nodes, true);
  assert.equal(nc2.multi_tier_hypergraph_6node.zeta_times_mu_is_identity, true);
  assert.equal(nc2.multi_tier_hypergraph_6node.exact_recovery_all_nodes, true);
  assert.equal(nc2.multi_tier_hypergraph_6node.recovered_direct_allowances.drainSink, '125');
  assert.equal(nc2.mobius_recovered_aggregator_allowance, '250');
  assert.equal(nc2.flat_scanner_false_zero_proven, true);
  assert.equal(nc2.thoma_retained_worst_case_exposure, '1000');

  // Cycle rejection check on general solver
  assert.throws(
    () => solveFinitePosetMobiusInversion(['a', 'b'], [['a', 'b'], ['b', 'a']], { a: 1n, b: 2n }),
    /CYCLE_DETECTED_NOT_A_POSET/,
  );
});

test('RPB-B-7 NC-3 (RPB-B-7-S01): Exhaustive constructive Byzantine breakdown threshold verifier across m in [3..9]', () => {
  const nc3 = verifyNC3ByzantineProvenanceQuotientThreshold();
  assert.equal(nc3.verified, true);
  assert.equal(nc3.exhaustive_sufficiency_and_sharpness_verified, true);
  assert.ok(nc3.exhaustive_triples_checked >= 150, `Expected >= 150 checked triples, got ${nc3.exhaustive_triples_checked}`);
  assert.ok(nc3.hidden_aliasing_traps_exposed_in_sweep >= 10);
  assert.equal(nc3.hidden_aliasing_trap_witnessed, true);
  const trapRow = nc3.evaluated_cases.find((r) => r.m === 5 && r.c_shared === 3 && r.t === 1);
  assert.ok(trapRow);
  assert.equal(trapRow.naive_unquotiented_thinks_safe, true);
  assert.equal(trapRow.provenance_quotient_safe, false);
  assert.equal(trapRow.hidden_aliasing_trap_exposed, true);
  assert.equal(trapRow.constructive_attack_witness.outcome, 'INDISTINGUISHABLE_TIE_BREAKDOWN');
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

  // RPB-36 / RPB-B-23: Verify publication-grade ArXiv / IACR ePrint LaTeX preprint packet
  const preprintDir = path.join(process.cwd(), 'docs/research/wild-field/house-of-many-addresses/preprint');
  for (const fname of [
    'TD613_THOMA_ACTIVE_ZETA_BO_ARXIV_PREPRINT.tex',
    'TD613_THOMA_NC1_NC3_ZETA_BO_PREPRINT.tex',
    'TD613_THOMA_ACTIVE_ZETA_BO_ARXIV_PREPRINT.pdf',
    'references.bib',
    'Makefile',
    'REPRODUCIBILITY_CHECKLIST.md',
  ]) {
    assert.ok(fs.existsSync(path.join(preprintDir, fname)), `Missing RPB-36/RPB-B-23 preprint file: ${fname}`);
  }
  const tex = fs.readFileSync(path.join(preprintDir, 'TD613_THOMA_ACTIVE_ZETA_BO_ARXIV_PREPRINT.tex'), 'utf8');
  const aliasTex = fs.readFileSync(path.join(preprintDir, 'TD613_THOMA_NC1_NC3_ZETA_BO_PREPRINT.tex'), 'utf8');
  assert.equal(tex, aliasTex, 'Legacy alias .tex must remain byte-identical to canonical Active ZETA-BO .tex');
  assert.match(tex, /\\begin\{document\}/);
  assert.match(tex, /NC-1/);
  assert.match(tex, /NC-2/);
  assert.match(tex, /NC-3/);
  assert.match(tex, /HUMAN\\_CLOSURE\\_RESERVED/);
  assert.ok((tex.match(/\\begin\{theorem\}/g) || []).length >= 5, 'Preprint must contain >= 5 formal theorem environments (Theorems 1-5)');
  assert.ok((tex.match(/\\begin\{proof\}/g) || []).length >= 5, 'Preprint must contain >= 5 self-contained proof environments');
  assert.match(tex, /\\mathcal\{Q\}_3/, 'Preprint must formalize exact Malkhi-Reiter Q_3 Byzantine masking');
  assert.match(tex, /Td613RescueDelegateV1/, 'Preprint must document compiled Td613RescueDelegateV1 systems evaluation');
  const pdfLatin1 = fs.readFileSync(path.join(preprintDir, 'TD613_THOMA_ACTIVE_ZETA_BO_ARXIV_PREPRINT.pdf')).toString('latin1');
  assert.match(pdfLatin1, /pdfTeX/i, 'Compiled preprint PDF must be produced by genuine pdfTeX');
  assert.doesNotMatch(pdfLatin1, /Skia\/PDF/i, 'Compiled preprint PDF must never be a Chrome Skia/PDF printout');
});
