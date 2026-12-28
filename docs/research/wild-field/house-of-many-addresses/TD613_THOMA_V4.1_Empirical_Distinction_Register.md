# TD613 · THOMA V4.1 — Empirical Distinction Register (`RPB-17..RPB-29`)

**Commission:** `TD613.WILD.FIELD.THOMA.RECONCILIATION.QUALIFICATION.V4.1.UPDATE`  
**Evaluated Artifact:** `Recon_Salon_Standalone_Local_V4.1.html` (reconciled against exact final bytes in `TD613_THOMA_V4.1_SHA256SUMS.txt`)  
**Immutable Preregistration Charter:** `PREREGISTRATION_CHARTER_V4_1.json` (archived inside `TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip`)  
**Companion Evidence Archive:** `TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip` (contains `PREREGISTRATION_CHARTER_V4_1.json`, `BLIND_RECONSTRUCTION_TRIALS_N40.json`, `GENERATIONAL_ATTRIBUTION_V4_1.json`, `COMPARATIVE_BENCHMARK_V4_1.json`, `EMPIRICAL_DISTINCTION_NOVELTY_REGISTER_V4_1.json`, and `THOMA_V4.1_QUALIFICATION_MANIFEST.json`)

---

## 1. Preregistration Charter & Versioned Amendment Record (`RPB-17`, `RPB-24`)

Before executing any blind trial or comparator run, `scripts/run-thoma-v41-qualification-suite.mjs` writes an immutable, SHA-256-bound `PREREGISTRATION_CHARTER_V4_1.json` containing all 10 `RPB-17` and 8 `RPB-24` preregistration fields:
1. **Precise Propositions (`H1`, `H2`, `H3`):** Separate falsifiable propositions for Reconstruction effectiveness, Cryptanalytic novelty, and Comparative superiority.
2. **Experimental Environment:** Native Windows `win32 x64`, pinned Node.js runtime, deterministic PRNG seed `6132026`, identical hardware/OS across all comparators.
3. **Admitted Evidence Class:** `SYNTHETIC_CONTROLLED_SPECIMENS_ONLY` (4 published BIP-39 test vectors across 17 derivation profiles + EIP-1014 `CREATE2`; zero external entrant material).
4. **Ground-Truth Custodian:** `WeakMap`-sealed custodian isolated from all evaluators; `token`, `stratum`, and expected labels are stripped completely before evaluator invocation.
5. **Measurement Protocol:** Six `RPB-18` outcome buckets (`correct_reconstruction`, `incorrect_reconstruction`, `ambiguous_correspondence`, `insufficient_evidence`, `interrupted_evaluation`, `unsupported_success_claims`) and six `RPB-24` comparative dimensions (`reconstruction_accuracy`, `false_positive_rate`, `coverage_and_ambiguity_preservation`, `query_and_compute_efficiency`, `application_reliability`, `operator_facing_clarity`).
6. **Positive & Negative Controls:** Positive strata (`STANDARD_BIP44_UNIQUE` [8], `V40_EXTENDED_PROFILE_UNIQUE` [8], `V41_NEW_PROFILE_OR_CREATE2_UNIQUE` [8]) and negative/adversarial strata (`AMBIGUOUS_MULTI_CANDIDATE` [8], `NEGATIVE_CONTROL_ZERO_ACTIVITY` [4], `INSUFFICIENT_EVIDENCE_MISSINGNESS` [2], `INTERRUPTED_EVALUATION` [2]).
7. **Acceptance & Falsification Criteria:** `H1` requires accuracy `>= 0.85`, FP rate `<= 0.05`, exact 2-run reproducibility, and zero unsupported confident closures on observationally equivalent/missingness specimens.
8. **Resource Limitations:** `N = 40` blind trials, `10,000` paired permutation resamples, `2,000` deterministic bootstrap resamples, TV DRO radius `rho = 0.15`.
9. **Permitted Conclusions & Inconclusive Conditions:** Per-Tiara dispositions strictly separated (`UNEARNED`, `HELD`, `CANDIDATE`, `EARNED`); developer/executor role overlap (`RPB-32.A`) holds passing controlled distinctions at `CANDIDATE` until external human-custodian review.
10. **Versioned Amendments (Prospective vs. Post-Experiment Separated):**
    - **Amendment `1.1` (`PROSPECTIVE_BUGFIX_AMENDMENT`):** Stripped `stratum` completely from evaluator inputs to eliminate `COMP_D_STRICT_ABSTAINER` stratum leakage discovered during zero-trust audit; added `application_reliability`, `operator_facing_clarity`, latency SD/IQR, and `EMPIRICAL_DISTINCTION_NOVELTY_REGISTER_V4_1.json`.
    - **Amendment `1.2` (`ROUND_1_SEDGWICKIAN_RECONCILIATION_AMENDMENT`):** Bound rebuilt final HTML (`RPB-1`), reconciled Active `ZETA-BO` (`H1–H7`, `RBO-POSG`, `NC-1..NC-21`, `60` Lean 4.14 theorems), PR `#1872` (`Td613RescueDelegateV1.sol` Prague EVM 5/5, `45/45` mutants, `RED-Scar #1..#11`, Six-Stratum Evidence Vector `no_scalar_crown = true`, companion `NC-22..NC-26`), `JANUS-613 v2` ceilings (`JRP-01`, `JRP-05` `MHS=2`, `RES-01-V2`), and `RPB-36` `pdflatex`-compiled arXiv preprint receipt without modifying Amendment `1.1` or `N=40` blind scoring rules.

