<!--
CUSTODY_CLASS: PUBLICATION_HYGIENE_SANITIZED_DERIVATIVE
ORIGINAL_PATH: historical/vixen-origin/seventh_fitting_pre_integration_interrogation.md
ORIGINAL_BYTES: 31092
ORIGINAL_SHA256: 0be16c7103830746aeae2c7db7406969abb1b9d316cc919f3124d47de22cb788
TRANSFORMATION_RECORD: ../HISTORICAL_SANITIZATION_LEDGER.json
-->

> **Custody Notice (Publication-Hygiene Derivative):** Original file `seventh_fitting_pre_integration_interrogation.md` (`31092` B, SHA-256 `0be16c7103830746aeae2c7db7406969abb1b9d316cc919f3124d47de22cb788`) is preserved unmodified in origin custody; this `*.sanitized.md` derivative normalizes only local workstation/profile/worktree filesystem paths recorded in [`HISTORICAL_SANITIZATION_LEDGER.json`](../HISTORICAL_SANITIZATION_LEDGER.json) while keeping all mathematical values, commit SHAs, SHA-256 digests, falsifications, and governance rulings byte-meaningful and unaltered.

---
# VIXEN CYBERNETICS — THE SEVENTH FITTING
## Pre-Integration Interrogation Report (Axes 1–8)

**Receiving intelligence:** Kenough  
**Preserved Seventh Fitting predecessor:** `ac4e6d2ce280bb4e15116901ea019ce4edabb429` *(untouched in git history; verified `HEAD~1`)*  
**Bounded local corrective successor:** `b27c766df9747b8a47955329f0066ef0efa579ca` *(12 files changed; clean working tree)*  
**Integration target:** PR `#1730` (`research/vixen-dual-estate-encyclopedia-20261108`)  
**Remote PR `#1730` head (read-only check):** `45a696edb934486253783133f659d3fe4afded93` *(local successor is 12 commits ahead, 0 behind; `ac4e6d2ce` was 11 commits ahead, 0 behind)*  
**Remote `origin/main` status:** Advanced from `6a8ed0a24` to `b63511711` via PR `#1817` (Marrowline native calligraphic progress — orthogonal to Vixen, zero file overlap)  
**Disposition:** Local qualification and bounded local corrective commit only. Human aesthetic adjudication, push, merge, `PREPARE`, and Preview Gate (`#1744`) / Production (`#405`) deployment authorization remain strictly reserved.

> [!IMPORTANT]
> **Preservation Receipt:** All `v7` screenshots, historical artifacts, pre-repair `ac4e6d2ce` counterexample JSON (`baseline_ac4e6d2ce_audit.json`), and **all 11 SHA-256-pinned Opus Bias Draft & Bias Grain artifacts** remain byte-for-byte untouched (`tests/vixen-bias-grain-qualification.test.mjs` PASS).

---

## Executive Summary of Findings & Bounded Repairs

Interrogating `ac4e6d2ce` across all eight axes exposed **fourteen concrete engineering, custody, and measurement-honesty defects** — including a 2-cycle in the 12-surface refusal graph causing silent consequence leakage in up to `1,024 / 4,096` configurations, fail-open `localStorage` and WebCrypto fallbacks, scoreless/duplicate/stale-predecessor edition materialization, two DOM selector mismatches (`0` live Works spotlights and `0` live Methods highlights), an async boot overwrite of Salon/Entrance questions, and a previously undetected **IEEE-754 floating-point ULP overshoot (`2.4000000000000004 > 2.4`) in `vixen-beat-radiometry-rgi15.mjs` that crashed `makePodiumScore` on `43 / 741` (5.8%) valid Work pairs**.

All fourteen engineering defects were repaired locally in bounded successor commit `b27c766df9747b8a47955329f0066ef0efa579ca` and verified across **225 PASS / 0 FAIL** automated Vixen qualification tests (32 suites) plus live Chromium end-to-end browser witnesses (`W1–W7`) and a freshly packaged offline Preview ZIP replay (`1,340` files, `0` 404s, `4/4` webfonts loaded, `0` external requests, `0` Operahouse leaks).

Equally important, the interrogation surfaced **three genuine epistemic and compositional limits** that are *not* disguised by patching:
1. **Even-Occurrence Median-Midpoint Dispersion Artifact & Negation/Paraphrase Blindness** in the Inquiry Lens / pinned Bias Grain measurement layer (Axis 3 — now explicitly disclosed in Pedagogue guidance).
2. **Static Synthesis Winner (`cand-phasonic-frontispiece`) & Dormant Open-Form Visual Selection (`CURRENT:LAB_TCC-01`, `fitness: 0.35`)** in the Composer Score pipeline, including a second-order cascade locking `02_observatory` to `LAB_TCC-04` whenever a Podium Score is attached (Axis 7).
3. **Strict Authority Boundary** between `podium-compose-gate.mjs` (`HOST_VERIFIED_SEPARATE_HUMAN`) and browser-local edition materialization (`BROWSER_LOCAL_OPERATOR_GESTURE_PRESENTATION_ONLY`, `compose_gate_equivalence: false`) (Axis 1).

