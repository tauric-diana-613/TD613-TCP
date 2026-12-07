# Untraveled Territories Catalogue & Portable Starting Commissions (`T1–T8`)

**Edition:** `WILD-FIELD-ATLAS-V1.0-POST-V07-REST`  
**Posture:** Optional future excursions preserving earned mathematical rest — **NOT** a compulsory Program 3, **NOT** an engineering mandate, and **NOT** an authority grant (`empirical_replication_credit = 0`).

Each territory below preserves nine explicit fields — including a self-contained **Portable Starting Commission** that any future human investigator or unfamiliar research intelligence can lift directly to open a disciplined, falsifier-equipped inquiry.

---

## Territory `T1` · Sequential Precision–Examination Duality
**Origin Tag:** `KENOUGH_ATLAS_DISCOVERY` (Surfaced live inside Comparative Workbench `COMPLEMENTARITY_X_SEQUENTIAL`)

1. **Mathematical Question:** Under a finite sequential observation budget, what is the optimal schedule interleaving precision-amplifying observations (which shrink $J_t^{-1}$) and anomaly-examination probes (whose unconfounded detection power rises monotonically as $J_t$ grows)?
2. **Why It Became Available Here:** Composing `v0.7`'s exact universal identity $h_{\text{eff}}(a) + \lambda_{\text{ncp}}(a;\delta)/(\delta^2/s) \equiv 1$ with sequential precision updates proved live that acquiring `[2, 0]` at Step 1 drops Step-2 leverage from `0.4571` to `0.1441`, raising Step-2 examination fraction by **`+31.30%`** (`54.29% → 85.59%`) and $\chi^2_1$ detection power ($\alpha = 0.05$, $\delta = 1.5$) by **`+17.19` percentage points** (`71.75% → 88.95%`), whereas a Step-1 zero-innovation row leaves Step-2 examination power strictly unchanged (`0` gain).
3. **Relevant Literature Traditions:** Kiefer–Wolfowitz / Fedorov optimal experimental design; Cook–Weisberg influence and leverage diagnostics; sequential change-point detection (Wald / Page CUSUM).
4. **First Concrete Synthetic Experiment:** Compare 3-step schedules over a mixed pool of control variates, zero-innovation rows, and hybrid rows under both terminal estimation MSE and worst-case unmodeled shift detection power.
5. **Plausible Falsifier:** Construct a correlated non-stationary noise schedule where Step-1 precision acquisition alters cross-covariance $c_2$ so that Schur complement $s_2$ shrinks faster than leverage decreases, reversing the examination advantage.
6. **Prerequisites:** Multi-step SPD joint covariance schedules; explicit non-scalar Pareto frontier over $(\text{terminal MSE},\; \min \chi^2 \text{ power},\; \text{total nonnegative cost})$.
7. **What Success or Failure Would Clarify:** Establishes whether estimation and model-falsification reinforce each other sequentially across a multi-step horizon rather than merely competing at a single step.
8. **Potential Beyond TD613:** Sensor-network calibration, scientific instrument commissioning, auditing pipelines where verification probes share hardware with measurement channels.
9. **Portable Starting Commission:**
   > `COMMISSION T1:` Formulate and test a 3-step sequential acquisition benchmark comparing estimation-first vs. examination-first vs. interleaved policies under exact SPD joint covariance, preserving non-scalar Pareto frontiers over `(terminal MSE, minimum anomaly detection power at alpha=0.05, total nonnegative cost)`.

---

## Territory `T2` · Correlation-Assisted Numerical De-Eclipsing & Whitened Dynamic-Range Bounds
**Origin Tag:** `KENOUGH_ATLAS_DISCOVERY` (Surfaced live inside Comparative Workbench `ECLIPSE_X_INNOVATION`)

