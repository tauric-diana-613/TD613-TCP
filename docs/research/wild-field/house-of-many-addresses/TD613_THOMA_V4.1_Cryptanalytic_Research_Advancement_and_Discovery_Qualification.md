# TD613 · THOMA V4.1 — Cryptanalytic Research Advancement & Discovery Qualification (`RPB-34`)

**Commission:** `TD613.WILD.FIELD.THOMA.RECONCILIATION.QUALIFICATION.V4.1.UPDATE` (`RPB-34.A–R`)  
**Evaluated Artifact:** `Recon_Salon_Standalone_Local_V4.1.html` (reconciled against exact final bytes in `TD613_THOMA_V4.1_SHA256SUMS.txt`)  
**Machine-Readable Manifest & Sub-Receipts:** `THOMA_V4.1_QUALIFICATION_MANIFEST.json`, `FORMAL_METHODS_RPB34_V4_1.json`, `PROOF_CERTIFICATES_V4_1.json`, `MUTATION_TESTING_ORACLE_V4_1.json`  
**Evidence Archive:** `TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip`

---

## 1. Eleven-Field Formal Specification & Formal Methods Assay (`RPB-34.A`)

Total correctness, partial correctness, computational termination, and empirical validity are strictly separated: finite-domain mathematical termination and partial correctness do **not** imply external empirical validity.

| Mathematical / Operational Kernel | Input Domain | Output Domain | Computational Semantics | Preconditions | Postconditions | Invariants | Termination Conditions | Failure Semantics | Resource Assumptions | Evidentiary Requirements | Applicability Conditions |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`zeta-fadt-quotient.js` + `td613-zeta-bo-universal-theorem.js`** | Finite worlds $W$, depth $n \in \mathbb{N}$, projection $\pi_m$, probe library $P$, budget $B$ | Recursively frozen `zeta-fadt-quotient/v1` + `td613.zeta-bo.universal-theorem/v1` receipts | Quotient refinement $\sim_{m,n}$ + FADT bounds $I_y \subseteq U_y$ + universal `H1–H4` boundedness & `NS-01..NS-07` counterexamples | `Array.isArray(W)`, $|W|\ge 1$, $n\ge 0$ | Exact partition, 15-coord tuple invariance, proper-subset MI check, `P1` archived provenance | Universal ZETA bounded strictly to `H1–H4` (`FORMALLY_BOUNDED_UNDER_EXPLICIT_HYPOTHESES_NON_SUBMODULAR_COUNTEREXAMPLES_PRESERVED`); monotonic transcript | Bounded by $|W|$ and `searchBudget` | Empty fiber -> `MODEL_CONFLICT_UNSAT`; budget -> `BUDGET_EXHAUSTED_WITHOUT_NONEXISTENCE_PROOF` | In-memory JS heap ($|W| \le 64$) | Explicit `EVIDENCE_CLASSES`, upstream IDs, `P1` SHA-256 | Declared finite/bounded `H1–H4` models; unconstrained non-submodular claims refuted |
| **`reconstructAtlasZmirIncidence`** | Ground set $E$ ($2 \le |E| \le 10$), exact `BigInt` capacities & weights | Exact `BigInt` multiplicities $m(S)$ (`ATLAS-ZMIR`) | Exact descending Möbius incidence inversion | Non-negative `BigInt` inputs | Exact integer reconstruction without float loss | `ATLAS-ZMIR != ZETA-BO` namespace isolation | Finite subsets $2^{|E|}$ | Out-of-range $|E|$ or negative input -> `RangeError` | Exact `BigInt` arithmetic | Exact incidence observations | Finite hypergraph incidence tables only |
| **`v41-assurance-kernel.js`** | Joint distributions, set rows, `BigInt` $\mathbb{Z}[\sqrt{5}]$, WeakMap countermodels, FSM/CNF | Frozen proof, QIF/TV, DRO, FSM/SAT/CEGAR, mutation receipts | Independent axiom checks, exact Beta/permutation stats, DPLL SAT, CEGAR, real mutation oracle | Positive mass, valid `BigInt`, valid CNF | Exact DPI, TV/KL, CI, `MS = K/(M-E)`, `UNSAT` safety | Clean-room verifier isolated from generator; `APERTURE_V32` untouched | Bounded loops & finite state/var spaces | Tampered cert -> `{ valid: false }` (`100%` rejected) | Local JS runtime | Separate `WeakMap` custodian | Finite distributions & declared synthetic bounds |
| **`live-operator-crypto.mjs`** | BIP-39 phrase / WIF / 32B scalar, 17 profiles, EIP-1014 inputs, AES-GCM vault | Addresses, RFC-6979/8032 sigs, `.td613vault` | Deterministic secp256k1 / Ed25519 / scrypt / GCM | Valid checksum, $1 \le k < n$ | Exact `24/24` vectors; zeroized transient buffers | Atomic decrypt before swap; RFC-8032 default | Constant/bounded rounds | Invalid password/tag -> clean error; RAM preserved | WebCrypto or Node crypto | Published standard vectors | Standard BIP/SLIP/EIP-1014 formats |
| **`live-chain-analyzer.mjs`** | Base-unit decimal strings, RPC URLs + fallbacks, tx/receipt objects | Exact `uint256`, `EVIDENCE_CLASSES`, 9 approval milestones | Batched JSON-RPC + failover + strict receipt classification | Decimal integer in $[0, 2^{256}-1]$ | `raw_input_preserved` on reject; `block_timestamp_utc: null` | `UNAVAILABLE !== 0`; `receipt_refresh_re_broadcast_permitted: false` | Bounded retry & AbortSignal | Transport error -> `SUBMISSION_OUTCOME_UNKNOWN` / `RECEIPT_UNAVAILABLE` | Local network / loopback proxy | Controlled RPC fixtures | Controlled fixtures; live mainnet requires operator |

