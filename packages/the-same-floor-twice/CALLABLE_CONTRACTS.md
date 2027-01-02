# Callable Contracts & Mathematical Scope Boundaries

Every module below is pure ESM (`Node >= 20` or browser), zero-dependency, and side-effect-free on import. Import directly by relative file path.

> **Blanket Scientific Boundary:** `empirical_credit: 0` throughout. All cut-and-project operations verify finite disks/shells (`R ≤ 11` in 5D→2D, `‖m‖² ≤ 49` in 6D→3D); canonical infinite-plane tiling closure and infinite 6D Ammann–Kramer closure are explicitly **NOT** claimed.

---

## 1. Exact $\mathbb{Z}[\tau]$ Golden-Integer Ring — `src/tau-gate/zt.mjs`
- `zt(a, b)` → BigInt pair `[BigInt(a), BigInt(b)]` representing $a + b\tau$.
- `ZERO`, `ONE`, `TAU`, `NEG_TAU` — ring constants.
- `add(u, v)`, `sub(u, v)`, `mul(u, v)`, `scale(u, k)` — exact closure in $\mathbb{Z}[\tau]$ ($\tau^2 = \tau + 1$).
- `sign(u)` → `-1 | 0 | 1` exact inequality over $2a + b$ vs $b\sqrt{5}$ without floating point (verified to Fibonacci $F_{95}$ cancellation).
- `signTrace(u)` → `{ sign, a, b, linearDiff, reason }` readable proof certificate.
- `toFloat(u)` → IEEE-754 float64 **display approximation only**. Never feed back into boundary/window comparisons.

## 2. Offline Cryptographic Identity — `src/tau-gate/sha256.mjs`
- `sha256Hex(str)` → 64-char lowercase hex SHA-256 over UTF-8 encoding (`Uint8Array` / `TextEncoder`, identical to Node `crypto.createHash('sha256')`). Always use full 64-char digests for identity checks; sliced 12–16-char strings are display-only.

## 3. 5D → 2D Cut-and-Project Penrose P3 — `src/tau-gate/tau-gate.mjs` (`wildfield.same-floor.tau-gate/v1`)
- `buildCandidateField({ radius = 11, perpRadius = 3.2 })` → Parseval-certified finite candidate set in $\mathbb{Z}^5$ (`radius ≤ 20` practical budget; default `R=11`, `6,802` points, exact `parNorm2x2(n)`).
- `sigmaFromActual(sx, sy)` / `sigmaActual(sigma)` / `sigmaIsCenter(sigma)` / `SIGMA_CENTER` — phason shift representation scaled inside $\mathbb{Z}[\tau]^2$ ($Q = 10000$).
- `generateFloor(field, { sigma, approach, tieMode = 'APPROACH' | 'INCLUDE_ALL' | 'EXCLUDE_ALL' })` → `{ vertices, keys, rhombi, edges, accepted, rejected, stats, digest (64-hex), phantoms, contested }`.
  - `APPROACH`: breaks exact $\partial W_k$ boundary ties directionally along non-parallel `approach` vector (10 distinct limit floors around `(0,0)`).
  - `INCLUDE_ALL` / `EXCLUDE_ALL`: deliberately produces invalid over-tiled or fractured impossible configurations.
- `verifyTilingIntegrity(floor)` → finite interior patch audit (`r < floor.radius - 2.2`, scope: `'FINITE_DISK_INTERIOR_PATCH_VERIFICATION'`, NEVER infinite-plane proof): checks pairwise **SAT convex-quad overlap** (`overlapping_tile_pairs`), centroid overlap, interior edge valence `=== 2` (`invalid_interior_edges`), interior vertex angle-sum `=== 2π` & legal P3 stars (`outlier_vertices`, `invalid_vertex_angle_sums`), and coverage.
- `diffFloors(a, b)` → `{ appeared, vanished, edgesAdded, edgesRemoved, flips }`.

