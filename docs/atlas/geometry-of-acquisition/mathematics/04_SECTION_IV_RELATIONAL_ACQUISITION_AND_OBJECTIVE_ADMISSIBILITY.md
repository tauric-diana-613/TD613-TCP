# Section IV — Relational Acquisition: Direct Signal, Conditional Innovation, Zero-Innovation Rows, and Objective-Relative Admissibility

**Harness & Receipt:** `harnesses/run_section_iv_relational_acquisition_inquiry.mjs` · `receipts/receipt_section_iv_relational_inquiry.json`  
**Epistemic Firewall:** Synthetic observation covariance in a finite-dimensional linear Gaussian model does **NOT** automatically correspond to methodological, historical, or interpretive relationships among literary or scholarly objects.

---

## 1. Strict Separation: Established Classical Mathematics vs. Original TD613 Architectural Propositions

| Attribution Class | Specific Mathematical / Architectural Contents |
| :--- | :--- |
| **Established Classical Mathematics** | (1) Gauss–Markov Schur-complement Fisher update $\Delta J = \frac{1}{s}\tilde{a}\tilde{a}^\top$ for block SPD joint covariance $\Sigma_1 = \begin{pmatrix} \Sigma_0 & c \\ c^\top & v \end{pmatrix} \succ 0$ ($s = v - c^\top \Sigma_0^{-1} c > 0$, $\tilde{a}^\top = a^\top - c^\top \Sigma_0^{-1} M_0$); (2) Control-variate / auxiliary zero-signal correlated noise reduction (`a = [0,0]` cutting variance by $1 - \rho^2$); (3) GLS whitened hat-matrix leverage $h_{\text{new}}^{\text{eff}} = \frac{\tilde{a}^\top J_0^{-1} \tilde{a}}{s + \tilde{a}^\top J_0^{-1} \tilde{a}}$ and residual non-centrality $\lambda_{\text{ncp}} = \frac{\delta^2}{s}(1 - h_{\text{new}}^{\text{eff}})$ in linear regression anomaly/outlier diagnostics. |
| **Original TD613 Architectural Propositions** | (1) Explicit **Objective-Relative Candidate Admissibility (`qualifyCandidatePoolByObjectiveV7`)** decomposing admissibility into five distinct declared objectives rather than imposing a universal full-rank completion gate; (2) Explicit architectural dual-role classification of **zero-innovation rows** ($a^\top = c^\top \Sigma_0^{-1} M_0$) as *estimation-inert* ($\Delta J = 0$, inadmissible for precision gain) yet *uniquely optimal for unconfounded row-level model examination* ($100\%$ residual fraction, $\lambda_{\text{ncp}} = \delta^2 / s$). |

---

## 2. Exact Signal–Innovation–Examination Complementarity Theorem

Consider a full-rank baseline $M_0 \in \mathbb{R}^{m_0 \times n}$ ($J_0 = M_0^\top \Sigma_0^{-1} M_0 \succ 0$) augmented by row $a^\top \in \mathbb{R}^{1 \times n}$ under strictly SPD joint covariance $\Sigma_1 = \begin{pmatrix} \Sigma_0 & c \\ c^\top & v \end{pmatrix} \succ 0$ with Schur complement $s = v - c^\top \Sigma_0^{-1} c > 0$.

1. **Conditional Innovation Governs ALL Estimation Gain (Not Direct Signal $a$):**
   $$\tilde{a}^\top = a^\top - c^\top \Sigma_0^{-1} M_0, \qquad \Delta J(a) = \frac{1}{s}\, \tilde{a}\tilde{a}^\top, \qquad \operatorname{Var}_1(q^\top \hat{x}) = q^\top J_0^{-1} q - \frac{(q^\top J_0^{-1} \tilde{a})^2}{s + \tilde{a}^\top J_0^{-1} \tilde{a}}.$$
   Direct signal $a$ can be **zero** while $|\tilde{a}|$ is large (control variate), OR direct signal $a$ can be **large** while $\tilde{a} = 0$ (zero-innovation row)!
