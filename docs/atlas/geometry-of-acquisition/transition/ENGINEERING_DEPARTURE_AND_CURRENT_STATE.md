# Historical Departure & Actual Engineering State Comparison

**Inspection Timestamp:** `2026-12-07T04:06Z` (read-only audit; zero mutation of any existing engineering estate)  
**Repository:** `tauric-diana-613/TD613-TCP`  
**Custody Law:** Earlier GREEN dispositions do **not** automatically extend to subsequent or unpushed heads.

---

## 1. Exact Current Identities & Worktree Cleanliness

| Estate / Branch | Local Worktree | Local HEAD | Remote HEAD (`origin`) | Working Tree | Merge-Base vs. `origin/main` | Divergence (`behind / ahead` vs. `origin/main`) |
|---|---|---|---|---|---|---|
| **Canonical `main`** | *(base for dedicated accession worktree)* | — | `414ebaf824eb58d0d173fc2acc0cf69ba14f9e50` | — | `414ebaf824eb58d0d173fc2acc0cf69ba14f9e50` | `0 / 0` |
| **Aperture `v3.3-alpha` & Dollhouse PR `#1824`** (`feat/aperture-v33-alpha-staging-candidate`) | `<LOCAL_WORKTREE>/aperture-v33-staging-candidate` | `cb9808327e410167c61bf41a52dd419306d3da66` | `cb9808327e410167c61bf41a52dd419306d3da66` | **CLEAN** (`0` modified/untracked) | `414ebaf824eb58d0d173fc2acc0cf69ba14f9e50` | **`0` behind / `4` ahead** |
| **Vixen `C0` Candidate** (`research/vixen-dual-estate-encyclopedia-20261108`, PR `#1730`) | `<LOCAL_WORKTREE>/vixen-pr1730-frontispiece` | `fcb52958c48c5aa8b00ea2f41459d2562e0b8834` | `45a696edb934486253783133f659d3fe4afded93` *(remote PR `#1730` HEAD — `13` commits behind local C0!)* | **CLEAN** (`0` modified/untracked) | `6a8ed0a24b206d3a1a9cd59ce3092e7e2ae9d60c` | **`23` behind / `1,340` ahead** |

---

## 2. Pull Request & Exact-Head CI Dispositions (Newly Observed)

### A. PR `#1824` — Aperture `v3.3-alpha` & Dollhouse Reciprocal Inheritance
- **URL:** `https://github.com/tauric-diana-613/TD613-TCP/pull/1824`
- **Title:** `Aperture v3.3-alpha — Canonical Succession & Bidirectional Synchronization Rehabilitation`
- **State:** `OPEN` (`isDraft: false`) · **`mergeable: MERGEABLE`** · **`mergeStateStatus: CLEAN`**
- **Base / Head:** `main` (`414ebaf82`) ← `feat/aperture-v33-alpha-staging-candidate` (`cb9808327e410167c61bf41a52dd419306d3da66`)
- **Zero Drift Confirmed:** `origin/main` has **not** advanced past `PR #1824`'s merge-base (`414ebaf82`).
- **Exact-Head Remote CI (`4 / 4` applicable jobs `SUCCESS`, `0` failures):**
  1. `Classify exact-head browser witness scope` — `SUCCESS`
  2. `Neon budget deployment ZIP startup` — `SUCCESS`
  3. `Static, constitutional, and release contracts` — `SUCCESS`
  4. `Offline Marrowline layout regression` — `SUCCESS`
- **Qualification Limits Preserved:** Remote CI proves exact-head repository contracts, standalone sync, and isolated Dollhouse/Aperture software suites. It does **not** constitute native Antigravity/ChatGPT host skill installation witnessing, Vercel production deployment, or merge authorization.

### B. PR `#1730` — Vixen Cybernetics Candidate (Remote vs. Local C0)
- **URL:** `https://github.com/tauric-diana-613/TD613-TCP/pull/1730`
- **Title:** `𝌋 Vixen · RGI10-B Theatre of Consequence · Glinda Cybergoth Opera & Experiment A Encyclopedia Candidate (DRAFT)`
- **State:** `OPEN` (`isDraft: false`) · `mergeable: UNKNOWN` · `mergeStateStatus: UNKNOWN`
- **Remote Head (`origin`):** `45a696edb934486253783133f659d3fe4afded93` (matches the last Issue `#1744` sealed preview release from `2026-12-04T01:45:48Z`, CI run `47244414142`, release workflow run `47244381214`).
- **Local Unpushed Ancestry on `<LOCAL_WORKTREE>/vixen-pr1730-frontispiece` (`13` commits ahead of remote `45a696edb9`, including a prior merge of `origin/main` at `6a8ed0a24`):**
  - `89d95b236` — Second Fitting foundation repairs
  - `81ca2aa32` — Mechanical redpens (`AF-04/05`, `SL-09`, `CH-04`, `WK-01/03/07/08`, `GC-06`, `OB-03`)
  - `ac4e6d2ce280bb4e15116901ea019ce4edabb429` — **Original Seventh Fitting** (preserved untouched)
  - `b27c766df9747b8a47955329f0066ef0efa579ca` — **Seventh-Fitting Interrogation Repairs** (`0/4096` leaks, `0/741` `RGI15` ULP fixes, preserved untouched)
  - `fcb52958c48c5aa8b00ea2f41459d2562e0b8834` — **Vixen `C0` Bounded Engineering Successor** (Web Locks CAS, non-baseline DOM hold fidelity, canonical Score verification)