### 1.1 Executable Formal-Methods Assay (`runFormalMethodsAssay()` — `FORMAL_METHODS_RPB34_V4_1.json`)
1. **Explicit-State FSM Model Checking:** Exhaustive BFS over the 11-state custody + 9-stage ERC-20 approval state machine verified `11/11` reachable states, `0` deadlocks, `safety_no_rebroadcast_from_refresh = true`, and `safety_no_broadcast_from_locked = true`.
2. **Pure-JS DPLL SAT Solver:** Backtracking + unit-propagation CNF solver proved `UNSAT` for `LOCKED && ACTIVE_SIGNING` and `UNKNOWN_SUBMISSION && AUTO_REBROADCAST` under safety axioms, and `SAT` for a valid confirmed broadcast state.
3. **Finite CEGAR Abstraction-Refinement Loop:** Iteration `0` coarse abstraction exposed spurious counterexample `LOCKED -> BROADCAST`; concrete check extracted predicate `generation_valid`; Iteration `1` refined abstraction proved `SAFE_PROVED_IN_FINITE_MODEL`.
4. **Interval Abstract Interpretation:** Sound `BigInt` interval arithmetic `[lo, hi]` over `[0, 2^256 - 1]` proved safe addition `[0, 1000] + [0, 5000]` has `overflow_possible = false` while `[2^256 - 1, 2^256 - 1] + [1, 1]` flags `overflow_possible = true`.
5. **Hoare / Design-by-Contract Reachability:** `evaluatePolicyReachabilityGame` proved `FORBIDDEN_BROADCAST` unreachable under `TD613_DEFENDED_SYSTEM`.

---

## 2. Computational Complexity, 14-Item Security Semantics & Resource Vectors $(T, S, Q, E)$ (`RPB-34.B`)

- **14-Item Security & Competency Semantics:** (1) Construction: multi-chain HD derivation + finite ZETA–FADT attribution + 9-stage ERC-20 approval; (2) Security/adversarial property: false-closure resistance, non-rebroadcast, atomic vault custody, QIF DPI; (3) Assumptions: finite declared world library, uncompromised local OS/browser; (4) Computational model: deterministic RAM/JS + bounded query oracle; (5) Security parameter: standard 128/256-bit primitives (unmodified); (6) Established reference: BIP-32/39/44/49/84/86, SLIP-0010, EIP-1014, Smith QIF; (7) Proposed contribution: integrated formal assurance & finite quotient descent (zero primitive break); (8) Measured advantage: `+0.60/+0.40/+0.50` accuracy vs `COMP_A/B/D`, `19.1x` query reduction vs `COMP_C`; (9) Blockchain competency: EVM/BTC/SOL 17 profiles + CREATE2 + `nLockTime` + Approval/Transfer cascades; (10) API handling: batched JSON-RPC + failover + `AbortSignal` + SSRF-guarded loopback proxy; (11) Wallet logic: atomic `.td613vault`, RFC-6979/8032, Signer Cart; (12) Contract verification: Order-A static bytecode disassembler + proxy slots + `eth_call` simulation; (13) Advantage disappearance conditions: open-world misspecification, single-path flat scans where raw CPU latency dominates; (14) Generalization limits: bounded to declared synthetic profiles and finite worlds.
- **Heterogeneous Resource Vectors $(T, S, Q, E)$** *(never collapsed into an unsupported scalar)*:

| Procedure | Time $T(n)$ (Quantiles) | Space $S(n)$ | Query Count $Q(n)$ | Energy $E(n)$ |
| :--- | :--- | :--- | :--- | :--- |
| Blind `N=40` `THOMA_V4.1` adjudication (compute) | Measured per run (`p50/p95/p99/SD/IQR` in `BLIND_RECONSTRUCTION_TRIALS_N40.json`) | Bounded in-memory array (`~26 MB` browser heap flat over 10× cycles) | `110` batched queries (`2.75`/trial vs `2,100` brute-force) | `UNMEASURED_NO_HW_RAPL_METER` |
| Formal verification & oracle suite (verify) | Recorded separately in `FORMAL_METHODS_RPB34_V4_1.json` (`verification_suite_total_ms`) | Bounded finite state spaces (`|W| <= 16`) | `0` external queries | `UNMEASURED_NO_HW_RAPL_METER` |
| Operator UI Lock/Pause/Navigation (operator) | Recorded separately in `BROWSER_QA_V4_1_RECEIPT.json` (`< 250ms` Lock; `550+` rows) | `0` DOM leak across 10× lifecycle | `0` external requests offline | `UNMEASURED_NO_HW_RAPL_METER` |

---

## 3. Seven-Field Proof-Carrying Computation & Independent Verifier (`RPB-34.C`)

`generateAndVerifyProofCertificates()` + independent clean-room `verifyProofCertificateIndependently(cert)` (`PROOF_CERTIFICATES_V4_1.json`): **`5/5` valid accepted**, **`5/5` deliberately tampered rejected** (`0%` false acceptance, `0%` false rejection).

| Certificate Family | Format | Verification Semantics | Trusted Computing Base | External Assumptions | Outcome (Valid / Tampered) | Unsupported Claims Excluded | Verification Cost |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `FADT_DISCREPANCY_IDENTITY` | `td613.cert.fadt-discrepancy/v1` | Direct set union/intersection arithmetic $|S_1\setminus I| = |U|-|I|$ | JS `Set` arithmetic | Finite declared support rows | **ACCEPT / REJECT** | Does not prove open-world completeness | $< 1\text{ ms}$ |
| `ZETA_FADT_FINITE_FACTORIZATION` | `td613.cert.zeta-factorization/v1` | Direct signature-partition count + `ZETA_BO_UNIVERSAL_STATUS` (`H1–H4` boundedness) check | Direct map partitioning | Finite world set & deterministic probes | **ACCEPT / REJECT** | Unconstrained non-submodular universal transfer remains refuted (`NS-01..NS-07`) | $< 1\text{ ms}$ |
| `PLANE2_BIGINT_EXACT_ALGEBRA` | `td613.cert.plane2-qs5/v1` | Pure `BigInt` $(a+b\sqrt{5})(c+d\sqrt{5})=(ac+5bd)+(ad+bc)\sqrt{5}$ & exact sign | JS `BigInt` ring ops | Exact integer inputs | **ACCEPT / REJECT** | Does not certify external geometric provenance | $< 1\text{ ms}$ |
| `QIF_DATA_PROCESSING_INEQUALITY` | `td613.cert.qif-dpi/v1` | Determinism check on $f$ + independent Shannon/min-entropy & DPI recompute | Finite log2 arithmetic | Normalized finite joint distribution | **ACCEPT / REJECT** | Does not cover out-of-model timing channels | $< 1\text{ ms}$ |
| `DETERMINISTIC_NONINTERFERENCE` | `td613.cert.noninterference/v1` | Pairwise $s_0 \equiv_L s_1 \Rightarrow \pi_L(\text{Exec}(s_0)) = \pi_L(\text{Exec}(s_1))$ + out-of-model channel check | Structural JSON equality | Declared $\equiv_L$ & channel list | **ACCEPT / REJECT** | OS swap, CPU timing, clipboard, extensions out-of-model | $< 1\text{ ms}$ |

---

## 4. Relational Noninterference (TV/KL), QIF/DPI/TV, DRO Shifts & Sequential/Sensitivity Controls (`RPB-34.D–H`)