1. **Mathematical Question:** When can correlated noise-reference sensors lift a float64-eclipsed direction back into numerical recoverability, and conversely what correlation ceiling induces whitened dynamic-range eclipse on untouched coordinates?
2. **Why It Became Available Here:** Transporting `CLAIM-05` ($M = [[1,0],[0,10^{-13}]], c = [1, 5\times 10^{-10}]$, exact SD `5000.0001`) into Chamber D/F with a correlated zero-signal row `[0, 0]` reduced exact BLUE SD **`7.0888×`** at $\rho_{23} = 0.99$ (`705.3375`) and **`70.71×`** at $\rho_{23} = 0.9999$ (`70.7160`), lifting whitened $\sigma_2$ to `7.0712e-12 > 3e-12` — literally de-eclipsing `CLAIM-05` above the float64 SVD threshold purely via noise correlation. Conversely, extreme correlation on $x_1$ can induce `GEO-01`-style whitened eclipse on untouched $x_2$.
3. **Relevant Literature Traditions:** Numerical linear algebra equilibration (Ruiz / Sinkhorn scaling); high-precision Cholesky whitening; Higham's *Accuracy and Stability of Numerical Algorithms*.
4. **First Concrete Synthetic Experiment:** Sweep $\rho_{23} \to 1$ on `CLAIM-05` and $\rho_{13} \to 1$ on $I_2 + [0,0]$, mapping exact boundaries where whitened SVD rank flips `1 → 2` (de-eclipsing) vs. `2 → 1` (correlation-induced eclipse).
5. **Plausible Falsifier:** Demonstrate that floating-point cancellation inside Cholesky whitening $L^{-1}M$ destroys numerical accuracy before the theoretical $1/\sqrt{1-\rho^2}$ amplification rescues the eclipsed singular value.
6. **Prerequisites:** Exact BigInt $\mathbb{Q}$ KKT ground truth + float64 Cholesky perturbation bounds.
7. **What Success or Failure Would Clarify:** Establishes exact numerical guardrails separating genuine control-variate rescue from ill-conditioned whitening artifacts.
8. **Potential Beyond TD613:** High-dynamic-range interferometry, precision metrology with environmental reference sensors, physical/financial factor hedging.
9. **Portable Starting Commission:**
   > `COMMISSION T2:` Quantify the exact float64 stability window for correlation-assisted de-eclipsing of `CLAIM-05` vs. Cholesky cancellation failure, cross-checked against exact BigInt $\mathbb{Q}$ KKT ground truth.

---

## Territory `T3` · Multi-Row Zero-Innovation Subspaces & Optimal Model-Falsification Designs
**Origin Tag:** `AMARI_AND_KENOUGH_SHARED`

1. **Mathematical Question:** For a $k$-row candidate block $A \in \mathbb{R}^{k \times n}$ under SPD joint covariance, what is the full geometry of the zero-innovation subspace $A = C^\top \Sigma_0^{-1} M_0$, and how does it maximize multi-dimensional $\chi^2_k$ anomaly detection?
2. **Why It Became Available Here:** Directly generalizes `v0.7` Section IV's single-row theorem (`[0.9, 0]` maximizing $\mathrm{df}=1$ non-centrality at `5.2632 δ²`) to multi-row diagnostic suites and ties into `OBJ-01`.
3. **Relevant Literature Traditions:** Generalized least squares specification testing (Hausman tests, Ramsey RESET, Durbin–Wu–Hausman, Schur-complement block projections).
4. **First Concrete Synthetic Experiment:** Construct 2-row and 3-row correlated diagnostic blocks comparing pure zero-innovation blocks against mixed estimation/examination blocks across directional anomaly spheres $\|\delta\| = 1$.
5. **Plausible Falsifier:** A structured anomaly vector $\delta$ aligned purely with $\operatorname{col}(M_0)$ remains invisible even to a maximum-power zero-innovation block.
6. **Prerequisites:** Block Schur complements $S = V - C^\top \Sigma_0^{-1} C > 0$ and non-central $\chi^2_k$ power computation.
7. **What Success or Failure Would Clarify:** Yields a general mathematical theory of pure diagnostic sensors that never perturb parameter estimates while maximizing model-falsification sensitivity.
8. **Potential Beyond TD613:** Fault detection in control systems, econometric specification testing, independent audit channel design.
9. **Portable Starting Commission:**
   > `COMMISSION T3:` Derive and verify the block generalization of $h_{\text{eff}} + \text{exam\_fraction} = 1$ for $k \ge 2$ added rows, proving exact trace and eigenvalue bounds on multi-dimensional anomaly non-centrality.

---

## Territory `T4` · Simplicial & Hypergraph Relational Admissibility Beyond Pairwise Covers (`OBJ-02`)
**Origin Tag:** `OPEN_FINDING_OBJ02`