2. **Exact Estimation-vs-Examination Complementarity Law:**
   Under an additive mean-model violation / calibration shift $\delta$ on the newly acquired row ($y_{m_0+1} = a^\top x + \delta + \varepsilon_{m_0+1}$), the exact GLS residual $\chi^2_1$ non-centrality parameter $\lambda_{\text{ncp}}(a; \delta)$ and the row's estimation leverage $h_{\text{new}}^{\text{eff}}(a)$ satisfy the exact identity:
   $$\underbrace{\frac{\tilde{a}^\top J_0^{-1} \tilde{a}}{s + \tilde{a}^\top J_0^{-1} \tilde{a}}}_{h_{\text{new}}^{\text{eff}}(a)\;\text{(estimation leverage)}} \;+\; \underbrace{\frac{\lambda_{\text{ncp}}(a; \delta)}{\delta^2 / s}}_{1 - h_{\text{new}}^{\text{eff}}(a)\;\text{(examination fraction)}} \;=\; 1, \qquad \lambda_{\text{ncp}}(a; \delta) = \frac{\delta^2}{s + \tilde{a}^\top J_0^{-1} \tilde{a}}.$$
3. **Consequences of a Zero-Innovation Row ($\tilde{a} = 0 \iff a^\top = c^\top \Sigma_0^{-1} M_0$) Under Strictly SPD $\Sigma_1 \succ 0$:**
   - **Zero rank lift ($\Delta r = 0$), zero Fisher information ($\Delta J = 0$), zero BLUE weight, and zero variance reduction for EVERY linear claim $q \in \mathbb{R}^n$:** Under the correctly specified linear model, $y_{m_0+1} = c^\top \Sigma_0^{-1} y_0 + u$ where $u \perp y_0$, $\mathbb{E}[u] = 0$, $\operatorname{Var}(u) = s > 0$; $y_{m_0+1}$ is statistically sufficient-redundant for $x$.
   - **YET UNIQUELY MAXIMAL UNCONFOUNDED MODEL-EXAMINATION POWER ($\Delta\mathrm{df} = 1$, $h_{\text{new}}^{\text{eff}} = 0$, $\lambda_{\text{ncp}} = \delta^2 / s$):** Because $100\%$ of the conditional residual $y_{m_0+1} - c^\top \Sigma_0^{-1} y_0 = \delta + u$ is orthogonal to every unknown $x \in \mathbb{R}^n$, **zero** anomaly signal is absorbed by parameter re-fitting, achieving the theoretical maximum $\chi^2_1$ non-centrality $\delta^2 / s$ (a $1/s = 5.263\times$ power gain over an uncorrelated sensor when $\rho = 0.9$!).

---

## 3. Executable Parametric Sweep ($M_0 = I_2$, $\Sigma_1 = [[1,0,0.9],[0,1,0],[0.9,0,1]]$, $s = 0.19$)

Verified live in `receipt_section_iv_relational_inquiry.json` (`complementarity_identity_h_plus_exam_equals_1_verified: true` at every point):

| Acquired Row $a = [\alpha, 0]$ | Innovation $\tilde{a}_1 = \alpha - 0.9$ | $\Delta J_{11}$ | Exact Total BLUE Variance ($\mathbb{Q}$ / Float) | $\operatorname{Var}(\hat{x}_1)$ Change | $\Delta\mathrm{df}_{\mathbb{Q}}$ | Estimation Leverage $h_{\text{eff}}$ | Examination Fraction $1 - h_{\text{eff}}$ | Row-Anomaly $\lambda_{\text{ncp}} / \delta^2$ | Structural Role |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`[-1.0, 0]`** | `-1.9` | **`19.0000`** | `21/20` (`1.05`) | **`-95.0%`** | `+1` | `0.9500` | `0.0500` | `0.2632` | Anti-correlated sign-reversed precision amplifier |
| **`[ 0.0, 0]`** *(Amari 1)* | `-0.9` | **`4.2632`** | `119/100` (`1.19`) | **`-81.0%`** | `+1` | `0.8100` | `0.1900` | `1.0000` | Zero-signal pure noise-reference / control variate |
| `[ 0.5, 0]` | `-0.4` | `0.8421` | `54/35` (`1.5429`) | `-45.7%` | `+1` | `0.4571` | `0.5429` | `2.8571` | Balanced precision + examination trade-off |
| **`[ 0.9, 0]`** *(Amari 2)* | **`0.0`** | **`0.0000`** | **`2` (`2.00`)** | **`0.0%`** | **`+1`** | **`0.0000`** | **`1.0000`** | **`5.2632`** | **Zero-innovation row: estimation-inert, uniquely maximal model-examination power!** |
| **`[ 1.0, 0]`** *(Amari 3)* | `+0.1` | `0.0526` | `39/20` (`1.95`) | `-5.0%` | `+1` | `0.0500` | `0.9500` | `5.0000` | Correlated unit repeat (weak precision gain, strong examination) |
| `[ 2.0, 0]` | `+1.1` | `6.3684` | `159/140` (`1.1357`) | `-86.4%` | `+1` | `0.8643` | `0.1357` | `0.7143` | High-gain direct signal outrunning noise correlation |