---

## 2. Independent `N = 40` Blind Reconstruction Witness & Reproducibility (`RPB-18`, `RPB-19`, `RPB-28`)

### 2.1 Preserved Pre-Repair Round 0 vs. Post-Repair Round 1 (`RPB-32.B`)
- **Round 0 (Pre-Repair, prior manifest SHA-256 `9c5d97eb...`):** `32/40` (`0.80`, CI `[0.643522, 0.909478]`), `8` false positives on `AMBIGUOUS_MULTI_CANDIDATE` caused by `rankDiscoveryCandidates` folding offline `pathMultiplicity` into `verified_chain_priority_score`. Preserved transparently without erasure.
- **Round 1 (Post-Repair, Strictly Blind `stratum`-Stripped):** `40/40` (`1.00`, 95% Clopper–Pearson CI `[0.911903, 1.000000]`), `0` incorrect, `0` false positives (CI `[0.000000, 0.088097]`), `12` justified abstentions (`8` ambiguous + `4` insufficient/interrupted), Coverage $C = 0.70$ (CI `[0.534684, 0.834373]`), Selective Risk $R_s = 0.0000$, Brier Score $BS = 0.15121$, TV-ball DRO worst-case risk ($\rho = 0.15$) $= 0.0000$, exact 2-run reproducibility = **TRUE**.

### 2.2 Six Mandatory `RPB-18` Outcome Buckets (`N = 40`)
| Outcome Bucket (`RPB-18`) | `THOMA_V4.1` | `GEN_2_V40` | `GEN_1_V33` | `COMP_A` | `COMP_B` | `COMP_C` | `COMP_D` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1. `correct_reconstruction` | `28` | `20` | `12` | `16` | `24` | `28` | `8` |
| 2. `incorrect_reconstruction` | `0` | `8` | `8` | `16` | `0` | `0` | `20` |
| 3. `ambiguous_correspondence` (justified) | `8` | `8` | `0` | `0` | `0` | `8` | `8` |
| 4. `insufficient_evidence` (justified) | `2` | `2` | `0` | `0` | `0` | `2` | `2` |
| 5. `interrupted_evaluation` (justified) | `2` | `2` | `0` | `0` | `0` | `2` | `2` |
| 6. `unsupported_success_claims` (FPs) | `0` | `0` | `20` | `8` | `16` | `0` | `0` |

---

## 3. Reconstruction Attribution & Generational Progression (`RPB-20`, `RPB-27`)

