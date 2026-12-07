<!--
CUSTODY_CLASS: PUBLICATION_HYGIENE_SANITIZED_DERIVATIVE
ORIGINAL_PATH: historical/returns/emergence_hq_aperture_r2_and_exploratory_advancement_return.md
ORIGINAL_BYTES: 15337
ORIGINAL_SHA256: 5faf69c471258bdf7d5df9da6bec74986f4a778afcad6aca7e18ace181a216d5
TRANSFORMATION_RECORD: ../HISTORICAL_SANITIZATION_LEDGER.json
-->

> **Custody Notice (Publication-Hygiene Derivative):** Original file `emergence_hq_aperture_r2_and_exploratory_advancement_return.md` (`15337` B, SHA-256 `5faf69c471258bdf7d5df9da6bec74986f4a778afcad6aca7e18ace181a216d5`) is preserved unmodified in origin custody; this `*.sanitized.md` derivative normalizes only local workstation/profile/worktree filesystem paths recorded in [`HISTORICAL_SANITIZATION_LEDGER.json`](../HISTORICAL_SANITIZATION_LEDGER.json) while keeping all mathematical values, commit SHAs, SHA-256 digests, falsifications, and governance rulings byte-meaningful and unaltered.

---
# TD613 · EMERGENCE HQ
## Aperture Experimental Research Estate — Receiving Commission Return (R2 Rehabilitation, Exploratory Advancement v0.2 & Portability Remediation)

**Receiving Archive Audited & Preserved Untouched:** `Emergence_HQ_Aperture_v32_Rehab_Handoff_Kit.zip` (`6,925,495` B · SHA-256 `339245bb86bbb37e99d4b2987495e32c5c3e64680dd1097b39404acce591ab37`)  
**Preserved HTML Lineage (All Three Editions Independently Recoverable):**
- **Original Predecessor (Untouched):** `Aperture_v3_2-alpha.html` (`1,338,264` B · SHA-256 `fe75d6d64d5181e8c157c2f93cfa7a89cedf1421ac317a8986abb3ca96a4d518`)
- **R1 Experimental Milestone (Untouched):** `Aperture_v3_2-alpha-exp-rehab-r1.html` (`1,382,451` B · SHA-256 `11ad59f170b1c756d2f632337dc26d0dcdaaea31c355fa2ad64d85d8389facb3`)
- **New Separately Versioned R2 Successor:** `<LOCAL_DOWNLOADS>/Aperture_v3_2-alpha-exp-rehab-r2.html` (`1,394,999` B · `28,336` lines · `Δ from R1 = +12,548` B · SHA-256 `e28a39399810da81ef74f241469f57f97f7206328e08493f6358620232670a37`)

**New POSIX-Clean Portable Estate Archive (Available in Both Artifact Dir & `<LOCAL_DOWNLOADS>/`):**
- `Emergence_HQ_Aperture_v32_Rehab_R2_and_Exploratory_Estate_Kit.zip` (`4,752,834` B · `26` files · **`0` backslash entries in binary ZIP Central Directory** · SHA-256 `557c40fe7ec62a9e69870edda1d36bcef4db8d96a567efb7cac23d7fd730228d`)

**Disposition:** Independent reproduction, R1-to-R2 bounded engineering closure (`18/18 PASS`), independent exploratory mathematical advancement (`v0.2` preserving `v0.1` + `MOSAIC-01`, `MOSAIC-02`, `CLAIM-01`), portability remediation, and 10-environment applicability assessment complete. **Zero canonical repository mutation, zero cross-repository implementation, zero deployment, zero protected-research reopening, zero scientific promotion (`classification_replay_stability` remains `HELD_NOT_YET_WITNESSED`), and zero Dome-World preregistration execution performed. Human closure remains required.**

---

## 1. Separately Versioned Aperture R2 Closure of All Six R1 Examination Findings (`18/18 PASS`)

