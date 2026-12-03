# THE BIAS GRAIN — Expanded Emergence HQ Handoff Review Dossier

**PR**: `https://github.com/tauric-diana-613/TD613-TCP/pull/1809` (`research/vixen-bias-grain-39works-20261202` → `research/vixen-dual-estate-encyclopedia-20261108`)  
**Scope**: Comprehensive technical, mathematical, visual, and custody review covering all six deliverables for human artistic & scientific adjudication.  
**Governance Boundary**: `OPERAHOUSE ≠ OPERA ≠ PERFORMER` · `empirical_credit = 0` · `release_authority = false` · `human_closure = RESERVED`.

---

## Section 1 · Live Previews, Standalone Assets & Surface Map

### 1.1 Local Interactive Preview Routes (`http://127.0.0.1:6140`)
| Surface | URL | Active Architectural Role |
|---|---|---|
| **03 · Salon (Integrated)** | `http://127.0.0.1:6140/encyclopedia/vix-cyb.html#collection` | Hosts the restored **Folded Cuirass corset** (`441px` desktop) at the top, the operative **Bias Grain Pattern Table + Thread Passageway** (`#vixenBiasGrainSeam`) directly at the relational seam between Work I and Work II, `#vixenDollhouseDiapason` above `#bcBiasDraft` (First Edition) near the bottom, and plain borderless header nav glyphs. |
| **01 · Works (39 Canonical)** | `http://127.0.0.1:6140/encyclopedia/vix-cyb.html#works` | Displays all **39 canonical works** (`60` received manifestations: `32 BASELINE_32` + `7 BATCH_B_7`), scrubbed of overwritten pre-Compose titles, with restored `Em · Vixen Cybernetics` attribution and verbatim `M1💞, mK🧚, zT󰵘, @€3, ∆1M, f0f, and The Janitor` attribution on *Cognitive Time And Synchronicity Research.pdf*. |
| **Podium Entrance** | `http://127.0.0.1:6140/encyclopedia/vix-cyb/podium.html` | Opus's formal **Threshold Bias Draft** (`mode: 'threshold'`) wired to hover/focus on `#podiumDoorHuman` and `#podiumDoorAi`, now unified with `vix-cyb.html`'s fox emblem (`fox-arcflash.svg`) and plain borderless header glyphs. |
| **Human Podium** | `http://127.0.0.1:6140/encyclopedia/vix-cyb/human-podium.html` | Maestro / Composer workspace carrying the non-mutating **Podium Title-Convention Advisory** (`#vmaTitleConventionAdvisory`) and unified header glyphs + fox emblem. |
| **Bias Grain Standalone (v1)** | `http://127.0.0.1:6140/encyclopedia/vixen-estate/vixen-bias-grain-edition.html` | Opus's preserved second edition + **Threshold** (`withEstateAnswer`, one Work vs. the other 31) stage, byte-for-byte untouched. |
| **Bias Draft Standalone (v1)** | `http://127.0.0.1:6140/encyclopedia/vixen-estate/vixen-bias-draft-standalone.html` | Opus's preserved first-edition formal pattern table (`39+39` D₃/φ bias carriers, 8 basted gates, seam direction toggle, lag slider). |

### 1.2 Standalone Vector & Witness Assets
- `app/encyclopedia/vixen-estate/vixen-bias-draft-standalone.svg` (`115,849` B) — First-edition formal pattern table SVG.
- `app/encyclopedia/vixen-estate/vixen-bias-grain-sample.svg` (`45,122` B) — Second-edition pair witness (*Mixxx Tracker Engine Architecture* ▷ *Mixxx Engine Architecture Deep Dive*, `τ = 24`).
- `app/encyclopedia/vixen-estate/vixen-bias-grain-threshold-sample.svg` (`37,823` B) — Threshold witness (*1+1=3* vs. the remaining estate, `24 RAW`).
- `app/encyclopedia/vixen-estate/vixen-phasonic-stave-standalone.svg` (`4,570` B) — Separate Diapason Phasonic Counterpoint stave SVG.
- `docs/bias-grain-preview-shots/01..07_*.png` — Seven targeted desktop (`1440×900`) and mobile (`390×844`) PNG witnesses committed cleanly without triggering the 85-minute CI screenshot gallery.

---

