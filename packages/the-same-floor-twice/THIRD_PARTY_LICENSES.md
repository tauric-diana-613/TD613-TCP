# Third-Party Notices, Permissions & Redistribution Attribution

This edition redistributes zero external runtime npm packages (`dependencies: 0`), zero runtime CDN calls, and self-contained offline assets under explicit licensing, modification permissions, and genealogical separation (`TSFT-14.4`).

---

## 1. Bundled SIL Open Font License 1.1 (OFL-1.1) Font Software (`src/fonts/`)

The seven deduplicated variable WOFF2 font files in `src/fonts/` (inlined via `src/styles/fonts-embedded.css` and embedded together with the complete OFL-1.1 notice inside `window.__TSFT_LICENSES__` in standalone HTML editions) are licensed under the **SIL Open Font License, Version 1.1**. The complete verbatim license text is preserved in [`src/fonts/OFL-1.1.txt`](src/fonts/OFL-1.1.txt) (`SHA-256: a76abf002c49097d146e86740a3105a5d00450b1592e820a1109a8c5680cd697`).

| Family | Upstream Copyright Notice & Source | Bundled Subset Files (`src/fonts/`) |
|---|---|---|
| **Syne** | Copyright 2017 The Syne Project Authors (`https://gitlab.com/bonjour-monde/fonderie/syne-typeface`) | `syne-normal-500-800-latin.woff2` (`34,608` B), `syne-normal-500-800-greek.woff2` (`11,200` B) |
| **Cormorant Garamond** | Copyright 2015 the Cormorant Project Authors (`github.com/CatharsisFonts/Cormorant`) | `cormorant-garamond-normal-400-700-latin.woff2` (`37,640` B), `cormorant-garamond-italic-400-600-latin.woff2` (`39,260` B) |
| **Space Grotesk** | Copyright 2020 The Space Grotesk Project Authors (`https://github.com/floriankarsten/space-grotesk`) | `space-grotesk-normal-400-700-latin.woff2` (`22,288` B) |
| **JetBrains Mono** | Copyright 2020 The JetBrains Mono Project Authors (`https://github.com/JetBrains/JetBrainsMono`) | `jetbrains-mono-normal-400-600-latin.woff2` (`31,432` B), `jetbrains-mono-normal-400-600-greek.woff2` (`6,836` B) |

**OFL-1.1 Permissions & Conditions Observed:**
- Neither the Font Software nor individual WOFF2 components are sold by themselves.
- Original copyright notices and full SIL OFL-1.1 text accompany both the AIx Companion archive (`src/fonts/OFL-1.1.txt`) and every standalone offline/hosted HTML build (readable offline in the Provenance & Licenses panel without opening any external ZIP).
- In compliance with OFL-1.1 Section 2, bundled WOFF2 files retain their original upstream metadata and may be embedded/redistributed under OFL-1.1 provided the license and copyright notices remain intact.

---

## 2. Computational Source Acquisition, Modification & Redistribution Boundaries

1. **Supplied Antecedent Apparatus (`antecedent/td613-rendering-apparatus-vi-v1/`):**
   - **Status:** Preserved intact byte-for-byte with original `SHA256SUMS.txt` (`69` verified files, `139` verified exports), `MANIFEST.json`, `README.md`, and companions (`aperture`, `ash-keep`, `atlas-goa`, `exact-6d-python`).
   - **Declared Terms inside Companion:** Permitted for inspection, execution, and bounded import within this workspace/companion bundle. **Modification Constraint:** Do not alter files inside `antecedent/` if claiming continuity with the delivered V1/V2/V3 apparatus (`verify/verify_capabilities.mjs` enforces intact `SHA256SUMS.txt`). Any downstream standalone redistribution of modified antecedent apparatus modules outside this commission remains governed by human custodian authorization.
2. **Original Interrupted Claude Opus Encounter (`antecedent/opus-interrupted-encounter/`):**
   - **Status:** Preserves Opus's three authored modules (`src/tau-gate/zt.mjs`, `src/tau-gate/sha256.mjs`, `src/tau-gate/tau-gate.mjs`) byte-for-byte with `SHA256SUMS.txt` alongside the active qualified modules in `src/tau-gate/`.
3. **Edition Source, Builders & Verification Estate (`src/app/`, `src/rooms/`, `src/styles/`, `build/`, `verify/`):**
   - **AIx Acquisition & Compilation:** Any visiting human operator or AI collaborator acquiring the Companion archive (`AIx Companion — Give this instrument to an AI`) may run `node verify/*.mjs`, compile custom specs/drafts via `node build/render-spec.mjs`, reproduce the complete offline + hosted distribution via `node build/stage-publication.mjs`, or author independent Sovereign Descendants (`CALLABLE_CONTRACTS.md` & `AIX_COLLABORATOR_CHARTER.md`). Acquisition of the archive is distinct from automatic code execution.
   - **Human-Gated Authorities Never Implied:** Possession of this offline bundle, companion ZIP, or staged `public-publication-candidate/` tree grants **zero authority** to merge into upstream TD613 repositories, alter protected production routes (`proposed-site-root/` remains an unmerged proposal), deploy to Vercel without governed release authorization, or claim empirical certification (`empirical_credit: 0`).

`OPERAHOUSE ≠ OPERA ≠ PERFORMER` · `empirical_credit: 0` · `𝌋‌⟐`
