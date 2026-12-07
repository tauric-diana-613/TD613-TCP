# Section I — `CLAIM-05` & the Connected `CLAIM-02`–`CLAIM-05` Family Across Algebraic, Numerical, and Statistical Qualification Boundaries

**Module:** `modules/exploratory_geometry_of_acquisition_v07.mjs` (`td613.acquisition-geometry.exploratory/v0.7`)  
**Predecessors Preserved Untouched:** `v0.1`–`v0.6` (`v0.6` SHA-256 `b8bacd582b667d215dda3456706ad1e690031fa70e3a403a3659280c0b672066`)  
**Receipts:** `receipts/receipt_v06_consolidation_reproduction.json` · `receipts/receipt_v07_qualification.json`

---

## 1. Exact Reproduction of `CLAIM-05` Against Untouched `v0.6`

Executing untouched `exploratory_geometry_of_acquisition_v06.mjs` on $M = \begin{pmatrix} 1 & 0 \\ 0 & 10^{-13} \end{pmatrix}$, $c = [1, 5\times 10^{-10}]$, `noise_model = 'UNIT_ISOTROPIC'` reproduced Amari's finding verbatim (`receipt_v06_consolidation_reproduction.json`):

- **High-level `evaluateClaimRelativeV6` output:**
  - `stratum_1_exact_algebraic_Q.status = EXACTLY_ESTIMABLE_OVER_Q`
  - `stratum_2_numerical_retention.status = NUMERICALLY_RETAINED_AT_DECLARED_TOLERANCE` *(because $\|c_\perp\| / \|c\| = 5\times 10^{-10} \le 10^{-9}$!)*
  - `stratum_3.status = PRACTICALLY_ESTIMABLE_EXACT_CLAIM_CERTIFIED`, reported `exact_claim_blue_std = 1`, `practical_recovery_refused = false`
  - `stratum_5.substitution_mechanism = NONE_EXACT_CLAIM_RETAINED`
- **Direct `solveExactBlueVarianceQ` output on the exact same input:**
  - `exact_blue_weights_Q = ['1', '5000']`, `exact_blue_variance_Q = '25000001'`, `exact_blue_sd_float = 5000.000099999998`, `kkt_identity_verified = true`!

**Root Cause:** Float64 SVD dropped the second singular value ($\sigma_2 = 10^{-13} < \tau_{\text{rank}} = 2\times 10^{-12}$), while the claim's projection onto that truncated direction ($\|c_\perp\|/\|c\| = 5\times 10^{-10}$) fell inside `relative_numerical_tolerance = 1e-9`. Because `v0.6` gated `solveExactBlueVarianceQ` on `nullspace_blind_fraction > relTol`, it bypassed the exact KKT solver and silently promoted the **retained-subspace projected SD (`1`)** to exact-claim standing — hiding a **`25,000,000` omitted variance contribution** (`99.999996%` of total exact variance; `5,000×` SD underestimation)!

---

## 2. Connected Taxonomy: `CLAIM-02`, `CLAIM-03`, `CLAIM-04`, and `CLAIM-05`

All four counterexamples are manifestations of a single underlying structural principle: **small claim projection magnitude ($\|c_\perp\|/\|c\| \le \tau$) is NEVER a valid certificate of either algebraic membership OR negligible statistical variance contribution.**

