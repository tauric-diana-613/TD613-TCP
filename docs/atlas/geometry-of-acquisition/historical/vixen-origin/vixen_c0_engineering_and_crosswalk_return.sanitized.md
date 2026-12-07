<!--
CUSTODY_CLASS: PUBLICATION_HYGIENE_SANITIZED_DERIVATIVE
ORIGINAL_PATH: historical/vixen-origin/vixen_c0_engineering_and_crosswalk_return.md
ORIGINAL_BYTES: 22361
ORIGINAL_SHA256: 9f3fe17fb236cc8ad3231f9c8b599fd0fc8c6e4184f999807457f89b5010ea03
TRANSFORMATION_RECORD: ../HISTORICAL_SANITIZATION_LEDGER.json
-->

> **Custody Notice (Publication-Hygiene Derivative):** Original file `vixen_c0_engineering_and_crosswalk_return.md` (`22361` B, SHA-256 `9f3fe17fb236cc8ad3231f9c8b599fd0fc8c6e4184f999807457f89b5010ea03`) is preserved unmodified in origin custody; this `*.sanitized.md` derivative normalizes only local workstation/profile/worktree filesystem paths recorded in [`HISTORICAL_SANITIZATION_LEDGER.json`](../HISTORICAL_SANITIZATION_LEDGER.json) while keeping all mathematical values, commit SHAs, SHA-256 digests, falsifications, and governance rulings byte-meaningful and unaltered.

---
# VIXEN CYBERNETICS — C0 BOUNDED ENGINEERING RETURN & CROSSWALK CORRECTIONS

**Receiving intelligence:** Kenough  
**Track:** Track 1 — Vixen PR `#1730` Bounded Engineering Commission (`C0`) & Mathematical/Release Crosswalk Corrections *(strictly separated from Track 2 Aperture experimental rehabilitation in [aperture_v32_experimental_rehabilitation_and_simulation_return.md](aperture_v32_experimental_rehabilitation_and_simulation_return.md))*  
**Integration target:** PR `#1730` (`research/vixen-dual-estate-encyclopedia-20261108`)  
**Worktree (`<LOCAL_WORKTREE>/vixen-pr1730-frontispiece`):** Clean working tree, zero remote pushes, zero merges  
**Preserved commit lineage (all three milestones independently recoverable):**
- **`HEAD~2`** (`ac4e6d2ce280bb4e15116901ea019ce4edabb429`): Original Seventh Fitting *(preserved untouched)*
- **`HEAD~1`** (`b27c766df9747b8a47955329f0066ef0efa579ca`): Bounded Seventh-Fitting interrogation corrective predecessor *(preserved untouched)*
- **`HEAD`** (`fcb52958c48c5aa8b00ea2f41459d2562e0b8834`): **C0 Bounded Engineering Successor** (`5 files changed, 1288 insertions(+), 239 deletions(-)`)

**Preserved prior investigative returns (untouched):**
- [seventh_fitting_pre_integration_interrogation.md](seventh_fitting_pre_integration_interrogation.md)
- [vixen_supplementary_inquiry_architecture_and_couture.md](vixen_supplementary_inquiry_architecture_and_couture.md)
- [vixen_mathematical_inheritance_and_successor_direction.md](vixen_mathematical_inheritance_and_successor_direction.md)

**Disposition:** Local C0 engineering implementation and verification complete. Integration, push, merge, `PREPARE`, PR `#1730` / Issue `#1744` preview deployment, `C1–C4` implementation, and AI provider integration remain strictly reserved to human closure.

> [!IMPORTANT]
> **Two-Track Custody Separation (`OPERAHOUSE ≠ OPERA ≠ PERFORMER`):** This return reports exclusively on Vixen C0 engineering custody (`fcb52958c`) and mathematical/release-route crosswalk corrections. All Aperture standalone rehabilitation, simulation campaigns, second-pass mathematical inquiry, and the Emergence HQ portable handoff kit are reported separately in [aperture_v32_experimental_rehabilitation_and_simulation_return.md](aperture_v32_experimental_rehabilitation_and_simulation_return.md).

---

## 1. Exact C0 Commit Scope & Changed Files (`fcb52958c48c5aa8b00ea2f41459d2562e0b8834`)

No files outside the five bounded C0 targets were touched in `<LOCAL_WORKTREE>/vixen-pr1730-frontispiece`:

| File | Diff Stat | Bounded C0 Responsibility |
| :--- | :---: | :--- |
| `app/encyclopedia/vixen-estate/podium-compose-gate.mjs` | `+4 / -2` | Exported canonical `verifyNativeComputationalScore(score, revision = null)` so edition materialization reuses the exact Podium Score digest and governance-invariant verifier rather than maintaining a weaker shadow check. |
| `app/encyclopedia/vixen-estate/vixen-opera-edition.mjs` | `+801 / -236` | Implemented Web Locks exclusive CAS (`EDITION_STORE_LOCK_NAME = 'vixen.opera_editions.cas.v1'`) across materialization and rollback with fail-closed `HELD_CONCURRENCY_LOCK_UNAVAILABLE` in browser; write-verify-readback inside lock; `surface_provenance` across all 12 surfaces; predecessor `salon_optics` preservation on non-baseline holds; live DOM projection & async mount/observer fidelity (`vix-cyb.html`); mandatory canonical Score verification & reviewed-candidate binding inside `materializeAuthorizedEdition`. |
| `app/encyclopedia/vixen-estate/vixen-repetition-generale.mjs` | `+55 / -5` | Wired `#rgRollbackBtn` to `rollbackToEditionAsync` with `expectedActiveEditionId` CAS; required complete `computational_score` payload at rehearsal/materialization boundary; added cross-tab `storage` synchronization listener with clean disposal. |
| `tests/vixen-c0-custody-refusal-score.test.mjs` | `+409 / -0` | Dedicated C0 unit test suite exercising C0.1 (concurrency serialization, lock-unavailable fail-closed, rollback CAS race, write-verify-readback), C0.2 (non-baseline selective hold preservation of `salon_optics`/Foundry/`scoreSha`/spotlights & multi-step rollback), and C0.3 (forged digest, tampered payload, rehashed invariant violation, unreviewed Score swap, post-rehearsal mutation). |
| `tests/vixen-seventh-fitting-interrogation.test.mjs` | `+19 / -4` | Updated `candB` fixture to supply its own valid `scoreB` matching `works[4, 5]` and updated expected `score_binding` to `'BOUND_TO_VERIFIED_PODIUM_SCORE'`. |

---

## 2. Pre-vs-Post Counterexample Closure Across All Three C0 Blockers

### 2.1 Blocker 1 — Concurrent Edition Custody (Web Locks Exclusive CAS + Rollback)

| Failure Mode / Adversarial Condition | Pre-C0 (`b27c766df`) | Post-C0 (`fcb52958c`) | Live Browser Verification Receipt (`c0_live_browser_qualification_results.json`) |
| :--- | :--- | :--- | :--- |
| Genuine overlapping simultaneous clicks on `#rgMaterializeBtn` across two live Chromium tabs against same predecessor | **50% (2/4 trials) lost-update TOCTOU race** — both tabs claimed `MATERIALIZED` while `localStorage` silently dropped Tab B | **0 / 10 lost updates (`0%`)** — exclusive `navigator.locks.request('vixen.opera_editions.cas.v1', { mode: 'exclusive' })` serializes check-hash-write-verify; winner records `BROWSER_WEB_LOCKS_EXCLUSIVE_CAS`, loser fails closed with `HELD_STALE_PREDECESSOR` | `trials_run: 10`, `lost_updates: 0`, `both_claimed_count: 0`, `web_locks_verified_all: true`, `editions_count: 2` on every trial (`a_won: 4, b_won: 6` — genuine race interleaving!) |
| Simultaneous cross-tab Rollback (`#rgRollbackBtn`) vs. Materialization (`#rgMaterializeBtn`) | Unlocked sync `rollbackToEdition()` could clobber in-flight async materialization | Both paths share `acquireEditionStoreLock()`; sync `rollbackToEdition()` fails closed in browser with `HELD_CONCURRENCY_LOCK_UNAVAILABLE` directing callers to `rollbackToEditionAsync()` | `mutually_exclusive: true`, `store_matches_winner: true`: Rollback won (`edition-0001-f83a02b4 → edition-0000-baseline`), concurrent materialization held as `HELD_STALE_PREDECESSOR` |
| Missing/disabled `navigator.locks` in browser context | Silently fell through to unlocked `localStorage` write | **Fail-closed:** `HELD_CONCURRENCY_LOCK_UNAVAILABLE` (`storage_remained_clean: true`, zero store mutation) | `held_fail_closed: true`, `storage_remained_clean: true` |
| Write-verify-readback check | Not verified after `setItem` | Re-reads serialized store from `localStorage` inside the exclusive lock and verifies exact `active_edition_id` & `editions.length` before returning `MATERIALIZED` / `ROLLED_BACK` | Covered in both Node C0 suite and live Chromium trials |

