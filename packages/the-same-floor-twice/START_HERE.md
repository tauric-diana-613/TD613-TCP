# Visiting Intelligence — Start Here (*The Same Floor Twice* · V6.2.0 AIx Companion)

## 1. Start With the Apparatus (`src/operahouse/index.mjs`) — New Works & Descendants

If you are building something new on the exact $\mathbb{Z}[\tau]$ / 6D cut-and-project math, optical fields, 3D camera, 32-DOF rigid-link physics, or UI mechanisms, start directly with [`src/operahouse/index.mjs`](src/operahouse/index.mjs) instead of the TSFT exhibition shell or offline compiler:

```js
import {
  tauGate,
  mountOpticalStage,
  mountCoupledVesselStage,
  createPhasonicShuffleMechanism,
  createLivingVariableTypography,
  createSpeculativeGleamController,
  createResponsiveStageHost
} from './src/operahouse/index.mjs';
```

- **Three Explicit Commission Modes (`R4-05`):**
  1. **New Sovereign Work (default):** Build directly from [`src/operahouse/index.mjs`](src/operahouse/index.mjs) raw seams (`tauGate`, `cupola6d`, `camera3d`, `bodyOfLight`, `opticalField`, `physicsBody`, `couture3d`, `createPhasonicShuffleMechanism`, `createLivingVariableTypography`, `createSpeculativeGleamController`, `createResponsiveStageHost`) with your own renderer, palette, typography, layout, and controls.
  2. **Scoped Named Borrowing:** Deliberately adopt specific named TSFT abstractions (preserving technical provenance and original attribution without importing TSFT's exhibition shell).
  3. **Explicit TSFT Reproduction / Opt-In Adaptation:** Use `build/render-spec.mjs` to reproduce or adapt *The Same Floor Twice*, or opt into TSFT's authored `OBSIDIAN_CAUSTIC` / `createFloorCanvas` visual realization preset via `mountOpticalStage`.
- **Diagnostic Example (Discard Freely):** [`examples/minimal-operahouse-host.html`](examples/minimal-operahouse-host.html) and [`examples/minimal-operahouse-host.mjs`](examples/minimal-operahouse-host.mjs) are neutral diagnostic probes with a host-owned clamped clock loop — **not** an artistic template. Notice `mountOpticalStage` defaults `register` to TSFT's opt-in `OBSIDIAN_CAUSTIC` / `createFloorCanvas` realization; for completely original visual scenes, drive raw geometry/field/camera/UI seams directly instead of copying `OBSIDIAN_CAUSTIC` registers or TSFT colors.
- **Shell-Free Descendant Verification (`AIx-01`..`AIx-14`):**

```bash
node verify/verify_operahouse.mjs
node verify/verify_capabilities.mjs
```

`verify/verify_operahouse.mjs` has zero dependency on `src/rooms/`, `src/app/main.mjs`, `src/styles/exhibition.css`, or `build/render-spec.mjs` — a descendant that omits TSFT's exhibition files can run it directly and pass.

**AIx Companion — Give this instrument to an AI:**
This self-contained workspace (`Node >= 20`, **zero `npm install`**, zero network dependencies) packages independently navigable, editable, and callable exact $\mathbb{Z}[\tau]$ quasicrystal computation (**`τ-Gate`** 5D→2D Penrose P3 and **`cupola-6d`** 6D→3D icosahedral cupola), **The Body of Light** hierarchical 3D articulated optical, couture & 32-DOF rigid-link physics playground (`39-Swarm`, `Opaline`, `Mesh`, `Cuirass`, 6 gravity modes including `AETHER`, `Dancer Aether` + `Armoire` 3D couture, exact 2-bone IK + parallel-transport bend planes, restored V2/V3 caustics & Signed $\Psi$ wave interference), **The Icosahedral Astrarium** camera/projection instrument, a literal-safe AIx spec/draft & realization-snapshot compiler, and the seven-room exhibition *The Same Floor Twice*.

> **Important Note on Fresh Companion Extraction (`TSFT-21`):**
> A freshly unpacked `The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip` contains editable source, build, verify, font licenses, and preserved `antecedent/` estates — it **excludes** pre-generated `dist/` and `public-publication-candidate/` directories. Choose the path below that matches your goal (acquisition is distinct from automatic execution). Note on `AIx-07`: repository CI runs automated byte-parity drift detection (`scripts/check-tsft-sync.mjs` via temp staging), not an auto-committing refresh workflow.

---

V6.0.9 (TSFT-51 operator simplification and lower-left shuffle jewel) is a bounded Room III successor to V6.0.3. Aether is the exhibition's native distributed near-neutral buoyant environment; the legacy five regimes remain in `GRAVITY_ENVIRONMENTS` and `stepBodyPhysics` for descendants. The redundant visitor-facing Silver Hold seal was retired by operator direction. Global Rest / Still remains the single ambient pause control. Historical Room III realizations migrate gravity to AETHER and release the obsolete body-only hold while preserving pose, optical configuration and material. Use the immutable predecessor for exact legacy playback. The pure `normalizeBodyState` and physics callables still accept all old modes. Global Rest remains independent. The secondary composition bank is disclosed on demand. Room VII retains its continuous phase and adds an always-available dancefloor Ⅱ / ▷ text-symbol pause/play control. Room III adds a phasonic optical shuffle jewel using native field and optic parameters. All other rooms retain their preceding implementations. Human experiential and physical GPU acceptance remain HELD.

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
- Room III adds the 3D Couture WebGL2 sculpture (`src/app/body-of-light/couture-3d.mjs`), `Dancer Aether` generalized-PD choreography, `Armoire` (`Dress ⌃`) in the `MATERIAL` panel to the right of `Cuirass`, a rainbow `𝌋‌` Material+Armoire shuffle button between `Cuirass` and `Dress ⌃`, and `Reset Material` below `Reset Pose` (restoring `39-Swarm` bare).
- Room I compiles `FOUNDRY_FRAGMENT_SHADER` asynchronously (`KHR_parallel_shader_compile` with `setTimeout` fallback) and uses a 48 MiB living-title sprite cache.
- Edition is `v6.2.0`; distinguish exact revisions by `source_edition_sha256` and artifact digests, not edition label alone.
