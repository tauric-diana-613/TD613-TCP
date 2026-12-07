# Section II — `GEO-01`: Exact Acquisition Geometry vs. Numerical Eclipse & Naming Audit

**Module:** `modules/exploratory_geometry_of_acquisition_v07.mjs` (`solveExactOperatorGeometryQ`, `computeAnalyticalFloat64GlsTraceMseV7`, `analyzeInformationVsConditioningStepV7`)  
**Receipts:** `receipts/receipt_v06_consolidation_reproduction.json` · `receipts/receipt_v07_qualification.json`

---

## 1. Exact Reproduction of `GEO-01` Against Untouched `v0.6`

Executing untouched `analyzeInformationVsConditioningStepV6([[1,0],[0,1]], [1e13, 0], null)` reproduced Amari's finding verbatim:
- **Untouched `v0.6` reported:** `after.rank = 1`, `after.nullity = 1`, `after.residual_df = 2`, `after.kappa_eff = 1`, and **`after.exact_gls_total_mse = UNBOUNDED_POSITIVE_INFINITY`**.
- **Exact mathematical geometry of declared operator $M_1 = \begin{pmatrix} 1 & 0 \\ 0 & 1 \\ 10^{13} & 0 \end{pmatrix}$:**
  - Exact rank $r_{\mathbb{Q}} = 2$, exact nullity $= 0$, exact residual $\mathrm{df}_{\mathbb{Q}} = 1$.
  - Exact rank–df conservation step: $\Delta r_{\mathbb{Q}} = 0$, $\Delta\mathrm{df}_{\mathbb{Q}} = +1$ ($\Delta r_{\mathbb{Q}} + \Delta\mathrm{df}_{\mathbb{Q}} = 1$).
  - Exact coordinate BLUE variances: $\operatorname{Var}(\hat{x}_1) = \frac{1}{1 + 10^{26}}$, $\operatorname{Var}(\hat{x}_2) = 1$.
  - **Exact total BLUE variance:**
    $$\operatorname{tr}(J_1^{-1}) = 1 + \frac{1}{1 + 10^{26}} = \frac{100000000000000000000000002}{100000000000000000000000001}.$$

Float64 SVD truncated $\sigma_2 = 1$ because $\tau_{\text{rank}} = 3 \times 10^{13} \times 10^{-12} = 30 > 1$, causing `v0.6` to conflate dynamic-range numerical truncation with algebraic unidentifiability — falsely turning $\Delta r = 0, \Delta\mathrm{df} = +1$ into an apparent $\Delta r_{64} = -1, \Delta\mathrm{df}_{64} = +2$ and emitting `UNBOUNDED_POSITIVE_INFINITY`!

---

## 2. Dual-Geometry Preservation in `v0.7` (`analyzeInformationVsConditioningStepV7`)

`analyzeInformationVsConditioningStepV7` now preserves **two explicitly separated geometry layers** side-by-side for both `before` and `after`:

| Geometric Quantity | Layer A — `exact_algebraic_and_statistical_geometry_Q` (Exact BigInt $\mathbb{Q}$) | Layer B — `numerical_float64_retained_geometry` (Float64 SVD) |
| :--- | :--- | :--- |
| **Rank / Nullity / Residual $\mathrm{df}$ on `GEO-01`** | `rank_Q = 2`, `nullity_Q = 0`, `residual_df_Q = 1` | `numerical_rank_float64 = 1`, `numerical_nullity_float64 = 1`, `numerical_residual_df_float64 = 2` |
| **Conservation Audit** | `delta_rank_Q = 0`, `delta_residual_df_Q = 1`, `exact_rank_df_conservation_verified = true` | `delta_numerical_rank_float64 = -1`, `delta_numerical_df_float64 = +2`, `numerical_truncation_distorted_rank_df_appearance = true` |
| **Full-State Variance Status** | `EXACT_Q_FULL_RANK_FINITE_VARIANCE` (`all_kkt_identities_verified = true`) | `COMPUTATIONAL_REFUSAL_NUMERICALLY_ECLIPSED_FLOAT64` (`full_state_float64_gls_trace_mse = MISSING_UNDECLARED` — **NEVER** `UNBOUNDED_POSITIVE_INFINITY`!) |
| **Variance Values** | Exact rational: `'100000000000000000000000002/100000000000000000000000001'` (`['1/100000000000000000000000001', '1']`) | Retained-subspace float64 trace MSE only: `≈ 1e-26` (explicitly labeled `retained_subspace_gls_trace_mse_float64`, NEVER full-state!) |

