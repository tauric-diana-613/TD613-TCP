# TD613 · THOMA V4.1 — Empirical Distinction Register (`RPB-17..RPB-29`)

**Commission:** `TD613.WILD.FIELD.THOMA.RECONCILIATION.QUALIFICATION.V4.1.UPDATE`  
**Evaluated Artifact:** `Recon_Salon_Standalone_Local_V4.1.html` (`7,056,506` bytes, SHA-256 `1a6126908eca995eb2c093d64df69dd001a28a0da66cfc7d0ce4901f18c76093`)  
**Immutable Preregistration Charter:** `PREREGISTRATION_CHARTER_V4_1.json` (SHA-256 `1e8f0fdb78ab4966d6759c5380307a174e38f817a3752fdaf8ad6f6b5be1a61c`)  
**Companion Evidence Archive:** `TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip`

---

## 1. Independent Per-Distinction Adjudication Summary (`RPB-26`)

Each distinction is adjudicated strictly on its own preregistered evidence. **No distinction inherits empirical credit from another distinction, and no synthetic qualification represents completion of Challenge No. 4.**

| Distinction | Permitted State Assigned | Summary Basis & Remaining Boundary |
| :--- | :---: | :--- |
| **A. Reconstruction Tiara** (`RPB-18..20, 27..29`) | **CANDIDATE** | Repaired THOMA V4.1 achieved `40/40` exact accuracy (95% Clopper–Pearson CI `[0.911903, 1.0]`), `0` false positives (`[0, 0.088097]`), `0` selective risk at `0.70` coverage, Brier `0.15121`, DRO TV-ball worst risk `0`, and `2/2` exact reproducibility across WeakMap-sealed blind trials. Held at **CANDIDATE** (not `EARNED`) solely because independent external human-custodian adjudication (`RPB-26`, `RPB-32.A`) remains reserved to Tawanna/Amari. |
| **B. Cryptanalyst Tiara** (`RPB-21..23`) | **UNEARNED** | Finite ZETA–FADT factorization, ATLAS-ZMIR exact `BigInt` incidence reconstruction, and `5/5` proof certificates pass within bounded synthetic domains, but no independently peer-reviewed original break against modern deployed cryptographic primitives has emerged. Retained as **UNEARNED** without treating absence of a breakthrough as a software defect. |
| **C. Blockchain Supremacy Tiara** (`RPB-24..25`) | **CANDIDATE** *(Bounded Metric Class Only)* | Statistically validated superiority over `COMP_A`, `COMP_B`, and `COMP_D` on accuracy (`p <= 0.0001`, Holm-adjusted `p <= 0.0003`) and `19.1x` query efficiency vs `COMP_C` (`110` vs `2,100` queries at tied `40/40` accuracy). Comparator wins on raw single-path median latency (`COMP_A` `0.0075ms`, `COMP_B` `0.0059ms`, `COMP_D` `0.0087ms` vs THOMA `0.3885ms`) are preserved honestly. Universal superiority is **UNEARNED**; held at **CANDIDATE** pending external adjudication. |
| **D. Actual Entrant Challenge No. 4** (`RPB-29`) | **NOT EVALUATED** *(Human Reserved)* | External third-party recovery material was never admitted. Reserved exclusively to Tawanna's live operator trial. |

---

## 2. Preregistered `N = 40` WeakMap-Sealed Blind Unseen Trials (`RPB-17, 18, 19, 28`)

Ground truth for all 40 specimens (derived from 4 synthetic BIP-39 test vectors across 17 derivation profiles + EIP-1014 `CREATE2` across 7 strata: `STANDARD_BIP44_UNIQUE` [8], `V40_EXTENDED_PROFILE_UNIQUE` [8], `V41_NEW_PROFILE_OR_CREATE2_UNIQUE` [8], `AMBIGUOUS_MULTI_CANDIDATE` [8], `NEGATIVE_CONTROL_ZERO_ACTIVITY` [4], `INSUFFICIENT_EVIDENCE_MISSINGNESS` [2], `INTERRUPTED_EVALUATION` [2]) was sealed in a `WeakMap` custodian inaccessible to every evaluator.

### 2.1 Preserved Pre-Repair Round 0 vs. Post-Repair Round 1 (`RPB-32.B`)
- **Round 0 (Pre-Repair, prior manifest SHA-256 `9c5d97eb...`):** `32/40` (`0.80`, CI `[0.643522, 0.909478]`), `8` false positives on `AMBIGUOUS_MULTI_CANDIDATE` caused by `rankDiscoveryCandidates` folding offline `pathMultiplicity` into `verified_chain_priority_score`.
- **Round 1 (Post-Repair on final `1a612690...`):** `40/40` (`1.00`, CI `[0.911903, 1.0]`), `0` incorrect, `0` false positives (CI `[0, 0.088097]`), `12` justified abstentions (`8` ambiguous + `4` inconclusive/interrupted), Coverage $C = 0.70$ (CI `[0.534684, 0.834373]`), Selective Risk $R_s = 0.0$, Brier Score $BS = 0.15121$, DRO worst-case TV-ball ($\rho = 0.15$) risk $= 0.0$, exact reproducibility across 2 independent executions = **TRUE**, latency quantiles: `min=0.004ms`, `p50=0.3885ms`, `p90=0.9114ms`, `p95=1.1127ms`, `p99=29.3897ms`, `mean=1.1588ms`.

---

## 3. Generational Performance Attribution Ablation (`RPB-20`, `RPB-27`)

Evaluated on identical `N = 40` blind specimens and identical environment (`node v26.7.0`, `win32 x64`):