Before recommending any canonical repository adoption, all five reproduced Amari findings **plus** the sixth outer-`audit()` vs. inner-`evaluateCandidateProbeStability()` disposition discrepancy were resolved cleanly inside separately versioned **`Aperture_v3_2-alpha-exp-rehab-r2.html`** (leaving Predecessor and R1 untouched, with exact sanitized diffs `r1_to_r2.diff` and `predecessor_to_r2.diff` carried in the kit):

| Finding | Defect Witnessed in Unchanged R1 | R2 Engineering Closure (`e28a3939...`) | Qualification Check |
| :---: | :--- | :--- | :---: |
| **#1** Missing covariance for declared space | `covariance_space: 'OBSERVATION_NOISE'` (or `'LATENT_METRIC'`) with no matrix fell through to unweighted Euclidean `PROPOSE` | Single shared `resolveAndValidateCovarianceGeometry()` fails closed as `NOISE_GEOMETRY_INCOMPLETE / ABSTAIN` (`MISSING_COVARIANCE_MATRIX_FOR_DECLARED_SPACE`) across API and UI | `C13` (**PASS**) |
| **#2** Unrecognized space / incompatible covariance | Indefinite `[[1,2],[2,1]]` bypassed validation under `'UNRECOGNIZED_SPACE'`, `'NONE'`, and mismatched fields | Enforces strict allowlist `{'NONE', 'OBSERVATION_NOISE', 'LATENT_METRIC'}` and rejects `UNRECOGNIZED_COVARIANCE_SPACE`, `INCOMPATIBLE_COVARIANCE_DECLARATION`, and `AMBIGUOUS_DUAL_COVARIANCE_DECLARATION` | `C14` (**PASS**) |
| **#6** Outer `audit()` vs. inner evaluator discrepancy | Passing `covariance_space: 'OBSERVATION_NOISE'` + invalid `noise_covariance` produced outer `PROPOSE` contradicting inner `REJECT` | Unified resolver + identical fail-closed precedence + defensive propagation guard guarantees `0` outer/inner divergence across all `10` adversarial combinations tested | `C15` (**PASS**) |
| **#3** `runMatrixUi()` silent `UNDECLARED` mutation | Line `27569` silently rewrote `#ed32UncertaintyStatus` from `UNDECLARED` to `VALID_DECLARED` | Mutation removed; dropdown stays `UNDECLARED`, `#ed32StepTopProbe` disables, receipt returns `UNDECLARED_OPERATOR_GEOMETRY / ABSTAIN` | `C16` (**PASS**) |
| **#4** Sequential `stepTopProbeUi()` observation covariance rebind | Appending probe under `OBSERVATION_NOISE` left stale $2\times 2$ matrix on 2-row operator with remaining candidates → dimension-mismatch crash | Preserves realized $m\times m$ covariance in `window.apertureV32LastRealizedObsCovariance`; clears next-step cov & enters explicit `NOISE_GEOMETRY_INCOMPLETE / ABSTAIN` with rebinding prompt when candidates remain (never fabricating unmeasured cross-covariances); retains $m\times m$ matrix cleanly for operator-only whitened `ASK_NOTHING` when pool reaches `[]` | `C17` (**PASS**) |
| **#5** Exhausted candidate-pool UI retention | `if (cands.length)` skipped textarea update on final probe, retaining applied probe as stale candidate | Always writes `JSON.stringify(cands)` (including `'[]'`), disables `#ed32StepTopProbe`, displays `CANDIDATE POOL EXHAUSTED (0 remaining candidates — operator-only audit)` | `C18` (**PASS**) |

- **Preserved R1 Gains & Governance (`C01–C12`):** All 12 original qualification conditions pass verbatim (`18/18` total, `0` external requests, `0` page errors); Patch Bay remains `42/42` (`inventoryContinuity: 1/1`); built-in `exp.selfTest()` expanded to **`16/16`** (`6/6` inherited scalar + `10/10` matrix); `classification_replay_stability` remains **`HELD_NOT_YET_WITNESSED`**.

### R2 Live `@2x` Browser Witnesses (`aperture_r2_witnesses/`)

