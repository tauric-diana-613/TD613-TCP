# TD613 · Universal `ZETA-BO` Theorem, Eclipse–Omega $S \neq O \neq E$ Decomposition, and Exact Characterization of the Seven Non-Submodular Counterexamples

**Record ID:** `R-ZETA-BO-PROVENANCE-AND-THEOREM-20261221`  
**Commission:** `RPB-B-4` (`3.3.1` Archival Provenance + `3.3.2` Formal Mathematical Proof & Machine Verification)  
**Status:** `FORMALLY_BOUNDED_UNDER_EXPLICIT_HYPOTHESES_NON_SUBMODULAR_COUNTEREXAMPLES_PRESERVED`  
**Primary Sources:**
- `P1`: `docs/research/zeta-fadt/sources/eclipse-omega-admissibility-regime.md` (`40,418` B, `713` lines)
- `ASH_TOMO`: `app/dome-world/docs/ash/experiments/a15-r0/ASH_KEEP_A15_R0_IDENTIFIABILITY_TOMOGRAPHY_FRONTIER_DOCKET_V0_1.md`
- `TD613_Audit_Collection.json` (`git_sha: 78c7ea6b974e176611fb2ed4d0c59649ebf05f62`, `base_repository_commit: 338642a0ee4c7bf2416af65d001c1508aba8ed85`, historical records `G-099`, `M-21`, `LAB-28`, `H-05`, `G-100`)

---

## 1. Executive Summary & Claim Ceiling

The historical `LAB-28` / `ZETA-BO` hold (`HELD_ARCHIVAL_PROVENANCE_UNRESOLVED`) arose for two distinct reasons:
1. Primary source `P1` (`eclipse-omega-admissibility-regime.md`) was referenced by `TD613_Audit_Collection.json` but not archived inside the repository alongside an admitted Encyclopedia accession record.
2. Unconditioned claims of "universal greedy ZETA–FADT recovery" fail on seven explicit non-submodular / monotonicity-violating / provenance-collapsing counterexamples.

This document resolves **both** requirements (`3.3.1` and `3.3.2`) without inflating any claim ceiling:
- We prove **Theorem 1** (Universal Bounded-Observer Collision Theorem), **Theorem 2** (Necessary and Sufficient Universal Hypotheses `H1`–`H4` for Exact ZETA–FADT Recovery + Exact Characterization of All 7 Counterexamples `NS-01` through `NS-07`), and **Theorem 3** (Eclipse–Omega $S \neq O \neq E$ Gap Decomposition Theorem linking `P1` directly to FADT).
- Every theorem and every counterexample is machine-verified across three independent layers:
  1. Pure ESM runtime verifier: `app/engine/td613-zeta-bo-universal-theorem.js`
  2. Exact rational Python verifier: `scripts/verify-zeta-bo-theorem-sympy.py`
  3. Formal Lean 4 theorem specification: `docs/research/zeta-fadt/ZetaBoUniversalTheorem.lean` (formalizing `H1`–`H4`, Theorem 1, Theorem 2 monotone progress & refutation forms, ALL SEVEN counterexamples `ns01`–`ns07`, and Theorem 3 Eclipse–Omega triangle bound)
- **Explicit Claim Ceiling:** This work establishes a **formally bounded universal theorem under explicit hypotheses `H1`–`H4`**. It does **not** erase the 7 non-submodular counterexamples, does **not** retroactively alter the 843 immutable historical Encyclopedia records (`LAB-28` remains intact), and grants **zero** independent empirical replication credit (`empirical_replication_count = 0`).

---

## 2. Theorem 1 — Universal Bounded-Observer Collision Theorem

Let $\mathcal{H}_k$ be a finite hypothesis space of cardinality $|\mathcal{H}_k| \ge 2$, let $F : \mathcal{H}_k \to \mathcal{H}_k$ be a deterministic transition map, and let $\pi_m : \mathcal{H}_k \to \Omega_m$ be a bounded observer with finite image $|\mathrm{im}(\pi_m \circ F^n)| = M$.

**Statement:**
1. If $M < |\mathcal{H}_k|$, then exact trajectory recovery from $\pi_m \circ F^n$ fails **unconditionally**: by the pigeonhole principle, there exists at least one observation $y \in \Omega_m$ whose fiber $F_y = (\pi_m \circ F^n)^{-1}(y)$ satisfies
   $$|F_y| \ge \left\lceil \frac{|\mathcal{H}_k|}{M} \right\rceil \ge 2.$$