| Counterexample | Algebraic Status ($r_{\mathbb{Q}}$ vs $c$) | Float64 Operator Truncation ($r_{64} < r_{\mathbb{Q}}$) | Projection $\|c_\perp\|/\|c\|$ vs $\tau = 10^{-9}$ | True Statistical / Bias Reality | Generalized `v0.7` Disposition (`evaluateClaimRelativeV7`) |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **`CLAIM-02`** | $c \notin \operatorname{row}_{\mathbb{Q}}(M)$ (exact nullspace witness) | No (`r_Q = r_64 = 1`) | Small (`1e-12 <= 1e-9`) | Unbiased BLUE does not exist; worst-case error $= +\infty$ | `UNESTIMABLE_EXACT_CLAIM_VERIFIED_ALGEBRAIC_NULLSPACE`; worst-case error `UNBOUNDED_POSITIVE_INFINITY` |
| **`CLAIM-03`** | Exact $\mathbb{Q}$ RREF exceeds block/bit budget (14D dense) | Unknown beyond capacity | Small (`<= 1e-9`) | Neither nullspace masking nor truncated-direction variance eclipse can be excluded | `NUMERICALLY_RETAINED_BUT_EXACT_MEMBERSHIP_UNRESOLVED_BEYOND_CAPACITY`; refuses exact standing (`exact_claim_blue_std = MISSING_UNDECLARED`) |
| **`CLAIM-04`** | $c \in \operatorname{row}_{\mathbb{Q}}(M)$ ($M = [[1,0],[1,10^{-13}]], c = [0,1]$) | **Yes** (`r_64 = 1 < r_Q = 2`) | Large (`1.0 > 1e-9`) | Zero algebraic nullspace; finite extreme exact BLUE SD $= \sqrt{2}\times 10^{13}$ (`var = 2e26`) | `PRACTICALLY_UNRECOVERABLE_NUMERICALLY_ECLIPSED_FINITE_EXTREME_VARIANCE`; `exact_algebraic_nullspace = 0`; `practical_recovery_refused = true` |
| **`CLAIM-05`** | $c \in \operatorname{row}_{\mathbb{Q}}(M)$ ($M = [[1,0],[0,10^{-13}]], c = [1,5\times 10^{-10}]$) | **Yes** (`r_64 = 1 < r_Q = 2`) | **Small (`5e-10 <= 1e-9`)** | Zero algebraic nullspace; **dominant omitted variance `25,000,000` (`c_2/sigma_2 = 5000`)**; exact BLUE SD $= 5000.0001$ | `PRACTICALLY_UNRECOVERABLE_SMALL_COEFFICIENT_VARIANCE_ECLIPSE`; exact KKT triggered automatically (`exact_var_Q = '25000001'`); `practical_recovery_refused = true`; Stratum 5 = `DELIBERATE_FLOAT64_TRUNCATED_ESTIMATOR_SUBSTITUTION` |

---

## 3. Generalized `v0.7` Five-Stratum Contract (`evaluateClaimRelativeV7`)

`evaluateClaimRelativeV7` enforces two non-negotiable architectural invariants:
1. **Operator-Level Truncation Triggers Exact Resolution Regardless of Claim Coefficient Magnitude:** `certifyExactClaimCapacityAwareQ` now computes the exact operator rank $r_{\mathbb{Q}}$ across all matrix components (within budget), and `computeScaleSafeSvdV7` records all nonzero sub-threshold singular values ($0 < \sigma_k \le \tau_{\text{rank}}$). Whenever **any** float64 truncation exists ($r_{64} < r_{\mathbb{Q}}$ or nonzero sub-threshold singular values) OR $c_\perp \neq 0$, exact $\mathbb{Q}$ KKT variance resolution is invoked unconditionally — **never** gated by $\|c_\perp\|/\|c\| > \tau$.
2. **Fail-Closed Budget Refusal Never Promotes Projected Variance:** When exact $\mathbb{Q}$ KKT exceeds computational budget (`exact_q_kkt_max_dim: 2` test on `CLAIM-05`), `evaluateClaimRelativeV7` returns `UNRESOLVED_EXACT_VARIANCE_UNDER_FLOAT64_TRUNCATION_BUDGET_REFUSAL` with `exact_claim_blue_std = MISSING_UNDECLARED`, `projected_variance_cannot_acquire_exact_standing = true`, and `practical_recovery_refused = true`, while transparently reporting `retained_subspace_projected_std = 1` strictly as a non-authoritative projection quantity.

