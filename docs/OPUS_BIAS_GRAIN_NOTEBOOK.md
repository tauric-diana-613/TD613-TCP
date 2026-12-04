# The Bias Grain — Designer's Notebook (second edition of the Bias Draft)

Human artistic closure reserved · no release authority · empirical credit 0.

## 1. What the first edition was meant to do (recovered, transcript steps 81–103)
- Step 83: "two cloth panels, Work I warp and Work II weft, joined along a bias seam **where the threads stop merging**, with basting stitches marking the unresolved spots."
- Step 86: source filenames as **selvedge text**, "so the provenance is part of the drawing itself"; and the doubt that the draft should sit **between the two work cards at the seam — the pattern table itself rather than a separate showpiece.**
- Step 86: aperture drawn from the field Jacobian, explicitly "model only".
- Step 95: a second manifestation planned at the Podium threshold — the seam *as* the threshold between the doors. (`podium.html` does not contain `mountBiasDraft`; it was not landed.)

## 2. What the first edition actually depended on (audit of `vixen-bias-draft.mjs`, preserved untouched)
| Input | Effect on cloth | Manuscript meaning |
|---|---|---|
| selection indices `indexA/B` | grain tilt θ, probe x | none (list position) |
| `workId` FNV hash | seam phase, seed | none (identifier digest) |
| encounter order | swaps panels, seed | formal only |
| lag | beat clock time | none |
| D₃ / φ fields | thread displacement, folds | formal by design (labelled) |
| `proposalFit` | a text tag | Salon score, not the Works |
| manuscript text | — | **not read** |

So the intention ("threads stop merging") was never connected to anything that merges. Changing a Work changed the cloth arbitrarily.

## 3. Second edition — `vixen-bias-grain.mjs`
The intention, given a referent:
- **carrier** = one of the lead Work's 39 most distinctive terms (tf·idf over the 32 Works).
- **arrival height** = where that term lives in the argument (median normalized position; top = opening, foot = close).
- **crossing**: JOINED (answer uses the term at a comparable moment, |Δ| ≤ τ) → gold thread continues on the counter-bias in the night cloth; LOOSE (used, elsewhere) → dangling dashed tail pointing to where it lives; RAW (never used) → frayed fringe.
- **order is consequential**: the lead cuts the grain; the answer is searched in full. A ▷ B ≠ B ▷ A.
- **τ** = positional tolerance; sweeping it shows whether shared words occur at the same *moment* of two arguments (parallel structure) or only somewhere.
- **seam bow** = difference in directional reach; the seam yields toward the cloth that reaches further.
- **answer's own grain**: its distinctive terms the lead never touches, as faint unreached warp.
- **formal residue, labelled**: φ-quasiperiodic ripple on each thread (drape only).

**Threshold edition** (`withEstateAnswer`): one Work cut against the whole remaining estate. Raw threads become that Work's singular contribution. This re-conceives the step-95 Podium threshold: a door is a Work standing against everything else.

## 4. What the garment revealed in performance (headless, `scripts/perform-bias-grain.mjs`, τ = 36)
- **Directional reach is real and large.** Lock-Free DSP ▷ Low-Latency DSP Tracker Engine: 29 joined / 8 raw. Reversed: 14 / 25. Memory Algorithms ▷ Multi-Agent Systems: 20 / 17. Reversed: 6 / 31. One vocabulary contains the other; reversing the cloth makes that felt without a number.
- **Foundations vs. singularities (threshold edition):** Lock-Free DSP has 2 of 39 terms unshared by any other Work; Hermes Terminal Guide 3; Audio Routing 4. Myth Transmission 32; *1+1=3* 24 (occupants, dionysian, paidia, epigenetic…); Agent Governance 19. The estate's common tongue and its solitary voices become visible as cloth that almost fully passes through vs. cloth that frays.
- **Parallel structure** (Mixxx Tracker ▷ Mixxx Engine): τ 4 → 72 moves joined 10 → 15; *mixxx, audio, thread, callback, playback, buffer, lock-free* already join at τ 12 — these two arguments name their machinery at the same moments. The raw edge is the Tracker's own world: *sunvox, milkytracker, trackerpattern, plock*.
- **The default Salon pair** (Hermes Guide ▷ Algedonic) joins only 5 (3 reversed): the Salon's default collision is nearly two separate cloths — something the existing Salon interface never shows.

## 5. What the existing Salon interface cannot give that the garment can
The Salon ranks proposals *about* pairs. The garment lets a visitor *feel* (a) which Work is foundational to which, by reversing; (b) whether two arguments move in step, by sweeping τ; (c) which words belong to one Work alone, by the fray. Each is perceived as texture before it is read as a number.

## 6. Proposed couture vocabulary (for human decision)
- **Salon manifestation** — the ordered pair (the seam between two Work cards, per step 86's own doubt).
- **Threshold manifestation** — one Work against the estate (Podium door, per step 95).
- Not yet built: a **bolt** (all 32 as one woven length, ordered by mutual reach) — the estate's own fabric.

## 7. Files (all new; first edition preserved)
- `app/encyclopedia/vixen-estate/vixen-bias-grain.mjs` — pure engine + SVG renderer.
- `app/encyclopedia/vixen-estate/vixen-bias-grain-edition.html` — interactive stage (`?a=<work_id>&b=<work_id>` supported).
- `app/encyclopedia/vixen-estate/vixen-bias-grain-sample.svg`, `vixen-bias-grain-threshold-sample.svg` — static witnesses.
- `scripts/perform-bias-grain.mjs` — the headless performance that produced §4.

## 8. Left for engineering (Carbon / Hydrogen), not done here
Relocating `#bcBiasDraft` out of the collapsed `<details>`, placing the Diapason, writing intent excerpts, test reconciliation for a mounted Grain edition, and deciding whether the Grain replaces or accompanies the first edition in Salon — the last of which is a human artistic decision.