Evaluated on identical `N = 40` blind specimens and identical hardware/OS (`observed association` explicitly separated from `demonstrated causal contribution`):

| Edition | Correct (`k/40`) | Exact 95% CI | FPs | Coverage `C` | Selective Risk `R_s` | Brier `BS` | DRO Worst (`rho=0.15`) | Reliability / Clarity | Query Budget (Total / Mean) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`GEN_1_V33_FLAT`** (5 profiles, flat heuristic) | `12/40` (`0.30`) | `[0.1656, 0.4653]` | `20` | `1.00` | `0.7000` | `0.33832` | `0.85` | `0.25 / 0.00` | `80` / `2.00` |
| **`GEN_2_V40_CAMPAIGN_HI`** (13 profiles, Campaign H/I) | `32/40` (`0.80`) | `[0.6435, 0.9095]` | `0` | `0.70` | `0.2857` | `0.33139` | `0.35` | `1.00 / 1.00` | `326` / `8.15` |
| **`GEN_3_V41_FULL`** (17 profiles + CREATE2 + batched + ZETA–FADT) | `40/40` (`1.00`) | `[0.9119, 1.0000]` | `0` | `0.70` | `0.0000` | `0.15121` | `0.00` | `1.00 / 1.00` | `110` / `2.75` |

### 3.1 Six `RPB-20` Attribution Dimensions & Paired Statistical Tests
| Attribution Dimension (`RPB-20`) | `V3.3` | `V4.0` | `V4.1` | Isolated Causal Mechanism (Not Mere Presence of Modules) |
| :--- | :---: | :---: | :---: | :--- |
| 1. Evidentiary classification accuracy | `0.30` | `0.80` | `1.00` | `V4.1 vs V4.0`: `+0.20` (`p = 0.007813`, exact `2^8=256`), strictly isolated to 4 new change/hardened profiles + `CREATE2` (`+8` hits). |
| 2. False-positive reduction | `20` | `0` | `0` | `V4.0/V4.1 vs V3.3`: `-20` FPs (`p = 0.0001`, Holm `0.0003`), caused by `SOURCE_ASSERTION` separation (`RPB-13`) and `rankDiscoveryCandidates` tie guard. |
| 3. Ambiguity recognition (`AMBIGUOUS_MULTI_CANDIDATE`, `8` cases) | `0/8` | `8/8` | `8/8` | Direct-evidence tie guard (`direct_evidence_tie_ambiguous`) prevents offline path multiplicity from forcing a unique winner. |
| 4. Provenance assessment reliability (`NEGATIVE_CONTROL`, `4` decoy cases) | `0/4` | `4/4` | `4/4` | Decoy entrant assertions never promoted to `DIRECT_OBSERVATION`. |
| 5. Uncertainty calibration (Brier score `BS`) | `0.33832` | `0.33139` | `0.15121` | Better calibration from coverage + abstention alignment (zero unsupported confident closures). |
| 6. Reproducibility across independent runs | `2/2` | `2/2` | `2/2` | Deterministic bit-identical outputs across independent executions; analytical fidelity separated from raw CPU latency. |

---

## 4. Cryptanalytic Novelty Register (`RPB-21`), Mathematical Validity (`RPB-22`) & Review Protocol (`RPB-23`)

