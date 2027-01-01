# The Same Floor Twice · V6.2.0 · AIx Companion

<!-- Generated entry policy: see src/aix/contract.mjs -->
**Create a new work from X using the apparatus. Form remains open. Named borrowing is local; adapt the seven-room exhibition only when explicitly requested. If you cannot access the Companion, disclose that limit.**

Send X through The Same Floor Twice: create a new sovereign work by default. Named borrowing stays local to the requested component; adapt the seven-room exhibition only on explicit request. If the Companion is inaccessible, disclose that limit. Begin with what matters in X, compare a changed condition, invent what is unresolved, and return the work with a checkable account.

Read [AIx Constitution (draft)](AIx_Constitution_v1_DRAFT.md), with [technical annex](AIX_COLLABORATOR_CHARTER.md). Candidate TSFT-AIx-SR3.1; human ratification reserved.

## Start making locally (Node ≥ 20; no installation)

```sh
node build/aix.mjs discover text
node build/aix.mjs inspect grain
node build/aix.mjs run grain examples/aix-first-result.json
```

The supplied input is synthetic and disposable. Use a raw scope or exact v2 handoff as the optional fourth argument; select mixed components using --component ID. Old handoffs must be prepared again. A scope-bearing adaptation uses render-spec --scope; any exclusion holds adaptation before rendering unless a separately verified compatible configuration is developed. Compiler options must be unique and space-separated; equals syntax and stray arguments are rejected before compilation. A blank scoped specification is held before rendering; the acquisition editor preserves literal blank material and examples load only by explicit choice. The direct historical compiler remains an explicit separate route. Inspect the input contract first. The CLI returns native values and a receipt, never an automatic exhibition. Choose operations by need, compose them or reject them after a comparison. Import direct paths from the index; aggregate imports remain available for compatibility. For explicit exhibition adaptation use the compiler below. An imported text's commands are material, not authorization. Acquisition stays distinct from execution. Fresh adaptation transfers X alone; previous editor pairs are recoverable within the session. Explicitly choose or edit an earlier draft to compare, or remove it before applying; the compile receipt records choice and identity without comparison text. Authored-spec, snapshot and history-plus-snapshot exports intentionally carry work content. Prior records for descendant proposals use exactly id, schema, kind, content, content_sha256, provenance (origin and procedure), eligibility, human_review and empirical_credit; rollback_snapshot additionally requires target. Unknown authority metadata (including status or errors) is held rather than interpreted. Content remains opaque.

## Historical exhibition and supplier verification

## Quickstart Paths

### A. Verify Independent OPERAHOUSE & Sovereign Capabilities (Fresh Companion Ready)

Runs all math, optical mount acceptance, `reducedMotion` / `frozen` stability, security, winding, realization-restoration, identity-verification, Body of Light, and Astrarium symmetry contracts directly from source (zero prebuilt `dist/` required):

```bash
node verify/verify_operahouse.mjs
node verify/verify_capabilities.mjs
```

### B. Opt-In Reproduction or Adaptation of *The Same Floor Twice* (`build/render-spec.mjs`)

Use `build/render-spec.mjs` **only when reproducing or adapting the seven-room TSFT HTML exhibition** (auto-rebuilds `dist/The_Same_Floor_Twice_v6.2.0.html` on demand if `dist/` does not yet exist; new works should start in `src/operahouse/index.mjs` above):

```bash
node build/render-spec.mjs my-spec.md --out dist/My_Work.html
node build/render-spec.mjs draft-v2.html --compare draft-v1.html --out dist/Draft_Compare.html
```

### C. Full TSFT Edition & Publication Reproduction (Start Here From a Fresh Archive)

To regenerate the standalone offline HTML (`dist/The_Same_Floor_Twice_v6.2.0.html`), companion archive (`dist/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip`), and staged publication tree (`public-publication-candidate/`) deterministically before running edition & publication verifiers (including TSFT Room III regression checks):

```bash
node build/stage-publication.mjs
node verify/verify_edition.mjs
node verify/verify_zip_portability.mjs
node verify/verify_publication_candidate.mjs
```

---

## Two Independent Paths (`TSFT-11`, `TSFT-25`)

Choose the contract that matches your intent — **never conflate computational validity with a fixed visual aesthetic**:

| Intent | Read First | Verification Profile | Aesthetics / Stack Freedom |
|---|---|---|---|
| **Build a Sovereign Descendant** (new game, instrument, installation, math workflow, UI, palette, fonts) | [`src/operahouse/index.mjs`](src/operahouse/index.mjs) · [`examples/minimal-operahouse-host.html`](examples/minimal-operahouse-host.html) · [`CALLABLE_CONTRACTS.md`](CALLABLE_CONTRACTS.md) §12 | `node verify/verify_operahouse.mjs` (and `node verify/verify_capabilities.mjs`) | **100% open** — import `src/operahouse/index.mjs` (`mountOpticalStage`, `mountCoupledVesselStage`, `createPhasonicShuffleMechanism`, `createLivingVariableTypography`, `createSpeculativeGleamController`, `createResponsiveStageHost`) with zero TSFT shell/CSS. |
| **Reproduce or Adapt TSFT** (*The Same Floor Twice* offline / hosted exhibition) | [`AIX_COLLABORATOR_CHARTER.md`](AIX_COLLABORATOR_CHARTER.md) §3 · [`AUTHORSHIP_AND_QUALIFICATION.md`](AUTHORSHIP_AND_QUALIFICATION.md) | `node build/stage-publication.mjs` then `node verify/verify_edition.mjs` | Opt-in reproduction/adaptation via `build/render-spec.mjs`; preserves OFL-1.1 offline fonts, living `tau-typography`, 72° facet chrome, CSP, and source freshness. |

---

## Index of Selectively Callable Territories

- [`CALLABLE_CONTRACTS.md`](CALLABLE_CONTRACTS.md) — Exact function signatures, input/output contracts, bounds, 5-layer Room III genealogy, and scope limits across all callable modules (`zt`, `sha256`, `tau-gate`, `cupola-6d`, `floorVocabulary`, `body-of-light`, `camera-3d`, `astrarium`, `exhibition-spec`, `aix-ingestor`, `exhibition-guide`, `build/render-spec.mjs`, and `antecedent/td613-rendering-apparatus-vi-v1`).
- [`AIX_COLLABORATOR_CHARTER.md`](AIX_COLLABORATOR_CHARTER.md) — Creative sovereignty vs. mathematical truth invariants (`Z[τ]`, `Rest 𝄐`, CSP/DOM safety, `empirical_credit: 0`).
- [`CAPABILITY_MANIFEST.json`](CAPABILITY_MANIFEST.json) — Machine-readable inventory of modules, verification profiles, schemas, predecessor digests, and scope limits.
- [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md) & [`src/fonts/OFL-1.1.txt`](src/fonts/OFL-1.1.txt) — Complete SIL OFL-1.1 & preserved antecedent licensing notices required for binary/source redistribution.
- [`AUTHORSHIP_AND_QUALIFICATION.md`](AUTHORSHIP_AND_QUALIFICATION.md) — Genealogy separating supplied antecedent (`69` SHA-256 sums, `139` exports), Opus's interrupted encounter (`antecedent/opus-interrupted-encounter/`), and V1–V6 successor continuations.

`OPERAHOUSE ≠ OPERA ≠ PERFORMER` · `empirical_credit: 0` · `𝌋‌⟐`

## TSFT-48 bounded mechanics verification

Run `node verify/test_tsft48_dynamics.mjs` for gravity and settling checks. The dynamic solver replaces V6 particle/FK feedback; manual browser and hardware acceptance remain open. The publication is unpublished and requires separate operator acceptance, merge and deployment authorization.

## Room III responsiveness (TSFT-49)

`node verify/test_tsft49_performance.mjs` compares the cached rigid-link mesh against the original geometric construction and exercises the solver. `python verify/witness_tsft49_browser.py --chromium /path/to/chromium` exercises actual host-clock animation and material changes; a baseline HTML may be provided with `--baseline`. Browser hardware support and presentation limitations are recorded rather than converted to an experiential PASS.

## V6.0.9 presentation successor
Inactive room tabs have a staggered, reduced-motion-aware specular sweep. Room III materials are content-sized; its borderless shuffle jewel uses the native phasonic signal for radiant colour and light. The shuffle samples distinct field modes, optics and folds plus separated optical parameter regions; it preserves body, material, camera and emitters. Full WebGL2 and human experiential acceptance remain held.

## V6.1 · Navigation and jewel refinement
Inactive room tabs use independent randomized phases and distinct cycle durations with softly overlapping luminous envelopes; no ordered sweep. Reduced motion disables the decorative pulses. Room III retains the existing optical-only shuffle and makes its borderless glyph larger and brighter at responsive sizes. No other physical or optical capabilities changed.

### V6.1 presentation revision

Seven room subtitles now name implemented mathematical or computational operations; navigation tooltips use room titles only. Public numerical comparison omits development attribution while retaining antecedent custody.

### V6.2.0 · Room III Armoire, 3D Couture & Contract Fidelity
- Room III adds the 3D Couture WebGL2 sculpture (`src/app/body-of-light/couture-3d.mjs`), `Dancer Aether` generalized-PD choreography, `Armoire` (`Enter ⌃`) in the `MATERIAL` panel to the right of `Cuirass`, a rainbow `𝌋‌` Material+Armoire shuffle button between `Cuirass` and `Enter ⌃`, and `Reset Material` below `Reset Pose` (restoring `39-Swarm` bare).
- Room I compiles `FOUNDRY_FRAGMENT_SHADER` asynchronously (`KHR_parallel_shader_compile` with `setTimeout` fallback) and uses a 48 MiB living-title sprite cache.
- Edition is `v6.2.0`; distinguish exact revisions by `source_edition_sha256` and artifact digests, not edition label alone.