---

## Axis 1 — Authorization Continuity

### 1. Explicit Differentiation of Two Authority Architectures

| Property | Podium Compose Gate (`podium-compose-gate.mjs`) | Opera Edition Materialization (`vixen-opera-edition.mjs`) |
| :--- | :--- | :--- |
| **Authority Class** | `HOST_VERIFIED_SEPARATE_HUMAN` (independent cryptographic host verifier / WebAuthn UV assertion) | `BROWSER_LOCAL_OPERATOR_GESTURE_PRESENTATION_ONLY` (`compose_gate_equivalence: false`) |
| **Target Binding** | Exact 64-hex `score_sha256` + exact 40-hex Git commit SHA + origin + single-use nonce | Exact 64-hex `candidate_payload_sha256` + 64-hex Podium `score_sha256` (`requireScoreDigest: true`) + compare-and-swap `predecessor_edition_id` |
| **Task Boolean Defense** | Refuses task booleans (`HELD_INDEPENDENT_APPROVAL_INVALID`) | Browser button click (`operatorGesture: true`) authorizes local presentation only; `independent_human_verifier_connected: false` |
| **Replay / Concurrency** | One-shot consumed nonce (`HELD_HUMAN_APPROVAL_REQUIRED_OR_CONSUMED`) | Duplicate rejected (`HELD_ALREADY_MATERIALIZED`); stale predecessor rejected (`HELD_STALE_PREDECESSOR`) |
| **Corpus / Release Authority** | `0` corpus writes, `release_authority: false`, `empirical_replication_credit: 0` | `0` corpus writes, `release_authority: false`, `empirical_replication_credit: 0`, `human_closure_required: true` |

### 2. Pre-Repair (`ac4e6d2ce`) Counterexamples vs. Post-Repair (`b27c766df`) Verification

| Adversarial Scenario | Pre-Repair (`ac4e6d2ce`) Result | Post-Repair (`b27c766df`) Verified Result |
| :--- | :--- | :--- |
| **Absent Podium Score** | **FAIL (Counterexample):** Returned `MATERIALIZED` with `score_sha256: null` | **HELD:** `HELD_COMPUTATIONAL_SCORE_REQUIRED`; `#rgMaterializeBtn` stays `disabled` in live Composer UI (`W1`) |
| **Edited Question / Counterworld / Works / Lag / Staged Doc after Score** | **FAIL:** Stale `_lastScore` remained attached; Authorize button stayed enabled | **HELD:** `composerContextKey()` immediately invalidates `_lastScore`, sets `score_context_stale: true`, disables `#rgMaterializeBtn`, and blocks `HELD_STALE_COMPOSER_SCORE` (`W1`) |
| **Payload Digest Mismatch** | Held (`HELD_PAYLOAD_DIGEST_MISMATCH`) | Held (`HELD_PAYLOAD_DIGEST_MISMATCH`) |
| **Missing Operator Gesture** | Held (`HELD_OPERATOR_GESTURE_REQUIRED`) | Held (`HELD_OPERATOR_GESTURE_REQUIRED`) with explicit `authorization_class` |
| **Repeated Authorization of Same Candidate** | **FAIL (Counterexample):** Appended duplicate `edition-0001-4195a06d` twice into `editions[]` | **HELD:** `HELD_ALREADY_MATERIALIZED` returning `existing_edition_id` without mutating store |
| **Stale Predecessor / Competing Concurrent Tabs** | **FAIL (Counterexample):** Tab B (`pred=baseline`) silently overwrote Tab A (`edition-0001-4195a06d`), producing forked store of 4 records | **HELD:** Compare-and-swap check rejects Tab B with `HELD_STALE_PREDECESSOR` (`W2` live Chromium two-tab witness) |

---

## Axis 2 — Consequential Refusal (Exhaustive 4,096-Configuration Audit)

### 1. Pre-Repair (`ac4e6d2ce`) Dependency Graph Defects (Measured Across All $2^{12} = 4,096$ States)

Evaluating all 4,096 Accept/Hold bitmasks against `ac4e6d2ce` (`baseline_ac4e6d2ce_audit.json`) proved **six structural failures**:

1. **2-Cycle in Dependency Graph:** `01_works_catalog -> share_and_search -> 01_works_catalog` (circular dependency; zero topological ordering).
2. **1,536 Vacuous Recompute Instances:** `1,024` masks marked `01_works_catalog` as `ACCEPTED_WITH_DEPENDENCY_RECOMPUTE` with `dependencies_triggered: []`, plus `512` masks where `00_entrance` declared recompute without stripping held parents.
3. **512 Leaks (`podium_composer` held → `00_entrance` accepted):** Held Composer headline leaked into accepted Entrance.
4. **1,024 Leaks (`podium_composer` held → `03_salon_leads` accepted):** `salon_optics` (computed exclusively by Podium Score) leaked into Salon whenever Composer was held.
5. **1,024 Leaks (`03_salon_leads` held → `03_salon_manifestos` accepted):** `seeded_entry` persisted inside accepted Manifestos with only a string `note` instead of being cleared to `null`.
6. **1,024 Leaks (`01_works_catalog` held → `00_entrance` accepted) + 1,024 DOM Optics Fallback Leaks:** `featured_work_ids` leaked into Entrance when Catalog was held, AND `applyEditionToOperaDom` contained a fallback (`salon.salon_optics || s.podium_composer.optics_controls`) that silently applied optics even when `03_salon_leads` was explicitly held!

### 2. Post-Repair (`b27c766df`) Acyclic DAG & Exact Dependency Semantics