1. **Mathematical Question:** How should higher-order relational admissibility be formulated over simplicial complexes or hypergraphs so completed pairwise edges never falsely certify $k \ge 3$ interaction access?
2. **Why It Became Available Here:** Directly motivated by preserved open finding `OBJ-02` and our Comparative Workbench proof (`CLAIM_X_HIGHER_ORDER`) that 3-way XOR sits in the exact algebraic nullspace (`e_6`, $R^2 = 0$) of every complete pairwise cover.
3. **Relevant Literature Traditions:** Combinatorial Hodge theory, simplicial homology, Möbius inversion on Boolean lattices, Walsh–Hadamard / functional ANOVA decomposition, Stretch 6 signed IE.
4. **First Concrete Synthetic Experiment:** Build a bounded $k$-order hypergraph admissibility evaluator tracking missing $k$-simplices and exact Möbius-inverted variance for sparse hypergraphs up to $n = 16$.
5. **Plausible Falsifier:** Show that higher-order interaction estimation under partial sampling suffers irreducible aliasing unless explicit symmetry or sparsity priors are declared.
6. **Prerequisites:** Explicit declaration of maximum interaction order $k_{\max}$ and sparse support assumptions.
7. **What Success or Failure Would Clarify:** Bridges Stretch 6's exact integer $k \le 6$ signed IE with scalable relational mosaic observability.
8. **Potential Beyond TD613:** Multi-party institutional analysis, gene–gene epistasis, multi-document comparative scholarship (Vixen `C2`).
9. **Portable Starting Commission:**
   > `COMMISSION T4:` Replace pairwise domain-pair bridging in `HIGHER_ORDER_RELATIONAL_ACCESS` with an explicit simplicial order-$k$ admissibility gate and verify against 3-way and 4-way XOR nullspace controls.

---

## Territory `T5` · Certified Interval & Arbitrary-Precision Bounds Beyond Rational Bit-Length Budgets
**Origin Tag:** `RECOVERED_OPEN_DIRECTION`

1. **Mathematical Question:** When dense coupled operators exceed BigInt $\mathbb{Q}$ RREF/KKT dimension or bit-length caps (`CLAIM-03` / `CLAIM-04`), can verified interval linear algebra deliver sound finite variance enclosures without false exactness?
2. **Why It Became Available Here:** `v0.5–v0.7` rightly fail closed at dense block dimension `> 12` or `4096`-bit rationals; scaling certified honesty to $n = 50\text{–}500$ requires interval verification rather than raw float64.
3. **Relevant Literature Traditions:** Rump's INTLAB and verified linear systems; Neumaier interval matrix methods; Higham mixed-precision iterative refinement.
4. **First Concrete Synthetic Experiment:** Prototype directed-rounding interval KKT enclosures on 16D–32D ill-conditioned dense matrices and compare interval tightness against exact $\mathbb{Q}$ on 12D boundary fixtures.
5. **Plausible Falsifier:** The wrapping effect in naive interval Gaussian elimination explodes interval widths to $[-\infty, +\infty]$ even on well-conditioned 20D matrices (demonstrating the necessity of Krawczyk/Rump preconditioning).
6. **Prerequisites:** Rigorous outward-rounding arithmetic bounds in JS/WASM or Python `mpmath`/`flint`.
7. **What Success or Failure Would Clarify:** Bridges exact symbolic certification and practical medium-scale scientific computing.
8. **Potential Beyond TD613:** Safety-critical inverse problems, verified tomography, structural engineering uncertainty bounds.
9. **Portable Starting Commission:**
   > `COMMISSION T5:` Prototype a preconditioned Rump verified interval enclosure for BLUE claim variance on dense 16D–24D fixtures and benchmark fail-closed tightness against exact $\mathbb{Q}$.

---

## Territory `T6` · Adaptive Multi-Step Overdetermined Minimax Regret With Empirical Shrinkage
**Origin Tag:** `RECOVERED_OPEN_DIRECTION`

