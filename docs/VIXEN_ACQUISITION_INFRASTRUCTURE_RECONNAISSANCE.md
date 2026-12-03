# VIXEN CYBERNETICS · ACQUISITION INFRASTRUCTURE RECONNAISSANCE REPORT

> **Scope**: Pure architectural reconnaissance and evidence gathering across the existing **Wendbine Atelier**, **SignalRupture Canon (SRC) Atelier**, **EMSTD613 Lineage**, and **Seven-Estate G6 Podium Host-Return** infrastructures.  
> **Boundary**: This report implements **zero** new ingestion code and creates **no** third acquisition stack. It prepares grounded evidence for the forthcoming independent Dollhouse Design inquiry (*The Untranslatable Manuscript*) and future lawful Podium encounters.  
> **Authority**: `OPERAHOUSE ≠ OPERA ≠ PERFORMER` · `empirical_credit: 0` · `release_authority: false` · `human_closure: RESERVED`.

---

## 1. GitHub Issue Sync Gate Inventory (Active Legacy vs. Sync V2 Migration)

| Gate Issue | Atelier / Scope | Status | Active Listener / Command | Custody & Authority Boundary |
|---|---|---|---|---|
| **#758** (`TD613 SRC Sync Gate`) | SRC Atelier (Zenodo delta only) | **OPEN / ACTIVE LEGACY** | `.github/workflows/vercel-relock-safety.yml` (`src-zenodo-sync`, lines 108–360) · `/src-zenodo-sync ATELIER` | Authorizes **one bounded public-Zenodo delta sync** into live-post-seal custody (PR #731); returns `DORMANT`. Covers Zenodo only — does **not** cover Academia, Medium, Substack, or general DOI. |
| **#1308** (`Wendbine Atelier Sync Gate`) | Wendbine Atelier (Reddit / archival snapshots) | **OPEN / DORMANT LEGACY** | `.github/workflows/vercel-relock-safety.yml` (lines 365–555) · `/wendbine-sync ATELIER` | Authorizes **one bounded public-source discovery & capture pass** on `research/wendbine-public-atelier-sync-20260913` (PR #1134) + encrypted private source handoff; returns `DORMANT`. |
| **#1309** (`Wendbine Manual Sync Gate`) | Wendbine (duplicate) | **CLOSED / SUPERSEDED** | Superseded → `#1676` | Retained strictly as historical witness. |
| **#1674** (`Three-Atelier Sync V2 Migration`) | Cross-Atelier parent architecture | **OPEN / SUPERSESSION CANDIDATE** | Umbrella contract (no live ingestion authorized) | Defines the unified *operator-local inbox → source-bound staging → readback & query → native research review* contract across SRC, Wendbine, and EMSTD613. |
| **#1675** (`SRC Sync V2`) | SRC: operator inbox + Zenodo / DOI / Academia / Medium / Substack | **OPEN / DORMANT CANDIDATE** | Supersedes `#758` once accepted · drop path: `packages/dome_world_exact/fixtures/a15-r0/SRC/07-OPERATOR-INBOX/` | Requires per-provider verified adapter, lawful accessibility, version/edition/manifestation identity, and explicit negative states; refuses paywalled/auth-required body scraping without authority. |
| **#1676** (`Wendbine Sync V2`) | Wendbine: Reddit history + local historical captures inbox | **OPEN / DORMANT CANDIDATE** | Supersedes `#1308`/`#1309` once accepted · drop path: `packages/dome_world_exact/fixtures/a15-r0/WENDBINE/07-OPERATOR-INBOX/` | Preserves `2,767` observed source IDs / `3,473` capture observations (PR #1669); distinguishes archived observation ≠ first publication ≠ current Reddit state; never republishes private third-party bodies. |
| **#1677** (`EMSTD613 LINEAGE Sync V2`) | Em / Vixen: operator-local PDF/MD/text inbox | **OPEN / DORMANT CANDIDATE** | First dedicated Em gate · drop path: `packages/dome_world_exact/fixtures/a15-r0/EMSTD613/07-OPERATOR-INBOX/` | Keeps public Git record source-free; hashes into out-of-Git custody; holds unsupported/ambiguous formats; enforces human gate for Work identity (`source file ≠ manifestation ≠ Work`). |

---

## 2. Actual Executable Operations & Ownership Map

