<!--
CUSTODY_CLASS: PUBLICATION_HYGIENE_SANITIZED_DERIVATIVE
ORIGINAL_PATH: historical/vixen-origin/vixen_mathematical_inheritance_and_successor_direction.md
ORIGINAL_BYTES: 73030
ORIGINAL_SHA256: a19e20b9d06bec2e4140e704c93a539dbbf08a9dc231ba500bbfebfcd04492ff
TRANSFORMATION_RECORD: ../HISTORICAL_SANITIZATION_LEDGER.json
-->

> **Custody Notice (Publication-Hygiene Derivative):** Original file `vixen_mathematical_inheritance_and_successor_direction.md` (`73030` B, SHA-256 `a19e20b9d06bec2e4140e704c93a539dbbf08a9dc231ba500bbfebfcd04492ff`) is preserved unmodified in origin custody; this `*.sanitized.md` derivative normalizes only local workstation/profile/worktree filesystem paths recorded in [`HISTORICAL_SANITIZATION_LEDGER.json`](../HISTORICAL_SANITIZATION_LEDGER.json) while keeping all mathematical values, commit SHAs, SHA-256 digests, falsifications, and governance rulings byte-meaningful and unaltered.

---
# VIXEN CYBERNETICS — SEVENTH FITTING
## Investigative Return, Mathematical Inheritance & Successor Direction

**Receiving intelligence:** Kenough  
**Integration target:** PR `#1730` (`research/vixen-dual-estate-encyclopedia-20261108`)  
**Preserved Seventh Fitting predecessor:** `ac4e6d2ce280bb4e15116901ea019ce4edabb429` (`HEAD~1`, untouched)  
**Bounded local corrective successor:** `b27c766df9747b8a47955329f0066ef0efa579ca` (`HEAD` in `<LOCAL_WORKTREE>/vixen-pr1730-frontispiece`, clean working tree, 12 commits ahead / 0 behind remote PR head `45a696edb934486253783133f659d3fe4afded93`)  
**Standalone Downloads reference inspected read-only:** `Aperture_v3_2-alpha.html` (`1,338,264` bytes, SHA-256 `fe75d6d64d5181e8c157c2f93cfa7a89cedf1421ac317a8986abb3ca96a4d518`, untouched)  
**Preserved prior investigative returns:** [seventh_fitting_pre_integration_interrogation.md](seventh_fitting_pre_integration_interrogation.md) and [vixen_supplementary_inquiry_architecture_and_couture.md](vixen_supplementary_inquiry_architecture_and_couture.md)  
**Disposition:** Read-only source investigation, independent portable artifact delivery, empirical mathematical verification, and architectural characterization only. Human aesthetic adjudication, integration, push, merge, `PREPARE`, `#1744`/`#405` deployment, AI provider integration, and successor implementation remain strictly reserved.

> [!IMPORTANT]
> **Epistemic & Jurisdictional Discipline (`OPERAHOUSE ≠ OPERA ≠ PERFORMER`):** Every section below strictly separates **Demonstrated Capabilities**, **Recovered Repository Inheritances**, **Empirical Defects & Negative Results**, **Exploratory Prototypes / Visual Witnesses**, and **Prospective Successor Commissions**. Transferring or adapting an existing TD613 mathematical operator grants **zero** empirical replication credit, **zero** scientific promotion authority, **zero** merge authority, and **zero** release authority. Western Horizon's empirical research boundary, protected Flight, and Ash Keep's operational custody architecture remain completely untouched.

---

## Executive Synthesis: How Much of Vixen's Mathematical Future Already Exists in TD613?

A forensic source recovery and live execution audit across the wider TD613 estate reveals a decisive architectural finding: **roughly 70–80% of the formal relational, higher-order, sequential, gluing, and epistemic-targeting machinery sought for Vixen's prospective constellation Salon already exists as verified, exact-arithmetic ES modules inside this repository** — distributed across Ash Keep (`ash-keep-moire.js`, `ash-keep-higher-order-interference.js`, `ash-keep-ordered-route-sequence.js`), Aperture v3.1/v3.2 (`aperture-v31-*.js`, `aperture-v32-typed-epistemic-deficit.js`, and standalone `Aperture_v3_2-alpha.html`), and Dome-World (`information-dome-field.js`, `dome-art-lattice.js`, `moire-mediated-interventional-identifiability.js`, `discrete-transport-tomography-closed-loop.js`, `holonomy-action-on-observability-partitions.js`, `phason_gate_exact.py`).