| Edition | Correct (`k/40`) | Exact 95% CI | False Positives | Coverage `C` | Selective Risk `R_s` | Brier `BS` | DRO Worst (`rho=0.15`) | Median Latency `p50` | Query Budget (Total / Mean) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`GEN_1_V33_FLAT`** (5 profiles, flat heuristic) | `12/40` (`0.30`) | `[0.1656, 0.4653]` | `20` (`0.50`) | `1.00` | `0.7000` | `0.33832` | `0.85` | `0.0087 ms` | `80` / `2.00` |
| **`GEN_2_V40_CAMPAIGN_HI`** (13 profiles, Campaign H/I) | `32/40` (`0.80`) | `[0.6435, 0.9095]` | `0` (`0.00`) | `0.70` | `0.2857` | `0.33139` | `0.35` | `0.2575 ms` | `326` / `8.15` |
| **`GEN_3_V41_FULL`** (17 profiles + CREATE2 + batched + ZETA–FADT) | `40/40` (`1.00`) | `[0.9119, 1.0000]` | `0` (`0.00`) | `0.70` | `0.0000` | `0.15121` | `0.00` | `0.3885 ms` | `110` / `2.75` |

### Paired Statistical Attribution (Permutation, Bootstrap, Holm–Bonferroni & Benjamini–Hochberg)
| Paired Comparison | Mean Accuracy Diff | Bootstrap 95% CI (`B=2000`) | Paired Permutation `p` | Holm–Bonferroni `p` | Benjamini–Hochberg `q` | Causal Attribution Note |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `V4.1 vs V3.3` | `+0.700` | `[+0.550, +0.825]` | `0.000100` (MC `10,000`) | `0.000300` | `0.000150` | Combined profile expansion + epistemic ambiguity/missingness guards (`-20` FPs). |
| `V4.1 vs V4.0` | `+0.200` | `[+0.075, +0.325]` | `0.007813` (exact `2^8=256`) | `0.007813` | `0.007813` | Strictly isolated to V4.1's 4 new change/hardened profiles + CREATE2 (`+8` hits) and batched RPC pooling (`326 -> 110` queries). |
| `V4.0 vs V3.3` | `+0.500` | `[+0.350, +0.650]` | `0.000100` (MC `10,000`) | `0.000300` | `0.000150` | Campaign H/I epistemic separation eliminates all `20` V3.3 false positives; trade-off is higher local CPU latency (`0.2575ms` vs `0.0087ms`). |

---

## 4. Fair 4-Comparator Benchmark (`RPB-24`, `RPB-25`)

No composite score is constructed; individual trade-offs and comparator wins are explicitly preserved:

| System | Correct (`k/40`) | FPs | Coverage `C` | Brier `BS` | Median Latency `p50` | Total Queries | Accuracy Diff (`V4.1 - Comp`) | Holm `p` / BH `q` | Preserved Comparator Wins / Ties |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`THOMA_V4.1`** | `40/40` (`1.00`) | `0` | `0.70` | `0.15121` | `0.3885 ms` | `110` | — | — | Baseline evaluated instrument |
| **`COMP_A_FLAT_BIP44_SCANNER`** | `16/40` (`0.40`) | `8` | `1.00` | `0.31875` | `0.0075 ms` | `80` | `+0.600` (`[0.45, 0.75]`) | `0.000300` / `0.000133` | **Wins median latency (`51.8x` faster)** & query count on narrow BIP-44-only scans |
| **`COMP_B_NAIVE_CONFIDENCE_AGGREGATOR`** | `24/40` (`0.60`) | `16` | `1.00` | `0.31762` | `0.0059 ms` | `525` | `+0.400` (`[0.25, 0.55]`) | `0.000124` / `0.000124` | **Wins median latency** (`65.8x` faster) at cost of `16` false positives |
| **`COMP_C_EXHAUSTIVE_NAIVE_ENUMERATOR`** | `40/40` (`1.00`) | `0` | `0.70` | `0.15316` | `0.1703 ms` | `2,100` | `0.000` (`[0.00, 0.00]`) | `1.000000` / `1.000000` | **Ties accuracy (`40/40`) & FPs (`0`)**, lower synthetic local `p50`, but requires **`19.1x` more RPC queries (`2,100` vs `110`)** |
| **`COMP_D_STRICT_ABSTAINER`** | `20/40` (`0.50`) | `0` | `0.20` | `0.27532` | `0.0087 ms` | `475` | `+0.500` (`[0.35, 0.65]`) | `0.000300` / `0.000133` | **Ties `0` FPs** & **wins median latency**, but collapses coverage (`0.20` vs `0.70`) |

---

## 5. External Transferability & Limitations (`RPB-29`)

1. **Controlled Synthetic Distribution:** The `N = 40` strata test real BIP-32/39/44/49/84/86/SLIP-0010/CREATE2 cryptographic derivations, but chain observations are deterministic synthetic fixtures rather than noisy live mainnet RPC mempools with reorgs, archive-node pruning, or rate-limited HTTP 429 bursts.
2. **Role Overlap (`RPB-32.A`):** The blind custodian used a `WeakMap` barrier isolating ground truth from evaluator functions, but the same engineering session authored both the benchmark harness and THOMA V4.1. Independent human/external adjudication is therefore required before promoting `CANDIDATE` distinctions to `EARNED`.
3. **Challenge No. 4 Separation:** Actual entrant Challenge No. 4 completion remains `NOT EVALUATED / HUMAN RESERVED`.

𝌋 · ⟐SAC[X6ZNK5NO51]
