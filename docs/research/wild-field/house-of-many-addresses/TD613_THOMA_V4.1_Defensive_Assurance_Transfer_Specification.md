# TD613 · THOMA V4.1 — Portable Defensive Assurance Transfer Specification (`RPB-32.D/E`)

**Commission:** `TD613.WILD.FIELD.THOMA.RECONCILIATION.QUALIFICATION.V4.1.UPDATE` (`RPB-32.D`, `RPB-32.E`)  
**Custodian & Principal:** Tawanna C. Miller (`tauric.diana.613`)  
**Status:** **PROSPECTIVE / NON-OPERATIONAL SPECIFICATION (RESERVED)** — *Establishes portable verification and assayable defeatability discipline for commissioner-owned TD613 & Dome-World instruments. Authorizes zero modification, testing, or deployment of separate TD613 systems under this V4.1 commission; Loom testing remains RESERVED for a subsequent commission.*

---

## 1. Threat-Model Declaration & Trust-Boundary Inventory

This specification transfers THOMA V4.1's adversarial-qualification methodology into a reusable blueprint applicable across commissioner-owned cryptographic, custodial, and countersurveillance laboratories:

1. **Declared Adversary Capabilities:**
   - Passive & active multi-surface observers correlating outputs across independent sessions, providers, or derivation projections (compositional XOR / longitudinal pinch).
   - Malicious or stale RPC/API providers returning contradictory observations, omitted block ranges, shared-upstream cloned confirmations, or out-of-order async completions.
   - Cross-origin browser attackers probing local loopback bridges (CSRF, DNS rebinding, HTTP 3xx SSRF redirects, Win32 `SO_REUSEADDR` port hijacking).
   - Confused-deputy context compression, verdict-equivalence decomposition, or silent background redaction erasing epistemic provenance.
2. **Explicitly Out-of-Model Threats (Non-Guarantees):**
   - Compromised host OS kernel, physical RAM/swap dumps, screen capture, system clipboard history, and privileged browser extensions.
3. **Asset & Trust-Boundary Inventory:**
   - **T1 (Volatile Secret RAM):** Mnemonics, WIFs, raw private keys, BIP-39 passphrases, operator secrets (`daemon.mjs` IPC or zeroizable tab buffers).
   - **T2 (Loopback Ingress Membrane):** `127.0.0.1` HTTP server (`SO_EXCLUSIVEADDRUSE` on Win32, `scrypt` secret, `HttpOnly; SameSite=Strict`, CSRF, `Cache-Control: no-store`).
   - **T3 (Encrypted Portable Custody):** `.td613vault` AES-256-GCM archives with atomic decrypt-before-swap enforcement.
   - **T4 (Typed Evidence & Quotient Spine):** Append-only transcript, `EVIDENCE_CLASSES`, FADT/ZETA quotient fibers, proof certificates, and WeakMap-sealed blind ground-truth custodians.
   - **T5 (External Interfaces):** Multi-provider batched RPCs, contract inspection, and 9-stage permission-operation lifecycles.

---

## 2. Portable Invariant Registry & Evidence Admissibility Rules

Every candidate TD613 instrument undergoing qualification under this specification MUST declare and verify:

- **INV-01 (Epistemic Non-Promotion):** `SOURCE_ASSERTION`, `DIRECT_OBSERVATION`, `HYPOTHESIS`, and `INFERRED_RELATIONSHIP` remain strictly typed across ingestion, ranking, export, and restore; missingness (`UNAVAILABLE`) is never coerced to numerical `0`, and absent timestamps remain `null`.
- **INV-02 (Non-Amplification & Data Processing):** Deterministic post-processing never earns independent acquisition credit ($I(\Omega; f(A)) \le I(\Omega; A)$ and $I(\Omega; f(A) \mid A) = 0$). Offline structural multiplicity never breaks direct empirical ties.
- **INV-03 (Observational Equivalence & False-Closure Resistance):** Under $A(W_0) = A(W_1)$ with $\Omega_0 \neq \Omega_1$, the instrument preserves underdetermination and unconceals any coincidence-correctness failure without retroactively rewriting prior states when later evidence $X$ with $I(\Omega; X \mid A) > 0$ arrives.
- **INV-04 (Atomic Custody & Non-Erasure):** Failed vault decryption or malformed input never overwrites active valid state; rejected inputs retain `raw_input_preserved` visibility; zero silent background redaction (explicit operator `[Yes/No]` on export only).
- **INV-05 (Clean-Room Independent Verification):** Mathematical and security invariants carry proof certificates verified by a clean-room verifier separated from generator logic, plus mutation testing (`MS = K/(M-E)`) evaluated by an independent reference oracle.
- **INV-06 (Permission-Operation Non-Ambiguity):** State transitions distinguish preparation, simulation, dry-run signing, submission, `SUBMISSION_OUTCOME_UNKNOWN`, pending, reverted, receipt-validated, and observed post-state (`receipt_refresh_re_broadcast_permitted: false`; `causal_attribution = UNESTABLISHED`).

---

## 3. Controlled Specimen, Countermodel, Assay & Requalification Protocol

1. **Preregistration Before Measurement:** Emit a SHA-256-bound charter declaring hypotheses, strata, sample sizes, statistical tests (Clopper–Pearson CI, paired permutation, bootstrap, Holm–Bonferroni, BH FDR, Brier, DRO TV-ball), comparators, and falsification/inconclusive rules before running trials.
2. **Specimen Separation & WeakMap Custody:** Separate development fixtures, validation sets, and blind unseen qualification specimens inside a custodian isolated from evaluator functions; record any session-level role overlap honestly.
3. **6-Class Countermodel Battery:** Require synthetic world pairs covering identity aliasing, witness provenance divergence, zero-MI identical observations, custody history divergence, causal history divergence, and evidentiary incompleteness.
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

𝌋 · Human closure and authorization of any future external system testing remain strictly reserved to **Tawanna C. Miller** (`tauric.diana.613`). · ⟐SAC[X6ZNK5NO51]
