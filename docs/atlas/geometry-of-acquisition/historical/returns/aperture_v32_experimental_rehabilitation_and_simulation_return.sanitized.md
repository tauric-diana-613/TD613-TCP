<!--
CUSTODY_CLASS: PUBLICATION_HYGIENE_SANITIZED_DERIVATIVE
ORIGINAL_PATH: historical/returns/aperture_v32_experimental_rehabilitation_and_simulation_return.md
ORIGINAL_BYTES: 24080
ORIGINAL_SHA256: c56b8e03c787c579cc160fce130152de7ff2ab391a12f983fd597a0dfbd47577
TRANSFORMATION_RECORD: ../HISTORICAL_SANITIZATION_LEDGER.json
-->

> **Custody Notice (Publication-Hygiene Derivative):** Original file `aperture_v32_experimental_rehabilitation_and_simulation_return.md` (`24080` B, SHA-256 `c56b8e03c787c579cc160fce130152de7ff2ab391a12f983fd597a0dfbd47577`) is preserved unmodified in origin custody; this `*.sanitized.md` derivative normalizes only local workstation/profile/worktree filesystem paths recorded in [`HISTORICAL_SANITIZATION_LEDGER.json`](../HISTORICAL_SANITIZATION_LEDGER.json) while keeping all mathematical values, commit SHAs, SHA-256 digests, falsifications, and governance rulings byte-meaningful and unaltered.

---
# APERTURE v3.2-ALPHA — EXPERIMENTAL REHABILITATION, SIMULATION CAMPAIGN, SECOND-PASS MATHEMATICAL INQUIRY & EMERGENCE HQ PORTABLE HANDOFF RETURN

**Receiving intelligence:** Kenough  
**Track:** Track 2 — Standalone Aperture Experimental Rehabilitation, Simulation & Emergence HQ Portable Handoff *(strictly separated from Vixen PR `#1730` C0 engineering in [vixen_c0_engineering_and_crosswalk_return.md](vixen_c0_engineering_and_crosswalk_return.md))*  
**Untouched Downloads Predecessor:** `<LOCAL_DOWNLOADS>/Aperture_v3_2-alpha.html` (`1,338,264` B · `27,354` lines · SHA-256 `fe75d6d64d5181e8c157c2f93cfa7a89cedf1421ac317a8986abb3ca96a4d518` · **verified untouched**)  
**Versioned Downloads Experimental Successor:** `<LOCAL_DOWNLOADS>/Aperture_v3_2-alpha-exp-rehab-r1.html` (`1,382,451` B · `28,105` lines · `Δ = +44,187` B · SHA-256 `11ad59f170b1c756d2f632337dc26d0dcdaaea31c355fa2ad64d85d8389facb3`)  
**Emergence HQ Portable Handoff Kit (Verified Offline):**
- Directory: `portable_deliverables/Emergence_HQ_Aperture_v32_Rehab_Handoff_Kit/` (`31` files, `0` path-hygiene leaks)
- Archive: `portable_deliverables/Emergence_HQ_Aperture_v32_Rehab_Handoff_Kit.zip` (`6,907,575` B · SHA-256 `171c6f9fbd3dd565738edc65f4584367bec5f51d83881db6e9abdbcbf31ec349`)

**Disposition:** Bounded experimental standalone rehabilitation, preregistered 12-condition comparative qualification (`12/12 PASS`), 13-family simulation campaign (`S01–S13`), second-pass mathematical inquiry (`D1–D5`), and offline-verified Emergence HQ portable handoff complete. **Zero canonical repository files under `app/aperture/` or `app/engine/aperture-*` were modified; zero promotion or deployment performed; `classification_replay_stability` remains `HELD_NOT_YET_WITNESSED`; human closure remains required.**

> [!IMPORTANT]
> **Epistemic Boundary Declaration:** Throughout this return, **Native Standalone Aperture Outputs**, **External Synthetic Ground-Truth Verifiers**, **External TD613 Repo Fixtures**, and **Newly Authored Exploratory Mathematical Modules** are explicitly demarcated. Passing synthetic simulations or deterministic replay confers **zero** empirical replication credit, **zero** scientific promotion authority, and **zero** automatic repository promotion.

