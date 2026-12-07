# Section III — Bounded Interface Continuity: Stratum 4 Approximation Semantics & Sequential Resource Cost Contract (`SEQ-01`)

**Module:** `modules/exploratory_geometry_of_acquisition_v07.mjs` (`evaluateClaimRelativeV7`, `searchSequentialTrajectoriesV7`)  
**Receipts:** `receipts/receipt_v06_consolidation_reproduction.json` · `receipts/receipt_v07_qualification.json`

---

## 1. Stratum 4 Approximation Semantics — Omission Audited & Restored

Direct inspection of untouched `v0.6` (`receipt_v06_consolidation_reproduction.json`) confirmed that `evaluateClaimRelativeV6` unintentionally omitted `stratum_4_approximate_estimability` (which existed in `v0.4` and `v0.5`), returning `undefined` even when callers explicitly supplied `nullspace_latent_l2_bound` and `nullspace_prior_variance`.

In `evaluateClaimRelativeV7`, **Stratum 4 (`stratum_4_approximate_estimability`) is fully restored and upgraded** to preserve its independently identifiable mathematical standing alongside Strata 1, 2, 3, and 5:

1. **Bounded Deterministic Latent-State Model (`bounded_deterministic_latent_model`):**
   - Activated only when caller explicitly supplies `opts.nullspace_latent_l2_bound` ($B \ge 0$, with justification string).
   - Tags the exact omitted-direction source via `omitted_direction_class`:
     - `TRUE_ALGEBRAIC_NULLSPACE` (e.g., `CLAIM-02`),
     - `FLOAT64_TRUNCATED_SINGULAR_DIRECTION` (e.g., `CLAIM-04`, `CLAIM-05`),
     - `UNRESOLVED_EXACT_MEMBERSHIP_BEYOND_Q_CAPACITY` (e.g., dense 14D `CLAIM-03`),
     - `NONE_NO_OMITTED_DIRECTION`.
   - Computes `worst_case_omitted_bias = omitted_norm * B`, `worst_case_mse_bound = projVar + bias^2`, and `worst_case_rmse_bound = hypot(projStd, bias)` using typed math scalars, explicitly marked `applies_to_projected_or_truncated_estimator_only: true` and `cannot_substitute_for_exact_claim_guarantee: true`.
2. **Probabilistic Gaussian Prior Model (`probabilistic_prior_model`):**
   - Activated only when caller explicitly supplies `opts.nullspace_prior_variance` ($\tau^2 \ge 0$, with justification string).
   - Computes `prior_omitted_variance_contribution = tau2 * omitted_norm^2`, `bayes_expected_mse`, and `bayes_expected_rmse`, explicitly tagged as conditional prior approximation bounds that never modify Stratum 3 exact unbiased BLUE estimability.
3. **Verified Interaction on `CLAIM-05` (`M = [[1,0],[0,1e-13]], c = [1, 5e-10]`, $B = 100, \tau^2 = 4$):**
   - **Stratum 3 (Exact Unbiased):** Remains `PRACTICALLY_UNRECOVERABLE_SMALL_COEFFICIENT_VARIANCE_ECLIPSE` with exact BLUE SD `5000.000099999998` (`exact_var_Q = '25000001'`).
   - **Stratum 4 (Explicitly Conditional Approximation of Truncated Estimator):** Cleanly records `omitted_direction_class = FLOAT64_TRUNCATED_SINGULAR_DIRECTION`, `worst_case_omitted_bias = 5e-8`, `prior_omitted_variance_contribution = 1e-18`, `cannot_substitute_for_exact_claim_guarantee = true`.
   - **Stratum 5 (Truncated-Estimator Substitution Audit):** Reports BOTH `unbounded_latent_worst_case_truncation_bias = UNBOUNDED_POSITIVE_INFINITY` (for unbounded $x \in \mathbb{R}^2$) AND links `bounded_latent_truncation_bias_if_stratum4_declared = 5e-8`.

---

## 2. Sequential Candidate Resource Cost Contract (`SEQ-01`)

### Reproduced Untouched `v0.6` Defect
Executing `searchSequentialTrajectoriesV6([[1,0]], [{ id: 'widen', probe: [0,1], cost: -1 }], { horizon: 1, budget: 0 })` admitted the negative-cost candidate under `budget = 0` and promoted a qualified full-rank trajectory with `total_cost = -1`.

### Bounded `v0.7` Contract (`searchSequentialTrajectoriesV7`)
Without expanding into a general optimization engine, `searchSequentialTrajectoriesV7` enforces a strict default resource-cost contract (`resource_cost_model = 'NONNEGATIVE_FINITE_RESOURCE_COST'`):

| Input Condition | `v0.7` `pool_status` | `v0.7` `decision_status` | Admitted? |
| :--- | :--- | :--- | :---: |
| **`SEQ-01` default (`cost: -1, budget: 0`)** | `INVALID_RESOURCE_COST_CONTRACT` | `REFUSE_INVALID_RESOURCE_COST_CONTRACT` | **No** (`frontier = []`) |
| Non-finite cost (`cost: NaN` or `Infinity`) | `INVALID_RESOURCE_COST_CONTRACT` | `REFUSE_INVALID_RESOURCE_COST_CONTRACT` | **No** |
| Negative budget (`budget: -2`) under default model | `INVALID_RESOURCE_COST_CONTRACT` | `REFUSE_INVALID_RESOURCE_COST_CONTRACT` | **No** |
| Zero-cost observation (`cost: 0, budget: 0`) | `QUALIFIED_FULL_RANK_CANDIDATE` | `SELECT_QUALIFIED_TRAJECTORY_FRONTIER` | **Yes** (`total_cost = 0`) |
| `resource_cost_model: 'DECLARED_SIGNED_NET_COST'` **without** justification | `INVALID_RESOURCE_COST_CONTRACT` | `REFUSE_INVALID_RESOURCE_COST_CONTRACT` | **No** |
| `resource_cost_model: 'DECLARED_SIGNED_NET_COST'` **with** explicit non-empty `signed_cost_justification` | `QUALIFIED_FULL_RANK_CANDIDATE` | `SELECT_QUALIFIED_TRAJECTORY_FRONTIER` | **Yes** (explicitly tagged) |

---

*Authority boundary: Exploratory mathematical research estate only (`empirical_replication_credit = 0`; `promotion_authority = false`; `human_closure_required = true`).*