### 2.2 Blocker 2 — Non-Baseline Consequential Refusal & Live `vix-cyb.html` DOM Projection Fidelity

- **Multi-Generation Chain Executed Live on Real `vix-cyb.html`:** `seq 0 (baseline)` → `seq 1 (edition-0001-28c30a4f, score s1=65c49844...)` → `seq 2 (edition-0002-d86a4d52, score s2=3c33b404..., fold_gain=0.68184)` → `seq 3 (edition-0003-147ce8ae: selective HOLD on 01_works_catalog & podium_composer; selective ACCEPT on 00_entrance.research_question)` → `Rollback seq 3 → seq 1` → `Rollback seq 1 → seq 0`.
- **Pre-C0 Defects Eliminated:**
  1. **Stored `salon_optics` preservation:** Line 490 of `vixen-opera-edition.mjs` previously set `03_salon_leads.salon_optics = null` whenever `podium_composer` was held on a non-baseline successor. Post-C0 preserves predecessor `seq 2`'s `salon_optics` (`seq3_stored_retained_seq2_optics: true`).
  2. **Explicit `surface_provenance` map across all 12 surfaces:** `applyEditionToOperaDom` and `syncEditionTextOnly` now evaluate surface projection from the materialized edition's resolved `surface_provenance` (`ACCEPTED_HERE`, `CARRIED_FROM_PREDECESSOR`, `BASELINE_DEFAULT`) rather than dropping held surfaces back to baseline defaults.
  3. **Two Real Live-Boot `vix-cyb.html` DOM Races Discovered & Repaired During Browser Qualification:**
     - `applyEditionToOperaDom` synchronously dispatched `vixen:stage-salon-pair`, which triggered `vixen:salon-compared` → `recompute()` and overwrote `synthResearchQuestion` and `#ciQuestionInput` inside the same tick before `vixen:editorial-synthesis` mounted; repaired by re-syncing accepted question state after `vixen:stage-salon-pair`, binding `vixen:editorial-synthesis` early, and tracking latest active edition pointer for `vixen:foundry-ready` / `vixen:manifestos-ready`.
     - Late `renderWorksView()` in `vix-cyb.html` rebuilt `#worksListContainer.innerHTML`, wiping `[data-edition-spotlight]` attributes; repaired with a bounded `childList` `MutationObserver` re-applying spotlight badges cleanly without modifying `vix-cyb.html`.
- **Verified Live `vix-cyb.html` DOM State (`c0_live_browser_qualification_results.json`):**
  - On `seq 3` reload: `active_edition_id === "edition-0003-147ce8ae"`, `score_sha_dom === "3c33b404..."` (retained from `seq 2`), `fold_gain_css === "0.68184"` (retained from `seq 2`), `entrance_q === "“Browser Seq 3 Accepted Q”"` (accepted in `seq 3`), `salon_q === "Browser Seq 3 Accepted Q"`, `w2_spotlight === "true"` (`seq 2`), `w4_spotlight === null` (`seq 3` held).
  - After live cross-tab rollback to `seq 1`: `active_edition_id === "edition-0001-28c30a4f"`, `score_sha_dom === "65c49844..."`.
  - After live rollback to `seq 0`: `active_edition_id === "edition-0000-baseline"`, `score_sha_dom === null`, `fold_gain_css === ""`.

### 2.3 Blocker 3 — Canonical Score Verification & Reviewed-Candidate Binding

`verifyEditionComputationalScore` now delegates directly to `verifyNativeComputationalScore(score, revision)` from `podium-compose-gate.mjs` and additionally enforces exact binding between the verified Score object and the rehearsed candidate's `source_revision`, selected `work_ids`, `research_question`, and accepted consequences.