## 4. 6D → 3D Exact Icosahedral Cupola — `src/tau-gate/cupola-6d.mjs` (`wildfield.same-floor.cupola-6d/v1`)
- `CUPOLA_6D_CONTRACT` — explicit bounds (`max_coord_bound: 7`, `max_norm2_bound: 49`, `canonical_supermoire_closure: false`).
- `verifyIcosahedralCutExact()` → checks exact BigInt orthogonality $B_\parallel B_\perp^T = 0$ matching `companions/exact-6d-python/bridge/phason_gate_exact.py`.
- `buildCupola6DField({ maxNorm2 = 5 })` → enumerates $m \in \mathbb{Z}^6$ with $\|m\|^2 \le \text{maxNorm2} \in [1, 49]$ and $|m_j| \le 7$.
- `generateCupola6D(field, { shift = [w1,w2,w3], shiftExact = null, windowRadius = 1.25, windowKind = 'SPHERE' | 'BOX' })` → crystal vertices, 6-direction edges, rhombic faces, and full 64-char SHA-256 `digest`. Float `shift` is explicitly tagged `FLOAT_QUANTIZED_TO_Q_1024`; exact rational inputs pass via `shiftExact: { raw, den }`.
- `inCustodyBoxExact(perpRaw, { w, lo, hi })` → exact BigInt $\mathbb{Z}[\tau]$ translation of `phason_gate_exact.py`'s axis-aligned rational custody window test (zero float division).
- `verifyCupolaIncidence(cupola)` → verifies bijective `key6`/`decodeKey6`, 6-axis unit-step edge incidence, and 4-cycle rhombic face incidence.

## 5. Collision-Free Floor Vocabulary & Barrel — `src/tau-gate/index.mjs`
- Re-exports `zt`, `cupola6d`, `sha256Hex`, and `tau-gate.mjs`.
- `FLOOR_VOCABULARY_CONTRACT`: pure-alphabetic hyphenated tokens (`star-alpha..star-outlier`, `layer-zero..layer-five`, `annulus-core..annulus-fringe`, `sector-east..sector-eseast`) matching Bias Grain's `/[a-z][a-z-]{3,}[a-z]/g` tokenizer without collapsing digits (`TSFT-02`). Explicitly documents surviving geometry vs lost Euclidean/adjacency recoverability.
- `floorVocabularyTokens(floor)` / `floorVocabularyText(floor, { includeSector = true })`.
- `TAU_GATE_OPEN_FORM_PROPOSAL` — declarative Open-Form F6 descriptor.

## 6. Hardened Exhibition Spec Engine & Identity Verification — `src/app/exhibition-spec.mjs` (`wildfield.same-floor.exhibition-spec/v2`)
- `EXHIBITION_SPEC_SCHEMA` (`wildfield.same-floor.exhibition-spec/v2`), `REALIZATION_SNAPSHOT_SCHEMA` (`wildfield.same-floor.realization-snapshot/v1`), `HISTORY_RECEIPT_SCHEMA` (`wildfield.same-floor.history-receipt/v1`), `DEFAULT_EXHIBITION_SPEC`, `ALLOWED_REGISTERS`, `ALLOWED_OPTICS`, `MAX_SPEC_JSON_BYTES` (`524288`), `MAX_PLAIN_TEXT_CHARS` (`65536`).
- `inspectImportInput(raw)` → validates via `assertSafePlainObject` and distinguishes `AUTHORED_SPEC` initialization from `REALIZATION_SNAPSHOT` / `HISTORY_RECEIPT` restoration while extracting any caller-supplied `identities` for independent audit (`TSFT-18`, `TSFT-19`).
- `evaluateRealizationIdentityVerification({ sourceKind, declaredIdentities, actualFloorSha256, actualCupolaSha256 })` & `withLiveIdentityModificationState(...)` → independently recomputes and classifies `VERIFIED_EXACT_MATCH` (`verification_credit_granted: true`) vs `ABSENT_OR_UNVERIFIED` vs `DECLARED_VS_RECONSTRUCTED_MISMATCH`, and transitions live edits cleanly to `IMPORTED_VERIFIED_THEN_LOCALLY_MODIFIED` / `IMPORTED_MISMATCHED_THEN_LOCALLY_MODIFIED` / `IMPORTED_UNVERIFIED_THEN_LOCALLY_MODIFIED` (`TSFT-27`, invalidating stale verification credit). Caller-supplied digests are never trusted.
- `normalizeExhibitionSpec(raw)` → rejects `__proto__` / `constructor` / `prototype` keys, unwraps snapshots/receipts, preserves `floor.exactSigma`, `floor.approach`, `floor.cupola6d` (and legacy `floor.layers.cupola6d_control`), `roomsState` (`chamber` & `foundry` including full Room III `joints`/`resonators`/`acquisitionGain`/`mirrorSymmetry`/`posePreset`), and `sourceDraft`. Explicitly excludes `camera_*`, `transient_pointer_gestures`, `ambient_clock_time`, and `optional_exhibition_or_route_history`.
- `runSelfApplicationWitness(controller)` (`wildfield.same-floor.self-application-witness/v3`) → executes a closed excursion loop returning to exact origin `floor.digest` while unifying winding classification with `state.routeHistory`.