### Five-Way Statistical Variance State Separation Verified Across Controls (`receipt_v07_qualification.json`)

1. **Algebraically unidentifiable (`M0 = [[1,0]], newRow = [2,0]`):** `status = ALGEBRAICALLY_UNIDENTIFIABLE_UNBOUNDED`, `exact_total_blue_variance_float = UNBOUNDED_POSITIVE_INFINITY`.
2. **Finite exact statistical variance (`GEO-01` Layer A):** `status = EXACT_Q_FULL_RANK_FINITE_VARIANCE`, exact rational `'100000000000000000000000002/100000000000000000000000001'`.
3. **Computational budget refusal (`GEO-01` with `exact_q_operator_max_dim: 1`):** `status = COMPUTATIONAL_BUDGET_EXCEEDED_UNRESOLVED`, `exact_total_blue_variance_float = MISSING_UNDECLARED`.
4. **Float64 numerical eclipse refusal (`GEO-01` Layer B):** `full_state_float64_gls_mse_status = COMPUTATIONAL_REFUSAL_NUMERICALLY_ECLIPSED_FLOAT64`, `full_state_float64_gls_trace_mse = MISSING_UNDECLARED`.
5. **Retained-subspace float64 variance (`GEO-01` Layer B):** `retained_subspace_gls_trace_mse_float64 ≈ 1e-26` (computed cleanly over retained $V_r$ via whitened Cholesky projection without claiming full-state standing).

---

## 3. Comprehensive Naming Audit Across `v0.7` Interfaces

In `v0.6`, float64 SVD-gated matrix-inversion functions and receipt fields carried `exact_gls_*` labels (`computeExactGlsTraceMseV6`, `exact_gls_total_mse`, `oracle_rmse`). Throughout `v0.7`, naming is audited and strictly aligned with actual computational implementation:

| Former `v0.6` Name (Float64 Implementation) | Audited `v0.7` Name | Exact Semantics |
| :--- | :--- | :--- |
| `computeExactGlsTraceMseV6` | `computeAnalyticalFloat64GlsTraceMseV7` | Explicitly returns `{ full_rank_in_float64, retained_subspace_mse, full_state_mse }` via float64 Cholesky + SVD |
| *(absent in `v0.6`)* | `solveExactOperatorGeometryQ` | True exact BigInt $\mathbb{Q}$ operator rank, df, and sum of KKT BLUE coordinate variances |
| `after.exact_gls_total_mse` (float64!) | `exact_algebraic_and_statistical_geometry_Q.after.exact_total_blue_variance_Q` & `_float` vs. `numerical_float64_retained_geometry.after.full_state_float64_gls_trace_mse` & `retained_subspace_gls_trace_mse_float64` | Strictly separates exact $\mathbb{Q}$ total BLUE variance from float64 full-state & retained-subspace values |
| `ols_true_total_mse` | `analytical_float64_ols_true_total_mse` | Honest float64 label; becomes `MISSING_UNDECLARED` (`COMPUTATIONAL_REFUSAL_NUMERICALLY_ECLIPSED_FLOAT64`) when eclipsed |
| `worst_case_true_cov_rmse` / `oracle_rmse` | `worst_case_analytical_float64_gls_rmse` / `analytical_float64_oracle_rmse` | Explicitly discloses float64 analytical GLS evaluation in robust-policy receipts |
| `terminal_trace_cov` | `terminal_analytical_float64_trace_cov` | Explicitly discloses float64 SVD trace covariance in sequential trajectories |

---

*Authority boundary: Exploratory mathematical research estate only (`empirical_replication_credit = 0`; `promotion_authority = false`; `human_closure_required = true`).*