````carousel
![R2 C16: UNDECLARED uncertainty preserved as ABSTAIN without silent mutation](aperture_r2_witnesses/r2_01_undeclared_preserved_abstain.png)
<!-- slide -->
![R2 C17: Sequential OBSERVATION_NOISE step enters clean rebinding ABSTAIN without fabricating covariances](aperture_r2_witnesses/r2_02_sequential_cov_rebind_abstain.png)
<!-- slide -->
![R2 C18: Exhausted candidate pool writes empty array [] and runs clean operator-only audit](aperture_r2_witnesses/r2_03_exhausted_pool_operator_only.png)
````

---

## 2. Independent Mathematical Advancement v0.2 (Resolving `MOSAIC-01`, `MOSAIC-02`, `CLAIM-01` & Advancing Beyond Reproduction)

Preserved `exploratory_lookahead_and_mosaic_targeting.mjs` (v0.1) remains untouched alongside **`exploratory_lookahead_claim_mosaic_v02.mjs`** (v0.2), verified in pure Node.js via `harnesses/run_exploratory_v02_experiments.mjs` (`receipts/exploratory_v02_advancement_receipt.json`, **`overall_pass: true`**):

### 2.1 `CLAIM-01` → Three-Layer Gauss–Markov Claim-Relative Identifiability & Unit-Invariance Law
Amari's `CLAIM-01` ($M_1 = [[1,0]]$ vs. $M_2 = [[10^{-12}, 0]]$ on $c=[1,0]$) proved that absolute row tolerances conflate algebraic row-space inclusion with signal-to-noise scale. v0.2 separates three orthogonal layers (using scale-safe one-sided Hestenes–Jacobi SVD directly on $M/\|M\|_{\max}$, never forming $M^\top M$ so zero singular values avoid $\sqrt{\varepsilon_{\text{mach}}} \approx 10^{-8}$ precision halving):
1. **Layer 1 — Exact Row-Normalized Structural Estimability:** Invariant under any positive row/global scaling $M \mapsto DM$: BOTH $M_1$ and $M_2$ yield `STRUCTURALLY_ESTIMABLE` (`nullspace_blind_fraction = 0`).
2. **Layer 2 — Relative-SVD Numerical Rank Estimability:** Uniformly scaled $M_2 = [[10^{-12}, 0]]$ stays `NUMERICALLY_ESTIMABLE_AT_RELATIVE_SCALE` ($\tau_{\text{rel}} = 2\times 10^{-24}$), while mixed-scale $M_3 = [[1,0],[0,10^{-14}]]$ cleanly surfaces `NUMERICALLY_RANK_ECLIPSED_BY_MIXED_SCALE`.
3. **Layer 3 — Uncertainty-Conditioned Practical BLUE Recoverability:** Exact Gauss–Markov variance $\operatorname{Var}(\widehat{c^\top x}) = c^\top(M^\top \Sigma_{\text{obs}}^{-1} M)^{+} c$ and SNR gain $g_{\text{eff}} = \|c\|_2 / \operatorname{Std}(\widehat{c^\top x})$:
   - Under unit noise $\Sigma_{\text{obs}} = [[1]]$: $M_2$ is `STRUCTURALLY_ESTIMABLE` yet `PRACTICALLY_UNRECOVERABLE_UNDER_DECLARED_NOISE` ($\operatorname{Std} = 10^{12}, g_{\text{eff}} = 10^{-12}$).
   - Under consistently rescaled units $\Sigma_{\text{obs}} = [[10^{-24}]]$: $g_{\text{eff}} = 1.000$ (`PRACTICALLY_RECOVERABLE` — **exact unit-invariance verified**).
   - Without a declared noise model: fails closed as `UNDECLARED_NOISE_MODEL`.
   - Multi-claim audit (`evaluateMultiClaimFamilyV2`) flags `claim_gaming_warning: true` and reports `unmonitored_nullspace_dimension = 2` whenever narrow claim satisfaction hides blind directions.

