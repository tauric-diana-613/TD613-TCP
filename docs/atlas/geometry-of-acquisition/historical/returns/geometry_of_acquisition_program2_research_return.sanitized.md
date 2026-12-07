<!--
CUSTODY_CLASS: PUBLICATION_HYGIENE_SANITIZED_DERIVATIVE
ORIGINAL_PATH: historical/returns/geometry_of_acquisition_program2_research_return.md
ORIGINAL_BYTES: 7514
ORIGINAL_SHA256: ff22a4ae57dc78a5e5e47c8d6e77589259e2dd83167f672e389127afdc2346bb
TRANSFORMATION_RECORD: ../HISTORICAL_SANITIZATION_LEDGER.json
-->

> **Custody Notice (Publication-Hygiene Derivative):** Original file `geometry_of_acquisition_program2_research_return.md` (`7514` B, SHA-256 `ff22a4ae57dc78a5e5e47c8d6e77589259e2dd83167f672e389127afdc2346bb`) is preserved unmodified in origin custody; this `*.sanitized.md` derivative normalizes only local workstation/profile/worktree filesystem paths recorded in [`HISTORICAL_SANITIZATION_LEDGER.json`](../HISTORICAL_SANITIZATION_LEDGER.json) while keeping all mathematical values, commit SHAs, SHA-256 digests, falsifications, and governance rulings byte-meaningful and unaltered.

---
# Track B — Research Return: Geometry of Acquisition `v0.5`, Frozen Program 2 & Post Hoc Inquiry

- **Provisional Territory:** Geometry of Acquisition — Claim, Relation & Sequential Observation
- **Status:** Strictly Independent Exploratory Research Estate (Zero canonical Aperture firmware, Dollhouse distribution, or Vixen C0/C1 modification; `empirical_replication_credit = 0`; `promotion_authority = false`)
- **Untouched Predecessors:** `v0.1` (`59c70b27...`), `v0.2` (`1937ddf9...`), `v0.3` (`75cf0455...`), `v0.4` (`80e2216bcd56fb55e4adaf233f025dc65c07251ec341b9469f6c1412aca49a3f`), all Program 1 preregistrations & receipts (including genuine falsification `HXC1_4 = false` and historical `v0.2 TRACK_E +22.0%` receipt).
- **Successor Module (`v0.5`):** `modules/exploratory_geometry_of_acquisition_v05.mjs` (`12118caf04d316e237d2d295aabeeea4c12519324d1a8ed5ceb5e1220cc49a13`)
- **Frozen Program 2 Harness:** `PREREG_P2_SEQUENTIAL_ACQUISITION_GEOMETRY` (`7917647102b49fd6a0af3a7c2c8c9806722b27daece55562cfe3d760c721d6b3`, frozen strictly prior to execution)

---

## 1. Section V Boundary Reproductions & `v0.5` Repairs
1. **`CLAIM-03` Exact-Certification Capacity Boundary:**
   - Reproduced on untouched `v0.4` (`13D` `M=[[1,0,...,0]]`, `c=[1,0,...,1e-12]`, `UNIT_ISOTROPIC`): emitted `SKIPPED_EXCEEDS_EXACT_Q_DIMENSION_CAP` + `PRACTICALLY_ESTIMABLE_EXACT_CLAIM` (BLUE SD `1`).
   - Repaired in `v0.5`: Tier 1A ($O(mn)$ zero-column exact nullspace witness certifying `13D CLAIM-03` as `UNESTIMABLE_EXACT_CLAIM_VERIFIED_NULLSPACE_EXPOSURE` with `exact_claim_worst_case_error = UNBOUNDED_POSITIVE_INFINITY`), Tier 1B (bipartite connected-component sparse block exact $\mathbb{Q}$ RREF/witness verified in `20D`), and Tier 1C (`EXACT_CERTIFICATION_UNRESOLVED_EXCEEDS_CAPACITY` on dense `14D` systems → `NUMERICALLY_RETAINED_BUT_EXACT_MEMBERSHIP_UNRESOLVED_BEYOND_CAPACITY`, never issuing an exact estimability claim when exact membership is unresolved).
2. **`XC-02` Exhausted Candidate Search:**
   - Reproduced on untouched `v0.4` (`M0=[[1,0]]`, `candidates=[[2,0]]`): initialized `bestIdx = 0` and returned `valid: true`, `region: "INDIFFERENT"`.
   - Repaired in `v0.5` (`bestFullIdx = null`): separates `EMPTY_CANDIDATE_POOL`, `INVALID_CANDIDATE_FAMILY`, `EXHAUSTED_NO_QUALIFIED_CANDIDATE`, `PARTIAL_RANK_LIFT_ONLY`, `QUALIFIED_FULL_RANK_CANDIDATE`, and `LEGITIMATELY_INDIFFERENT_COMPARISON`.