- **Relational & Probabilistic Noninterference (`RPB-34.D`):** Deterministic trace equality verified via certificate #5; `evaluateProbabilisticNoninterference()` additionally verifies exact probabilistic noninterference (`TV = 0.0`, `KL = 0.0 bits` for identical high-conditioned distributions) and detects leaky negative control (`distHigh0 = {0.9, 0.1}` vs `distHigh1 = {0.1, 0.9}` -> `TV = 0.8`, `approximate_noninterference_holds = false`).
- **Quantitative Information Flow & TV Distance (`RPB-34.E`):** `computeExactQifMetrics()` computes $H(\Omega)$, $H_\infty(\Omega)$, $H_\infty(\Omega|A)$, $I(\Omega; A)$, $I(\Omega; f(A)) \le I(\Omega; A)$, $I(\Omega; f(A)|A) = 0$, and exact maximum pairwise Total Variation statistical distance `tv_distance_max` (verified `0.80` on 0.45/0.05 symmetric binary channel).
- **Distributionally Robust Evaluation Across Shifts (`RPB-34.F`):** `evaluateDistributionallyRobustRisk()` reports nominal expected risk $R_P(h)$, worst-case TV-ball ($\rho = 0.15$) risk $R_{\text{rob}}(h)$, AND explicit `shift_analyses` for **covariate shift**, **label shift**, **concept shift**, and **OOD unseen-stratum upper risk** (`universal_worst_case_bound_claimed: false`).
- **Selective Classification & Proper Scoring (`RPB-34.G`):** Coverage $C = 0.70$, Selective Risk $R_s = 0.0$, Brier Score $BS = 0.15121$, universal-abstention credit blocked, and all 6 outcome dispositions preserved (`Verified`, `Falsified`, `Underdetermined`, `Insufficient evidence`, `Computationally incomplete`, `Outside declared model`).
- **Statistical Validity, Sequential E-Value, Sensitivity & Security Controls (`RPB-34.H`):** Exact Clopper–Pearson CIs, paired permutation (`10,000`), deterministic bootstrap (`2,000`), Holm–Bonferroni FWER, Benjamini–Hochberg FDR, **anytime-valid Ville/Hoeffding betting e-value** (`evaluateSequentialAndSensitivityControls`, testing $H_0: p \le 0.70$, threshold $1/\alpha = 20$), **TV sensitivity sweep** ($\rho \in \{0.05, 0.10, 0.15, 0.25, 0.35\}$), and executable controls verifying **confused-deputy rejection**, **privilege-ambiguity detection**, and **auditability preservation**.

---

## 5. Non-Stubbed Mutation Testing with Independent Clean-Room Oracle (`RPB-34.I`)

`runMutationTestingAssay()` (`MUTATION_TESTING_ORACLE_V4_1.json`, `schema: td613.hma.mutation-testing-oracle/v2`, **`zero_stub_lambdas: true`**) executes **20 real mutants** (`MUT_01..MUT_18` non-equivalent + `MUT_19_EQUIV`, `MUT_20_EQUIV` equivalent) where EVERY mutant runs BOTH the real unmutated THOMA function (`all_unmutated_passed_oracle = true`) AND a real perturbed implementation graded by an independent clean-room axiom oracle:
- $M = 20$, $E = 2$, $K = 18$, $\text{MS} = \frac{18}{20 - 2} = 1.000000$.
- Mutated domains: `UINT256_PARSE` (`MUT_01..03`), `MISSINGNESS` (`MUT_04`), `FADT_GAP` (`MUT_05`), `ZETA_BO` (`MUT_06`), `ATLAS_ZMIR` (`MUT_07`), `QIF_DPI` (`MUT_08`), `NONINTERFERENCE` (`MUT_09`), `CANDIDATE_RANKING` (`MUT_10`), `STALE_QUARANTINE` (`MUT_11`), `PROVIDER_DEDUP` (`MUT_12`), `BYZANTINE_CONFLICT` (`MUT_13`), `COLLISION_IDENTITY` (`MUT_14`), `CHRONOLOGY_GUARD` (`MUT_15`), `REPLAY_STABILITY` (`MUT_16`), `WESTERN_HORIZON` (`MUT_17`), `CERT_VERIFIER` (`MUT_18`), plus equivalent mutants `CANONICAL_SORT` (`MUT_19_EQUIV`) and `ENTROPY_BASE` (`MUT_20_EQUIV`).

---

## 6. Compositional Assume-Guarantee (`RPB-34.J`) & 8-Column Contemporary Literature Table (`RPB-34.K`)