### A. SRC Atelier (SignalRupture Canon)
- **Live Sync Operator Script**: `scripts/src-zenodo-operator-sync.py` (invoked by `vercel-relock-safety.yml` on `#758` after owner-provenance + `performed_via_github_app == null` verification).
- **Native Atelier Tools (`packages/dome_world_exact/fixtures/a15-r0/SRC/99-ADMIN/`)**:
  - Acquisition / Discovery: `acquire-public-zenodo.ps1`, `sync-public-zenodo.ps1`, `discover-post-seal-zenodo.py`, `analyze-august-zenodo-burst.py`.
  - Validation & Custody: `validate-vault.ps1`, `validate-phase2.py`, `RIGHTS_AND_ATTRIBUTION.md`, `ARCHIVAL_STRATEGY.md`.
  - Native Query / Traversal (Read-Only): `srcctl.py`, `srcquery.py`, `src-native-text-search-v1.py`, `src-evidence-rabbit-hole-v1.py`, `src-research-journey-v1.py`, `native-semantic-search-v1.py`.
- **Host Bridge into Vixen Podium**: `scripts/vixen-podium-native-adapters.mjs` (`SRC_ATELIER`: `src_verified_vixen_work_pair`, `src_verified_vixen_original_projective_differential`, `src_verified_vixen_original_typed_traversal`, `src_verified_vixen_original_phase2`). Strictly host-authorized, read-only, zero corpus crossover.

### B. Wendbine Atelier
- **Live & Local Capture Executables (`scripts/`)**:
  - `wendbine-local-capture-intake-v1.py` — ingests operator-local historical captures into structured private/public custody.
  - `wendbine-bitemporal-capture-v1.py` — preserves observation time vs. publication time (`archived observation ≠ first publication ≠ current Reddit state`).
  - `wendbine-archive-discover-source-ids-v1.py`, `wendbine-manifest-id-hydrator-v1.py`, `wendbine-observed-url-index-v1.py`, `wendbine-search-batch-recovery-v1.py` — source-ID discovery, URL indexing, and batch recovery across archival Reddit snapshots.
  - `wendbine-source-coverage-adjudicator-v1.py`, `wendbine-live-research-index-v1.py`, `wendbine-evidence-routes-v1.py` — coverage adjudication (explicitly marking pre-2025 gaps as unresolved) and read-only research routing.
- **Host Bridge into Vixen Podium**: `scripts/vixen-wendbine-method-transfer.mjs` (computes Wendbine methods on SHA-verified Vixen derivatives without importing Wendbine bodies).

### C. Existing Podium Prospective Intake & Rights Matrix (`scripts/vixen-g6-research-return.mjs`)
- Already defines `G6_PROVIDER_BOUNDARIES` and `createG6ResearchCart` + `createG6HostReadReturn`:
  - **Explicitly distinguishes introducing a reference from acquiring its contents**: adding a candidate to the G6 noncanonical research cart (`REDDIT`, `DOI`, `ZENODO`, `ACADEMIA`, `MEDIUM`, `SUBSTACK`, `OPERATOR_LOCAL`) sets `canonical_work_id: null`, `body_rights_state: 'HELD_RIGHTS_AND_SOURCE_READBACK'`, `source_body_exported: false`, `provider_sync: false`.
  - **In-band claims refused**: caller-supplied `selectedByHuman: true` has zero authority; an independent host-injected `verifyHumanSelection` proof and session `clockToken` (`session_id`, `generation`, `permission_epoch`, `role`, `read_only`, `authorized`) are required.
  - **Browser egress firewall**: `summarizePublicResult()` strips raw bodies, private file paths, and untrusted strings, returning only bounded typed identifiers and counts (`source_bodies_included: false`).

---

## 3. Provider Capability, Rights & Modality Matrix