3. **Lossless Math Scalar Codec & Strict Mosaic Validation:**
   - `encodeMathScalar`/`decodeMathScalar` preserves `FINITE`, `UNBOUNDED_POSITIVE_INFINITY`, `UNBOUNDED_NEGATIVE_INFINITY`, `MISSING_UNDECLARED`, `MATHEMATICALLY_UNDEFINED`, and `NOT_APPLICABLE` across `JSON.stringify`/`JSON.parse` (preventing `Infinity -> null`).
   - `validateMosaicDomainsV5` rejects `DUPLICATE_COLUMN_IN_DOMAIN` (curing `v0.4`'s `2^3=8` inflation on `[0,0,1]`), `INVALID_COLUMN_INDEX`, `EMPTY_DOMAIN`, and `DUPLICATE_DOMAIN_ID`.
4. **Historical Corrections & Gluing Calibration Audit:**
   - Documented exact **Control F1/F2 naming reversal** between `v0.2`/`v0.3`/prep docs and Program 1B without modifying either historical record.
   - Explicitly corrected **historical `22.0%` mischaracterization**: `v0.2 TRACK_E` (`degradation_factor = 1.2197`, RMSE `0.14184 -> 0.17301` at `true_rho=0, falsely_assumed_rho=0.9`) was an **adverse +22.0% RMSE inflation**, NOT a matched-$\rho$ reduction.
   - Audited `chiSquaredUpperTailPValue`: max critical error `4.93e-16` (`df = 1, 2, 3, 5`); `40,000`-draw null check at $\alpha=0.01$ gives empirical rate **`0.01068`**; Program 1B's `11/500 = 2.2%` (`P(Bin(500,0.01)>=11) = 0.013247`) satisfies its wide `<= 0.03` preregistered ceiling without claiming tight small-$N$ calibration.

---

## 2. Frozen Program 2 Results (**12/13 PASS; `HP2C_1` Honestly Falsified & Preserved**)
- **Track A (`3/3` PASS):** Underdetermined (`m=1,2`, `r=m<3`, `df=0`) shows minimum-norm covariance invariance while `uniquely_determined_latent_state = false`; critically determined (`m=n=3`, `df=0`) shows exact GLS collapse (`diff = 0`, `unique = true`); overdetermined (`m=4`, `df=1`) activates GLS weighting (`diff = 0.234770`); overdetermined rank-deficient (`m=4>3`, `r=2`, `nullity=1`, `df=2`) activates GLS weighting (`diff = 0.166008`) while $x_3$ remains unidentifiable.
- **Track B (`4/4` PASS):** Closed-form $R(b,\rho) = 2 + b^2 - 2b\rho$ matches numerical trace-MSE within `1.69e-14` (`-22.540%`, `0%`, `+54.919%` at $\rho = 0.9$). Minimax risk/regret selects orthogonal $b=0$ with uncertainty-gated abstention. Diagonal shrinkage $(1-\lambda)\hat\Sigma + \lambda\operatorname{diag}(\hat\Sigma)$ at $K=6, N=400, \rho_{\text{true}}=0$ cuts cliff flips monotonically from `27.25%` ($\lambda=0$) to `0.00%` ($\lambda \ge 0.75$). Slope $b=0.5$ or heteroscedastic $[1,4]$ shifts crossover cleanly from $\rho^*=0.5$ to `0.25`.
- **Track C (`2/3`: `HP2C_2` & `HP2C_3` PASS; `HP2C_1` GENUINELY FALSIFIED):**
  - `HP2C_1 = false` preserved unaltered: rolling `h2` already escaped `B1,B2` (`[0,1,1,0],[0,0,1,0]` had $\kappa = \varphi^2 = 2.618034 > \sqrt{3} = 1.732051$ for `C1,C2`) while `h1` fell into `A` (`400.0025`). Non-scalar Pareto and uncertainty early stopping worked cleanly.
  - Unconstrained SBW (`[[1,0,0],[1,1e-3,0]]`): `H=1` picks `P_widen` first (`max_intermediate_kappa = 2000.0005`), while intermediate ceiling `kappa <= 10` admits only **`[P_stab, P_widen]`** (`max_intermediate_kappa = 1.414214`); matched control `HP2C_3` prefers `P_immediate_widen` when orthogonal.
- **Track D (`3/3` PASS):** Redundant loop edge `[-1,0,1]` adds `rank_gain = 0` while activating `df=1` gluing test; small twist $\theta=0.0005$ keeps all 2-domains locally conditioned ($\kappa_{\text{local}} \le 1.732$) while driving global $\kappa_{\text{eff}} = 2000.0001$ (`1154.7x` amplification); 3-way XOR yields `pairwise_R2 = 0` until joint `{0,1,2}` relational access recovers `three_way_R2 = 1`.

---

## 3. Separate Section VII Post Hoc Inquiry & Section VIII Vixen Milestone
- **`POST_HOC_EXPLORATORY_INQUIRY` (`receipt_program_2_post_hoc_inquiry.json`):** Diagnosed golden-ratio `HP2C_1` falsification and built a separate repaired `h1/h2/h3` horizon separation witness; demonstrated **four-fold acquisition irreducibility** across `(observations, claim capacity, redundancy/gluing df, collective relational access)`; measured non-monotonic conditioning across loop twists (`4.05 -> 41.57M` unanchored, `1.43 -> 2000.0` anchored); and mapped Wishart shrinkage vs. sample-size $K \in \{5,10,20,50,200\}$ across $\rho_{\text{true}} \in \{0, 0.9\}$. No premature framework unification or permanent instrument identity is claimed.
- **Standing Vixen Cybernetics Return Milestone (§VIII):** Retained in `docs/05_STANDING_VIXEN_CYBERNETICS_RETURN_MILESTONE.md` for future C2/C3 inquiries; zero Vixen implementation performed.

## 4. Portable Research Deliverable
- **Downloads Path:** `<LOCAL_DOWNLOADS>/Emergence_HQ_Geometry_of_Acquisition_Program2_Execution_Kit.zip`
- **ZIP SHA-256:** `b1ec97bf7d856605962be9838b1ca2cf5c1a31bd7f6336ca5d902e83e540278c` (`139,195` bytes, `34` manifest files, POSIX `/` paths verified)
- **Offline Verifier:** `node verify_program2_research_kit.mjs` → `PASS` (verified `34/34` files, untouched `v0.1`–`v0.4`, lossless scalar round-trips, and full offline re-execution of audit + `v0.5` tests + Program 2 + post hoc inquiry).

---
Human mathematical, scientific, and canonical closure remain reserved.

OPERAHOUSE ≠ OPERA ≠ PERFORMER

𝌋‌⟐
