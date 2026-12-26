# TD613 Aperture v3.3-alpha — Mathematical Inheritance & Reading View

> **Status:** Active Canonical Mathematical Inheritance Record (`v3.3-alpha`)  
> **Canonical Instrument:** [`app/aperture/tool.html`](../../app/aperture/tool.html) (`td613-aperture/v3.3-alpha`)  
> **Canonical Engine:** [`app/engine/aperture-v32-typed-epistemic-deficit.js`](../../app/engine/aperture-v32-typed-epistemic-deficit.js) (`engine_capability_version: v3.3-alpha`, preserving frozen `v0.1` typed-deficit receipt schema compatibility)  
> **Preserved Historical Cradle:** [`dollhouse/lineage/aperture-mathematical-cradle.md`](aperture-mathematical-cradle.md) and immutable [`dollhouse/lineage/originals/`](originals/) remain byte-preserved and unaltered.  
> **Scope Boundary:** This record documents strictly the canonical `Aperture v3.3-alpha` mathematics and its Dollhouse inheritance. Exploratory mathematical research (*Geometry of Acquisition* `v0.1`–`v0.4+`) remains an independent external research estate outside canonical Aperture and outside Dollhouse execution.

---

## 1. Lineage Continuity Without Retroactivity

The historical [`aperture-mathematical-cradle.md`](aperture-mathematical-cradle.md) preserves the merged `v2.9.4` foundation, triple-overlay $D_3/\varphi$ geometry, phason seam, and `v3.1`/`v3.2-alpha` inventory verbatim. That historical estate is never rewritten or overwritten.

`Aperture v3.3-alpha — Sequential Observation & Stability-Aware Reconstruction` inherits that foundation and extends the linear observability, stability, uncertainty-geometry, and sequential candidate-probe mathematics implemented in both the standalone browser instrument (`app/aperture/tool.html`) and the repository Node/ESM engine (`app/engine/aperture-v32-typed-epistemic-deficit.js`) consumed by Dollhouse specialists and witnesses.

---

## 2. Core Mathematical Formulations in `v3.3-alpha`

### 2.1 Scale-Safe One-Sided Hestenes–Jacobi SVD & Dual Condition Numbers

Given an observation operator $M \in \mathbb{R}^{m \times n}$:

1. **Scale normalization before orthogonalization:** Let $s_{\max} = \max_{i,j} |M_{ij}|$. If $s_{\max} = 0$, return exact rank $r = 0$, remaining nullity $\nu = n$, and infinite condition numbers. Otherwise compute singular values on $\tilde{M} = M / s_{\max}$ using direct one-sided Hestenes–Jacobi column orthogonalization (transposing wide matrices $m < n$ to $n \times m$ and padding trailing zero singular values back to length $n$) and rescale $\sigma_k = s_{\max} \tilde{\sigma}_k$. Operating directly on columns avoids normal-equation condition squaring ($\kappa(M^T M) = \kappa(M)^2$).
2. **Numerical rank and residual nullity:** With default scale-relative tolerance $\tau_{\text{rank}} = \max(m, n)\,\sigma_1 \cdot 10^{-12}$ (or explicit operator-declared `rank_tolerance`):
   $$r = \left|\{k \in \{1,\dots,n\} : \sigma_k > \tau_{\text{rank}}\}\right|, \qquad \nu = n - r.$$
3. **Full-space vs. rank-restricted condition number:**
   $$\kappa_{\text{full}}(M) = \begin{cases} \sigma_1 / \sigma_n & \sigma_n > \tau_{\text{rank}} \\ \infty & \text{otherwise}, \end{cases} \qquad \kappa_{\text{eff}}(M) = \begin{cases} \sigma_1 / \sigma_r & r > 0 \text{ and } \sigma_r > 0 \\ \infty & \text{otherwise}. \end{cases}$$

