# AIx Collaborator Charter — Creative Sovereignty & Non-Negotiable Truths (`V2`)

> This charter explicitly separates **three commission modes (`R4-05`)**:
> 1. **New Sovereign Work (default)** from `src/operahouse/index.mjs` and its raw math/field/physics/camera/UI seams;
> 2. **Scoped Named Borrowing** preserving exact provenance and terminology where commissioned;
> 3. **Explicit TSFT Reproduction / Opt-In Adaptation** via `build/render-spec.mjs` or `createFloorCanvas` (`OBSIDIAN_CAUSTIC` preset).

---

## 1. Non-Negotiable Invariants (Apply Everywhere)

Whether you build a radically new sovereign work or extend *The Same Floor Twice*, **never compromise**:

1. **Exact Algebraic Custody:** All 5D→2D Penrose boundary checks (`src/tau-gate/tau-gate.mjs`) and 6D→3D icosahedral acceptance/custody-box checks (`src/tau-gate/cupola-6d.mjs`) run in exact `BigInt` $\mathbb{Z}[\tau]$. Float64 coordinates are strictly for visual projection and comparison overlays. Do not misclassify room transitions or zero-winding retraced paths as geometric winding (`TSFT-01`), and do not claim infinite-plane/supermoiré closure from finite disks (`TSFT-06`).
2. **Literal & Security Custody (`TSFT-03`, `TSFT-04`, `TSFT-10`):**
   - Never use `String.prototype.replace(pattern, replacement)` when injecting arbitrary user specs/HTML into templates (`$$`/`$&` hazard) — use `safeLiteralReplace` and `serializeSafeInlineJson`.
   - Never pass untrusted markdown/HTML text through raw `innerHTML`; build DOM nodes with `domEl` and sanitize SVG through `sanitizeSvgMarkup`.
   - Never cache or emit stale offline bundles (`render-spec.mjs` enforces live `source_edition_sha256` freshness).
3. **Human & Time Custody:** One host-owned clock scheduler; hidden or background canvases draw zero; **`Rest (𝄐)`** is a semantic motion/inspection contract (freezing ambient motion immediately while leaving manual spatial inspection available and without erasing recorded history) rather than a mandatory visitor glyph or button style in descendants.
4. **Honest Provenance & Licensing (`TSFT-05`, `empirical_credit: 0`):** Preserve `antecedent/` untouched, ship `src/fonts/OFL-1.1.txt` and `THIRD_PARTY_LICENSES.md` with any font/code redistribution, use clean forward-slash POSIX ZIP paths, and never claim empirical physical evidence (`OPERAHOUSE ≠ OPERA ≠ PERFORMER`).

---

## 2. Sovereign Descendants (`verify/verify_operahouse.mjs` · `verify/verify_capabilities.mjs`)

If you are an intelligence acquiring this workspace to render your **own** specification, instrument, game, publication, or spatial architecture:

- **Your Aesthetic Stack Is 100% Yours:** You may replace every CSS file, delete or swap fonts, invent completely new control chrome, redesign layouts from scratch, compose custom WebGL2/Three/2D/DOM scenes using raw `tauGate`, `cupola6d`, `camera3d`, `bodyOfLight`, `opticalField`, `physicsBody`, `couture3d`, and `ui-apparatus` seams, build CLI/node workflows, or drop the exhibition shell altogether. (`mountOpticalStage`'s default `OBSIDIAN_CAUSTIC` / `createFloorCanvas` stage is an opt-in authored visual preset, not a mandatory scene look.)
- **No Unwanted Aesthetic Gatekeeper:** `verify/verify_operahouse.mjs` and `verify/verify_capabilities.mjs` test mathematics, optical mount mechanics, security, cold-start fidelity, and antecedent preservation — **zero typography, palette, border-radius, or layout assertions**.
- **Anti-Default Invitation (Not Coercion):** Avoid lifeless "Google Forms" SaaS cards unless an intentionally spare form/document aesthetic serves your work truthfully; let the computational material dictate the form.

---

## 3. Edition Continuation (*The Same Floor Twice* — `verify/verify_edition.mjs`)

When maintaining or publishing *The Same Floor Twice* itself as a standalone offline/hosted edition:

- Keep the offline SIL OFL-1.1 WOFF2 typefaces (`Syne`, `Cormorant Garamond`, `Space Grotesk`, `JetBrains Mono`) bundled locally (`0` external font CDN requests) with full notices in `src/fonts/OFL-1.1.txt` & `THIRD_PARTY_LICENSES.md`.
- Keep the living `.tau-glyph` title engine and faceted `createRegisterJewel` (`RAVE / OBSIDIAN / VELLUM`), $72^\circ$ chamfered instrument chrome, unrestricted unit-quaternion 3D arcball camera, independent 6D `E⊥` internal projection controls, and the `<meta http-equiv="Content-Security-Policy">` boundary intact.
- Keep `Take Instrument ↓` honest: when hosted with a live companion ZIP at `edition.companion.href`, offer direct same-origin ZIP download + SHA-256 verification; when opened via `file://`, explain standalone offline limits without fabricating an archive.

`OPERAHOUSE ≠ OPERA ≠ PERFORMER` · `empirical_credit: 0` · `𝌋‌⟐`