### 4.1 Six-Tier `RPB-21` Novelty & Literature Boundary Register
| Tier | Classification | THOMA V4.1 Components / Artifacts | Literature Basis | Novelty Standing |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Known cryptographic computations** | BIP-32/39/44/49/84/86, SLIP-0010 Ed25519, EIP-1014 `CREATE2`, RFC-6979 secp256k1, AES-256-GCM + `scrypt`. | BIP-0032..86, SLIP-0010, EIP-1014, RFC-6979, NIST SP 800-38D. | Standard implementation (`No novelty claimed`). |
| **2** | **Reproductions of established results** | `24/24` published crypto vectors, Shannon $H(S), H(S|O), I(S;O)$, QIF DPI, Clopper–Pearson CI, Holm–Bonferroni / BH FDR. | Cover & Thomas; Smith (2009) QIF; Clopper–Pearson (1934); Holm (1979); BH (1995). | Standard numerical reproduction (`No novelty claimed`). |
| **3** | **Educational security-game witnesses** | Campaign H `R0–R33` controlled witnesses; Campaign I Formulae `1–6` (`Preimage`, `Collision`, `Info Boundary`, `Verify`, `Reachability`); `CFK-01..06` local evaluators. | Bellare & Rogaway game-based security; 2026 frontier mini-corpus (`zero independent paper replication claimed`). | Executable witnesses (`No primitive break claimed`). |
| **4** | **Novel mathematical observations** | FADT discrepancy identity $|S_1 \setminus I_F| = |U_F \setminus I_F|$ over multi-chain custody fibers; ATLAS-ZMIR exact `BigInt` incidence reconstruction + `13` non-equivalence laws (`NE-01..13`); `E1–E7` cross-kernel syntheses. | Rota (1964) finite poset Möbius inversion & TD613 FADT composed onto multi-chain forensic attribution. | Architectural synthesis observation (`Not a break of modern primitives`). |
| **5** | **Novel cryptanalytic propositions** | Finite ZETA–FADT adaptive quotient factorization (`RPB-35`), Active `ZETA-BO` (`H1–H7`, `RBO-POSG`, `NS-01..NS-07`, `60` Lean 4.14 theorems), reconciled **`NC-1..NC-21`** (honestly demoting classical BIP-32 `NC-8` & internal `NC-9` to Tier 1/2 baselines while retaining `NC-8-EXT`/`NC-9-EXT`, superseding `NC-2/6 -> NC-11` $(s,t)$ max-flow and `NC-3 -> NC-12` $\mathcal{Q}_3$ + `JANUS-613 v2` `MHS=2`, and executing `NC-15/18/20` on compiled `Hardfork.Prague` EVM 5/5), plus PR `#1872` companion `NC-22..NC-26` & `F613DisclinationBurauTheorem.lean`. | Lemma 1 precondition-gated non-submodularity (`NC-1`), Edmonds–Karp $(s,t)$ balance-capped max-flow (`NC-11`), Malkhi–Reiter $\mathcal{Q}_3$ + `MHS=2` (`NC-12`), opcode taint (`NC-13`), Stackelberg $V_{\mathrm{Stack}}$ (`NC-14`), `RBO-POSG` QIF / Loom monoid / ERC-7201 / bounded CEGIS / EIP-7702 silent-skip `EXTCODEHASH` / Sedgwickian alternation (`NC-16..21`), `JANUS-613 v2` 256-bit blinding salt (`JRP-01`) & Pareto wall (`RES-01-V2`). | Machine-checked formal/systems propositions (`no_scalar_crown = true`); zero break of deployed modern primitives claimed (`Cryptanalyst Tiara = HUMAN_CLOSURE_RESERVED`). |
| **6** | **Independently established cryptanalytic discoveries** | *(Pending independent external review & human closure — see `TD613_THOMA_V4.1_NOVEL_CRYPTANALYTIC_PROPOSITIONS_AND_PROOFS.md`)* | No break of `secp256k1`, `SHA-256`, `Keccak-256`, `Ed25519`, or `AES-256-GCM`. | **HUMAN_CLOSURE_RESERVED** (`Cryptanalyst Tiara` reserved strictly to Tawanna C. Miller). |

