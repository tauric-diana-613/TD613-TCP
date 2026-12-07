# Canonical TD613 Atlas Capability Inventory & Wild Field Atlas Prospective Inheritance Crosswalk

**Inspection Target:** Canonical `main` (`414ebaf824eb58d0d173fc2acc0cf69ba14f9e50`) — strictly read-only inventory.  
**Standing:** Prospective Territory IV analysis ONLY — zero modification of canonical Atlas engines, adapters, or agent definitions.

---

## 1. Read-Only Inventory of Existing Canonical Atlas Capabilities (`main` `414ebaf82`)

Canonical Atlas currently spans **four operational engine files**, **one pinned historical source estate (`atlas-984`)**, and **one theoretical research chamber (`docs/atlas/`)**:

### A. Canonical Mathematical Discovery Engine (`app/engine/atlas-mathematical-engine.js`, `v1.2.0`)
Exports `ATLAS_EPISTEMIC_STATUS_TAXONOMY`, `mapToScientificAcceptanceStatus`, `computeFiniteFieldSvd` (fail-closed refusal `FINITE_FIELD_SVD_REFUSED`), `computeComplexHermitianSpectrum` (real $2n \times 2n$ block embedding + cyclic Jacobi + PSD/unit-trace guarded Von Neumann entropy), `dispatchAtlasMathematicalOperation`, and **9 formal mathematical domains (`A-01`–`A-09`)**:

| Domain | Canonical Function | Core Mathematical Operation | Notable Upstream / Seam Detail |
|---|---|---|---|
| `A-01` | `evaluateTemporalFiberEquivalence` | Future-response separation under asymmetric flow given $t=0$ observational equivalence | Connects to sequential acquisition & non-commuting order |
| `A-02` | `evaluateParityInvariant` | Distributed historical memory: identical univariate ($p=0.5$) & pairwise ($p=0.25$) marginals vs. 3-point parity holonomy ($\pm 1$) | **Direct mathematical cousin** of Stretch 6 3-way XOR & `OBJ-02`! |
| `A-03` | `evaluateGHZReductionAndLocality` | Complex Hermitian partial traces ($\rho_{12}$ rank 2 / $S=1.0$ bit vs. $\rho_1 = 0.5 I_2$), phase-flip code distance $d=1$ | Quantum-information locality bounds (non-linear / Hermitian) |
| `A-04` | `evaluateRankAndConditioning` | Exact Gaussian elimination over finite field $\mathbb{F}_{31}$ (refusing real SVD) vs. real SVD conditioning | **CRITICAL SEAM:** Line 28 imports `computeMatrixSvd` directly from `./aperture-v32-typed-epistemic-deficit.js` (NOT a second canonical SVD implementation!) |
| `A-05` | `evaluateDynamicalMorphism` | Liouville phase-volume contraction ($\operatorname{div} F < 0$) & energy decay ($dE/dt \le 0$); rejects unearned symplectic labels | Dissipative dynamical custody |
| `A-06` | `evaluateStructuralSignature` | Distinction ecology & structural invariant divergence in neutral syntax without lexical triggers | Connects directly to Vixen Requirement `#9` (beyond lexical triggers) |
| `A-07` | `evaluateQuantumVisibilityInverseProblem` | Nuisance-parameter non-identifiability on $V(\eta, n) = \eta n/(1+n)$ & sinc degeneracy | Non-linear inverse-problem non-identifiability (cousin of claim-relative unidentifiability) |
| `A-08` | `evaluateQuantumMeasurementContexts` | Discriminates environmental decoherence, classical coarse-graining, projective intervention, and gauge redundancy | Distinct transformation taxonomy |
| `A-09` | `evaluateHarmonicOscillatorSymbolicEquivalence` & `evaluateLadderOperatorCommutator` | Symbolic normalization (LaTeX/Unicode) + typed ladder commutator algebra rejecting false twins | Symbolic/notation invariance |

### B. Canonical Relational Custody & Serialization (`app/engine/dollhouse-atlas-relational-custody.js`)
- **Schemas:** `atlas-relation-identity/v0.1`, `atlas-history-parity/v0.1`, `typed-digest/v0.1`, `phason.custody-diff/v0.5-governed`, `cross-instrument-digest-bridge/v0.1`, `serialization-profile/v0.1`.
- **Core Invariants:** `classifyAtlasRelationIdentity` (`MIRROR_MATES != EXACT_IDENTITY`), `auditAtlasHolonomyHistoryParity` (`HOLD_HOLONOMY_HISTORY_PARITY_FAILED`), `atlas-v1` typed injective serialization (`1` vs `"1"` → `HOLD_CONTENT_COLLISION_DETECTED`), `dome-v0` / `fnv32:` profile interoperability (`bridge_verified === true` mandatory), and fail-closed domain checks rejecting getters, cycles, `NaN`, and sparse arrays (`HOLD_INVALID_STRUCTURED_PAYLOAD_DOMAIN`).

