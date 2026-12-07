# Architectural Dependency Graph & Feasible Developmental Sequencing Options

**Custody Posture:** Architectural dependency & governance analysis ONLY — zero execution of merges, pushes, installations, `#1744` preview gestures, or `#405` production gestures. **Does not waive, reinterpret, or execute the Issue `#1744` preview release gate.**

---

## 1. Strict Classification of Four Distinct Dependency Types

Conflating technical prerequisites with governance preferences creates false bottlenecks and monolithic rewrites. Every edge below is tagged with its actual class:

- **`HARD_TECHNICAL`:** Workstream B literally imports, executes against, or structurally depends on code/schemas produced by Workstream A.
- **`GOVERNANCE_GATE`:** Independent human review, exact-head remote CI, or operator-gesture release law (Issue `#1744`, Issue `#405`, PR merge approval).
- **`OPERATOR_SEQUENCE_PREFERENCE`:** Human operator's stated strategic ordering (e.g., completing Dollhouse rehabilitation before substantive Vixen reentry so rehabilitated Dollhouse specialists guide Vixen `C1–C3`).
- **`INTELLECTUAL_DESIRABILITY`:** Enriching cross-pollination that improves quality without creating a hard build or runtime dependency.

---

## 2. Twelve-Workstream Architectural Dependency Matrix

| ID | Workstream | Hard Technical Prerequisites | Governance Gates | Can Run In Parallel With |
|---|---|---|---|---|
| `W01` | **Permanent Research Accession PR** (`research/geometry-of-acquisition-atlas-accession`) | **None** (pure `docs/atlas/geometry-of-acquisition/` + 4 narrow doc pointers on `main` `414ebaf82`) | Exact-head PR CI + Human merge authorization | **ALL** other workstreams (`W02–W12`) — zero runtime coupling! |
| `W02` | **Aperture Canonical Succession (`PR #1824`, `cb9808327`)** | **None** (`0` behind `main`, `MERGEABLE / CLEAN`, `4/4` CI GREEN) | Human merge authorization (Territory I foundation) | `W01`, `W07` (`C0` remote CI) |
| `W03` | **Dollhouse Audit Rehabilitation (Territory I completion + Territory III TBD)** | `W02` merged on `main` (for Territory I root-bound `v3.3-alpha` canonical audit); Territory III awaits operator disclosure | Human commission + exact-head CI + merge | `W01`, `W04` (once scoped), `W07` |
| `W04` | **Dollhouse Design Rehabilitation (Territory II — Generative Planning)** | **None technically on `W02`** (can begin conception/specification immediately upon operator commission; optional `mathematical_premise` link to `W05`) | Separate operator commission + exact-head CI + merge | `W01`, `W02`, `W03` (bounded interfaces), `W05` (scoping) |
| `W05` | **Prospective Atlas Reciprocal Inheritance (Territory IV)** | **`W02` merged** (`atlas-mathematical-engine.js:28` already imports `computeMatrixSvd` from `aperture-v32-typed-epistemic-deficit.js`; Territory IV evaluates `A-04` compatibility with upgraded `v3.3-alpha` `computeMatrixSvd` and prevents duplicating research SVD copies into canonical `app/engine/`) | Separate operator commission + `ATLAS-01..05` closure + merge | `W04` (separate qualification), `W07`, `W08` |
| `W06` | **Native Skill Qualification & Host Installation** | Target Dollhouse PRs (`W02`, `W03`, `W04`, and optionally `W05`) merged on `main` | Explicit human installation + live native Antigravity/ChatGPT host invocation witnessing (`SOURCE RECOVERABILITY ≠ NATIVE SKILL INSTALLATION`) | `W07` (`C0` qualification) |
| `W07` | **Vixen `C0` Integration (`fcb52958c` → PR `#1730`)** | **None technically** (`fcb52958c` is already built and locally verified; requires push + remote Linux CI; optional merge of `main` `414ebaf82` is clean) | Human push authorization + exact-head Linux `Vixen source-bound engineering qualification` CI | `W01`, `W02`, `W03`, `W04`, `W05` |
| `W08` | **Vixen `C1` (`VixenInvestigationState` + Persistent Podium Companion + External Scholarship + Mode 2 Packet)** | **`W07` (`C0`)** as clean edition-custody baseline (no hard technical dependency on `W02` or `W05`!) | Human `C1` commission (`V-Q3` external scholarship policy); **`OPERATOR_SEQUENCE_PREFERENCE`:** after Dollhouse rehabilitation (`W06`) | `W05` (technically independent) |
| `W09` | **Vixen `C2` (Constellation Salon + Higher-Order Adapters + Synthesis Centerpiece)** | **`W08` (`C1`)** (`VixenInvestigationState` + Typed Material Register); **`W02` merged** (for canonical Aperture `v3.3-alpha` adapter); respects `OBJ-01` & `OBJ-02` | Human `C2` commission (`V-Q4` mathematical scope) | `W05` (if `C2` uses `v3.3-alpha` only and defers Atlas companion) |
| `W10` | **Vixen `C3` (Computational Couture `VixenCouturePipeline` + `OFCP` Auditions + Entrance)** | **`W08` (`C1`)** (Persistent Companion geometry & state tokens); pairs closely with `W09` (`C2` Synthesis Centerpiece) | Human aesthetic adjudication of Couture Modes 1–7 & Ornament Register (`V-Q1`) | Can prototype optical tokens alongside `W09` |
| `W11` | **Vixen `C4` (Optional Resident Instrument-Mediated Provider Collaboration)** | **`W08` (`C1`)** (Mode 2 typed proposal contract & *La Répétition Générale* fail-closed staging) | Strictly optional; separate human provider-custody authorization | Completely deferred until explicitly authorized |
| `W12` | **Issue `#1744` Operator-Gesture Preview Gate (Preview-Only)** | Exact-head `.github/workflows/td613-ci.yml` GREEN (≥ 5 successful non-skipped jobs + 5 named witnesses in `Vixen source-bound engineering qualification` verified by `verify-vixen-preview-qualification.mjs`) | Two-step Issue `#1744` (or PR `#1730`) procedure: `/td613-vixen-preview PREPARE <SHA>` → operator review → separate owner-authorized `/td613-vixen-preview DEPLOY <SHA> <PREPARE_RUN_ID>` (preview-only; see `docs/vixen-preview-operator-handoff.md`); **operates independently across `C0–C4`** | Orthogonal governance gate (never waived or absorbed into `C4`) |