| Hostile Counterexample | Pre-C0 (`b27c766df`) | Post-C0 (`fcb52958c`) | Verified Environment |
| :--- | :--- | :--- | :--- |
| Forged 64-hex digest (`'a'.repeat(64)`) with `computational_score: null` | **`MATERIALIZED` (BYPASS)** | **HELD:** `HELD_COMPUTATIONAL_SCORE_CONTENT_REQUIRED` | Node C0 suite + Live Chromium |
| Tampered Score payload (`empirical_replication_credit: 999`) with original digest | **`MATERIALIZED` (BYPASS)** | **HELD:** `HELD_COMPUTATIONAL_SCORE_DIGEST_INVALID` | Node C0 suite + Live Chromium |
| Tampered invariant freshly re-hashed to a matching SHA-256 (`authority_class` / `empirical_replication_credit` / `human_closure_required`) | Untested / Vulnerable | **HELD:** `HELD_COMPUTATIONAL_SCORE_INVARIANTS_INVALID` | Node C0 suite |
| Unreviewed swap of another valid, properly hashed Podium Score compiled for different works (`works[4,5]` swapped onto `works[0,1]` candidate) | **`MATERIALIZED` (BYPASS)** | **HELD:** `HELD_SCORE_CANDIDATE_BINDING_MISMATCH` | Node C0 suite + Live Chromium |
| Post-rehearsal mutation of rehearsed candidate before materialization | Vulnerable if digest unchecked | **HELD:** `HELD_REHEARSAL_CANDIDATE_MISMATCH` / `HELD_SCORE_CANDIDATE_BINDING_MISMATCH` | Node C0 suite |

---

## 3. Complete Verification Evidence Summary (Node & Live Chromium)

| Qualification Suite | Scope | Exact Observed Result | Notes & Pre-Existing Environment Limits |
| :--- | :--- | :--- | :--- |
| **Targeted Vixen C0 + Seventh-Fitting 5-Suite Run** (`vixen-c0-custody-refusal-score`, `vixen-podium-compose-score-custody`, `vixen-prelude-second-fitting-redpens`, `vixen-inquiry-lens-and-edition-wiring`, `vixen-seventh-fitting-interrogation` incl. all **4,096** selective-refusal masks) | Unit, custody, 4,096-mask acyclic refusal DAG, canonical Score, Inquiry Lens | **`19/19 PASS, 0 FAIL`** (`1` Playwright-in-Node browser hook skipped cleanly) | Zero regressions; `score_binding === 'BOUND_TO_VERIFIED_PODIUM_SCORE'` across all valid editions |
| **Full `npm run test:vixen:source`** | Entire non-browser Vixen source suite | **`450/475 PASS`** — **0 C0 regressions** | The `24` failing tests are strictly pre-existing Windows host limitations (`python` absent from Windows PATH for packaging scripts, Windows `EBUSY` temp-dir cleanup, and non-Vixen `encyclopedia-navigation` assertions) — identical to pre-C0 baseline |
| **Live Multi-Tab Chromium C0 Qualification** (`scratch/interrogation/c0_live_browser_qualification.mjs`) | Real Chromium serving `vix-cyb.html` & `human-podium.html` over loopback HTTP | **`overall_pass: true`** — `C0.1` (`0/10` lost updates, rollback race exclusive, no-lock fail-closed), `C0.2` (`seq 3` DOM hold fidelity + rollback `3 → 1 → 0`), `C0.3` (all 3 hostile browser counterexamples held) | Full receipt saved at `scratch/interrogation/c0_live_browser_qualification_results.json` |

### Remaining Browser-Local vs. Host-Authenticated Authority Boundary (Explicitly Maintained)

C0 closes browser-local concurrency, DOM projection fidelity, and canonical Score verification without falsely inflating browser-local custody into host-authenticated or multi-device authority:
- **Browser-local custody (`vixen-opera-edition.mjs`):** Protected by same-origin Web Locks (`navigator.locks`), `localStorage` readback, canonical SHA-256 Score verification, and explicit `operatorGesture` rehearsal receipts. It remains **single-browser-profile, single-origin, client-local state** — NOT cross-device durable custody, NOT cryptographic user identity authentication, and NOT production server authorization.
- **Host-authenticated / independently verified Compose Gate & Neon OIDC custody:** Remains a distinct authority class governed by server/host verification and explicit human release closure.

---

## 4. Formal Crosswalk & Release-Route Corrections (Preserving Prior Reports Untouched)

Per Sections II, IV, V, VI, and VIII of the commission, all three prior investigative reports are preserved verbatim without retroactive editing. The following four formal corrections supersede the corresponding statements in [vixen_mathematical_inheritance_and_successor_direction.md](vixen_mathematical_inheritance_and_successor_direction.md):

### 4.1 Mathematical Correction — Ash Keep Pairwise Moiré (`ash-keep-moire.js`) vs. Stretch 6 (`ash-keep-higher-order-interference.js`)