All seven required distinctions are independently represented across Strata 1–5:
- **Exact algebraic membership & exposure:** `stratum_1_exact_algebraic_Q` (`exact_nullspace_witness`, `exact_full_operator_rank_Q`).
- **Numerically retained vs. truncated directions:** `stratum_2_numerical_retention_and_truncation` (`operator_numerical_truncation_detected`, `truncated_direction_count_raw`, `subthreshold_nonzero_singular_values`).
- **Claim projection magnitude:** `claim_projection_norm_retained`, `claim_projection_norm_truncated_or_unretained`, `within_retention_tolerance`.
- **Contribution to estimation variance:** `retained_subspace_projected_variance` vs. `exact_claim_blue_variance`, `truncated_direction_variance_contribution`, `omitted_variance_fraction_under_float64_truncation`, `variance_inflation_exact_over_projected`.
- **Deterministic truncation bias (bounded vs. unbounded latent states):** `stratum_5.unbounded_latent_worst_case_truncation_bias` (`UNBOUNDED_POSITIVE_INFINITY` whenever `c_perp_norm > 0` on a truncated direction) vs. restored `stratum_4.bounded_deterministic_latent_model.worst_case_omitted_bias` (`5e-8` on `CLAIM-05` under declared $\|x\|_2 \le 100$).
- **Exact variance resolution vs. computational inability:** `exact_kkt_q_resolution.resolved` (`true` with `kkt_identity_verified: true` vs. `false` with explicit budget refusal).

---

## 4. 2D Parametric Sweep Across Observation Strength $\sigma_2$ & Claim Coefficient $\alpha$

Executed across all `35` cells of $\sigma_2 \in \{10^{-13}, 10^{-12}, 10^{-11}, 10^{-6}, 1\} \times \alpha \in \{0, 10^{-14}, 10^{-13}, 5\times 10^{-10}, 10^{-9}, 10^{-8}, 1\}$ on $M = \operatorname{diag}(1, \sigma_2)$, $c = [1, \alpha]$ (`receipt_v07_qualification.json` — **35/35 cells match exact theoretical $\sqrt{1 + (\alpha/\sigma_2)^2}$ to $< 10^{-9}$ relative error with zero false certifications**):

| $\sigma_2$ (vs SVD tol `2e-12`) | $\alpha$ (vs relTol `1e-9`) | Operator Truncated? | Within `relTol`? | Projected SD | Exact $\mathbb{Q}$ SD | `stratum_3` Disposition (`v0.7`) | Refused? |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| `1e-13` (below) | `0` | Yes | Yes | `1` | **`1`** | `EXACT_CLAIM_CERTIFIED_ORTHOGONAL_TO_FLOAT64_TRUNCATED_DIRECTION` | `false` |
| `1e-13` (below) | `1e-14` (below) | Yes | Yes | `1` | **`1.004988`** | `EXACT_Q_RESOLVED_FLOAT64_TRUNCATED_SMALL_VARIANCE_CONTRIBUTION` | `true` |
| `1e-13` (below) | `1e-13` (below) | Yes | Yes | `1` | **`1.414214`** | `PRACTICALLY_UNRECOVERABLE_SMALL_COEFFICIENT_VARIANCE_ECLIPSE` | `true` |
| **`1e-13` (below)** | **`5e-10` (below)** | **Yes** | **Yes** | **`1`** | **`5000.0001`** | **`PRACTICALLY_UNRECOVERABLE_SMALL_COEFFICIENT_VARIANCE_ECLIPSE`** | **`true`** |
| `1e-13` (below) | `1e-8` (above) | Yes | No | `1` | **`100000`** | `PRACTICALLY_UNRECOVERABLE_NUMERICALLY_ECLIPSED_FINITE_EXTREME_VARIANCE` | `true` |
| `1e-12` (below) | `5e-10` (below) | Yes | Yes | `1` | **`500.001`** | `PRACTICALLY_UNRECOVERABLE_SMALL_COEFFICIENT_VARIANCE_ECLIPSE` | `true` |
| `1e-11` (above) | `5e-10` (below) | **No** | Yes | `50.009999` | **`50.009999`** | `PRACTICALLY_ESTIMABLE_EXACT_CLAIM_CERTIFIED` | `false` |
| `1e-11` (above) | `1e-8` (above) | **No** | Yes | `1000.0005` | **`1000.0005`** | `PRACTICALLY_UNRECOVERABLE_UNDER_DECLARED_NOISE` | `true` |

---

*Authority boundary: Exploratory mathematical research estate only (`empirical_replication_credit = 0`; `promotion_authority = false`; `human_closure_required = true`).*
