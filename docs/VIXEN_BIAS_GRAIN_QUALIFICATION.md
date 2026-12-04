# The Bias Grain — Mathematical Qualification & Preservation Dossier

**Scope**: Technical and mathematical qualification of `vixen-bias-grain.mjs` (`td613.vixen.bias-grain/v1`, preserved untouched) and its operative Salon seam & Thread Passageway layer `vixen-bias-grain-loom.mjs` (`td613.vixen.bias-grain-loom/v1`).  
**Epistemic ceiling**: Lexical co-occurrence only. Claims about intellectual foundations, semantic agreement, influence, authorship, or originality require additional evidence. `empirical_credit = 0` · `release_authority = false` · `human_closure = RESERVED`.

---

## 1. Preservation Receipts (Pre-Modification SHA-256 Fingerprints)

Every earned artifact from Opus's first and second editions is preserved byte-for-byte untouched:

| Artifact | Bytes | SHA-256 | Status |
|---|---:|---|---|
| `app/encyclopedia/vixen-estate/vixen-bias-draft.mjs` | 43,367 | `6eabd5fbb99d598a92337037b177198c5b087bc932bf29b73e96502e56d01426` | Preserved untouched |
| `app/encyclopedia/vixen-estate/vixen-bias-draft-standalone.svg` | 115,849 | `90e5169f2e279a436ff3ea5bb3cbb318094926949624bd8fdc5d509f5ba17812` | Preserved untouched |
| `app/encyclopedia/vixen-estate/vixen-bias-draft-standalone.html` | 2,478 | `95378fe6d736dcba97fbe25df070a7123acde90876fbdce7cd4c374ff74861fe` | Preserved untouched |
| `app/encyclopedia/vixen-estate/vixen-bias-grain.mjs` | 14,700 | `68a91af04101cb55bf81bc4b46db0479d609fe20c31fdaa8f00660b1ab566693` | Preserved untouched |
| `app/encyclopedia/vixen-estate/vixen-bias-grain-edition.html` | 6,213 | `40caff23ccfb201f13714b74c2d1a9c747219bc9f5d1b7b0c95d89138958a8be` | Preserved untouched |
| `app/encyclopedia/vixen-estate/vixen-bias-grain-sample.svg` | 45,122 | `b798ac74cf4e9263f813fc211fea832c5c8850d2da32050905d90ed432b60e9e` | Preserved untouched |
| `app/encyclopedia/vixen-estate/vixen-bias-grain-threshold-sample.svg` | 37,823 | `f7ae24103a63758914c0f06d31071a056696c216d2128581bde0a883677edf1e` | Preserved untouched |
| `app/encyclopedia/vixen-estate/vixen-phasonic-stave-standalone.svg` | 4,570 | `e7d48df1032cf4981823092a16af157828d07f349fdd26d7530022c5d33f369f` | Preserved untouched |
| `scripts/perform-bias-grain.mjs` | 3,073 | `4a3a2d899c4c3d6544496f39f9fbd3685841cc84d44ac1e28cd73dd31ac3c6ba` | Preserved untouched |
| `docs/OPUS_BIAS_GRAIN_NOTEBOOK.md` | 5,879 | `b98e4a798bfc1bdfa268c603d6d929a7a85f05fb82517318187259d83d59f91c` | Preserved untouched |
| `docs/HANDOFF_BIAS_GRAIN_ENGINEERING.md` | 3,987 | `d4d21706821cfade70000dc7ac0d8a3a718e8aab27717ed10c8bbca1832c9fdc` | Preserved untouched |

---

## 2. Reproduction of Opus's Commission Findings (Exact 32-Work `.md`-Preferred Corpus)

Re-executed directly against `vixen-bias-grain.mjs` and `corpus-experiment-a-part1.json` + `part2.json`:

| Pair / Mode | τ | Observed (`JOINED / LOOSE / RAW`) | Matches Opus Notebook |
|---|---:|---|---|
| Lock-Free DSP Architecture Research ▷ Low-Latency DSP Tracker Engine | 36 | `29 / 2 / 8` (`asymmetry = +0.41`) | Exact |
| Low-Latency DSP Tracker Engine ▷ Lock-Free DSP Architecture Research | 36 | `14 / 0 / 25` (`asymmetry = -0.41`) | Exact |
| Cybernetic Memory Algorithms Research ▷ Cybernetic Multi-Agent Systems Research | 36 | `20 / 2 / 17` (`asymmetry = +0.36`) | Exact |
| Cybernetic Multi-Agent Systems Research ▷ Cybernetic Memory Algorithms Research | 36 | `6 / 2 / 31` (`asymmetry = -0.36`) | Exact |
| Mixxx Tracker Engine Architecture ▷ Mixxx Engine Architecture Deep Dive | 4 / 12 / 24 / 36 / 72 | `10/5/24` · `11/4/24` · `13/2/24` · `15/0/24` · `15/0/24` | Exact |
| Hermes (Ollama) Terminal User Guide ▷ Algedonic Systems Deep Research | 36 | `5 / 0 / 34` (reversed: `3 / 0 / 36`) | Exact |
| Threshold (`__ESTATE__`): Lock-Free DSP / *1+1=3* / Myth Transmission | 36 | `2 RAW` / `24 RAW` / `32 RAW` | Exact |

---

## 3. Regression Witnesses (Amari's Counterexamples)

