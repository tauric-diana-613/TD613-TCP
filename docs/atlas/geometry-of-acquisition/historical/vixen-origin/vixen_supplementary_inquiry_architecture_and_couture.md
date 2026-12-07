# VIXEN CYBERNETICS — SUPPLEMENTARY INQUIRY
## Intellectual Composition, Editorial Realization, Computational Couture & the Persistent Research Companion

**Receiving intelligence:** Kenough  
**Integration target:** PR `#1730` (`research/vixen-dual-estate-encyclopedia-20261108`)  
**Preserved Seventh Fitting predecessor:** `ac4e6d2ce280bb4e15116901ea019ce4edabb429`  
**Bounded local corrective successor:** `b27c766df9747b8a47955329f0066ef0efa579ca`  
**Jurisdiction:** Local investigation, forensic architectural characterization, and bounded exploratory prototypes only.  
**Disposition:** Human aesthetic adjudication and integration authorization remain strictly reserved. Zero push, merge, deployment, or AI provider integration performed.

> [!IMPORTANT]
> Throughout this document, **Demonstrated Capabilities**, **Bounded Corrective Work**, **Exploratory Prototypes**, and **Prospective Architectural Commissions** are strictly segregated. No exploratory studio render or architectural blueprint mutates Vixen's canonical 39-Work / 60-manifestation source census, Opus's 11 SHA-256-pinned Bias Draft / Bias Grain artifacts, or the Opera's live production surface.

---

## I. The Salon Beyond Two Individual Works

### 1. Bilateral Grammar vs. Two-Object Restriction

Opus's Bias Draft and Bias Grain instruments established a durable **bilateral visual and computational grammar** — an ordered encounter `Side I ▷ Side II` contrasted with its converse `Side II ▷ Side I` across a visible seam. Forensic inspection of `app/encyclopedia/vixen-estate/synthesis-salon.mjs`, `vixen-bias-grain.mjs`, and `vix-cyb.html` confirms that the **bilateral polarity (`Left ▷ Right`)** is currently hard-coupled to a **cardinality restriction of `1 × 1` individual canonical Works**:

- `vix-cyb.html` mounts exactly two `.vs-source-card` source pickers (`salon_can_stage_3_works_simultaneously: false`).
- `vixen-bias-grain.mjs` accepts `(textA, textB, tauLex)` as two flat strings from two individual Works.
- `makePodiumScore` accepts `work_ids` as a two-element pair (`wA`, `wB`) drawn exclusively from `corpus.works`.

**Key Architectural Distinction:** A *bilateral encounter* (`A ▷ B`) does **not** require `|A| = |B| = 1`. Either side of the seam may hold an independently identified **constellation** of research objects:

| Encounter Topology | Archetypal Example | What the Bilateral Seam Tests |
| :--- | :--- | :--- |
| **`1 × 1` (Preserved Opus Foundation)** | `Algedonic Systems` ▷ `Lock-Free DSP` | Direct textual/positional seam & exact Opus Bias Draft / Bias Grain metrics |
| **`1 × k` (Single Anchor vs. Constellation)** | Norbert Wiener (*Cybernetics*, 1948) ▷ `{C1 Algedonic, C2 DSP, C3 Glove, C1 Viable AI}` | Which Vixen Works carry distinct structural debt vs. departure from a shared historical anchor |
| **`k × 1` (Constellation vs. Proposition)** | `{5 Vixen Manuscripts}` ▷ Em's expression `S ≠ W ≠ A` | Whether a formal separation claim survives uniformly across manuscripts or is carried by only 1–2 texts |
| **`m × n` (Multi-Domain Encounter)** | `{1 + 1 = 3, Quotient Obstruction}` ▷ `{Mathematical, Phenomenological, Computational Corpus (6–7 objects)}` | Cross-domain convergence vs. vocabulary collision across heterogeneous genres |
| **`Synthesis × Counterexamples`** | Candidate Unified Synthesis ▷ `{3 Counterexamples + 1 Pending Draft}` | Direct falsification pressure against a candidate thesis inside the Salon itself |

### 2. Why Naive Concatenation Fails (FADT & Aperture Grounds)

Concatenating all texts on Side I into one mega-string `concat(A_1, ..., A_m)` and running `measureBiasGrain` directly is **mathematically invalid** for three distinct reasons:

1. **Median-Position Destruction:** Because `vixen-bias-grain.mjs` measures term positions as normalized character fractions in `[0, 1]` and computes `posLead = median(arr)`, concatenating `m` documents turns arbitrary list ordering of Side I into artificial positional distance `delta`, creating spurious `LOOSE` collapses or phantom `JOINED` alignments purely from array permutation.
2. **Length & Frequency Dominance (Quota Collapse):** One 40-page manuscript concatenated with a 12-token expression (`S ≠ W ≠ A` or `1 + 1 = 3`) drowns out the short expression's positional support and saturates `top-K` token windows.
3. **FADT Admissibility Erasure:** Under Finite Admissibility Descent, collapsing `m` independently identified objects into an unlabeled blob destroys fiber attribution — the operator can no longer tell whether a bridge is supported by *all* objects on Side I (`⋂ S_i`) or by *only one* outlier object (`⋃ S_i`).

### 3. Proper Mathematical Architecture for `m × n` Constellations

To generalize the Salon while preserving Opus's `1 × 1` instrument intact as the exact leaf operator (`m = n = 1`):

1. **Bipartite Pairwise Tensor `M(A_i, B_j)`:** For `A = {a_1, ..., a_m}` and `B = {b_1, ..., b_n}` (capped sensibly at e.g. `m, n <= 8` per side for interactive latency, giving `<= 64` leaf evaluations):
   - Evaluate every ordered leaf pair `(a_i, b_j)` and its converse `(b_j, a_i)` through the untouched `1 × 1` comparator kernel (or typed expression/concept matcher when an object is a short formal expression).
   - Record three distinct collective summaries rather than one lossy average:
     - **Intersection Core (Strong Support):** Terms/relations bridging `a_i ↔ b_j` across *all* or a supermajority of side members.
     - **Union Envelope (Broad Reach):** Any bridge appearing in at least one `(a_i, b_j)` pair.
     - **FADT Gap Witness (`⋃ \ ⋂`):** The explicit set of bridges that appear in the union but fail universal descent — disclosing which single member created the bridge.
2. **Leave-One-Out (LOO) Structural Ablation:** For every object `x ∈ A ∪ B`, compute:
   $$\Delta_{\text{LOO}}(x) = \text{Metric}(A, B) - \text{Metric}((A \cup B) \setminus \{x\})$$
   This reveals immediately whether removing Wiener, or removing `Algedonic Systems`, collapses the seam or leaves the remaining constellation invariant.