### 6a. Exhibition State Runtime — `src/app/state.mjs`
- `createExhibitionState({ reducedMotion = false, spec = DEFAULT_EXHIBITION_SPEC } = {})` → returns `{ state, subscribe, setRoom, setRegister, cycleRegister, setCupolaProjection, setCupolaFocus, setPerformanceTier, updateChamberState, updateFoundryState, exportAuthoredSpec, exportRealizationSnapshot, exportHistoryReceipt, getRealizationVerification, applySpec, ingestWrittenOrHtml, runSelfWitness, triggerSingularityBurst, moveSigma, snapToCenter, setTieMode, startClosedLoop, returnToStartDirect, resetJourney, toggleLayer, inspectCandidate, toggleRest }`.
- `hydrateFromSpec(rawInput)` distinguishes `AUTHORED_SPEC` (replaying TSFT-09 `DRAFT_TRANSITION` from `sourceDraft.compare`) from `REALIZATION_SNAPSHOT` / `HISTORY_RECEIPT` (preserving explicit operative `sigma`, `approach`, `cupolaControl`, and `roomsState` without overwriting them via historical draft replay, `TSFT-18`).
- `HostClockScheduler` runs at `maxFps: 120` with real delta clamping and `document.hidden` suspension; `autoOrbit` defaults to `false` so ambient opening and Register changes never silently mutate mathematical coordinates or trigger Cupola snaps (`TSFT-24`).

## 7. Living Typography, Register Jewel & Guide Glyph — `src/app/tau-typography.mjs` (`TSFT-14.5`, `TSFT-15`, `TSFT-26`)
- `createTauTypography(shellEl, titleEl)` & `createRegisterJewel(btnEl)` & `createGuideGlyph(btnEl)` — the `?` glyph adjacent to `I–VII` participates in variable-font phasonic modulation and briefly electrifies (`[data-electrified="1"]`) on hover/focus while locking cleanly under `Rest` / `prefers-reduced-motion`.
- `createExhibitionGuide({ onOpenChange })` (`src/app/exhibition-guide.mjs`) — Pedagogue-inspired progressive-disclosure exhibition guide covering all core visitor concepts with focus trapping, `Esc` dismissal, state preservation, and `390px` mobile layout.

## 8. Literal-Safe Spec & Draft Compiler — `src/app/aix-ingestor.mjs` (`wildfield.same-floor.aix-spec-ingestor/v2`)
- `compileFromInput(inputRaw, { compareTo = null })` → detects JSON (preserving `REALIZATION_SNAPSHOT_SCHEMA` & declared `identities` when present), HTML copy draft, or Markdown/prose spec (`MAX_INGEST_BYTES = 524288`); preserves LaTeX `$$`, `$&`, quotes, and Unicode verbatim.
- **Explicit Security Boundary:** HTML ingestion is static regex text extraction only (`STATIC_REGEX_TEXT_EXTRACTION_NOT_HTML_SANDBOX`).

## 9. Icosahedral Symmetry Camera & Astrarium Navigation — `src/app/camera-3d.mjs` & `src/app/astrarium.mjs` (`TSFT-16`, `TSFT-23`)
- `getIcosahedralSymmetryAxes()` → derives exact normalized `6` 5-fold, `10` 3-fold, and `15` 2-fold symmetry axes plus `12` vertices / `30` edges directly from `B_PAR_RAW` in `src/tau-gate/cupola-6d.mjs`.
- `quaternionAligningAxisToViewer(axis3)` & `measureSymmetryAlignment(M)` → exact viewer-ray transforms and live angular proximity (`c5`, `c3`, `c2`, `dominant`, `hemisphere`, `rollDeg`).
- `createArcballCamera(...)` → screen-aligned Trackball / Turntable orbit, `applyRoll(deltaRad)`, displacement-proportional `setJoystickVelocity(vx, vy)` with damped release arrest, non-competing `setAmbientDrift(enabled)` resuming smoothly after manual cooldown without snaps or resets, `captureViewpoint` / `restoreViewpoint` / `returnToPreviousViewpoint`, zoom `[0.45, 4.0]`, pan `[-0.55, 0.55]`.
- `createIcosahedralAstrarium({ mountEl, camera, controller, onCameraAction })` → compact SVG cartographic jewel + expandable examination sheet with live projected `B_PAR_RAW` icosahedron, live symmetry arcs, 4 saved viewpoint slots, and explicitly separated `E⊥` projection controls.