Preserved in [vixen-bias-grain-qualification.test.mjs](file:///c:/tawmi/vixen-redpen/tests/vixen-bias-grain-qualification.test.mjs) against untouched `vixen-bias-grain.mjs` v1:

### Counterexample 1 — Polarity Blindness ("not" exclusion)
- **Mechanism**: `tokenize()` matches `/[a-z][a-z-]{3,}[a-z]/g` (minimum length **5** ASCII characters), excluding `"not"`, `"no"`, `"non"`, `"nor"`, `"dsp"`, `"pid"`, `"svd"`, `"llm"`, `"ai"`, `"api"`, `"law"`, and `"gap"`.
- **Witness**: Two manuscripts differing solely by negating every assertion via `"not"` produce **bit-for-bit identical** `threads`, `tally`, and `reach`.
- **Consequence**: `JOINED` threads witness shared long-token vocabulary at similar retained-token offsets — never semantic agreement or logical compatibility.

### Counterexample 2 — Self-Duplicate `LOOSE` Threads Under Narrow τ
- **Mechanism**: `reach()` sets the lead anchor to `c.at = median(arr)` (averaging the two middle positions when a term appears an even number of times) and measures `delta = min_{p ∈ answer} |p - c.at|`. For any bimodal term occurring symmetrically at `0.10` and `0.90`, `median = 0.50` sits `0.40` away from every actual occurrence, so even an **exact duplicate** of the manuscript yields `LOOSE` whenever `tol = lag / 72 < 0.40`!
- **Real-corpus measurement**: Across the `32 × 39 = 1,248` carrier threads in the actual Experiment-A corpus:
  - **623 / 1,248 (49.9%)** have a lead median that does not equal any actual occurrence.
  - Self-comparing each of the 32 real Works against an exact copy of itself yields:
    - At `τ = 4` (`±5.6%`): **31 of 32 Works** produce `LOOSE` threads against themselves (`116 / 1,248` threads total; worst case: *OSSL-Seed Framework Research*, **9 LOOSE** threads against itself).
    - At `τ = 12` (`±16.7%`): **40 / 1,248** self-duplicate threads remain `LOOSE`.
    - At `τ = 24` (`±33.3%`): **5 / 1,248** self-duplicate threads still remain `LOOSE`.

---

## 4. Observational Bias & Boundary Audit (32 Works / 53 Sources)

### 4.1 "Argument Position" vs. Normalized Retained-Token Position
- `vixen-bias-grain.mjs` computes `i / n` over the **post-filtered retained token stream** (after stripping fenced code blocks ` ```...``` `, URLs, markdown punctuation, tokens `< 5` chars, and 112 stopwords).
- Fenced code blocks alone strip up to **20.2%** of raw characters (*Mixxx DAW Architecture Research*).
- Across the `1,248` real carrier threads, `|normRetainedTokenPos - rawCharRatio|` averages **4.62%** and peaks at **16.1%** (*Open Seed License_ Multi-Party Framework & Stylometry Integration*, term `commons`: `81.2%` retained-token position vs `65.0%` raw character position).
- **Qualification**: Visitor and technical copy must describe thread height as *normalized retained-token position* (and the operative Passageway displays both `token k/N (X%)` and `char Y%` plus 1-based `line`).

### 4.2 Manuscript Length, Repeated Vocabulary & 39-Carrier Ceiling
- **Length asymmetry (`5.19×`)**: Retained token counts span `1,960` (*Mixxx Tracker Engine Architecture*) to `10,170` (*Wearable Drone Control System Design*; median `2,839`). Because the answering Work is searched *in full* (`answer.pos.get(term)` without length normalization), a 5× longer answering Work has substantially higher chance of containing a lead term at least once, inflating forward reach into long documents independently of conceptual "foundationality."
- **Repeated vocabulary**: Terms with count `1` are excluded (`if (arr.length < 2) continue`); terms with high frequency receive linear `tf` weight without sublinear damping (`1 + log(tf)`), allowing boilerplate or structural terms repeated across sections to dominate the top 39 while dispersing their median near `0.50`.
- **39-carrier ceiling**: Across the 32 Works, the top 39 carriers capture between **24.4%** (*LLM Architecture Deep Dive*, 624 qualifying terms) and **55.5%** (*OSSL Stylometric Lineage Tracking Framework*, 314 qualifying terms) of total TF-IDF mass (median **37.3%**). Between `44.5%` and `75.6%` of qualifying distinctive vocabulary lies below the 39-thread cut.

### 4.3 Extraction Format (`.md` vs. `.pdf`) & Unadjudicated Gates
- The corpus holds **53** source manifestations across **32** Works: **20** dual-format `.md`/`.pdf` Works, **1** dual-`.md` Work (*AI Hypervisor Control Mathematics*), and **11** singletons. **8** dual-format Works carry `human_gate_required: true` (`SAME_WORK_SUPPORTED`, unadjudicated pairs).
- Switching a dual-format Work from `.md` to extracted `.pdf` text alters the top-39 carrier set most strongly on the **unadjudicated Human Gates**:
  - *Wearable Drone Control System Design* (**Gate #3**): `10,170` MD vs `2,566` PDF tokens → `32/39` shared (`Jaccard = 0.696`, 7 threads replaced).
  - *Hermes AI Prompt Design* (**Gate #8**): `3,258` MD vs `2,842` PDF → `33/39` shared (`Jaccard = 0.733`, 6 threads replaced).
  - *Theremin Drone Glove Build Plan and Full Suit Roadmap* (**Gate #4**): `6,067` MD vs `2,407` PDF → `34/39` shared (`Jaccard = 0.773`, 5 threads replaced).
  - *Algedonic Systems Deep Research* (**Gate #2**): `4,177` MD vs `3,071` PDF → `36/39` shared (`Jaccard = 0.857`, 3 threads replaced).
  - By contrast, confirmed pairs such as *OSSL-Seed Framework Research* and *Mixxx Tracker Engine Architecture* retain `39/39` (`Jaccard = 1.000`).
- **Boundary fix in operative Salon mount**: Opus's `perform-bias-grain.mjs` silently selected `.md` over `.pdf`. In the operative Salon seam (`vixen-bias-grain-loom.mjs`), the two active Works bind strictly to the visitor's **selected `source_file_id`**, display the exact edition (`Authentic Markdown` vs `Extracted PDF text derivative`) and Gate badge in the Passageway, and update live when the visitor switches manifestations.

### 4.4 Threshold Empty Reverse Ranking
- In `withEstateAnswer()`, the synthetic `__ESTATE__` work has `ranked: []`.
- Therefore `backward = reach(estate, lead, tol, carriers)` evaluates `0` threads (`reach.backward === 0` for all **32 / 32** Works), forcing `reach.asymmetry === reach.forward ∈ [0.167, 0.936]`.
- The Threshold seam bow is consequently **structurally one-sided** (always bowing leftward into the Lead cloth, never reflecting estate-to-Work reciprocal reach).

---

## 5. Proposed Separately Versioned Successor (`td613.vixen.bias-grain/v2` — Unbuilt, Pending Human Adjudication)

To address the v1 limitations **without** altering preserved `vixen-bias-grain.mjs` v1, a future `v2` engine should be published as a separate versioned module (`vixen-bias-grain-v2.mjs`) with:
1. **Occurrence-set alignment** (`min_{p ∈ occ(lead), q ∈ occ(answer)} |p - q|`, or actual-occurrence anchor nearest median) so an exact duplicate manuscript always produces `39 JOINED / 0 LOOSE / 0 RAW` at every `τ > 0`.
2. **Explicit lexical scope & domain-token allowance**: either preserve short high-signal acronyms/negation cues (`>= 3` chars with curated stopword list + explicit negation flagging in passages) or declare `ASCII_5PLUS_BAG_OF_TERMS` visibly on the cloth.
3. **Sublinear TF & length-normalized reach reporting**: `1 + log(tf)` plus length-adjusted expected inclusion baseline alongside raw directional reach.
4. **Symmetric Threshold reverse ranking**: populate `__ESTATE__.ranked` with top estate-wide consensus terms (or explicitly disable directional seam bow in Threshold mode so one-sidedness is not mistaken for asymmetry).
5. **Gate-aware manifestation binding**: retain explicit `source_file_id` + unadjudicated gate indicators as first-class inputs.

---

## 6. Live 39-Work Preview Hydration & Podium Naming Advisory (Operator-Authorized Lab Preview)

Following explicit operator authorization for this preview lab checkout:
- **39 Canonical Works (`60` manifestations)**: All `32 BASELINE_32` original manuscripts (`part1` + `part2`, overwritten titles removed, `"Em · Vixen Cybernetics (original corpus)"` attribution restored) plus all `7 BATCH_B_7` admitted manuscripts (`app/encyclopedia/vixen-estate/corpus-experiment-a-part3.json`, including verbatim `"M1💞, mK🧚, zT󰵘, @€3, ∆1M, f0f, and The Janitor"` attribution on *Cognitive Time And Synchronicity Research.pdf*) are hydrated into `vix-cyb.html`, `vixen-performer-source-roster.mjs`, `synthesis-salon-engine.mjs`, `vixen-podium.mjs`, `corpus-experiment-a.mjs`, and `vixen-bias-grain-loom.mjs`. All `8` unadjudicated `.md`/`.pdf` Human Gates and `21` documentary methods remain preserved.
- **Podium Title-Convention Advisory**: `inspectTitleConventionFlags(works)` (`app/encyclopedia/reference/vixen-podium.mjs`, rendered in `vixen-ai-journey.mjs` as `#vmaTitleConventionAdvisory`) flags OS-sanitized underscores (`_`), duplicate copy suffixes (`(1)`), platform casing variants (`Mac OS` vs `macOS`), and bare symbolic titles (`1+1=3`) as **optional display-naming suggestions only**, strictly preserving every original recorded title and source byte (`mutates_source_corpus: false`, `human_approval_required: true`).
- **Staged Dollhouse Inquiry — Universal Modality-Preserving Representation**: Our empirical §4.3 finding (switching `.md` vs `.pdf` replaces up to `7/39` Bias Grain carriers specifically on unadjudicated Human Gates) directly anchors the operator's Dollhouse invitation to investigate a universal, non-flattening Operahouse acquisition architecture (canonical manifests, content-addressed assets, typed IRs, provenance graphs, and modality-aware retrieval across Markdown, PDF, Word, RTF, JSON, HTML, raster, SVG, math datasets, and audiovisual media).

---

## 7. Consequential Creative Decisions Reserved for Human Adjudication

1. **Coexistence vs. Replacement in Salon**: Currently the Bias Grain operates at the relational seam between Work I and Work II (`#vixenBiasGrainSeam`, foldable), while the original formal Bias Draft (`#bcBiasDraft`) remains visible near the bottom of Salon directly below the Diapason. Should both remain in Salon, or should the Bias Draft retire solely to its standalone/Podium-threshold roles?
2. **Podium Threshold Adjudication**: Should `podium.html` keep Opus's formal `mountBiasDraft` (`mode: 'threshold'`) behind the Human / AI doors, adopt a manuscript-bearing Threshold cloth for carted Works, or keep the two distinct?
3. **Adoption of `v2` Mathematics**: Whether to authorize a separately versioned `vixen-bias-grain-v2.mjs` fixing self-duplicate `LOOSE` threads and Threshold one-sided bow, while archiving `v1` as an immutable historical witness.