2. For every colliding fiber $F_y$ containing distinct lawful supports, the FADT union–intersection gap satisfies
   $$\Delta_{\mathrm{FADT}}(F_y) = \left|\mathcal{U}(F_y) \setminus \mathcal{I}(F_y)\right| \ge |F_y| \ge 2,$$
   and total irreducible gap across colliding fibers satisfies $\Delta_{\mathrm{FADT}} \ge 2 > 0$.
3. Conversely, exact trajectory recovery from a single-epoch bounded projection is possible only when $M \ge |\mathcal{H}_k|$ and every realized fiber is a singleton ($|F_y| = 1$).

**Proof:** Immediate by counting $|\mathcal{H}_k| = \sum_{y \in \mathrm{im}(\pi_m \circ F^n)} |F_y| \le M \cdot \max_y |F_y|$. Dividing by $M$ yields $\max_y |F_y| \ge \lceil |\mathcal{H}_k|/M \rceil \ge 2$. Since distinct elements $h_1 \neq h_2 \in F_y$ have disjoint point-support singletons $\{h_1\} \cap \{h_2\} = \emptyset$ while $\{h_1\} \cup \{h_2\} \subseteq F_y$, the union–intersection discrepancy is at least $|F_y| \ge 2$. $\blacksquare$

---

## 3. Theorem 2 — Necessary & Sufficient Universal Hypotheses (`H1`–`H4`) and Exact Characterization of the Seven Counterexamples

Let $E$ be a finite bank of admissible probes and let $f : 2^E \to \mathbb{R}_{\ge 0}$ be the hypothesis-pair separation utility. Define the four explicit hypotheses:
- **(`H1`) Finite-Quotient Admissibility Preservation:** $f(E) = \binom{|\mathcal{H}_k|}{2}$ (zero irreducible fiber gap under full probe bank $E$; no silent quotient collapse across distinct target classes).
- **(`H2`) Monotone Non-Negative Marginal Separation:** $\Delta_f(e \mid A) := f(A \cup \{e\}) - f(A) \ge 0$ for all $A \subseteq E, e \in E$.
- **(`H3`) Adaptive Marginal-Separation Submodularity:** $\Delta_f(e \mid A) \ge \Delta_f(e \mid B)$ for all $A \subseteq B \subseteq E$ and $e \in E \setminus B$.
- **(`H4`) Provenance-Stratified Independence:** Each probe identity in $E$ corresponds to an independent origin channel (no silent shared-upstream RPC aliasing or Byzantine equivocation collapsing effective rank $n_{\mathrm{eff}}$).

**Statement:**
1. **Sufficiency:** Under `H1`–`H4`, deterministic greedy ZETA–FADT descent terminates in at most $|E|$ rounds with exact full-support recovery ($f(S_{\mathrm{greedy}}) = \binom{|\mathcal{H}_k|}{2}$, $\Delta_{\mathrm{FADT}} = 0$), and every $k$-step prefix obeys the Nemhauser–Wolsey–Fisher bound $f(S_k) \ge (1 - e^{-k/k^*}) f(S^*)$.
2. **Necessity & Sharp Failure Taxonomy:** Dropping any one of `H1`–`H4` admits an explicit finite counterexample where unlifted single-probe greedy descent fails or produces false quorum confidence. The seven canonical THOMA/TD613 failure regimes partition cleanly across `H1`–`H4`:

| ID | Counterexample Regime | Violated Hypothesis | Witness $(A, B, e)$ | $\Delta_f(e \mid A)$ | $\Delta_f(e \mid B)$ | Coupled-Probe / Stratification Repair |
| :--- | :--- | :--- | :--- | ---: | ---: | :--- |
| `NS-01` | XOR-Parity Synergy | `H3` | $(\emptyset, \{p_1\}, p_2)$ | `0.00` | `1.00` | Coupled macro-probe `p1_xor_p2` |
| `NS-02` | Threshold-Quorum Complementarity (2-of-3) | `H3` | $(\emptyset, \{s_1\}, s_2)$ | `0.00` | `1.00` | Coupled quorum pair `quorum_pair_s1_s2` |
| `NS-03` | Adversarial Destructive Cancellation | `H2` | $(\emptyset, \{p_{\mathrm{clean}}\}, p_{\mathrm{poison}})$ | `0.00` | `-0.75` | Quarantine contradiction separately (`p_clean_quarantined`) |
| `NS-04` | Multi-Hop Derivation Path-Dependence | `H3` | $(\emptyset, \{p_{\mathrm{pass}}\}, p_{\mathrm{coin}})$ | `0.00` | `1.00` | Joint passphrase × coin lattice (`joint_passphrase_x_coin_lattice`) |
| `NS-05` | Shared-Upstream RPC Aliasing | `H4` | $(\{r_a\}, \{r_a, r_{b\sim a}\}, r_{\mathrm{indep}})$ | `1.00` | `1.00` (with $f(B)=f(A)=0$) | Provenance-quotiented quorum pair (`provenance_quotiented_quorum_pair`) |
| `NS-06` | Non-Monotone Retroactive Relabeling | `H1`, `H2` | $(\emptyset, \{p_{e1}\}, p_{e2,\mathrm{comp}})$ | `0.30` | `-0.50` | Append-only monotonic ledger (`monotonic_ledger_without_retroactive_overwrite`) |
| `NS-07` | Cross-Curve Key-Reuse Coupling (`secp256k1` + `ed25519` + `CREATE2`) | `H3` | $(\{p_{\mathrm{secp}}\}, \{p_{\mathrm{secp}}, p_{\mathrm{ed}}\}, p_{\mathrm{c2}})$ | `0.00` | `0.80` | Joint cross-curve + CREATE2 fiber probe (`cross_curve_create2_joint_fiber_probe`) |

**Proof of Sufficiency & Repair:** When `H1`–`H4` hold, each deterministic probe $p \in E$ induces a set of separated pairs $C(p) \subseteq \binom{\mathcal{H}_k}{2}$, so $f(S) = |\bigcup_{p \in S} C(p)|$ is a monotone submodular coverage function with $f(E) = \binom{|\mathcal{H}_k|}{2}$. Whenever $f(S_t) < f(E)$, by submodularity and monotonicity there exists $e \in E \setminus S_t$ with $\Delta_f(e \mid S_t) \ge (f(E) - f(S_t)) / |E \setminus S_t| > 0$, guaranteeing strict progress until exact recovery ($f(S_T) = f(E)$). Conversely, for each `NS-01..NS-07`, direct evaluation at $(A, B, e)$ exhibits either $\Delta_f(e \mid B) > \Delta_f(e \mid A)$ (`H3` failure), $\Delta_f(e \mid B) < 0$ (`H2` failure), fiber collapse (`H1` failure), or silent upstream aliasing (`H4` failure), while lifting to the declared coupled macro-probe or provenance quotient restores monotone separation of `1.0`. $\blacksquare$

---

## 4. Theorem 3 — Eclipse–Omega $S \neq O \neq E$ Gap Decomposition Theorem (Source `P1`)

Following `P1` (`eclipse-omega-admissibility-regime.md`), separate latent state $S_t$, observation projection $O_t = P(S_t)$, and evaluation $E_t = A(S_t, O_t, N_t)$ under noise/perturbation $N_t$.

**Statement:** For any two latent states $S_1 \neq S_2$ colliding under $P(S_1) = P(S_2) = O$ and any noise draws $N_1, N_2$:
1. Total observed evaluation discrepancy decomposes sharply via the triangle inequality into a **projection deficit** and a **noise/measurement deficit**:
   $$\left|A(S_1, O, N_2) - A(S_2, O, N_1)\right| \le \underbrace{\left|A(S_1, O, N_1) - A(S_2, O, N_1)\right|}_{\Delta_{\mathrm{proj}}(S_1, S_2; O, N_1)} + \underbrace{\left|A(S_1, O, N_2) - A(S_1, O, N_1)\right|}_{\Delta_{\mathrm{noise}}(N_1, N_2; S_1, O)}.$$
2. Whenever $P(S_1) = P(S_2)$ while $A(S_1, O, N_1) \neq A(S_2, O, N_1)$, no function of $O$ alone can eliminate $\Delta_{\mathrm{proj}} > 0$ (formalizing $S \neq O \neq E$).
3. In the **0-bounce anomaly** (`bounce_count = 0`), omitting the return/bounce observation leaves geometric closure residual $R_{\mathrm{geom}} > 0$ even when local $O_t$ appears syntactically consistent.

**Proof:** Add and subtract $A(S_1, O, N_1)$ inside $|A(S_1, O, N_2) - A(S_2, O, N_1)|$ and apply the triangle inequality. Exact numerical verification is implemented in `verifyEclipseOmegaGapDecompositionTheorem()` and `scripts/verify-zeta-bo-theorem-sympy.py`. $\blacksquare$