1. **Mathematical Question:** In multi-step ($h \ge 2$) overdetermined acquisition where $\Sigma$ is estimated from finite samples rather than oracle-known, how do joint robust weighting $(a, W_{\text{rob}})$ and Ledoit–Wolf / Wishart shrinkage interact?
2. **Why It Became Available Here:** `v0.6` Family `O3` proved single-step Fixed-OLS vs. Joint-Robust vs. Oracle-GLS already diverge in optimal candidate row selection, while Program 2 Track B showed covariance shrinkage stabilizes selection cliffs.
3. **Relevant Literature Traditions:** Ledoit–Wolf covariance shrinkage; minimax robust experimental design (Wiens); distributionally robust optimization (DRO) over Wasserstein covariance balls.
4. **First Concrete Synthetic Experiment:** Run Monte Carlo Wishart-estimated covariance trajectories across 2-step overdetermined designs comparing fixed robust $W$, shrunk plug-in GLS, and oracle GLS.
5. **Plausible Falsifier:** Finite-sample plug-in GLS with small degrees of freedom can underperform Fixed-OLS (repeating Case `B5`'s misspecified GLS blowup) unless shrinkage intensity adapts to sample df.
6. **Prerequisites:** Explicit finite-sample degrees-of-freedom accounting and non-oracle regret benchmarks.
7. **What Success or Failure Would Clarify:** Turns `O1–O3`'s theoretical separation into a practical non-oracle robust acquisition rule.
8. **Potential Beyond TD613:** Adaptive clinical/field trials, portfolio estimation under covariance uncertainty, empirical econometrics.
9. **Portable Starting Commission:**
   > `COMMISSION T6:` Construct a 2-step overdetermined Wishart-sample benchmark measuring realized regret of Fixed-OLS vs. Fixed-Robust vs. Shrinkage-GLS across heteroscedastic regimes.

---

## Territory `T7` · Non-Linear, Categorical & Sheaf-Theoretic Admissibility for Humanistic Strata
**Origin Tag:** `RECOVERED_VIXEN_HORIZON`

1. **Mathematical Question:** What replaces linear rank, residual df, and SPD covariance when observations are logical negations, categorical classifications, or structural analogies rather than linear real vectors?
2. **Why It Became Available Here:** Every `v0.1–v0.7` theorem assumes $y = Mx + \varepsilon$; Vixen Requirement `#9` explicitly exposed lexical blindness to formal negation and disjoint-vocabulary structural analogy.
3. **Relevant Literature Traditions:** Cellular sheaves and sheaf Laplacians (Hansen & Ghrist); Formal Concept Analysis (Ganter & Wille); finite matroids and polymatroids; TD613 FADT quotient descent.
4. **First Concrete Synthetic Experiment:** Model a 4-work scholarly constellation as a finite cellular sheaf over a poset of claims with explicit polarity maps ($+1 / -1 / \bot$) and compute exact sheaf cohomology $H^0$ (global gluing) vs. $H^1$ (obstruction).
5. **Plausible Falsifier:** Show that arbitrary sheaf edge maps merely encode subjective interpretive choices; without human-authored provenance, sheaf cohomology restates authorial priors rather than discovering objective contradiction.
6. **Prerequisites:** Explicit human-authored structural annotations (never fabricated by regex or LLM heuristics).
7. **What Success or Failure Would Clarify:** Supplies genuine non-linear gluing-obstruction mathematics aligned with Vixen's humanistic epistemic integrity.
8. **Potential Beyond TD613:** Comparative literature, legal argument coherence, multi-stakeholder institutional auditing.
9. **Portable Starting Commission:**
   > `COMMISSION T7:` Formalize a finite cellular-sheaf gluing witness for 4 synthetic scholarly claims with formal negation and verify exact separation between lexical overlap and $H^1$ obstruction.

---

## Territory `T8` · Equilibration-Invariant Numerical Observability Boundaries
**Origin Tag:** `KENOUGH_ATLAS_DISCOVERY` (Surfaced by contrasting `GEO-01` vs. `CLAIM-04`)

1. **Mathematical Question:** Since standard float64 SVD rank thresholds ($\max(m,n)\cdot\sigma_{\max}\cdot 10^{-12}$) are destroyed by harmless row rescaling (`GEO-01`), can row/column equilibration plus exact support tracking define a scale-invariant numerical observability boundary?
2. **Why It Became Available Here:** `GEO-01` proved that multiplying a single row on $x_1$ by $10^{13}$ eclipsed untouched $x_2$ purely because $\sigma_{\max}$ rose by $10^{13}$ while $\sigma_{\min}$ stayed `1`.
3. **Relevant Literature Traditions:** Ruiz symmetric matrix equilibration; van der Sluis condition-number optimality for diagonal scaling; Stewart & Sun matrix perturbation theory.
4. **First Concrete Synthetic Experiment:** Compare unscaled SVD vs. Ruiz-equilibrated SVD vs. exact BigInt $\mathbb{Q}$ across `GEO-01`, `CLAIM-04`, and `CLAIM-05` parameter families.
5. **Plausible Falsifier:** Row equilibration alters the statistical noise metric (rescaling row $i$ rescales $\sigma_i^2$); statistical BLUE weighting and numerical conditioning scaling do not automatically commute.
6. **Prerequisites:** Strict separation between algebraic support equilibration and statistical noise-whitening metric.
7. **What Success or Failure Would Clarify:** Clarifies when numerical rank eclipse is a genuine physical collinearity (`CLAIM-04`) versus a pure unit/dynamic-range scaling artifact (`GEO-01`).
8. **Potential Beyond TD613:** Multi-physics inverse problems combining sensors across vastly different physical units (e.g., nanometers and megapascals).
9. **Portable Starting Commission:**
   > `COMMISSION T8:` Contrast geometric collinearity eclipse (`CLAIM-04`) against pure orthogonal dynamic-range eclipse (`GEO-01`) under Ruiz row/column equilibration while tracking exact noise-metric invariance.

---

`OPERAHOUSE ≠ OPERA ≠ PERFORMER`  
`𝌋‌⟐`