### C. Canonical Flow-Core Control & Continuity Adapters (`dollhouse-atlas-fadt.js`, `dollhouse-continuity-audit.js`)
- `runAtlasAgent` & `createPortableFlowcoreControl`: enforces `SAME_CONTROL_PLANE != SAME_PRESENTATION`, `SAME_GLYPH_TRACE != SUFFICIENT_RETURN_RECEIPT`, and `RETURN_TO_TD613 != TRUST_TRANSFER`.
- `runAtlasContinuityAudit`: compares `origin`, `previous`, `current`, and receiver `presentations` across 8 declared coordinates (`PRESERVED / CHANGED / UNKNOWN / WITHHELD`), ceiling `DECLARED_CONSISTENCY`.

### D. Upstream & Downstream Disciplinary Contracts
```text
[APERTURE] ──(Contract of Projection Invariance)──► [ATLAS] ──(Contract of Invariant Support)──► [FADT]
```
- **Upstream (`Aperture ↔ Atlas`):** Aperture diagnoses observation-surface rank, conditioning, and noise geometry; Atlas audits whether projecting those observables across non-equivalent receivers preserves invariant control planes and winding histories. **Exact code coupling observed on `main`:** `app/engine/atlas-mathematical-engine.js` line 28 already imports `computeMatrixSvd` directly from `app/engine/aperture-v32-typed-epistemic-deficit.js` (called at line 908 in `A-04`) rather than duplicating rectangular real SVD! Meanwhile, `atlas-mathematical-engine.js` lines 94–147 define `jacobiSymmetricEigenvalues`, a **distinct spectral algorithm** computing signed eigenvalues of $2n \times 2n$ real block-embedded complex Hermitian matrices (`A-03`, preserving negative signs for PSD validation and Von Neumann entropy). Once PR `#1824` (Aperture `v3.3-alpha`, which upgrades `aperture-v32-typed-epistemic-deficit.js::computeMatrixSvd` in place to scale-safe Hestenes–Jacobi SVD) merges, Territory IV can audit `A-04` compatibility against that single canonical import and evaluate architectural economy without duplicating SVD.
- **Downstream (`Atlas ↔ FADT`):** Atlas hands relational coordinates and projection invariants to FADT (`runFadtStageAudit`), which tests whether erasing conditioning coordinates across finite quotient fibers preserves lawful action supports or exposes an irreducible union/intersection gap ($U \setminus \bigcap S_i$).

### Exact Numerical Dependency & Spectral Algorithm Classification (`REENTRY-04`)

| Implementation Location | Symbol / Role | Algorithm Class | Jurisdictional Relationship |
|---|---|---|---|
| `app/engine/aperture-v32-typed-epistemic-deficit.js` | `computeMatrixSvd` (upgraded in place to scale-safe Hestenes–Jacobi SVD in PR `#1824`) | Rectangular real SVD ($M = U \Sigma V^\top$) | **Single canonical runtime real SVD implementation** |
| `app/engine/atlas-mathematical-engine.js:28, 908` | Imports `computeMatrixSvd` (`A-04`) | **Direct import** (not a separate SVD copy) | Shares the canonical Aperture SVD engine without drift; Territory IV audits post-PR `#1824` behavior & architectural economy |
| `app/engine/atlas-mathematical-engine.js:94–147` | `jacobiSymmetricEigenvalues` (`A-03`) | Real symmetric cyclic Jacobi eigensolver on $2n \times 2n$ Hermitian block embedding | **Distinct spectral operation** (signed Hermitian eigenvalues ≠ singular values; intentionally separate) |
| `docs/atlas/geometry-of-acquisition/modules/exploratory_geometry_of_acquisition_v07.mjs` | `computeScaleSafeSvdV7` | Self-contained research SVD copy | **Non-canonical research copy** (source custody only; never imported by runtime) |
| `docs/atlas/geometry-of-acquisition/wild-field-atlas/engine/atlas_math_runtime.mjs` | `computeScaleSafeSvd` (compiled into `Wild_Field_Geometry_of_Acquisition_Atlas.html`) | Portable self-contained SVD copy inside **immutable travel artifact** | **Immutable historical artifact** (`b4c83c6a...`); Territory IV should **not** treat this or claim `"three canonical Jacobi SVD implementations"` |

### E. Historical Research Estates (Non-Runtime)
- **Original Atlas Estate (`atlas-984`, `c0ef84c5...`):** 150 docs, 37 modules, 74 tests (loop-power holonomy, nonabelian 2-loop, matroid/Tutte, HNF→Schubert graded cells, Gaussian–Delannoy $G_{a,b}(q,t)$, $C_2$ custody) — archived as inert `.source.md` in `dollhouse/lineage/` and embedded in `TD613_Atlas.html`.
- **Atlas Wild Field Research Estate (`docs/atlas/`):** `ATLAS_WILD_FIELD_MATHEMATICAL_CHARTER.md` and `ATLAS_YOON_TIME_QUBIT_CROSSWALK_Y01.md` (strict 6-status epistemic ledger; firewalled from Experiment B).

---

## 2. Encounter Crosswalk: Canonical Atlas vs. Delivered Wild Field Atlas (`WILD-FIELD-ATLAS-V1.0-POST-V07-REST`)

