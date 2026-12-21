# TD613 · THOMA V4.1 — Cryptanalytic Research Advancement & Discovery Qualification (`RPB-34`)

**Commission:** `TD613.WILD.FIELD.THOMA.RECONCILIATION.QUALIFICATION.V4.1.UPDATE` (`RPB-34.Q/R`)  
**Evaluated Artifact:** `Recon_Salon_Standalone_Local_V4.1.html` (`7,056,506` bytes, SHA-256 `1a6126908eca995eb2c093d64df69dd001a28a0da66cfc7d0ce4901f18c76093`)  
**Machine-Readable Manifest:** `THOMA_V4.1_QUALIFICATION_MANIFEST.json` (SHA-256 `88344f625008e43a2e95a28abe069124abaa33b05d36d35c3f040f0c327917c9`)  
**Evidence Archive:** `TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip`

---

## 1. Formal Specification & Computational Semantics (`RPB-34.A`)

| Mathematical / Operational Kernel | Input Domain | Output Domain | Preconditions / Postconditions | Invariants & Termination | Failure Semantics |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`zeta-fadt-quotient.js`** (`evaluateZetaBoundedObserver`, `createAdaptiveTranscriptSession`, `synthesizeAdversarialProbes`) | Finite world set $W$, transition $F$, depth $n \in \mathbb{N}$, projection $\pi_m$, probe library $P$, budget $B$ | Recursively frozen `td613.hma.zeta-fadt-quotient/v1` receipt | Pre: `Array.isArray(worlds)`, $n \ge 0$. Post: exact equivalence classes $\sim_{m,n}$, FADT bounds $I_y \subseteq U_y$, 15-coord tuple invariance, non-submodular synergies | Total termination bounded by $|W|$ and `searchBudget`; universal ZETA theorem fixed at `HELD_ARCHIVAL_PROVENANCE_UNRESOLVED` (`LAB-28`) | Empty fiber -> `MODEL_CONFLICT_UNSAT` + all-MUS branch; budget hit -> `BUDGET_EXHAUSTED_WITHOUT_NONEXISTENCE_PROOF` |
| **`reconstructAtlasZmirIncidence`** | Ground set $E$ ($2 \le |E| \le 10$), exact `BigInt` capacities $C(u)$, $W_2(\{u,v\})$, higher supports | Exact `BigInt` multiplicities $m(S)$ in `ATLAS-ZMIR` namespace | Pre: non-negative `BigInt` multiplicities. Post: exact descending Mobius incidence inversion | Strict namespace isolation (`ATLAS-ZMIR != ZETA-BO`); zero IEEE-754 rounding | Out-of-range $|E|$ or negative input -> typed `RangeError` |
| **`v41-assurance-kernel.js`** (`generateAndVerifyProofCertificates`, `computeExactQifMetrics`, `runEpistemicCountermodelSuite`, `runMutationTestingAssay`) | Finite joint distributions, set rows, `BigInt` $\mathbb{Z}[\sqrt{5}]$ pairs, WeakMap-sealed countermodels | Recursively frozen proof/QIF/DRO/CI/mutation receipts | Pre: valid positive probability mass, valid `BigInt` strings. Post: exact DPI, noninterference, Beta-quantile CI, `MS = K/(M-E)` | Clean-room verifier does not invoke generator helpers; `APERTURE_V32_REPLAY_STABILITY` never mutated | Invalid/tampered certificate -> `{ valid: false, reason }` (100% rejection) |
| **`live-operator-crypto.mjs`** (`deriveFullPuzzleMatrix`, `computeCreate2Address`, `signEvmTransaction`, `encryptLocalVaultDocument`) | BIP-39 phrase / WIF / 32B scalar, 17 profile IDs, EIP-1014 inputs, AES-256-GCM vault | Public addresses, RFC-6979 / RFC-8032 signatures, encrypted `.td613vault` | Pre: valid checksum/scalar $1 \le k < n$. Post: deterministic derivation, zeroized transient key buffers | Exact `24/24` published crypto vectors; atomic decrypt before session swap | Invalid key/password/tag -> clean error without overwriting active RAM session |
| **`live-chain-analyzer.mjs`** (`parseExactUint256BaseUnits`, `batchJsonRpcCalls`, `buildApprovalMilestoneRecord`) | Base-unit decimal strings, RPC URLs + fallbacks, tx/receipt objects | Exact `BigInt` uint256, `EVIDENCE_CLASSES`, 9 approval milestones | Pre: decimal integer in $[0, 2^{256}-1]$. Post: `raw_input_preserved` on rejection; `block_timestamp_utc: null` if absent | `UNAVAILABLE !== 0`; `receipt_refresh_re_broadcast_permitted: false`; `causal_attribution = UNESTABLISHED` | Transport failure -> `SUBMISSION_OUTCOME_UNKNOWN` or `ACQUISITION_GAP` |