In Section 4 of the prior report, Eq. (1) wrote $M_{ij}^{R}$ using a signed inclusion–exclusion notation matching Stretch 6. Direct inspection of `app/engine/ash-keep-moire.js` (lines 161–209) establishes that **Ash Keep Pairwise Moiré is NOT signed inclusion–exclusion**:

1. **Structural Components** (`node_ids`, `relationship_ids`, `room_bridge_ids`, `hypothesis_ids`, `next_action_ids`) use **emergent structural set difference**:
   $$R_{\text{emergent}}(H; P_i, P_j) = R(H + P_i + P_j) \setminus \Big(R(H) \cup R(H + P_i) \cup R(H + P_j)\Big)$$
2. **Scalar Millipoints** (`chronology_millipoints`, `source_style_linkage_millipoints`) use **positive scalar excess over the strongest baseline or singleton**:
   $$\Delta s^{+}(H; P_i, P_j) = \max\!\Big(0,\; s(H + P_i + P_j) - \max\!\big(s(H),\, s(H + P_i),\, s(H + P_j)\big)\Big)$$
3. **Distinct Operator in Stretch 6 (`app/engine/ash-keep-higher-order-interference.js`):** Stretch 6 is the module that computes exact **signed alternating inclusion–exclusion** over all $2^k$ subsets ($k \le 6$):
   $$\Delta_{\text{IE}}(D) = \sum_{S \subseteq D} (-1)^{|D| - |S|} f(S)$$
   which distinguishes positive synergy (`+3`), negative subadditive redundancy (`-4`), and exact additive null (`0`).

**Architectural consequence:** Pairwise Moiré (`ash-keep-moire.js`) detects *new qualitative structural elements and positive excess above the strongest single source* (non-negative), whereas Stretch 6 (`ash-keep-higher-order-interference.js`) detects *signed multi-way synergy vs. redundancy* across complete $2^k$ subset lattices ($k \le 6$). They are complementary operators, not identical formulas.

### 4.2 Bounded Synthetic-Fixture Residue Interpretation

All `E1` residue witnesses (`+220` chronology millipoints in Pairwise Moiré; `+3` synergy, `-4` cloned-source redundancy, `0` additive null in Stretch 6) were computed on **constructed synthetic fixtures verifying exact arithmetic mechanics**, NOT on empirical Vixen corpus measurements. They prove operator soundness and distinguish LOO from exact inclusion–exclusion; they confer **zero** empirical evidence about the 39 Vixen Works.

### 4.3 Explicit Requirement-by-Requirement Inheritance Rubric (Replacing Provisional "70–80% Coverage")

The prior report's headline phrase "roughly 70–80% coverage" is formally **withdrawn as an unsupported aggregate percentage** and replaced by the following explicit, verifiable **10-requirement engineering rubric** for Vixen's prospective constellation Salon:

| # | Prospective Vixen Constellation Requirement | Existing TD613 Module(s) | Status Class | Exact Missing / New Work Required in Vixen |
| :---: | :--- | :--- | :--- | :--- |
| **1** | 1×1 lexical alignment & directional asymmetry | `vixen-bias-grain.mjs` | **Direct Reuse** | None for single pairs; needs pair-set orchestration for $N > 2$. |
| **2** | Domain-agnostic counterfactual null-collapse stress test | `inquiry-lens-kernel.mjs` | **Direct Reuse** | Verified portable (Estuary Almanac); needs multi-stratum thread input adapter. |
| **3** | Typed pairwise emergent structural recovery & 8-state missingness | `ash-keep-moire.js` | **Adaptable Core Math (Isolated from Ash Custody)** | Needs Vixen constellation adapter mapping Work pairs + non-lexical claims into observations without importing Ash operational custody. |
| **4** | Signed higher-order synergy vs. redundancy ($k \le 6$) | `ash-keep-higher-order-interference.js` | **Adaptable Core Math** | Needs Vixen subset-observation extractor and explicit UI framing for `k ≤ 6` cap. |
| **5** | Ordered sequence / route-history sensitivity | `ash-keep-ordered-route-sequence.js` | **Adaptable Core Math** | Needs Salon rehearsal-sequence serialization adapter. |
| **6** | Typed epistemic deficit & candidate-probe stability targeting | `aperture-v32-typed-epistemic-deficit.js` + Track 2 `exp-rehab-r1` | **Blocked Until Aperture Rehab Adopted** | Track 2 repaired `nullity ≥ 2`, SPD whitening, and Patch Bay in standalone `exp-rehab-r1`; Vixen requires upstream Adoption or explicit bounded adapter after Emergence HQ review. |
| **7** | Shared-layer relaxation & coupled strata diagnostics | `aperture-v31-shared-layer.js`, `aperture-v31-registry-dynamics.js`, `dome-art-lattice.js` | **Adaptable Auxiliary Diagnostics** | Needs non-scalar visual/diagnostic wiring; **does not** detect observation-vector gluing contradictions (`S09`) without a data-residual check. |
| **8** | External Scholarship Library & non-Work staging (`C1`) | *None in Vixen* | **Net-New Authoring** | Must build read-only curated external-anchor manifest, `VixenInvestigationState`, and strict non-mutation membrane keeping canonical 39-Work census untouched. |
| **9** | Non-lexical strata (formal negation, structural analogy, observation-vector gluing residual) | *Not present as textual extractors* | **Net-New Authoring / Human-Authored Structural Annotations** | Cannot be fabricated by regex or lexical overlap; requires explicit structured claim/operator strata or future reviewed tooling. |
| **10** | Multi-object Composer generalization ($N \ge 2$), Couture visual integration (`C3`), & Persistent Companion (`C4`) | `vixen-podium-composer.mjs` (currently hard-capped at `2` works), `vixen-opaline-couture-rgi14.mjs`, `vixen-beat-radiometry-rgi15.mjs` | **Major Vixen Re-Architecture** | Hard-coded pair assumptions in Composer, Score schema, and Salon UI must be cleanly generalized without violating `OPERAHOUSE ≠ OPERA ≠ PERFORMER`. |