---

## 3. Reconciling `#1744` Next-Preview-Release Prerequisite vs. Dollhouse-Before-Vixen Reentry

Two valid operator commitments currently sit side by side:
1. **Prior Vixen `C0` Governance Posture:** `fcb52958c` (`C0`) is already locally complete and addresses all pre-integration Seventh Fitting blockers, sitting 13 commits ahead of the live Issue `#1744` preview (`45a696edb9`, `2026-12-04`). Pushing & releasing `C0` via Issue `#1744` would deliver an updated live preview quickly and establish a clean remote Linux CI baseline before any `C1–C3` work starts.
2. **Subsequent Operator Preference (Dollhouse Rehabilitation Before Substantive Vixen Reentry):** Rehabilitating Dollhouse first (Territories I, II, III — and optionally evaluating IV) ensures that when substantive Vixen architecture (`C1`, `C2`, `C3`) begins, the newly rehabilitated **Dollhouse Design** (participating in genuine creative planning!) and **Dollhouse Audit** (carrying Aperture `v3.3-alpha` and Territory III repairs) are actually installed and operative to co-architect Vixen!

**Critical Discovery:** There is **zero technical conflict** between these two commitments because **`C0` (`fcb52958c`) is already-written stabilization work**, whereas **`C1–C3` is substantive Vixen reentry**! Three clean, non-monolithic sequencing options follow directly:

### Option A — Three-PR Succession Foundation First, Then Parallel `C0` Preview & Dollhouse Rehabilitation *(Recommended for Cleanest Risk Isolation)*
Following the recommended subsequent engineering architecture (see [`PR1825_PR1824_INTEGRATION_ASSESSMENT.md`](PR1825_PR1824_INTEGRATION_ASSESSMENT.md)):
1. **Stage 0 (Immediate Human Decisions — Distinct PRs `#1825` & `#1824`):** Review & authorize merge of **PR `#1825`** (`W01`, permanent research accession) and **PR `#1824`** (`W02`, qualified Aperture `v3.3-alpha` canonical succession & Territory I foundation — `0` behind `main`, `git merge-tree` exit `0` clean against PR `#1825`). *(Zero transfer of PR `#1825` contents onto PR `#1824` or PR `#1730`.)*
2. **Stage 1 (Two Safe Parallel Tracks):**
   - *Track 1 (Bounded `C0` Closure):* When authorized, push already-completed Vixen `C0` (`fcb52958c`) to PR `#1730`, run exact-head remote Linux CI (`.github/workflows/td613-ci.yml`), and optionally run Issue `#1744` two-step `PREPARE` → operator review → owner-authorized `DEPLOY` preview gating — **stopping strictly at `C0` without starting `C1–C3`**.
   - *Track 2 (Forthcoming Dedicated Dollhouse Rehabilitation PR from Qualified Canonical Baseline):* Under the separate forthcoming Dollhouse commission, open a **new dedicated PR** from the subsequently qualified canonical `main` baseline carrying Territories II & III (and any scoped Territory IV evaluation) together with integrated Territory I continuity and native host installation qualification (`W06`).
