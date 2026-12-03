# THE BIAS GRAIN · MATHEMATICAL SUCCESSOR (`v2`) — RESEARCH SPECIFICATION ONLY

> **Status**: Research specification only. Does **not** replace `vixen-bias-grain.mjs` (`td613.vixen.bias-grain/v1`), which remains preserved byte-for-byte untouched (`sha256: 68a91af04101cb55bf81bc4b46db0479d609fe20c31fdaa8f00660b1ab566693`).  
> **Authority**: `empirical_credit: 0` · `release_authority: false` · `human_closure: RESERVED`.

---

## 1. Retained Regression Witnesses from `v1` and Proposed `v2`

Any future `v2` implementation must preserve all three counterexample witnesses as permanent automated tests:

1. **Amari Witness 1 — Polarity Blindness (`v1` tokenizer)**:
   - `v1` matches `/[a-z][a-z-]{3,}[a-z]/g`, discarding `"not"`, `"no"`, `"non"`, `"nor"` and short domain acronyms (`"dsp"`, `"pid"`, `"svd"`, `"llm"`, `"ai"`, `"api"`, `"law"`, `"gap"`).
   - Affirmative and `"not"`-contradicted manuscripts produce identical `threads`, `tally`, and `reach`.
2. **Amari Witness 2 — Self-Duplicate `LOOSE` Threads (`v1` median anchor)**:
   - `v1` anchors the lead thread at `median(leadOccs)` (averaging two middle positions for even counts) and computes `delta = min_{b ∈ ansOccs} |b - median|`.
   - Across `32 × 39 = 1,248` real carrier threads, `623` (`49.9%`) have medians absent from `leadOccs`, causing exact duplicate manuscripts to emit `LOOSE` threads on `31 / 32` real Works at `τ_lex = 4` (`116` threads).
3. **Emergence HQ Witness 3 — Minimum Occurrence-Set Distance Collapse (`min_{a ∈ A, b ∈ B} |a - b|`)**:
   - Replacing median anchoring with naïve minimum pairwise occurrence-set distance introduces a converse failure: **a single coincident outlier occurrence classifies two otherwise widely separated occurrence distributions as `JOINED`**.
   - Example (encoded in `tests/vixen-bias-grain-qualification.test.mjs`): `A = [0.05, 0.07, 0.09, 0.11, 0.90]` (80% clustered near the opening, 1 outlier at `0.90`) vs. `B = [0.88, 0.90, 0.92, 0.94, 0.96]` (100% clustered near the close). Minimum pairwise distance is `0.00`, yet distributional centers differ by `|0.920 - 0.244| = 0.676`.

---

## 2. Comparative Analysis of Candidate `v2` Positional & Inclusion Operators

Let $A = \{a_1 \le \dots \le a_m\} \subset [0, 1]$ be the sorted normalized retained-token occurrences of carrier $t$ in the Lead manuscript, and $B = \{b_1 \le \dots \le b_n\} \subset [0, 1]$ in the Answering manuscript, with positional tolerance $\varepsilon = \tau_{\text{lex}} / 72$.

| Operator | Definition | Resolves Self-Duplicate `LOOSE`? | Resists Single-Outlier Collapse? | Complexity (per term) | Representational Limitation |
|---|---|---|---|---|---|
| **A. Actual-Occurrence Medoid Anchor** | Pick $a^* = \arg\min_{a \in A} \sum_{x \in A} |x - a|$ (actual lower/upper median occurrence in $A$), compare to $\min_{b \in B} |b - a^*|$. | **Yes** ($\Delta = 0$ on duplicates) | **Partial** — resists outlier in $A$, still vulnerable to single stray occurrence in $B$ landing near $a^*$. | $O(m + n)$ | Collapses multi-modal occurrence structure in $A$ to one representative point. |
| **B. Matched-Occurrence Coverage** | Fraction of $A$'s occurrences matched within $\varepsilon$: $C_\varepsilon(A \to B) = \frac{1}{|A|} |\{a \in A : \min_{b \in B} |b - a| \le \varepsilon\}|$. | **Yes** ($C_\varepsilon(A \to A) = 1.0$) | **Yes** — 1 outlier match in 5 gives $C_\varepsilon = 0.20$, not `JOINED`. | $O(m + n)$ via two-pointer merge | Directional asymmetry depends on $|A|$; a rare 1-occurrence lead term still gets $C_\varepsilon \in \{0, 1\}$. |
| **C. 1D Distributional Distance ($W_1$ / EMD)** | 1D Wasserstein-1 distance between empirical CDFs $F_A, F_B$: $W_1(A, B) = \int_0^1 |F_A(u) - F_B(u)|\,du$. | **Yes** ($W_1(A, A) = 0$) | **Yes** — $W_1([0.05..0.11,0.90], [0.88..0.96]) = 0.676$. | $O(m + n)$ via sorted event sweep | Measures global positional shape rather than local passage co-occurrence; insensitive to absolute frequency unless coupled with coverage. |
| **D. Length-Adjusted Lexical Inclusion** | Sublinear TF ($1 + \ln \text{tf}$) or BM25 length-normalized IDF + expected-hit null baseline $E[\text{hit} \mid L_B]$ correcting the $5.19\times$ answering-length advantage (`1,960`–`10,170` tokens). | Orthogonal (acts on carrier selection & reach, not positional $\Delta$) | Orthogonal | $O(V)$ per Work | Requires explicit corpus-reference identity (`BG-05`); IDF still shifts when corpus size changes (measured mean Jaccard `0.894` from 32→39 Works). |

