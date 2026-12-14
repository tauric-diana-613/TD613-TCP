# Architectural Decision Records — TD613 Wild Field Reconstruction Laboratory (V2)

**Commission:** `TD613.WILD.FIELD.RECONSTRUCTION.LABORATORY/V2`  
**Branch:** `research/wild-field-reconstruction-laboratory-v2-20261213`  
**Base Commit:** `80adcb47501396d13c90316198c1e9d36cf73192`

---

## ADR-001: Refinement of the Commission's Provisional World Model $W = (X, Y, A, M, C, S, U, T)$

- **Status:** Accepted (explicitly exercising Sections IV & XXV authorization to challenge provisional mathematical scaffolding).
- **Challenge to Provisional Proposal:**
  1. Single-shot $Y = F_M(X, C, S, U)$ collapses multi-step transformations, branching philological transmission DAGs, and non-commuting sequential schedules ($\pi \in S_3$, where intermediate observations identify schedule before state) into one terminal string $Y$.
  2. Monolithic $X$ conflates semantic content with lexical/orthographic realization, obscuring Section IV's primary research asymmetries.
  3. Bare $Z = \mathcal{O}_\alpha(W)$ risks silently zero-filling missing or withheld observations.
  4. Monolithic posterior $q_\theta(W \mid Z, B)$ hides target-indexed identifiability: a specific functional $\psi_k(W)$ can be exact-identifiable across $[W]_Z$ even while $|[W]_Z| \gg 1$.
