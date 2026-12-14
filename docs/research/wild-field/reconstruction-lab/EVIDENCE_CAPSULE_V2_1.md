# TD613 · Wild Field — Reconstruction Laboratory V2.1 Post-Audit Restitution Evidence Capsule

- **Commission:** `TD613.WILD.FIELD.RECONSTRUCTION.LABORATORY/V2.1.POST-AUDIT.RESTITUTION`
- **Commissioner:** Tawanna C. Miller (Emergence HQ) · **Receiver:** Kenough (Antigravity)
- **Repository / Branch / PR:** `tauric-diana-613/TD613-TCP` · `research/wild-field-reconstruction-laboratory-v2-20261213` · PR `#1842`
- **Historical Ancestry (Strictly Unrewritten):**
  - Prerequisite Base: `80adcb47501396d13c90316198c1e9d36cf73192`
  - Historical V2 Engineering Witness: `97d6caefa65f0b35323cb43e1013c20ed20559de` (tree `b5c22f836684a576f4682ae4ab74dae78ab0e785`)
- **Binding / SHI:** `TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51]` · `SHI#:TD613-SH-9B07D8B-78C5B2F3`
- **Epistemic Ceiling & Authority Locks:**
  - `SOFTWARE_CI_GREEN != SCIENTIFIC_QUALIFICATION`
  - `FRESH_EXTERNAL_BLIND_QUALIFICATION = UNEARNED_AWAITING_PARTICIPANT_SALON_CHALLENGES`
  - `OPEN_WORLD_RECONSTRUCTION = UNEARNED_ABSENT_INDEPENDENT_EVIDENCE`
  - `HOSTED_FRONTIER_COMPARISON = HELD_PENDING_HUMAN_AUTHORIZATION`
  - `APERTURE / classification_replay_stability = HELD_NOT_YET_WITNESSED`
  - `WESTERN_HORIZON / GOLDEN_EGG = UNEARNED`
  - `Human authorship and final closure remain RESERVED.`

---

## 1. Historical Custody Confirmation

Recorded append-only in `docs/research/wild-field/reconstruction-lab/CUSTODY_CONTINUATION_LEDGER.json`:
- Sequence `3` preserves verbatim the import-time observation that the operator-supplied outer archive checksum placeholder was unfilled (`operator_supplied_outer_sha256_at_import_time: null`).
- Sequence `5` appends Emergence HQ's independent retrospective confirmation of outer transfer archive SHA-256 `a1b909ab3be7bd25e168eef248eea8f40d55ad8b22a9c84c4d46d8e51aae90b3` (matching both originating export receipt and receiving workspace digest, plus `20/20` internal manifest checksums) **without rewriting sequence `3`**.
- All original V2 historical files (`EVIDENCE_CAPSULE_V2.md`, `QUALIFICATION_RECEIPT.json`, `ADR_REGISTER.md`, `INHERITANCE_GRAPH.json`) remain preserved unmodified in repository history and on disk.

---

## 2. Reconciled Defect Register (`DEF-01` through `DEF-14`)

Machine-readable ledger: `docs/research/wild-field/reconstruction-lab/RECONCILED_DEFECT_REGISTER_V2_1.json`.
Reconciles the Section 7 vs. Section VII `DEF-07` numbering collision into `DEF-07A` and `DEF-07B` and adds six permanent IDs (`DEF-09`–`DEF-14`) for all unnumbered substantive audit findings:

| ID | Summary of V2 Audit Deficit | V2.1 Remediation Surface |
|---|---|---|
| `DEF-01` | `report_sha256` hashed wall-clock `elapsed_ms` | `buildDualDigestEnvelope` separating `canonical_scientific_sha256` from `execution_receipt_sha256` while preserving timing |
| `DEF-02` | Gate F `T_NOVEL_LEXICAL_PARAPHRASE_SHIFT` was 0/4 byte-identical no-op | Mandatory `auditTransformationEffect()` rejecting no-ops & identity controls from nontrivial generalization credit |
| `DEF-03` | Dead key `buildSourceResidue().sourceResidueRisk` (`undefined -> 0`) | `measureSourceResidueSensor()` using `scoreSourceResidue(buildSourceResidue(...))` + empirical independence audit |
| `DEF-04` | Forged `ARCHIVED` Salon packet imported & passed eligibility | Fail-closed `validateSalonPacketStructure()` & `verifySalonPacketIntegrity()` enforced in library, CLI, and UI |
| `DEF-05` | `parametersOpeningSecret` discarded on `commitSalonChallenge()` | Preserved inside `custodianLocalVaultEnvelope` + `revealSalonParameters()` verification |
| `DEF-06` | Demo walkthrough labeled `FRESH_COLLABORATOR` | Dedicated `DEMO_SYNTHETIC_WALKTHROUGH` estate permanently disqualified from blind credit |
| `DEF-07A` | Hardcoded `T2`/`T3` boilerplate stopwords in `extractAnchorTokens()` | Removed all 9 boilerplate words; retained generic function stopwords only |
| `DEF-07B` | Operator UI lacked external Salon packet import & verifier | Interactive upload/paste/salt/ECDSA P-256 verifier + live forged-packet negative control in Tab 7 |
| `DEF-08` | Frontier adapter trusted caller Boolean; lacked schema, posteriors, telemetry, raw-vs-veto split | Automated pre-egress PII/custody firewall, schema/simplex validator, config/token telemetry, separate `raw_model_output` vs `adjudicated_output`, local 3-arm mock harness |
| `DEF-09` | Only closed-candidate matching existed; no open-candidate reconstruction | Explicit 9-class `OPERATION_CLASSES` + zero-pool `open-candidate-reconstructor.js` over typed $\Psi(X)$ |
| `DEF-10` | Inline custody bypass; WeakMap-only boundary; single-phase Salon exposure; unsigned packets | 3-level `TRUST_BOUNDARY_ASSESSMENT`, OS subprocess worker (`run-reconstruction-lab-isolated-operator.mjs`), 270 custody sessions in V2.1 campaign, two-phase Salon submit/disclose, WebCrypto ECDSA P-256 signatures |
| `DEF-11` | Degenerate `[1, 1]` bootstrap CIs; missing McNemar & super-cluster accounting | Exact `clopperPearsonInterval()`, exact `exactMcNemarTest()`, degenerate-bootstrap warnings, `buildHierarchicalAncestryAudit()` |
| `DEF-12` | Synthetic `T3` proxy, degraded fallback `T2`, destructive `T4` gibberish | Explicit `TRANSFORMATION_PROVENANCE_CLASSES`, full 5-stage read-only Hush pipeline (`runFullHushSyntaxPipeline`), graded ladder `G0..G6`, independent 4-axis utility evaluator |
| `DEF-13` | Pre-annotated symbolic philology DAG only; Loom finite channel unintegrated | Separate `philology-raw-relational.js` (raw extractor, wording-changed & relation-flipped controls, raw vs symbolic DAG) + read-only Holonomy Loom `analyzeFiniteChannel` audit |
| `DEF-14` | Latifa's 6 optional inquiries & lab-specific stability unprobed | `inquiry-reserve.js` probing all 6 open questions while keeping canonical `APERTURE_V32_REPLAY_STABILITY = HELD_NOT_YET_WITNESSED` untouched |

---

## 3. Successor Source Architecture & Architectural Decisions

