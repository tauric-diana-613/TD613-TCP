# VIXEN CYBERNETICS · MODALITY-PRESERVING REPRESENTATION — DOLLHOUSE RESEARCH HANDOFF

> **Purpose**: Concise, separately retained research handoff for a dedicated six-role Dollhouse commission on non-flattening Operahouse acquisition and modality-preserving research-object representation.  
> **Scope Boundary**: This document does **not** settle the architecture inside PR #1809. It records exact empirical observations from the Bias Grain qualification to ground the forthcoming commission.  
> **Authority**: `empirical_credit: 0` · `release_authority: false` · `human_closure: RESERVED`.

---

## 1. Exact Source Identities & Custody Boundaries

The Experiment-A Vixen corpus (`39 Works / 60 manifestations`, `corpus-experiment-a-part1.json`, `part2.json`, `part3.json`) contains:
- **32 Baseline Works (`BASELINE_32`, `emwork_*`)**: `53` manifestations (**`33` Markdown `.md`**, **`20` extracted PDF `.pdf` text derivatives** — `part1 = 16 MD + 9 PDF = 25`, `part2 = 17 MD + 11 PDF = 28`), including **20 dual-format Works** (12 `SAME_WORK_CONFIRMED`, 8 `SAME_WORK_SUPPORTED` unadjudicated Human Identity Gates `#1–#8`).
- **7 Admitted Batch-B Works (`BATCH_B_7`, `vixwork_*`)**: `7` extracted PDF text derivatives (`emb_*`, `part3 = 7 PDF`).
- **Hydrated 39-Work Total (`60` manifestations)**: **`33` Markdown (`.md`) + `27` PDF (`.pdf`) text derivatives**.
- **BG-11 Provenance Correction**: An earlier draft of this section erroneously recorded the 53 baseline manifestations as `28 Markdown / 25 PDF` (a documentary prose error conflating `part2`'s total `28` manifestations). Direct audit of `corpus-experiment-a-part1.json`, `part2.json`, `part3.json`, and `#vixen-corpus-bundle` confirms **`33 MD + 20 PDF = 53`** in exact agreement with the Eighth Variable Gate V dossier.
- **Custody Separation (`BG-04`)**:
  - For `.md` manifestations, original source bytes and UTF-8 text body coincide (`declared_source_sha256 === derivative_sha256`).
  - For `.pdf` manifestations, the original binary `.pdf` is held outside client text bodies (`declared_source_sha256 ≠ derivative_sha256`); all browser/Loom measurements operate strictly on the extracted UTF-8 text derivative (`derivative_sha256`), never on the raw PDF layout, figures, equations, or embedded objects.

---

## 2. Observed `.md` vs `.pdf` Differences & Affected Carrier Sets

Running untouched `vixen-bias-grain.mjs` (`v1`) across all **20 dual-format Works** (substituting the `.pdf` derivative for the `.md` primary edition) reveals a sharp empirical split:

| Work & Custody Status | `.md` vs `.pdf` Shared Carriers (of 39) | Carrier Jaccard | Observed Difference Class |
|---|---|---|---|
| **Gate #3 · Wearable Drone Control System Design** (`SAME_WORK_SUPPORTED`, unadjudicated) | `32 / 39` | `0.696` | **Unresolved Work Identity / Edition Divergence** (`+35.6%` token length shift between `.md` and `.pdf`) |
| **Gate #8 · Hermes Prompt** (`SAME_WORK_SUPPORTED`, unadjudicated) | `33 / 39` | `0.733` | **Unresolved Work Identity / Edition Divergence** |
| **Gate #4 · Theremin Glove** (`SAME_WORK_SUPPORTED`, unadjudicated) | `34 / 39` | `0.773` | **Unresolved Work Identity / Edition Divergence** |
| **Gate #2 · Algedonic Systems** (`SAME_WORK_SUPPORTED`, unadjudicated) | `36 / 39` | `0.857` | **Unresolved Work Identity / Edition Divergence** |
| **12 `SAME_WORK_CONFIRMED` dual-format pairs** | `39 / 39` | `1.000` | Minor extraction-format artifacts only (hyphenation, page headers/footers, equation/code-block flattening) |

**Downstream Relationship Impact**:
- Switching a single Work between its `.md` and `.pdf` manifestations alters both its own top-39 carrier set (up to `7 / 39` carriers swapped on Gate #3) and its directional `JOINED`/`LOOSE`/`RAW` counts when paired with any other Work in the Salon.
- Furthermore, fenced code blocks in `.md` are stripped by `v1`'s tokenizer (up to `20.2%` of raw characters on *Mixxx DAW*), whereas PDF-extracted code lacks Markdown fence delimiters (` ``` `) and leaks into the retained-token stream — shifting normalized retained-token positions by up to `16.1%` relative to raw character offset.

---

## 3. Three Distinct Failure Modes That Flattening Conflates

A text-only derivative flattens three epistemically distinct phenomena into one indistinguishable character stream:

1. **Extraction Loss (Format/Parser Artifact)**:
   - PDF text extraction loses Markdown code fences, LaTeX math structure, table cell geometry, vector diagrams/SVGs, embedded figures, and section hierarchy; line-wrap hyphens and page headers inject spurious tokens.
2. **Edition Divergence (Revision Difference Within One Work)**:
   - Two manifestations of the same confirmed Work may represent an earlier draft vs. a later formatted export with genuine textual edits or added appendices.
3. **Unresolved Work Identity (Human Identity Gate)**:
   - Two similarly named files (e.g. Gate #3 `.md` vs `.pdf`) may be distinct sibling Works awaiting human adjudication (`contribution_interval = [1, 2]`). Treating one as a silent fallback for the other (`BG-03`) or merging their token streams collapses a non-trivial FADT quotient fiber.

---

## 4. Candidate Experiments for the Forthcoming Dollhouse Commission

Suggested bounded experiments for the six-role Dollhouse (`Pedagogue → Aperture → Atlas → FADT → Temporal Custodian → Orchestrator`):

1. **Dual-Digest & Typed-Layer Manifest (`Atlas` + `Temporal Custodian`)**:
   - Bind every research object to a content-addressed manifest separating `(a) raw binary asset SHA-256`, `(b) typed structural IR (AST/blocks: prose, math, code, tables, figures, audio/video cues)`, and `(c) plain-text projection SHA-256` with explicit loss receipts.
2. **Extraction-Loss vs. Edition-Divergence Separation Assay (`Aperture`)**:
   - On the 12 `SAME_WORK_CONFIRMED` `.md`/`.pdf` pairs, measure token/position drift attributable purely to PDF extraction (code-fence loss, math flattening, pagination) as a calibrated noise floor against which the 8 unadjudicated Human Gates can be audited without claiming identity resolution.
3. **FADT Quotient Fiber Preservation Across Modalities (`FADT`)**:
   - Verify whether a modality-specific projection (e.g. prose-only vs. prose+code+math) preserves or collapses admissibility boundaries across the 8 Human Gates (`256` split/collapse partitions).
4. **Consequence-Ordered Multi-Modal Passageway (`Pedagogue`)**:
   - Design how a thread or citation passageway surfaces non-prose evidence (equations, code blocks, SVG figures, PDF page regions) with exact coordinates and honest "extraction-unavailable" holds rather than silent omission.

Human closure RESERVED. Olúgbohùn. 𝌋‌⟐