- **Adopted Formulation:**
  - Extended Epistemic World: $W = (X_{\text{content}}, X_{\text{form}}, Y, \mathcal{G}_{\text{dag}}, A, M, C, S, U, \mathcal{T}_{\text{partial}}, \Pi_{\text{prov}}, R_{\text{rel}})$.
  - Typed observation-state cells (`OBSERVED | MISSING | WITHHELD | REDACTED | CORRUPTED | ALIASED | UNDECLARED`) throwing if non-observed cells carry fabricated values.
  - Per-target fibers $\operatorname{Fib}_k(Z, B) = \{\psi_k(W') : W' \in [W]_{Z, B}\}$ audited with FADT intersection/union/gap bounds (`computeFadtFiberBounds`), returning `EXACT_RECOVERY`, `SET_VALUED_RECOVERY`, `PROBABILISTIC_INFERENCE`, or `NON_IDENTIFIABLE`.

## ADR-002: Pure Zero-Dependency Dual-Runtime ESM + Strict Non-Mutation of Canonical Surfaces

- **Status:** Accepted.
- **Decision:** Implement the entire Reconstruction Laboratory (`app/engine/reconstruction-lab/`, `app/wild-field/reconstruction-lab/`, `scripts/run-reconstruction-lab-*.mjs`) in pure, zero-dependency ESM JavaScript using WebCrypto (`crypto.subtle` + `crypto.getRandomValues`), running identically in Node 22 and browsers.
- **Rationale:**
  - Preserves Vercel's exact 11-function budget (`api/` untouched), 4-workflow CI estate (`.github/workflows/` count unchanged), and zero mutation to canonical Hush, Safe Harbor, Aperture, Loom, Flight, Information Dome, or Western Horizon runtimes.
  - Avoids installing non-locked npm packages or modifying `package-lock.json`.
  - Allows the local operator interface (`app/wild-field/reconstruction-lab/index.html`) to execute the exact same engine code tested in Node with zero backend fabrication.

## ADR-003: Read-Only Hush Wrapper Fixing Archaeological Key & Unit Drifts Without Mutating Hush

- **Status:** Accepted.
- **Archaeological Findings:**
  1. `hush-mask-studio.js`, `hush-custom-mask.js`, and `hush-residual-vector.js` query `lexicalDensity`/`lexicalEntropy`, which are `undefined` on `extractCadenceProfile` (actual keys: `lexicalDispersion`, `lexicalEntropyScore`).
  2. `stylometry.js` normalizes punctuation per word while `layout-cadence/v1` mixes per-char sub-densities with per-word total density.
  3. `hush-expressive-generator.js` and `hush-stylometric-feature-vector.js` contain fixture-hardcoded token checks (`rose bush`, `WJCT`, `FILE-72`).
- **Decision:** `hush-perturbation-bench.js` imports ONLY pure stateless Hush functions (`extractCadenceProfile`, `compareTexts`, `buildCadenceTransferV2`, `writeMaskCandidate`, `recomposeSyntaxCandidate`, `buildSourceResidue`, `buildIngestionFrictionAudit`, `scoreSyntheticSmoothness`, `scoreMemoryReturn`, `scoreClosureAsymmetry`) read-only, normalizes all 24 coordinates consistently in $[0,1]$, excludes fixture-coupled engines, and verifies bit-identical canonical Hush checksums before and after calibration (Gate A).

## ADR-004: 256-Bit CSPRNG Salted Commitments & Process-Private WeakMap Custodian Vault

- **Status:** Accepted.
- **Rationale:** Section XIV explicitly warns that plain unsalted hashes of low-entropy ground truth (e.g., binary authorship or closed 4-candidate IDs) are trivially brute-forceable. `createSaltedCommitment` enforces $\ge 128$-bit (default 256-bit) CSPRNG salts and domain separation, while `createExperimentalCustodySession` stores unrevealed worlds and salts inside a module-private `WeakMap` unreachable from `reconstructionOperator` or `inspectState()`.

## ADR-005: Canonical JSON Typing of Non-Finite Spectral / Log-Likelihood Sentinels

- **Status:** Accepted (emerged during live verification of rank-deficient Aperture matrices & falsified ACH hypotheses).
- **Decision:** Keep strict `CANONICAL_JSON_NON_FINITE_NUMBER` fail-closed rejection in `canonicalizeLabJson`, and explicitly encode mathematical $\pm\infty$ (infinite condition number on rank-deficient operators; $-\infty$ log-likelihood on falsified hypotheses) as typed strings `'INFINITY'` / `'-INFINITY'` rather than letting standard `JSON.stringify` silently coerce them to `null`.

## ADR-006: Pure Stylometric Baseline Isolation & $R^2$-Gated Rupture Classification

- **Status:** Accepted (emerged from first live qualification run — Latifa Directive).
- **Findings from Live Run 1:**
  1. Mixing `compareTexts().similarity` (which includes lexical Jaccard + character trigrams) into `baseline-naive-stylometric` caused the stylometric baseline to piggyback on topical vocabulary across 6 disjoint domains (`88.9%` accuracy). Purifying `baseline-naive-stylometric` to pure 24D style/cadence vector proximity (`44.4%` accuracy on Hush-perturbed blind passages) properly isolates stylometric fragility from content/anchor invariance (`100%`).
  2. Comparing `rssLinear <= rssStep * 1.15` without an $R^2$ variance-explained floor caused high-variance unmodeled oscillations (`[0, 3.1, -2.9, ...]`) to misclassify as `DISTRIBUTIONAL_SHIFT` despite $R^2_{\text{linear}} \approx 0.01$. Adding an explicit $R^2 \ge 0.50$ goodness-of-fit floor keeps unmodeled residuals cleanly in `UNEXPLAINED_RESIDUAL`.

## ADR-007: Non-Mutation of Live Safe Harbor Gen 3 Defects Discovered on `main`

- **Status:** Accepted (Authority Boundary Compliance — Section XXV).
- **Finding:** Archaeology uncovered 5 live defects in Safe Harbor Gen 3 on `main` (most critically `HASH_EXCLUDES` desync between `safe-harbor-native-finalizer.js` and `safe-harbor-authority-verifier.js`, plus lost `Math.min` patch in Stage 2, schema `additionalProperties` mismatch, `main.js` Track R `challenge_result` mismatch, and failing `safe-harbor-phase9-1-ui-export-surfaces.test.mjs`).
- **Decision:** Document all 5 defects transparently with exact line numbers and commit SHAs in `INHERITANCE_GRAPH.json` and `EVIDENCE_CAPSULE_V2.md`, WITHOUT mutating Safe Harbor production files on this Wild Field Reconstruction Laboratory research branch. Remediation belongs in a separately scoped, human-authorized Safe Harbor maintenance PR.