3. **Stage 2 (Substantive Vixen Reentry Guided by Rehabilitated Dollhouse):** Reconcile PR `#1730` cleanly with updated `main`, then open `C1` → `C2` + `C3` (with `C4` strictly optional).
- **Trade-off:** Preserves three clean PR jurisdictions, delivers verified `C0` preview early if desired, and strictly honors "no substantive Vixen `C1–C3` before Dollhouse rehabilitation."

### Option B — Strictly Sequential Dollhouse-First (Defer Even `C0` Push/Preview Until Dollhouse Installed)
1. Merge `W01` (PR `#1825`) and `W02` (PR `#1824`).
2. Hold Vixen `C0` (`fcb52958c`) local & unpushed while executing the new dedicated integrated Dollhouse rehabilitation PR (Territories II, III, integrated Territory I continuity, and optional IV) plus native host installation (`W06`).
3. Only after native Dollhouse host qualification passes, reconcile Vixen `C0` with `main`, push PR `#1730`, run remote Linux CI, execute two-step Issue `#1744` `PREPARE` / `DEPLOY` preview review if desired, and proceed into `C1–C3`.
- **Trade-off:** Maximum focus on Dollhouse without context-switching into `#1744` preview governance, at the cost of keeping `fcb52958c` unpushed and untested on remote Linux CI during Dollhouse rehabilitation.

### Option C — Four-Territory Integrated Dollhouse Program (Adding Prospective Territory IV Before Vixen `C2`)
- Preserves the same `W01` (`PR #1825`) + `W02` (`PR #1824`) baseline and **new dedicated Dollhouse rehabilitation PR** through Territories I–III and native host installation (`W06`), explicitly scoping **prospective Territory IV (Atlas Reciprocal Inheritance / Companion)** alongside or immediately after `W06` (or in parallel with Vixen `C1`) so that both canonical Aperture `v3.3-alpha` and any commissioned Atlas succession (`ATLAS-01..05` closed) are available on `main` before Vixen `C2` (Constellation Salon) begins.
- **Trade-off:** Avoids premature monolithic coupling (Territories I–III never wait on Territory IV, and Vixen `C1` never waits on Territory IV), while still letting Vixen `C2` benefit if Territory IV is authorized!

---

## 4. Explicit Human Decisions Required Before Next Implementation Stage

| Decision ID | Exact Human Decision Needed | Blocking Scope |
|---|---|---|
| **H-01** | Approve/merge **PR `#1825`** (`research/geometry-of-acquisition-atlas-accession`) and adjudicate both disclosed `REENTRY-02` custody tensions (`CUSTODY-TENSION-01` & `CUSTODY-TENSION-02` in `receipts/HYGIENE_AND_CUSTODY_RECEIPT.json`); note GitHub squash-merge lands only the sanitized successor tree onto `main` and **does not erase previously published Git or PR history** (`007657436` remains previously published Git history) | Canonical GitHub recoverability (`W01`) — does NOT block technical work |
| **H-02** | Approve/merge **PR `#1824`** (`cb9808327`, Aperture `v3.3-alpha` & Dollhouse Territory I foundation) | Canonical baseline for the forthcoming dedicated Dollhouse PR, Territory IV SVD audit, Vixen `C2` canonical Aperture import |
| **H-03** | Select **Sequencing Option A, B, or C** (specifically: whether to push/qualify Vixen `C0` `fcb52958c` on PR `#1730` + Issue `#1744` two-step `PREPARE` / `DEPLOY` in parallel with Dollhouse rehabilitation vs. hold until after Dollhouse, and whether prospective Territory IV is commissioned before `C2`) | PR `#1730` push, Issue `#1744` timing, and Territory IV placement |
| **H-04** | Issue the forthcoming Dollhouse commission scoping **Territory II** (Dollhouse Design), disclosing **Territory III** (Reserved), and authorizing the new dedicated rehabilitation PR from the qualified canonical baseline | Dedicated Dollhouse rehabilitation PR |
| **H-05** | Decide whether to authorize **Territory IV** (Atlas Reciprocal Inheritance / Portable Companion) on its own merits, and whether `ATLAS-01`–`ATLAS-05` serve as its entry contract | Prospective canonical Atlas succession |
| **H-06** | Adjudicate Vixen aesthetic & scoping questions (`V-Q1` Couture Modes 1–7 & Ornament Register; `V-Q3` External Scholarship curation policy for `C1`) prior to opening `C1`/`C3` | Vixen `C1` & `C3` commissions |

---

`RESEARCH CUSTODY ≠ RUNTIME INHERITANCE`  
`OPERAHOUSE ≠ OPERA ≠ PERFORMER`  
`𝌋‌⟐`