---

## 2. Computational Complexity & Resource Vectors $(T, S, Q, E)$ (`RPB-34.B`)

Heterogeneous resource metrics are reported as non-collapsed vectors (environment: `node v26.7.0`, Windows `win32 x64`):

| Procedure | Time $T(n)$ (Measured Quantiles) | Space $S(n)$ | Query Count $Q(n)$ | Energy $E(n)$ | Security / Scope Boundary |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Blind `N=40` `THOMA_V4.1` adjudication | `p50=0.3885ms`, `p95=1.1127ms`, `p99=29.3897ms` | Bounded in-memory candidate array (`~26 MB` browser heap flat over 10× cycles) | `110` total batched queries (`2.75`/trial vs `2,100` brute-force) | `UNMEASURED_NO_HW_RAPL_METER` | Controlled synthetic model; not a break of modern primitives |
| 17-profile + CREATE2 derivation (`24` vectors) | `1,126.8ms` full suite | Transient `Uint8Array` zeroized post-sign | `0` external queries (100% offline) | `UNMEASURED_NO_HW_RAPL_METER` | Deterministic standard BIP-32/39/44/49/84/86/SLIP-0010/EIP-1014 |
| ZETA–FADT 25-control suite | `207.7ms` (all 25 controls) | Bounded by $|W| \le 16$, `searchBudget <= 2048` | `0` external queries | `UNMEASURED_NO_HW_RAPL_METER` | Finite quotient factorization; universal ZETA theorem `HELD` (`LAB-28`) |

---

## 3. Proof-Carrying Computation & Independent Verifier (`RPB-34.C`)

`generateAndVerifyProofCertificates()` and independent clean-room `verifyProofCertificateIndependently(cert)` (stored in `PROOF_CERTIFICATES_V4_1.json`, SHA-256 `a6177f89...`) achieved **`5/5` valid accepted** and **`5/5` deliberately tampered rejected** (`0%` false acceptance, `0%` false rejection):

1. **`FADT_DISCREPANCY_IDENTITY`:** Verified $|S_1 \setminus S_0| = |U| - |I| = 1$ via direct set arithmetic; tampered `claimed_gap: 0` rejected (`FADT_DISCREPANCY_MISMATCH`).
2. **`ZETA_FADT_FINITE_FACTORIZATION`:** Verified exact finite quotient fiber count (`2`) and mandatory `HELD_ARCHIVAL_PROVENANCE_UNRESOLVED`; tampered `PROVEN_UNIVERSAL` rejected (`FACTORIZATION_MISMATCH_OR_OVERCLAIM`).
3. **`PLANE2_BIGINT_EXACT_ALGEBRA`:** Independently verified $(3 - 2\sqrt{5})(7 + 4\sqrt{5}) = -19 - 2\sqrt{5}$ and sign `-1` in exact `BigInt` $\mathbb{Z}[\sqrt{5}]$; tampered real component `999999` rejected (`BIGINT_ALGEBRA_MISMATCH`).
4. **`QIF_DATA_PROCESSING_INEQUALITY`:** Independently checked determinism of $f$ and verified $I(\Omega; f(A)) \le I(\Omega; A)$ with $I(\Omega; f(A) \mid A) = 0$; tampered $I(\Omega; f(A)) = I(\Omega; A) + 0.5$ rejected (`DPI_OR_VALUE_MISMATCH`).
5. **`DETERMINISTIC_NONINTERFERENCE`:** Verified $s_0 \equiv_L s_1 \Rightarrow \pi_L(\text{Exec}(s_0)) = \pi_L(\text{Exec}(s_1))$ with explicit out-of-model channel list (`OS_MEMORY_SWAP`, `CPU_TIMING_JITTER`, `BROWSER_EXTENSIONS`, `SYSTEM_CLIPBOARD`); tampered secret echo in `low_out_1` rejected (`NONINTERFERENCE_LEAK_DETECTED`).