### 2.2 `MOSAIC-01` → Exact Simplicial-Nerve Subset Coverage Theorem
For domains $\mathcal{D} = \{D_1, \dots, D_r\}$ over $U$, covered subsets are the **union** $\mathcal{C}(\mathcal{D}) = \bigcup_i 2^{D_i}$, never $\sum_i 2^{|D_i|}$, and $\mathcal{C}(\mathcal{D}) = 2^U \iff \exists i : D_i = U$. On `{A,B}` and `{B,C}`:
- `computational_subset_budget = 8` · `duplicate_overlap_evaluations = 2` · **`unique_covered_subset_count = 6`** · **`omitted_cross_domain_subset_count = 2`** (`[[0,2], [0,1,2]]` = `{A,C}` and `{A,B,C}`) · `omitted_cross_domain_subsets_exist = true` · `independently_witnessed_interaction_recovery = false` (explicitly separating combinatorial coverage from empirical interaction recovery).

### 2.3 `MOSAIC-02` → Four-Way Factorization of Global Breakdown & Revised Track F Controls
Column-norm equilibration $M_{\text{eq}} = M D_{\text{col}}^{-1}$ removes coordinate/domain spectral-scale mismatch while preserving exact rank and cross-column collinearity angles, separating four orthogonal failure modes across five verified regimes:

| Regime | Global $\kappa_{\text{eff}}$ | Scale Spread | Equilibrated $\kappa_{\text{eff}}$ | Interface Amp. | Gluing Residual | Classified Breakdown Source(s) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Control F1** (Scale-matched decoupled `diag(1,1)`) | `1.0` | `1.0` | `1.0` | `1.0×` | — | `NONE_DETECTED_WITHIN_DECLARED_BOUNDS` |
| **Control F2 (`MOSAIC-02`** `diag(1,100)`) | **`100.0`** | **`100.0`** | **`1.0`** | **`1.0×`** | — | **`INTER_DOMAIN_SPECTRAL_SCALE_INCOMPATIBILITY`** ONLY |
| **Seam Mosaic (`S11`** `0.99`-seam on `D1_core`, `D2_core`) | **`199.0`** | `1.0` | **`199.0`** | **`141.42×`** | — | **`TRUE_INTERFACE_SEAM_FRAGILITY`** ONLY |
| **Data Contradiction (`S09`** with $y=[2,0,5,1]$) | `1.414` | `1.0` | `1.414` | `1.0×` | **`2.12132`** | **`OBSERVATION_VECTOR_GLUING_INCONSISTENCY`** |
| **Rank-Deficient Mosaic** (`nullity = 1`) | `1.414` | `2.0` | `1.414` | `1.414×` | — | **`GLOBAL_RANK_DEFICIENCY`** |

Track F's naive decoupled control is formally replaced in `docs/DOME_WORLD_PREREGISTRATION_CANDIDATE_BRIEFS_REV2.md` by **Control F1** (scale-matched) and **Control F2** (`MOSAIC-02` scale-mismatched).

### 2.4 Bounded Lookahead Hierarchy (`LOOKAHEAD-H3`), Zero-Scalar-Crown Pareto Frontier & Track E Falsifier
- **Strict Bounded-Horizon Hierarchy ($h=1 \subsetneq h=2 \subsetneq h=3$):** In a 4D 3-stage resource-coupled sensor tree, $h=1$ (greedy) locks into `terminal_kappa = 400.0025`, $h=2$ avoids the Step-2 trap yet still falls into a Step-3 trap at `terminal_kappa = 400.0025`, while $h=3$ achieves **`terminal_kappa = 2.0000`** (**200×** gain over $h=2$) — proving finite lookahead is a strict hierarchy rather than a universal optimum.
- **Non-Scalar Terminal-vs-Intermediate Pareto Frontier (Unifying `D1b` + `D3`):** Preserves two non-dominated schedules without scalar-crown collapse: Schedule X (`terminal_kappa = 1.4142`, `max_intermediate_kappa = 2000.0005`) vs. Schedule Y (`terminal_kappa = 2.1963`, `max_intermediate_kappa = 2.1963` — **910×** safer intermediate conditioning).
- **Track E Misspecified-Covariance Falsifier (200-Draw Monte Carlo):** Falsely assuming $\hat{\rho} = 0.9$ under truly isotropic noise ($\rho = 0$) selects `P_DIAG` over `P_ORTH` and degrades empirical RMSE from `0.14184` to `0.17301` (**`+22.0%`** error inflation).