See `docs/research/wild-field/reconstruction-lab/ADR_REGISTER_V2_1.md` (ADR-008 through ADR-014). New/remediated modules:
- `app/engine/reconstruction-lab/types-and-custody.js` (`OPERATION_CLASSES`, dual-digest envelope, ECDSA P-256 signing/verification, `TRUST_BOUNDARY_ASSESSMENT`)
- `app/engine/reconstruction-lab/salon-packets.js` (fail-closed verifier, `parametersOpeningSecret`, two-phase submit/disclose, `DEMO_SYNTHETIC_WALKTHROUGH`)
- `app/engine/reconstruction-lab/hush-perturbation-bench.js` (repaired residue sensor, independence audit, full 5-stage Hush pipeline, graded ladder `G0..G6`, transformation-effect audit, independent 4-axis utility)
- `app/engine/reconstruction-lab/reconstruction-engine.js` (`DEF-07A` clean anchors, `DEF-03` live residue, comparable TF-IDF & Naive Bayes baselines, hardened frontier adapter + mock 3-arm harness)
- `app/engine/reconstruction-lab/open-candidate-reconstructor.js` (zero-pool $\Psi(X)$ lane + independent evaluator + 6 matched experiments)
- `app/engine/reconstruction-lab/philology-raw-relational.js` (raw relational extraction, direction/polarity flip controls, separate raw DAG, read-only Loom finite-channel audit)
- `app/engine/reconstruction-lab/forensic-statistics.js` (exact Clopper-Pearson, exact McNemar, degenerate bootstrap warning, hierarchical ancestry audit)
- `app/engine/reconstruction-lab/inquiry-reserve.js` (Latifa's 6 optional inquiries)
- `app/engine/reconstruction-lab/qualification-suite-v21.js` + `scripts/run-reconstruction-lab-qualification-v21.mjs` + `scripts/run-reconstruction-lab-isolated-operator.mjs`
- `app/wild-field/reconstruction-lab/{index.html,lab-ui.js,styles.css}` (Tab 2 Open-Candidate & V2.1 Campaign + Tab 7 External Salon Cryptographic Verifier)

**Canonical Non-Interference:** Zero modifications to canonical Safe Harbor, Hush, Holonomy Loom, Information Dome, Aperture, Flight, or Western Horizon source files.

---

## 4. Regression & Adversarial Integrity Verification

Executed cleanly across all 8 test suites (`32/32` tests in `npm run test:reconstruction-lab`):
- V2 baseline suites (`19/19` preserved passing).
- `tests/reconstruction-lab-v21-custody-and-digests.test.mjs` (custody ledger, defect register, dual-digest determinism across consecutive runs, exact forged `ARCHIVED` rejection in API + CLI exit 1, malformed/duplicate/reordered history rejection, leaked secret rejection, `parametersOpeningSecret`, two-phase submit/disclose, ECDSA P-256 verification + rogue-key rejection, L2 OS subprocess worker env/input leak rejection).
- `tests/reconstruction-lab-v21-open-and-philology.test.mjs` (`DEF-07A` clean stopwords, `DEF-03` live residue + order-sensitivity independence, full 5-stage Hush pipeline, mandatory transformation-effect rejection of `G0` & V2 no-op, zero-pool open-candidate prohibition + 6 matched experiments + subprocess execution, raw relational controls + Loom read-only audit + comparable baselines).
- `tests/reconstruction-lab-v21-frontier-stats-suite.test.mjs` (`DEF-11` exact Clopper-Pearson/McNemar/ancestry, `DEF-08` automated PII/key egress block + schema rejection + raw-vs-veto separation + mock 3-arm harness, `DEF-14` Latifa inquiry reserve + untouched Aperture hold, full custody-enforced V2.1 campaign + dual-digest determinism + L2 subprocess CLI).

---

## 5. Open-Candidate Property Reconstruction Capability & Limits (Section VI)

Measured strictly **without `candidatePool`** and with **zero credit for `DIRECTLY_OBSERVED` echoes** across 6 matched synthetic experiments (`QUALIFICATION_RECEIPT_V2_1.json`):
- **Supported Inferential Recovery (genuinely concealed, logically recoverable properties):** `15/15` (`100.00%`, exact 95% Clopper-Pearson CI `[0.781981, 1.000000]`) covering exact conservation-sum inversion (`tank_c = 370L`), authorized protocol threshold entailments (Tier-2 halt, barge closure, conservation quarantine, alkaline hazard), transitive dependency entailment (`Valve 4B -> Annex Cooling Manifold`), and forward-transform artifact signatures.
- **Set-Valued Ambiguity Coverage:** `100.00%` (`4/4` set-valued targets preserved finite compatible alternatives — e.g. Q2/Q3 calendar months, casefold vs natively lowercase, 2-unknown conservation sum `=70g` — without forcing unique picks).
- **Appropriate Uncertainty on Underdetermined Properties:** `14/14` (`100.00%`, one-sided 95% upper failure bound $p \le 0.192636$, `0` contradictory inferences, `0` unsupported specificity, `0` false reconstructions).
- **Explicit Architectural Limits:** Open-candidate inferential recovery holds strictly conditional on explicit, justified domain constraints in $B$ (conservation laws, protocol rules, entity dependencies). Where $B$ lacks constraints — e.g., on the full 5-stage Hush detached stub (`OPEN-EXP-05`) or destructive redaction (`OPEN-EXP-06`) — concealed domain facts remain honestly `UNRESOLVED`, and exact verbatim wording / original casing / unconstrained redacted IDs remain `NON_IDENTIFIABLE`.

---

## 6. Updated Hush Perturbation Instrumentation & Independent Utility (Section VIII)

- **Repaired Source-Residue Sensor Independence:** Across identical, word-reversed, clause-inverted, paraphrased, full-Hush-detached, and unrelated pairs, `source_residue_risk` exhibits Pearson $r = 0.704626$, Spearman $\rho = 0.695725$, $R^2 = 0.496498$ against lexical stem Jaccard — establishing `50.35%` residual variance as a **partially independent order-and-contiguous-run coordinate** rather than a pure lexical duplicate.
- **Full 5-Stage Inherited Hush Pipeline Empirical Finding (`G5_FULL_HUSH_DETACHED_PIPELINE`):** Running `buildMeaningPlan -> buildPayloadMap -> buildPayloadBindingMap -> buildRealizationPlan -> recomposeSyntaxCandidate(family='source-detached-brief')` read-only on `HD-HYD-1` yields `source_residue_risk = 0.104` (`status: 'detached'`), outputting:
  `"Start with the anchor: CASE-4109 / Annex / 2026-10-04. Then keep the claim narrow. CASE-4109 should stay with 2026-10-04."`
  Across all 9 hard benchmark items: `operational_identifier_preservation = 1.0000`, `propositional_concept_preservation = 0.0556`, `polarity_preservation = 0.4444`, `human_actionability_readability = 0.2500`. Meanwhile, `G4_SEMANTIC_PARAPHRASE_ANCHOR_STRIP` demonstrates the exact opposite anisotropic axis (`operational_identifier_preservation = 0.0000`, `propositional_concept_preservation = 1.0000`, `human_actionability_readability = 1.0000`).
- **Hush Claim Ceiling:** Unmodified and NOT advanced.

---

## 7. Independent Baseline Comparisons & Exact Statistics (Section IX)

All V2 corpora are quarantined (`fresh_blind_credit_granted = 0`). On the fresh hard same-domain V2.1 benchmark (`9` items across 3 domains × `5` nontrivial grades `G1..G5` = `45` trials per solver, `270/270` custody sessions verified, `6` L2 OS subprocess runs; `canonical_scientific_sha256 = 0ce7b4b57e958127feec3922cc09d00058a43e1bfa96d4515cfcf91a4af9880a`):

| Solver (Matched Admissible Evidence) | Exact Decision Accuracy | Multiclass Brier | Log Loss (bits) | 95% Exact Clopper-Pearson CI | Paired Exact McNemar vs Hybrid |
|---|---:|---:|---:|---:|---:|
| `hybrid-philological-anchor` (repaired closed baseline) | `97.78%` (`44/45`) | `0.116194` | `0.452575` | `[0.882296, 0.999438]` | — |
| `baseline-lexical-tfidf` | `93.33%` (`42/45`) | `0.140544` | `0.478260` | `[0.817316, 0.986035]` | `2 vs 0`, $p = 0.5000$ (n.s.) |
| `baseline-statistical-naive-bayes` | `93.33%` (`42/45`) | **`0.049529`** | **`0.158462`** | `[0.817316, 0.986035]` | `2 vs 0`, $p = 0.5000$ (n.s.) |
| `baseline-naive-stylometric` | `40.00%` (`18/45`) | `0.722444` | `2.540820` | `[0.256976, 0.556686]` | `26 vs 0`, $p < 10^{-6}$ |
| `baseline-prior-only` | `0.00%` (`0/45`) | `0.888889` | `3.169926` | `[0.000000, 0.078705]` | — |

**Critical Statistical & Ancestry Disclosures:**
- Against comparable lexical (`TF-IDF`) and statistical (`Naive Bayes`) baselines, the hybrid solver's accuracy advantage is only `+4.44pp` ($p = 0.50$, NOT statistically significant), while `Naive Bayes` achieves substantially lower Brier score (`0.0495` vs `0.1162`) and log loss (`0.1585` vs `0.4526` bits) on in-pool trials (at the cost of `2/2` false matches on unrelated negative controls where Hybrid & TF-IDF abstained cleanly).
- Hierarchical ancestry audit explicitly flags super-clustering (`raw_trial_count = 54`, `distinct_source_clusters = 9`, `distinct_contributors = 1`, `distinct_templates = 2`; Kish planning heuristic `DEFF = 3.5`, `n_eff = 15.43` — heuristic ONLY, NOT an inferential proof of independence).

---

## 8. Revised Scientific Claim Ladder

| Capability Domain | Maximum Defensible V2.1 Rung | Exact Ceiling & Remaining Requirement |
|---|---|---|
| Finite-world exact quotient & Aperture spectral inversion | **R5 (Controlled Mathematical Scope)** | Exact inside declared finite/linear forward models only |
| Repaired `hybrid-philological-anchor` | **R3 (Bounded Closed-Candidate Baseline)** | Downgraded from V2 R4; closed pool only; fails anchor-free paraphrase & twin collision |
| Open-candidate $\Psi(X)$ reconstructor | **R4 (Conditional Controlled Property Recovery)** | Holds strictly under declared authorized side constraints $B$; zero external blind credit yet |
| Raw-text relational philology + Read-only Loom audit | **R3–R4 (Controlled Relational / Synthetic Enumerated)** | Raw extraction honestly loses subtle non-orthographic DAG edges; Loom `empirical_credit = 0` |
| External blind / open-world reconstruction | **R0 (UNEARNED)** | Requires post-freeze external Salon challenges authored by Tawanna, O'Malley, Atilla |
| Hosted frontier comparison & Western Horizon | **HELD / UNEARNED** | Hosted API execution `HELD`; Golden Egg `UNEARNED`; canonical Aperture hold unchanged |

---

## 9. Reciprocal Salon Readiness (Section XII)

- Minimal participant SOP delivered at `docs/research/wild-field/reconstruction-lab/SALON_PARTICIPANT_SOP_V2_1.md` (zero concealed challenges generated on participants' behalf).
- End-to-end cryptographic verification (`verifySalonPacketIntegrity`), `parametersOpeningSecret`, two-phase multi-operator submissions, ECDSA P-256 signatures, OS subprocess operator isolation, and live browser External Packet Verifier (Tab 7) are all operational and regression-tested.
- Ready for voluntary fresh pilot challenges from Tawanna, O'Malley, and Atilla under `L3_CROSS_PARTY_OFFLINE_CUSTODY`, with `APERTURE / classification_replay_stability = HELD_NOT_YET_WITNESSED` remaining visibly displayed.

---

## 10. Frontier Comparison Readiness (Section X)

- `DEF-08` fully remediated and qualified locally via `runMockThreeArmFrontierComparison()`:
  - **Arm A (Deterministic Lab):** `4/4` correct decisions, `0` unsupported false claims.
  - **Arm B (Mock Frontier-Only):** `2/4` correct decisions, `2` unsupported false claims (overconfident guesses on absent target & observational twin).
  - **Arm C (Hybrid Mock + Deterministic Adjudicator):** `4/4` correct decisions, `0` unsupported false claims, `2` deterministic vetoes applied, **`all_raw_errors_preserved_separately = true`** (`raw_model_output` retains Arm B's exact hallucinated claims unconcealed).
- Live hosted frontier execution remains strictly **`HELD_PENDING_HUMAN_AUTHORIZATION`**.

---

## 11. Preserved Failures, Counterexamples & Unresolved Conditions

Every genuine failure discovered during V2.1 engineering is explicitly preserved (never concealed):
1. **`V21-FAIL-G4_SEMANTIC_PARAPHRASE_ANCHOR_STRIP-HD-HYD-1`:** `hybrid-philological-anchor` failed unique identification on `G4`-paraphrased `HD-HYD-1` (dropped to `SET_VALUED_RECOVERY`).
2. **`V21-NEG-FALSE-MATCH-NEG-TWIN-AMBIGUOUS-HYD`:** `hybrid-philological-anchor` falsely matched `HD-HYD-2` (`SEMANTIC_RECOVERY`) on an ambiguous hydraulic observational twin where both `baseline-lexical-tfidf` (`SET_VALUED_RECOVERY`) and `baseline-statistical-naive-bayes` (`ABSTENTION`) refused unique selection.
3. **`INQUIRY-6-ANCHOR-FREE-PARAPHRASE`:** Outside the ISO-date/ID template (`AF-01`), synonym paraphrase caused `hybrid-philological-anchor` to fail (`ABSTENTION`, `recovered: false`).
4. **`G6_DESTRUCTIVE_NB_SHORT_TOKEN_LEAK`:** Even under destructive length-$\ge 6$ redaction (`G6`), `baseline-statistical-naive-bayes` recovered `88.89%` (`8/9`) from surviving short function words (`after`, `near`, `with`, `before`, `zero`), proving naive length-based word redaction does not erase closed-pool linkage.
5. **`RAW_VS_SYMBOLIC_DAG_GAP`:** Raw-text philology extraction honestly recovers fewer directed genealogical edges than hand-annotated symbolic propositions when subtle editorial changes lack orthographic markers.
6. **Unresolved Holds:** `APERTURE / classification_replay_stability = HELD_NOT_YET_WITNESSED`, `HOSTED_FRONTIER = HELD_PENDING_HUMAN_AUTHORIZATION`, `FRESH_EXTERNAL_BLIND_QUALIFICATION = UNEARNED`, `OPEN_WORLD_RECONSTRUCTION = UNEARNED`, `GOLDEN_EGG = UNEARNED`.

---

## 12. Direct Answer to Latifa's V2.1 Question

> *Can the apparatus recover a genuinely concealed property of an unseen informational object without being supplied the object itself, while correctly recognizing every property for which its evidence remains insufficient?*

**Bounded Answer (Backed by Witnessed Evidence, Not Overclaim):**
- **Yes, conditionally, within formal constraint geometry:** Without receiving any candidate pool or the unseen artifact $X$ itself, `open-candidate-property-reconstructor` recovered `15/15` genuinely concealed properties (`95%` exact Clopper-Pearson `[0.782, 1.000]`) when admitted observations $Z$ combined with explicit authorized domain laws $B$ (conservation sums, threshold rules, directed topology, transform artifacts) logically entailed $\psi_i(X)$, while granting `0` inferential credit to directly observed echoes, preserving `4/4` set-valued ambiguous targets, and achieving `14/14` appropriate abstention/non-identifiability (`0` false reconstructions, $p_{\text{fail}} \le 0.193$ at 95% confidence) on observationally underdetermined targets.
- **No, whenever information is genuinely erased or unconstrained:** On the real 5-stage Hush detached stub (`OPEN-EXP-05`), destructive redaction (`OPEN-EXP-06`), and anchor-free prose outside declared laws (`INQUIRY-6`), concealed domain properties cannot be reconstructed and are honestly left `UNRESOLVED` / `NON_IDENTIFIABLE`.
- **And whether this bounded competency survives outside its designer's laboratory remains UNEARNED** until Tawanna, O'Malley, and Atilla administer fresh post-freeze challenges under `L3_CROSS_PARTY_OFFLINE_CUSTODY`.