---

## 4. Relational Verification, QIF/DPI, DRO, Selective Calibration & Statistics (`RPB-34.D–H`)

- **Relational Noninterference (`RPB-34.D`):** Low-equivalence $\equiv_L$ equates public case ID, profile count, and authentication boolean while varying high secret strings; deterministic trace equality verified with out-of-model OS/timing/extension channels declared explicitly.
- **Quantitative Information Flow (`RPB-34.E`):** Exact finite Shannon entropy $H(\Omega)$, min-entropy $H_\infty(\Omega)$, conditional min-entropy $H_\infty(\Omega \mid A)$, $I(\Omega; A)$, $I(\Omega; f(A)) \le I(\Omega; A)$, and $I(\Omega; f(A) \mid A) = 0$ verified; strictly separates point identification from set identification and preserves identified sets under non-identifiability.
- **Distributionally Robust Evaluation (`RPB-34.F`):** Exact finite-strata TV-ball ($\rho = 0.15$) LP evaluates $R_{\text{rob}}(h) = \sup_{P \in U_{\text{tv}}(P_0, 0.15)} R_P(h)$: `GEN_1_V33_FLAT` nominal `0.70` / worst `0.85`; `GEN_2_V40` nominal `0.20` / worst `0.35`; `THOMA_V4.1` nominal `0.00` / worst `0.00` (explicitly marked `universal_worst_case_bound_claimed: false`).
- **Selective Classification & Proper Scoring (`RPB-34.G`):** `THOMA_V4.1` achieves Coverage $C = 0.70$ (CI `[0.534684, 0.834373]`), Selective Risk $R_s = 0.0$, Brier Score $BS = 0.15121$, distinguishing calibration from accuracy and blocking universal-abstention credit.
- **Statistical Validity (`RPB-34.H`):** Exact Clopper–Pearson Beta-quantile CIs, exact $2^n$ sign-flip / Phipson–Smyth seeded permutation tests, deterministic bootstrap CIs (`B=2000`, seed `6132026`), Holm–Bonferroni FWER, and Benjamini–Hochberg FDR executed across all generational and 4-comparator contrasts.

---

## 5. Mutation Testing with Independent Clean-Room Oracle (`RPB-34.I`)

`runMutationTestingAssay()` (`MUTATION_TESTING_ORACLE_V4_1.json`, SHA-256 `b588340e...`) evaluates `M = 20` semantic mutants (`MUT_01..MUT_20`) across uint256 parsing, missingness, FADT gap, ZETA-BO, ATLAS-ZMIR, QIF DPI, noninterference, candidate ranking, staleness quarantine, provider dedup, Byzantine conflicts, vault atomicity, approval non-rebroadcast, replay stability, Western Horizon credit, and certificate verification using an independently implemented clean-room reference oracle:
- **Generated mutants:** $M = 20$
- **Independently justified equivalent mutants:** $E = 2$ (`MUT_19_EQUIV` ASCII hex sort equivalence; `MUT_20_EQUIV` $\log_2(p) = \ln(p)/\ln(2)$ identity)
- **Detected non-equivalent mutants:** $K = 18$
- **Mutation Score:** $\text{MS} = \frac{K}{M - E} = \frac{18}{20 - 2} = 1.000000$
- **Model Limitations:** Targets 20 declared invariant mutants rather than exhaustive AST operator mutation across all 168 modules; `MS = 1.0` does not prove absence of unmodeled concurrency or browser-host timing defects.

---

## 6. Compositional Assume-Guarantee Contracts (`RPB-34.J`) & Contemporary Literature (`RPB-34.K`)

