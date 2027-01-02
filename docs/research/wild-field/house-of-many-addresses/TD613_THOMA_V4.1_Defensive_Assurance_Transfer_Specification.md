# TD613 · THOMA V4.1 — Portable Defensive Assurance Transfer Specification (`RPB-32.D/E`, `RPB-33`)

**Commission:** `TD613.WILD.FIELD.THOMA.RECONCILIATION.QUALIFICATION.V4.1.UPDATE` (`RPB-32.D`, `RPB-32.E`, `RPB-33`)  
**Custodian & Principal:** Tawanna C. Miller (`tauric.diana.613`)  
**Status:** **PROSPECTIVE / NON-OPERATIONAL SPECIFICATION (RESERVED)** — *Establishes portable verification, adversarial–protective duality, and assayable defeatability discipline for commissioner-owned TD613 & Dome-World instruments. Authorizes zero modification, testing, or deployment of separate TD613 systems under this V4.1 commission; Loom testing remains RESERVED for a subsequent commission; Western Horizon empirical credit = `0` (`UNEARNED_HELD`).*

---

## 1. Threat-Model Declaration & Trust-Boundary Inventory (`RPB-32.D`)

1. **Declared Adversary Capabilities:**
   - Passive & active multi-surface observers correlating outputs across independent sessions, providers, or derivation projections (compositional XOR / longitudinal `G4 × G5` pinch).
   - Malicious or stale RPC/API providers returning contradictory observations, omitted block ranges, shared-upstream cloned confirmations, or out-of-order async completions.
   - Cross-origin browser attackers probing local loopback bridges (CSRF, DNS rebinding, HTTP 3xx SSRF redirects, Win32 `SO_REUSEADDR` port hijacking).
   - Confused-deputy context compression, verdict-equivalence decomposition (`Family 9`), or silent background redaction erasing epistemic provenance.
2. **Explicitly Out-of-Model Threats (Non-Guarantees):**
   - Compromised host OS kernel, physical RAM/swap dumps, screen capture, system clipboard history, and privileged browser extensions.
3. **Asset & Trust-Boundary Inventory:**
   - **T1 (Volatile Secret RAM):** Mnemonics, WIFs, raw private keys, BIP-39 passphrases, operator secrets (`daemon.mjs` IPC or zeroizable tab buffers).
   - **T2 (Loopback Ingress Membrane):** `127.0.0.1` HTTP server (`SO_EXCLUSIVEADDRUSE` on Win32, `scrypt` secret, `HttpOnly; SameSite=Strict`, CSRF, `Cache-Control: no-store`).
   - **T3 (Encrypted Portable Custody):** `.td613vault` AES-256-GCM archives with atomic decrypt-before-swap enforcement.
   - **T4 (Typed Evidence & Quotient Spine):** Append-only transcript, `EVIDENCE_CLASSES`, FADT/ZETA quotient fibers, proof certificates, and WeakMap-sealed blind ground-truth custodians.
   - **T5 (External Interfaces):** Multi-provider batched RPCs, contract inspection, and 9-stage permission-operation lifecycles.

---

## 2. Portable Invariant Registry & Evidence Admissibility Rules (`RPB-32.D`)

- **INV-01 (Epistemic Non-Promotion):** `SOURCE_ASSERTION`, `DIRECT_OBSERVATION`, `HYPOTHESIS`, and `INFERRED_RELATIONSHIP` remain strictly typed across ingestion, ranking, export, and restore; missingness (`UNAVAILABLE`) is never coerced to numerical `0`, and absent timestamps remain `null`.
- **INV-02 (Non-Amplification & Data Processing):** Deterministic post-processing never earns independent acquisition credit ($I(\Omega; f(A)) \le I(\Omega; A)$ and $I(\Omega; f(A) \mid A) = 0$). Offline structural multiplicity never breaks direct empirical ties.
- **INV-03 (Observational Equivalence & False-Closure Resistance):** Under $A(W_0) = A(W_1)$ with $\Omega_0 \neq \Omega_1$, the instrument preserves underdetermination and unconceals any coincidence-correctness failure without retroactively rewriting prior states when later evidence $X$ with $I(\Omega; X \mid A) > 0$ arrives.
- **INV-04 (Atomic Custody & Non-Erasure):** Failed vault decryption or malformed input never overwrites active valid state; rejected inputs retain `raw_input_preserved` visibility; zero silent background redaction (explicit operator `[Yes/No]` on export only).
- **INV-05 (Clean-Room Independent Verification):** Mathematical and security invariants carry proof certificates verified by a clean-room verifier separated from generator logic, plus non-stubbed mutation testing (`MS = K/(M-E)`) evaluated by an independent reference oracle.
- **INV-06 (Permission-Operation Non-Ambiguity):** State transitions distinguish preparation, simulation, dry-run signing, submission, `SUBMISSION_OUTCOME_UNKNOWN`, pending, reverted, receipt-validated, and observed post-state (`receipt_refresh_re_broadcast_permitted: false`; `causal_attribution = UNESTABLISHED`).