## Section 2 · Operative Integration & Thread Passageway Architecture

### 2.1 Reversible Seam Placement & Authoritative State Binding
In Opus's November 25 transcript (`docs/OPUS_BIAS_DRAFT_INTENT_EXCERPTS.md`, Step 86), he explicitly weighed placing the pattern table *at the seam between the two Work cards* rather than as a detached showpiece. `vixen-bias-grain-loom.mjs` (`td613.vixen.bias-grain-loom/v1`) realizes that placement:
1. **Persistent Mount**: `synthesis-salon.mjs` creates a single persistent container `<section id="vixenBiasGrainSeam" class="vs-bias-grain-seam">` once per mount (matching `persistentVeil`), attaches it inside `.vs-seam-wrap` directly beneath `.vs-seam`, and calls `grainSeamHandle.sync({ workIdA, workIdB, sourceIdA, sourceIdB, route })` on every Salon render.
2. **Zero Conflicting Selection State**: Work I, Work II, manifestation `.md`/`.pdf` selection (`source_file_id`), and encounter order (`A_B` / `B_A`) come exclusively from Salon's authoritative state. Clicking `#bglFlipBtn` inside the Bias Grain delegates directly to Salon's `setRoute(...)`.
3. **Strict Clock Authority Boundary**: The Bias Grain exposes its own **`τ_lex`** slider (`4..72`, step `2`, labeled *Lexical tolerance `τ_lex`*, representing `±(τ_lex / 72)` normalized retained-token displacement). Changing `τ_lex` never reads, writes, or conflates with Salon's Five-Clock Vernier lag (`input.vs-slider`, covering `k`, `n`, `τ`, `wall`, `48 kHz plant`).
4. **Full Reversibility**: Passing `enableBiasGrain: false` to `mountVixenSynthesisSalon` omits the seam mount entirely with zero impact on Salon custody, Five Clocks, or proposal drafting; in live UI, `#bglFoldBtn` folds/unfolds the pattern table without mutating Salon state.