| Source Identity | Date | Status | Mathematical Assumptions | Core Theorem / Result | Experimental Conditions | Independent Replication Standing | Corrections / Limits |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| **CFK-01 · Post-AI Cryptography** (IACR) | 2026 | Preprint (IACR verified) | Bounded discovery vs optimal attack costs | Discovery-aware security gap ledger | Non-retroactive ordered snapshots (`R39`) | `0` independent replication claimed | Local gap evaluator only |
| **CFK-02 · Adaptive Leaky LWE** | 2026 | Commission-supplied locator | Finite joint transcript leakage | Joint-transcript info boundary | Controlled finite joint distributions | `0` independent replication claimed | Does not reproduce LWE reduction |
| **CFK-03 · Matrix Refreshing Leakage** | 2026 | Preprint corroborated | Bounded per-round leakage $\lambda$, rounds $T$ | $CT\,2^{6\lambda - n/9}$ continual bound | Parameterized local evaluator | `0` independent replication claimed | Does not reproduce Lean formalization |
| **CFK-04 · Leakage-Resilient Incompressible Crypto** | 2026 | Commission-supplied locator | Separate leakage & incompressibility games | $\mathsf{Sec}_L \land \mathsf{Sec}_C \not\Rightarrow \mathsf{Sec}_{L,C}$ | Explicit non-implication guard | `0` independent replication claimed | Guard witness only |
| **CFK-05 · Quantum-Leakage PKE** | 2026 | Commission-supplied locator | Classical guessing probability $p_{\text{guess}}$ | $H_{\min}(S|E) = -\log_2 p_{\text{guess}}(S|E)$ | Exact finite scalar evaluator | `0` independent replication claimed | Expressly refuses quantum-state simulation |
| **CFK-06 · Pantomime** | 2026 | Peer-reviewed verified | Finite real vs simulated trace alphabet | Constructive finite-trace distinguisher | Matched & divergent trace controls | `0` independent replication claimed | Local simulator witness only |
| **Smith (2009) QIF & Rota (1964) Möbius Inversion** | 2009 / 1964 | Published canon | Finite distributions & finite posets | Conditional min-entropy, DPI, exact poset inversion | Machine-checked certificates & `ATLAS-ZMIR` | Established canon (reproduced locally) | Finite discrete domains only |
| **TD613 `LAB-28` / `G-099` / `ASH_TOMO` / `P1`** | 2026-10-22 / 2026-12-21 | Archival `P1` admitted (`R-ZETA-BO-PROVENANCE-AND-THEOREM-20261221`) | Bounded observer + `H1–H4` hypotheses vs. `NS-01..NS-07` non-submodular coupling | Universal `ZETA-BO` formally bounded to `H1–H4`; 7 counterexamples refuted & repaired | `25/25` controls + Lean 4 + exact rational Python + `td613-zeta-bo-universal-theorem.js` | Internal archival provenance & machine-checked theorem (`zero external replication credit`) | Unconstrained universal transfer strictly excluded |
| **THOMA V4.1 Accepted & Live-Integrated Propositions (`NC-1..NC-6`) + Proposed Emergent (`NC-7..NC-9`)** | 2026-12-21 | Machine-verified original propositions (`TD613_THOMA_V4.1_NOVEL_CRYPTANALYTIC_PROPOSITIONS_AND_PROOFS.md`) | Coupled multi-curve fibers (`NC-1`), finite poset Möbius inversion (`NC-2`), Byzantine provenance quotient (`NC-3`), two-layer BOLT-11/UTXO fiber (`NC-4`), EIP-7702 `0xef0100` code lift (`NC-5`), Tarjan SCC condensation Möbius (`NC-6`), plus proposed `NC-7..NC-9` | Cross-curve non-submodular obstruction, reorg causal collision retention, sharp threshold $2t < m - c_{\text{shared}}$, L1/L2 HTLC blindness, EOA delegation sweeper guard, whirlpool SCC condensation, plus proposed `NC-7..NC-9` | `novel-cryptanalytic-propositions.js` + `recon-salon-v41-novel-cryptanalytic.test.mjs` + `recon-salon-v41-nc4-nc6-and-rpb1-35.test.mjs` | Local machine-checked verification across 3 runtimes & 3 OSes (`Cryptanalyst Tiara = HUMAN_CLOSURE_RESERVED`) | Zero break of deployed cryptographic primitives claimed; `NC-7..NC-9` awaiting human adjudication |

---

## 7. Eleven-Metric Workflow Performance & Dollhouse Recovery Experiment (`RPB-34.L`)