### Recommended Research Composite (`v2` Candidate)
Pair **Matched-Occurrence Coverage $C_\varepsilon(A \to B)$** with **1D Wasserstein-1 distance $W_1(A, B)$** and **BM25/sublinear TF length-adjusted carrier selection**:
- A thread is **strictly `JOINED`** only when coverage meets a declared threshold (e.g. $C_\varepsilon \ge 0.5$) **and** distributional drift $W_1 \le \varepsilon$ (or both coordinates are surfaced explicitly without collapsing into one opaque score).
- **Explicit Negation & Short-Token Policy**: Retain an explicit list of domain acronyms (`dsp`, `pid`, `svd`, `llm`, `api`, `law`, `gap`, `fadt`, `aia`) and flag local negation cues (`not`, `no`, `never`, `without`, `neither`, `nor`, `cannot`) within a $\pm 5$-token window of each occurrence as a **separate polarity-cue annotation** (never claiming semantic equivalence or contradiction proof).
- **Symmetric Threshold Reverse Ranking**: Populate `__ESTATE__.ranked` with the corpus-wide top-39 IDF/coverage terms so `reach.backward` is non-zero and the Threshold seam bow reflects genuine bilateral asymmetry rather than a structurally empty reverse array.

---

## 3. Aesthetic Availability Through the Garment

Rather than adding diagnostic tables or numeric dashboards, these mathematical distinctions can become **directly legible in the cloth anatomy**:

1. **Coverage $C_\varepsilon(A \to B)$ as Strand Continuity (Multi-Ply Thread)**:
   - A thread with $C_\varepsilon = 1.0$ crosses the seam as a single cohesive, taut strand.
   - A thread where only 1 of 5 occurrences coincides (Witness 3) visibly **splits into plies** at the seam: one slender filament crosses while the remaining four fray or deflect — letting the visitor *see* partial coincidence without reading a formula.
2. **Distributional Distance $W_1(A, B)$ as Seam-Crossing Sweep**:
   - Instead of a single line from one median point to one answer point, low $W_1$ keeps the crossing compact and perpendicular to the seam, while high $W_1$ stretches a translucent fan/ribbon across the vertical span between the two occurrence distributions.
3. **Negation-Cue Annotation as Seam Knot Mark**:
   - When an occurrence sits within $\pm 5$ tokens of a negation cue (`not`, `never`, `without`), mark its seam pinhead with a hollow/crossed stitch and show the cue directly inside the verbatim passageway — reminding the visitor that shared vocabulary may carry opposite claims.
4. **Corpus-Reference Identity (`BG-05`)**:
   - Stamp the selvedge with the active reference cohort (`32-Work baseline` vs `39-Work hydrated`) so the visitor knows IDF weights are relative to a declared background estate.

---

## 4. BG-05 Corpus-Reference Ablation Summary (`32-Work Baseline` vs `39-Work Hydrated`)

Measured with untouched `vixen-bias-grain.mjs` (`v1`) across the 32 unchanged baseline Works before and after adding the 7 admitted Batch-B Works:

- **Carrier Set Sensitivity**: `29 / 32` unchanged Works swap at least 1 of their 39 carriers (`mean Jaccard = 0.8940`, `min Jaccard = 0.7727` / `34 of 39` shared on *Quantum Topology Research Prompt Formulation*; `max |Δweight| = 0.0098`).
- **Representative Unchanged Manuscript Pairs**:

| Pair (`τ_lex`) | `32-Work Baseline` (`J/L/R`) | `39-Work Hydrated` (`J/L/R`) | `forward` (`32 → 39`) | `asymmetry` (`32 → 39`) |
|---|---|---|---|---|
| Lock-Free DSP ▷ Low-Latency Tracker (`24`) | `28 / 3 / 8` | `25 / 4 / 10` | `0.7564 → 0.6923` (`-0.0641`) | `+0.3974 → +0.3333` |
| Low-Latency Tracker ▷ Lock-Free DSP (`24`) | `14 / 0 / 25` | `14 / 0 / 25` | `0.3590 → 0.3590` (`0.0000`) | `-0.3974 → -0.3333` |
| Lock-Free DSP ▷ Mixxx DAW (`12`) | `13 / 4 / 22` | `12 / 4 / 23` | `0.3846 → 0.3590` (`-0.0256`) | `+0.2692 → +0.2436` |
| Hermes ▷ Algedonic (`24`) | `3 / 2 / 34` | `3 / 2 / 34` | `0.1026 → 0.1026` (`0.0000`) | `+0.0385 → +0.0256` |
| Algedonic ▷ Hermes (`24`) | `2 / 1 / 36` | `3 / 0 / 36` | `0.0641 → 0.0769` (`+0.0128`) | `-0.0385 → -0.0256` |

Human closure RESERVED. Olúgbohùn. 𝌋‌⟐