- **Qualification Limit (Critical Distinction):** Local `C0` (`fcb52958c`) has passed targeted local Node suites (`19/19 PASS`) and live local multi-tab Chromium C0 qualification (`overall_pass: true`), but has **NOT** yet been pushed to PR `#1730` and therefore has **ZERO exact-head remote Linux CI qualification** (`Vixen source-bound engineering qualification` has NOT yet run on `fcb52958c`).

---

## 3. Changes on Canonical `main` Since Vixen's Last Sync (`6a8ed0a24` → `414ebaf82`)

Between Vixen's last merge-base with `main` (`6a8ed0a24`, PR `#1816` Vixen release notification contract repair) and current canonical `main` (`414ebaf82`), **7 PRs (`23` commits)** landed on `main`:

| PR | Merge Commit | Domain & Summary | Vixen / Dollhouse Reconciliation Impact |
|---:|---|---|---|
| `#1817` | `b63511711` | Marrowline native calligraphic progress & stalled-history exclusion | Low / Orthogonal (Marrowline provider ingress) |
| `#1818` | `6b5b295d3` | Carbon native calligraphy semantic throughput & specimen fixture | Low / Orthogonal (Marrowline) |
| `#1819` | `841bc8eae` | Carbon depriming: open-ended native authorship without morphology menus | Low / Orthogonal (Marrowline) |
| `#1820` | `bc0ae2f6d` | Marrowline authored stream runway & Vercel ceiling check | Low / Orthogonal (Marrowline) |
| `#1821` | `19c6b14d1` | Marrowline periodic history deconditioning & CI lane | Low / Orthogonal (Marrowline) |
| `#1822` | `2dfd09dd5` | Classic 79 tutorial gesture disposal before animation teardown | Low / Orthogonal (Classic 79 Loom) |
| `#1823` | `414ebaf82` | Marrowline sentence-case subtitle & historical placeholder retention | Low / Orthogonal (Marrowline) |

**Key Engineering Finding:** None of the 23 commits on `main` since `6a8ed0a24` modified `app/encyclopedia/`, `app/aperture/`, or canonical `app/engine/atlas-*` / `dollhouse-*` engines! Conflict risk when eventually reconciling Vixen PR `#1730` or merging PR `#1824` is minimal (`PR #1824` is literally `0` commits behind `main`).

---

## 4. Permanent Issue `#1744` Vixen Operator-Gesture Preview Gate Status (`REENTRY-01`)

- **Issue:** `#1744` (`https://github.com/tauric-diana-613/TD613-TCP/issues/1744`) — `OPEN`
- **Canonical Implementation Sources:** `docs/vixen-preview-operator-handoff.md`, `.github/workflows/vercel-relock-safety.yml` (jobs `vixen-preview-prepare` & `vixen-preview-deploy`), and `scripts/verify-vixen-preview-qualification.mjs`.
- **Established Preview Alias:** `https://td-613-tcp-git-research-vixen-du-4ba43a-tauric-diana-s-projects.vercel.app/encyclopedia/vix-cyb.html`
- **Production & Auto-Deploy Posture:** `production = UNTOUCHED`, `git_auto_deploy = disabled` (`vercel.json`: `"git": { "deploymentEnabled": false }`). Target project is pinned (`td-613-tcp`, `prj_Zb6g9tqAr5iJSAFWGU4u4lof6oF7`, scope `tauric-diana-s-projects`); Issue `#405` and production `main` remain strictly prohibited.