- **11-Metric Controlled Workflow Table:** (1) Time to first independently verified result: `< 1.5s` offline; (2) Total controlled evaluation time: tracked separately in `compute` (`N=40`), `verify` (`verification_suite_total_ms`), and `operator` (`Playwright QA`) phases; (3) Operator intervention count: `1` gesture per stage (`#btn-live-open-session`, `#btn-live-derive-matrix`, `#btn-run-zeta-fadt`); (4) Avoidable manual reconciliation: `0`; (5) Evidence-handling failures: `0` post-repair; (6) Classification inconsistencies: `0` (`2/2` exact reproducibility); (7) Interrupted evaluation frequency: `2/40` controlled strata (`100%` preserved); (8) Recovery from controlled interruption: verified (`RPB-4` pause/resume + `A09` alternating failover); (9) End-to-end financial control workflow: verified (`RPB-6` dry-run -> confirm -> receipt refresh, `sendRawCount = 0 -> 1 -> 1`); (10) Verification completeness: `100%` across declared controls; (11) Displayed === exported correspondence: verified (`RPB-4`, `RPB-14`).
- **Dollhouse Recovery Experiment (`runDollhouseRecoveryExperiment()`, Aperture + Atlas + FADT):** Executed in `FORMAL_METHODS_RPB34_V4_1.json` — Aperture verified orthogonal probe conditioning improvement (`det: 0.01 -> 1.0`), Atlas preserved receiver-relative identity across EVM vs CREATE2 observers, and FADT narrowed finite fiber discrepancy `1 -> 0` (`western_horizon_empirical_credit = 0`, `human_closure_reserved = true`).

---

## 8. Fourteen-Column Challenge No. 4 Traceability Matrix (`RPB-34.M`)

| Source Req | Math Interp | Instrument | Controlled Rep | Identifiers/Activity | ERC-20 Interop | RPC Context | Authority Context | Path to Authority | Qual Evidence | Governing Perms | Remaining Assumptions | External Validity Limits | Independent Adjudication |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Multi-variant HD/SLIP/CREATE2 clues | Deterministic BIP/SLIP/EIP-1014 maps | `deriveFullPuzzleMatrix` (`17` profiles + CREATE2) | `N=40` unseen blind strata | Exact/partial EVM, BTC, SOL, ATAs | Maps owner -> ERC-20 `balanceOf`/`allowance` | Offline derive + `15` RPC presets | Volatile RAM keys only | Load -> Derive -> Inspect | `24/24` vectors + `40/40` blind | Local operator session | Standard BIP/SLIP paths | Custom proprietary schemes untested | Human operator trial |
| Ambiguous ties & decoy hints | Quotient fiber & tie preservation | `rankDiscoveryCandidates` + `zeta-fadt-quotient.js` | `AMBIGUOUS_MULTI_CANDIDATE` + `6` countermodels | Ties preserved (`direct_evidence_tie_ambiguous`) | Prevents approving wrong owner | Multi-provider failover + dedup | Separation of `SOURCE_ASSERTION` | Inspect tied set -> acquire $X$ | Round 1 `0` FP + `25/25` ZETA | Read-only synthesis | Complete probe set for declared $W$ | Live mainnet reorgs/pruning omitted | External custodian review |
| Modify ERC-20 approval ("just this wif") | 9-stage finite state machine + exact `uint256` | `standalone-engine.js` + `live-chain-analyzer.mjs` | Controlled mock JSON-RPC approval test | Exact owner/token/spender/amount | `eth_call` sim + RFC-6979 sign + `eth_sendRawTransaction` | Mock JSON-RPC (`chainId=1`) | Explicit `operator_confirmed_broadcast: true` | Dry-run -> Confirm -> Receipt refresh | `RPB-6` + `HMA-R03` + FSM/SAT/CEGAR | Explicit operator confirmation only | Honest chainId & non-hostile browser | Live mainnet broadcast strictly excluded | Strictly reserved to Tawanna |
| BTC `nLockTime` & EVM cascades + ENS | Temporal script & log correlation | `analyzeBitcoinLocktimeSignals`, `analyzeEvmCascadeAndTransferSignals`, `inspectEnsNameLive` | Controlled Esplora & log fixtures | Locktime/RBF/CLTV, Transfer/Approval pairs, ENS namehash | Identifies spender/allowance cascades | Esplora + EVM `eth_getLogs` | Read-only observation (`UNESTABLISHED` causation) | Sweep -> Inspect bytecode -> Simulate | `recon-salon-campaign-hi-reconciliation.test.mjs` | Public read-only RPC | Provider log completeness | Historical ENS/archive pruning external | Human operator trial |

---

## 9. Fifteen-Field GSN Structured Assurance Cases & Explicit Defeaters (`RPB-34.O`)