*(In every row above, $\operatorname{Var}(\hat{x}_2)$ remains identically `1.0` because $\tilde{a}_2 = 0$ — demonstrating strict claim-specificity of relational precision gain.)*

---

## 4. Why Candidate Qualification Requires Objective-Relative Admissibility (`qualifyCandidatePoolByObjectiveV7`)

A universal `FULL_STATE_RANK_COMPLETION` requirement is **mathematically too coarse** because identical candidate pools produce **opposite** lawful admissibility verdicts depending on the investigator's declared acquisition objective (`receipt_section_iv_relational_inquiry.json`):

| Declared Acquisition Objective | Witness Setup | Admissibility & Top Recommendation in `v0.7` | Why Universal Full-Rank Gate Fails |
| :--- | :--- | :--- | :--- |
| **`FULL_STATE_RANK_COMPLETION`** | $M_0 = [[1,0,0]]$, cands `[[2,0,0], [0,1,0]]` | `PARTIAL_RANK_LIFT_ONLY` (`recommended = null`) | Correct ONLY when full latent state recovery is required. |
| **`CLAIM_SPECIFIC_RESOLUTION`** | Same $M_0$ & cands, target claim $c = [0,1,0]$ | **Admits `resolve_x2_only` (`[0,1,0]`)** with `exact_claim_blue_std = 1` (despite `global_nullity = 1`) | Universal full-rank gate needlessly blocks complete resolution of the declared target claim! |
| **`ESTIMATION_PRECISION_GAIN`** | $M_0 = I_2, \rho_{13} = 0.9$, cands `[[0,0], [0.9,0], [1,0]]` | **Rejects `[0.9,0]`** (`Delta J = 0`); top-ranks **`[0,0]`** (`Delta J = 4.2632, MSE = 1.19`) | Rank-lift gate sees `Delta r = 0` on all three; precision gate separates zero-innovation `[0.9,0]` from control variate `[0,0]`! |
| **`MODEL_EXAMINATION_CAPACITY`** | Same $M_0, \rho_{13} = 0.9$, cands `[[0,0], [0.9,0], [1,0]]` | Admits all three; **top-ranks `[0.9,0]`** (`exam_frac = 1.0`, `ncp = 5.2632 * delta^2`) | Estimation-gain criteria discard the **exact optimal unconfounded anomaly-examination row**! |
| **`HIGHER_ORDER_RELATIONAL_ACCESS`** | Decoupled 2-domain mosaic $M_0 = [[1,0,0,0],[0,0,1,0]]$ (`D1, D2`), cands `[[0,1,0,0], [1,0,-1,0]]` | Rejects within-domain `[0,1,0,0]`; **admits `cross_domain_seam_D1_D2`** (`[1,0,-1,0]`) | Local rank-lifting row `[0,1,0,0]` leaves cross-domain seam blind; relational gate explicitly requires bridging uncoupled domains! |

---

*Authority boundary: Exploratory mathematical research estate only (`empirical_replication_credit = 0`; `synthetic_covariance_corresponds_to_literary_relations = false`; `promotion_authority = false`; `human_closure_required = true`).*
