# Amari Independent Adjudication — The Wild Field Atlas of Acquisition & Prospective Inheritance Redpens (`ATLAS-01`–`ATLAS-05`)

**Adjudicating Intelligence:** Amari (Emergence HQ)  
**Target Edition Adjudicated (Preserved Unchanged):** `WILD-FIELD-ATLAS-V1.0-POST-V07-REST`  
- Standalone HTML: `Wild_Field_Geometry_of_Acquisition_Atlas.html` (`255,277` B · SHA-256 `b4c83c6a895fcf2cc7c1bdbd9bcbede9ac660c965bf5deac904f01bfc635dd33`)  
- Portable Archive: `Emergence_HQ_Wild_Field_Geometry_of_Acquisition_Atlas_Kit.zip` (`3,666,338` B · SHA-256 `4679ffe841a2df135b158d42cd6bb1a69ca2d2bf6e067f3609d30213ca02d441`)  

**Standing:** Accepted as an intellectual travel artifact within its demonstrated qualification jurisdiction. **The delivered edition and its original qualification return are preserved byte-for-byte unchanged.** The five findings below (`ATLAS-01`–`ATLAS-05`) are accessioned as separately identified **prospective inheritance staging requirements** for any future canonical TD613 Atlas companion, Dollhouse Atlas integration, or Vixen adapter — **not** as a mandate to modify or overwrite the delivered travel artifact.

---

## `ATLAS-01` — Historical Replay Fidelity

- **Finding:** Distinguish strictly among four distinct epistemic operations: **(1) preserved recorded results** (original historical JSON receipts), **(2) reconstructed historical demonstrations** (newer runtime emulating an older defect), **(3) original-edition execution** (running the untouched historical `.mjs` file itself), and **(4) successor execution** (running `v0.7` / successor runtime).
- **Witnessed Defect in Delivered Runtime:** The delivered `replayHistoricalClaimDefect` pathway reconstructs selected historical behavior through the newer Atlas math runtime; requesting `v0.4` returned a receipt labeled `v0.6 (HISTORICAL_DEFECT_REPLAY)`.
- **Future Inheritance Requirement:** Any canonical successor offering historical replay must either execute the exact pinned original-edition module in isolation or explicitly tag synthetic demonstrations as `PEDAGOGICAL_RECONSTRUCTION_NOT_ORIGINAL_EXECUTION` with exact edition fidelity.

---

## `ATLAS-02` — Numerical De-Eclipsing Semantics

- **Finding:** Observing a terminal singular value above the float64 retention threshold does **not** by itself establish a genuine transition out of prior numerical eclipse.
- **Preserved Counterexample:**
  ```js
  runComparativeComposition(
    "ECLIPSE_X_INNOVATION",
    { sigma2: 1, rho23: 0.99 }
  )
  ```
  The delivered runtime returns `de_eclipsed_above_float64_svd_threshold: true` even though `sigma2 = 1` already possessed full retained float64 rank prior to adding the correlated control variate.
- **Valid Witness Preserved:** The original `CLAIM-05` fixture (`sigma2 = 1e-13, alpha = 5e-10, rho23 = 0.9999`) remains a valid numerical rank-transition witness (`whitened_sigma2_before = 1e-13 < 2e-12` eclipsed → `whitened_sigma2_after = 7.0712e-12 > 3e-12` retained).
- **Future Inheritance Requirement:** Require explicit **before-and-after computational geometry** (`was_eclipsed_before === true && is_retained_after === true`) before asserting a numerical de-eclipsing transition.

---

## `ATLAS-03` — Scale-Safe Covariance Operations

- **Finding:** The delivered Atlas kernel's handling of uniformly small yet perfectly well-conditioned SPD covariance matrices requires hardening before any canonical adoption.
- **Preserved Counterexample:**
  $$\Sigma = 10^{-16} I_3 \qquad (\lambda_{\min} = \lambda_{\max} = 10^{-16},\; \kappa(\Sigma) = 1)$$
  Mathematically, $\Sigma = 10^{-16} I_3$ is strictly positive-definite with optimal condition number $\kappa = 1$. Yet downstream absolute-pivot matrix inversion (`Math.abs(pivot) < 1e-15` without scale normalization) triggers a spurious computational failure.
- **Future Inheritance Requirement:** Normalize covariance scale (e.g., factoring $\sigma_{\max} = \max_i \Sigma_{ii}$ or Frobenius norm before Cholesky/inversion and rescaling outputs exactly), and strictly distinguish mathematical validity (SPD / $\kappa = 1$) from floating-point scale underflow or computational failure.

---

## `ATLAS-04` — Portable Packet Custody

- **Finding:** Segregating reimported visiting-intelligence packets into a visually demarcated `VISITING_INTELLIGENCE_OVERLAY` prevents silent overwriting of historical records, but is **insufficient by itself for canonical ingestion**.
- **Future Inheritance Requirements:** Canonical packet admission must additionally enforce:
  1. Edition identity and schema compatibility verification;
  2. Source digest verification against pinned immutable manifests;
  3. Strict typed math-scalar codec validation (`FINITE`, `UNBOUNDED_POSITIVE_INFINITY`, `INDETERMINATE_NAN`, `MISSING_UNDECLARED`, `NOT_APPLICABLE`);
  4. Explicit authority-field refusal (rejecting any packet claiming `empirical_replication_credit > 0`, `mutates_historical_atlas: true`, or unauthorized promotion);
  5. Receipt authenticity boundaries (clearly distinguishing unauthenticated external JSON from host-signed custody); and
  6. **Independent re-execution of declared inputs** (matching the October 25, 2026 `TD613_Atlas.html` precedent: *"Imports recompute all outputs before committing state. Imported results are never trusted."*).
- **Permanent Distinction:** Successful packet import ≠ qualified admission of its mathematical or evidentiary contents.

---

## `ATLAS-05` — Vixen Roadmap Continuity & Epistemic Scope Boundaries

- **Roadmap & Context-Loss Corrections (Enacted via Transition Addendum, Leaving Delivered Atlas Untouched):**
  - Preserve `C4`'s true jurisdiction as **optional resident provider collaboration** (never deferred preview governance; Persistent Podium Companion and Mode 2 portable packets remain strictly in `C1`; Issue `#1744` governs preview release independently).
  - Replace the *"83% context amnesia"* shorthand with the exact witnessed observation: **five of six examined context categories** were lost during the Salon→Podium transition.
- **Architectural Non-Equivalences Preserved:**
  - Six explicitly coded comparative compositions **≠** a general-purpose mathematical composition engine.
  - Four authored alternative graph coordinate layouts **≠** a mathematically derived investigative topology.
  - Typed intellectual cartography **≠** demonstrated automatic invariant discovery.
  - An executable offline research observatory **≠** a fully qualified canonical TD613 Atlas companion.

---

`RESEARCH CUSTODY ≠ RUNTIME INHERITANCE`  
`CANONICAL STORAGE ≠ CANONICAL MATHEMATICAL PROMOTION`  
`OPERAHOUSE ≠ OPERA ≠ PERFORMER`  
`𝌋‌⟐`