| Capability Area | Relationship Class | Exact Analysis of Encounter | Duplicate-Risk & Guardrail |
|---|---|---|---|
| **1. `A-02` (`HIGHER_ORDER_PARITY`) × Stretch 6 Signed IE & `OBJ-02`** | **ACTUAL MATHEMATICAL OVERLAP & COMPLEMENTARITY** | `A-02` proves identical univariate/pairwise marginals hide 3-point parity holonomy; `OBJ-02` proves complete pairwise domain covers leave 3-way XOR in the exact algebraic nullspace (`e_6`, $R^2=0$). | **Do not duplicate:** Unify conceptually as one higher-order relational boundary (`T4`), keeping `A-02` probability-distribution parity distinct from linear-operator `OBJ-02` and Stretch 6 $2^k$ set-function IE. |
| **2. `A-04` (`RANK_CONDITIONING`) × BigInt $\mathbb{Q}$ RREF/KKT (`CLAIM-02..05`, `GEO-01`)** | **PROSPECTIVE COMPATIBILITY + ARCHITECTURAL-ECONOMY SEAM** | `A-04` already imports `computeMatrixSvd` from canonical `aperture-v32-typed-epistemic-deficit.js` (single canonical runtime SVD, upgraded in place in PR `#1824`) alongside exact $\mathbb{F}_{31}$ elimination; Wild Field Atlas adds exact rational BigInt $\mathbb{Q}$ RREF/KKT + float64 eclipse separation (`CLAIM-02..05`, `GEO-01`) using a self-contained portable copy (`computeScaleSafeSvd`). | **Prevent future duplication:** Canonical Atlas does NOT currently duplicate real SVD (`jacobiSymmetricEigenvalues` for `A-03` is a distinct signed Hermitian eigensolver). Future Territory IV should preserve the single-import boundary behind canonical Aperture `v3.3-alpha` while adding exact $\mathbb{Q}$ as a cleanly factored partner (`ATLAS-03` scale-safe covariance!). |
| **3. `A-07` (`QUANTUM_VISIBILITY`) × Claim-Relative Estimability (`v0.7`)** | **MATHEMATICAL DIFFERENCE (NON-LINEAR VS. LINEAR)** | `A-07` analyzes non-linear nuisance-parameter non-identifiability $V(\eta, n) = \eta n/(1+n)$; Geometry of Acquisition analyzes linear/rational claim estimability $c^\top x$ under SPD covariance. | Preserve mathematical difference explicitly; never force non-linear inverse manifolds into linear RREF. |
| **4. `dollhouse-atlas-relational-custody.js` (`atlas-v1`) × Lossless Math-Scalar Codec (`v1`) & Packet Custody (`ATLAS-04`)** | **PROSPECTIVE COMPATIBILITY (HIGH SYNERGY)** | Canonical `atlas-v1` rejects `NaN` fail-closed; Wild Field Atlas provides lossless typed JSON wrappers for `UNBOUNDED_POSITIVE_INFINITY`, `INDETERMINATE_NAN`, `MISSING_UNDECLARED`, `NOT_APPLICABLE`. Oct 25 `TD613_Atlas.html` adds *"recompute all outputs on import; imported results are never trusted."* | Combining `atlas-v1` typed serialization + math-scalar wrappers + untrusted-import recomputation cleanly closes `ATLAS-04`! |
| **5. Estimation–Examination Complementarity, Overdetermined Minimax (`O1–O3`), 5-Objective Admissibility, Sequential Duality (`T1`)** | **ENTIRELY NEW CAPABILITIES** | Not present anywhere in canonical `atlas-mathematical-engine.js` (`A-01..A-09`) or `atlas-984`. | Must preserve `ATLAS-02` (before/after eclipse transition), `ATLAS-03` (scale-safe covariance), `OBJ-01`, `OBJ-02`, and `empirical_replication_credit = 0` before any canonical adoption. |
| **6. Multi-Geometry Typed Intellectual Cartography & Executable Counterexample Cabinet** | **ENTIRELY NEW REPRESENTATIONAL CAPABILITIES** | Canonical Atlas has no multi-geometry cartography UI or replayable counterexample cabinet. | Enforce `ATLAS-01` (exact original-edition execution vs. pedagogical reconstruction) and `ATLAS-05` (authored graph layouts ≠ mathematically derived investigative topology; typed cartography ≠ automatic invariant discovery). |
| **7. `A-03` (`GHZ`), `A-05` (`LIOUVILLE`), `A-08` (`MEASUREMENT`), `A-09` (`HARMONIC`), & `atlas-984` (`Schubert`/`Delannoy`/`Matroid`)** | **CANONICAL-ONLY CAPABILITIES (NO WILD FIELD OVERLAP)** | Live exclusively in canonical Atlas / `atlas-984` / Oct 25 `TD613_Atlas.html`. | Must remain 100% intact and uncrowded by linear-acquisition math in any future canonical integration. |

---

`CANONICAL STORAGE ≠ CANONICAL MATHEMATICAL PROMOTION`  
`OPERAHOUSE ≠ OPERA ≠ PERFORMER`  
`𝌋‌⟐`