### A. Presently Operative Two-Step Procedure (Distinct `PREPARE` and `DEPLOY` Gestures)
1. **Phase A — `PREPARE` (Read-Only, Credential-Free, NEVER Deploys):**
   - Top-level comment on Issue `#1744` (canonical gate) or PR `#1730`: `/td613-vixen-preview PREPARE <CURRENT_40_CHARACTER_PR1730_HEAD_SHA>`
   - Runs `vixen-preview-prepare` (*Exact-source GitHub preflight — NO DEPLOY*). Verifies open/unmerged PR `#1730` on `research/vixen-dual-estate-encyclopedia-20261108` → `main`, exact-head GREEN `.github/workflows/td613-ci.yml` with **at least five successful non-skipped jobs** (Issue `#1744` standing rule) and all five required named machine witnesses inside `Vixen source-bound engineering qualification` verified by `scripts/verify-vixen-preview-qualification.mjs` (reading runner receipt `vixen-named-witnesses-<SHA>-<runId>-<attempt>` or consistent step records), closed `git.deploymentEnabled === false` lock, required Vixen assets, `npm ci`, and live PR `#1730` HEAD stability. Uploads `vixen-preview-prepared-<SHA>` (`receipt.txt` + `source-sha256.txt`) with `vercel_deployment=NOT_PERFORMED` and `operator_review=REQUIRED`.
2. **Phase B — Independent Operator Review:**
   - Operator reviews the exact commit SHA, exact-head CI run, `PREPARE` run ID (`8–20` digits), artifact/hash inventory, and Chromium/fidelity checks. Preparation, CI completion, and issue comments confer **zero** deployment authority.
3. **Phase C — Separate Owner-Authorized `DEPLOY` (Preview-Only Jurisdiction):**
   - Separate top-level comment posted exclusively by the repository owner (`github.event.comment.user.login == github.repository_owner`) on Issue `#1744` or PR `#1730`: `/td613-vixen-preview DEPLOY <REVIEWED_40_CHARACTER_PR1730_HEAD_SHA> <SUCCESSFUL_PREPARE_RUN_ID>`
   - Runs `vixen-preview-deploy` (*Verified Vixen preview*). Independently re-verifies the bound successful `PREPARE` run ID and non-expired `vixen-preview-prepared-<SHA>` artifact, live PR `#1730` HEAD match, exact-head `verify-vixen-preview-qualification.mjs`, immutable checkout, and closed Git auto-deploy lock; builds strictly `PREVIEW` on `td-613-tcp`, verifies Vercel `READY` and served source bytes (permitting at most one additive Vercel preview HTML span ≤ 1024 B when stripping recovers exact source bytes), rechecks PR HEAD and established alias, and reassigns **only** the established preview alias (holding the prior alias unchanged on any failure).

### B. Observed Historical Preview Release Record (Distinct from Presently Operative Two-Step Procedure)
- **Historical Timestamp & Commit:** `2026-12-04T01:45:48Z` · `45a696edb934486253783133f659d3fe4afded93`
- **Historical Gesture & Runs:** Executed via `/td613-vixen-preview RELEASE 45a696edb934486253783133f659d3fe4afded93` (exact-head CI run `47244414142`, release workflow run `47244381214`, immutable preview `https://td-613-46moceu82-tauric-diana-s-projects.vercel.app/encyclopedia/vix-cyb.html`). While `.github/workflows/vercel-relock-safety.yml` (lines 624–625 and 880–884) technically retains the combined `#1744` `RELEASE` trigger branch binding `PREPARE_RUN="$GITHUB_RUN_ID"`, that Dec 4 event is preserved strictly as a historical record and must **not** be documented or substituted for the presently operative two-step `PREPARE` → operator review → separate owner-authorized `DEPLOY` procedure.
- **Unexecuted Future Gate:** Promoting `fcb52958c` (or any subsequent `C0`/`C1` head) to the live Vixen preview requires explicit human push authorization to PR `#1730`, exact-head remote Linux CI on `.github/workflows/td613-ci.yml`, `PREPARE`, independent operator review, and a separate owner-authorized `DEPLOY` gesture. Zero gestures are executed by this accession.

---

## 5. Required Future Engineering Actions (Identified Only — Strictly Unexecuted)

1. **Research Accession PR (This Commission — Sole Authorized Mutation Lane):** Open dedicated branch `research/geometry-of-acquisition-atlas-accession` off `origin/main` (`414ebaf82`), qualify CI, and stop at human merge authorization.
2. **PR `#1824` Human Merge Decision:** Merge-ready (`MERGEABLE` / `CLEAN`, `0` behind `main`, `4/4` CI GREEN) awaiting explicit human merge authorization and subsequent native skill installation/host witnessing.
3. **Vixen `C0` (`fcb52958c`) Remote Qualification:** Push to PR `#1730` ONLY when authorized by the human operator; run full Linux `Vixen source-bound engineering qualification` CI on the exact head; evaluate Issue `#1744` preview release gate timing relative to Dollhouse rehabilitation.
4. **Main Reconciliation for Vixen Branch:** When authorized, merge current `main` (including PR `#1824` if merged first) into the Vixen branch cleanly so `C2` can consume canonical Aperture `v3.3-alpha` without divergence.

---

`OPERAHOUSE ≠ OPERA ≠ PERFORMER`  
`𝌋‌⟐`