## 10. Body of Light (Room III Physics, Rigging, Optics & Material Engine) — `src/app/body-of-light.mjs` (`wildfield.same-floor.body-of-light/v2`, `TSFT-20`, `TSFT-22`, `TSFT-28`–`TSFT-41`)
- **Retired Garments vs Emancipated Operations:** Both retired garment silhouettes remain preserved intact in `antecedent/` (`Source Archive`), while active Room III runs pure inherited operators (`CARRIERS`, `triangular`, `quasiperiodic`, `project111`, `singularValues2`, `measureCoutureBeats`, `beatFieldAt`, `allocateBloom`, `reinhardBounded`, `sampleCuirassFields`, `pointOnFieldPath`, `chargeSeamEnvelope`, `adaptMeshPaintQuality`) directly on the hierarchical 21-landmark / 20-rigid-edge 3D figure (`body-of-light/rig-3d.mjs`) across canonical order `['opaline', 'swarm', 'mesh', 'cuirass']`.
- **Inverse Kinematics & Pelvis/Body Separation (`TSFT-35`, `TSFT-37`, `TSFT-38`):** `dragManikinJoint` enforces exact stationary-target preservation (`< 1e-12 px`), continuous bend-plane parallel transport, default independent bilateral limbs (`mirrorSymmetry: false`), local pelvic tilt (`pelvis`/`lHip`/`rHip`), non-joint surface whole-body translation (`translateWholeBody` via `hitTestManikinScreen`), and temporary Silver Hold (`silverHold`).
- **32-DOF Reduced-Coordinate Articulated Dynamics & 6 Gravity Modes (`TSFT-48`, `TSFT-51`, replacing earlier Verlet/5-mode/`g_ref=2.40`):** `GRAVITY_ENVIRONMENTS` (`AETHER`, `POSE`, `WEIGHTLESS`, `LUNAR`, `TERRESTRIAL`, `PHASON_TIDE`) driven via 32-DOF reduced-coordinate rigid-link dynamics (`src/app/body-of-light/physics-body.mjs`) relative to stage scale `PHYSICS_SCALE.gRef = 2.0` stage-units/s² (`FLOOR = 0.78`, `CEIL = -0.88`), preserving rigid bone lengths (`ΔL < 1e-12`) without mutating Room I digests.
- **3D Couture Sculpture, Dancer Aether & Armoire (`src/app/body-of-light/couture-3d.mjs`, `webgl-manikin.mjs`, `src/rooms/room-tawanna-amari.mjs`):** Sculpted bodice, 12-pleat kinetic skirt with second-order cloth inertia (`createCoutureDynamicsState`, `stepCoutureDynamics`, `buildCouture3DGeometry`), sleeve veils, astrolabe diadem, world-space silk trails, and Gerono-lemniscate floor track. `Dancer Aether` (`wardrobe.choreography !== false`) runs generalized-PD choreography that yields to 32-DOF ragdoll on limb grab-and-fling. Room III's `Armoire` (`Dress ⌃`) drawer sits in the `MATERIAL` panel to the right of `Cuirass`, with a rainbow `𝌋‌` Material+Armoire shuffle button between `Cuirass` and `Dress ⌃`, and `Reset Material` below `Reset Pose` (restoring `39-Swarm` bare).
- **Async Shader Compile & Living Typography Cache (`src/app/floor-canvas.mjs`, `src/app/tau-typography.mjs`):** `FOUNDRY_FRAGMENT_SHADER` compiles/links asynchronously via `KHR_parallel_shader_compile` (`COMPLETION_STATUS_KHR` with `setTimeout` fallback) so Room I renders without synchronous ANGLE/D3D11 link stalls; living title typography uses `48 MiB` sprite cache capacity.
- **Exact Registration & Optical Separation (`TSFT-28`, `TSFT-29`, `TSFT-36`):** `V3_CAUSTIC`, `V2_CAUSTIC`, and `SIGNED_PSI` sample `stageUV = (gl_FragCoord - 0.5*res)/(minD * 0.42)` matching `extractProjectedSources3D` (`< 0.5 px`), contain zero reversed `smoothstep(e0 >= e1)` calls (`auditGlslSmoothstepEdges`), and distinguish `coherent_intensity`, `incoherent_reference`, and `coherent_amplitude_upper_bound` (`evaluateQuadratureReferenceCounterexample()` → `2 / 2 / 4`).

## 11. Offline Bundler, Integrity Manifest & CLI Compiler — `build/bundle-offline.mjs` & `build/render-spec.mjs`
- `node build/stage-publication.mjs` → builds `dist/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip`, `dist/The_Same_Floor_Twice_v6.2.0.html`, and `public-publication-candidate/` deterministically from source (`TSFT-21`).
- `node build/render-spec.mjs <spec.md|draft.html|spec-or-snapshot.json> [--compare <earlier>] [--register WILD_RAVE|OBSIDIAN_CAUSTIC|VELLUM_FOLIO] [--out <out.html>] [--no-rebuild]` → verifies `dist/The_Same_Floor_Twice_v6.2.0.html.integrity.json` AND actual HTML bytes before injecting `__PREBAKED_SPEC__` via `safeLiteralReplace`.