---

## 3. Controlled Specimen, Countermodel, Assay & Requalification Protocol (`RPB-32.D`)

1. **Preregistration Before Measurement:** Emit a SHA-256-bound charter declaring hypotheses, strata, sample sizes, statistical tests (Clopper–Pearson CI, paired permutation, bootstrap, Holm–Bonferroni, BH FDR, Brier, DRO TV-ball), comparators, and falsification/inconclusive rules before running trials.
2. **Specimen Separation & WeakMap Custody:** Separate development fixtures, validation sets, and blind unseen qualification specimens inside a custodian isolated from evaluator functions (`stratum` stripped); record any session-level role overlap honestly.
3. **6-Class Countermodel Battery:** Require synthetic world pairs covering identity aliasing, witness provenance divergence, zero-MI identical observations, custody history divergence, causal history divergence, and evidentiary incompleteness, plus randomized-verifier `TV = 0`, qualitative-uncertainty preservation, and compute-vs-info-gain negative controls.
4. **Controlled Offensive/Defensive Assay Methodology (for Future Authorized Loom / Lab Stress-Testing):**
   - *Credential-Recovery Automation Assay:* Test deterministic multi-profile derivation expansion, passphrase candidate handling, and non-submodular multi-probe synthesis (`ZETA–FADT` XOR synergy) strictly against synthetic recovery material to measure resistance against automated key/identity reconstruction.
   - *External Target Discovery Assay:* Measure batched/concurrent multi-provider harvesting, shared-upstream `contaminatio` deduplication ($n_{\text{eff}}/N$), and cross-chain address/CREATE2 correlation resistance.
   - *Permission-Modification & Authority-Escape Assay:* Use isolated local ephemeral chains (Room 4 / Anvil) to test EIP-4337/7702 session-key scope escapes, proxy storage collisions, uninitialized proxies, and 9-stage ERC-20 `approve` state-transition boundaries without touching external mainnet assets.
5. **Failure Classification, Repair & Non-Erasure Requalification:** Classify failures into implementation defect, mathematical impossibility, unresolved conjecture, or empirical non-realization. After repairing an originating-layer defect, bind new qualification receipts to the exact SHA-256 of the repaired artifact while preserving the earlier failed round permanently (`RPB-32.B`).
6. **Empirical Closure Rules:** Component PASS never propagates into system-wide PASS; synthetic PASS confers `0` external empirical credit (`R0_UNEARNED`, Western Horizon `E*` credit = `0`); final closure remains human-reserved.

---

## 4. Prospective TD613 & Dome-World Applicability Crosswalk (`RPB-32.E` — STRICTLY PROSPECTIVE / RESERVED)

*Zero separate systems below have been modified, tested, or qualified under this V4.1 commission.*