| Provider / Source | Current Executable Capability | Auth & Permission Boundary | Reference vs. Content Acquisition | Deficiencies & Modality Limitations |
|---|---|---|---|---|
| **Zenodo** | **Executable** (`src-zenodo-operator-sync.py`, `acquire-public-zenodo.ps1`, `discover-post-seal-zenodo.py`) | Public API metadata/files; gated by `#758` (`performed_via_github_app == null` operator gesture) | Resolves DOI/record metadata AND downloads public PDF/archive payloads with SHA-256 verification | Single-platform only; PDF text extraction loses math/diagrams/tables; multi-version Zenodo concepts require explicit version pinning. |
| **DOI / Crossref** | **Reference-only** (`G6_PROVIDER_BOUNDARIES.DOI: REFERENCE_ONLY`) | Public resolver metadata only; full text frequently behind publisher paywalls | Introducing a DOI records a reference; **does not** acquire full-text content | Paywalled PDFs/HTML must stay `HELD_RIGHTS_AND_SOURCE_READBACK` unless open-access license & exact bytes are independently verified. |
| **Reddit / Archival Snapshots** | **Executable** (`wendbine-bitemporal-capture-v1.py`, `wendbine-local-capture-intake-v1.py`, `wendbine-archive-discover-source-ids-v1.py`) | Gated by `#1308` / `#1676`; public Git carries IDs/hashes only; bodies stay in encrypted/local custody | Strictly separates `ARCHIVE_CLAIM_ONLY` metadata from local verified capture bodies | Pre-2025 coverage gaps; deleted/edited posts; title-only or removed media must never become fabricated text; third-party body republication prohibited. |
| **Academia / Medium / Substack** | **Unimplemented as live fetchers** (declared in `#1675` & `G6_PROVIDER_BOUNDARIES`) | Auth-wall / paywall / anti-bot gates (`HELD_RIGHTS_AND_SOURCE_READBACK`) | Currently reference-registration only; no live authenticated scraper exists (and paywall bypass is prohibited) | Dynamic JS rendering, paywalls, embedded audio/images/footnotes; operator-local capture drop (`07-OPERATOR-INBOX/`) is the lawful path when operator holds rights. |
| **Operator-Local Upload (`OPERATOR_LOCAL`)** | **Partially executable** (`wendbine-local-capture-intake-v1.py`, `scripts/encyclopedia-intake.cjs`, `07-OPERATOR-INBOX/` specs in `#1675–#1677`) | `HELD_PRIVATE` / `PRIVATE_ONLY_NO_BROWSER_EGRESS` unless explicitly cleared for local session or preview cohort | Copies exact bytes, computes SHA-256, extracts supported text (`md`/`txt`/`pdf`), holds unsupported formats | No unified modality-preserving IR yet for Word/RTF/HTML/raster/SVG/math/AV; PDF extraction flattens structure (see `VIXEN_MODALITY_PRESERVING_REPRESENTATION_HANDOFF.md`). |
| **Existing Vixen Works (`BASELINE_32` + `BATCH_B_7`)** | **Executable** (`corpus-experiment-a.mjs`, `vixen-bias-grain-loom.mjs`) | Preview-authorized Experiment-A shards (`part1–part3`) with SHA-256 verification | Direct verified readback with exact UTF-8 byte & char-span passage slicing | 8 Human Identity Gates remain unadjudicated; `.pdf` bodies are extracted text derivatives with held binaries. |

---

## 4. Architectural Verdict: Reusing Existing Lanes Without a Third Acquisition Stack

**Finding**: The Podium does **not** require a third independent acquisition stack. The four Podium performer gestures map cleanly onto **existing, already-governed components**:

1. **Select an Existing Work + Optional Scope (passage / line / char range / page)** → Already supported natively by `corpus-experiment-a.mjs` (`sliceByUtf8ByteOffset`, `loadExperimentABodyBySourceId`) and `vixen-bias-grain-loom.mjs` (`BG-03`/`BG-04` strict manifestation validation & exact passage coordinates).
2. **Introduce a URL or DOI** → Reuse `createG6ResearchCart` (`scripts/vixen-g6-research-return.mjs`) as the **Reference-Introduction Membrane**: immediately registers the typed reference with `canonical_work_id: null` and `body_rights_state: 'HELD_RIGHTS_AND_SOURCE_READBACK'`. Actual content acquisition delegates strictly to the existing per-provider Sync V2 host lane (`#1675` Zenodo/DOI/Academia/Medium/Substack or `#1676` Wendbine/Reddit) only after an explicit operator gesture and lawful-access check.
3. **Upload a Local Research Object** → Reuse the **Sync V2 `07-OPERATOR-INBOX/` staging pattern** (`#1674–#1677`) paired with `encyclopedia-intake.cjs` / `wendbine-local-capture-intake-v1.py` byte-hashing: hash raw binary bytes first (`original_binary_sha256`), separate any extracted text derivative (`extracted_derivative_sha256`), keep private/local bytes out of public Git and browser egress unless explicitly authorized, and hold unfamiliar/unsupported formats (`HELD_UNSUPPORTED_MODALITY`) pending the Dollhouse *Untranslatable Manuscript* IR specification.

**Key Architectural Gaps to Hand Off to *The Untranslatable Manuscript* (Dollhouse Commission)**:
- No shared typed-IR normalization layer across non-prose modalities (PDF equations/figures, Word/RTF, HTML/Substack embeds, raster/SVG, audiovisual, tabular/math datasets).
- No unified encounter-scope coordinate grammar (chapter / page / bounding-box / timestamp / char-span) across heterogeneous formats.
- Sync V2 issues `#1674–#1677` remain `DORMANT / SUPERSESSION CANDIDATE` — legacy `#758` and `#1308` are the only live workflow listeners today.

Human closure RESERVED. Olúgbohùn. 𝌋‌⟐