When $\nu \ge 1$, $\kappa_{\text{full}}(M) = \infty$, while $\kappa_{\text{eff}}(M)$ measures conditioning strictly within the currently identified $r$-dimensional subspace without pretending that full-space identifiability has been achieved.

### 2.2 Explicit Dual-Space Covariance Whitening

Aperture `v3.3-alpha` separates covariance spaces explicitly via `covariance_space` $\in \{\text{NONE}, \text{OBSERVATION\_NOISE}, \text{LATENT\_METRIC}\}$:

- **`OBSERVATION_NOISE`** (`observation_noise_covariance` $\Sigma_{\text{obs}} = L L^T \in \mathbb{R}^{m \times m}$):
  $$M_{\text{eff}} = L^{-1} M.$$
  For candidate-probe augmentation $M_{\text{aug}}(p) = \begin{bmatrix} M_0 \\ p^T \end{bmatrix} \in \mathbb{R}^{(m_0+1)\times n}$, the base operator uses the leading $m_0 \times m_0$ principal submatrix of $\Sigma_{\text{obs}}$ and the augmented operator uses the full $(m_0+1)\times(m_0+1)$ matrix. The modeling assumption is explicitly stamped as:
  `COMMON_DECLARED_COVARIANCE_MODEL_ACROSS_CANDIDATES_NOT_CANDIDATE_SPECIFIC_MEASUREMENT`.
- **`LATENT_METRIC`** (`noise_covariance` $\Sigma_{\text{lat}} \succ 0 \in \mathbb{R}^{n \times n}$, interpreted as a **latent metric tensor** $\|x\|_{\Sigma_{\text{lat}}}^2 = x^T \Sigma_{\text{lat}} x \implies z = \Sigma_{\text{lat}}^{1/2} x,\; y = M \Sigma_{\text{lat}}^{-1/2} z$, distinct from a Gaussian prior covariance):
  $$M_{\text{eff}} = M \Sigma_{\text{lat}}^{-1/2}.$$
  Stamped as `COMMON_DECLARED_LATENT_METRIC_COVARIANCE`.
- **`NONE`**: Unweighted unit-isotropic operator geometry (`UNWEIGHTED_UNIT_ISOTROPIC_DECLARATION`). Supplying a covariance matrix alongside `covariance_space: 'NONE'`, supplying both matrices without disambiguation, or supplying an unrecognized space fails closed with `INVALID_NOISE_GEOMETRY` (`REJECT`).

Under simultaneous physical unit rescaling $M \mapsto \alpha M$, $p \mapsto \alpha p$, $\Sigma_{\text{obs}} \mapsto \alpha^2 \Sigma_{\text{obs}}$ (verified down to $\alpha = 10^{-12}$, $\Sigma_{\text{obs}} \sim 10^{-24}$), the whitened operator $L^{-1} M$ and all derived singular values, $\kappa_{\text{eff}}$, and rankings are scale-invariant within safe IEEE-754 magnitude bounds.

### 2.3 Scale-Relative Strict-SPD Covariance Validator & Five-Way Refusal Taxonomy

`validateCovarianceMatrix(cov, expectedDim, opts)` scales $\Sigma$ by $\max_{i,j} |\Sigma_{ij}|$, checks finite square shape, exact dimension match, symmetry ($|\Sigma_{ij} - \Sigma_{ji}| \le 10^{-10} \cdot \text{scale}$), safe Cholesky magnitude range $[10^{-200}, 10^{200}]$, and Jacobi eigenspectrum + Cholesky factorability, distinguishing:

| Code | Meaning | Disposition |
| --- | --- | --- |
| `SPD_VERIFIED` | Strictly symmetric positive-definite within safe conditioning bounds | Valid covariance object (never standalone complete observation model) |
| `INVALID_NOISE_COVARIANCE_DIMENSIONS` / `NONFINITE` / `ASYMMETRIC` / `INDEFINITE` | Structural, numeric, asymmetry, or negative-eigenvalue failure | `REJECT` (`INVALID_NOISE_GEOMETRY`) |
| `UNSUPPORTED_COVARIANCE_MAGNITUDE` | Magnitude outside safe IEEE-754 factorization range $[10^{-200}, 10^{200}]$ | `REJECT` (`INVALID_NOISE_GEOMETRY`) |
| `SINGULAR_NOISE_COVARIANCE` | Zero or machine-noise eigenvalue ($\lambda_{\min} \le 10^{-12}\lambda_{\max}$) | `REJECT` (`INVALID_NOISE_GEOMETRY`) |
| `NEAR_SINGULAR_NOISE_COVARIANCE` | Mathematically SPD yet $\kappa(\Sigma) > \kappa_{\Sigma,\max}$ (default $10^{10}$, operator-declared) | `REJECT` (`INVALID_NOISE_GEOMETRY`) |

**Standing Boundary:** Validating a covariance matrix via `validateCovarianceMatrix` alone **never** establishes a complete valid observation model. Covariance-only Dollhouse inputs therefore hold fail-closed (`COVARIANCE_ONLY_INCOMPLETE_OBSERVATION_MODEL`) even when `SPD_VERIFIED`.

### 2.4 Adjudicated Uncertainty-Status Gate (Fail-Closed Truth Table)

`normalizeUncertaintyStatus` never defaults omitted, `null`, or empty `uncertainty_status` to `VALID_DECLARED`:

| Declared `uncertainty_status` | Invalid covariance supplied? | Deficit class | Disposition |
| --- | --- | --- | --- |
| Any value | **Yes** (rejection precedence) | `INVALID_NOISE_GEOMETRY` | `REJECT` |
| `INVALID` or unrecognized | No | `INVALID_NOISE_GEOMETRY` | `REJECT` |
| Omitted / `null` / `""` / `UNDECLARED` | No | `UNDECLARED_OPERATOR_GEOMETRY` | `ABSTAIN` |
| `INCOMPLETE` | No | `NOISE_GEOMETRY_INCOMPLETE` | `ABSTAIN` |
| `VALID_DECLARED` (with missing declared cov) | Missing matrix | `NOISE_GEOMETRY_INCOMPLETE` | `ABSTAIN` |
| `VALID_DECLARED` | No | Proceed to rank/stability audit | `PROPOSE` or `ASK_NOTHING` |

### 2.5 Rank-Restricted Nullity $\ge 2$ Targeting & Candidate-Probe Taxonomy

For each candidate probe $p_i \in \mathbb{R}^n$, with augmented rank lift $\Delta r = r_{\text{aug}} - r_{\text{base}}$, post-step nullity $\nu_{\text{after}} = n - r_{\text{aug}}$, and local operator-declared thresholds $(\sigma_{\text{floor}}, \kappa_{\text{ceil}})$:

| Candidate `deficit_class` | Condition | `is_acceptable` | Recommendation |
| --- | --- | --- | --- |
| `STABLE_RANK_LIFT` | $\Delta r > 0,\ \nu_{\text{after}} = 0,\ \kappa_{\text{eff}} \le \kappa_{\text{ceil}},\ \sigma_{\min,\text{nz}} \ge \sigma_{\text{floor}}$ | `true` | `ACCEPT_STABLE_WIDENING_PROBE` |
| `INTERMEDIATE_STABLE_RANK_LIFT` | $\Delta r > 0,\ \nu_{\text{after}} > 0,\ \kappa_{\text{eff}} \le \kappa_{\text{ceil}},\ \sigma_{\min,\text{nz}} \ge \sigma_{\text{floor}}$ | `true` | `ACCEPT_INTERMEDIATE_RANK_LIFTING_PROBE` |
| `NUMERICAL_STABILITY_DEFICIT` | $\Delta r > 0$ but fails $\kappa_{\text{eff}} \le \kappa_{\text{ceil}}$ or $\sigma_{\min,\text{nz}} \ge \sigma_{\text{floor}}$ | `false` | `REJECT_CANDIDATE_DUE_TO_NOISE_AMPLIFICATION` |
| `STABILIZING_OBSERVATION` | $\Delta r = 0$ and strictly improves $\kappa_{\text{eff}}$ (or lifts sub-floor $\sigma_{\min,\text{nz}}$ without degrading $\kappa_{\text{eff}}$) | `true` | `ACCEPT_STABILIZING_PROBE_WITHOUT_RANK_LIFT` |
| `NO_INFORMATIVE_RANK_LIFT` | Otherwise | `false` | `DO_NOT_MANUFACTURE_REDUNDANT_PROBE` (`ASK_NOTHING`) |