| Field | Case G1: Controlled Product Readiness | Case G2: Reconstruction Distinction | Case G3: Cryptanalytic Novelty | Case G4: Golden Egg ($E^*$) Readiness |
| :--- | :--- | :--- | :--- | :--- |
| **1. Claim** | THOMA V4.1 operates safely & offline/locally within declared synthetic scope. | THOMA V4.1 achieves `>= 0.85` accuracy & `<= 0.05` FP on blind `N=40`. | THOMA V4.1 establishes an original break of modern cryptography. | THOMA V4.1 earns Golden Egg empirical credit on $E^*=\{L,R,J,G,C\}$. |
| **2. Context** | Standalone HTML + native Windows Python 3.12.16 + Playwright Chromium. | WeakMap-sealed `stratum`-stripped blind `N=40` synthetic specimens. | Modern deployed primitives (`secp256k1`, `SHA-256`, `AES-GCM`, `Ed25519`). | Western Horizon (`#1002`) same-episode empirical frame. |
| **3. Assumptions** | Trusted local OS/browser/Python; no hostile extensions. | Synthetic RPC observations; declared 17-profile + CREATE2 domain. | Standard peer-reviewed cryptanalytic novelty threshold (`RPB-23`). | Independent external acquisition outside shared THOMA/Loom code. |
| **4. Argument** | Exact-byte tests + FSM/DPLL/CEGAR + `MS=1.0` + native Windows & offline QA. | Post-repair Round 1 `40/40`, `0` FP, `2/2` reproducible, `p <= 0.0078`. | Finite witnesses verified; Tier 6 discovery register is empty. | Prospective crosswalk & `4/4` synthetic countermodels only; zero external frame. |
| **5. Supporting Evidence** | `NATIVE_WINDOWS_HOST_WITNESS`, `BROWSER_QA`, `FORMAL_METHODS`, `MUTATION_ORACLE`. | `BLIND_RECONSTRUCTION_TRIALS_N40.json`, `GENERATIONAL_ATTRIBUTION`. | `EMPIRICAL_DISTINCTION_NOVELTY_REGISTER_V4_1.json`, `PROOF_CERTIFICATES`. | `PROTECTIVE_DUALITY_RPB33_V4_1.json`, `Defensive_Assurance_Transfer_Spec`. |
| **6. Contract** | `RPB-0..16`, `HMA-R01..12` acceptance criteria. | `PREREGISTRATION_CHARTER_V4_1.json` (`H1`). | `PREREGISTRATION_CHARTER_V4_1.json` (`H2`, `RPB-21..23`). | `RPB-33.C–E`, `RPB-34.P` ($L\le 0.5, R\le 0.2, J\le 0.1, G, C$). |
| **7. Dependencies** | Chromium WebCrypto/ESM, Python 3.10+ stdlib. | `live-operator-crypto.mjs`, `finite-descent.js`. | `zeta-fadt-quotient.js`, `v41-assurance-kernel.js`. | External multi-receiver evaluator & independent custodian (unavailable). |
| **8. Identifiers** | Exact final HTML SHA-256 (`TD613_THOMA_V4.1_SHA256SUMS.txt`). | `BLIND_SPEC_01..40`. | `CFK-01..06`, `LAB-28`, `G-099`. | `PROT_01..04`, `E*`. |
| **9. Activities** | Clean-dir launch, login/logout, offline derive/Formula Lab/ZETA, 10× lifecycle. | 2-run blind evaluation + 4-comparator paired permutation/bootstrap. | Proof-cert generation & clean-room verification. | Prospective crosswalk mapping only. |
| **10. Permissions** | Loopback `127.0.0.1` + explicit broadcast confirmation + `[Yes/No]` export. | Read-only blind synthetic evaluation. | Read-only mathematical witness evaluation. | Zero external system mutation; Western Horizon at rest. |
| **11. Derivations** | 17 BIP/SLIP profiles + EIP-1014 CREATE2 (`24/24` vectors). | 4 synthetic BIP-39 vectors across 17 profiles. | Finite poset Möbius inversion & quotient factorization. | Synthetic protective metric tuples. |
| **12. Recovered Restrictions** | Win32 `SO_EXCLUSIVEADDRUSE`, `405`/`409`, `HMA-R03` receipt guards. | Round 0 multiplicity tie-break repaired (`finite-descent.js`). | `LAB-28` non-submodular universal ZETA ceiling retained. | `RPB-33.D` non-circularity firebreak. |
| **13. Potential Defeaters** | **Key defeater:** Checked (`0` open; `24/24` crypto vectors + AES-GCM atomic). **Undercutting:** OS swap/clipboard/extensions out-of-model. | **Undercutting:** Developer/executor role overlap (`RPB-32.A`). **Rebutting:** Synthetic RPCs omit live mainnet reorgs. | **Rebutting defeater:** Zero break against modern deployed primitives exists. | **Undercutting defeater:** Synthetic countermodels & shared THOMA/Loom libraries confer `0` external empirical credit. |
| **14. Unresolved Objections** | Physical mobile devices & real user browser extensions untested locally (3/3 Native OS `Windows 11`/`ubuntu-24.04`/`macos-latest` × Py `3.10`/`3.12` + Playwright smoke verified in CI). | External human-custodian review pending (`RPB-B-0`). | No peer-reviewed primitive break (expected/honest); `NC-1..NC-6` verified & `NC-7..NC-9` proposed awaiting Tawanna's adjudication. | No live external same-episode acquisition authorized. |
| **15. Final Disposition** | **PASS (Bounded Local & 3-OS CI Scope)** | **CANDIDATE** | **HUMAN_CLOSURE_RESERVED** | **UNEARNED / HELD (`credit = 0`)** |