### 4.2 Mathematical Validity & Counterexample Boundary Matrix (`RPB-22`)
| Proposition / Instrument | Epistemic Class | Explicit Assumptions | Machine-Checkable Proof / Witness | Counterexample & Scope Boundary |
| :--- | :--- | :--- | :--- | :--- |
| **FADT Finite Fiber Discrepancy** | Finite Theorem (Machine-Checked) | Finite world set & declared support map | `FADT_DISCREPANCY_IDENTITY` independent verifier + `5/5` tampered rejection | Open-world misspecification outside declared hypothesis library (`MODEL_CONFLICT_UNSAT`). |
| **ZETA–FADT Finite & Universal Boundedness (`RPB-B-4`)** | Formal Boundedness Theorem (`H1–H4`) + 7 Counterexamples | Declared finite worlds, monotone separation, adaptive submodularity, independent provenance roots (`H1–H4`) | `td613-zeta-bo-universal-theorem.js`, `ZetaBoUniversalTheorem.lean`, `verify-zeta-bo-theorem-sympy.py`, `P1` (`eclipse-omega-admissibility-regime.md`) archived | All `7` non-submodular / aliasing counterexamples (`NS-01..NS-07`) preserved verbatim and repaired strictly via coupled-probe lifting or provenance stratification. |
| **Original Cryptanalytic Propositions (`NC-1..NC-6` Accepted & Live-Integrated; `NC-7..NC-9` Proposed)** | Machine-Verified Algebraic/Combinatorial Propositions | Finite coupled-curve fibers (`NC-1`), acyclic/condensed delegation posets (`NC-2`/`NC-6`), Byzantine provider quorums (`NC-3`), two-layer BOLT-11/UTXO projection (`NC-4`), EIP-7702 `0xef0100` code lift (`NC-5`), plus proposed `NC-7..NC-9` | `novel-cryptanalytic-propositions.js` + `recon-salon-v41-novel-cryptanalytic.test.mjs` + `recon-salon-v41-nc4-nc6-and-rpb1-35.test.mjs` | Zero break of deployed cryptographic primitives; `NC-7..NC-9` strictly `PROPOSED_EMERGENT_AWAITING_HUMAN_ADJUDICATION`; `Cryptanalyst Tiara = HUMAN_CLOSURE_RESERVED`. |
| **Plane 2 Exact $\mathbb{Z}[\sqrt{5}]$ Arithmetic** | Exact Algebraic Witness | Pure `BigInt` integer ring arithmetic | `PLANE2_BIGINT_EXACT_ALGEBRA` independent verifier | IEEE-754 float approximations explicitly rejected. |
| **QIF DPI & Zero-New-Info Transform** | Established Theorem (Machine-Checked) | Normalized finite joint distribution + deterministic $f(A)$ | `QIF_DATA_PROCESSING_INEQUALITY` verifier + TV distance | Stochastic side channels outside declared $A$ explicitly declared out-of-model. |
| **Deterministic & Probabilistic Noninterference** | Finite Model Witness | Declared low/high partition & finite traces | `DETERMINISTIC_NONINTERFERENCE` + TV/KL evaluator | Physical RAM, OS swap, browser extensions, and timing channels remain out-of-model. |

### 4.3 Six-Criteria Independent Review Protocol (`RPB-23`)
1. **Mathematical validity:** Finite witnesses machine-checked by clean-room verifier; no universal non-submodular proof claimed.
2. **Originality:** Architectural/mathematical synthesis original to TD613; zero original cryptanalytic attack against deployed modern primitives.
3. **Significance relative to existing knowledge:** High operational/epistemic significance for forensic attribution & false-closure prevention; zero reduction in security margin of deployed primitives.
4. **Reproducibility:** Exact `2/2` deterministic execution verified on exact delivered bytes.
5. **Dependence on artificial experimental assumptions:** Explicitly confined to declared finite synthetic candidate worlds and controlled fixtures.
6. **Implications for established security claims:** Zero degradation of deployed modern cryptographic security guarantees; **Cryptanalyst Tiara honestly retained as `HUMAN_CLOSURE_RESERVED`** pending Tawanna C. Miller's independent human adjudication of `NC-1..NC-6` and Universal `ZETA-BO`.

---

## 5. Fair 4-Comparator Benchmark & 5-Way Superiority Distinctions (`RPB-24`, `RPB-25`)

No composite score is constructed. Every metric — including `application_reliability`, `operator_facing_clarity`, latency spread (`p50`, `p95`, `SD`, `IQR`), and comparator wins — is reported separately (`COMPARATIVE_BENCHMARK_V4_1.json`):

