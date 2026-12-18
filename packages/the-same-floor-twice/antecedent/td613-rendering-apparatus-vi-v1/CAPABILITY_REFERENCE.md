# TD613 Portable Computational Rendering Apparatus — Operational Capability Reference (`v0.1` Provisional)

**Standing:** Neutral operational reference for an independent visiting intelligence (begin with [`START_HERE.md`](START_HERE.md) for selective orientation).  
**Artistic Sovereignty:** Nothing in this reference prescribes a product name, aesthetic palette, typography, layout, featured work, exhibit structure, or mandatory mathematical theme. You may use any subset of these instruments, recombine them, build wholly new visual/spatial/temporal languages, or refuse any inherited operator. `OPERAHOUSE ≠ OPERA ≠ PERFORMER`. Every mathematical and visual output carries `empirical_credit: 0`.

---

## 1. Stratified Thin-Waist Architecture

The apparatus intentionally avoids a universal scene graph. Mathematical producers and geometric/rendering operators keep their native structures and share only five thin-waist primitives under `apparatus/core/`:

| Core Module | Primary Exports | Contract |
|---|---|---|
| `apparatus/core/clock-scheduler.mjs` | `createHostClock`, `HostClockScheduler`, `CLOCK_DOMAINS` | One host-owned animation pump (never hidden child `requestAnimationFrame` loops). Preserves **four orthogonal semantic clock domains** that never collapse: `ambient` (freezes on `rest` or `reducedMotion`), `mathematical` (explicit parameter coordinate), `eventHistory` (monotonic discrete event count), and `resynthesis` (explicit recomputation epoch). Supports deterministic manual `step(dtMs)` and `maxFps` throttling. |
| `apparatus/core/viewport-bounds.mjs` | `normalizeViewport`, `checkNyquistSampling`, `DEFAULT_RESOURCE_LIMITS` | Clamps CSS dimensions, `dpr` (default cap `2`), and total backing pixels (default cap `2,000,000`). Evaluates spatial Nyquist ratio `k / (π · dpr)` against aliasing ceiling `< 0.45` (strict alias limit `0.5`). |
| `apparatus/core/math-scalars.mjs` | `encodeMathScalar`, `decodeMathScalar`, `validateMathScalar` | Lossless typed mathematical quantities: `FINITE`, `UNBOUNDED_POSITIVE_INFINITY`, `UNBOUNDED_NEGATIVE_INFINITY`, `INDETERMINATE_NAN`, `MISSING_UNDECLARED`, `NOT_APPLICABLE`, `EXACT_RATIONAL_Q` (exact numerator/denominator strings). |
| `apparatus/core/provenance-truth.mjs` | `createProvenanceRecord`, `createDisclosure`, `DISCLOSURE_CLASSES` | Attaches inspectable raw-vs-display metrics, clock snapshots, and mathematical disclosures (`visual_prescription: null`, `empirical_credit: 0`) without leaking internal telemetry into creative surfaces. |
| `apparatus/core/backend-interface.mjs` | `invokeOperator`, `BACKEND_KINDS`, `OUTPUT_KINDS` | Uniform wrapper attaching clock, bounded viewport, and provenance around any native operator call. |

---

## 2. Historical Creative Lineages vs. Functional Capability Families

Do not treat the four historical creative lineages as four equivalent rendering engines. They are distinct historical authorship strata that intersect with seven cross-estate functional capability families:

- **Four Historical Creative Lineages:**
  1. **Tawanna + Amari:** Primary computational optics, `D₃`/`φ` fields, `P₁₁₁` nullspace projection, `2×2` SVD, WebGL2 caustic shader + CPU fallback, `RGI15` pre-paint beat radiometry, parametric Canvas 2D geometry (`RGI14` Opaline, Folded Cuirass, `RGI13` Live Mesh, Salon Ambient Field, 39-agent Swarm), and Open-Form declarative protocol.
  2. **Antigravity Phoenix:** Phasonic interference cadence (`D₃ × φ × H(u)`), decoupled 3-wave phasonic SVG stave, and perturbation-sensitivity inquiry lens.
  3. **Opus Couture:** Bilateral directional seam looms (`Bias Draft` chord cloth across signed `T - Q` seam; `Bias Grain` corpus-agnostic directional TF-IDF positional seam).
  4. **Kenough's Seventh Fitting:** Numerical rehabilitation (`RGI15` IEEE-754 ULP budget clamp), comparative multi-mode composition analysis, and custody/accessibility restraint (not a separate rendering engine).
