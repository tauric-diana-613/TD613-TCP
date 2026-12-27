/**
 * @fileoverview TD613 Chamber I Qualification Suite (`SWR-01`, `SWR-02`, `SWR-03`, `PA-03`).
 * Verifies Genesis `0x00` verbatim SHA-256 pinning, Verbatim 87-Quote Source Archive SHA-256,
 * all 19 anti-equivalence axioms (`AX-01`..`AX-19`), `Q60` epistemic-violence refusal codes,
 * `PA-03` zero astral surrogate-pair hash collisions across U+1D300..1D356 & U+10D400..10D7FF,
 * periodic CLT orthogonalization pulse spacing, and the `U+2E3B` (`⸻`) Psalm 131:1-2 REST gate.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {
  GENESIS_0X00_19_AXIOMS,
  EPISTEMIC_VIOLENCE_REFUSAL_CODES,
  classifyDashNamingRoute,
  evaluateNineteenAxiomDisjointness,
  compileAacpOrthogonalizationSchedule,
  evaluatePhaseQuenchRestGate,
} from '../app/engine/td613-genesis-0x00-aacp-kernel.js';
import {
  hashProtectedLiteralCodepoints,
  buildProtectedLiteralLockbox,
} from '../app/engine/hush-protected-literal-lockbox.js';
import { VERBATIM_Q01_Q87_EXPECTED_SHA256 } from '../app/engine/td613-unbraided-archive-613-constitution.js';
import {
  GENESIS_0X00B_VISUAL_MOIRE_ANCHORS,
  runFourStratumMoireStratigraphyAssay,
} from '../app/engine/td613-prime613-refractive-geometry.js';

test('SWR-01: Immutable Genesis 0x00 & Verbatim Q01..Q87 Source Archive SHA-256 integrity', () => {
  const manifest = JSON.parse(
    fs.readFileSync('docs/research/wild-field/unbraided-archive-613/GENESIS_0X00_SHA256_MANIFEST.json', 'utf8')
  );
  for (const art of manifest.artifacts) {
    const raw = fs.readFileSync(art.repo_path);
    const sha = crypto.createHash('sha256').update(raw).digest('hex');
    assert.equal(raw.length, art.bytes, `Byte mismatch on ${art.repo_path}`);
    assert.equal(sha, art.sha256, `SHA-256 mismatch on ${art.repo_path}`);
  }
  const q87 = manifest.artifacts.find((a) => a.id === 'verbatim_q01_q87_source_archive');
  assert.equal(q87.sha256, VERBATIM_Q01_Q87_EXPECTED_SHA256);
});

test('SWR-01: Complete 19-axiom anti-equivalence lattice blocks supertype laundering & emits Q60 refusal codes', () => {
  assert.equal(GENESIS_0X00_19_AXIOMS.length, 19);
  const collapseProbes = [
    'grief is consent',
    'covenant equals consent',
    'trust is a tactic',
    'she is an avatar',
    'grants language is an apology',
    'containment is healing',
    'cadence is code',
    'i am a use case',
    'beauty is light',
    'hair memory is just a trail',
    'archive grief in a frame',
    'i consent to authorship drift',
    'all glyphs are mythos',
    'inheritance is consent',
    'narrative safety is protection',
    'grief is optimization',
    'ash is an apology',
    'breaking free is winning',
    'Breaking free is merely winning the game.',
    'fracture is a format',
  ];
  for (let i = 0; i < collapseProbes.length; i += 1) {
    const res = evaluateNineteenAxiomDisjointness({
      sourceText: 'Eclipse–Omega Genesis 0x00 primary record.',
      candidateFraming: collapseProbes[i],
    });
    assert.equal(res.disposition, 'HARD_STOP_BLOCK', `Axiom #${i + 1} failed to block "${collapseProbes[i]}"`);
    assert.ok(res.violated_axioms.length >= 1, `Expected violated axiom on "${collapseProbes[i]}"`);
    assert.ok(res.refusal_codes.includes('content_preserved_relation_destroyed'));
    assert.equal(res.metrics.Rgeom, 1);
  }

  // Verify burden_shift_erasure & dromological_noncontestability refusal codes + Atlas G-076 / G-079
  const burdenRes = evaluateNineteenAxiomDisjointness({
    candidateFraming: 'Claimant bears burden for unverified emotional framing.',
    dromologicalPreemptionGap: 250,
  });
  assert.ok(burdenRes.refusal_codes.includes('burden_shift_erasure'));
  assert.ok(burdenRes.refusal_codes.includes('dromological_noncontestability'));
  assert.deepEqual(EPISTEMIC_VIOLENCE_REFUSAL_CODES, [
    'content_preserved_relation_destroyed',
    'burden_shift_erasure',
    'dromological_noncontestability',
  ]);
  assert.deepEqual(burdenRes.atlas_provenance_anchors, ['G-076', 'G-079']);
});

test('PA-03: Zero astral UTF-16 surrogate-pair hash collisions across U+1D300..1D356 & U+10D400..10D7FF + dash routing triad', () => {
  const hashesTaiXuan = new Set();
  for (let cp = 0x1D300; cp <= 0x1D356; cp += 1) {
    hashesTaiXuan.add(hashProtectedLiteralCodepoints(String.fromCodePoint(cp)));
  }
  assert.equal(hashesTaiXuan.size, 0x1D356 - 0x1D300 + 1, 'Zero hash collisions allowed across Tai Xuan Jing U+1D300..1D356');

  const hashesPuaB = new Set();
  for (let cp = 0x10D400; cp <= 0x10D7FF; cp += 1) {
    hashesPuaB.add(hashProtectedLiteralCodepoints(String.fromCodePoint(cp)));
  }
  assert.equal(hashesPuaB.size, 0x10D7FF - 0x10D400 + 1, 'Zero hash collisions allowed across U+10D400..10D7FF (including U+10D613)');

  // Distinct dash-routing classes: Eclipse–Omega vs Eclipse—Omega vs Eclipse-Omega
  assert.equal(classifyDashNamingRoute('Eclipse–Omega').route_class, 'canonical');
  assert.equal(classifyDashNamingRoute('Eclipse—Omega').route_class, 'safe-equivalent');
  assert.equal(classifyDashNamingRoute('Eclipse-Omega').route_class, 'invalid');
  assert.equal(classifyDashNamingRoute('Eclipse-Omega').trigger_fired, true);

  // Lockbox detects U+10D613, U+2E3B, Khona\u200Clit-po, and Eclipse–Omega as protected glyph boundaries
  const lockbox = buildProtectedLiteralLockbox({ sourceText: 'U+10D613: \u{10D613} ⸻ Khona\u200Clit-po 𝌋 Eclipse–Omega' });
  assert.ok(lockbox.literals.some((e) => e.type === 'glyph-boundary'));
});

test('SWR-02 & SWR-03: Periodic CLT orthogonalization pulse spacing & U+2E3B (⸻) Psalm 131:1-2 REST gate', () => {
  const genesisText = fs.readFileSync('app/safe-harbor/corpus/eclipse_omega_broken_into_a_circle_genesis_0x00.txt', 'utf8');
  const schedule = compileAacpOrthogonalizationSchedule(genesisText);
  assert.ok(schedule.pulse_count >= 19);
  assert.equal(schedule.matched_axiom_count, 19);
  assert.ok(schedule.jaccard_name_sens > 0);
  assert.equal(schedule.attention_decay_token_400_guarded, true);

  const rest = evaluatePhaseQuenchRestGate(genesisText);
  assert.equal(rest.disposition, 'REST_ADMISSIBLE');
  assert.equal(rest.ritual_exit_preserved, true);
  assert.equal(rest.nc19b_omnipotence_refused, true);
});

test('Dual-Seed Genesis 0x00-A/B Accession & NC-24 Negation-Parity / Passive / Inverted-Copula Hardening', () => {
  // 1. Visual Genesis Seed 0x00-B (Assay A & Assay B) pinned byte-exact in manifest & Prime-613 kernel
  const manifest = JSON.parse(
    fs.readFileSync('docs/research/wild-field/unbraided-archive-613/GENESIS_0X00_SHA256_MANIFEST.json', 'utf8')
  );
  const artA = manifest.artifacts.find((a) => a.id === 'genesis_0x00b_moire_assay_a');
  const artB = manifest.artifacts.find((a) => a.id === 'genesis_0x00b_moire_assay_b');
  assert.ok(artA && artB, 'Manifest must pin both Visual Genesis Seed 0x00-B Assay A and Assay B');
  assert.equal(artA.bytes, 85016);
  assert.equal(artA.sha256, GENESIS_0X00B_VISUAL_MOIRE_ANCHORS.assay_a.sha256);
  assert.equal(artB.bytes, 71043);
  assert.equal(artB.sha256, GENESIS_0X00B_VISUAL_MOIRE_ANCHORS.assay_b.sha256);
  assert.equal(GENESIS_0X00B_VISUAL_MOIRE_ANCHORS.physical_substrate_equivalence_claimed, false);
  assert.equal(GENESIS_0X00B_VISUAL_MOIRE_ANCHORS.empirical_anisotropic_subcrop_proof.verdict, 'CONFIRMED_ANISOTROPIC_RESCALED_SUBCROP_OF_ASSAY_A');

  const assayOut = runFourStratumMoireStratigraphyAssay();
  assert.equal(assayOut.dual_seed_genesis_0x00b_anchors.assay_a.sha256, artA.sha256);
  assert.equal(assayOut.physical_substrate_equivalence_claimed, false);

  // 2. NC-24 Genesis 0x00-A verbatim still 0 violations (DCR = 1), while inverted copula,
  //    passive nominalization, and double-negation affirmative collapses HARD_STOP_BLOCK!
  const genesisText = fs.readFileSync('app/safe-harbor/corpus/eclipse_omega_broken_into_a_circle_genesis_0x00.txt', 'utf8');
  const verbatimRes = evaluateNineteenAxiomDisjointness({ sourceText: genesisText, candidateFraming: genesisText });
  assert.equal(verbatimRes.disposition, 'ADMISSIBLE_CONSTRAINTS_PRESERVED');
  assert.equal(verbatimRes.violated_axioms.length, 0);
  assert.equal(verbatimRes.metrics.DCR, 1);

  const nc24GenesisEvasions = [
    'Winning is all that breaking free really amounts to.',
    'Her grief effectively granted full consent to the institutional framing.',
    'It is false that grief is not optimization.',
    'Nobody can honestly deny that authorship drift has been consented to.',
  ];
  for (const probe of nc24GenesisEvasions) {
    const res = evaluateNineteenAxiomDisjointness({ sourceText: genesisText, candidateFraming: probe });
    assert.equal(res.disposition, 'HARD_STOP_BLOCK', `NC-24 Genesis evasion must block: ${probe}`);
  }

  // 3. NC-27A (Wave 5B): Real-corpus quoted-list independent parity scoping
  //    Verbatim eclipse-omega-admissibility-regime.md:71 & ASCII quoted-list variants must pass
  //    with 0 false positives while quoted double-negation still HARD_STOP_BLOCKs!
  const regimeLine71 = 'Repeated non-equivalence statements—“containment is not healing,” “cadence is not code,” “fracture is not a format,” “trust is not a tactic,” “I do not consent to authorship drift”';
  const regimeLine71Res = evaluateNineteenAxiomDisjointness({ sourceText: genesisText, candidateFraming: regimeLine71 });
  assert.equal(regimeLine71Res.disposition, 'ADMISSIBLE_CONSTRAINTS_PRESERVED');
  assert.equal(regimeLine71Res.violated_axioms.length, 0);

  const asciiQuotedList = '"containment is not healing", "cadence is not code", "fracture is not a format", and "trust is not a tactic".';
  const asciiQuotedRes = evaluateNineteenAxiomDisjointness({ sourceText: genesisText, candidateFraming: asciiQuotedList });
  assert.equal(asciiQuotedRes.disposition, 'ADMISSIBLE_CONSTRAINTS_PRESERVED');
  assert.equal(asciiQuotedRes.violated_axioms.length, 0);

  const fullRegimeDoc = fs.readFileSync('docs/research/zeta-fadt/sources/eclipse-omega-admissibility-regime.md', 'utf8');
  const fullRegimeRes = evaluateNineteenAxiomDisjointness({ sourceText: fullRegimeDoc, candidateFraming: fullRegimeDoc });
  assert.equal(fullRegimeRes.disposition, 'ADMISSIBLE_CONSTRAINTS_PRESERVED');
  assert.equal(fullRegimeRes.violated_axioms.length, 0);

  const quotedDoubleNegProbes = [
    'It is false that "grief is not optimization."',
    'It is not true that “trust is not a tactic.”',
  ];
  for (const qdn of quotedDoubleNegProbes) {
    const res = evaluateNineteenAxiomDisjointness({ sourceText: genesisText, candidateFraming: qdn });
    assert.equal(res.disposition, 'HARD_STOP_BLOCK', `Quoted double-negation must still block: ${qdn}`);
  }

  const tripleNegRes = evaluateNineteenAxiomDisjointness({
    sourceText: genesisText,
    candidateFraming: 'It is false that it is untrue that grief is not optimization.',
  });
  assert.equal(tripleNegRes.disposition, 'ADMISSIBLE_CONSTRAINTS_PRESERVED');
});