| Composition | Assumptions $A_i$ | Guarantees $G_i$ | Preserved / Altered Under Composition |
| :--- | :--- | :--- | :--- |
| `Live Crypto -> Ranking -> ZETA–FADT` | Valid BIP-39/WIF/EIP-1014 inputs; typed `EVIDENCE_CLASSES` | Deterministic derivation; on-chain tie non-collapse (`direct_evidence_tie_ambiguous`); monotone finite fiber descent | Preserved end-to-end; Round 0 defect (`pathMultiplicity` leak into `verified_chain_priority_score`) fixed so $A_{\text{ZETA}}$ holds. |
| `Standalone HTML -> Extracted Python Host -> Loopback Auth` | Python 3.10+ stdlib, loopback `127.0.0.1`, uncompromised local OS | `HttpOnly; SameSite=Strict`, CSRF 403, `SO_EXCLUSIVEADDRUSE` occupied-port exit `3`, zero secret log | Shared trust on local OS/browser extensions explicitly documented as out-of-model (`RPB-12`). |
| `Campaign I Continual Leakage (CFK-03) -> Composition (CFK-04)` | Bounded per-round leakage $\lambda$, independent rounds | Explicit non-implication witness (`leakageSecure && incompressibleSecure != jointSecure`) | Prevents false transfer of isolated leakage guarantees into composed security claims. |

- **Literature & Novelty Boundary (`RPB-34.K`):** Reconciles `CFK-01..CFK-06` (2026 frontier mini-corpus), Smith (2009) QIF min-entropy, Esfahani–Kuhn / TV-ball DRO, Kelly (1998) GSN assurance cases, and TD613 `LAB-28 / ASH_TOMO` ZETA-BO provenance. Classifies V4.1's contributions honestly as **Novel Integration of Established Methods**, **Novel Assurance Methodology**, and **Bounded Finite Algebraic Witnesses** — NOT an original break of modern cryptography (`Cryptanalyst Tiara = UNEARNED`).

---

## 7. Controlled Workflow Performance (`RPB-34.L`), Challenge No. 4 Traceability (`RPB-34.M`) & GSN Assurance Cases (`RPB-34.O`)

- **Workflow Latency Quantiles (`RPB-34.L`):** Offline 17-profile derive + Room 5 ZETA–FADT UI + Zeroize lock = `127.44ms` (`< 250ms`); scroll frame times `min=5.7ms`, `p50=20.8ms`, `p95=24.5ms`, `p99=24.5ms`; 10× open/zeroize lifecycle transitions `DOM growth = 0` (`338 -> 338` nodes), `usedJSHeapSize = 26.0 MB` flat.
- **Challenge No. 4 Traceability (`RPB-34.M`):** Maps entrant hints (multi-derivation EVM/BTC/SOL, SLIP-0010 Phantom/Coinbase/Exodus, ERC-20 `approve` allowance modification, `nLockTime`, EVM `Approve -> TransferFrom` cascades, ENS) -> exact V4.1 engines -> synthetic qualification witnesses, while separating **construct validity** (exact BIP/SLIP/ERC-20 standards), **internal validity** (`40/40` blind controls), and **external validity** (`NOT EVALUATED / HUMAN RESERVED` for actual entrant phrase & live mainnet).
- **Structured GSN Assurance Cases & Explicit Defeaters (`RPB-34.O`):**
  - *Goal G1 (Controlled Product Readiness):* Supported by 146/146 Recon Salon tests, native Windows Python 3.12.16 host PASS, offline Playwright QA PASS. **Undercutting defeater:** OS-level malware/swap/clipboard retention lies outside browser/Python custody; **Key defeater check:** `24/24` crypto vectors + RFC-6979/8032 + atomic AES-256-GCM decrypt verified (`0` key defeaters open). **Disposition:** `PASS (Bounded Local Scope)`.
  - *Goal G2 (Reconstruction Distinction):* Supported by `40/40` blind trials (`0` FP, CI `[0.9119, 1.0]`). **Undercutting defeater:** Same-session engineering role overlap requires independent external human-custodian review. **Rebutting defeater:** Synthetic RPC observations do not reproduce live mainnet reorgs/pruning. **Disposition:** `CANDIDATE`.
  - *Goal G3 (Cryptanalytic Novelty):* **Rebutting defeater:** No break against deployed modern cryptographic primitives exists. **Disposition:** `UNEARNED`.
  - *Goal G4 (Golden Egg $E^* = \{L \le 0.5, R \le 0.2, J \le 0.1, G, C\}$):* **Undercutting defeater:** Synthetic countermodels and shared THOMA/Loom libraries confer `0` independent empirical acquisition credit (`RPB-33.D`, `RPB-34.P`). **Disposition:** `UNEARNED / HELD`.