## 12. OPERAHOUSE Independent Mount & Generative UI/UX Apparatus — `src/operahouse/` (`AIx-01`, `AIx-03`, `AIx-13`, `AIx-14`)
- `src/aix/operations.mjs` — Need-indexed direct imports and native operation API. `node build/aix.mjs discover` and `inspect <id>` expose input, output and dependency paths. `run <id> <JSON-file>` produces native output and a receipt.
- `src/operahouse/index.mjs` — Aggregate compatibility entry point for sovereign descendants (`OPERAHOUSE ≠ OPERA ≠ PERFORMER`). Zero imports from `src/rooms/*`, `src/app/main.mjs`, or `src/styles/exhibition.css`. For bespoke visual scenes without TSFT's palette/engraved geometry, consume raw exported seams (`tauGate`, `cupola6d`, `camera3d`, `bodyOfLight`, `opticalField`, `physicsBody`, `couture3d`, `ui-apparatus`). Diagnostic (discardable) example host in `examples/minimal-operahouse-host.html` and `examples/minimal-operahouse-host.mjs`; shell-free verification via `node verify/verify_operahouse.mjs`.
- `src/operahouse/mount.mjs` — `OPERAHOUSE_BOUNDARY`:
  - `mountOpticalStage({ canvas, glCanvas, sigmaActual, approach, windowRadius, windowKind, shift, register = 'OBSIDIAN_CAUSTIC', performanceTier, layers, reducedMotion, autoRotate, ambientDrift, tilted, onPickCandidate, onPickCupolaVertex, onCameraInteraction })` → `{ camera, step, render, setSigma, setApproach, setLayers, setRegister, pause, resume, getFloor, getCupola, getLayerStatus, getState, getBackendInfo, dispose }`. Note: `register: 'OBSIDIAN_CAUSTIC'` and `createFloorCanvas` constitute an opt-in authored visual realization preset. Shares one `camera` with `createFloorCanvas`, invalidates underlight cache on explicit `sigma`/`register`/`optic`/`surface` changes even with host clock fixed, distinguishes `headless-math`, `canvas2d`, `canvas2d+deterministic-field` (`CANVAS2D_DETERMINISTIC_FIELD`), `webgl2+canvas2d`, `unavailable`, and `disposed`, and reports per-layer status (`layers: { overlay, underlight }`) in `getBackendInfo()`, `getLayerStatus()`, and `step()`.
  - `mountCoupledVesselStage({ gravityMode, choreography })` → `{ step, pause, resume, getState, dispose }` where `step()` and `getState()` both include cloned `{ time, paused, disposed, gravityMode, choreography, pose }` for paused inspection.
- `src/operahouse/ui-apparatus.mjs` — Composable, theme-agnostic mechanisms: `createPhasonicShuffleMechanism` (freezes phase/weight when `reducedMotion` or `frozen` is active, resuming cleanly afterward), `createLivingVariableTypography`, `createSpeculativeGleamController`, `createResponsiveStageHost`.

## 13. Preserved Antecedent Apparatus (`139` Exports) — `antecedent/td613-rendering-apparatus-vi-v1/`
- Unmodified historical kit preserved byte-for-byte (`69` verified SHA-256 files, `139` exports). Includes `HostClockScheduler`, GOA v0.7, `foundry-renderer`, `opaline-geometry`, `folded-cuirass`, `live-mesh`, `swarm-composition`, `phasonic-stave`, `bias-grain`, `atlas-relational-custody`, `open-form-protocol`, and `phason_gate_exact.py`.

## TSFT-51 native realization policy

`stepBodyPhysics` accepts `AETHER` in addition to all legacy modes. `normalizeBodyState` retains the legacy mode vocabulary. `normalizeRoomsState` migrates imported exhibition gravity to `AETHER`, preserving pose/material/optical configuration while clearing the retired visitor `silverHold` flag. The UI-only armed state is deliberately not serialized. Exact legacy gravitational playback remains available in the immutable V6.0.3 edition.

V6.0.7 operator refinement: no visitor seal or arm-on-drop behavior. Global Rest / Still remains available; the pure legacy body state and shader contracts remain callable. Imported body-only holds are released at exhibition normalization, with pose preserved.