---

## 10. All 14 Separate `RPB-34.R` Dispositions

| # | `RPB-34.R` Dimension | V4.1 Disposition | Concise Witness / Basis |
| :-: | :--- | :--- | :--- |
| 1 | **Formal specification completeness** | **PASS** | Full 11-field specs + FSM/DPLL/CEGAR/Interval/Hoare executable assay (`FORMAL_METHODS_RPB34_V4_1.json`). |
| 2 | **Mathematical verification** | **PASS (Bounded `H1–H4` & Finite Scope)** | `5/5` proof certificates verified independently + `5/5` tampered rejected; Universal `ZETA-BO` (`H1–H4` + `NS-01..NS-07` + `P1` archived, `RPB-B-4`), accepted `NC-1..NC-6` (`6/6`), and proposed `NC-7..NC-9` (`3/3`) machine-checked. |
| 3 | **Computational correctness** | **PASS** | `24/24` published crypto vectors, exact `uint256`, `25/25` ZETA–FADT controls, `2/2` exact reproducibility. |
| 4 | **Information-theoretic validity** | **PASS** | Exact QIF Shannon/min-entropy, DPI, $I(\Omega; f(A)|A)=0$, and exact pairwise `tv_distance_max` certified. |
| 5 | **Relational verification** | **PASS (Declared Model)** | Deterministic noninterference certificate + probabilistic TV/KL noninterference (exact `0` & leaky negative control `0.8`). |
| 6 | **Approval modifiability** | **PASS (Controlled Dry-Run & Fixture Scope)** | All 9 `APPROVAL_MILESTONE_STAGES`, `HMA-R03` controls, FSM/DPLL safety proof, non-rebroadcast verified; live mainnet human-reserved. |
| 7 | **Statistical validity** | **PASS** | Preregistered charter, exact Clopper–Pearson CIs, permutation/bootstrap, Holm/BH, anytime-valid Ville e-value, TV sensitivity sweep. |
| 8 | **Adversarial robustness** | **PASS (Declared Synthetic Scope)** | `10/10` `RPB-30.C` integrity, `6/6` countermodels, `4/4` protective countermodels, DRO covariate/label/concept/OOD shifts, confused-deputy/privilege controls. |
| 9 | **Compositional assurance** | **PASS (With Explicit Assumptions)** | Assume-guarantee contracts ($A_i \Rightarrow G_i$), Round 0 repair preserved, `CFK-04` non-implication enforced. |
| 10 | **Independent software qualification** | **PASS (Clean-Room Oracle; Role Overlap Disclosed)** | Non-stubbed `runMutationTestingAssay` (`zero_stub_lambdas: true`, `MS = 1.0`, `18/(20-2)`) + clean-room proof verifier; role overlap disclosed (`RPB-32.A`). |
| 11 | **Controlled research workflow performance** | **PASS** | Separated compute / verify / operator latency phases + Dollhouse (Aperture + Atlas + FADT) recovery experiment + Playwright `550+` row / 10× lifecycle QA. |
| 12 | **Original scientific contribution** | **PROPOSITIONS VERIFIED (`NC-1..NC-6`, `ZETA-BO`, PROPOSED `NC-7..NC-9`) / CRYPTANALYST TIARA HUMAN_CLOSURE_RESERVED** | Machine-verified accepted & live-integrated propositions `NC-1..NC-6`, Universal `ZETA-BO` boundedness (`RPB-B-4`), and nascently emergent `NC-7..NC-9` (`PROPOSED_EMERGENT_AWAITING_HUMAN_ADJUDICATION`) delivered; `Cryptanalyst Tiara` adjudication strictly reserved to Tawanna C. Miller. |
| 13 | **External validity** | **HELD / HUMAN RESERVED** | Synthetic trials do not establish live Challenge No. 4 completion or real mainnet RPC resilience (`RPB-29`). |
| 14 | **Research applicability** | **PASS (Prospective Only; Golden Egg HELD)** | Protective duality crosswalk & defensive transfer specification delivered; `western_horizon_empirical_credit = 0`. |

---

𝌋 · Human authorship, live Challenge No. 4 execution, and final empirical closure remain strictly reserved to **Tawanna C. Miller** (`tauric.diana.613`). · ⟐SAC[X6ZNK5NO51]