`validateEditionDependencyGraph()` now enforces a **strict acyclic DAG** (verified by Kahn's topological sort in `tests/vixen-seventh-fitting-interrogation.test.mjs`), with **0 cycles, 0 self-references, 0 vacuous recomputes, and 0 silent consequence leaks across all 4,096 / 4,096 configurations**:

| Surface | Declared Parents (`EDITION_SURFACE_DEPENDENCIES`) | Exact Semantics When Parent Held & Surface Accepted |
| :--- | :--- | :--- |
| `podium_composer` | `[]` *(root)* | Holding clears `score_sha256`, disables Score-derived optics, Foundry proposal, Refusals claim ceiling, and Composer-derived Entrance headline. |
| `01_works_catalog` | `[]` *(root — cycle broken!)* | Holding reverts `featured_work_ids` / spotlights and blocks Catalog-derived updates in Analytics, Folios, Gates, and Search/Share. |
| `03_salon_leads` | `['podium_composer']` | If `podium_composer` held: **strips `salon_optics` to `null`** while preserving the operator's explicit Salon question/method/lag/pair. |
| `00_entrance` | `['03_salon_leads', 'podium_composer', '01_works_catalog']` | Holding `03_salon_leads` reverts `research_question` to predecessor; holding `podium_composer` reverts `headline`; holding `01_works_catalog` reverts `featured_work_ids`. |
| `01_works_analytics` | `['01_works_catalog']` | Holding `01_works_catalog` reverts `focus_cluster` & note to predecessor. |
| `02_observatory` | `['podium_composer']` | Holding `podium_composer` reverts `ranked_lab_ids`, `focus_lab_id`, and `preset_model` to predecessor (`clearEditionProposal()`). |
| `03_salon_manifestos` | `['03_salon_leads']` | Holding `03_salon_leads` clears `seeded_entry: null` (zero `man-ed-*` Manifesto seeded!). |
| `04_folios` | `['01_works_catalog']` | Holding `01_works_catalog` reverts `pair_work_ids` to predecessor. |
| `05_methods` | `['03_salon_leads']` | Holding `03_salon_leads` reverts `highlighted_families` to predecessor. |
| `06_gates` | `['01_works_catalog']` | Holding `01_works_catalog` reverts `focused_gate_nums` to predecessor (never collapses `UNADJUDICATED_PAIR`). |
| `07_refusals` | `['podium_composer']` | Holding `podium_composer` reverts `claim_ceiling` to predecessor. |
| `share_and_search` | `['01_works_catalog']` | Holding `01_works_catalog` reverts `priority_query` & `share_description` to predecessor. |

### 3. Live Adversarial Chromium Journeys (`W1`)

- **Journey 1 (Hold `podium_composer`, Accept `03_salon_leads`, `00_entrance`, `02_observatory`, `07_refusals`):** Live `vix-cyb.html` verified `scoreShaOnBody: null`, `foldGainCssVar: null`, `foundryProposal: null`, `refusalsNotePresent: false`, and Entrance headline reverted cleanly to baseline `"Typed Constitutive Control, Clock Custody & Real-Time Signals"`.
- **Journey 2 (Hold `03_salon_leads`, Accept `03_salon_manifestos`, `podium_composer`, `05_methods`):** Live `vix-cyb.html` verified `editionManifestosCount: 0`, `foldGainCssVar: null`, `methodsNotePresent: false`, and `meshOpticsActive: false` — proving the DOM optics fallback leak is permanently closed.

---

## Axis 3 — Inquiry Lens Measurement Ontology

### 1. Exact Measurement Formulas (`inquiry-lens-kernel.mjs`)

Given a comparator output `grain = { tauLex, threads[] }` where each thread carries `{ term, state ∈ {JOINED, LOOSE, RAW}, delta ∈ [0, 100] }`:
- **Active Bridge Count (`active_joined`):** Count of threads with `state === 'JOINED'` at current tolerance $\tau_{\text{lex}}$.
- **Strict Null Floor ($\tau_0$):**
  $$\tau_0 = \max\!\left(2,\; \lfloor \tau_{\text{lex}} \cdot 0.35 \rfloor\right)$$
- **Strict Survival & Collapse:**
  $$\text{null\_survivors} = \bigl|\{t \in \text{JOINED} : t.\delta \le \tau_0\}\bigr|, \qquad \text{collapsed\_links} = \text{active\_joined} - \text{null\_survivors}$$
- **Active Effective Window (repaired to couple `Lens Weight` $w \in [0, 1]$ causally):**
  - Under any active lens: $\tau_{\text{eff}} = \operatorname{round}(\tau_0 + (\tau_{\text{lex}} - \tau_0) \cdot w)$
  - Under `NEUTRAL` withdrawal: $\tau_{\text{eff}} = \tau_{\text{lex}}$ *(repaired — previously collapsed to $\tau_0$!)*
- **Order Asymmetry ($\Delta$):** $\Delta_{\text{joined}} = |\text{JOINED}_{\text{fwd}}| - |\text{JOINED}_{\text{rev}}|$, $\Delta_{\text{loose}} = |\text{LOOSE}_{\text{fwd}}| - |\text{LOOSE}_{\text{rev}}|$, paired with `clock_inversions`.

### 2. Five-Fixture × Six-Lens Comparative Ablation Matrix (`τ_lex = 36`, `τ_0 = 12`)

| Controlled Text Fixture | Fwd / Rev (`JOINED / LOOSE / RAW`) | Order Asymmetry | Strict Survivors ($\delta \le 12$) | Fragility Verdict | Key Epistemic Finding |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1a. Identical Text (4× periodic repeat)** | `24 / 0 / 0` vs `24 / 0 / 0` | `SYMMETRIC` ($\Delta = 0$) | **`0 / 24`** (`0%`) | `COLLAPSES_UNDER_NULL_TIGHTENING` | **MAJOR DISCOVERY:** Even-count median-midpoint artifact in pinned `vixen-bias-grain.mjs`! |
| **1b. Identical Text (3× odd repeat)** | `24 / 0 / 0` vs `24 / 0 / 0` | `SYMMETRIC` ($\Delta = 0$) | **`24 / 24`** (`100%`) | `MULTI_BRIDGE_SURVIVORS` | Odd repetition lands `median(arr)` on an actual token index ($\delta = 0$). |
| **2. Completely Unrelated Texts** | `0 / 0 / 24` vs `0 / 0 / 15` | `SYMMETRIC` ($\Delta_{\text{raw}} = +9$) | `0 / 0` (`null`) | `ABSTAIN_INSUFFICIENT_OVERLAP` | Clean abstention (`RAW` terms now strictly excluded from `lens_matched_terms`!). |
| **3. Paraphrased Same Meaning** | `2 / 0 / 19` vs `2 / 0 / 22` | `SYMMETRIC` ($\Delta = 0$) | `0 / 2` (`0%`) | `COLLAPSES_UNDER_NULL_TIGHTENING` | **Lexical Blindness:** Semantic equivalence with different nouns scores near-zero overlap. |
| **4. Shared-Vocabulary Polar Contradiction** | `13 / 0 / 2` vs `13 / 0 / 3` | `SYMMETRIC` ($\Delta = 0$) | **`5 / 13`** (`38.5%`) | `MULTI_BRIDGE_SURVIVORS` | **Negation Blindness:** Direct opposition (`"reliably preserves..."` vs. `"never preserves... guarantees collapse"`) scores strong survival! |
| **5. Disjoint-Vocab Structural Analogy** | `3 / 0 / 19` vs `2 / 0 / 18` | `ORDER_SENSITIVE` ($\Delta = +1$) | `0 / 3` (`0%`) | `COLLAPSES_UNDER_NULL_TIGHTENING` | Analogous mechanism across distinct domains collapses under strict lexical tightening. |

### 3. Deep Forensic Discovery — Even-Occurrence Median-Midpoint Dispersion Artifact

In Opus's SHA-256-pinned `vixen-bias-grain.mjs` (which we **do not alter**, preserving all 11 pins), `posLead = median(arr)` computes the arithmetic midpoint between the two middle indices whenever a token appears an **even** number of times (`2, 4, 6, ...`). Because `delta` measures minimum distance from `posLead` to actual occurrences in the second text, a periodic 4× repeated term has its median sitting in the empty space halfway between occurrences #2 and #3 — producing `delta > 12` **even for byte-for-byte identical documents**!

**Reparative Action Taken (`b27c766df`):** Without mutating Opus's pinned engine, we repaired four kernel defects in `inquiry-lens-kernel.mjs`:
1. Wired `Lens Weight` slider visibly into `renderSensitivityDistributionSVG` (`STRICT τ₀` / `ACTIVE τ_eff` / `RELAXED`) and `#ilMetrics` (previously disconnected from the SVG bar).
2. Fixed reverse-substring over-match (`"water"` previously false-matched `"breakwater"`).
3. Separated `lens_matched_terms` (strictly shared `JOINED`/`LOOSE` bridges) from `lens_unshared_lead_terms` (`RAW` single-side hits).
4. Fixed `NEUTRAL` withdrawal to restore `effective_tau = tauLex` and remove all `.is-lens-match`, `.is-null-collapsed`, `.il-affinity-badge`, and `[data-lens-affinity]` DOM mutations (`W5` verified `0 / 0 / 0 / 0`), and upgraded Pedagogue `now_why_exact` copy to disclose lexical-proximity-only scope, negation/paraphrase/analogy blindness, even-count median dispersion, and zero-overlap abstention explicitly.

---

## Axis 4 — Transferability Outside Vixen

### 1. Independent Non-Vixen Realization (*Estuary Almanac: 1847–1853 Maritime Harbor Logbooks*)

To test genuine transferability rather than self-certification inside Vixen, we constructed a completely independent domain realization outside Vixen (`scratch/interrogation/independent_opera_realization/harbor-almanac-adapter.mjs` + `harbor-almanac-lens.html`) using three synthetic 19th-century harbor hydrography logbooks, a 3-lens `HARBOR_ALMANAC_LENS_MANIFEST` (*Shoaling & Bar Silting*, *Surge & Seawall Stress*, *Tidal Lag & Gauge Drift*), a lower-median positional comparator (immune to the even-count midpoint artifact!), and a 4-method `HostBusAdapter` with **zero Vixen imports**.

Running this independent realization immediately **caught four accidental Vixen leaks embedded inside `inquiry-lens-kernel.mjs`** (`vixenInquiryLens`, `Salon`, `Active Quest`) — all four were stripped in `b27c766df`! Live Chromium verification (`W5`) confirmed `mounted: true`, `errors: []`, `vixenLeakMatches: []`, `panelTextHasVixen: false`, `weight_slider_changed_svg: true`, `drafted_note_populated: true`, and `after_neutral` cleanly resetting all chips and emitting `receiptLens: "NEUTRAL"`.

### 2. Four-Artifact Genealogical Preservation Table

| Genealogical Stage | Exact Artifact Path / Revision | Git Blob ID | Size (Bytes) | Exact SHA-256 |
| :--- | :--- | :--- | ---: | :--- |
| **1. Original Diapason** | `81ca2aa32:app/encyclopedia/vixen-estate/vixen-phoenix-opera.mjs` | `2bdc75a09a0372823e990df910537c20cac76934` | `35,131` | `bf44bf7fb72069df014f1e8b90891d98e073b4f3aed62a3e995eb8a7173dce3b` |
| **2. Transferable Kernel** | `b27c766df:app/encyclopedia/vixen-estate/inquiry-lens-kernel.mjs` | `7c2a6d3aa7589b7217ce2e823c7964ad124f3008` | `31,077` | `4292097d9132c66461bc5b57a2fd5eb12e22f8f97549a7dfe0dad8c3ff404ea4` |
| **3. Vixen Domain Adapter** | `b27c766df:app/encyclopedia/vixen-estate/vixen-lens-manifest.mjs` | `61fecb6a9a1993403eee96ece510dcb87330b2be` | `12,036` | `0f19cc638cda739971196c738ab95667d2a31ffcd973a24bf78591ab2df5a5de` |
| **4. Independent Realization** | `scratch/interrogation/independent_opera_realization/harbor-almanac-adapter.mjs` *(+ `harbor-almanac-lens.html`)* | *(local scratch)* | `9,185` *(+ `6,608`)* | `c224d800c5b27c71491c7d8693bbd102e9892b19d3b509f477ffa3512046ce4e` *(HTML: `1d2bf878b26bef64344b7477bd20241a54d0232d944c47625e7f98f0e077d72f`)* |

### 3. Remaining Structural Assumptions in `inquiry-lens-kernel.mjs` (Documented Candidly)

Even after removing all Vixen copy strings, seven structural assumptions remain baked into the kernel:
1. Bipartite pair schema (`workIdA` / `workIdB`, not `m × n` constellations);
2. Scalar `tauLex` proximity window;
3. Flat thread schema (`{ term, state, delta }`);
4. Hardcoded `0.35` strict null-floor ratio (`max(2, floor(tauLex * 0.35))`);
5. Hardcoded `<= 2` single-bridge fragility threshold;
6. Default dark obsidian palette tokens (overridable via host CSS);
7. `vx-phx-*` compatibility class names preserved for existing host stylesheets.

---

## Axis 5 — Edition Custody & Full 12-Surface Rollback

### 1. Failure-Mode Hardening (`ac4e6d2ce` → `b27c766df`)

- **Storage Failure (`QuotaExceededError` / `SecurityError`):** In `ac4e6d2ce`, `writeEditionStore` swallowed exceptions and falsely returned `status: "MATERIALIZED"` with `persisted: false`. Repaired `writeEditionStore` returns `{ ok, error }` + read-back equality verification; both `materializeAuthorizedEdition` and `rollbackToEdition` now fail closed with `HELD_PERSISTENCE_FAILED` (`W2` Chromium witness: `"Materialization held: HELD_PERSISTENCE_FAILED — QuotaExceededError"`, `storedRaw: null`).
- **Corrupted JSON & Legacy Missing-Surfaces Records:** In `ac4e6d2ce`, a legacy record lacking `.surfaces` was returned unsanitized as active. Repaired `readEditionStore` sanitizes or drops malformed records, rebinds active authority safely to baseline if needed, and emits an explicit `storage_recovery_note`.
- **Live Browser Reload Feedback-Loop Catch:** During live Chromium verification of our boot-race guard, we discovered a real microtask feedback loop (`vixen:editorial-synthesis` → `applyEditionToOperaDom` → `vixen:stage-salon-pair` → `vixen:salon-recomputed` → `recompute` → `vixen:editorial-synthesis`) that could hang tab reload. Permanently neutralized via BOTH an event-free `syncEditionTextOnly` handler AND a current-pair equality guard before dispatching `vixen:stage-salon-pair`.

### 2. Full 12-Surface Materialization & Rollback Matrix (Live Chromium `W2` Witness)

| # | Edition Surface | Baseline (`seq 0`) | Materialized (`edition-0001-2ab1d31c`) | After Rollback (`edition-0000-baseline`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `00_entrance` | No notice, default meta | `vxEditionNoteEntrance` active (`true`) | Removed (`false`), baseline meta restored |
| 2 | `01_works_catalog` | `0` spotlights | **`2` `[data-select-work]` spotlights** *(selector repaired!)* | **`0` spotlights** |
| 3 | `01_works_analytics` | `null` | `focusCluster: "C1"` | `null` |
| 4 | `02_observatory` | `LAB_TCC-01`, `proposal: null` | `LAB_TCC-04`, `proposal: "edition-0001-2ab1d31c"` | **`LAB_TCC-01`, `proposal: null`, baseline dials restored** |
| 5 | `03_salon_leads` + Optics | `lag: 36`, `foldGain: null`, `meshOptics: false` | `salonQuestion: "Tab A: Clock lag..."`, `lag: 20`, `foldGain: 0.69416`, `meshOptics: true` *(live Cuirass + Mesh + Salon!)* | Baseline question, `lag: 36`, `foldGain: null`, `meshOptics: false` |
| 6 | `03_salon_manifestos` | `["man-human-operator-witness"]` | `["man-ed-edition-0001-2ab1d31c", "man-human-operator-witness"]` | **`["man-human-operator-witness"]`** *(provisional removed; human Manifesto preserved!)* |
| 7 | `04_folios` | `null` | `emwork_0d33e61f...,emwork_529ae2e9...` | `null` |
| 8 | `05_methods` | `0` highlights | **`3` family/row highlights** *(selector repaired!)* | **`0` highlights** |
| 9 | `06_gates` | `0` highlights | `2` gate cards focused (`UNADJUDICATED_PAIR` preserved) | `0` highlights |
| 10 | `07_refusals` | `false` | `vxEditionNoteRefusals: true` | `false` |
| 11 | `podium_composer` | `scoreSha: null`, `authority: null` | `scoreSha: 66a44625...`, `BROWSER_LOCAL_OPERATOR_GESTURE_PRESENTATION_ONLY` | `scoreSha: null`, `authority: null` |
| 12 | `share_and_search` | Default placeholder, `priority: null` | `priority: "Cybernetic Memory Algorithms Research"`, updated placeholder | Exact baseline placeholder restored, `priority: null` |
| — | **Historical Custody** | `1` edition | `2` editions, `audit_log: ["MATERIALIZE"]` | **`2` historical editions preserved**, `audit_log: ["MATERIALIZE", "ROLLBACK"]` |

---

## Axis 6 — Pending Document Intake (`#vmaCompDocFile`)

### Data & Custody Pathway Verified (`W3` Live Chromium Witness)

```text
Browser File Picker (#vmaCompDocFile)
  → 0 < bytes <= 2,097,152 check (HELD_EMPTY_DOCUMENT / HELD_DOCUMENT_TOO_LARGE)
  → File.arrayBuffer() in memory
  → TextDecoder('utf-8', { fatal: true }) check (HELD_INVALID_UTF8_TEXT)
  → WebCrypto crypto.subtle.digest('SHA-256', bytes) (HELD_CRYPTOGRAPHIC_DIGEST_UNAVAILABLE — fail-open '0'.repeat(64) removed!)
  → Discard raw body bytes immediately; retain ONLY { title, sha256, byte_length, source_admitted: false }
  → Attach to makePodiumScore({ pending_materials }) (0 corpus mutations!)
  → Render HTML-escaped title in La Répétition Générale; clearing document invalidates Podium Score immediately
```

| Hostile Input Test (`W3`) | Verified Result |
| :--- | :--- |
| **0-byte empty file (`empty.md`)** | Rejected: `HELD_EMPTY_DOCUMENT — 0-byte files cannot be staged for Compose Gate evaluation.` |
| **2.1 MB oversized file (`huge.md`, `2,202,009` bytes)** | Rejected: `HELD_DOCUMENT_TOO_LARGE — 2202009 bytes exceeds the 2 MB read-only intake bound.` |
| **Invalid UTF-8 binary (`[0x80, 0xFF, 0xFE, 0xC0]`)** | Rejected: `HELD_INVALID_UTF8_TEXT — only valid UTF-8 .md/.txt documents are accepted for local hashing.` |
| **Missing `crypto.subtle` (Node unit test)** | Rejected fail-closed (`HELD_CRYPTOGRAPHIC_DIGEST_UNAVAILABLE`) |
| **XSS filename `<img src=x onerror=window.__xss=1>.md` + secret body token** | Escaped cleanly as text: `xss_executed: false`, `injected_img_tag_count: 0`, `secret_in_localStorage: false`, `secret_in_sessionStorage: false`, `secret_in_dom: false`, `external_or_post_network_requests: []` |
| **Clear staged document after Score** | Immediately invalidates Podium Score (`score_invalidated_on_clear: true`) |

---

## Axis 7 — Compositional Expressivity & Newly Discovered Production Crash Fix

### 1. Bonus Critical Defect Found & Repaired: IEEE-754 ULP Overflow in `vixen-beat-radiometry-rgi15.mjs`

While sweeping all $\binom{39}{2} = 741$ distinct Work pairs through `makePodiumScore`, **`43 / 741` (5.8%) valid Work pairs crashed with `HELD_OPTICAL_EMISSION_OR_BEAT_INVALID`**. Root cause: `allocateBloom()` normalized positive energies to `budget = 2.4`, but floating-point summation rounded `reinhardBounded(p.envelope) * factor` to **`2.4000000000000004 > 2.4`**, tripping `podium-composition-score.mjs`'s strict `<= 2.4` guard! Applying a `1 - 1e-12` ULP guard whenever the post-scaled sum exceeds `budget` eliminated **100% of crashes (`0 / 741` failures)** without changing any visible emission value.

### 2. Three Substantially Different Intellectual Encounters (`W4` Full Browser Journey)

| Dimension | Encounter A (`C2 × C1`, lag 12) | Encounter B (`C3 × C1` + Pending Doc, lag 60) | Encounter C (`C5 × C4`, lag 36) | Genuinely Composed vs. Fixed? |
| :--- | :--- | :--- | :--- | :--- |
| **Works** | *Audio Key Detection Plugin* × *Algedonic Systems* | *Wearable Drone Control* × *Autonomous Governance* | *1+1=3* × *OSSL Stylometric Lineage* | Selected freely |
| **Score SHA-256** | `b36843f85233…` | `7e39084b056e…` | `12cefde7175f…` | **Genuinely distinct** |
| **Materialized Edition** | `edition-0001-54c7303e` | `edition-0001-1b8d1c00` | `edition-0001-a28196a0` | **Genuinely distinct** |
| **Winning Synthesis** | `cand-phasonic-frontispiece` (`0.8076`) | `cand-phasonic-frontispiece` (`0.7841`) | `cand-phasonic-frontispiece` (`0.7997`) | **CEILING (Sticky ID — only lag modulates score!)** |
| **Visual Architecture** | `CURRENT:LAB_TCC-01` (`0.35`) | `CURRENT:LAB_TCC-01` (`0.35`) | `CURRENT:LAB_TCC-01` (`0.35`) | **CEILING (`visual_proposals: []` dormant!)** |
| **Salon `fold_gain` / Seam $\Delta$** | `0.70648` (`14.8322 px`, `4` inv) | `0.66952` (`13.3260 px`, `1` inv) | `0.69416` (`14.8933 px`, `3` inv) | **Genuinely responsive to lag & pair** |
| **Analytics Cluster / Methods / Gates** | `C2` · `F1, F2, F3` · `G2` | `C3` · `F2, F4` · `G3` | `C5` · `F1, F2, F3` · `G1, G2` | **Configuration / cluster emphasis** |
| **Observatory Focus Lab (Live UI)** | `LAB_TCC-04` | `LAB_TCC-04` *(cascaded from sticky `"Clocks"` title!)* | `LAB_TCC-04` *(cascaded from sticky `"Clocks"` title!)* | **CEILING (Second-order cascade from sticky synthesis title!)** |
| **Staged Pending Docs** | `0` | `1` (`source_admitted=false`) | `0` | **Genuinely tracked** |

**Candid Assessment:** Today's Composer genuinely recomposes **optical/clock/seam radiometry (`fold_gain`, `vernier_inversions`, `score_sha256`), cluster/method/gate/search focus, and edition custody metadata** — but does **not yet compose distinct winning synthesis theses or distinct open-form visual architectures** because (a) `scoreUnifiedSynthesisCandidates` scores a static table without `work_ids` (whose sticky winner `"Two Crossed Probes Across Five Non-Commutative Clocks"` also pulls `chooseRankedLabsFromQuestion(question + ' ' + method)` onto `LAB_TCC-04` via the substring `"clock"`), and (b) `vixen-ai-journey.mjs` passes `visual_proposals: []` instead of declarative `OFCP` proposals. These are clear, bounded architectural ceilings documented for next-phase commissions rather than unsolicited pre-integration rewrites.

---

## Axis 8 — Qualification, Preservation & Integration Readiness

### 1. Exact Qualification & Offline Preview ZIP Replay Receipts (`b27c766df9747b8a47955329f0066ef0efa579ca`)

- **Automated Vixen Qualification Suites:** **225 PASS / 0 FAIL** across 32 Vixen `.test.mjs` files (`94/94` core suite + `131/131` custody/optics/open-form/RGI suite; `1` skipped Playwright subtest in `vixen-prelude-second-fitting-redpens.test.mjs` because Playwright is installed in `<LOCAL_WORKSPACE>/vixen-redpen/node_modules` rather than the worktree's `node_modules` — covered directly by our live Chromium harness `W1–W7`).
- **11/11 SHA-256 Opus Pins:** **PASS** (`vixen-bias-grain-qualification.test.mjs`).
- **Zero Purple Law & `OPERAHOUSE ≠ OPERA ≠ PERFORMER`:** **PASS** (`vixen-palette-contract.test.mjs`, `vixen-public-copy.test.mjs`, and live `W7` DOM regex audit: `operahouse_leaks: []`).
- **Offline Preview ZIP Packaging & Replay (`W7`):**
  - Source commit: `b27c766df9747b8a47955329f0066ef0efa579ca`
  - Packaged archive: `1,340` files, `15,140,784` bytes, SHA-256 `e64206c33cd88cc4451e9fe266a30692b48ab57943a078c2e55249f36bc322ab`, `1,141` reference records, `2,131` reference edges.
  - Replay from clean extraction (`TD613_Vixen_Cybernetics_Preview/encyclopedia/`): **`0` HTTP 404s**, **`0` external network requests**, **`0` page errors**, **`4/4` self-hosted OFL webfonts loaded** (`Bodoni Moda`, `Cormorant Garamond`, `Instrument Sans`, `Azeret Mono`), `inquiry_lens_mounted: true`, `shared_seam_mounted: true`, `podium.html` and `human-podium.html` mounted cleanly.

### 2. Clear Separation: Integration Blockers vs. Prospective Enhancements

| Category | Items | Status |
| :--- | :--- | :--- |
| **Pre-Integration Engineering & Custody Blockers** | Dependency 2-cycle & refusal leaks (`4,096` configs); scoreless/stale/duplicate/stale-predecessor materialization; fail-open storage & WebCrypto; XSS/size/UTF-8 pending doc bounds; `43/741` IEEE-754 radiometry crash; Works/Methods selector mismatches; boot reload microtask loop; Vixen string leaks in transferable kernel; Neutral restoration & Weight slider SVG coupling | **100% RESOLVED & VERIFIED in `b27c766df`** |
| **Non-Blocking Architectural Ceilings / Next Commissions** | `cand-phasonic-frontispiece` sticky winner & `LAB_TCC-04` `"clock"` cascade; `visual_proposals: []` dormant `OFCP` auditions; Salon→Podium 5/6 context drop (`W6`); `1 × 1` canonical-only Salon ceiling; aesthetic revitalization via Cybergoth Fairy Computational Lace (addressed in companion Supplementary Inquiry report) | **CHARACTERIZED CANDIDLY — Deferred to post-adjudication commissions C1–C3** |

### 3. Explicit Readiness Recommendation

From an **engineering, custody, security, transferability, and preservation standpoint**, local corrective revision **`b27c766df9747b8a47955329f0066ef0efa579ca`** (preserving `ac4e6d2ce280bb4e15116901ea019ce4edabb429` directly beneath it) is **QUALIFIED AND READY** for push to PR `#1730` and Preview Gate (`#1744`) inspection **subject exclusively to your human aesthetic adjudication and explicit authorization**. No push, merge, `PREPARE`, or deployment has been performed.

⟐