Equally important, live experimentation surfaced **three concrete Seventh Fitting engineering gaps on `b27c766df`** (a 50% overlapping cross-tab lost-update TOCTOU race, a non-baseline DOM hold discrepancy, and a forged-digest/tampered-Score materialization bypass), **two subtle defects inside inherited TD613 instruments** (`nullity ≥ 2` candidate probe over-rejection in `aperture-v32-typed-epistemic-deficit.js` and a `42/37` scan-family count drift in standalone `Aperture_v3_2-alpha.html`'s `TD613_APERTURE_PATCH_BAY.selfTest()`), and **high-value 2026 external moiré science** offering concrete domain-decomposition, low-rank scaling (`k > 6`), and nondiffractive optical supertopology design intelligence without importing unsupported physical ontology.

---

## 1. Outstanding Seventh-Fitting Engineering Qualification Questions & Evidentiary Disposition

To close the four engineering qualification questions remaining against `b27c766df`, we executed live Playwright Chromium harness `scratch/interrogation/section1_deep_audit.mjs` (receipt preserved in `scratch/interrogation/section1_deep_audit_results.json` and bundled inside the Couture Studio Kit) and audited `.github/workflows/td613-ci.yml`, `package.json`, `scripts/run-vixen-source-tests.mjs`, and `scripts/run-vixen-browser-tests.mjs` verbatim.

### 1.1 Genuine Overlapping Cross-Tab Concurrent Writes (I.1)

| Test Condition | Trials Run | Empirical Outcome on `b27c766df` | Evidentiary Disposition |
| :--- | :---: | :--- | :--- |
| Simultaneous `Promise.all` clicks on `#rgMaterializeBtn` across two live Chromium tabs rehearsing distinct candidates against the same predecessor (`edition-0000-baseline`) | 4 | **50% (2/4 trials — Trials 1 & 4) genuine lost-update TOCTOU race:** BOTH Tab A and Tab B returned `AUTHORIZED & MATERIALIZED` (`edition-0001-d4cc23e4` & `edition-0001-24ea426c` in Trial 1; `edition-0001-edd4d4a7` & `edition-0001-97b51fbe` in Trial 4), yet `localStorage` retained only `2` editions (`baseline` + Tab A), silently erasing Tab B's materialized edition. Trials 2 & 3 caught the race with `HELD_STALE_PREDECESSOR`. | **CONFIRMED DEFECT (Bounded Browser-Local Concurrency Gap).** Because `materializeAuthorizedEdition` performs `readEditionStore()` → `await crypto.subtle.digest(...)` → `writeEditionStore()`, the async SHA-256 await opens a real cross-tab race window. `localStorage` offers no cross-tab atomic CAS; eliminating this race requires wrapping the check-hash-commit critical section in Web Locks (`navigator.locks.request('vixen.opera_editions.cas', ...)`) with a second predecessor re-read inside the lock. |

### 1.2 Successive Non-Baseline Editions, Selective Refusal & Multi-Step Rollback (I.2)

We executed a full multi-generation chain: `seq 0 (baseline)` → `seq 1 (edition-0001-1bff9d82)` → `seq 2 (edition-0002-fa2c9087)` → `seq 3 (edition-0003-1688c77d, selective Hold on 01_works_catalog & podium_composer, selective Accept on 00_entrance.research_question)` → `Rollback seq 3 → seq 1` → `Rollback seq 1 → seq 0`.

- **Verified Sound in Storage & Ledger:**
  - `seq 3`'s stored record cleanly preserved `seq 2`'s held `01_works_catalog`, `podium_composer`, `00_entrance.headline`, and `featured_work_ids` while accepting `seq 3`'s `00_entrance.research_question`.
  - Multi-step rollback (`seq 3 → seq 1 → seq 0`) completed cleanly (`ROLLED_BACK`), preserving all `4` historical editions and all `5` immutable audit log entries (`MATERIALIZE, MATERIALIZE, MATERIALIZE, ROLLBACK, ROLLBACK`).
- **Two Real Non-Baseline Hold Nuances Discovered Empirically:**
  1. **Stored `salon_optics` Clearing:** Holding `podium_composer` on `seq 3` (built atop `seq 2`) set `03_salon_leads.salon_optics` to `null` rather than carrying forward `seq 2`'s accepted `salon_optics` (`seq3_salon_optics_reverted_to_seq2_not_seq3: false`).
  2. **DOM Projection Precedence Defect:** In `applyEditionToOperaDom`, `surfaceAccepted(id)` checks only `accepted_map[id] !== false` on the **latest** edition (`seq 3`). Consequently, holding `podium_composer` on `seq 3` clears the live Opera DOM's Foundry/`scoreSha`/optics back to baseline defaults rather than rendering `seq 2`'s preserved surface, creating a visible divergence between stored `seq 3` state (which preserved `seq 2`) and painted DOM state.

### 1.3 Independent Score Content Recomputation vs. Digest-Shape Check (I.3)

| Hostile Input Passed to `materializeAuthorizedEdition` | Observed Status on `b27c766df` | Evidentiary Disposition |
| :--- | :--- | :--- |
| Forged 64-hex string (`'a'.repeat(64)`) with `score: null` | **`MATERIALIZED`** (`forged_64hex_bypassed_requireScoreDigest: true`) | **CONFIRMED BOUNDARY GAP.** `materializeAuthorizedEdition` validates only `/^[0-9a-f]{64}$/.test(proposed_surfaces.podium_composer.score_sha256)`. |
| Tampered Score payload (`empirical_replication_credit: 999`) paired with an old valid digest | **`MATERIALIZED`** (`tampered_score_bypassed_boundary: true`) | **CONFIRMED BOUNDARY GAP.** Unlike `podium-compose-gate.mjs` (which hashes the full canonical Score payload), the browser-local materializer does **not** carry or independently recompute/verify the full Podium Score JSON against `score_sha256`. |

### 1.4 Exact Remote CI Qualification Requirements Remaining After Push (I.4)

Passing local targeted tests on `b27c766df` does **not** satisfy remote PR `#1730` qualification. From `.github/workflows/td613-ci.yml` (`vixen_qualification` job), remote exact-head acceptance requires all of the following to finish **GREEN** on the pushed commit:

1. **Source & Governance Qualification:** `npm run test:vixen:source` (all non-browser `tests/vixen-*.test.mjs` and `tests/encyclopedia-*.test.mjs`, `scripts/run-pedagogue-design-gate.mjs`, and `scripts/verify-vixen-podium-dollhouse.mjs`), plus `tests/vixen-preview-qualification.test.mjs` and `tests/workflow-estate.test.mjs`.
2. **Historical Pinned-Archive Qualification:** Checkout of historical commit `70b5a0f9e94626cba6068f41c6117e7978800bbd` executing `scripts/vixen-em-pinned-archive-qualifier.mjs` and `scripts/verify-vixen-historical-negative-controls.mjs`.
3. **Full Linux Playwright (`1.53.2`) Browser Suite:** `npm run test:vixen:browser` served from `python3 -m http.server 6130 --directory app` (executing all `vixen-*-browser.test.mjs`, `scripts/vixen-browser-visual-witness.mjs`, and `scripts/vixen-foundry-webgl-canary.mjs`).
4. **Dedicated Mobile & Integrated Archive Witnesses:** `scripts/vixen-mobile-frontispiece-witness.mjs` (iPhone first frame), `scripts/vixen-g8-integrated-browser-witness.mjs`, and `scripts/vixen-g5-extracted-archive-browser.mjs`.
5. **Packaging & Release-Law Receipts:** `scripts/package-vixen-preview.py`, `scripts/package-vixen-review-stack.py`, `QA04` explicit `HELD` receipt, and exact-head named-step witness artifact — followed (only upon human authorization) by governed merge and single-gesture `/td613-vercel-release PRODUCTION <commit>` via issue `#405`.

---

## 2. Complete Independently Recoverable Estuary Almanac & Comparative Couture Artifacts

Both instruments have been delivered as **self-contained, offline-runnable portable directories AND deterministic ZIP archives** under `<LOCAL_ARTIFACT_STORE>/portable_deliverables/`, each verified in live headless Chromium directly from its portable directory with zero network requests, zero 404s, zero page errors, zero path-hygiene leaks (`hygiene_leaks: []`), and a complete SHA-256 `PROVENANCE_MANIFEST.json`.

| Portable Deliverable | Unpacked Directory & Archive Path | Tracked Files (+ Manifest) | Archive Bytes & SHA-256 | Live Chromium Verification Summary |
| :--- | :--- | :---: | :--- | :--- |
| **Kit 1: Estuary Almanac Independent Realization** | `...\portable_deliverables\Estuary_Almanac_Independent_Realization_Kit\` & `.zip` | `8` (+ `PROVENANCE_MANIFEST.json`) | `21,573` B · `8b8a86ff79bb0443d2de629d7048e57fe821466bf5ef4adca4c397b9e9e90a5a` | **`pass: true`** · `0` 404s · `0` external requests · `0` page errors · `panel_has_vixen_copy: false` · `initial_joined_chips: 20` · weight slider mutates SVG live · `draft_note_populated: true` · `NEUTRAL` clears highlights cleanly · unrelated 1853 Woollen Mill log abstains (`ABSTAIN_INSUFFICIENT_OVERLAP`, `0` joined chips). |
| **Kit 2: Vixen Comparative Couture Studio** | `...\portable_deliverables\Vixen_Comparative_Couture_Studio_Kit\` & `.zip` | `40` (+ `PROVENANCE_MANIFEST.json`) | `9,946,986` B · `a584480fa80dee78361fdc7ffcf2471f1766ab16af94fa029b284dd2df3bffe8` | **`pass: true`** · `0` 404s · `0` external requests · `0` page errors · **4/4 OFL webfonts loaded** (`Bodoni Moda`, `Cormorant Garamond`, `Instrument Sans`, `Azeret Mono`) · all **7 modes** verified (6 preserved + 1 demarcated exploratory Moiré–Cupola Lace) · live **Lag/Phase (`4–72`)**, **Shared-Layer Demand (`0–100%` running Aperture v3.1 `LOW_COOPERATIVE ↔ HIGH_COMPETING_DEMANDS`)**, **Ornament Register**, **Reduced Motion**, **4 Consequential States**, and **3-Rank Carousel** verified reactive. |

### Launch & Strict Provenance Separation

- **Offline Launch:** Run `python -m http.server 8120` inside `Estuary_Almanac_Independent_Realization_Kit\` (or port `8121` inside `Vixen_Comparative_Couture_Studio_Kit\`) and open `http://127.0.0.1:8120/` (or `:8121`).
- **Four-Way Provenance Separation (Enforced Per-File in Both `PROVENANCE_MANIFEST.json` Files):**
  1. `INHERITED_TD613_ENGINE` / `INHERITED_SELF_HOSTED_OFL_WEBFONT` / `INHERITED_OPERATOR_AMARI_WITH_BOUNDED_ULP_REPAIR` / `INHERITED_ANTIGRAVITY_PHOENIX` / `INHERITED_DOME_WORLD_SAMPLER` / `INHERITED_APERTURE_V31_OPERATOR` — exact source bytes copied from `b27c766df` (e.g., `vixen-beat-radiometry-rgi15.mjs`, `vixen-phoenix-opera.mjs`, `dome-art-lattice.js`, `aperture-v31-shared-layer.js`, all 10 `.woff2` OFL webfonts).
  2. `RECONSTRUCTED_LIVE_CAPABILITY` — `vixen-opaline-couture-rgi14.mjs` (live-bundled here while currently self-parked in Vixen's live Salon DOM).
  3. `PRESERVED_SEVENTH_FITTING_COMPARATIVE_WITNESS` & `EXECUTION_EVIDENCE_RECEIPT` — all 8 original `@2x` PNG witnesses (`01` through `06` + `05b`/`05c`) plus scrubbed forensic JSON receipts (`baseline_ac4e6d2ce_audit.json`, `browser_witness_interrogation_results.json`, `section1_deep_audit_results.json`, `mathematical_inheritance_experiments_results.json`).
  4. `INDEPENDENTLY_AUTHORED_INSTRUMENT` / `EXPLORATORY_VISUAL_WITNESS_DISTINCT_FROM_SEVENTH_FITTING` — `harbor-almanac-adapter.mjs`, 3 synthetic 1847–1853 maritime logbooks (`materials/LOG-*.md`), upgraded interactive `Vixen_Comparative_Couture_Studio_Kit/index.html`, and the clearly demarcated Realization 7 witness (`witnesses/07_exploratory_coupled_moire_cupola_lace.png`, SHA-256 `125bd0a5039288b318b5fe0adf5e946ec7a846089611b519c465168a4b05021e`).

---

## 3. Mathematical Capabilities Already Inherited & Operational Within Vixen

Before reaching outward into Ash Keep, Aperture, or Dome-World, Vixen (`b27c766df`) already operates nine distinct mathematical and optical modules inside `app/encyclopedia/vixen-estate/`:

| Vixen Module | Inherited Mathematical Mechanism | Live Operational Status in `b27c766df` | Hard Boundary / Ceiling |
| :--- | :--- | :--- | :--- |
| `observatory-foundry-kernel.mjs` | Exact 2×2 Hestenes–Jacobi SVD (condition number `κ`, effective rank, singular values) + `P₁₁₁` nullspace projection + RGI15/Dome-Art coupling | **Operational** in Observatory & Foundry | Operates on 2×2 probe matrices; lacks generalized `n×d` multi-probe Aperture covariance & nullity targeting. |
| `vixen-bias-grain.mjs` | Lexical positional alignment (`τ_lex` window over normalized document fractions in `[0,1]`), strict-survivor separation, directional order sensitivity (`I ▷ II` vs. `II ▷ I`) | **Operational** in Salon (Opus 11-artifact foundation) | Strictly `1 × 1` string pairs; lexical/positional stratum only; cannot detect formal negation or disjoint-vocabulary structural analogy. |
| `inquiry-lens-kernel.mjs` | Transferable domain-agnostic counterfactual stress-test kernel (`opera.inquiry-lens-kernel/v1`), null-collapse threshold, directional asymmetry, fail-closed manifest validator | **Operational** in Salon & independently verified in Estuary Almanac | Operates over a single host comparison snapshot (`threads[]`); does not evaluate `m×n` subsets or non-lexical strata natively. |
| `vixen-beat-radiometry-rgi15.mjs` | Two-wave beat radiometry (`λ_beat`, constructive maxima positions, emission ratio) with bounded ULP repair | **Operational** (Operator + Amari inheritance) | Currently drives Foundry/Salon accents; disconnected from multi-object shared-layer stress. |
| `vixen-opaline-couture-rgi14.mjs` | 39-rib curved opaline corset hoop geometry & refraction envelope | **Self-parked in live Salon** (`vix-cyb.html` suppresses live hoops); resurrected cleanly in Comparative Couture Studio | Awaiting human aesthetic adjudication to re-enable live or keep parked. |
| `vixen-phoenix-opera.mjs` | `computePhasonicInterference()`, dual-wave `renderPhasonicStaveSVG()`, paratactic gap & logarithmic citational tracking | **Operational** (Antigravity Phoenix inheritance) | Driven by single pair scalar ratio; not yet coupled to constellation tension or multi-stratum gluing mismatch. |
| `vixen-folded-cuirass.mjs` & `vixen-salon-ambient-field.mjs` | Consumes Dome-Art `triangular` ($D_3$) & `quasiperiodic` (10-fold $\varphi$) heterostratigraphic samplers from `app/dome-world/holonomy-loom/dome-art-lattice.js` | **Operational** in ambient canvases | Uses static phase/clock parameters; does not yet expose `gradientMisfit` or gluing-seam geometry to investigative diagnostics. |
| `vixen-podium-composer.mjs` & `podium-compose-gate.mjs` | Deterministic canonical Podium Score compilation (`SHA-256`), 12-surface edition projection, rubric fit ranking | **Operational** | Hard-wired to `work_ids` of cardinality `2` drawn strictly from the 39-Work census; Score verification not mirrored in browser-local materializer (Section 1.3). |

---

## 4. Exact Existing Pairwise Moiré Capabilities Relevant to the Constellation Salon

**Primary source recovered verbatim:** `app/engine/ash-keep-moire.js` (supported by `app/engine/ash-keep-choir-calibration.js`, `app/engine/ash-keep-choir-calibration-binding.js`, and `docs/ASH_KEEP_CHOIR_TEST.md`).

Ash Keep's **Pairwise Moiré** engine is NOT a cosmetic wave overlay and NOT a scalar cosine similarity score. It is a **typed, exact, componentwise emergent-recoverability operator** over a base hypothesis/anchor $H$ and projection instruments/objects $P_i, P_j$:

$$M_{ij}^{R} = \operatorname{Recover}(H + P_i + P_j) - \operatorname{Recover}(H) - \operatorname{Recover}(H + P_i) - \operatorname{Recover}(H + P_j)$$

### Key Architectural Properties Verified in Source & Live Execution (`E1`)

1. **Componentwise Emergent Recoverability (No Lossy Scalar Collapse):** Rather than averaging into one number, `ash-keep-moire.js` tracks distinct recovered structural components separately: emergent `nodes`, `relationships`, `cross_room_bridges`, `hypotheses`, `intended_actions`, and signed integer `chronology_mp` / `style_mp` millipoints.
2. **Eight Explicit Observation States (Zero-Disguise Prohibition):** Distinguishes `OBSERVED`, `NULL`, `REJECTED`, `MISSING`, `CONTRADICTORY`, `UNSUPPORTED`, `DEFERRED`, and `OUT_OF_SCOPE`. A `CONTRADICTORY` or `MISSING` cell is **never** cast to numeric `0` — preventing an unresolved conflict from impersonating an additive null.
3. **Nine Mandatory Calibration & Matched-Control Conditions:** Transitions cleanly between `CALIBRATED_FOR_NAMED_FIXTURE` and `NOT_ENOUGH_TEST_DATA`, verifying replay digest stability (`MOIRE_REPLAY_VERIFIED`) and explicit matched-control isolation.
4. **Live Experimental Verification (`E1` in `mathematical_inheritance_experiments_results.json`):**
   - Executed unmodified `ash-keep-moire.js` over synthetic Vixen-adjacent constellation `{proj_wiener, proj_algedonic, proj_plane_swa}`:
     - Replay status: **`MOIRE_REPLAY_VERIFIED`**, `3` emergent pairs isolated cleanly.
     - `pair_proj_plane_swa__proj_wiener` surfaced emergent nodes `["act_crossed_probe_test", "hyp_constitutive_closure"]`, cross-room bridge `rel_cross_room_closure`, and `+220` chronology millipoints that appeared in **neither** individual projection alone.
     - On a hostile contradictory control (`opposed preemption polarity` between `proj_algedonic` and `proj_wiener`), `ash-keep-moire.js` refused to fabricate numeric residue and emitted **`calibration_state: "NOT_ENOUGH_TEST_DATA"`, `pair_state: "UNRESOLVED"`** with explicit missingness reasons.

---

## 5. Relationship Between the Proposed Pairwise Tensor and Existing Moiré Reconstruction Architecture

In the earlier Supplementary Inquiry, we proposed generalizing Opus's `1 × 1` Salon to an `m × n` **Bipartite Pairwise Tensor** $M(A_i, B_j)$ augmented by **Leave-One-Out (LOO) Ablation**. Comparing that proposal head-to-head against TD613's recovered Moiré and higher-order engines reveals a clean, non-redundant mathematical hierarchy:

| Capability Layer | Exact Mathematical Object | What It Captures | Blind Spot / Failure Mode | Existing TD613 Home |
| :--- | :--- | :--- | :--- | :--- |
| **L0 · Opus `1 × 1` Leaf** | Ordered pair `(a, b)` & converse `(b, a)` | Exact textual/positional seam, strict survivors, `τ_lex` fragility | Cardinality locked to `1 × 1`; lexical stratum only | `vixen-bias-grain.mjs`, `inquiry-lens-kernel.mjs` |
| **L1 · `m × n` Pairwise Tensor** | Matrix $M(A_i, B_j)$ + fiber summaries ($\bigcap, \bigcup, \Delta_{\text{order}}$) | Preserves fiber attribution across Side I (`m`) × Side II (`n`) without concatenation corruption | Captures *additive pairwise bridges* only; misses emergent cross-projection synthesis & shared-member tension | Proposed in Supplementary Inquiry (new thin orchestrator over L0) |
| **L2 · LOO Ablation** | $\Delta_{\text{LOO}}(x) = f(D) - f(D \setminus \{x\})$ | Fast sensitivity screen (`O(k)` evaluations) identifying indispensable members | **Empirically proven in `E1` to conflate pairwise + 3-way synergy** (`LOO = +5` when pure 3-way residue is `+3`!) and misread clones | Proposed in Supplementary Inquiry (reclassified as *screening diagnostic only*) |
| **L3 · Ash Keep Pairwise Moiré** | $M_{ij}^R = R(H+P_i+P_j) - R(H) - R(H+P_i) - R(H+P_j)$ | True **2nd-order emergent recoverability** (new bridges, hypotheses, actions) with 8 explicit observation states | Bounded to pairwise (`k = 2`) emergence over named anchor $H$ | `app/engine/ash-keep-moire.js` (**Operational, adaptable**) |
| **L4 · Stretch 6 Higher-Order IE** | $\sum_{S \subseteq D} (-1)^{|D|-|S|} f(S)$ ($3 \le k \le 6$) | Exact signed **pure $k$-th order synergy (`+`), redundancy (`-`), or additive null (`0`)** across full `2^k` subset lattice | Hard combinatorial cap `k ≤ 6` (`64` subsets); requires complete lattice observations | `app/engine/ash-keep-higher-order-interference.js` (**Operational, adaptable**) |
| **L5 · Aperture v3.1 Moiré Diagnostics + Chamber B** | `estimateSharedLayerBurden`, `classifyRegistryDynamics`, `computePhasonSusceptibility`, `do(mediator=0)` | Competing tension across a **shared constituent** (`A–B` vs. `B–C`), helical/alternating registry jumps, and **passive-vs-interventional separation** | **Static supplied-observation diagnostics** — NOT an iterative coupled dynamical relaxation solver | `aperture-v31-*.js`, `moire-mediated-interventional-identifiability.js` (**Operational**) |
| **L6 · Ordered Procession** | Stepwise path $P_1 \to P_2 \to \dots \to P_t$ (`t ≤ 16`) vs. `REORDERED` & `TRUNCATED` controls | Path-dependent intellectual sequences (e.g., Wiener 1948 → Beer 1972 → Vixen C1 → Em `S ≠ W ≠ A`) where order is constitutive | Distinct from unordered constellations; cannot be collapsed into symmetric subsets | `app/engine/ash-keep-ordered-route-sequence.js` (**Operational, adaptable**) |

> [!TIP]
> **Critical Architectural Synthesis:** The `m × n` Pairwise Tensor and Ash Keep's Moiré/Higher-Order architecture are **complementary layers, not rivals**. Opus's `1 × 1` leaf (`L0`) populates the `m × n` tensor (`L1`) for cross-seam lexical/structural comparison (`Side I ▷ Side II`); **Ash Keep Pairwise Moiré (`L3`)** and **Stretch 6 Higher-Order IE (`L4`)** replace naive LOO whenever the researcher asks whether a constellation generates *genuine higher-order synthesis* or *redundant overlap*; **Aperture v3.1 Shared-Layer & Chamber B (`L5`)** test whether a shared anchor is under competing demand or acting as a causal mediator; and **Ash Keep Ordered Route Sequence (`L6`)** governs deliberate historical/argumentative processions.

---

## 6. Implemented Higher-Order Interference & Ordered-Procession Capabilities Transferable Through a Qualified Domain Adapter

### 6.1 Stretch 6 PR `#366` Higher-Order Interference (`app/engine/ash-keep-higher-order-interference.js`)

Verified verbatim from source and `docs/ASH_KEEP_STRETCH6_CLOSURE_RECEIPT.md`, Stretch 6 already solves the exact combinatorial and sign-preservation problem of higher-order constellations for $3 \le k \le 6$ (`max 64` subsets) using exact signed integer arithmetic (zero floating-point drift):

$$\Delta_D(f) = \sum_{S \subseteq D} (-1)^{|D| - |S|} f(S)$$

Every signed term is preserved in the output receipt alongside fail-closed hold gates (`NOT_ENOUGH_TEST_DATA`, `COMBINATORIAL_CAP_HOLD`, `STALE_CASE_HOLD`, `CALIBRATION_HOLD`, `CANCELLED_HOLD`, `TAMPER_HOLD`).

#### Live Empirical Verification (`E1` Synthetic Fixtures Executed Directly Against `ash-keep-higher-order-interference.js`)

| Fixture | Construction (`k = 3` except `F4b`) | Pure 3rd-Order IE Residue | LOO Ablation | Exact Diagnostic Separation Proven |
| :--- | :--- | :---: | :---: | :--- |
| **F1 · Irreducible 3-Way Closure** | `{algedonic, swa_plane, wiener}`: empty/singles `0`, each pair `1`, triple `6` | **`+3` (`POSITIVE`)** | `+5` each | **Proves LOO conflation:** LOO (`+5`) mixes pairwise (`+1` + `+1`) with pure 3-way closure (`+3`). Stretch 6 IE isolates the exact irreducible `+3` synergy. |
| **F2 · Cloned Redundant Source** | `{src_a, src_a_clone, src_b}`: pairs with `b` recover `4`, triple recovers `4` | **`-4` (`NEGATIVE`)** | `{0, 0, 4}` | **Exposes subadditive redundancy** with a negative signed integer (`-4`), cleanly distinguishable from synergy (`+3`) and additive independence (`0`). |
| **F3 · Additive Null Control** | Purely additive union across 3 independent sources | **`0` (`ZERO`)** | Non-zero additive shares | **Exact null conservation** (`0/1`) when no higher-order interaction exists. |
| **F4a · Missing Subset Lattice** | Full triple `{algedonic+swa_plane+wiener}` omitted | **Empty (Refused)** | — | Fails closed with `missing-required-subset:algedonic+swa_plane+wiener`; zero silent imputation. |
| **F4b · Combinatorial Cap (`k = 7`)** | 7 dimensions (`128` subsets > `64` cap) | **Refused** | — | Fails closed with `["dimension-cap-exceeded", "subset-cap-exceeded"]`. |

> [!NOTE]
> **Governance Isolation Witnessed Live:** In `E1`, running `ash-keep-higher-order-interference.js` without an Ash Keep `AuthorityContext` and `CalibrationBinding` computed the exact signed componentwise residue (`+3`, `-4`, `0`) while explicitly marking governance state `STALE_CASE_HOLD` (`authority-context-stale-or-unverified`). This proves Ash Keep's operational custody layer is cleanly separable: a **Vixen Domain Adapter** should extract/wrap the pure lattice inclusion–exclusion mathematics with Vixen's own calibration & provenance schema rather than importing Ash Keep's operational authority ledger.

### 6.2 Ordered Intellectual Processions (`app/engine/ash-keep-ordered-route-sequence.js` & `ash-keep-temporal-disclosure.js`)

Directly relevant to Section V's distinction between **unordered constellations** and **deliberately ordered processions**, `ash-keep-ordered-route-sequence.js` is already implemented and tested for bounded sequences up to `16` steps:
- Enforces **mandatory matched controls** (`REORDERED` permutation control and `TRUNCATED` prefix control) before crediting path-dependent emergence.
- Preserves stepwise canonical digest continuity and signed componentwise deltas at each step.
- **Vixen Transfer:** Ideal for genealogical intellectual journeys (e.g., *Wiener 1948 → Beer 1972 → Vixen C1 Algedonic → Vixen C2 Lock-Free DSP → Em's `S ≠ W ≠ A`*), separating genuine cumulative path-dependence from mere set membership.

---

## 7. Relevant Dome-World, Cupola & Aperture Mathematical Inheritances and Their Present Qualification Boundaries

### 7.1 Dome-World Heterostratigraphic Cupola & Geometric Computation (`E2`)

| Repository Module / Docket | Implemented Mathematics | Live Verification (`E2`) | Current Qualification Boundary |
| :--- | :--- | :--- | :--- |
| `app/dome-world/holonomy-loom/dome-art-lattice.js` | Dual 2D `triangular` ($D_3$) + `quasiperiodic` (10-fold $\varphi$) fields, `fold_density = \|T - Q\|`, `gradientMisfit` | Verified at `(40, 25)`: phase `0` → `fold_density: 0.538632`; phase `1.4` → `0.38157` (triangular invariant `0.399997`), `gradient_misfit: 0.351448`. | Explicit claim ceiling: `pattern-signal-not-identity-proof` / `heterostratigraphic-visual-diagnostic-not-material-proof`. |
| `app/engine/information-dome-field.js` & `app/dome-world/fixtures/pedagogue/gluing-soft-fold.json` | Local-section sheaf/cover model & **gluing-obstruction seam classification** across incompatible local projections | Applied structurally in `E2` to lexical-vs-formal contradiction (`13` lexical survivors vs. `-1` formal polarity) and disjoint-vocabulary analogy (`1` lexical survivor vs. isomorphic 4-role preemption graph). | Structural diagnostic for multi-stratum disagreement; NOT yet wired into Vixen Salon. |
| `packages/dome_world_exact/bridge/phason_gate_exact.py` | Exact algebraic $\mathbb{Q}(\sqrt{5})$ 6D → 3D icosahedral projector ($c_\parallel = 1/\sqrt{2(2+\tau)} \approx 0.371748$, $c_\perp = 1/\sqrt{2(2+\tau')} \approx 0.601501$) splitting parallel vs. phason-perpendicular space | Recovered verbatim; exact symbolic/rational Python kernel. | Exact icosahedral bridge primitive; requires JS/WASM port or offline bridge if ever used in-browser. |
| `app/dome-world/previews/a15-r0/discrete-transport-tomography-closed-loop.js` | Exact closed-loop discrete transport over $\mathrm{GL}(2, \mathbb{F}_{31})$ comparing full vs. blind probe bases | Verified live: `full_probe_rank: 4` vs. `blind_probe_rank: 3`, `blind_nullity: 1`. | Bounded finite-field witness proving blind probe families miss loop holonomy. |
| `app/dome-world/previews/a15-r0/holonomy-action-on-observability-partitions.js` | Claim-relative observability partitions rotated by closed-loop holonomy at matched granularity | Verified live: matched buckets `[2, 2]`, `partitions_incomparable: true`, claim sufficiency flips `pre: {F_X: true, F_Z: false}` → `post: {F_X: false, F_Z: true}`, `claim_ceiling_universal_law: false`. | Proves two readings of equal information granularity can still be non-equivalent for downstream claims. |
| `app/dome-world/previews/a15-r0/moire-mediated-interventional-identifiability.js` | Exact bounded witness inspired by `arXiv:2607.02822` separating passive pairwise observation from interventional mediator ablation `do(mediator=0)` | Verified live (`E1`): all `30` bounded `(g, σ ∈ [-7, 7])` checks green, `passive_observational_equivalence: true`, `mediator_ablation_separates_processes: true`, `hostile_sigma_9_breaks_invariance: true`. | Bounded structural model; proves `PASSIVE_PAIR_RESIDUE != PROCESS_IDENTIFIABILITY`. |
| `docs/research/manifest-succession/TD613_Project_Cupola_Operator_Correspondence_Docket_2026-10-30.md` | Governance docket auditing physical/geometric Cupola-to-repository analogies | Recovered verbatim. | **Hard ceiling:** `ORIGINAL_CUPOLA_TO_REPO_CORRESPONDENCE_UNEARNED`. Must NEVER be presented as proven repository topology. |

### 7.2 Aperture v3.1-alpha Moiré Diagnostics & Aperture v3.2-alpha Typed Epistemic Deficit (`E3`)

From `docs/aperture/v3.1-alpha/source/TD613_Aperture_v3_1-alpha_Admissibility_Tomography_Spec_v0_1.md` (Sections 5–6) and `app/engine/aperture-v31-*.js` + `aperture-v32-typed-epistemic-deficit.js`, live execution (`E3`) verified every core operator:

- **Reference-Layer Sweep (`aperture-v31-reference-layer.js`):** Cleanly separated `lexical_seam` (`RESPONSE_PLATEAU`, `0/24 = 0.000000`) from `optical_fold` (`RESPONSE_GAP_CANDIDATE`, `148/24 = 6.166667`).
- **Registry Dynamics (`aperture-v31-registry-dynamics.js`):** Classified `HELICAL` vs. `ALTERNATE` vs. `MIXED`, discrete jumps (`jump_count: 1`), `NEAR_COMMENSURATE` vs. `INCOMMENSURATE`, with explicit negative law `symmetry_registry_equated: false`.
- **Shared-Layer Burden (`aperture-v31-shared-layer.js`):** Exact rational sum $\sum |\text{adj}_i - \text{adj}_j| / \text{normalizer}$ cleanly separated `HIGH_COMPETING_DEMANDS` (`320/200 = 1.600000`) from `LOW_COOPERATIVE` (`20/200 = 0.100000`) — and now runs **live in-browser** inside Portable Couture Studio Kit Mode 7!
- **Phason Susceptibility (`aperture-v31-phason-susceptibility.js`):** Cleanly separated `PHASON_DOMINANT_CANDIDATE` (`30/4 = 7.500000`) from `PHASON_HYSTERETIC` (`reversal_difference: 9`).
- **Aperture v3.2 Typed Epistemic Deficit (`aperture-v32-typed-epistemic-deficit.js`):** Verified all 5 deficit classes & 4 dispositions (`PROPOSE`, `ASK_NOTHING` with `PEDAGOGUE_SHOULD_NOT_MANUFACTURE_A_QUESTION`, `ABSTAIN` on `NOISE_GEOMETRY_INCOMPLETE`, and `REJECT` with `INDEFINITE_NOISE_COVARIANCE` on `[[1,2],[2,1]]`), stabilizing a fragile `κ = 8002` operator down to `κ = 1.414` (`ACCEPT_STABILIZING_PROBE_WITHOUT_RANK_LIFT`).

### 7.3 Read-Only Audit & Live Execution of Standalone Downloads `Aperture_v3_2-alpha.html` vs. `app/aperture/tool.html` (`E4`)

- **Exact Byte-Level Diff (Untouched Downloads File):**
  - Downloads `Aperture_v3_2-alpha.html`: `1,338,264` bytes, `27,353` lines, SHA-256 `fe75d6d64d5181e8c157c2f93cfa7a89cedf1421ac317a8986abb3ca96a4d518`.
  - Installed `app/aperture/tool.html` (governed by `app/aperture/release.json`): `1,338,529` bytes, `27,354` lines, SHA-256 `deb7ca1ac66e2746db43d9abfff550ed036486eb877e769a5b529d9d581e37b3`.
  - **Total Diff (`Δ = +265` bytes):** ONLY (a) 1 inserted `<script src="/site-epoch-preflight.js?v=20260927-v1">` line (`+100` B) and (b) 5 lines (`18320`, `18693`, `18701`, `21143`, `21150`) redacting the operator surname to `"Human Operator / TD613 Heritage Custodian"` (`+165` B). **ZERO mathematical, shader, or contract divergence exists between the Downloads standalone file and `app/aperture/tool.html`.**
- **Capabilities Present ONLY Inside Standalone `Aperture_v3_2-alpha.html` / `app/aperture/tool.html` (Absent from Extracted `app/engine/aperture-v31-*.js`):**
  1. `computeMoireStratigraphy` & `drawMoireField` / `drawMoirePanel` / `drawNestedCoherenceBloom`: 4-layer rotating line field (`primary`, `secondary`, `alias`, `persistence`) + nested coherence blooms + occlusion masks driven by the 7-component recognition vector `(\eta_N, \delta_{\text{obs}}, \chi, \sigma, \gamma, \beta, \rho)` (witnessed live in `E4`: `beatWavelengthPx: 127.757`, `beatVelocityPxPerSecond: 3.311`, `coherenceWeight: 0.38`, `persistenceWeight: 0.0559`).
  2. `L_hetero` heterostratigraphic seam contract, `apertureV294PhasonSeamBoundaryModel`, and triangular billiard ray tracing (`v294FieldCanvas`).
  3. `TD613_APERTURE_PATCH_BAY` declaring explicit port classes (`PURE: 4`, `STATEFUL: 2`, `CONTRACT_ONLY: 1 [tomography]`, `DEMO_BOUND: 1 [phason]`).
- **Two Newly Discovered Defects in Inherited Aperture v3.2 Code (`E3` & `E4`):**
  1. **Multi-Rank (`nullity ≥ 2`) Candidate Probe Over-Rejection (`app/engine/aperture-v32-typed-epistemic-deficit.js`):** On a 3D rank-1 glare operator `[[1,1,1],[1,1,1]]` (`nullity = 2`), `evaluateCandidateProbeStability` checks full-dimension `augSvd.sigma_min` (which remains `0` after a single orthogonal probe lifts rank `1 → 2`) instead of the rank-restricted smallest nonzero singular value `singular_values[augRank - 1]`. As a result, it rejects **every** orthogonal single-step widening probe (`[1, -1, 0]`, `delta_rank: +1`) as `REJECT_CANDIDATE_DUE_TO_NOISE_AMPLIFICATION` (`cond: 500`) until a multi-probe bundle reaches full rank simultaneously!
  2. **Patch Bay Self-Test Count Drift (`Aperture_v3_2-alpha.html` / `app/aperture/tool.html`):** Live Chromium execution (`E4`, `0` page errors, `v32_deficit_self_test: pass 6/6`) revealed `TD613_APERTURE_PATCH_BAY.selfTest()` returns `status: "fail"` strictly because `families: "42/37"` — v3.2 expanded to `42` scan families while the embedded self-test still asserted v3.1's `37` (all other 10 checks passed, including `lanes: 25/25`, `examples: 51/51`, `witness: 5/5`, `sha256: 1/1`). And `classification_replay_stability` remains explicitly `HELD_NOT_YET_WITNESSED`.

---

## 8. Mathematical Constructions Requiring New Domain-Specific Investigation or Qualification

Even with 70–80% of the structural operators inherited, **five genuine mathematical constructions do NOT yet exist in TD613** and require deliberate domain-specific design and qualification before deployment inside Vixen:

1. **Multi-Genre Heterogeneous Observation Operators:** Vixen's proposed Typed Material Register spans heterogeneous genres (`WORK`, `MANIFESTATION`, `EXT SCHOLAR`, `EXPRESSION`, `PASSAGE`, `DOCUMENT`, `PROTOCOL`, `SYNTHESIS/MANIFESTO`, `RECEIPT`, `COUNTEREXAMPLE`). Running lexical `vixen-bias-grain.mjs` over a 12-token expression (`S ≠ W ≠ A`) paired with a 40-page manuscript is ill-posed without typed projection operators per stratum:
   - *Lexical-Positional Stratum* (preserved Opus `vixen-bias-grain.mjs` for full prose texts),
   - *Formal-Predicate / Polarity Stratum* (testing logical consistency vs. negation for expressions, axioms, and falsifiers),
   - *Structural-Role / Operator-Graph Stratum* (testing shared mechanism topology across disjoint vocabularies, e.g., cybernetic governor vs. floodgate preemption),
   - *Citation / Genealogical Stratum* (explicit scholarly debt & chronological precedence).
2. **Iterative Coupled Relaxation Solver Across Shared Constituents:** Aperture v3.1's `estimateSharedLayerBurden` diagnoses competing demands from *supplied* adjustment vectors. Computing how an encounter `A–B` dynamically shifts the optimal seam alignment of `B–C` through shared anchor `B` requires a small bounded relaxation operator (e.g., damped alternating minimization over seam tolerances `(τ_AB, τ_BC)` with explicit convergence & non-convergence ceilings).
3. **Scaling Constellations Beyond the `k ≤ 6` (`64`-Subset) Lattice Cap:** Stretch 6's exact `2^k` inclusion–exclusion rightly halts at `k = 7`. For constellations of `7–16` objects, Vixen needs a principled bounded-complexity strategy — directly informed by the 2026 Moustaj/Lado & Shin/Min literature (Section 16): **domain-decomposed local sub-constellations (`k ≤ 6` per locally coherent mosaic cluster) plus explicit inter-domain boundary mismatch terms** rather than brute-force exponential subsets.
4. **Vixen-Native Matched-Control & Calibration-Binding Fixtures:** Ash Keep's calibration contracts bind to Ash Choir rooms and evidence hashes. Transferring Pairwise Moiré, Stretch 6 IE, and Ordered Route Sequence into Vixen requires authoring Vixen-specific canonical null controls, cloned-text redundancy controls, contradictory-polarity controls, and reordered-procession controls so Vixen never borrows Ash Keep's operational fixtures.
5. **Rank-Restricted Singular Value Conditioning for Multi-Nullity Aperture Widening:** Extending `aperture-v32-typed-epistemic-deficit.js` (via a staged Aperture lane update or Vixen-side audit wrapper) so sequential single-probe rank lifts (`nullity 2 → 1 → 0`) evaluate `σ_min_nonzero = singular_values[augRank - 1]` alongside remaining nullity rather than falsely rejecting every first orthogonal probe.

---

## 9. Unsupported Correspondences, Negative Results & Legitimate Abstentions

Rigorous engineering and scientific honesty require preserving every boundary where a correspondence fails, a test breaks, or abstention is the only lawful output:

| Item | Empirical / Formal Finding | Mandatory Boundary / Abstention Rule |
| :--- | :--- | :--- |
| **Cupola → Repository Topology** | `TD613_Project_Cupola_Operator_Correspondence_Docket_2026-10-30.md` | **`ORIGINAL_CUPOLA_TO_REPO_CORRESPONDENCE_UNEARNED`.** Heterostratigraphic Cupola fields are visual/structural diagnostics, never geometric proofs of corpus truth. |
| **Passive Moiré Residue ≠ Process Causation** | Chamber B (`E1`, `arXiv:2607.02822` witness) | **`PASSIVE_PAIR_RESIDUE != PROCESS_IDENTIFIABILITY`.** Nonzero pairwise or 3-way textual/structural residue does not prove causal mediation without an explicit mediator-ablation check (`do(M=0)`). |
| **Symmetry ≠ Registry** | Aperture v3.1 `registry-dynamics.js` (`E3`) | **`symmetry_registry_equated: false`.** Visual or lexical symmetry never implies commensurate underlying registry or causal equivalence. |
| **Physical Quantum / Moiré Ontology** | 2026 external physics papers (Section 16) | **Non-transferable ontology:** Berry curvature, valley Chern numbers, Dirac cones, and skyrmion topological charges do **not** exist in literary/cybernetic corpora; only abstract computational patterns (domain walls, sliding periodic coordinates, local-domain factorization, optical lattice aesthetics) may transfer. |
| **Cross-Stratum Gluing Obstructions** | `E2` synthetic witnesses | **Lexical survival (`13/13`) + Formal negation (`-1`)** AND **Lexical collapse (`1`) + Structural isomorphism (`4/4` roles)** prove no single scalar score can honestly fuse incompatible strata — Vixen must surface the **gluing obstruction** instead of averaging it away. |
| **Contradictory & Missing Observations** | `E1` Ash Keep Moiré & Stretch 6 (`F4a`/`F4b`) | `CONTRADICTORY` → `UNRESOLVED` (`NOT_ENOUGH_TEST_DATA`); missing subset → empty residue (`missing-required-subset`); `k > 6` → `COMBINATORIAL_CAP_HOLD`. Never silently cast missingness or contradiction to `0`. |
| **Aperture v3.2 Noise & Replay Ceilings** | `E3` & `E4` live runs | Incomplete noise geometry → `ABSTAIN`; indefinite covariance (`[[1,2],[2,1]]`) → `REJECT`; `nullity ≥ 2` single-step probe currently over-rejected (Section 7.3); `classification_replay_stability` remains `HELD_NOT_YET_WITNESSED`; standalone Patch Bay `selfTest()` reports `families: 42/37` drift. |
| **Seventh Fitting (`b27c766df`) Concurrency & Verification Gaps** | Section 1 (`section1_deep_audit_results.json`) | 50% cross-tab lost-update TOCTOU race (Trials 1 & 4), non-baseline DOM hold reversion nuance, and forged-64hex / tampered-Score materialization bypass. |
| **Independent Harbor Transfer Negative Control** | Kit 1 (`Estuary_Almanac_Independent_Realization_Kit`) | Pairing 1847 Bristol Tide Log with 1853 Woollen Mill Loom Log yields `0` joined terms and honest **`ABSTAIN_INSUFFICIENT_OVERLAP`**. |

---

## 10. Novel Intellectual, Computational & Artistic Possibilities Arising Through the Encounter Among Inherited Architectures

What becomes newly possible **only when Vixen's Salon, Ash Keep's Pairwise Moiré & Stretch 6 IE, Ordered Route Sequence, Dome-World Gluing/Holonomy, Aperture v3.1/v3.2, and Computational Couture encounter one another** — capabilities unavailable to any one instrument in isolation?

1. **Multi-Stratum Gluing Diagnostics inside the Salon (*Vixen Bias Grain × Dome-World Gluing Obstruction*):** Running Opus's lexical-positional seam side by side with formal-polarity and structural-role strata exposes two intellectually electrifying states invisible to any single comparator: **False Convergence** (high lexical overlap masking formal contradiction) and **Hidden Structural Resonance** (near-zero lexical overlap masking an isomorphic cybernetic control loop). Surfacing the gluing seam directly turns contradiction and analogy into first-class visual objects.
2. **Interventional Mediator Testing on Intellectual Constellations (*Constellation Salon × Chamber B `do(M=0)` × Stretch 6 IE*):** When a researcher suspects that Norbert Wiener (*Cybernetics*, 1948) or `S ≠ W ≠ A` mediates a bridge between two Vixen Works, the Salon can execute both **Stretch 6 exact 3rd-order inclusion–exclusion** (separating pure 3-way synergy `+` from cloned redundancy `-` and additive null `0`) AND **mediator-ablation comparison** (`with M` vs. `do(M=0)`) — revealing whether an external scholar is a decorative citation, a redundant restatement, or an indispensable structural pivot.
3. **Epistemic Discipline for Maestro & Inquiry Lens (*Pedagogue × Aperture v3.2 `ASK_NOTHING` / `PROPOSE` / `ABSTAIN`*):** Connecting Aperture v3.2's typed deficit classifier directly to Podium Maestro gives Vixen an AI/instrument conductor that **knows when to stay silent (`ASK_NOTHING`)**, **refuses when telemetry is invalid (`ABSTAIN`/`REJECT`)**, and **proposes only orthogonal rank-lifting or variance-stabilizing next encounters (`PROPOSE`)** — eliminating generic chatbot filler.
4. **Constellation vs. Procession Duality (*Stretch 6 Unordered Lattice × Ordered Route Sequence*):** A single staged Register of 4–6 materials can be inspected in two genuinely non-equivalent modes: as an **unordered higher-order constellation** (testing subset synergy/redundancy) OR as a **deliberately ordered intellectual procession** (testing path-dependence against mandatory `REORDERED` and `TRUNCATED` controls).
5. **Reciprocal Mathematical–Ornamental Feedback (*Aperture v3.1 Shared-Layer Tension × Dome-Art `gradientMisfit` × RGI14/15 + Phoenix Couture*):** Instead of decorative CSS themes detached from computation, the Opera's surface lace becomes a **live diagnostic membrane** — dual fairy-pink/champagne moiré coronas pull apart proportionally to `estimateSharedLayerBurden()`, Dome-Art's lower cupola filigree tightens with `gradientMisfit`, constructive star glints appear strictly at RGI15 measured maxima, and every ornament fractures truthfully under `τ₀` Null Collapse or Consequential Hold (demonstrated live in Kit 2 Mode 7).

---

## 11. Implications for the Proposed Shared Research-State & Typed-Object Architecture

Recovering TD613's existing operators materially strengthens — and simplifies — **C1 (`VixenInvestigationState` + Persistent Podium Companion + Typed Material Register)** so it never hard-codes `1 × 1` or purely lexical assumptions:

### 11.1 Hybrid External Scholarship Library + Operator-Staged Temporary Materials

- **Immutable 39-Work / 60-Manifestation Census Protected:** Every external object carries `corpus_status: "EXTERNAL_SCHOLARSHIP" | "OPERATOR_STAGED_EPHEMERAL" | "DERIVED_RECEIPT"` — never incremented into the `39` canonical Vixen Works count.
- **Two Clean Non-Corpus Tiers:**
  1. **Curated External Scholarship Library (`app/encyclopedia/vixen-estate/external-library.json`):** Versioned, read-only scholarly reference records (e.g., Norbert Wiener *Cybernetics* 1948, Stafford Beer *Brain of the Firm* 1972, plus future curated entries such as a prospective *Cadenza* edition) carrying citation metadata, public excerpts/structural summaries, formal propositions, and SHA-256 content hashes.
  2. **Operator-Staged Temporary Materials (Session/IndexedDB-local):** Ad-hoc expressions (`S ≠ W ≠ A`, `1 + 1 = 3`), pasted passages, local `.md`/`.txt`/`.json` uploads, or unpublished drafts staged for a single inquiry session, clearly badged `SESSION-LOCAL · UNRATIFIED` and exportable only by explicit operator consent.

### 11.2 Extensible `VixenInvestigationState` Schema (Future-Proofed Beyond `1 × 1`)

```json
{
  "schema": "vixen.investigation_state/v1",
  "session_id": "inv-20261206-...",
  "corpus_census_pinned": { "canonical_works": 39, "manifestations": 60 },
  "material_register": [
    {
      "object_id": "ext:wiener-1948-ch4",
      "object_kind": "EXT_SCHOLAR | WORK | MANIFESTATION | EXPRESSION | PASSAGE | DOCUMENT | PROTOCOL | SYNTHESIS | MANIFESTO | RECEIPT",
      "corpus_status": "EXTERNAL_SCHOLARSHIP",
      "content_availability": "EXCERPT_ONLY | FULL_TEXT_LOCAL | METADATA_ONLY | SHA256_REF",
      "transmission_policy": "LOCAL_ONLY | PACKET_EXCERPT_ALLOWED | FULL_EXPORT_CONSENTED",
      "content_sha256": "..."
    }
  ],
  "active_encounter": {
    "topology": "PAIR_1X1 | CONSTELLATION_MXN | HIGHER_ORDER_LATTICE | ORDERED_PROCESSION",
    "side_i_ids": ["emwork_074ccf9a...", "emwork_085223e7..."],
    "side_ii_ids": ["ext:wiener-1948-ch4", "expr:swa-plane-separation"],
    "procession_order_ids": null,
    "active_strata": ["LEXICAL_POSITIONAL", "FORMAL_POLARITY", "STRUCTURAL_OPERATOR"],
    "tau_lex": 24,
    "route_direction": "I_TO_II"
  },
  "live_receipts": {
    "inquiry_lens_receipt": null,
    "pairwise_tensor_summary": null,
    "moire_and_ie_receipt": null,
    "shared_layer_tension": null,
    "gluing_obstructions": [],
    "aperture_deficit_audit": null,
    "observatory_probe_state": null
  },
  "active_question": "...",
  "saved_manifesto_refs": [],
  "podium_companion_state": { "view": "MINIMIZED | DOCKED | EXPANDED", "role": "MAESTRO | COMPOSER", "program_notes": false }
}
```

### 11.3 Content Availability & Transmission Boundaries (Portable Collaboration Safety)

Every `TypedResearchObject` enforces two explicit flags before any Mode 2 Round-Trip Packet export:
- `content_availability`: prevents downstream instruments (or an external AI collaborator) from hallucinating full text when only a bibliographic citation or short excerpt is present (`METADATA_ONLY` / `EXCERPT_ONLY` → abstains from lexical `vixen-bias-grain` and activates only applicable structural/citation strata).
- `transmission_policy`: keeps protected, unpublished, or operator-private staged files `LOCAL_ONLY` by default; Mode 2 packet export strips `LOCAL_ONLY` bodies automatically (emitting only title + SHA-256 placeholder + explicit `[BODY_WITHHELD_LOCAL_ONLY]` marker) unless the human explicitly toggles export consent per object.

---

## 12. Implications for Unified Synthesis, Manifestos, Maestro, Composer & Portable Collaboration

1. **Unified Synthesis Centerpiece:** Evolves from a flat `1 × 1` rubric-fit string into a **multi-object constellation synthesis plate** displaying: (a) ranked candidate syntheses (navigable 3-rank carousel), (b) active constellation badges clearly distinguishing canonical Vixen Works from External Scholarship & Expressions, (c) multi-stratum agreement vs. gluing-obstruction flags, (d) exact higher-order IE status (`+` synergy / `-` redundancy / `0` additive / `HELD`) when `3 ≤ k ≤ 6`, and (e) a mandatory falsifier paired with Aperture's identifiability disposition.
2. **Coupled Featured Manifesto:** Remains explicitly `UNRATIFIED WORKING THESIS` (never canonized without human closure), now storing structured references to the exact constellation IDs, gluing tensions, and held counterexamples that produced it — and able to be staged right back into Side I or Side II of the Salon for self-falsification (`Manifesto ▷ {3 Counterexamples}`).
3. **Podium Maestro (Read-Only Route Conductor):** Powered by `VixenInvestigationState` (eliminating the `83%` context amnesia witnessed in `W6`) AND governed by Aperture v3.2's `PROPOSE / ASK_NOTHING / ABSTAIN / REJECT` outputs, Maestro transitions from a passive prompt template into a disciplined scientific guide that recommends exact orthogonal next objects, detects redundant clones via negative IE residue, and stays silent when local identifiability is satisfied.
4. **Podium Composer & *La Répétition Générale*:** Generalizes `makePodiumScore` from `work_ids: [a, b]` to `encounter_spec` (preserving exact backward compatibility when `topology === 'PAIR_1X1'`) while **closing Section 1.3's boundary gap** so `materializeAuthorizedEdition` independently verifies the full canonical Score JSON against `score_sha256` before accepting any of the 12 edition surfaces.
5. **Three Non-Chatbot Collaboration Modes Preserved:**
   - **Mode 1 · Local Deterministic Workbench:** Zero external AI; full persistent Companion, Salon constellations, Moiré/IE/Aperture diagnostics, and 12-surface rehearsal offline.
   - **Mode 2 · Portable Round-Trip Investigation Packet (Priority Target):** One-click export of `vixen.investigation_packet/v1` (respecting `transmission_policy` and `content_availability`), allowing an external human or AI collaborator to critique, propose candidate constellations/manifestos/falsifiers, and return a schema-validated `vixen.return_proposal/v1` JSON that mounts **directly into the Salon & *La Répétition Générale* for human review — never auto-applying.**
   - **Mode 3 · Optional Future Resident Instrument Collaborator (Deferred to C4):** If ever authorized later, acts strictly through declared instrument tools (`stageConstellation`, `runApertureAudit`, `draftFalsifier`) inside the Companion rather than as an unstructured chat box talking over the Opera.

---

## 13. Opportunities for Ambitious Computational Couture & Heterostratigraphic Cybergoth Fairy-Pink Ornamentation

### 13.1 Clarifying the Aesthetic Governance Boundary

- **Permanent Constitutional Law:** **Zero Purple Law** (strict obsidian `#090b0f`, matte pearl vellum `#f4f1ea`, champagne gold `#e8d7a8`, arc white `#fff2a9`, chrome `#c9ccd1`, and pure fairy-pink rose `#ff91af` / `#ff4f9f` / `#9f1d4e` with zero violet/magenta drift), WCAG contrast legibility, reduced-motion default (`Motion: Still`), and **truthful ornamental fracture** (decoration collapses visibly when math collapses or holds).
- **Exploratory Preference (Not Permanent Invariant):** The `88%` matte-ground discipline used in earlier conservative studies is explicitly treated as an **adjustable exploratory preference** (`Ornament Register: Quiet | Standard | Ambitious Fairy-Pink`) rather than a permanent cap — giving human aesthetic adjudication room to embrace bolder, denser cybergoth fairy-pink computational lace where it heightens both beauty and diagnostic legibility.

### 13.2 Exploratory Realization 7: Coupled Moiré–Cupola Computational Lace (Distinct from Seventh Fitting)

Built and verified live in `Vixen_Comparative_Couture_Studio_Kit` (Mode 7), this exploratory realization directly fuses **four live mathematical instruments** onto the Unified Synthesis + Coupled Manifesto spread:
1. **Aperture v3.1 `estimateSharedLayerBurden()`** drives dual interacting rose/champagne moiré coronas and border interference arcs (expanding visibly from `LOW_COOPERATIVE` `0.10` to `HIGH_COMPETING_DEMANDS` `1.52+`).
2. **Dome-World `dome-art-lattice.js` (`triangular` + `quasiperiodic` + `gradientMisfit`)** computes the lower-right heterostratigraphic Cupola filigree mesh and modulates the rose seam arc live (`Fold=0.475 · Misfit=0.056`).
3. **Operator + Amari RGI15/RGI14** anchors constructive star glints strictly at measured maxima (`λ_beat=57.8px`) and curved opaline corset ribs.
4. **Antigravity Phoenix `renderPhasonicStaveSVG()`** weaves live dual-wave interference across the right-hand Manifesto card, collapsing cleanly to a single fractured dashed rose wave under `τ₀` Null Collapse.
5. **Inspired by Dev & Shen (*Light: Sci. & Appl.*, Nov 2026):** Rather than stacking isolated decorative PNG borders, overlapping dual-angle optical wavevectors generate resilient, nondiffractive lace supertopologies whose corner rosettes and selvedge lattices respond smoothly to inquiry parameters and fracture honestly under hold/null states.

![Exploratory Realization 7/7 — Coupled Moiré–Cupola Computational Lace (Explicitly Distinct from Seventh Fitting b27c766df): Live Aperture v3.1 Shared-Layer Burden (HIGH_COMPETING_DEMANDS 1.520000), Dome-Art Heterostratigraphic Cupola Filigree (Fold=0.475, Misfit=0.056), RGI15 Constructive Maxima Star Glint (λ_beat=57.8px), Phoenix Dual-Wave Stave, Zero Purple Law, Bodoni Moda + Cormorant Garamond Rose Italic Pivot, and External Scholarship (Wiener 1948) Constellation Badges.](couture_exploratory_witnesses/07_exploratory_coupled_moire_cupola_lace.png)

### 13.3 OFCP & Score Auditions (Reciprocal Visual-to-Mathematical Feedback)

Future couture work should pair this generative lace with **Optical-Field Composition Profiles (OFCP)** and **Score Auditions** inside *La Répétition Générale*: when the Composer proposes a new edition, the operator can audition `Quiet / Standard / Ambitious Fairy-Pink` and inspect an automated optical legibility receipt (WCAG ink contrast, zero-purple gamut check, ornament-to-field coverage ratio, and Null-Collapse fracture verification) before authorizing materialization.

---

## 14. Revised Recommendations: Successor Commission Boundaries, Dependencies & Priorities

Because recovering Ash Keep, Aperture, and Dome-World engines eliminates the need to invent higher-order math from scratch, the successor roadmap becomes leaner, safer, and cleanly decoupled:

```mermaid
flowchart LR
  C0["C0 (Optional Pre-Push Micro-Hardening on b27c766df)\nWeb Locks CAS · Non-Baseline DOM Hold · Score Payload Verification"] --> C1["C1 (Priority Foundation)\nVixenInvestigationState · Persistent Companion · Typed Material Register\nHybrid External Library · Mode 2 Portable Packet"]
  C1 --> C2["C2 (Adapted TD613 Math Engine)\nConstellation Salon (1x1 -> mxn) · Multi-Stratum Gluing\nAsh Pairwise Moire + Stretch 6 IE + Ordered Procession Adapters\nAperture v3.1 Shared-Layer + v3.2 Deficit Audit"]
  C1 --> C3["C3 (Couture & Editorial Realization)\nChosen Aesthetic Register (Quiet / Standard / Ambitious Lace)\nUnified Synthesis + Coupled Manifesto + Entrance Frontispiece\nLive OFCP & Score Auditions"]
  C2 --> C3
  C2 --> C4["C4 (Optional / Deferred)\nInstrument-Mediated Resident Collaborator (Mode 3)"]
```

| Commission | Scope & Key Deliverables | Dependencies | Why This Boundary & Order |
| :--- | :--- | :--- | :--- |
| **C0 (Optional Pre-Integration Hardening)** | Targeted 3-fix patch atop `b27c766df` ONLY if operator chooses to harden before pushing PR `#1730`: (1) `navigator.locks` CAS around edition materialization; (2) preserve predecessor DOM & `salon_optics` on non-baseline holds; (3) verify full Score JSON against `score_sha256` at materialization boundary. | None (operates directly on `b27c766df`) | Tiny, surgical (<120 LOC), directly closes all 3 empirical Section I defects before remote CI qualification. |
| **C1 (Immediate Post-Integration Priority)** | `VixenInvestigationState` (`vixen.investigation_state/v1`), 3-state **Persistent Podium Companion** (`Minimized / Docked / Expanded` preserving standalone Podium & role exclusivity), **Shared Typed Material Register**, **Hybrid External Scholarship Library** (Wiener 1948, Beer 1972 + operator-staged local materials, 39-Work census locked), and **Mode 2 Portable Round-Trip Packet** with transmission-policy guardrails. | PR `#1730` settled | Immediately solves the `83%` Salon→Podium context amnesia, unblocks real daily multi-object research, and provides the exact typed state container required by C2 and C3. |
| **C2 (Multi-Stratum & Adapted TD613 Math Engine)** | Clean Vixen domain adapters wrapping `ash-keep-moire.js`, `ash-keep-higher-order-interference.js` (`3 ≤ k ≤ 6`), `ash-keep-ordered-route-sequence.js`, `aperture-v31-shared-layer.js` / `registry-dynamics.js` / `phason-susceptibility.js`, `aperture-v32-typed-epistemic-deficit.js` (with `nullity ≥ 2` rank-restricted fix), and `dome-art-lattice.js` / gluing-obstruction diagnostics; plus `m × n` tensor, Chamber B mediator ablation, and Vixen-native calibration controls. | C1 (`TypedResearchObject` + `VixenInvestigationState`) | Reuses TD613's verified exact-arithmetic math instead of writing bespoke approximations, while maintaining strict isolation from Ash Keep operational custody. |
| **C3 (Computational Couture, Synthesis & Entrance)** | Production realization of the human-adjudicated couture register across Entrance Frontispiece, Unified Synthesis Centerpiece, Coupled Featured Manifesto, and Salon — wiring live RGI14/15, Phoenix, Dome-Art Cupola, and Aperture Shared-Layer lace + OFCP Score Auditions. | C1 (and C2 for live multi-stratum lace telemetry) | Separates visual/editorial ambition from foundational data & math plumbing so aesthetic direction is purely human-adjudicated first. |
| **C4 (Optional / Deferred)** | Instrument-mediated resident collaborator (Mode 3) invoking declared Salon/Aperture/Maestro tools with explicit human closure. | C1 + C2 + explicit AI provider authorization | Explicitly held out of C1–C3 so Vixen remains 100% deterministic, offline-capable, and non-chatbot by design. |

---

## 15. Remaining Decisions Requiring Human Intellectual, Architectural or Aesthetic Adjudication

No action below has been assumed or executed; each remains strictly reserved to the human operator:

1. **Seventh Fitting Integration Disposition (`b27c766df` vs. C0 Micro-Hardening):** Should `b27c766df` be held strictly as-is pending aesthetic review, OR should we apply the tiny 3-fix C0 hardening patch (Web Locks CAS, non-baseline DOM hold fidelity, full Score digest recomputation) before any remote push and CI run on PR `#1730`?
2. **Aesthetic Direction & Ornament Register (Comparative Couture Studio Kit Modes 1–7):** After inspecting Modes 1–7 live in `Vixen_Comparative_Couture_Studio_Kit`, which realization (or hybrid combination — e.g., Mode 5 Reciprocal Cybergoth Lace, Mode 6 Refractive Loom + Companion, Mode 7 Coupled Moiré–Cupola Lace, or a restrained Mode 4 Opus Couture baseline) sets the target register for C3? Should RGI14 Opaline curved hoops return live in the Salon, and what default Ornament Register (`Quiet` / `Standard` / `Ambitious Fairy-Pink`) should govern first entry?
3. **Aperture v3.2 Upstream Maintenance Lane:** Should the two defects found in inherited Aperture v3.2 code (`nullity ≥ 2` `sigma_min` candidate probe over-rejection in `aperture-v32-typed-epistemic-deficit.js` and `families: 42/37` drift in standalone `Aperture_v3_2-alpha.html` / `app/aperture/tool.html`) be queued as a separate bounded Aperture maintenance PR via the bidirectional `aperture:stage / compare / promote-staged` lane, or worked around strictly inside Vixen's C2 adapter?
4. **External Scholarship Library Initial Seed Set:** Beyond Norbert Wiener (*Cybernetics*, 1948) and Stafford Beer (*Brain of the Firm*, 1972), which initial external canonical anchors (and whether a prospective *Cadenza* record belongs in External Scholarship vs. a separate Opera estate) should seed C1's curated read-only library?
5. **Constellation Scaling Policy Beyond `k = 6`:** When an operator stages `7–16` objects in C2, should Vixen (a) strictly require manual selection of an active `≤ 6` focal subset for Stretch 6 exact IE, OR (b) additionally offer automatic Shin/Moustaj-inspired locally coherent sub-constellation decomposition (`k ≤ 6` per mosaic cluster + inter-cluster boundary mismatch)?
6. **Successor Commission Authorization:** Which commission boundary (`C0`, `C1`, `C2`, or `C3`) receives first explicit implementation authorization once aesthetic adjudication concludes?

---

## 16. Consequential Design Intelligence Recovered from Contemporary 2026 External Moiré Science

All seven contemporary references were independently verified via live web literature search, separating **peer-reviewed publications** from **2026 preprints**, mapping each explicitly to TD613's existing inheritances and Vixen's mathematical/visual architecture:

| # | Reference & Verification Status | Core 2026 Scientific Mechanism | Relationship to Existing TD613 Inheritances | Transferable Design Intelligence for Vixen | Explicitly Non-Transferable (Held Out) |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **Hoke et al., *Nature Materials* (2026)**, `10.1038/s41563-025-02423-3` · **[Peer-Reviewed Experimental]** | Helical trilayer graphene relaxes into large uniform triangular supermoiré domains separated by **topological domain walls** hosting enhanced conductance; strain tunes domain scale while preserving intra-domain physics. | Extends `aperture-v31-registry-dynamics.js` (`HELICAL` vs. `ALTERNATE`) and `information-dome-field.js` gluing seams. | **Domain-Wall Focus:** Highest investigative signal lives along *unresolved seam boundaries* between locally coherent sub-constellations, not inside homogeneous consensus blocks. | Electronic transport conductance & valley Chern topology. |
| **2** | **Seo, Nakatsuji et al., `arXiv:2607.02822` (July 2, 2026)** · **[Preprint: Conductive AFM + Continuum Model]** | Global twist chirality (helical vs. alternating) mediates **multi-scale rotational relaxation** across shared layers to select commensurate double-moiré phases. | **Direct donor** of TD613's existing Chamber B (`moire-mediated-interventional-identifiability.js`) & `aperture-v31-shared-layer.js`. | Motivates **dynamic coupled relaxation across shared anchors** (`A–B` relaxing `B–C` through `B`) and validates keeping mediator ablation (`do(M=0)`) distinct from passive overlap. | Atomic lattice elastic relaxation constants & AFM topography. |
| **3** | **Ding, Liang, Wu, Wu, Lü, Gao, Xie, *Phys. Rev. B* 113, L121411 (2026)**, `10.1103/xhwb-5z6g` (`arXiv:2509.09077`) · **[Peer-Reviewed Theory]** | Interlayer sliding enters hopping as an artificial gauge phase, mapping displacements into a **bounded periodic Wigner–Seitz cell** to tune nonlinear response (quantum metric & Berry curvature dipole). | Complements `vixen-bias-grain.mjs` positional shift & `aperture-v31-phason-susceptibility.js`. | **Bounded Periodic Sliding Coordinates:** Let operators continuously "slide" relative reading offsets / frame alignments across shared anchors without mutating source texts, probing **nonlinear/asymmetric directional response**. | Quantum metric tensor, Berry curvature dipole, & Hall conductivity. |
| **4** | **Moustaj, Sun, Antão, Lado (Aalto), *Phys. Rev. Research* 8, 023282 (2026)**, `10.1103/9btt-y8sh` (`arXiv:2512.18397`) · **[Peer-Reviewed Computational Method]** | **Matrix Product Operator (MPO) + Chebyshev Kernel Polynomial Method (KPM) + Tensor-Network QFT** computes momentum-resolved spectra of massive non-periodic super-moiré systems without full matrix storage or exact diagonalization. | Directly addresses Stretch 6's `k ≤ 6` (`64`-subset) combinatorial ceiling (`ash-keep-higher-order-interference.js`). | **Material Architectural Impact (Math Scaling):** For constellations `k > 6`, avoid exponential `2^k` enumeration via **sparse local-neighborhood / low-rank factorized operator approximations & progressive local-moment probing** while keeping exact IE for focused `k ≤ 6` sub-constellations. | Quantum many-body Hamiltonians & fermionic spectral functions. |
| **5** | **Meng, Xu, Wu, `arXiv:2608.30813` (Aug 31, 2026)** · **[Preprint: Theory / Computation]** | Lattice relaxation in broken-$C_{2z}$ twisted trilayer WSe₂/MoTe₂ yields **topological mosaics** of spatially distinct, locally commensurate domains with differing local invariants. | Deepens Dome-World `gluing-soft-fold.json` local sections & Vixen's multi-stratum synthesis problem. | **Relational Mosaics:** A single global constellation does NOT need one forced global consensus; Vixen can display distinct locally coherent synthesis regimes side by side with explicit inter-domain mismatch receipts. | Transition-metal dichalcogenide band topology & valley Chern numbers. |
| **6** | **Shin, Leconte, Jung, Min, `arXiv:2604.19608` (2026)** · **[Preprint: Theory / Computation]** | Structural relaxation reorganizes globally non-periodic helical multilayers into **locally periodic single-moiré domains** admitting domain-resolved effective Hamiltonians. | Complements Moustaj/Lado (#4) and Stretch 6's `k ≤ 6` tractable horizon. | **Domain-Resolved Effective Constellations:** Decompose large globally heterogeneous inquiries into locally tractable (`k ≤ 6`) domains where exact Stretch 6 IE applies cleanly, tracking inter-domain couplings explicitly at seams. | Electronic continuum Dirac-cone effective Hamiltonians. |
| **7** | **Dev & Shen (NTU), *Light: Science & Applications* 15, 396 (Nov 2026)**, `10.1038/s41377-026-02533-w` · **[Peer-Reviewed Optical Experiment]** | Holographically overlapping and twisting free-space structured light lattices produces **nondiffractive optical supertopologies** (skyrmionium bags, clusters, optical quasicrystals) resilient against local perturbations. | Directly elevates `Aperture_v3_2-alpha.html` `computeMoireStratigraphy`, `dome-art-lattice.js`, and RGI14/15 computational couture. | **Material Architectural Impact (Visual Couture):** Shift computational ornamentation from stacked independent borders to **genuinely interfering 2D dual-wavevector lace fields** — nested skyrmion-inspired rosette coronas and nondiffractive optical selvedges that remain legible under resize and fracture cleanly only when epistemic truth collapses. | Free-space electromagnetic spin/orbital angular momentum topological protection claims. |

### Net Verdict on External 2026 Science Impact
Contemporary 2026 moiré science **does materially refine** both the recommended mathematical and visual architecture — specifically via (1) **Moustaj/Lado + Shin/Min local-domain decomposition & low-rank probing** to handle constellations beyond Stretch 6's `k ≤ 6` exact horizon, (2) **Hoke + Meng/Xu/Wu domain-wall & relational-mosaic framing** for Unified Synthesis without forced global consensus, and (3) **Dev & Shen interfering optical supertopologies** for C3's computational lace — while preserving TD613's strict firebreak against importing unsupported physical or quantum ontology into textual/cybernetic claims.

---

## Provenance & Attribution Ledger

| Provenance Class | Concrete Elements in This Return |
| :--- | :--- |
| **Inherited** | Preserved Seventh Fitting (`ac4e6d2ce`), bounded corrective successor (`b27c766df`), Opus's 11 SHA-256 Bias Draft/Grain artifacts, Operator + Amari RGI15 (`vixen-beat-radiometry-rgi15.mjs`) & RGI14 (`vixen-opaline-couture-rgi14.mjs`), Antigravity Phoenix (`vixen-phoenix-opera.mjs`), self-hosted OFL fonts, Ash Keep Choir/Moiré/Stretch 6/Ordered Route Sequence modules, Aperture v3.1/v3.2 modules & untouched Downloads `Aperture_v3_2-alpha.html`, Dome-World Cupola/Gluing/Holonomy/Phason/Chamber B modules. |
| **Recovered** | Exact byte diff (`Δ = +265 B`, zero math delta) between Downloads `Aperture_v3_2-alpha.html` and `app/aperture/tool.html`; standalone-only Aperture capabilities (`computeMoireStratigraphy`, `L_hetero`, `apertureV294PhasonSeamBoundaryModel`, `TD613_APERTURE_PATCH_BAY`); exact `.github/workflows/td613-ci.yml` remote qualification scope; complete verbatim operational mechanics of Ash Keep Pairwise Moiré, Stretch 6 IE, Ordered Route Sequence, and Cupola Docket ceilings; bibliographic & technical verification of all 7 contemporary 2026 external references. |
| **Transferred (Bounded Experimental Witnesses)** | Live execution of `inquiry-lens-kernel.mjs` inside the standalone non-Vixen `Estuary_Almanac_Independent_Realization_Kit`; live execution of `aperture-v31-shared-layer.js` (`estimateSharedLayerBurden`) and `dome-art-lattice.js` (`gradientMisfit`) inside `Vixen_Comparative_Couture_Studio_Kit` Mode 7; live execution of `ash-keep-moire.js` and `ash-keep-higher-order-interference.js` against synthetic Vixen-adjacent fixtures (`E1`). |
| **Discovered Through Investigation** | (1) **50% (2/4) genuine overlapping cross-tab lost-update TOCTOU race** on `b27c766df`; (2) **non-baseline DOM hold & `salon_optics` clearing nuance** on `seq 3` atop `seq 2`; (3) **forged-64hex & tampered-Score materialization bypass** in `materializeAuthorizedEdition`; (4) **`nullity ≥ 2` `sigma_min` candidate probe over-rejection defect** in `aperture-v32-typed-epistemic-deficit.js`; (5) **`families: 42/37` self-test count drift** in standalone `Aperture_v3_2-alpha.html` / `app/aperture/tool.html`; (6) empirical proof that **LOO (`+5`) conflates pairwise + 3-way synergy (`+3`)** while Stretch 6 IE isolates signed synergy (`+3`), redundancy (`-4`), and null (`0`). |
| **Independently Invented / Authored** | Both complete portable runnable artifact kits (`Estuary_Almanac_Independent_Realization_Kit` + `Vixen_Comparative_Couture_Studio_Kit`) with live interactive math sliders and SHA-256 `PROVENANCE_MANIFEST.json` records; Exploratory Realization 7 (`Coupled Moiré–Cupola Computational Lace` + `07_exploratory_coupled_moire_cupola_lace.png`); `VixenInvestigationState` multi-stratum schema with `content_availability` & `transmission_policy`; and the revised `C0–C4` adapted-TD613 successor roadmap. |

---

## Confirmation of Authority Boundaries (Section XVII)

- **Git Worktree (`<LOCAL_WORKTREE>/vixen-pr1730-frontispiece`):** Verified completely clean; `HEAD` remains `b27c766df9747b8a47955329f0066ef0efa579ca` and `HEAD~1` remains `ac4e6d2ce280bb4e15116901ea019ce4edabb429`. Zero commits, pushes, merges, `PREPARE` gestures, or `#1744`/`#405` deployments performed.
- **Downloads `Aperture_v3_2-alpha.html`:** Verified completely untouched (SHA-256 `fe75d6d64d5181e8c157c2f93cfa7a89cedf1421ac317a8986abb3ca96a4d518`).
- **Protected Estates:** Western Horizon, protected Flight, Ash Keep operational custody, canonical 39-Work census, and Opus's 11 pinned artifacts remain completely untouched.

OPERAHOUSE ≠ OPERA ≠ PERFORMER

⟐