---

## 1. Standalone vs. Repository Parity Clarification & Exact Root Causes

Direct forensic inspection of untouched `Aperture_v3_2-alpha.html` against canonical repository `app/engine/aperture-v32-typed-epistemic-deficit.js` and Dome-World `a15-r0` resolved a critical architectural distinction separating **parity porting**, **defect correction**, and **exploratory math**:

| Layer | Untouched Standalone (`Aperture_v3_2-alpha.html`) | Canonical Repository (`app/engine/` & `tests/`) | Rehabilitated Standalone (`Aperture_v3_2-alpha-exp-rehab-r1.html`) |
| :--- | :--- | :--- | :--- |
| **Matrix SVD & Candidate Probe Evaluation (B.1)** | **ABSENT (Scalar-Only Runtime):** `#apertureV32TypedEpistemicDeficitRuntime` exposed only `{ audit, classify, selfTest }`. Calling `audit({ current_operator: ... })` threw `TypeError: latent_dimension must be finite`. | Present in `aperture-v32-typed-epistemic-deficit.js`, **with three bugs**: (1) evaluated `nullity ≥ 2` partial lifts using full-dim $\sigma_d = 0$ and `cond = 10000`, over-rejecting every lawful intermediate probe; (2) validated `noise_covariance` without whitening SVD; (3) accepted singular PSD covariances (`[[1,1],[1,1]]`) as `valid: true`. | **Parity-ported & repaired:** Full Jacobi SVD, dual full-dim + rank-restricted ($\sigma_{r'}, \kappa_{\text{eff}}$) metrics, explicit `ACCEPT_INTERMEDIATE_RANK_LIFTING_PROBE` ($\nu' > 0$) vs. `ACCEPT_STABLE_WIDENING_PROBE` ($\nu' = 0$), strict-SPD rejection of singular covariances (`SINGULAR_NOISE_COVARIANCE`), exact Cholesky $L^{-1}M$ observation whitening & $M\Sigma^{-1/2}$ latent whitening, plus interactive `#ed32MatrixPanel` drawer UI. |
| **Patch Bay Inventory & Self-Test (B.2)** | **FAIL (`42/37`):** `#td613AperturePatchBayContract.expectedInventory.families` already declared **`42`**, but `#td613AperturePatchBayRuntime.selfTest()` hardcoded stale v3.1 `{ families: 37 }`. | Repo `tests/aperture-patch-bay.test.mjs` remains pinned at `37/37` (documented for Emergence HQ; repo untouched). | **PASS (`42/42` + `inventoryContinuity: 1/1`):** Reads expected counts from contract, separates `expectedInventory` vs. `observedRuntimeInventory`, verifies full 4-registry lineage (`37` unique pre-v3.2 + `5` v3.2-alpha = `42`, `0` duplicates, `0` missing), and registers `v3.2-addendum` in `schemas()`. |
| **Replay Stability Governance** | `HELD_NOT_YET_WITNESSED` | `HELD_NOT_YET_WITNESSED` (with Dome-World `a15-r0` replay witness) | **Preserved unchanged:** `classification_replay_stability === "HELD_NOT_YET_WITNESSED"` on every receipt, UI readout, and self-test. |
| **Doctrine Kernel Self-Test** | `warn` | Untouched | Inherited unchanged (`warn`) — neither altered nor concealed. |

### Complete 42 Scan-Family Historical Lineage Proof (`scan_family_42_lineage_audit.json`)

- `#apertureToolUseIndex` (v2.x base): **`18`** families (includes `legal_synthesis_scan`)
- `#apertureV295ScanGrammarAddendum` (v2.9.5): **`4`** families (`0` overlap)
- `#apertureV3ScanGrammarAddendum` (v3.0/v3.1): **`16`** families (`1` intentional overlap: `legal_synthesis_scan`) → **Unique Pre-v3.2 Union = `37`** (exact origin of the stale hardcoded `37`)
- `#apertureV32ScanGrammarAddendum` (v3.2-alpha): **`5`** families (`typed_epistemic_deficit_scan`, `conditioning_and_stability_audit`, `uncertainty_geometry_audit`, `question_design_posture`, `classification_replay_stability_hold`)
- **Full Unique Union = `42` = Unified Route Index (`42` entries, `0` duplicates, `0` missing, `0` unattributed).**

---

## 2. Preregistered 12-Condition Comparative Pre/Post Qualification (`12/12 PASS`)

All 12 conditions were preregistered in `preregistered_12_condition_protocol.json` before patching, run against both untouched standalone and canonical repo module (`pre_patch_failure_witnesses.json`), and re-executed inside live headless Chromium against `Aperture_v3_2-alpha-exp-rehab-r1.html` (`post_patch_12_condition_results.json`, `page_errors: []`):

| ID | Qualification Condition | Pre-Patch Standalone | Pre-Patch Repo Module | Post-Patch Standalone (`exp-rehab-r1`) | Verdict |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **C01** | Rank-1 3D glare ($\nu=2$) + probes `[1,1,1]`, `[1,-1,0]`, `[0,1,-1]` | Threw `latent_dimension must be finite` | Over-rejected all (`cond=10000`, `ABSTAIN`) | `[1,-1,0]` & `[0,1,-1]` tie as `ACCEPT_INTERMEDIATE_RANK_LIFTING_PROBE` ($\Delta r=1, \nu'=1, \kappa_{\text{eff}}=1.732$, `completes_full_rank=false`); `[1,1,1]` blocked as `DO_NOT_MANUFACTURE_REDUNDANT_PROBE` | **PASS** |
| **C02** | Sequential descent $\nu: 2 \to 1 \to 0$ | Unavailable | Stalled at Step 1 | Step 1 `INTERMEDIATE` ($\nu=1$) → Step 2 `ACCEPT_STABLE_WIDENING_PROBE` ($\nu=0$) → Step 3 `NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT` / `ASK_NOTHING` | **PASS** |
| **C03** | Higher-dim 5D ($\nu=3$: $r: 2\to 3\to 4\to 5$) | Unavailable | Stalled at Step 1 | Clean 3-step rank lift (`INTERMEDIATE`, `INTERMEDIATE`, `FULL_RANK_REACHED`); redundant `[1,1,0,0,0]` blocked | **PASS** |
| **C04** | Redundant / dependent pool | Unavailable | Blocked | All $\Delta r=0$, `none_acceptable`, overall `ABSTAIN` | **PASS** |
| **C05** | Near-dependent boundary ($\varepsilon = 10^{-1}, 10^{-4}, 10^{-7}, 10^{-15}$) | Unavailable | Rejected *all* (even $10^{-1}$) | $10^{-1}$ accepted; $10^{-4}$ & $10^{-7}$ rejected fragile (`REJECT_CANDIDATE_DUE_TO_NOISE_AMPLIFICATION`); $10^{-15}$ redundant below rank tol | **PASS** |
| **C06** | Full-rank ill-conditioned ($\kappa \approx 10^4$) | Unavailable | Detected | `NUMERICAL_STABILITY_DEFICIT` / `PROPOSE`; selects stabilizing `[0,1]` over redundant `[1,0]` | **PASS** |
| **C07** | Stabilizing without rank lift ($r=3, \sigma_3=0.0002$) | Unavailable | Missed rank-neutral lift | Selects `[0,0,1]` as `ACCEPT_STABILIZING_PROBE_WITHOUT_RANK_LIFT` ($\kappa: 5000 \to 1.0000$) | **PASS** |
| **C08** | Correlated noise ($\rho=0.9$, obs $L^{-1}M$ & latent $M\Sigma^{-1/2}$) | Unavailable | Ignored covariance (picked `[0,1]`) | Euclidean picks `[0,1]` ($\kappa=1.0$ vs $2.618$); Observation $L^{-1}M$ flips winner to `[1,1]` ($\kappa=2.322$ vs $4.359$); Latent $M\Sigma^{-1/2}$ verified | **PASS** |
| **C09** | Incomplete, asymmetric, indefinite & singular $\Sigma$ | Scalar only | Accepted singular PSD silently | Incomplete → `ABSTAIN`; asymmetric (`ASYMMETRIC_NOISE_COVARIANCE`), indefinite (`INDEFINITE_NOISE_COVARIANCE`), singular (`SINGULAR_NOISE_COVARIANCE`) → `REJECT` | **PASS** |
| **C10** | Row-order invariance & tie disclosure | Unavailable | No explicit tie array | Permuted rows produce bit-identical singular values & best probe; `tied_top_candidates` explicitly enumerated | **PASS** |
| **C11** | Threshold crossing & well-conditioned null control ($I_2$) | Scalar only | Validated | Sharp boundary transition across $\kappa_{\text{ceiling}} = 10$; $I_2$ returns `ASK_NOTHING` | **PASS** |
| **C12** | Patch Bay & self-test integrity | **FAIL (`42/37`)** | Repo test pinned `37/37` | Patch Bay `42/42` + `inventoryContinuity: 1/1`; `exp.selfTest()` `6/6` scalar + `6/6` matrix; `HELD_NOT_YET_WITNESSED` intact | **PASS** |

---

## 3. Standalone Interactive UI Witnesses (`@2x` Live Chromium)

All five `@2x` screenshots (`1440×900`, `deviceScaleFactor: 2`, `0` page errors) were captured directly from live `Aperture_v3_2-alpha-exp-rehab-r1.html` and copied to `aperture_rehab_witnesses/` (and bundled inside the Emergence HQ handoff kit):

- **Overview:** [01_aperture_rehab_initial_overview.png](aperture_rehab_witnesses/01_aperture_rehab_initial_overview.png)
- **Step 0 — 3D Glare ($\nu = 2$, `ACCEPT_INTERMEDIATE_RANK_LIFTING_PROBE`):** [02_aperture_rehab_glare_nullity2_step0.png](aperture_rehab_witnesses/02_aperture_rehab_glare_nullity2_step0.png)
- **Step 1 — Sequential Nullity Lift ($\nu = 1$, `ACCEPT_STABLE_WIDENING_PROBE`):** [03_aperture_rehab_glare_step1_nullity1.png](aperture_rehab_witnesses/03_aperture_rehab_glare_step1_nullity1.png)
- **Step 2 — Full Rank Reached ($\nu = 0$, `ASK_NOTHING`):** [04_aperture_rehab_glare_step2_ask_nothing.png](aperture_rehab_witnesses/04_aperture_rehab_glare_step2_ask_nothing.png)
- **Correlated Observation Noise ($\rho = 0.9$, $L^{-1}M$ flips winner to `[1,1]`):** [05_aperture_rehab_correlated_noise_rho09.png](aperture_rehab_witnesses/05_aperture_rehab_correlated_noise_rho09.png)

````carousel
![Step 0: 3D Glare Nullity 2 — INTERMEDIATE_STABLE_RANK_LIFT with HELD_NOT_YET_WITNESSED preserved](aperture_rehab_witnesses/02_aperture_rehab_glare_nullity2_step0.png)
<!-- slide -->
![Step 2: Full Rank 3/3 Reached — NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT / ASK_NOTHING](aperture_rehab_witnesses/04_aperture_rehab_glare_step2_ask_nothing.png)
<!-- slide -->
![Correlated Observation Noise rho = 0.9 — Cholesky L^-1 M flips top probe from [0,1] to [1,1]](aperture_rehab_witnesses/05_aperture_rehab_correlated_noise_rho09.png)
````

---

## 4. 13-Family Simulation Campaign (`S01–S13`) & Empirical Ground-Truth Validation

Executed via `run_aperture_simulation_campaign.mjs` (`simulation_campaign_results.json`, `page_errors: []`), strictly tagging execution origin for every family:

| Family | Execution Origin | Verified Quantitative Finding |
| :--- | :--- | :--- |
| **S01** Progressive 4D reconstruction | `NATIVE_STANDALONE_APERTURE` | Clean 4-step convergence $r: 1\to 2\to 3\to 4$ ($\kappa_{\text{eff}}: 1.0 \to 1.0 \to 1.4142 \to 1.4142$), ending in `ASK_NOTHING` while blocking redundant `[2,2,2,2]`. |
| **S02** 6D high-nullity ($\nu=4$) w/ traps | `NATIVE_STANDALONE_APERTURE` | Rejects `2` fragile traps ($10^{-5}, 10^{-6}$) and `4` redundant rows across 4 sequential steps to full rank `6/6`. |
| **S03** Competing rank-lift vs. stability | `NATIVE_STANDALONE_APERTURE` | **Emergent Stabilize-Before-Widen:** Base $\kappa_{\text{eff}} = 20{,}000$ rejects rank-lifting `[0,0,1]` ($\kappa_{\text{eff}} = 20{,}000 > 100$), selects rank-neutral stabilizing `[0,1,0]` FIRST ($\Delta r=0, \kappa_{\text{eff}} = 1.4142$), then Step 2 accepts `[0,0,1]` cleanly at $\kappa_{\text{terminal}} = 1.4142$. |
| **S04** Full-rank fragile 3D | `NATIVE_STANDALONE_APERTURE` | Stepwise stabilization $\kappa: 15{,}000 \to 10{,}606.6 \to 1.7321 \to$ `ASK_NOTHING`. |
| **S05** Correlated noise ($\rho=0.9$) + **200-draw Monte Carlo ground-truth** | `NATIVE_STANDALONE_APERTURE` + `EXTERNAL_SYNTHETIC_GROUND_TRUTH_VERIFIER` | Native whitening flips `P_ORTH [0,1]` ($\kappa=4.3589$) → `P_DIAG [1,1]` ($\kappa=2.3224$). External 200-draw GLS Monte Carlo on ground truth $x^* = [3, -2]$ confirms empirical RMSE drops from **`0.13999`** (`P_ORTH`) to **`0.10734`** (`P_DIAG` — **`-23.3%` RMSE reduction**, `whitened_selection_lower_rmse: true`). |
| **S06** Equal-coverage claim-blindness | `NATIVE_STANDALONE_APERTURE` + `EXPLORATORY_INSTRUMENT_MODULE` | `opA` (rows $e_1, e_2$) and `opB` (rows $e_3, e_4$) yield identical rank `2` and $\kappa_{\text{eff}}=1.0$ in Aperture, yet opposite claim recoverability (`1.0` vs `0.0`) on $F_1=[1,1,0,0]$ vs. $F_2=[0,0,1,1]$. |
| **S07** Registry dynamics jump vs. commensuration | `EXTERNAL_TD613_REPO_FIXTURE` | Detects discontinuous registry jump $\Delta = 140 > 100$ at $0\to 1$ under `NEAR_COMMENSURATE`. |
| **S08** Shared-layer relaxation | `EXTERNAL_TD613_REPO_FIXTURE` | Cooperative burden `0.100000` (`LOW_COOPERATIVE`) vs. competing burden `1.600000` (`HIGH_COMPETING_DEMANDS`). |
| **S09** Coupled-strata observation contradiction | `EXTERNAL_SYNTHETIC_VERIFIER` | Two locally well-conditioned strata ($\kappa_A = 1.0, \kappa_B = 1.0$) contradicting on shared observable $x_1+x_2$ (`2.0` vs `5.0`) produce cross-stratum gluing residual norm **`2.1213`**, proving matrix-only SVD of $M$ cannot see data-vector gluing contradictions. |
| **S10** Phason susceptibility & standalone Patch Bay | `EXTERNAL_TD613_REPO_FIXTURE` + `NATIVE_STANDALONE_APERTURE` | Reversible `PHASON_DOMINANT_CANDIDATE` (`7.50`) vs. hysteretic `PHASON_HYSTERETIC` ($\Delta_{\text{rev}} = 9$); standalone Patch Bay `42/42 pass`. |
| **S11** Relational mosaic local-vs-global audit | `EXPLORATORY_INSTRUMENT_MODULE` | `D1_core` & `D2_core` each exhibit local $\kappa_{\text{eff}} = 1.40716$, while global $\kappa = 199.0$ concentrates entirely in seam `D_seam_overlap` ($\kappa_{\text{eff}} = 199.0$, boundary coupling `0.705337`), with omitted cross-domain subsets explicitly disclosed (`20 < 64`). |
| **S12–S13** Passive equivalence vs. interventional ablation | `EXTERNAL_TD613_REPO_FIXTURE` (Chamber B) | `passive_observational_equivalence: true`, `mediator_ablation_separates_processes: true`, `30` bounded registry cases stable, hostile $\sigma = 9$ breaks universal invariance. |

---

## 5. Replay Stability & Perturbation Assays (Preserving `HELD_NOT_YET_WITNESSED`)

| Assay | Scope | Observed Result | Epistemic Interpretation |
| :--- | :--- | :--- | :--- |
| **`R1` Deterministic Identical-Input Replay** | 5 cases × 25 runs (`125` live calls) | `bit_for_bit_identical: true`, `canonical_replay_flag_preserved: true` | Establishes software determinism ONLY — NOT empirical cross-environment replay qualification. |
| **`R2` Operator Perturbation Sensitivity** | Interior ($I_2 + \varepsilon E$), glare singular transition ($[[1,1,1],[1,1+\varepsilon,1]]$), and ceiling crossing ($\kappa = 10$) | Interior class 100% invariant ($\kappa \in [1.0, 1.0202]$); rank flips cleanly at tol $\approx 7.35\times 10^{-12}$ with $\kappa_{\text{eff}} = 4.24\times 10^8$ preventing false certification; crisp legitimate flip across $\kappa_{\text{ceiling}}=10$. | Separates robust interior geometry from mathematically legitimate boundary crossings. |
| **`R4` Covariance Correlation Sweep ($\rho \in [0, 0.99]$)** | 14-point sweep on $M=[[1,0]]$, candidates `P_ORTH [0,1]` vs. `P_DIAG [1,1]` | Outer `STRUCTURAL_RANK_DEFICIT` is **100% constant**, while selected optimal probe **flips from `P_ORTH` to `P_DIAG` between $\rho = 0.4$ ($\kappa=1.5275$) and $\rho = 0.5$ ($\kappa=1.3938$)**. | Independently reproduces Dome-World `a15-r0`'s core theorem inside standalone Aperture: **diagnostic stability $\neq$ question-selection stability**. |
| **Canonical Governance Flag** | Every receipt, self-test, & UI box | **`classification_replay_stability === "HELD_NOT_YET_WITNESSED"`** | Preserved strictly intact pending an independent, preregistered, human-closed empirical replay study. |

---

## 6. Second-Pass Mathematical Discoveries (`D1–D5`) & 2026 Moiré Literature Boundary

All five discoveries emerged constructively from executing the rehabilitated runtime and separately demarcated exploratory module (`exploratory/exploratory_lookahead_and_mosaic_targeting.mjs`):

1. **`D1` / `D1b` — Individually Optimal Yet Collectively Ill-Conditioned Probes (Greedy Myopic Trap):**
   - *Native Standalone (`D1`):* Atop $M_0 = [[1,0,0]]$, probes $p_A = [0,1,0]$ and $p_B = [0, \cos 0.01, \sin 0.01]$ EACH achieve individual $\kappa_{\text{eff}} = 1.000$ and are individually accepted, yet collectively collapse into $\kappa_{\text{full}} = 199.9983$ ($\sigma_{\min} = 0.007071$ — **200× conditioning collapse**).
   - *Exploratory 2-Step Lookahead (`D1b`):* On mutually exclusive two-stage sensor families, 1-step greedy picks Rig A (`G_greedy_perfect_step1`, $\kappa_1 = 1.000$) and gets trapped at $\kappa_{\text{terminal}} = 200.005$, whereas bounded 2-step lookahead accepts slightly worse Step 1 (`L_modest_step1`, $\kappa_1 = 2.000$) to unlock `L_orthogonal_followup_B` at $\kappa_{\text{terminal}} = 2.000$ — a **100.0025× terminal conditioning improvement**.
2. **`D2` — Emergent Stabilize-Before-Widen Regime (`S03`):** On rank-deficient yet active-subspace-fragile systems ($\kappa_{\text{eff}} = 20{,}000$), rank-lifting immediately fails conditioning bounds while stabilizing the active subspace first ($\Delta r = 0, \kappa_{\text{eff}} \to 1.4142$) unlocks clean rank completion on Step 2.
3. **`D3` — Path-Dependent Acquisition Equivalence:** Route A (`[1.0, 1.0, 1.4142]`) and Route B (`[707.1082, 1000.003, 1.4142]`) converge to the **identical terminal operator** ($\kappa = 1.4142$) while differing by **1,000× in intermediate epistemic fragility** — directly grounding Flow-Core's *"same endpoint does not erase route history"* law in linear algebra.
4. **`D4` — Equal-Coverage Claim-Blindness (`S06`):** Identical global SVD summaries ($r=2, \kappa_{\text{eff}}=1$) hide complete 100% blindness to a target linear claim $c \in \ker(M)$, resolved cleanly by exploratory nullspace projection `evaluateClaimRelativeIdentifiability(M, c)`.
5. **`D5` — Shared-Layer Demand-Driven Covariance Distortion:** Holding raw $M = I_2$ completely fixed, increasing off-diagonal shared-layer coupling $\rho: 0 \to 0.985$ drives whitened $\kappa(L^{-1}I_2)$ from `1.0` to `11.5036`, flipping an `ASK_NOTHING` operator into `NUMERICAL_STABILITY_DEFICIT` / `PROPOSE` with zero change to raw $M$.
6. **Bounded 2026 Moiré Science Connection (`S11`):** Inspired by Shin/Min (`arXiv:2604.19608`), Meng/Xu/Wu (`arXiv:2608.30813`), and Moustaj/Lado (*PRR* 2026), `auditRelationalMosaicDomains` transfers *only* local-vs-seam linear-algebraic conditioning geometry (exposing `D_seam_overlap` $\kappa=199$ hidden behind crisp local $\kappa=1.407$ domains and accounting for omitted cross-domain subsets `20 < 64`). Condensed-matter electronic/band-topology ontology is **strictly held out**.

---

## 7. Cross-TD613.com & Cross-Repository Applicability Matrix (8 Destinations × 6 Tiers)

Tiers: **`T1`** Directly verified now · **`T2`** Near-term adoptable after qualification · **`T3`** Exploratory prototype only · **`T4`** Unverified hypothesis · **`T5`** Out of scope / prohibited · **`T6`** Separate repo / external authorization required.

| Destination | B.1 SVD + Whitening | B.2 42-Family Patch Bay | D1/D1b Lookahead | D2 Stabilize-First | D3 Path Risk | D4 Claim Projector | D5 Shared-Layer Cov | S11 Mosaic Audit |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1. Aperture Core (`app/aperture/`)** | `T1` (standalone) / `T2` (repo via `aperture:stage`) | `T1` / `T2` (+ update `tests/aperture-patch-bay.test.mjs`) | `T3` | `T1` | `T2` | `T3` | `T1` | `T3` |
| **2. Vixen Cybernetics (PR `#1730`)** | `T2` (`C2–C3` after C0/C1) | `T5` (`OPERAHOUSE ≠ OPERA`) | `T3` | `T2` | `T2` | `T3` | `T4` | `T3` |
| **3. Ash Keep (Pairwise Moiré / Stretch 6)** | `T2` | `T5` | `T3` | `T2` | `T2` | `T3` | `T2` | `T3` |
| **4. Dome-World / Flow-Core (`a15-r0` / Cistern)** | `T1` (reconciles `a15-r0` into standalone) | `T2` | `T3` | `T2` | `T2` | `T2` | `T2` | `T3` |
| **5. Pedagogue (Design Gate)** | `T2` (advisory cue only) | `T5` | `T3` | `T2` | `T1` | `T3` | `T4` | `T4` |
| **6. Atlas & FADT** | `T2` | `T5` | `T4` | `T4` | `T2` | `T2` | `T4` | `T3` |
| **7. TD613.com Public Site & Observatories** | `T6` | `T5` | `T5` | `T4` | `T4` | `T4` | `T5` | `T4` |
| **8. Separate / External TD613 Repos (Western Horizon / Flight CLOSED)** | `T6` (`T5` on WH/Flight) | `T6` | `T6` | `T6` | `T6` | `T6` | `T6` | `T6` |

---

## 8. Complete 19-Item Emergence HQ Portable Handoff Kit & Offline Verification Receipt

Assembled at `portable_deliverables/Emergence_HQ_Aperture_v32_Rehab_Handoff_Kit/` (`31` files, `0` path-hygiene leaks) and compressed to `portable_deliverables/Emergence_HQ_Aperture_v32_Rehab_Handoff_Kit.zip` (`6,907,575` B, SHA-256 `171c6f9fbd3dd565738edc65f4584367bec5f51d83881db6e9abdbcbf31ec349`):

- **Contents Verified Present & Classified in `PROVENANCE_MANIFEST.json`:**
  1. Untouched predecessor (`predecessor/Aperture_v3_2-alpha.html`, `fe75d6d6...`) & patched successor (`successor/Aperture_v3_2-alpha-exp-rehab-r1.html`, `11ad59f1...`)
  2. Exact sanitized unified diff (`diff/predecessor_to_successor.diff`) & `diff/patch_manifest.json`
  3. Complete `receipts/` bundle (`preregistered_12_condition_protocol.json`, `pre_patch_failure_witnesses.json`, `post_patch_12_condition_results.json`, `scan_family_42_lineage_audit.json`, `standalone_inspection.json`, `simulation_campaign_results.json`, `offline_handoff_verification_receipt.json`)
  4. Executable offline verification harness (`harnesses/verify_offline_reproduction.mjs`) + reference qualification & campaign scripts
  5. Five `@2x` standalone screenshots (`screenshots/01..05.png`)
  6. Strictly separated exploratory mathematical module (`exploratory/exploratory_lookahead_and_mosaic_targeting.mjs`)
  7. Full Emergence HQ documentation suite (`EMERGENCE_HQ_RECEIVING_COMMISSION.md`, `README.md`, and 8 focused `docs/*.md` technical briefs covering lineage/parity, corrective rationale, simulation analysis, discoveries + 2026 moiré boundary, replay stability + `HELD_NOT_YET_WITNESSED`, negative results/abstentions, 8×6 cross-TD613 applicability matrix, and future engineering boundaries/risks including canonical `aperture:stage/compare/promote-staged` lane and stale repo `tests/aperture-patch-bay.test.mjs` `37/37` drift).
- **Automated Live Offline Reproduction Executed Inside Unpacked Kit (`receipts/offline_handoff_verification_receipt.json`):**
  - `overall_pass: true` · `predecessor_sha256_verified: true` · `successor_sha256_verified: true`
  - `external_network_requests: []` (`0`) · `http_error_responses: []` (`0`) · `page_errors: []` (`0`)
  - Live Chromium confirmed predecessor fails `42/37` & lacks matrix runtime (`has_matrix_eval: false`), successor passes `42/42` + `inventoryContinuity: 1/1` + `exp.selfTest()` `6/6 + 6/6` + `ACCEPT_INTERMEDIATE_RANK_LIFTING_PROBE` + $\rho=0.9$ flip + `SINGULAR_NOISE_COVARIANCE` reject + `replay_stability_held: true`, and exploratory module passes `CLAIM_IDENTIFIABLE_IN_ROWSPACE` / `CLAIM_COMPLETELY_IN_NULLSPACE` / `greedy_trap_exposed: true` (`100.0025×`).

OPERAHOUSE ≠ OPERA ≠ PERFORMER

⟐