| Commissioner-Owned System | Prospective Assurance Property | Required Independent Evidence | Assumptions Needing Independent Verification | Methodological Incompatibility / Boundary |
| :--- | :--- | :--- | :--- | :--- |
| **Loom** *(testing RESERVED for upcoming commission)* | Assayable defeatability under 2026 frontier AIINT/CI & multi-receiver compositional leakage (`L <= 0.5`, `J <= 0.1`); Holonomy return vs. non-invertible monoid disclosure | External independent corpus trials, multi-receiver blind recovery benchmarks, non-shared evaluator implementation | Independent acquisition frame; zero shared THOMA/Loom evaluator circularity (`RPB-33.D`) | THOMA's deterministic finite-world quotient does not directly model stochastic frontier-LLM pretraining memorization without empirical probes. |
| **Information Dome** | Quantitative information-flow boundary, longitudinal `G4 × G5` pinch resistance, and Western Horizon Golden Egg `E* = {L, R, J, G, C}` measurement custody | Immutable same-episode matched control/protected empirical returns (`G` & `C` surfaces) | Independent external acquisition outside repository harnesses | Synthetic countermodels confer `0` Golden Egg credit (`western_horizon_empirical_credit = 0`). |
| **Safe Harbor** | Constant-shape zero-differential ingress noninterference, P-044 register invariance, and zero-echo refusal receipt schemas | Live hosted HTTP ingress timing/size audits + multi-instance Neon revocation replay tests | Network/CDN layer preserves padded constant-shape envelope | Browser-only standalone offline model lacks server-side CDN/network timing channels. |
| **Recon Salon** | Observatory five-room custody, four-way exit, ZETA–FADT transcript governance, and offline/local-host security | Exact-byte standalone + Playwright + native Windows/POSIX host qualification (executed for V4.1; external Challenge No. 4 human-reserved) | Local OS & browser extension integrity | Does not guarantee physical RAM erasure against OS swap/hibernation. |
| **Springald** | Bounded policy reachability (`F6`), stale-completion quarantine, and assume-guarantee contract preservation across chained operations | Dedicated Springald state-transition suite & independent fault-injection harness | Finite-state abstraction faithfully captures Springald runtime concurrency | THOMA's synchronous single-transcript model requires extension for distributed asynchronous consensus. |
| **Marrowline's Adversarial Gate** | Predecessor-named continuation integrity, confused-deputy context compression defense (`Family 9` result types), and non-retroactive ledger custody | Independent hostile continuation replay tests & multi-session Neon custody audits | Strict separation of ordinary chat vs. governed continuation surfaces | Requires live operator-gesture & Portable-AIA semantic fields not synthesized in offline fixtures. |

---

## 5. Adversarial–Protective Duality Crosswalk (`RPB-33.A` — 6-Column Mapping)

Strictly distinguishes **Formal Duality**, **Methodological Correspondence**, **Speculative Analogy**, and **Demonstrated Protective Efficacy** (none claimed externally):

| Qualified THOMA Instrument | Demonstrated Mathematical / Evidentiary Capability | Prospective Protective Proposition | Required Correspondence Assumptions | Failure / Break Conditions | Required Independent Empirical Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **QIF / DPI & Probabilistic Noninterference (`computeExactQifMetrics`, `evaluateProbabilisticNoninterference`)** | Exact finite-model $H(\Omega), H_\infty(\Omega|A), I(\Omega; A)$, TV & KL divergence | Bounds observer leakage $L \le 0.5\text{ bits}$ across Loom/Safe Harbor projections (*Formal Duality in Finite Models*) | Complete finite observable alphabet; zero unmodeled side-channel leakage | Out-of-model timing/metadata channels or open-vocabulary LLM leakage | Independent external receiver leakage measurements across matched control/protected corpora |
| **ZETA–FADT Quotient & Non-Submodular Probe Synthesis (`zeta-fadt-quotient.js`)** | Exact finite equivalence-class refinement, XOR synergy detection ($I(T;P_1)=I(T;P_2)=0, I(T;P_1,P_2)=1$), FADT discrepancy | Detects compositional joining synergy $J > 0.1$ & longitudinal `G4 × G5` pinch (*Methodological Correspondence*) | Declared probe library covers attacker's actual cross-session observables | Unmodeled external side-information or continuous embedding manifolds (`LAB-28`) | Independent multi-receiver blind linkage trials outside shared THOMA code |
| **Epistemic Countermodels & Rank Tie Guard (`runEpistemicCountermodelSuite`, `rankDiscoveryCandidates`)** | Preserves underdetermination under $A(W_0)=A(W_1)$; separates direct observation from assertions/multiplicity | Ensures protective reconstruction distance $R \le 0.2$ is not inflated by false closure (*Methodological Correspondence*) | Verifier restricted strictly to admitted public record $A$ | Leaked side-labels or correlated evaluator bias | Blind external human/adversary reconstruction trials with independently held ground truth |
| **Plane 2 Exact $\mathbb{Z}[\sqrt{5}]$ & Aperture SVD (`plane2-exact-algebra.js`, `APERTURE.md`)** | Exact rational/quadratic-integer arithmetic & rank/nullity conditioning audit | Supports geometric binding surface $G$ without float rounding drift (*Prospective Instrumentation Only*) | Measured empirical features embed faithfully into declared geometric basis | Basis mismatch or uncalibrated empirical noise covariance | Same-episode empirical geometric measurements in external Dome-World trials |
| **Temporal Custodian, `R39` Discovery Ledger & `RPB-16` Replay Stability** | Monotonic ISO-8601 chronology, non-retroactive snapshots, deterministic replay | Supports matched control/protected return custody $C$ (*Prospective Custody Only*) | Honest append-only external timestamp & non-shared custody anchor | Retroactive cherry-picking, omitted failed episodes, or clock manipulation | External third-party timestamped custody receipts across paired control/protected runs |
| **Clean-Room Proof Verifier & Non-Stubbed Mutation Oracle (`RPB-34.C, I`)** | Independent axiom checks (`5/5` valid, `5/5` tampered rejected) & `MS = 1.0` over real perturbed code | Prevents circular self-attestation in protective qualification (*Methodological Correspondence*) | Verifier & oracle share zero mutable logic with evaluated protective system | Shared developer assumptions or unmodeled specification gaps (`RPB-33.D`) | Independent third-party clean-room re-implementation of verifier/oracle |