- **Wider Non-Lineage Functional Estates Included:** Dome-World (`dome-art-lattice`, Flow-Core's 5 pure-SVG visual directors), Holonomy Loom (`theater-geometry` topological missing-evidence fracture, `living-geometry`, `animation-coordinator`, `flowcore-choreography`), and optional non-compulsory mathematical companions (`F7`: Aperture, Atlas & Geometry of Acquisition, Ash Keep, and optional Python exact 6D→3D projection / phason acceptance-window modules).

---

## 3. Executable Rendering & Geometry Families (`apparatus/`, Zero External Dependencies)

Import everything via `apparatus/index.mjs` or import any individual module directly. All modules are side-effect-free ESM with zero browser DOM auto-mounting and zero hidden animation loops.

### F1 · Continuous Fields, Beat Radiometry & GPU/CPU Caustics (`apparatus/fields/`)
| Module | Key Callables | Inputs | Outputs / Backends | Notes & Limits |
|---|---|---|---|---|
| `dome-art-lattice.mjs` | `computeTriangularMoireSample`, `computeQuasiperiodicPhiSample`, `computeHeterostratigraphicPotential`, `computeGradientMisfit`, `computeHeterostratigraphicMotionSample` | `(x, y, { k, theta, kPhi, phase })` | Scalar `triangular`, `quasiperiodic`, `fold_density`, 2D gradients, `gradient_misfit` | Pure 2D heterostratigraphic model (`dimension: 2`); not a 6D Cupola renderer. |
| `foundry-kernel.mjs` | `project111`, `singularValues2`, `triangular`, `quasiperiodic`, `gradientMisfit`, `fieldAt`, `fiveClockTicks`, `CARRIERS`, `LABS` | 3-vectors, `2×2` matrices, 2D coords, phase/lag | Orthogonal `P₁₁₁` projection + nullspace energy, exact `2×2` SVD (`σ_max`, `σ_min`, `κ`), 39-carrier (`6/13/20`) roster | Pure JS math; zero DOM. |
| `foundry-renderer.mjs` + `foundry.frag` + `foundry-frag-source.mjs` | `createFoundryRenderer(canvas, { preferGPU, fragmentSource })` → `{ resize, paint, status, dispose }`, `OPTICS` | `<canvas>` + `{ optic, model: { gain, witness, voltage, twist }, pointer, time }` (`16` modes in `OPTICS`) | **WebGL2 GLSL ES 3.00** raster (`WEBGL2_COMPUTED_CAUSTICS`) or deterministic **CPU 2D fallback** (`CANVAS2D_DETERMINISTIC_FIELD`) | Uses inline `FOUNDRY_FRAGMENT_SHADER` by default so WebGL2 compiles cleanly offline under `file://` without `fetch()`. `preferGPU: false` forces CPU fallback. |
| `beat-radiometry.mjs` | `waveVector`, `beatFieldAt`, `reinhardBounded`, `allocateBloom`, `measureCoutureBeats`, `BEAT_POLICY` | `{ width, height, devicePixelRatio, time, seed, samplePoints }` | Pre-paint Nyquist-guarded constructive peaks, `aliasRatio`, capped `totalEmission <= 2.4` | Bounded display emission is not physical energy conservation; Reinhard transfer compresses large ratios asymptotically. |
| `computational-score.mjs` | `paintComputationalScore(canvas, { labId, model, time, pointer })`, `SCORE_CONTRACT` | HTML `<canvas>` + `{ labId, model, time, pointer }` | Draws vector formula score directly onto `<canvas>` 2D context | Browser Canvas 2D; takes a `<canvas>` element (not raw `ctx`). |
| `optical-instrument-contract.mjs` | `measureObservatoryOpticalInstrument` | `{ width, height, workIds }` | Unified 4-operator optical diagnostic receipt | Headless JS verifier. |

### F2 · Parametric & Topological Vector/Canvas Geometry (`apparatus/geometry/`)
| Module | Key Callables | Inputs | Outputs / Backends | Notes & Limits |
|---|---|---|---|---|
| `opaline-geometry.mjs` | `coutureGeometry`, `paintOpalineCouture` | `{ width, height, time, sourceIds, devicePixelRatio }` + Canvas 2D `ctx` | `39` ribs + `15` hoops + pre-paint beat field; Canvas 2D paint | Pure decoupled extraction; no DOM auto-mount or compositor lock. |
| `folded-cuirass.mjs` | `sampleCuirassFields`, `coutureBackingSize`, `buildFoldedCuirass`, `paintFoldedCuirass`, `paintSalonChargePresentation` | `{ width, height, time, sourceIds, beatToGeometryGain, route, lag }` + Canvas 2D `ctx` | Folded faces, metal strips, lattice nodes/edges, seams, tension rings, glints; Canvas 2D paint | Pure decoupled extraction; host owns clock. |
| `live-mesh.mjs` | `buildLivingMesh`, `clipMeshExclusions`, `paintLivingMesh`, `adaptMeshPaintQuality` | `{ width, height, time, phase, sourceIds }` + exclusion rects + Canvas 2D `ctx` | `39` exclusion-clipped fibers + adaptive frame quality; Canvas 2D paint | Pure decoupled extraction; host owns clock. |
| `salon-ambient-field.mjs` | `buildSalonField`, `chargeSeamEnvelope`, `paintSalonField(ctx, { scene }, opts)`, `traceFieldPath`, `traceSilkBeam` | `{ width, height, time, field, sourceIds }` + Canvas 2D `ctx` | Field trails, crossings, contact nodes; Canvas 2D paint | Geometry builder is pure Node; pass `{ scene }` to `paintSalonField`; Canvas paint uses lazy browser sprite cache when painting sparks. |
| `swarm-composition.mjs` | `computeSwarmComposition`, `paintSwarmComposition` | `{ width, height, sourceIds, phase, iterations, alignment, cohesion, separation }` + Canvas 2D `ctx` | 39-agent `D₃`/`φ` trajectories + convergence metrics; Canvas 2D paint | Headless math + injectable Canvas 2D. |
| `theater-geometry.mjs` | `projectLoomGeometry` | `{ packet: { geometry: { pressure, route, missingness, rest }, analysis, alert }, progress }` | SVG path strings (`route`, `strands[]`, `weather[]`, `point`, `gateGap`, `blocked`, `missing`) | Splits SVG strands into disconnected segments specifically when `missingness.length > 0`. Reserve missingness strictly for genuinely missing/unobserved records, not low-margin scalar warnings. |
| `living-geometry.mjs` + `animation-coordinator.mjs` | `livingGeometryViewport`, `projectLivingGeometry(state, snapshot)`, `drawLivingGeometry(ctx, viewport, field)`, `AnimationCoordinator` | Viewport `(w, h, dpr)`, `{ width, height, progress, state, rest }` + Canvas 2D `ctx` | Paired anisotropic sections, `φ`-rosette, folded route ribbon (`maxDpr 1.5`, `maxPixels 2M`, `maxFps 30`) | Clean host-clock Canvas 2D geometry. |
| `flowcore-choreography.mjs` | `selectFlowcoreChoreography`, `nextFlowcoreChoreography`, `projectFlowcoreMotionFamily`, `projectFlowcoreRevisit`, `FLOWCORE_CHOREOGRAPHIES`, `FLOWCORE_MOTION_FAMILIES` | `(index)` or `(familyId, { index, count, seconds, phase, depth, x, y })` | Motion descriptor `{ dx, dy, roll, scale, opacity }` across 9 motion families coupled to `dome-art-lattice.mjs` | Pure headless JS. |

### F3 · Multi-Director Semantic Motion & SVG Bridge (`apparatus/directors/`)
| Module | Key Callables | Inputs | Outputs / Backends | Notes & Limits |
|---|---|---|---|---|
| `semantic-motion-bridge.mjs` | `renderDomeArt`, `renderDiagnosticSvg`, `renderLithicTectonicSvg`, `renderOrganzaChoreographySvg`, `renderApertureMonochromeSvg`, `renderDirectorsCutSvg`, `generateSvgSnapshot` | `(viewId, worldSnapshot, viewport, timeMs)` (`timeMs` in milliseconds) | One 39-carrier semantic frame keeping 4 perceptual channels orthogonal (`CARRIER_COUNT != CSS_OPACITY != MOTION_DEPTH_GAIN != RENDERED_SCALE`) → **5 distinct pure SVG strings** | Zero DOM required; works in Node and browser. |
| `flowcore-pedagogue-visual.mjs` + `canonical-json.mjs` | `renderPedagogueScene`, `renderPedagogueStaticFrame`, `canonicalJson`, `canonicalDigest` | Scene state + UTF-8 JSON values | Deterministic static/animated scene models & canonical UTF-8 SHA-256 digests | Pure JS. |

### F4 · Bilateral Directional Seams (`apparatus/bilateral/`)
| Module | Key Callables | Inputs | Outputs / Backends | Notes & Limits |
|---|---|---|---|---|
| `bias-draft.mjs` | `encounterPhase`, `composeBiasDraft`, `renderBiasDraftSVG` | `{ leftIndex, rightIndex, leftId, rightId, lag, reversed }` | `39+39` interior-chord geometry across signed `T - Q` seam → standalone SVG string | Pure decoupled extraction (no DOM mount helper). |
| `bias-grain.mjs` | `buildGrainCorpus`, `composeBiasGrain`, `renderBiasGrainSVG` | Any `{ work_id, title, text }[]` corpus + `{ workIdA, workIdB, lag, reversed, carriers }` | Directional TF-IDF positional seam classifying `JOINED` / `LOOSE` / `RAW` → standalone SVG string | **Estimator limit:** even-count interpolated median compared to nearest discrete occurrence produces nonzero self-distance `(s[k] - s[k-1]) / 2` on identical periodic texts when `lag` tolerance is narrow; lexical matching is blind to negation/paraphrase. |

### F5 · Phasonic Cadence & Perturbation Staves (`apparatus/phasonic/`)
| Module | Key Callables | Inputs | Outputs / Backends | Notes & Limits |
|---|---|---|---|---|
| `design-grammar.mjs` | `computePhasonicInterference`, `analyzeSeedSemantics`, `scoreDesignCadence`, `deriveDesignGrammarSynthesis` | `(phase, gamma, ...)` or seed text | `D₃` periodic, `φ` quasiperiodic, combined interference scalars, cadence parameters | Pure JS; zero DOM. |
| `phasonic-stave.mjs` | `renderPhasonicStaveSVG`, `classifyClauseSyntax` | `{ width, height, gamma, phaseOffset, slippage, parataxis }` | Pure 3-waveform SVG stave + clause syntax classification | **Fully decoupled** — zero session bridge, zero DOM. |
| `inquiry-lens.mjs` | `computeOrderAsymmetry`, `computeNullCollapseProbe`, `renderSensitivityDistributionSVG` | Directional counts, weight arrays, `floor` | Order asymmetry receipts, null-collapse probe, pure SVG sensitivity chart | Pure JS; zero DOM. |

### F6 · Safe Open-Form Declarative Protocol (`apparatus/open-form/`)
| Module | Key Callables | Inputs | Outputs / Backends | Notes & Limits |
|---|---|---|---|---|
| `open-form-protocol.mjs` | `planOpenFormComposition` | `{ labs, proposals, sourceIds, synthesis, selectionId }`; each proposal requires `id`, `family`, `title`, `evidence`, `mathematical_model`, `data_mapping`, `visual_grammar`, `interaction_contract`, `transition`, `renderer_plan` | Ranked plan (`proposed`, `eligible_proposal_count`, `installed`, `selected`) with `renderer_installed: false` | Open vocabulary (no chart whitelist); zero arbitrary code execution. |
| `score-auditions.mjs` | `buildVisualScoreAuditions`, `buildVisualAuditionGallery` | Validated plan from `planOpenFormComposition` (`plan.proposed`); optional `visual_grammar.preview_scene.layers` primitives (`kind`: `circle`, `ellipse`, `rect`, `line`, `polyline`, `polygon`, strict-regex `path`, `text` in normalized `[0,1]` coordinates) | Sanitized offline HTML/SVG audition studies (`standalone_html`, `preview_type`: `DECLARED_VECTOR_SCENE_STUDY` or `GENERATED_GRAMMAR_STORYBOARD`, `actual_renderer_installed: false`) | Strictly distinguishes a proposed visual grammar, its schematic audition, and an installed renderer. |

---

## 4. Optional Mathematical Companions (`companions/` — Independently Navigable, Non-Compulsory)

These mathematical estates are available whenever you choose to draw on them; none is compulsory:

- **`companions/atlas-goa/`** — Atlas Canonical `9+1` (`atlas-mathematical-engine.mjs`: `dispatchAtlasMathematicalOperation(op, input)` for `A-01..A-09`, `A-09-LADDER`), relational custody (`atlas-relational-custody.mjs`: `auditAtlasHolonomyHistoryParity`, `classifyAtlasRelationIdentity`, `auditPhasonCustodyDiff`), Geometry of Acquisition `v0.7` (`goa-v07-engine.mjs`: `evaluateClaimRelativeV7(M, c, { noise_model })`, `analyzeInformationVsConditioningStepV7`, `qualifyCandidatePoolByObjectiveV7`, `searchSequentialTrajectoriesV7`), and hardened successor runtime (`atlas-math-runtime-successor.mjs`: `runComparativeComposition`, `invertMatrixFloat`, `validateCovarianceShared`, `replayHistoricalClaimDefect`, `verifyAndRecomputePortablePacket`, `runAtlasMathSelfTest`, `ATLAS_SCOPE_AND_NON_EQUIVALENCES`).
- **`companions/aperture/`** — Aperture `v3.3-alpha` typed epistemic deficit (`aperture-v32-typed-epistemic-deficit.mjs`: `auditTypedEpistemicDeficit`, `computeMatrixSvd`, `evaluateCandidateProbeStability`), plus Aperture `v3.1` (`estimateSharedLayerBurden`, `estimatePhasonSusceptibility`, `estimateTemporalRoute`, `compileSnapshotLattice`).
- **`companions/ash-keep/`** — Pairwise moiré (`ash-keep-moire.mjs`: `compileMoireRebuildAssay`, `runDeterministicMoireAssay`), higher-order signed $2^k$ inclusion–exclusion ($k \le 6$, `ash-keep-higher-order-interference.mjs`: `compileHigherOrderInterference`), ordered route sequence divergence (`ash-keep-ordered-route-sequence.mjs`: `compileOrderedRouteSequence`), and interventional moiré identifiability (`moire-mediated-interventional-identifiability.mjs`: `buildMediatedIdentifiabilityCertificate`, `observeSyntheticProcess`, `pairInteractionResidue`).
- **`companions/exact-6d-python/`** — Optional Python exact algebraic modules (`engine/projector.py`: `projector_matrix(B, G)`, `project`, `residual`, `residual_norm` over stdlib `fractions.Fraction`; `bridge/phason_gate_exact.py`: `projector`, `custody_coord`, `in_window_exact`, `phason_event` over `sympy` $\mathbb{Q}(\tau)$ exact 6D→3D icosahedral cut-and-project & phason acceptance-window gate). Browser floating-point code must never impersonate exact algebraic acceptance-window proof. Integrated 6D Cupola/supermoiré rendering remains an unrealized research horizon.

---

## 5. General Mathematical Disclosure Obligations (Zero Visual Prescription)

When rendering mathematical quantities, keep these underlying truths inspectable in provenance (without prescribing any particular visual form):
1. **Exact-$\mathbb{Q}$ vs. Float64 Divergence & Scale Safety:** Never hide rank disagreement between exact rational algebra and float64 SVD truncation, or conflate scale underflow on well-conditioned matrices ($\kappa = 1$) with singularity.
2. **Dynamic-Range Compression:** Saturating transfers (e.g., Reinhard $e/(1+e)$) compress large surges asymptotically; preserve raw pre-compression values alongside display amplitude.
3. **Non-Collinear Mathematical Roles:** Estimation leverage ($h_{\text{eff}}$) and anomaly examination power ($1 - h_{\text{eff}}$) are conjugate, and Fisher eigenvalue order can invert claim-specific variance reduction; keep distinct components inspectable.
4. **Estimator Reflexivity & Missingness Semantics:** Disclose discrete estimator limits (such as `Bias Grain`'s even-count median dispersion), and never mislabel low-sensitivity observed quantities as missing evidence.
5. **Nyquist & Clock Honesty:** Track spatial sampling against the Nyquist limit and keep ambient clock motion distinct from empirical event history (`AMBIENT_MOTION != EVENT_HISTORY`).

---

## 6. Offline Workbench & Verification

- **Directly Openable Offline HTML Instrument:** Open `instrument/TD613_Portable_Rendering_Apparatus_Instrument_v1.html` directly in any modern browser (`file://`, zero local server, zero CDN, zero network).
- **Offline Node Self-Check:** Run `node verify/run_kit_self_check.mjs` from the kit root to verify all `F1`–`F6` operators and optional companions headlessly.

`OPERAHOUSE ≠ OPERA ≠ PERFORMER` · `𝌋‌⟐`