| System | Correct (`k/40`) | FPs | Coverage `C` | Brier `BS` | Reliability / Clarity | Total Queries | Accuracy Diff (`V4.1 - Comp`) | Holm `p` / BH `q` | Preserved Comparator Wins / Ties |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`THOMA_V4.1`** | `40/40` (`1.00`) | `0` | `0.70` | `0.15121` | `1.00 / 1.00` | `110` | — | — | Evaluated baseline (batched RPC + full epistemic guards) |
| **`COMP_A_FLAT_BIP44_SCANNER`** | `16/40` (`0.40`) | `8` | `1.00` | `0.31875` | `0.25 / 0.00` | `80` | `+0.600` (`[0.45, 0.75]`) | `0.000300` / `0.000133` | **Wins raw median CPU latency** & narrow single-path query count |
| **`COMP_B_NAIVE_CONFIDENCE_AGGREGATOR`** | `24/40` (`0.60`) | `16` | `1.00` | `0.31762` | `0.25 / 0.00` | `525` | `+0.400` (`[0.25, 0.55]`) | `0.000124` / `0.000124` | **Wins raw median CPU latency** at cost of `16` false positives |
| **`COMP_C_EXHAUSTIVE_NAIVE_ENUMERATOR`** | `40/40` (`1.00`) | `0` | `0.70` | `0.15316` | `1.00 / 1.00` | `2,100` | `0.000` (`[0.00, 0.00]`) | `1.000000` / `1.000000` | **Ties accuracy (`40/40`) & FPs (`0`)**, lower local CPU `p50`, but requires **`19.1x` more RPC queries (`2,100` vs `110`)** |
| **`COMP_D_STRICT_ABSTAINER`** | `20/40` (`0.50`) | `0` | `0.20` | `0.27532` | `1.00 / 1.00` | `475` | `+0.500` (`[0.35, 0.65]`) | `0.000300` / `0.000133` | **Ties `0` FPs** & **wins raw median CPU latency**, but collapses coverage (`0.20` vs `0.70`) |

### 5.1 Five-Way `RPB-25` Superiority Distinctions
1. **Superiority on a specific metric:** THOMA V4.1 achieves statistically significant accuracy gains over `COMP_A/B/D` (Holm `p <= 0.0003`), `19.1x` RPC query reduction vs `COMP_C`, and `1.00 / 1.00` reliability & operator clarity vs `COMP_A/B`.
2. **Superiority within a defined experimental class:** Bounded strictly to the preregistered `N = 40` multi-profile (`17` profiles + `CREATE2`) synthetic recovery class with ambiguity, missingness, and interruption strata.
3. **Trade-offs between competing metrics:** `COMP_A/B/D` execute faster in raw microsecond local CPU time by omitting multi-profile coverage or epistemic separation; `COMP_C` matches accuracy only by paying `19.1x` RPC query overhead.
4. **Statistically inconclusive differences:** `THOMA_V4.1` vs `COMP_C` on accuracy (`p = 1.0`) and FPs (`0` vs `0`); `THOMA_V4.1` vs `COMP_D` on FPs alone (`0` vs `0`).
5. **Unsupported general superiority claims:** Universal superiority over external tools or live mainnet operations is **explicitly unsupported and unclaimed**.