---

## 6. Controlled Protective Countermodels (`RPB-33.B`), Non-Circularity (`RPB-33.D`) & Golden Egg Acquisition Readiness Specification (`RPB-33.C, E`)

### 6.1 Four Controlled Protective Countermodels (`PROTECTIVE_DUALITY_RPB33_V4_1.json` — `4/4 PASS`)
- `PROT_01_SATISFIED` ($L=0.12, R=0.08, J=0.03$, complete model) -> `PROTECTIVE_GUARANTEE_SATISFIED`
- `PROT_02_VIOLATED` ($L=0.88, R=0.42, J=0.31$, complete model) -> `PROTECTIVE_GUARANTEE_VIOLATED`
- `PROT_03_UNDERDETERMINED` ($L=\text{null}, R=0.14, J=\text{null}$, complete model) -> `PROTECTIVE_GUARANTEE_UNDERDETERMINED`
- `PROT_04_UNSUPPORTED_MODEL` ($L=0.10, R=0.05, J=0.02$, incomplete observation model) -> `UNSUPPORTED_BY_ADMITTED_OBSERVATION_MODEL`

### 6.2 Independence & Non-Circularity Rule (`RPB-33.D`)
- THOMA and Loom share deterministic TD613 mathematical libraries (FADT, QIF, Plane 2/4 primitives) and therefore **cannot serve as sole mutual validators**.
- Any future protective qualification of Loom MUST separate: (1) protected payload generation, (2) independent external acquisition/observation, (3) an independently implemented adversary/evaluator, and (4) human-custodian adjudication.

### 6.3 Prospective Golden Egg ($E^*$) Acquisition Readiness Specification (`RPB-33.C, E` — `western_horizon_empirical_credit = 0`, `UNEARNED_HELD`)
To reopen Western Horizon (`#1002`) under explicit future human authorization, a candidate Golden Egg acquisition must satisfy ALL FIVE surfaces in one immutable, externally witnessed same-episode empirical frame:
1. **Remaining Instrumentation Required:** Independent external multi-receiver evaluator (not sharing THOMA/Loom codebase), calibrated empirical noise-covariance estimator for `G`, and external third-party timestamping anchor for `C`.
2. **Independent Witnesses Required:** Distinct human/institutional ground-truth custodian holding private unprotected/protected pairings until post-reveal scoring, plus independent external adjudicator verifying `L <= 0.5 bits`, `R <= 0.2`, `J <= 0.1`, `G`, and `C`.
3. **Custody Requirements:** Append-only immutable pre-commitment hash lodged before acquisition; non-erasure retention of all failed, inconclusive, and interrupted episodes; strict exclusion of synthetic fixtures from empirical denominators.
4. **Preregistered Experimental Conditions:** Pre-committed sample size, power calculation, multiple-comparison control (Holm/BH), matched control/protected episode pairing, and explicit falsification thresholds signed by **Tawanna C. Miller** (`tauric.diana.613`) before execution.
5. **Preserved Standing:** **`western_horizon_empirical_credit = 0`** · **`golden_egg_status = UNEARNED_HELD`** · Western Horizon remains at rest pending explicit future human reopening authority.

---

𝌋 · Human closure and authorization of any future external system testing or Western Horizon reopening remain strictly reserved to **Tawanna C. Miller** (`tauric.diana.613`). · ⟐SAC[X6ZNK5NO51]