**Local Threshold Discipline:** Defaults such as `sigma_min_floor = 1e-3`, `condition_number_ceiling = 1e3`, and `max_covariance_condition_number = 1e10` are **fixture- or operator-declared local criteria** (`threshold_authority: 'OPERATOR_DECLARED_LOCAL'`), never universal physical or statistical laws.

---

## 3. Dollhouse Executable Inheritance & Five-Way Adjudication Distinction

Across `dollhouse-ablation-harness.js`, `dollhouse-skill-dispatcher.js`, and `dollhouse-witness-plan.js`, Dollhouse inherits the canonical engine directly without duplicating SVD, whitening, or SPD logic and preserves five distinct operational states:

1. **Operator-level deficit with no declared candidate pool** (`PROPOSE` + `NO_CANDIDATE_POOL_DECLARED`).
2. **Operator-level deficit with a qualified candidate probe** (`PROPOSE` + `QUALIFIED_CANDIDATE_FOUND`, preserving `remaining_nullity > 0` as a visible nested hold when intermediate rank lift leaves partial nullity).
3. **Operator-level deficit with an unavailable/exhausted candidate pool** (`candidate_probes: []` → `HELD` / `CANDIDATE_POOL_UNAVAILABLE_OR_EXHAUSTED`).
4. **Operator-level deficit whose supplied candidates all fail qualification** (`candidate_probe_evaluation.disposition === 'ABSTAIN'` → `HELD` / `CANDIDATE_POOL_UNQUALIFIED_OR_EXHAUSTED`).
5. **Justified `ASK_NOTHING`** (`NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT`, which an irrelevant or redundant candidate pool cannot overturn into a false hold).

Callable Aperture pathways exposed natively in Dollhouse:
- `auditTypedEpistemicDeficit` (both matrix-operator and scalar-only specifications),
- `evaluateCandidateProbeStability` (explicit candidate-probe stability extension),
- `validateCovarianceMatrix` (bounded covariance-only validation, always held fail-closed if no operator/scalar model is declared),
- `computeMatrixSvd` (direct Hestenes–Jacobi SVD inspection).

---

## 4. Explicit Limits & Non-Authority Invariants

- **Hypothetical design augmentation only:** Stepping a top candidate in the standalone UI (`SIMULATE HYPOTHETICAL STEP (+1)`) models hypothetical design augmentation and is invalidated on manual edit; it is not empirical acquisition.
- **Replay stability posture:** `v3.3-alpha` `classification_replay_stability` is `WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED` (bounded multi-axis replay envelope + Student-$t$ $\nu > 2$ / single-direction Huber $\varepsilon$-ray qualification; diagnostic stability remains strictly distinct from question-selection stability), while the historical `v3.2` baseline remains `HELD_NOT_YET_WITNESSED`.
- **No scalar crown:** Undeclared uncertainty, structural rank deficit, intermediate rank lift, numerical fragility, incomplete uncertainty, invalid covariance, and justified `ASK_NOTHING` remain distinct epistemic states.
- **No automatic authority:** Proposal $\neq$ execution; widening $\neq$ validation; inherited mathematics confers zero merge, release, deployment, or empirical-origin authority. Human closure remains mandatory.