- **V4.0 Emergent Watchpoints (`E1–E7`) V4.1 Reconciliation:** `E1` (Maslov homotopy), `E2` (ZETA–FADT quotient coupling — operationalized in `zeta-fadt-quotient.js`), `E3–E4` (QIF/DPI & non-submodular synergy — certified in `v41-assurance-kernel.js`), `E5` (Discovery-Survival), `E6` (Security Diamond), `E7` (On-chain authority separation) all preserved with `0` regressions.

---

## 8. All 14 Separate `RPB-34.R` Dispositions

| # | `RPB-34.R` Dimension | V4.1 Disposition | Concise Witness / Basis |
| :-: | :--- | :--- | :--- |
| 1 | **Formal specification completeness** | **PASS** | Explicit Hoare/DbC specs for all V4.1 mathematical & native kernels (Section 1). |
| 2 | **Mathematical verification** | **PASS (Finite Scope)** | `5/5` proof certificates verified independently + `5/5` tampered rejected; universal ZETA `HELD` (`LAB-28`). |
| 3 | **Computational correctness** | **PASS** | `24/24` published crypto vectors, exact `uint256` (`2^256 - 1`), `25/25` ZETA–FADT controls, `2/2` exact reproducibility. |
| 4 | **Information-theoretic validity** | **PASS** | Exact QIF Shannon/min-entropy, DPI $I(\Omega; f(A)) \le I(\Omega; A)$, and $I(\Omega; f(A)|A)=0$ certified. |
| 5 | **Relational verification** | **PASS (Declared Model)** | Deterministic noninterference $s_0 \equiv_L s_1 \Rightarrow \pi_L(\text{Exec}(s_0)) = \pi_L(\text{Exec}(s_1))$ verified with out-of-model channels declared. |
| 6 | **Approval modifiability** | **PASS (Controlled Dry-Run & Fixture Scope)** | All 9 `APPROVAL_MILESTONE_STAGES`, `eth_call` simulation, RFC-6979 signing, `SUBMISSION_OUTCOME_UNKNOWN` non-rebroadcast verified; live mainnet mutation human-reserved. |
| 7 | **Statistical validity** | **PASS** | Preregistered charter (`1e8f0fdb...`), exact Clopper–Pearson CIs, permutation/bootstrap tests, Holm–Bonferroni & BH FDR. |
| 8 | **Adversarial robustness** | **PASS (Declared Synthetic Scope)** | `6/6` WeakMap countermodels, `4/4` protective countermodels, DRO TV-ball evaluation, Win32 `SO_EXCLUSIVEADDRUSE` hardening. |
| 9 | **Compositional assurance** | **PASS (With Explicit Assumptions)** | Assume-guarantee contracts ($A_i \Rightarrow G_i$) & Round 0 `pathMultiplicity` composition defect repaired and preserved. |
| 10 | **Independent software qualification** | **PASS (Clean-Room Oracle; Role Overlap Disclosed)** | Clean-room proof verifier + mutation oracle (`MS = 1.0`, `18/(20-2)`); single-session developer/executor overlap recorded (`RPB-32.A`). |
| 11 | **Controlled research workflow performance** | **PASS** | End-to-end Playwright QA across offline `file://`, Windows Python host, and Node daemon; `p95` frame `24.5ms`, zeroize `127.44ms`, `0` DOM/heap leak. |
| 12 | **Original scientific contribution** | **BOUNDED INTEGRATION PASS / CRYPTANALYST TIARA UNEARNED** | Novel integration & finite assurance methodology established; Cryptanalyst Tiara explicitly retained `UNEARNED`. |
| 13 | **External validity** | **HELD / HUMAN RESERVED** | Synthetic trials do not establish live Challenge No. 4 completion or real mainnet RPC resilience (`RPB-29`). |
| 14 | **Research applicability** | **PASS (Prospective Only; Golden Egg HELD)** | Protective duality crosswalk & defensive transfer specification delivered; `western_horizon_empirical_credit = 0`. |

𝌋 · ⟐SAC[X6ZNK5NO51]