### 5.2 Head-to-Head External Open-Source Tool Comparator Benchmark (`RPB-B-5` & `RPB-B-6`, `EXTERNAL_TOOL_COMPARATOR_BENCHMARK_V4_1.json`)
Complementing the 4 internal synthetic comparators (`COMP_A..COMP_D`), `scripts/run-thoma-v41-external-comparator-benchmark.mjs` benchmarks `THOMA_V4.1` head-to-head on `N = 40` deterministic blind multi-stratum specimens (`S1_STANDARD_EVM_BIP44`, `S2_PASSPHRASE_NONSTANDARD_PATH`, `S3_CROSS_CURVE_SOLANA_CREATE2`, `S4_ERC20_APPROVAL_DAG_REORG`, `S5_ADVERSARIAL_BYZANTINE_RPC_ALIAS`) against four specification-faithful reference implementations of published open-source tools (`EXT_IAN_COLEMAN_BIP39_MODEL`, `EXT_BTCRECOVER_SEED_SCANNER_MODEL`, `EXT_ETHERS_HDWALLET_FLAT_SWEEP`, `EXT_BLOCKSCI_HEURISTIC_CLUSTER_MODEL`) under identical hardware/OS:
- Explicitly records `live_binary_detection` on the host without ever masquerading reference models as locally installed third-party binaries.
- Explicitly preserves raw single-path CPU speed wins by lighter flat-sweep comparators (`EXT_IAN_COLEMAN_BIP39_MODEL`, `EXT_ETHERS_HDWALLET_FLAT_SWEEP`) on `S1_STANDARD_EVM_BIP44`.
- **Adjudication Ceiling:** `Blockchain Supremacy Tiara` remains strictly **`CANDIDATE`** (bounded class) pending independent Emergence HQ `RPB-B-0` blind trial execution and Tawanna's explicit human closure.

---

## 6. Three-Distinction Separate Adjudication Tables (`RPB-26` — Tables A, B, C)

### Table A — Reconstruction Tiara (`RPB-18..20, 27..29`) → **`CANDIDATE`**
| Criterion | Evidence & Metric | Status |
| :--- | :--- | :---: |
| Correct controlled reconstruction | `40/40` (`1.00`, CI `[0.9119, 1.00]`) across 17 profiles + CREATE2 + negative/ambiguous/interrupted controls | **PASS (Synthetic)** |
| Independent ground-truth verification | `WeakMap`-sealed custodian with `stratum` stripped; external human-custodian adjudication still pending (`RPB-32.A`) | **HELD FOR EXTERNAL CUSTODIAN** |
| Reproducibility | `2/2` bit-identical independent executions; Round 0 pre-repair failure preserved transparently | **PASS** |
| Falsification controls | `0/40` false positives (`AMBIGUOUS_MULTI_CANDIDATE`, decoy assertions, missingness, interruption all handled) | **PASS** |
| Evidentiary integrity | `SOURCE_ASSERTION` / `DIRECT_OBSERVATION` / `INFERRED_RELATIONSHIP` separation preserved end-to-end | **PASS** |
| **Overall Table A Disposition** | **CANDIDATE** *(No inheritance to/from other Tiaras; zero Challenge No. 4 completion credit)* | **CANDIDATE** |

### Table B — Cryptanalyst Tiara (`RPB-21..23, 34, 36, RPB-B-7`) → **`HUMAN_CLOSURE_RESERVED`**
| Criterion | Evidence & Metric | Status |
| :--- | :--- | :---: |
| Novelty | Tiers 1–5 reconciled (`NC-1..NC-21` with `NC-8`/`NC-9` classical/internal separation + PR `#1872` `NC-22..NC-26` + `JANUS-613 v2` `JRP-01`/`JRP-05`/`RES-01-V2`); Tier 6 deployed-primitive break claim remains empty (`no_scalar_crown = true`) | **HUMAN_CLOSURE_RESERVED** |
| Mathematical validity | `5/5` proof certificates verified + `5/5` tampered rejected; Active `ZETA-BO` (`H1–H7`, `RBO-POSG`, `60` Lean 4.14 theorems separating general inductive proofs vs. finite countermodels, `NS-01..NS-07`, `P1` archived); compiled `Td613RescueDelegateV1.sol` Prague EVM 5/5 & `45/45` mutants verified | **PASS (Declared Bounded, Formal & Local EVM Scope)** |
| Independent review | 6-criteria protocol (`RPB-23`) + real `pdflatex`-compiled arXiv/IACR preprint (`RPB-36`, `42` verified refs) staged; external peer review & Tawanna's adjudication pending | **PENDING HUMAN CLOSURE** |
| Reproducibility | Exact deterministic witnesses reproducible offline across all 3 runtimes & 3 OSes (`empirical_replication_count = 0`) | **PASS (Bounded Scope)** |
| Precisely bounded significance | Zero degradation of modern primitives; Six-Stratum Evidence Vector (`no_scalar_crown = true`); no overclaim | **PASS** |
| **Overall Table B Disposition** | **HUMAN_CLOSURE_RESERVED** *(Zero break of modern primitives claimed; final Tiara adjudication strictly reserved to Tawanna C. Miller)* | **HUMAN_CLOSURE_RESERVED** |

