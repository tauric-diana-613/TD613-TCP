# TD613 Portable Computational Rendering Apparatus — Visiting Intelligence Source Kit (`v0.1` Provisional)

An editable, zero-dependency, offline computational rendering apparatus and optional mathematical companion kit.

## Quick Start

1. **Begin with the concise orientation card:** [`START_HERE.md`](START_HERE.md).
2. **Read the neutral capability reference selectively:** [`CAPABILITY_REFERENCE.md`](CAPABILITY_REFERENCE.md) (machine-readable index: [`CAPABILITY_INDEX.json`](CAPABILITY_INDEX.json)).
3. **Inspect capabilities live offline (no local server required):** open [`instrument/TD613_Portable_Rendering_Apparatus_Instrument_v1.html`](instrument/TD613_Portable_Rendering_Apparatus_Instrument_v1.html) directly in a browser via `file://`.
4. **Run offline Node verification (Node >= 18, zero npm installs):**
   ```bash
   node verify/run_kit_self_check.mjs
   ```
5. **Run neutral per-family examples:**
   ```bash
   node examples/run_examples.mjs
   ```

## Directory Layout

| Directory | Contents |
|---|---|
| `apparatus/core/` | Thin-waist core: host multi-domain clock scheduler, viewport/Nyquist bounds, lossless math scalars, inspectable provenance, backend interface |
| `apparatus/fields/` | F1 · 2D heterostratigraphic lattice, `P₁₁₁`/`2×2` SVD kernel, 16-mode WebGL2 GLSL shader + CPU 2D fallback, pre-paint `RGI15` beat radiometry, vector score |
| `apparatus/geometry/` | F2 · Decoupled Opaline, Folded Cuirass, Live Mesh, Salon Ambient Field, 39-agent Swarm, Theater topological fracture, Living Geometry, Choreography |
| `apparatus/directors/` | F3 · 39-carrier semantic motion bridge with 5 distinct pure-SVG directors + canonical JSON |
| `apparatus/bilateral/` | F4 · Corpus-agnostic `Bias Draft` and `Bias Grain` bilateral directional SVG seams |
| `apparatus/phasonic/` | F5 · Phasonic interference cadence, fully decoupled 3-wave SVG stave, perturbation sensitivity lens |
| `apparatus/open-form/` | F6 · Safe Open-Form declarative composition planner & sanitized HTML/SVG audition generator |
| `companions/` | Optional non-compulsory mathematical companions (`atlas-goa/`, `aperture/`, `ash-keep/`, `exact-6d-python/`) |
| `instrument/` | Directly openable offline standalone HTML workbench (`file://`, zero server, zero CDN) |
| `examples/` | Minimal neutral executable Node examples |
| `verify/` | Standalone offline SHA-256 and executable self-check |

`OPERAHOUSE ≠ OPERA ≠ PERFORMER` · `𝌋‌⟐`