3. **Encounter-Order Permutation Sensitivity:** Distinguish **macro-reversal** (`A ▷ B` vs. `B ▷ A`, preserving Opus's exact `I ▷ II` / `II ▷ I` switch) from **within-side permutation** (which must be strictly **order-invariant** by set semantics so dragging objects inside Side I never manufactures fake order asymmetry!).
4. **Exact Descent to Opus's `1 × 1` Instrument:** Clicking any cell `(a_i, b_j)` in the constellation matrix — or staging `|A| = |B| = 1` — descends *directly* into Opus's preserved Bias Draft / Bias Grain loom with zero alteration to his SHA-256-pinned engine.

---

## II. Scope & Identity of Callable Research Objects

### 1. Current Census Boundary vs. Typed Research-Object Horizon

Today, `vixen-performer-source-roster.mjs` (`assertLocalVixenSourceRoster`) and `synthesis-salon-engine.mjs` (`checkSalonCorpus`) rigorously pin Vixen's canonical corpus at **39 Works / 60 manifestations** (`32` baseline + `7` Batch-B original scholarship, including `Cognitive Time And Synchronicity Research` with verbatim non-Em attribution). Live Playwright verification (`W6`) confirmed:
- `external_wiener_callable_in_salon: false`
- `VIXEN_STUDY_TRAY` (`vix-cyb.html`) rejects any ID outside canonical Work/Method/Track IDs (`knownTrayId`).

That census discipline is a **virtue** — external scholarship and derived expressions must NEVER inflate the `39 Works / 60 manifestations` archival count. The right architecture separates **Archival Census Membership** (`corpus_estate: 'CANONICAL_VIXEN_39'`) from **Callable Research-Object Class** (`object_kind`).

### 2. Shared Typed Research-Object Schema (`TypedResearchObject/v1`)

| `object_kind` | Archival Census Impact | Concrete Examples | Measurement Adapter |
| :--- | :--- | :--- | :--- |
| `CANONICAL_WORK` | Member of `39 Works` | `emwork_085223e7...` (*Algedonic Systems*) | Full Opus Bias Grain + 5-Clock + Cluster profile |
| `SOURCE_MANIFESTATION` | Member of `60 Manifestations` | Specific `.md` vs. `.pdf` fork of a Work | Manifestation-level text/checksum span index |
| `EXTERNAL_SCHOLARSHIP` | `0` (Distinct External Citation) | Norbert Wiener (*Cybernetics*, 1948), Ashby, Beer, prospective *Cadenza* | User-supplied excerpt/metadata + declared citation SHA-256 (`source_admitted: false`) |
| `MATHEMATICAL_EXPRESSION` | `0` (Formal Proposition) | `S ≠ W ≠ A`, `1 + 1 = 3`, `P₁₁₁ x = x - mean(x)·1` | Symbolic-token & predicate witness matcher (never length-penalized by prose tokenizer!) |
| `QUOTED_PASSAGE` | `0` (Bounded Span) | Verbatim paragraph or highlighted claim | Span-anchored excerpt with parent Work/source link |
| `DOCUMENTARY_RECORD` | `0` (Archival / Local Intake) | Staged local `.md`/`.txt` note, correspondence, gate receipt | Metadata + SHA-256 (or opt-in local in-memory lexical compare, never persisted raw) |
| `PROTOCOL_OR_MEASUREMENT` | `0` (Apparatus / Diagnostic) | Any of the `21` documentary methods, `LAB_TCC-01..07`, SVD κ(A) trace | Parameterized diagnostic profile |
| `MANIFEST_OR_SYNTHESIS` | `0` (Derived / Working Thesis) | Unified Synthesis candidate, Saved Manifesto, Counterexample, Inquiry Lens Receipt | Recursive encounter input (`derived_from[]` lineage preserved; `empirical_credit: 0`) |

**Strict Governance Invariant:** Every object carries `census_class: 'CANONICAL_VIXEN_39' | 'EXTERNAL_CITATION' | 'FORMAL_PROPOSITION' | 'DERIVED_ARTIFACT' | 'LOCAL_PENDING'`, ensuring no external scholar, expression, or Manifesto can ever masquerade as an admitted canonical Vixen Work.

---

## III. The Salon's Intellectual Centerpiece

### 1. Current Operative Topology (Verified from `vix-cyb.html` & `synthesis-salon.mjs`)

Currently, the Salon contains six distinct intellectual modules whose visual hierarchy does not yet match their conceptual centrality:

1. **Unified Synthesis Ranking (`renderCandidates` in `vix-cyb.html`):** Computes 8-axis weighted fit scores across candidate syntheses, rendered below the inquiry box as uniform dark cards.
2. **Leads & Active Research Question (`#ciQuestionInput`, `#ciMethodInput`, `#ciLagInput`):** Drives `deriveSynthesisHeadline(live)` and updates `#synthResearchQuestion` on Entrance.
3. **Dares / Conjectures (`renderConjectures`):** Falsifiable provocations derived from the active pair/question, rendered as secondary chips.
4. **Dynamic Manifesto (`renderSalonCribAndManifesto`):** Live working Manifesto draft synchronized to the active pair and mathematical crib.
5. **Saved & Featured Manifestos (`vixen-salon-manifestos.mjs`):** Persisted in `localStorage` (`vixen.salon_manifestos.v1`); enforces `>= 2` unique Works (deduplicating `.md`/`.pdf` forks by `work_id`), 10-component scoring, and explicit human ratification before Entrance flagship promotion (`#vixenEntranceFlagshipManifesto`).
6. **Inquiry Lens & Shared-Word Seam (`vixen-lens-manifest.mjs` + `vixen-bias-grain.mjs`):** Sits at the seam between the two selected Works.

**Current UX Friction:** The highest-level intellectual product of the entire Opera — the **Unified Synthesis** — currently reads like a secondary telemetry row rather than the Salon's unmistakable centerpiece, AND it is a dead end (you can "promote" its headline text, but you cannot click one gesture to stage its supporting constellation into the Salon seam or pull it into the Material Register as a callable research object).

### 2. Centerpiece Architecture (Witnessed in Prototype Realizations 5 & 6 below)

- **Hero Editorial Spread (`PLATE I · UNIFIED SYNTHESIS CENTERPIECE`):** Present the active leading Unified Synthesis as a full-scale pearl-vellum facing folio opposite the obsidian Coupled Featured Manifesto plate — immediately displaying its rubric fit, formal expression (`S ≠ W ≠ A ∧ d/dt_plant ≠ d/dk_layer`), active question, mandatory falsifier, constituent typed objects (canonical Works + dashed external scholarship), and explicit `EMPIRICAL CREDIT: 0` epistemic seal.
- **Navigable Synthesis Carousel:** Place a tactile ranked strip directly beneath the centerpiece (`RANK 01`, `RANK 02`, `RANK 03`, …) allowing the visitor to audition rival candidate syntheses without losing their staged Salon pair or scrolling away from the Manifesto plate.
- **One-Gesture Constellation Staging & Recursive Callable Identity:** Give the centerpiece two explicit, reversible actions:
  1. `Stage Entire Constellation in Salon →` (loads all constituent Works/objects into the Salon sides, preserving prior pair for undo).
  2. `Add Synthesis to Material Register` (treats the synthesis itself as a `MANIFEST_OR_SYNTHESIS` research object so the visitor can pit Synthesis #1 against Synthesis #2 or against a Counterexample!).

---

## IV. Synthesis–Manifesto Coupling

### 1. Typed Relational Grammar Beyond Simple "Linked / Unlinked"

Currently, a materialized Edition seeds a Manifesto with a single static string `relation: winningSynthesis.title`, and saved Manifestos carry no structured stance toward rival Unified Syntheses. To preserve genuine intellectual friction without forcing premature consensus, coupling should support **four explicit, typed relations**:

| Relation Type | Computational / Structural Signal | Human Editorial Meaning |
| :--- | :--- | :--- |
| `SUPPORTS` | Shared Work/expression overlap ≥ 2 + aligned falsifier domain + non-collapsing seam | Working thesis builds directly on the ranked synthesis's structural invariants |
| `CHALLENGES` | Overlapping Work constellation + conflicting falsifier or reversed order dominance (`II ▷ I`) | Working thesis disputes the synthesis's framing while preserving the same source base |
| `DEVELOPS` | Strict superset constellation (adds new Works, external scholarship, or formal expression) | Extends a synthesis into an adjacent cluster or external theoretical context |
| `COUNTEREXAMPLE` | Targeted refutation fixture where `Null Collapse` or `rank < 2` triggers the synthesis's own falsifier | Preserved adversarial witness blocking unearned promotion |

### 2. Computational Ranking ≠ Human Ratification

- **What computation may score:** Coverage overlap (Jaccard over typed constituent IDs), falsifier keyword/invariant alignment, seam survival ratio under `Null Collapse`, and 10-component Manifesto structural completeness (already implemented in `vixen-salon-manifestos.mjs`).
- **What computation may NEVER do:** Auto-ratify a Manifesto, silence a `CHALLENGES` / `COUNTEREXAMPLE` Manifesto merely because a Unified Synthesis has a higher rubric percentage, or collapse unresolved tension into a single consensus score. Unresolved tension remains visually co-present on the facing plate (obsidian Manifesto opposing vellum Synthesis).

---

## V. The Entrance as Editorial & Optical Realization

### 1. Exact Current Dynamic Wiring (Audited in `vix-cyb.html` & `vixen-opera-edition.mjs`)

| Entrance DOM Slot | Current Wiring Source | Actually Responds to Live Synthesis / Edition? | Limitation Today |
| :--- | :--- | :--- | :--- |
| `#synthLeftSpine` | `applyHeadline(h)` (`vix-cyb.html:6892`) | **Yes** (synthesis regime spine text) | Static vertical mono string; untouched by Edition surfaces |
| `#synthPatternSubtitle` | `applyHeadline(h)` (`vix-cyb.html:6890`) | **Yes** (synthesis subtitle) | Stuck on `cand-phasonic-frontispiece` across Composer encounters (Axis 7 ceiling) |
| `#synthHeroStatement` | `applyHeadline(h)` (`vix-cyb.html:6906`) | **Yes** (multi-line hero statement) | Always fixed to default regime unless manually overridden in Salon |
| `#synthResearchQuestion` & `Meta` | `applyHeadline(h)` + `vixen-opera-edition.mjs` | **Yes** (repaired in `b27c766df` so Edition survives boot fetch!) | Previously overwritten back to baseline by async `podium-synthesis.json` fetch |
| `#synthAxiomMarginalia` | `applyHeadline(h)` (`vix-cyb.html:6898`) | **Yes** (marginalia chips) | Not coupled to active Edition's optical/falsifier state |
| `#vixenEntranceFlagshipManifesto` | `vixen-salon-manifestos.mjs` | **Yes** (human-ratified flagship Manifesto only) | Correctly gated on ratification; empty until a Manifesto is ratified |
| Frontispiece / Optical Field | `vixen-live-mesh-rgi13.mjs` (dimmed `opacity: .24`) | **Partially** (now responds to `vixen:edition-optics` `mesh_intensity` in `b27c766df`) | Opaline (`RGI14`) parked; Phoenix `--dd-phasonic-gamma` unused; static framing |

### 2. Subtle Editorial & Optical Responsiveness Without Announcing "Here Is a Theory"

The Entrance should read as an **editorial frontispiece whose atmospheric tension shifts with the active inquiry**, never as an explanatory dashboard proclaiming a theory:

- **Typographic Cadence:** Let `#synthHeroStatement` and `#synthResearchQuestion` breathe with Phoenix's bounded citational tracking (`--dd-citational-tracking`, clamped to `0.06em–0.14em`) and italic rose emphasis on the active inquiry's tension pivot — subtle enough that a first-time reader feels editorial poise rather than UI telemetry.
- **Peripheral Optical Selvedge:** Keep the hero artwork and center reading zone completely protected (respecting the `excludeFrontispiece` cloth invariant), while letting `RGI15` constructive maxima trace delicate champagne-and-rose selvedge ticks along the Entrance's outer margins — calming to stillness under `prefers-reduced-motion` or Rest mode.
- **Silent Flagship Provenance:** When an Edition or ratified Manifesto is active, carry its exact edition stamp or ratified Manifesto quote in `#vixenEntranceFlagshipManifesto` with one-click descent into the Salon centerpiece (`Inspect in Salon →`) and visible `LOCAL PRESENTATION · CREDIT 0` custody discipline.

---

## VI. Computational Couture — Forensic Audit Across All Four Visual Inheritances & Exploratory Prototypes

### VI.A — Complete 12-Surface + Broader Opera Visual Utilization Matrix

Forensic audit of all 63 modules in `app/encyclopedia/vixen-estate/` plus `vix-cyb.html`, `vixen-phoenix-opera.css`, and `vixen-second-fitting-couture.css` reveals a striking pattern: **Vixen already possesses rich, mathematically grounded visual engines that were built, qualified, and then parked, dimmed, or left disconnected from live UI state.**

| Surface / Visual Subsystem | Owning File(s) | Inheritance | Current Utilization Classification | Exact Forensic Status |
| :--- | :--- | :--- | :--- | :--- |
| **`00_entrance`** | `vix-cyb.html`, `vixen-foyer.mjs`, `vixen-opera-edition.mjs` | All 4 | **Partially Operative / Mostly Static** | Text slots hydrate live (`#synthResearchQuestion` boot-race fixed in `b27c766df`), but frontispiece framing and optical margin cadence are static. |
| **`01_works_catalog`** | `vix-cyb.html`, `vixen-opera-edition.mjs` | Opus + Seventh | **Operative (repaired)** | `[data-select-work]` spotlight highlighting repaired in `b27c766df` (previously mismatched selector `[data-work-id]` yielded `0` live highlights). |
| **`01_works_analytics`** | `vix-cyb.html`, `vixen-works-analytics.mjs` | Seventh | **Operative (Illustrative)** | Cluster focus attribute + 4 epistemic tiers active; no optical/operator visual coupling. |
| **`02_observatory`** | `observatory-electric-foundry.mjs`, `observatory-foundry-kernel.mjs` | Operator + Amari | **Operative (True Mathematical Engine)** | Live 6-lab mathematical bench (`P₁₁₁`, SVD, 5 clocks, XOR synergy) wired to Edition lab order + dials; cleanest visual-math binding on site. |
| **`03_salon_leads` (Folded Cuirass)** | `vixen-folded-cuirass.mjs`, `synthesis-salon.mjs` | Operator + Amari | **Operative (repaired)** | Dominant live Salon compositor (`SALON_COMPOSITOR === 'FOLDED_CHROME'`); wired to `vixen:edition-optics` `fold_gain` in `b27c766df`. |
| **`03_salon_leads` (Bias Draft & Bias Grain)** | `vixen-bias-draft.mjs`, `vixen-bias-grain.mjs` (11 pinned files) | Opus Couture | **Operative & Preserved (11/11 SHA-256)** | Full 39-carrier directional veil + interactive lexical seam SVG; untouched and rock-solid. |
| **`03_salon_leads` (Inquiry Lens)** | `inquiry-lens-kernel.mjs`, `vixen-lens-manifest.mjs` | Seventh (Rehabbed Phoenix) | **Operative (repaired)** | Sensitivity SVG bar now causally tracks `Lens Weight` slider, strict `τ₀` floor, and `NEUTRAL` reset (`b27c766df`). |
| **`03_salon_manifestos`** | `vixen-salon-manifestos.mjs` | Seventh | **Operative (Static Editorial)** | Functional 10-score CRUD & rollback repaired in `b27c766df`; visually flat dark card without Synthesis facing-plate prominence. |
| **`04_folios`** | `vix-cyb.html`, `vixen-opera-edition.mjs` | Opus + Seventh | **Static / Notice-Only** | Edition attaches `data-edition-folio-pair` + notice strip; does not visually couple facing folios optically. |
| **`05_methods`** | `vix-cyb.html`, `vixen-opera-edition.mjs` | Opus + Seventh | **Operative (repaired)** | `[data-inst-family]` & `#protocolsListContainer` row highlights repaired in `b27c766df` (previously `0` live highlights). |
| **`06_gates`** | `vix-cyb.html`, `vixen-opera-edition.mjs` | Opus + Seventh | **Operative (Custodial Static)** | Highlights focused `UNADJUDICATED_PAIR` gate cards cleanly without collapsing unresolved identity. |
| **`07_refusals`** | `vix-cyb.html`, `vixen-opera-edition.mjs` | Opus + Seventh | **Static (Custodial)** | Displays claim ceiling notice; intentionally restrained tribunal layout. |
| **`podium_composer` & `La Répétition Générale`** | `human-podium.html`, `vixen-ai-journey.mjs`, `vixen-repetition-generale.mjs` | Seventh | **Operative (Text/Table Only)** | Rich 12-surface Accept/Hold rehearsal table, but passes `visual_proposals: []` (disabling open-form visual auditions!). |
| **`share_and_search`** | `vix-cyb.html`, `vixen-opera-edition.mjs` | Seventh | **Operative (Metadata/Placeholder)** | Updates `<meta>` descriptions and `#globalSearchInput` focus placeholder & reverts cleanly. |
| **`RGI11` Glinda Electric Veil** | `vixen-salon-light.mjs` | Operator + Amari | **Superseded / Parked** | Yielded to `FOLDED_CHROME`; retained for regression tests and lineage only. |
| **`RGI13` Living Mesh** | `vixen-live-mesh-rgi13.mjs` | Operator + Amari | **Operative — Heavily Dimmed** | Active background canvas, suppressed to `opacity: .24` by Seventh Fitting CSS Section 12.1; now modulates on `vixen:edition-optics`. |
| **`RGI14` Opaline Electric Couture** | `vixen-opaline-couture-rgi14.mjs` | Operator + Amari | **Self-Parked at Runtime** | Exits immediately (`if (SALON_COMPOSITOR === 'FOLDED_CHROME') return;`) — 39 Loom ribs & 15 curved hoops run **only headlessly**! |
| **`RGI15` Beat Radiometry** | `vixen-beat-radiometry-rgi15.mjs` | Operator + Amari | **Operative (Headless + Cuirass)** | Analytic constructive maxima, Reinhard transfer, Nyquist guard; **critical IEEE-754 ULP bug (`2.4000000000000004 > 2.4` crashing 43/741 Work pairs) repaired in `b27c766df`**. |
| **`Swarm` 39-Agent Flocking Painter** | `observatory-swarm-composition.mjs` | Operator + Amari | **Headless Candidate Only** | Fully implemented D₃/φ 39-agent renderer, never mounted on a live canvas. |
| **`OFCP` Open-Form & Score Auditions** | `observatory-open-form-protocol.mjs`, `observatory-score-auditions.mjs` | Operator + Amari | **Dormant in Human Podium UI** | Fully tested declarative visual audition pipeline, starved by `visual_proposals: []` in `vixen-ai-journey.mjs`. |
| **Phoenix Opera CSS Vars & Staves** | `vixen-phoenix-opera.mjs`, `vixen-phoenix-opera.css` | Antigravity Phoenix | **Partially Declared / Partially Unused** | `--dd-paratactic-gap` & `--dd-citational-tracking` consumed in `vixen-phoenix-opera.css:727,730`; `--dd-phasonic-gamma` is computed and set in JS but **never consumed by any CSS rule**! |
| **Opus Couture Makeover (`v6`/`v6.1`)** | `vixen-second-fitting-couture.css` | Opus Couture | **Active (Partially Tamed by Sec. 12)** | Established Atelier plate hierarchy, 3px silver selvedge, corner cartouche, pearl vellum vs. obsidian contrast; Seventh Fitting Section 12 muted chrome/neon and dimmed ambient light. |

### VI.B — Four-Operator Governed Visual Architecture Recovery

The Operator + Amari four-operator architecture (`P₁₁₁` nullspace projection, `V(η, n)` bilinear visibility, `RGI15` analytic beat radiometry + Nyquist guard, and `RGI14` Opaline 39-rib / 15-hoop geometry) is **already implemented and tested** — it simply isn't governing page-level layout or framing beyond the Salon cuirass:
- **Layout Governance Potential:** `P₁₁₁` projection coordinates (`[-0.35, +0.35]`) can deterministically modulate facing-plate column ratios (`1.05fr : 1fr` through `1.35fr : 1fr`), making asymmetry across an encounter physically palpable in grid proportion without breaking readability.
- **Resurrecting `RGI14` Without Fighting `Folded Cuirass`:** Instead of competing for the same Salon backdrop, `RGI14` Opaline hoops belong as a **peripheral, contrast-bounded architectural frame** behind editorial spreads (such as the Unified Synthesis centerpiece or Observatory foyer), clamped below `BEAT_POLICY.peak_budget = 2.4` and cleanly masked behind opaque pearl-vellum / obsidian reading plates.

### VI.C — Reciprocal Composition Across All Four Inheritances

Rather than choosing *either* Opus's matte quiet luxury *or* Amari's four-operator optics *or* Antigravity's Phoenix cadence, the four inheritances compose cleanly as a **three-stage reciprocal pipeline**:

```text
Stage 1 · Mathematical Ground (Operator + Amari: P111, SVD κ, RGI15 constructive maxima, RGI14 39-rib Opaline)
   ↓ emits bounded geometric/radiometric tokens (wavelength λ_beat, peak coordinates, emission <= 2.4)
Stage 2 · Temporal & Typographic Cadence (Antigravity Phoenix: H(u) interference stave, paratactic gap, logarithmic tracking)
   ↓ modulates reading rhythm & structural fracture state (Normal vs. Order Δ vs. Null Collapse vs. Hold)
Stage 3 · Material Chassis & Couture Finish (Opus v6/v6.1 + Seventh Fitting OFL Quartet + Cybergoth Fairy Lace)
   ↓ renders crisp pearl-vellum vs. matte-obsidian facing plates framed by rose-pink computational lace selvedges
```

### VI.D — Return of Ambitious Cybergoth Fairy Pink Ornamentation (Under Zero Purple Law)

Seventh Fitting (`ac4e6d2ce`) successfully eliminated "2002 Xanga" neon tackiness and enforced Zero Purple Law (`tests/vixen-palette-contract.test.mjs`), **but over-corrected toward austerity**, draining Vixen of its signature cybergoth fairy-pink luminosity. Reintroducing ambitious ornamentation without regression requires three strict material rules:

1. **Matte Ground + Surgical Luminosity:** Keep `>= 88%` of viewport area in true matte raven obsidian (`#090b0f`–`#10141b`) and crisp pearl vellum (`#f4f1ea`) with `0` plum/violet washes (`--violet` stays banned; `🚬 🩰` bottom-left rail seal preserved untouched).
2. **Computational Lace & Constructive Star Glints (`#ff91af` / `#ff4f9f` / `#e8d7a8`):** Paint fine 1px hairline Bezier selvedges and radial constructive star glints **only at mathematically measured `RGI15` peak coordinates** — turning ornament into a delicate fairy-pink couture hem rather than arbitrary gradients.
3. **Ornament Must Tell the Truth:** Under **Null Collapse** (`τ₀` floor fracture) or **Consequential Hold**, the continuous fairy-pink computational lace **visibly fractures into dashed gaps**, peak star glints dim, and the Phoenix interference stave shifts to a broken rose waveform. Beauty and epistemic honesty become the *same* graphical primitive.

### VI.E — Layout Intelligence & Open-Form Successor Visual Architectures

Today, `vixen-ai-journey.mjs` passes `visual_proposals: []` into `makePodiumScore`, forcing `selectVisualArchitecture` to return `CURRENT:LAB_TCC-01` (`fitness: 0.35`) on every encounter. Unblocking Vixen's already-coded `observatory-open-form-protocol.mjs` and `observatory-score-auditions.mjs` requires **zero arbitrary script execution**:
- Supply declarative `OFCP` scene proposals (`declarative_scene` JSON validated by `observatory-score-auditions.mjs`) representing genuine visual alternatives (e.g., *Opaline Ribbon Spread*, *39-Agent D₃/φ Swarm Field*, *Bipartite Constellation Lattice*, *Folded Cuirass Diptych*).
- Let `makePodiumScore` score them mathematically alongside the installed default, preview eligible audition studies inside *La Répétition Générale*, and keep human acceptance required before any visual form becomes active.

### VI.F — Ornament, Accessibility, Reduced Motion & Usability

- **Non-Visual Semantic Twins:** Every ornamental signal in our comparative prototype carries an explicit textual/numeric twin (`λ_beat`, `Peaks = 11/11`, `Emission = 2.40/2.4`, `H(u)`, `STATE: NULL COLLAPSE`), with decorative `<canvas>` and `<svg>` layers marked `aria-hidden="true"`.
- **Contrast Discipline:** Pearl vellum plates use deep charcoal `#15181e` body ink (`> 15:1` contrast) and deep rose-ink `#9f1d4e` (`> 6.2:1` on vellum) for formulas; obsidian plates use `#f4f1ea` and champagne `#e8d7a8` (`> 12:1`), keeping rose `#ff91af` strictly for accents, italics, and ≥14px bold badges.
- **Reduced Motion & Mobile (`390px`):** Temporal phase oscillation halts immediately under `prefers-reduced-motion: reduce` while retaining static constructive lace coordinates. CSS custom properties (`--split-cols`) yield cleanly to single-column stacking below `960px` (verified in `05c_reciprocal_mobile_390.png` below after catching and fixing an inline-grid overflow bug during visual inspection!).

### VI.G — Bounded Exploratory Comparative Visual Prototypes (Real Chromium `@2x` Witnesses)

All six realizations below were executed in live Chromium (`1440×900@2x` and `390×844@2x`, zero page errors, self-hosted OFL fonts loaded) using Vixen's **actual committed engines** (`observatory-foundry-kernel.mjs`, `vixen-beat-radiometry-rgi15.mjs`, `vixen-opaline-couture-rgi14.mjs`, `vixen-phoenix-opera.mjs`, `dollhouse-design-grammar.mjs`) against the **exact same intellectual surface** (*Unified Synthesis Centerpiece + Coupled Featured Manifesto + Multi-Object Constellation including Norbert Wiener & `S ≠ W ≠ A`*):

````carousel
![Realization 1/6 — Seventh Fitting Baseline (ac4e6d2ce): Matte raven obsidian & pearl vellum editorial spread with zero active optical operator coupling.](couture_exploratory_witnesses/01_seventh_baseline.png)
<!-- slide -->
![Realization 2/6 — Four-Operator Governed Architecture (Operator + Amari): Resurrected live RGI14 Opaline 39-rib curved corset hoops + RGI15 measured constructive maxima + P111-governed 1.20:1 column proportion.](couture_exploratory_witnesses/02_four_operator.png)
<!-- slide -->
![Realization 3/6 — Phoenix Opera Architecture (Antigravity): Live computePhasonicInterference() + renderPhasonicStaveSVG() + paratactic gap (18px) & logarithmic citational tracking (0.099em).](couture_exploratory_witnesses/03_phoenix_opera.png)
<!-- slide -->
![Realization 4/6 — Opus Recovered Couture Makeover (v6/v6.1): Atelier plate chassis with 3px chrome selvedge, corner cartouche, vellum-vs-obsidian facing diptych, and 2px rose incision.](couture_exploratory_witnesses/04_opus_couture.png)
<!-- slide -->
![Realization 5/6 (Forward I ▷ II) — Reciprocal Cybergoth Fairy Computational Lace Encounter: Three-stage reciprocal fusion — RGI14/15 live opaline & measured maxima pink star glints, Phoenix interference stave, Opus plate chassis, rose italic display pivot, and 3-rank navigable synthesis carousel.](couture_exploratory_witnesses/05_reciprocal_cybergoth_lace_forward.png)
<!-- slide -->
![Realization 5b/6 (Null Collapse State) — Truthful Ornamental Fracture: Identical reciprocal surface under τ₀ Null Collapse — top computational lace selvedge visibly breaks into dashed gaps, constructive maxima glints dim, and the Phoenix stave fractures to a single dashed rose wave.](couture_exploratory_witnesses/05b_reciprocal_cybergoth_lace_collapse.png)
<!-- slide -->
![Realization 6/6 — Refractive Loom Spread + Persistent Podium Companion: Full constellation centerpiece + coupled Manifesto + docked Persistent Podium & Typed Material Register (WORK / EXT SCHOLAR / EXPRESSION / RECEIPT) over live RGI14/15 optics.](couture_exploratory_witnesses/06_independent_refractive_loom_companion.png)
<!-- slide -->
![Realization 5c/6 — Mobile 390×844@2x Witness: Reciprocal Cybergoth Lace Encounter stacked cleanly at 390px viewport with zero horizontal clipping, 2×2 metric strip, preserved lace selvedge, and full carousel legibility.](couture_exploratory_witnesses/05c_reciprocal_mobile_390.png)
````

---

## VII. The Persistent Podium Research Companion

### 1. Structural Bottleneck Solved

Today, `vix-cyb.html` (the eight Opera rooms) and `vix-cyb/human-podium.html` (the Podium workspace for Maestro & Composer) live on **separate HTML documents**. Navigating to Podium tears down the Salon, Observatory, and Works DOM — forcing the researcher to choose between *inspecting the materials* and *directing the Podium*.

### 2. Three-State Companion Geometry (Preserving Standalone Podium & Role Exclusivity)

| State | Desktop Geometry (`>= 1024px`) | Mobile Geometry (`390px`) | Role & Custody Discipline |
| :--- | :--- | :--- | :--- |
| **1 · Minimized** | Compact corner pill (`Podium · Role: COMPOSER · 5 Objects · Notes: OFF`) next to existing rail | Single sticky bottom bar trigger (`44px` tap target) | Zero visual intrusion during quiet reading; displays active role & cart badge |
| **2 · Docked Companion** | `316px` right-hand collapsible rail (witnessed in Realization 6 above) coexisting with Entrance, Works, Salon, Observatory, and Folios | Half-height bottom sheet (`55vh`, swipe/button dismissible) | Live Material Register, quick `Stage in Salon`, live Inquiry Lens receipt & Maestro trail, one-click `Compute Score` |
| **3 · Expanded Workbench** | Full-bleed modal/drawer overlay (`92vw`) hosting full Composer workbench & *La Répétition Générale* 12-surface rehearsal | Full-viewport overlay sheet with explicit `Close / Rest` header | Never destroys underlying Salon/Works scroll state; standalone `podium.html` & `human-podium.html` remain 100% preserved for direct entry & archival export |

**Non-Negotiable Role Firebreak:** Switching between `MAESTRO` (read-only route conductor) and `COMPOSER` (edition rehearsal) inside the Persistent Companion MUST retain the existing explicit session-reset / role-switch boundary (`vixen-ai-journey.mjs`) and default `Program Notes: OFF` (no silent note authoring or role drift).

---

## VIII. Research Cart Evolved into a Shared Typed Material Register

Rather than maintaining a parallel `VIXEN_STUDY_TRAY` sidebar in `vix-cyb.html` that only accepts canonical IDs and detaches from Podium, **unify the Research Cart inside the Persistent Podium Companion as a Shared Typed Material Register** (`vixen.material_register.v1`):

1. **Full Staged Collection vs. Active Computation Subset:**
   - **Register Collection (Shelf):** Holds any number of staged typed objects (`WORK`, `MANIFESTATION`, `EXT SCHOLAR`, `EXPRESSION`, `PASSAGE`, `DOCUMENT`, `PROTOCOL`, `SYNTHESIS/MANIFESTO`, `RECEIPT`).
   - **Active Computation Subset (`Side I` / `Side II` pins):** Explicit toggle pills assigning a bounded subset (e.g., `1 × 1`, `1 × 4`, `3 × 3`) to the active Salon seam, Observatory bench, or Composer Score — so carrying 12 items on your research shelf never forces a 12-way computation or erases which 2 items are currently on the loom.
2. **Zero Census Confusion:** The Register header explicitly distinguishes `Canonical Vixen Works Staged: 2 / 39` from `External / Expressions / Receipts Staged: 3 (non-corpus)`.

---

## IX. Actual Generative Research Experience — Live Interface-Led Expedition Audit (`W6`)

To ground this architectural inquiry in lived friction rather than speculation, we executed a **real interface-led Playwright research expedition** (`W6` in `browser_witness_interrogation.mjs`) across the current committed Opera (`b27c766df`):
1. Entered at **Entrance** → moved to **Works** → added **3 Works** (`emwork_074ccf9a...`, `emwork_085223e7...`, `emwork_3c6593d8...`) to the Research Cart (`VIXEN_STUDY_TRAY`).
2. Navigated to **Salon** → attempted to stage all 3 Works simultaneously and call Norbert Wiener → typed a live research question (`How does S != W != A plane separation challenge EMA smoothing across 3 Works?`) → engaged the `Unresolved Tension` Inquiry Lens (`framing_receipt` emitted).
3. Navigated to **Human Podium (`human-podium.html?from=salon`)** → started a `MAESTRO` session → inspected `VixenAIModes.handoff()` and browser storage.

### Empirical Context-Survival Audit Table

| Active Research Context Created in Opera | Survived into Human Podium Maestro Handoff? | Verified Empirical Cause |
| :--- | :--- | :--- |
| **3 Works in Research Cart (`saved_cart_ids`)** | **YES (`3 / 3`)** | Persisted via `sessionStorage['vixen.study_tray.v1']` and read by `vixen-ai-journey.mjs`. |
| **Attempt to stage `> 2` Works in Salon** | **BLOCKED (UI ceiling)** | `salon_can_stage_3_works_simultaneously: false` (2 `.vs-source-card` slots hardcoded). |
| **Attempt to call External Scholarship (Wiener)** | **BLOCKED (Schema ceiling)** | `external_wiener_callable_in_salon: false` (corpus-only `<select>` options). |
| **Live Salon Research Question (`#ciQuestionInput`)** | **NO — SILENTLY DROPPED** | `handoff_has_salon_question: false`; `#ciQuestionInput` is not bridged into `vixen-shared-session-bridge.mjs` unless explicitly saved as a Manifesto draft. |
| **Active Inquiry Lens `framing_receipt`** | **NO — SILENTLY DROPPED** | `handoff_has_inquiry_lens_receipt: false`; `vixen-lens-manifest.mjs` only attaches receipt if `vixen.salon_manifesto.v1` already exists, and `handoff()` never reads it. |
| **Shared-Word Seam (`tauLex`, strict survivors, passageways)** | **NO — SILENTLY DROPPED** | `handoff_has_shared_word_seam_counts: false`; computed purely ephemerally inside `synthesis-salon.mjs`. |
| **Observatory Lab Selection & Dials** | **NO — SILENTLY DROPPED** | `handoff_has_observatory_lab_state: false`; `observatory-electric-foundry.mjs` holds lab/dial state only in module memory. |
| **Saved Multi-Work Manifestos** | **NO — SILENTLY DROPPED** | `handoff_has_saved_manifestos: false`; `localStorage['vixen.salon_manifestos.v1']` is never surfaced into Maestro's handoff JSON. |

**Diagnosis:** Moving from Salon to Podium currently experiences **83% context amnesia** (5 of 6 active investigative states vanish silently across the page transition, leaving only the flat list of 3 Cart Work IDs). A researcher conducting serious inquiry across rooms must repeatedly re-type questions, re-select lenses, and re-describe Observatory findings.

---

## X. Generative Collaboration Without Chatbot Architecture

Vixen's greatest UX risk in future AI integration is degenerating into a generic right-hand chatbot sidebar that talks *over* the instruments instead of operating *through* them. Vixen already has the right philosophical antidote: **instrument-mediated collaboration**.

### 1. Three Clean Collaboration Modes (Zero Provider Integration Authorized Now)

| Mode | How Intelligence Interacts with Vixen | Custody & Offline Guarantee |
| :--- | :--- | :--- |
| **Mode 1 · Independent Local Offline (Default)** | Zero external AI; deterministic local engines (Bias Draft, Bias Grain, Inquiry Lens, Observatory 6-Lab Bench, Podium Score, *La Répétition Générale*). | 100% offline ZIP-portable; zero network calls. |
| **Mode 2 · Portable Visiting Intelligence** | Human exports one unified **Investigation Context Packet** (JSON/ZIP bundling Material Register + Active Constellation + Lens Receipt + Seam Counts + Observatory State + Saved Manifestos) to *any* external model (Claude, Gemini, GPT, local LLM) and imports back a **typed Proposal Packet** validated fail-closed before rehearsal. | Zero API keys in browser; visiting intelligence cannot mutate source corpus or bypass *La Répétition Générale*. |
| **Mode 3 · Optionally Resident Instrument Collaborator (Future Commission)** | An opted-in resident collaborator invoked via explicit **instrument actions** (not an open chat box!): e.g. *"Propose Counterexample Constellation"*, *"Draft Falsifier for This Seam"*, *"Critique Synthesis #1 vs. Wiener"*, *"Nominate OFCP Visual Audition"*. Outputs materialize strictly as **rehearsable candidates** inside the Salon/Manifesto/Rehearsal surfaces with mandatory human acceptance. | Never replaces reading surfaces with chat bubbles; maintains `MAESTRO` ≠ `COMPOSER` separation, `Program Notes: OFF` default, and `empirical_credit: 0`. |

### 2. Smallest Consequential Evaluation Prototype (Next-Phase Scope)

Before any LLM provider API is ever wired, the smallest consequential prototype is **Mode 2's Round-Trip Investigation Context Packet (`vixen.investigation_packet.v1`)**:
- **Export:** One button in the Persistent Companion exporting ALL 6 currently dropped contexts from Section IX (`W6`) into a single deterministic JSON packet.
- **Import:** One fail-closed validator accepting a visiting intelligence's structured proposal (`proposed_constellation`, `proposed_question`, `proposed_falsifier`, `proposed_manifesto_draft`, `proposed_ofcp_scene`) and staging it directly into the Salon & *La Répétition Générale* for human inspection and selective Accept/Hold.

---

## XI. Architectural Economy & Developmental Priorities

Rather than tackling Sections I–X as ten disconnected feature requests (which would bloat the Opera and increase fragility), **two unifying architectural substrates** solve eight of the ten bottlenecks simultaneously while *reducing* user-facing complexity:

### Substrate 1 — `VixenInvestigationState` (Shared Typed Session Store)
Replaces fragmented `VIXEN_STUDY_TRAY`, ephemeral Salon inputs, isolated Lens receipts, isolated Observatory lab memory, and separate Manifesto storage with **one canonical, typed, cross-room state object** (`vixen.investigation_state.v1`):
- Instantly cures **Section IX's 83% Salon→Podium context amnesia**.
- Powers **Section VIII's Typed Material Register** (Shelf vs. Active Subset) and **Section II's 8 Callable Object Kinds** without touching the canonical 39-Work census.
- Enables **Section VII's Persistent Podium Companion** across all 8 rooms with zero page reloads.
- Provides the exact schema for **Section I's `m × n` Constellation staging** and **Section X's Mode 2 Portable Investigation Context Packet**.

### Substrate 2 — `VixenCouturePipeline` (Unified Computational Couture + Open-Form Bridge)
Unifies the dormant `RGI14` Opaline, repaired `RGI15` Beat Radiometry, `Phoenix` interference cadence, `Opus` vellum/obsidian plate grammar, and dormant `OFCP` Score Auditions into **one shared optical-editorial contract**:
- Unlocks **Section VI's Reciprocal Cybergoth Fairy Computational Lace** with zero purple violations and truthful Null Collapse / Hold fracture.
- Elevates **Section III's Salon Unified Synthesis Centerpiece + Carousel** and **Section IV's Synthesis–Manifesto facing spread**.
- Feeds **Section V's subtle Entrance editorial/optical responsiveness**.
- Eliminates the Axis 7 expressivity ceiling (`visual_proposals: []` → live `OFCP` auditions, and `work_ids`-aware synthesis candidate scoring!).

### Recommended Sequencing Across Future Commissions

1. **Now (Pre-Integration Decision on PR `#1730`):** Human aesthetic adjudication of Seventh Fitting (`b27c766df`) + decision on whether to integrate the hardened Seventh Fitting baseline first before opening the next architectural phase.
2. **Commission C1 (Foundation):** `VixenInvestigationState` + Persistent Podium Companion (minimized/docked/expanded) + Typed Material Register + Mode 2 Investigation Context Packet export/import.
3. **Commission C2 (Intellectual Composition):** `m × n` Constellation Salon (pairwise matrix + LOO ablation + Opus `1 × 1` exact descent) + `work_ids`-sensitive Unified Synthesis Centerpiece + Carousel + 4-relation Synthesis–Manifesto coupling.
4. **Commission C3 (Computational Couture & Open-Form Realization):** `VixenCouturePipeline` resurrecting `RGI14/15` + Phoenix cadence + Opus plates + Cybergoth Fairy Computational Lace + live `OFCP` declarative visual auditions inside *La Répétition Générale* + subtle Entrance frontispiece realization.
5. **Commission C4 (Optional Resident Collaborator — Only If Authorized):** Instrument-mediated Mode 3 collaborator built strictly atop Commission C1's typed proposal contract (never a chatbot).

---

## XII. Structured Return Taxonomy

1. **Demonstrated Capabilities (Verified Live in `b27c766df`):**
   - Exact 39-Work / 60-manifestation / 8-gate / 21-protocol canonical corpus preservation; 11/11 SHA-256-pinned Opus Bias Draft / Bias Grain artifacts byte-for-byte intact; acyclic 4,096-config Accept/Hold dependency DAG (`0/4,096` leaks); fail-closed local Edition custody & full 12-surface rollback; transferable `inquiry-lens-kernel.mjs` proven outside Vixen (*Estuary Almanac*); live Observatory 6-lab mathematical bench; `RGI15` radiometry fixed to `0/741` pair crashes.
2. **Unfinished / Disconnected Pathways:**
   - 5 of 6 Salon/Observatory/Lens/Manifesto contexts drop silently across the Salon→Podium transition (`W6`); `visual_proposals: []` leaves `OFCP` and `observatory-score-auditions.mjs` dormant; `scoreUnifiedSynthesisCandidates` ignores `work_ids` so `cand-phasonic-frontispiece` wins every Composer encounter; Phoenix `--dd-phasonic-gamma` is computed in JS with zero CSS consumers.
3. **Underutilized Inheritances:**
   - `vixen-opaline-couture-rgi14.mjs` (self-parked behind `FOLDED_CHROME`); `observatory-swarm-composition.mjs` (headless only); `vixen-live-mesh-rgi13.mjs` (dimmed to `opacity: .24`); `observatory-open-form-protocol.mjs` + `observatory-score-auditions.mjs` (starved by empty proposals); Opus's Atelier facing-plate choreography (under-applied to Unified Synthesis & Manifestos).
4. **Mathematical & Computational Limits:**
   - Opus's pinned `vixen-bias-grain.mjs` exhibits an even-occurrence median-midpoint dispersion artifact (`delta > 0` on 4× periodic identical text) and pure lexical-proximity blindness to negation, paraphrase, and disjoint-vocabulary structural analogy (now explicitly disclosed in Pedagogue guidance).
   - Current Salon `1 × 1` string architecture cannot evaluate `m × n` constellations or short formal expressions (`S ≠ W ≠ A`, `1 + 1 = 3`) without pairwise tensor + LOO ablation decomposition.
5. **Usability & Integration Blockers (Distinguished):**
   - **Pre-integration engineering blockers found in `ac4e6d2ce`:** ALL repaired and verified in `b27c766df` (see companion Interrogation Report).
   - **Post-integration usability bottlenecks (NOT merge blockers for PR `#1730`, but primary targets for C1–C3):** Salon→Podium context amnesia, `1 × 1` canonical-only Salon ceiling, static winning synthesis & visual architecture in Composer, and visually austere flat presentation of the Unified Synthesis centerpiece.
6. **Bounded Corrective Work Completed:**
   - Committed locally at `b27c766df9747b8a47955329f0066ef0efa579ca` directly above untouched `ac4e6d2ce280bb4e15116901ea019ce4edabb429` (`12` files, `225 PASS / 0 FAIL` across 32 Vixen JS suites + live Chromium witnesses).
7. **Exploratory Visual Prototypes Delivered (Local Artifacts Only):**
   - Interactive workbench (`comparative_surface_studio.html`) executing Vixen's actual `.mjs` optical/Phoenix engines across 6 realizations × 4 encounter states, witnessed in 8 `@2x` Chromium PNG captures embedded in Section VI.G above.
8. **Independent Discoveries During Investigation:**
   - **IEEE-754 ULP Radiometry Crash (`43/741` valid Work pairs):** `allocateBloom` in `vixen-beat-radiometry-rgi15.mjs` summed to `2.4000000000000004 > 2.4` and crashed `makePodiumScore` — fixed to `0/741`.
   - **Even-Occurrence Median-Midpoint Artifact** in `vixen-bias-grain.mjs` (`4×` identical text collapsing while `3×` odd text survives).
   - **Microtask Event Feedback Loop** between `vixen:editorial-synthesis` and `vixen:stage-salon-pair` caught during live browser reload testing and neutralized via event-free text sync + pair-equality idempotency.
   - **DOM Selector Mismatches** (`[data-select-work]` vs. `[data-work-id]`, `[data-inst-family]` vs. `[data-family]`) that left Works spotlights and Methods highlights silently dormant at `0` in `ac4e6d2ce`.
9. **Prospective Architectural Commissions:**
   - C1 (`VixenInvestigationState` + Persistent Podium Companion + Typed Material Register + Mode 2 Packet), C2 (`m × n` Constellation Salon + Centerpiece Carousel + Synthesis–Manifesto Coupling), C3 (`VixenCouturePipeline` Cybergoth Fairy Computational Lace + `OFCP` Visual Auditions + Entrance Frontispiece), C4 (Optional Instrument-Mediated Resident Collaborator).
10. **Open Human-Adjudication Questions:**
    - **Q1 (Aesthetic Direction):** Between Realizations 1–6 in Section VI.G, does **Realization 5 (Reciprocal Cybergoth Fairy Computational Lace)** paired with **Realization 6's Refractive Loom + Persistent Companion dock** match the visual temperature you want for the Opera's next fitting — or should the fairy-pink ornamentation dial higher or quieter?
    - **Q2 (PR `#1730` Timing):** Should we integrate the verified, hardened Seventh Fitting (`b27c766df`) into PR `#1730` first as a clean milestone (clearing all 8 interrogation axes and locking 0/4,096 refusal leaks), and open C1–C3 as crisp successor commissions — OR hold PR `#1730` until C1/C3 land?
    - **Q3 (External Scholarship Policy):** For `EXTERNAL_SCHOLARSHIP` objects (Wiener, Ashby, prospective *Cadenza*), do you want a small curated local metadata/excerpt registry bundled read-only alongside the 39 Works, or purely operator-staged external citations per session?
11. **Readiness Recommendation:**
    - From an **engineering, custody, and preservation standpoint**, local successor `b27c766df` is **READY** for PR `#1730` push & preview review once human aesthetic adjudication approves Seventh Fitting (with C1–C3 cleanly scoped as successor commissions so PR `#1730` does not bloat into an unbounded rewrite). Integration and deployment authorization remain strictly reserved to the human operator.

⟐