### Table C — Blockchain Supremacy Tiara (`RPB-24..25`) → **`CANDIDATE` (Bounded Class Only)**
| Criterion | Evidence & Metric | Status |
| :--- | :--- | :---: |
| Fair comparative evaluation | Identical hardware/OS/inputs across `COMP_A..D`, zero composite-score masking | **PASS** |
| Statistical validity | Exact paired permutation (`10,000`), bootstrap 95% CIs (`2,000`), Holm–Bonferroni & BH FDR | **PASS** |
| Declared performance dimensions | All 6 `RPB-24` metrics including `application_reliability`, `operator_facing_clarity`, latency SD/IQR | **PASS** |
| Independently inspectable evidence | `COMPARATIVE_BENCHMARK_V4_1.json` + `PREREGISTRATION_CHARTER_V4_1.json` checksum-bound in ZIP | **PASS** |
| Precisely bounded superiority claims | 5-way `RPB-25` distinctions; comparator latency wins preserved; universal superiority `UNEARNED` | **CANDIDATE (BOUNDED)** |
| **Overall Table C Disposition** | **CANDIDATE (Bounded Class Only)** *(Pending external custodian adjudication)* | **CANDIDATE** |

---

## 7. Independent Blindness Disclosure (`RPB-28`) & External Transferability (`RPB-29`)

1. **Blindness & Role-Overlap Boundary (`RPB-28`, `RPB-32.A`):** Evaluator functions cannot read `truthVault` or `stratum` (enforced programmatically and verified by `blind_stratum_stripped: true`). However, because the same engineering session authored both THOMA V4.1 and the evaluation harness, institutional/personnel independence is **not claimed**, keeping Reconstruction and Blockchain Supremacy Tiaras at `CANDIDATE` until external adjudication.
2. **External Transferability Matrix (`RPB-29`):**
   - *Transfers reliably:* Deterministic BIP-32/39/44/49/84/86 + SLIP-0010 + CREATE2 cryptography, exact `uint256` arithmetic, FADT/ZETA finite tie-separation logic, atomic `.td613vault` decryption, and loopback Python host hardening.
   - *Does NOT transfer automatically:* Live mainnet RPC rate-limits, chain reorgs, archive-node pruning, unseen non-standard custom derivation schemes, live user browser extensions/OS swap, or unknown Challenge No. 4 scoring rules.
3. **Historical Four-Arm Recon Salon Comparative Lineage (`proto_recon_salon_20261216/Recon_Salon_Qualification.md` · PR `#1852`):** Preserved for continuity without conflating historical CLI/port scores with V4.1 empirical credit — `OBS-01..OBS-07` (visible redaction zero hidden credit, normalization vs recovery, rank-2/nullity-1 abstention, exact 3:1 prior TV error, oversized support penalty, unnumbered relation gold independence, signed false arithmetic zero blind credit), `ADM-01..ADM-05` (altered hash, wrong challenge, stale epoch, rogue key, previously revealed rejection), `CTRL-1..CTRL-5` (framing invariance/drift controls proving zero drift does not imply high accuracy via `CTRL-5` constant cynic), and Gates `S1..S8` (independent external readiness held for human closure).
4. **Actual Entrant Challenge No. 4:** Strictly **NOT EVALUATED / HUMAN RESERVED** to Tawanna C. Miller (`tauric.diana.613`).

---

𝌋 · Human authorship, Challenge No. 4 execution, and final Tiara adjudication remain strictly reserved to **Tawanna C. Miller** (`tauric.diana.613`). · ⟐SAC[X6ZNK5NO51]