### 2.2 Verbatim Thread Passageway (Amari's Successor Interaction)
Every one of the 39 threads is an operable, focusable control (`role="button"`, `tabindex="0"`, `aria-pressed`) with staggered seam pinheads (`.bg-seam-node` / `.bg-seam-hit`, shifted along the lead thread's own `+45°` axis when adjacent threads arrive within `6.5px` vertically so no pinhead is ever occluded on mouse or touch):
- **1:1 Token-Span Parity (`indexRetainedTokenSpans`)**: Masks fenced code blocks (` ```...``` `), URLs (`https?://...`), and markdown punctuation with **equal-length spaces**, preserving exact UTF-16 character offsets `(startChar, endChar)` and 1-based line numbers into raw `text_body` while matching `vixen-bias-grain.mjs` v1's retained-token stream `1:1` across all **60 / 60** manifestations (`0` mismatches).
- **JOINED Passageway**: Side-by-side Pearl Vellum excerpts centered cleanly on `<mark>` (`±115` chars snapped to word & UTF-16 surrogate boundaries), displaying exact `original_filename`, edition (`Authentic Markdown (.md)` vs `Extracted PDF text derivative (original binary .pdf held)`), `source_file_id`, 1-based `line`, `token k/N (X%)`, `char Y%`, occurrence stepper (`‹ m / n ›`), and unadjudicated Human Gate badge when applicable.
- **LOOSE Passageway**: Side-by-side verbatim excerpts plus explicit positional displacement (`median lead X% vs answer median Y%`, nearest answer occurrence `|Δ| > τ_lex`, and minimum `τ_lex` that would join).
- **FRAYED (`RAW`) Passageway**: Verbatim Lead excerpt on the left and exact checked absence scope on the right (`0 exact occurrences of "<term>" across N retained tokens (M chars, L lines) of <filename> (<edition>; source <source_file_id>)`) — zero invented quotations, zero semantic similarity substitution.
- **Round-Trip & Accessibility**: `ArrowUp`/`ArrowDown` steps cleanly along the seam in argument order; `Enter`/`Space` opens/toggles a thread; `Escape` closes the passageway from anywhere on the page and restores keyboard focus to the exact `<g data-grain-thread="...">` element; `Open manuscript in Works ↗` jumps directly to `#works/<work_id>` while `sessionStorage` + persistent Salon DOM preserve the exact garment, `τ_lex`, highlighted thread, and open passageway on return to `#collection`.

### 2.3 Mechanical Integration & Visual Coherence
- `#vixenSynthesisSalon` (Folded Cuirass corset) lifted to top of `#view-collection` at `440px` desktop (`260px` mobile) with transparent-edge `.vs-hero-copy`.
- `#bcBiasDraft` (First Edition) lifted out of collapsed `<details id="salonSourceComparison">` to remain directly visible at the bottom of Salon, with `#vixenDollhouseDiapason` directly above it.
- Plain, borderless, background-free, circle-free header glyphs (`⌂`, `🢔`, `🢖`, `?`) and the canonical chrome/arc-flash fox emblem (`fox-arcflash.svg`) unified across **all three** pages (`vix-cyb.html`, `podium.html`, and `human-podium.html`).

---

## Section 3 · Canonical 39-Work Preview Hydration & Podium Title-Convention Advisory

### 3.1 Scrubbing Pre-Compose Overwritten Titles & Admitting All 39 Works
- **Pre-Compose Overwritten Titles Scrubbed (`0` Remaining)**: Replaced all 32 overwritten `declared_title` / `display_title` / `title_variants` in `#vixen-corpus-bundle`, `human_gates`, and `vixen-performer-source-roster.mjs` with the 32 authentic original VC manuscript titles (`1+1=3`, `Algedonic Systems Deep Research`, `Hermes (Ollama) Terminal User Guide`, etc.) and removed the duplicate `.work-internal-title` line in `renderWorksView()`.
- **7 Admitted Batch-B Works Hydrated (`corpus-experiment-a-part3.json`)**:
  1. `vixwork_fe1c355b4e7a` — `Algedonic LLM Swarm Control.pdf` (`39,847` chars)
  2. `vixwork_7c568aaf6e78` — `Audio DSP And LLM Architecture.pdf` (`42,227` chars)
  3. `vixwork_c90233bf09f6` — `Cognitive Time And Synchronicity Research.pdf` (`37,294` chars) — **verbatim author**: `M1💞, mK🧚, zT󰵘, @€3, ∆1M, f0f, and The Janitor` (`U+F0D58` preserved byte-for-byte)
  4. `vixwork_c56744fae0f7` — `Multi-Density Topology Research Strategy (1).pdf` (`38,758` chars)
  5. `vixwork_6c888365fa73` — `Quantum Tensor Bridge Analysis.pdf` (`27,835` chars)
  6. `vixwork_811766eb1387` — `Semantic Error Derivatives Research.pdf` (`44,082` chars)
  7. `vixwork_87ee5e995742` — `Swarm Architecture Prompt Research.pdf` (`38,151` chars)
- **Unified 39-Work / 60-Manifestation Census**: Wired cleanly across `corpus-experiment-a.mjs` (3-shard loader + exact search), `vixen-bias-grain-loom.mjs`, `vixen-performer-source-roster.mjs`, `synthesis-salon-engine.mjs`, `vixen-podium.mjs`, `vixen-operator-encounter.mjs`, `em-source-challenge-probes.mjs`, `observatory-vixen-corpus.mjs`, `research-chamber.mjs`, `role-boundary.mjs`, `vixen-ai-journey.mjs`, `vixen-ai-session.mjs`, and `vixen-comparative-field-trial.mjs`. All **8 unadjudicated `.md`/`.pdf` Human Gates** and **21 documentary methods** remain strictly preserved.

### 3.2 Podium Title-Convention Advisory (`inspectTitleConventionFlags`)
Implemented in `app/encyclopedia/reference/vixen-podium.mjs` and surfaced strictly inside the **active Maestro/Composer collaboration session** (`#vmaSources` inside `#vmaPlayPanel` in `app/encyclopedia/vixen-estate/vixen-ai-journey.mjs`, with inline naming notes on encountered flagged sources and a quiet collapsible `#vmaTitleConventionAdvisory` drawer — never advertised on the public Podium landing screen). Currently flags **4** works in the 39-Work repertoire as optional display-naming suggestions while keeping every original title and filename immutable (`mutates_source_corpus: false`, `preserves_original_title: true`, `human_approval_required: true`):
- `1+1=3` — symbolic equation title (optional display subtitle note)
- `Mac OS Terminal Basic Guide` → suggested display `macOS Terminal Basic Guide` (casing consistency)
- `Open Seed License_ Multi-Party Framework & Stylometry Integration` → suggested display `Open Seed License: Multi-Party Framework & Stylometry Integration` (OS-sanitized underscore)
- `Multi-Density Topology Research Strategy` — duplicate copy suffix `(1)` in source filename (`Multi-Density Topology Research Strategy (1).pdf`)

---

## Section 4 · Deep Mathematical Qualification (`vixen-bias-grain.mjs` v1)

Full numerical tables & proposed `v2` spec live in [VIXEN_BIAS_GRAIN_QUALIFICATION.md](file:///c:/tawmi/vixen-redpen/docs/VIXEN_BIAS_GRAIN_QUALIFICATION.md). Earned `v1` mathematics was **not silently altered**.

1. **Exact Reproduction of Opus's 32-Work Commission Findings**: Every directional pair, lag sweep, and Threshold raw count reported in `OPUS_BIAS_GRAIN_NOTEBOOK.md` reproduces identically (`Lock-Free DSP ▷ Low-Latency Tracker = 29/2/8` vs reversed `14/0/25`; `Mixxx` at `τ = 12 → 11/4/24`; `Hermes ▷ Algedonic = 5/0/34` vs `3/0/36`; Threshold `1+1=3 = 24 RAW`, `Myth Transmission = 32 RAW`, `Lock-Free DSP = 2 RAW`).
2. **Amari Counterexample 1 — Polarity Blindness**: `tokenize()` matches `/[a-z][a-z-]{3,}[a-z]/g` (minimum length 5 ASCII letters/hyphens), stripping `"not"`, `"no"`, `"non"`, `"nor"` as well as key domain acronyms (`"dsp"`, `"pid"`, `"svd"`, `"llm"`, `"ai"`, `"api"`, `"law"`, `"gap"`). Two manuscripts differing solely by `"not"` negation produce identical `threads`, `tally`, and `reach`.
3. **Amari Counterexample 2 — Self-Duplicate `LOOSE` Threads**: Lead anchor uses `median(arr)` (averaging the two middle occurrences for even counts) while matching against `min_{p ∈ answer} |p - median|`. Across the actual `32 × 39 = 1,248` carrier threads, **623 (`49.9%`)** have medians that do not match any actual occurrence. Comparing each real Work against an **exact copy of itself** produces `LOOSE` threads on **31 of 32 Works** at `τ = 4` (`116` threads; worst: *OSSL-Seed Framework Research* = `9 LOOSE`), `40` at `τ = 12`, and `5` at `τ = 24`.
4. **"Argument Position" vs. Normalized Retained-Token Position**: Fenced code blocks alone strip up to `20.2%` of raw characters (*Mixxx DAW*); across `1,248` threads, `|normRetainedTokenPos - rawCharRatio|` averages `4.62%` and peaks at **`16.1%`** (*Open Seed License*, `commons`: `81.2%` vs `65.0%`).
5. **Length, TF & 39-Carrier Ceiling Biases**: Retained token counts span `5.19×` (`1,960` to `10,170`, median `2,839`); full-text search on the answering side advantages longer targets. The 39-carrier ceiling captures `24.4%`–`55.5%` (median `37.3%`) of qualifying TF-IDF mass.
6. **`.md` vs `.pdf` Format Sensitivity & Unadjudicated Gates**: Across all 20 dual-format Works, the 4 most divergent carrier sets are **all unadjudicated Human Gates** (Gate #3 *Wearable Drone*: `32/39` shared, Jaccard `0.696`; Gate #8 *Hermes Prompt*: `33/39`; Gate #4 *Theremin Glove*: `34/39`; Gate #2 *Algedonic*: `36/39`), while confirmed pairs hold `39/39` (`1.000`).
7. **Threshold One-Sided Bow**: `withEstateAnswer()` leaves `__ESTATE__.ranked = []`, forcing `reach.backward === 0` for all `32/32` Works (`asymmetry ∈ [0.167, 0.936]`, structurally one-sided).

---

## Section 5 · Preservation Receipts & End-to-End Verification

- **11 / 11 Earned Artifacts Verified Untouched (Pre- & Post-Work SHA-256 Exact Match)**:
  - `vixen-bias-draft.mjs`: `6eabd5fbb99d598a92337037b177198c5b087bc932bf29b73e96502e56d01426`
  - `vixen-bias-draft-standalone.svg`: `90e5169f2e279a436ff3ea5bb3cbb318094926949624bd8fdc5d509f5ba17812`
  - `vixen-bias-draft-standalone.html`: `95378fe6d736dcba97fbe25df070a7123acde90876fbdce7cd4c374ff74861fe`
  - `vixen-bias-grain.mjs`: `68a91af04101cb55bf81bc4b46db0479d609fe20c31fdaa8f00660b1ab566693`
  - `vixen-bias-grain-edition.html`: `40caff23ccfb201f13714b74c2d1a9c747219bc9f5d1b7b0c95d89138958a8be`
  - `vixen-bias-grain-sample.svg`: `b798ac74cf4e9263f813fc211fea832c5c8850d2da32050905d90ed432b60e9e`
  - `vixen-bias-grain-threshold-sample.svg`: `f7ae24103a63758914c0f06d31071a056696c216d2128581bde0a883677edf1e`
  - `vixen-phasonic-stave-standalone.svg`: `e7d48df1032cf4981823092a16af157828d07f349fdd26d7530022c5d33f369f`
  - `scripts/perform-bias-grain.mjs`: `4a3a2d899c4c3d6544496f39f9fbd3685841cc84d44ac1e28cd73dd31ac3c6ba`
  - `docs/OPUS_BIAS_GRAIN_NOTEBOOK.md`: `b98e4a798bfc1bdfa268c603d6d929a7a85f05fb82517318187259d83d59f91c`
  - `docs/HANDOFF_BIAS_GRAIN_ENGINEERING.md`: `d4d21706821cfade70000dc7ac0d8a3a718e8aab27717ed10c8bbca1832c9fdc`
- **Automated Unit & Qualification Tests**: **71 / 71 PASS** (`0` failures, `0` skipped) across `vixen-bias-grain-qualification.test.mjs`, `vixen-phoenix-opera.test.mjs`, `vixen-synthesis-salon.test.mjs`, `vixen-redpen-rgi18.test.mjs`, `vixen-proscenium-seam.test.mjs`, `vixen-foyer.test.mjs`, and `encyclopedia-reference.test.mjs`.
- **Playwright Live Browser Witness (`scripts/witness-bias-grain-browser.mjs`)**: `0` console errors, `0` page errors, `0` failed requests (`>= 400`), `0px` horizontal overflow on desktop (`1440×900`) and mobile (`390×844`), `3.7–7.3 ms` garment re-render, verified JOINED/LOOSE/RAW passageways, Works round-trip continuity, `Escape` focus restoration, and Batch-B live loading (`39` options + verbatim `zT󰵘`).
- **CI Hygiene**: Branch `research/vixen-bias-grain-39works-20261202` bypasses the 85-minute / 18-minute exhaustive screenshot gallery CI jobs in `.github/workflows/td613-ci.yml`; targeted PNGs live directly in `docs/bias-grain-preview-shots/`.

---

## Section 6 · Consequential Creative & Architectural Decisions Reserved for Human Adjudication

1. **Salon Dual-Edition Coexistence**: Should the operative Bias Grain (`#vixenBiasGrainSeam`) and the formal Bias Draft (`#bcBiasDraft`) both remain in Salon (Grain at the relational seam, Draft below the Diapason), or should the First-Edition Bias Draft live strictly as a standalone archive and on the Podium threshold?
2. **Podium Threshold Adjudication**: Should `podium.html` retain Opus's formal `mountBiasDraft` (`mode: 'threshold'`) behind the Human/AI doors, add a manuscript-bearing Threshold cloth for carted Works, or keep the two distinct?
3. **Separately Versioned `v2` Mathematics**: Authorize authoring `vixen-bias-grain-v2.mjs` (occurrence-set matching fixing self-duplicate `LOOSE` threads, explicit negation & short-domain-token policy, sublinear TF / length baseline, symmetric Threshold reverse ranking) while archiving `v1` untouched as a historical witness?
4. **Universal Modality-Preserving Research-Object Representation (Dollhouse Inquiry)**: Convene the six-role Dollhouse to design a non-flattening Operahouse acquisition architecture (canonical manifests, content-addressed assets, typed IRs, provenance graphs, and modality-aware retrieval across Markdown, PDF, Word, RTF, JSON, HTML, raster, SVG, math datasets, audiovisual, and binary objects), directly informed by the empirical `.md`/`.pdf` Human Gate divergence established in §4.6.

---

## Addendum · Targeted Reconciliation & Second Fitting (Post-`8fb218c3f`)

- **SRC/Podium & Vixen Census Reconciliation**: Preserved the qualified historical `32-Work / 53-manifestation` (`emwork_`/`emsrc_`) baseline invariants while establishing explicit applicability for the hydrated `39-Work / 60-manifestation` (`32 + 7 Batch-B`) cohort via `classifyVixenCorpusCensus()` in `corpus-experiment-a.mjs`, `scripts/vixen-podium-native-adapters.mjs`, and the host verification scripts. Historical Python host packets continue to receive the intact 32-Work baseline catalogue.
- **BG-02 (No Silent Shard-3 Failure)**: Removed silent `.catch(() => null)` / `continue` third-shard swallowing from `corpus-experiment-a.mjs` and `vixen-bias-grain-loom.mjs`; missing or invalid shard 3 now emits explicit `HELD_SHARD3_UNAVAILABLE` / `HELD_PARTIAL_32_WORKS_SHARD3_UNAVAILABLE` status.
- **BG-03 (Strict Manifestation Validation)**: Added `resolveValidatedManifestation()` so missing or cross-Work `source_file_id` selections enter explicit `HELD_MISSING_MANIFESTATION` / `HELD_MANIFESTATION_WORK_MISMATCH` states without silently substituting primary editions.
- **BG-04 (Separated Binary/Derivative Digests & Measured-Text Binding)**: Distinguished `original_binary_sha256` vs. `extracted_derivative_sha256`, added exact `charSpan`/`windowSpan` coordinates, and bound `buildThreadPassageway()` strictly to the exact measured text fingerprint (`HELD_PASSAGEWAY_TEXT_MISMATCH` on divergence).
- **BG-05 (Corpus-Reference Identity & 32-vs-39 Ablation)**: Attached explicit `corpusReference` identity to every Loom state, SVG selvedge, and passageway; measured `29 / 32` unchanged Works shifting carrier sets (`mean Jaccard = 0.8940`, `min = 0.7727`) when expanding from 32 to 39 Works.
- **11 / 11 Automated Preservation Receipts**: Extended `tests/vixen-bias-grain-qualification.test.mjs` to pin all **11** earned Opus artifacts (adding `vixen-phasonic-stave-standalone.svg` and `docs/HANDOFF_BIAS_GRAIN_ENGINEERING.md`).
- **Second Fitting**: Restored Opus First-Edition material expressivity inside `renderOperableBiasGrainSVG` (6 translucent diagonal optical drape gores per panel, reach-and-tension-modulated seam curvature, luminous `JOINED` / warm amber `LOOSE` / 3-filament frayed `RAW` anatomy, `14–18px` thread hit strokes and `18–24px` staggered pinhead touch targets, and a restrained reversible `Grain focus` / `Show all editions` Salon layout alternative).
- **Separately Retained Research Documents**:
  - [VIXEN_BIAS_GRAIN_V2_RESEARCH_SPEC.md](file:///c:/tawmi/vixen-redpen/docs/VIXEN_BIAS_GRAIN_V2_RESEARCH_SPEC.md) (retaining Emergence HQ's minimum-occurrence-set counterexample alongside Amari's two witnesses)
  - [VIXEN_MODALITY_PRESERVING_REPRESENTATION_HANDOFF.md](file:///c:/tawmi/vixen-redpen/docs/VIXEN_MODALITY_PRESERVING_REPRESENTATION_HANDOFF.md) (Dollhouse commission handoff)
- **CI Qualification Gate**: Enabled `vixen_qualification` on `research/vixen-bias-grain-*` in `.github/workflows/td613-ci.yml` (`VIXEN_CAPTURE_SCROLL_GALLERY: '0'`, skipping only the exhaustive scroll gallery while executing all Vixen engineering and browser qualification gates).

Human artistic closure RESERVED. Olúgbohùn. 𝌋‌⟐