---

## 3. Portability Audit of R1 Archive vs. POSIX-Clean R2 Estate

| Portability Dimension | Preserved R1 Archive (`339245bb...`) | New R2 Estate Archive (`557c40fe...`) |
| :--- | :--- | :--- |
| **ZIP Central-Directory Path Separators** | **`32 / 35` Windows backslash (`\`) entries** (from PowerShell `Compress-Archive`) | **`0 / 26` backslash entries** (verified via raw binary ZIP Central-Directory parser; 100% POSIX `/`) |
| **Windows Filesystem / Drive Dependencies in Harnesses** | `USERPROFILE`, hardcoded `<LOCAL_WORKSPACE>/.../playwright`, and hardcoded `<LOCAL_WORKTREE>/...` | **`0` drive-letter or `USERPROFILE` leaks** (`os.homedir()`, `import.meta.url`, `PLAYWRIGHT_PATH` / standard module lookup) |
| **Playwright-Less Sandbox Execution** | Required Playwright for all verification scripts | `harnesses/run_exploratory_v02_experiments.mjs` & `harnesses/verify_r2_estate_offline.mjs` execute pure-Node verification unconditionally and auto-run live Chromium 18/18 qualification whenever Playwright is present |

---

## 4. Ten-Environment Cross-TD613 Applicability Summary (No Presumed Universal Transferability)

Full domain-by-domain table and non-transferability ceilings are recorded in `docs/CROSS_TD613_APPLICABILITY_ASSESSMENT_REV2.md` across all 10 environments:
- **Near-term / directly applicable (`T1–T2`)**: **Aperture Core** (standalone R2 verified `18/18`; canonical repo via `aperture:stage` + updating stale `37/37` Patch Bay test), **Dome-World** (R2 reconciles `a15-r0` whitening; `CLAIM-01` 3-layer connects to holonomy partitions), **Pedagogue & Flow-Core** (non-scalar Pareto frontier operationalizes structural route burden without user scoring; fail-closed missing-cov mirrors Cistern law), **Ash Keep** (`MOSAIC-01` exact nerve coverage directly characterizes omitted subsets when decomposing $k > 6$ beyond Stretch 6, strictly isolated from Ash operational custody), **Dollhouse** (multi-specialist audit separating local agreement from seam/scale mismatch), **Atlas & FADT** (`CLAIM-01` structural layer parallels receiver/fiber survival; `MOSAIC-01` nerve union parallels finite union/intersection gaps — while continuous SVD never substitutes for exact discrete FADT quotient law).
- **Bounded / reserved (`T3–T6`)**: **Vixen Cybernetics** (deferred to `C2` behind `C0` and `C1`'s Persistent Podium Companion, strictly preserving `OPERAHOUSE ≠ OPERA ≠ PERFORMER`), **TD613.com & separate repos** (`T6`), and **Western Horizon / protected Flight** (`T5` — strictly closed).

---

## 5. Canonical Adoption Recommendation & Authority Boundary

1. **Recommendation on R1 vs. R2:** Do **not** stage R1 directly into canonical `app/aperture/`; if Emergence HQ elects to pursue canonical adoption after independent audit of `557c40fe...`, **R2 (`Aperture_v3_2-alpha-exp-rehab-r2.html`, SHA-256 `e28a3939...`)** is the materially sounder candidate because it closes all five Amari findings plus the outer/inner discrepancy (`18/18 PASS`, `16/16` self-test, `42/42` Patch Bay) while preserving `HELD_NOT_YET_WITNESSED`.
2. **All Human Gates Preserved:** Canonical repository adoption (`aperture:stage / compare / promote-staged`), updating repo `tests/aperture-patch-bay.test.mjs`, formal Dome-World preregistration of any of the six revised candidate briefs, cross-repository implementation, Vixen PR `#1730` push/CI, and Vixen `C1` authorization remain strictly reserved to human decision.

OPERAHOUSE ≠ OPERA ≠ PERFORMER

𝌋‌⟐