**Rubric Tally (Replacing Unsubstantiated Percentages):** `2` Direct Reuse · `4` Adaptable Existing TD613 Core Math (1 contingent on Aperture rehab) · `1` Adaptable Auxiliary · `3` Net-New Vixen Architecture/Authoring Layers.

### 4.4 Release-Route Correction — PR `#1730` / Issue `#1744` vs. Issue `#405`

Section 1.4 of the prior report referenced Issue `#405` (`/td613-vercel-release PRODUCTION <commit>`) at the end of Vixen qualification. **Formal correction:**
- **Vixen Cybernetics preview qualification and preview deployment are governed exclusively by PR `#1730` and Issue `#1744`**, NOT by Issue `#405` (which governs TD613 production releases of `main` after separate production merge governance).
- No remote push, PR `#1730` update, Issue `#1744` gesture, Issue `#405` gesture, or `PREPARE` action has been executed.

---

## 5. Confirmed Successor Direction & Strict Authority Firebreak (Sections IV–IX)

1. **Preserved Deliverables Confirmed Intact:**
   - `<LOCAL_WORKTREE>/vixen-pr1730-frontispiece`: Clean at `fcb52958c` (`HEAD~1 = b27c766df`, `HEAD~2 = ac4e6d2ce`).
   - Preserved portable kits untouched: `Estuary_Almanac_Independent_Realization_Kit` (`.zip` SHA-256 `8b8a86ff...`) and `Vixen_Comparative_Couture_Studio_Kit` (`.zip` SHA-256 `a584480f...`).
   - All three prior investigative reports preserved untouched.
2. **Confirmed Phased Sequencing (Holding Strictly at Rest Until Next Explicit Human Authorization):**
   - **C0 (Complete Locally at `fcb52958c`):** Ready for human aesthetic & engineering review before any push to PR `#1730` or Issue `#1744` qualification.
   - **C1 (Reserved):** Read-only External Scholarship Library + `VixenInvestigationState` membrane without altering the canonical 39-Work census.
   - **C2 (Reserved):** Constellation Salon (`N ≥ 2` pairing, Ash Keep Pairwise Moiré + Stretch 6 `k ≤ 6` adapters, and Aperture rehabilitated targeting once Emergence HQ adjudicates Track 2).
   - **C3 (Reserved):** Couture & visual register synthesis awaiting human adjudication of Comparative Couture Studio Modes 1–7, RGI14 Opaline live restoration, and default Ornament Register.
   - **C4 (Reserved):** Persistent research companion strictly gated behind explicit human architecture authorization and provider custody law.
3. **Protected Jurisdictions Untouched:** Zero edits to canonical `app/aperture/`, `app/engine/aperture-*`, Ash Keep operational custody, Western Horizon, protected Flight, or external TD613 repositories.

OPERAHOUSE ≠ OPERA ≠ PERFORMER

⟐
