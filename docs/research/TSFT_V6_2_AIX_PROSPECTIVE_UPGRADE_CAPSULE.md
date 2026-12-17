# The Same Floor Twice — V6.2 prospective update capsule

**TD613 · Wild Field · U+10D613 · 𝌋‌⟐**

Record: `TD613.WILD.FIELD.TSFT.V6.2.AIX.PROSPECTIVE.UPGRADE.CAPSULE/V1`
Initial accession: 2026-12-14 (operator-local date) · Re-baselined: 2026-12-16 (Stage 0 → Wave 3 merge-ready)
Status: **PROSPECTIVE / DOCUMENTATION ONLY · READY FOR HUMAN ADJUDICATION AT EMERGENCE HQ (WITH PR #1859)**
Human closure: reserved. This capsule is the cross-thread, cross-platform tracking ledger. Waves 1A (`#1856`), 1B (`#1857`), and 2 (`#1858`) are merged onto `main` (`f4f5dc6`); Wave 3 (`#1859`) is CI-green and merge-ready. Human adjudication of `#1847` and `#1859` and explicit Issue `#405` authorization remain required before merge/production deployment. Preserve the public V6.1 lineage and performance corrections.

## 0. Governing distinction and principal objective

**OPERAHOUSE ≠ OPERA ≠ PERFORMER.**

- OPERAHOUSE: the computational utility that makes original artworks possible: mathematical operators, rendering, simulation, layout, navigation, typography, visual grammar, input, controls, animation, materials, responsive composition and associated programmable mechanisms.
- OPERA: The Same Floor Twice as a particular authored realization: its finished HTML, seven-room arrangement, distinctive buttons, shuffle jewel, tab gleams, palette, branding, chosen typefaces, interaction choreography, nomenclature and composed UX.
- PERFORMER: the receiving creative intelligence operating within the respective human commission and authorship jurisdiction.

**The computational utility is the rendering template; TSFT's actual HTML and its authored visual identity are not the default web-design template.** The receiver must be enabled to create extraordinary original buttons, layouts, UX, typography, navigation, motion and visual grammar using and extending the apparatus. Do not solve leakage by forbidding interface inheritance, suppressing attribution, hiding source from humans, mandating a bland template, or requiring arbitrary visual dissimilarity. Intentional adaptation or borrowing when expressly commissioned remains available. Technical names may be used accurately in provenance/inspection; visitor-facing promotion of inherited artwork names requires deliberate commission-specific justification. In particular, Cupola may be used computationally without automatically naming a descendant's visible instrument “Cupola.” Retain attribution, licensing, mathematical precision and human access. Separate artistic freedom, executable correctness, and evidentiary claims.

Three explicit acquisition modes should remain distinguishable: reproduce TSFT; intentionally adapt TSFT; independently originate with the computational estate (default for sovereign descendant commissions). A compiler producing an existing TSFT shell with different specifications cannot alone qualify the third mode. The finished HTML must remain accessible as an artistic/reference/reproduction artifact, never a compulsory scaffold.

## 1. Frozen baseline and observed limitations

Repository baseline at capsule opening: [main c783223620be33822c2169992ddebc5aee6e2407](https://github.com/tauric-diana-613/TD613-TCP/tree/c783223620be33822c2169992ddebc5aee6e2407).
Current Stage 0 re-baseline (`2026-12-16`): [main caeb9c96c09b256fbea5ee9d54d49ebd09cceb18](https://github.com/tauric-diana-613/TD613-TCP/tree/caeb9c96c09b256fbea5ee9d54d49ebd09cceb18) (Issue #405 production release receipt `2026-12-16T02:40:59Z`).
Public artwork: V6.1 (artifact edition v6.1.0). Latest synchronized repairs: [#1843](https://github.com/tauric-diana-613/TD613-TCP/pull/1843), [#1844](https://github.com/tauric-diana-613/TD613-TCP/pull/1844), [#1845](https://github.com/tauric-diana-613/TD613-TCP/pull/1845), [#1849](https://github.com/tauric-diana-613/TD613-TCP/pull/1849) (Room III 3D couture sculpture, Dancer Aether & Atelier drawer), and [#1853](https://github.com/tauric-diana-613/TD613-TCP/pull/1853) (async `FOUNDRY_FRAGMENT_SHADER` compile, smooth title `wght` + 48 MiB sprite cache, Room I/III speedup, short-desktop collision fix). Preserve #1828, #1829, #1830, #1834, #1839 lineage and latest performance improvements. Superseded draft PRs [#1840](https://github.com/tauric-diana-613/TD613-TCP/pull/1840) and [#1841](https://github.com/tauric-diana-613/TD613-TCP/pull/1841) closed in Stage 0. [Pinned manifest (`caeb9c96…`)](https://github.com/tauric-diana-613/TD613-TCP/blob/caeb9c96c09b256fbea5ee9d54d49ebd09cceb18/app/wild-field/the-same-floor-twice/manifest.json).
- Source edition SHA-256 (`caeb9c96…`): `a29473dd41c48f9edf1a60ff253912db20521a49c4b219a543d0ccdad77b48fc` (prior #1845 baseline: `cda3907a82ef9abebdaecad050558a71062e6af812f6362587464937ff18a13c`).
- Hosted HTML SHA-256 (`caeb9c96…`): `ff7a4693429beda4a8b1533ce76fa411fea6e522c48d609e0fcb287d84557e0f`, 1,963,801 bytes (prior #1845: `79f5a40c51b452f4efc2566e4f79297273d5457bde85d4f5dbd47e000aaa8a57`).
- Companion SHA-256 (`caeb9c96…`): `25f077340a0abd618ca95982633b15989e10a4681f0b8a8403267ac832db83d7`, 1,366,888 bytes, 148 entries (prior #1845: `314f5406f1e7b03bb3d655e8cb0bc93c12ebcec916166ea44448031bab24aad6`, 1,350,526 bytes, 147 entries).
- Live production browser witness (`2026-12-16`, emulated `1440×900` desktop & `390×844` portrait; physical-device witness remains distinct): HTTP `200`, zero console errors, Room I / Room III (`39-Swarm`, `Cuirass`, `Atelier`, `Dancer Aether`) / Room VII / `Take Instrument` all functional; live `/the-same-floor-twice/manifest.json` matches `caeb9c96…` byte-for-byte.
- Newly observed live/repo drift for V6.2 resolution (resolved across `#1856`, `#1857`, `#1858`, and merge-ready `#1859`): (a) `app/llms.txt` and `/the-same-floor-twice/llms.txt` updated for `v6.2.0` + `/wild-field/` + Recon Salon (`manifest.json` retains `CANDIDATE_UNPUBLISHED` until human acceptance); (b) `CALLABLE_CONTRACTS.md` Section 10/11, `CAPABILITY_MANIFEST.json`, and `START_HERE.md` reconciled to 32-DOF rigid-link physics, 6 modes + `AETHER`, `PHYSICS_SCALE.gRef = 2.0`, `couture-3d.mjs`, `Dancer Aether`, `Armoire`, and `v6.2.0`, with automated CI check in `verify_capabilities.mjs`; (c) Room III `Studio · Composition · Acquire ⌄` chevron wrap, expanded drawer clearance, Room VII `Still Floor` ~1000px clearance, and Room III mobile `↺` float + open `Controls` disclosure addressed.

### Current V6.2 Merge-Ready Candidate (`main f4f5dc6` + merge-ready PR `#1859`)
- **Merged on `main`:** Stage 0 [#1854](https://github.com/tauric-diana-613/TD613-TCP/pull/1854) (`packages/the-same-floor-twice/` unpacked source + `check-tsft-sync.mjs`), Wave 1A [#1856](https://github.com/tauric-diana-613/TD613-TCP/pull/1856) (Room III `Armoire`, rainbow `𝌋‌` Material+Armoire shuffle, `Reset Material`), Wave 1B [#1857](https://github.com/tauric-diana-613/TD613-TCP/pull/1857) (`v6.2.0` edition bump, `CALLABLE_CONTRACTS.md` fidelity, `llms.txt` hygiene), Wave 2 [#1858](https://github.com/tauric-diana-613/TD613-TCP/pull/1858) (`src/operahouse/` independent mounts & `ui-apparatus.mjs` decoupling).
- **Merge-ready PR [#1859](https://github.com/tauric-diana-613/TD613-TCP/pull/1859) (Wave 3, CI-green):** Mobile Room III `Studio · Composition · Acquire` preset open in `Controls`, bottom-right floating rainbow `↺` reset button (triggering `resetRoom` + `resetPose` + `resetMaterial` → `39-Swarm` bare), single-row mobile `MATERIAL` + `ARMOIRE`, desktop Room III/VII clearance polish, `verify/test_v62_regressions.mjs`, `AIx-07` CI source-sync enforcement in `tests/vercel-deploy-hygiene.test.mjs`, and `.gitattributes` LF/`antecedent/** -text` cross-OS determinism.
  - Candidate `v6.2.0` `source_edition_sha256` (`#1859`): `715b198c041b0e10ad5a5390e2fc38feac76052e6d197b54aea0838521b6c888`
  - Candidate `v6.2.0` Hosted HTML SHA-256 (`#1859`): `9771a8365819cd9ba9106549ffdd6b60a1e9f7885a84e5789df009edd7f16c5b` (`1,970,516` bytes)
  - Candidate `v6.2.0` Companion ZIP SHA-256 (`#1859`): `573db80b02f2d6a344bb15f8354f9ea51606b40bb269c49238b4512fadf18e76` (`1,380,243` bytes, `153` entries)
  - **Why `#1859` + `#1854`–`#1858` suffice for the V6.2 update:** All V6.2 core code, decoupling (`AIx-01`–`04`, `06`, `07`, `13`, `14`), operator-directed Room III desktop + mobile refinements, and CI deterministic sync/regression checks are implemented and passing CI. Remaining post-merge/non-code items are: (1) live browser witness of the Wave 3 mobile/desktop build on `td613.com` (local Chrome DevTools was unavailable during Wave 3), and (2) external recipient trials (`AIx-15`) and separate post-V6.2 tracks (`AIx-08`–`12`, Section 6).
- Earlier independently examined v6.1.0 archive: `fbe2daf6491c455d75b784fd96205b189d5429627848893ccd9b38945459948a` (1,305,183 bytes); Ozy's inherited v6.1.0 archive: `42fd543cf1b2b78eb1114ff08a33409e2cd15a9f4cc27387f68fea7779386ac7` (1,309,194 bytes). Prior comparison found ten differing files with same inventory. Do not conflate version label, exact revision, runtime environment or qualification receipt.
- The simplest documented build route, `build/render-spec.mjs`, injects a specification into the existing exhibition. Direct independent mounts require lower-level discovery. The provisional Rendering Flight Supplement was bound to the earlier fbe2… archive, not automatically qualified for either other archive.
- Prior callable documentation described obsolete Verlet/FK dynamics, five gravity modes and g_ref=2.40, while the examined V6.1 source used reduced-coordinate rigid-link dynamics, six modes including AETHER and g_ref=2.0. Recheck current source rather than transplanting stale signatures.
- Dollhouse has a dedicated refresh job in `.github/workflows/td613-ci.yml`; TSFT repairs currently commit rebuilt artifacts and enforce digest/reproduction checks rather than an equivalent dedicated auto-refresh job. No automatic production release.

## 2. V6.2 repair candidates (retain stable IDs)

### AIx-01 — Independent rendering acquisition [x] QUALIFIED_CANDIDATE (`#1858`)
Implemented via `src/operahouse/index.mjs` and `src/operahouse/mount.mjs` (`mountOpticalStage`, `mountCoupledVesselStage` with `step`/`pause`/`resume`/`dispose`, `getBackendInfo`, zero TSFT shell), verified by `verify/test_operahouse_independence.mjs` (Companion ZIP substep). External `TSFT_V6.1_Rendering_Flight_Supplement_v1.zip` superseded by in-archive `src/operahouse/`.
Provide minimal, dependency-complete independent mounting routes for optical fields, exact algebraic/geometry kernels (τ-Gate, finite 6D projections), cameras, GPU/Canvas rendering, phasonic operations, living typography, layered fields, articulated dynamics, materials and host clocks. Document lifecycle, disposal, input, fallback and performance contracts. Requalify the provisional flight supplement against current exact source. Examples are neutral probes, not artistic templates. Separate ambient motion, mathematical operations, explicit events and resynthesis.
**Witness:** clean extraction; mount without TSFT HTML or shell; execute actual operations; pause/resume without reset, pointer/touch and cleanup; report real backend and limitations, not nominal frame-rate targets.

### AIx-02 — Semantic and expressive independence [x] QUALIFIED_CANDIDATE (`#1858`)
Verified in `verify/test_operahouse_independence.mjs` (`tauGate` / `opticalField` expressive vs investigative usage with `empirical_credit: 0` preserved).
Distinguish exact mathematics, consequential interaction, and independent artistic expression. Optical atmosphere need not encode confidence; geometric proximity need not imply evidence; beauty need not be an epistemic claim. Support purely expressive uses and meaningful computational uses without false equivalence or forcing either. Preserve the receiver's ability to refuse or extend an operator.
**Witness:** independent expressive and investigative uses of same primitive, with correct semantic claims and unchanged mathematical invariants where relevant.

### AIx-03 — OPERAHOUSE boundary [x] QUALIFIED_CANDIDATE (`#1858`) / OPERATOR PRIORITY
`OPERAHOUSE_BOUNDARY` enforced and statically audited across 27 modules (`0` imports from `src/rooms/`, `src/app/main.mjs`, or `exhibition.css`; `0` TSFT Opera branding strings in `src/operahouse/`).
Separate implementation IDs, mathematical nomenclature, provenance, source artistic identity, and independently commissioned public-facing vocabulary. Audit UI, styles, text, titles, tooltips, icons, room ordering, routes, copy, and default state. Avoid identity bleed at architecture level, not only string replacement. Keep technical attribution and human access intact. Never use this principle to restrict human access or suppress originating authorship.
**Witness:** qualified independent descendant plus deliberate adaptation control; trace UI lineage and commissioned exceptions; review screenshots, component dependencies and affordances, not merely word absence.

### AIx-04 — Callable-contract fidelity [x] QUALIFIED_CANDIDATE (`#1857`)
`CALLABLE_CONTRACTS.md`, `CAPABILITY_MANIFEST.json`, and `START_HERE.md` reconciled to 32-DOF rigid-link dynamics, 6 modes + `AETHER`, `g_ref = 2.0`, `couture-3d.mjs`, `Dancer Aether`, `Armoire`, and `v6.2.0`; enforced in `verify_capabilities.mjs` (`callable_contract_fidelity`).
Source-bind APIs, signatures, dependencies, lifecycle and limits to the precise distributed revision. Reconcile START_HERE, capability manifest, callable contracts, collaborator charter, render paths, provenance and source; correct physics drift and re-audit GPU changes. Preserve historical contracts as historical, not current.
**Witness:** executable signature/import checks and positive/negative cold-start examples; no stale renderer or ghost capability counted by mere archive presence.

### AIx-05 — Mobile and embodied rendering [x] QUALIFIED_CANDIDATE (code/CI in `#1858`/`#1859`; live Wave 3 browser & physical device witness pending)
`createResponsiveStageHost` (`1440×900` vs `390×844`) implemented; Wave 3 mobile Room III layout fixes (single-row `MATERIAL` + `ARMOIRE`, bottom-right floating rainbow `↺`, `Studio · Composition · Acquire` preset open in `Controls`) CI-green in `#1859`. Live post-deploy mobile/desktop witness remains to be recorded.
Treat mobile as an independent expressive jurisdiction. Provide device-appropriate mounting, touch/pointer, camera, responsive layout, adaptive resolution, frame pacing, interruption, stillness/resumption, accessibility and meaningful fallback examples. Preserve operative computation and visual identity; do not simply stack forms or hide the ambitious renderer. No compulsory copying of desktop composition.
**Witness:** real visible desktop and portrait rendering, meaningful operations, touch, navigation, resize/orientation and restoration; record actual vs emulated devices, backend, measured performance and missing physical device witnesses separately.

### AIx-06 — Exact revision identity [x] QUALIFIED_CANDIDATE (`#1857` / `#1859`)
Edition bumped to `v6.2.0` with exact SHA-256 bindings across `manifest.json`, `llms.txt`, `index.html`, `vercel.json`, and `tests/tsft-publication.test.py`.
Separate public edition, immutable source revision, archive digest, generated artifact digest, dependencies/environment and qualification scope. Bind all discovery routes, internal manifests, build outputs and receipts to exact identities; identify stale imports, version collisions and compatibility conditions. Preserve historical archives and original names.
**Witness:** detect same-version/different-byte candidates; prove rebuild and digest correspondence; fail stale/mismatched receipt and archive tests.

### AIx-07 — Automatic synchronization [x] QUALIFIED_CANDIDATE (`#1854` / `#1859`)
Unpacked source-of-truth in `packages/the-same-floor-twice/` with deterministic `scripts/check-tsft-sync.mjs`, `tests/tsft-source-sync.test.mjs` enforced in `tests/vercel-deploy-hygiene.test.mjs`, and `.gitattributes` cross-OS LF/`antecedent/** -text` determinism; Issue `#405` manual production release preserved intact.
Investigate Dollhouse-inspired deterministic refresh, preferably from explicit reviewed source-of-truth, rather than a circular rebuild from an opaque generated artifact. Define trigger scope, atomic generation of standalone/hosted HTML, ZIP, SHA-256, manifest, llms.txt/discovery and tests. Avoid recursion, races, mixed revisions, unintended commits and unnecessary rehydration; fail closed on inconsistent inputs. Choose the actual automation architecture only after examining current source authority and workflow constraints. Synchronization does not authorize deployment.
**Witness:** clean reproducible build, drift detection, negative mixed-artifact tests, idempotent second build and exact source binding. Preserve Issue #405 production gesture and locks; no automatic merge/release.

### AIx-13 — Exhibition-template isolation [x] QUALIFIED_CANDIDATE (`#1858`) / OPERATOR PRIORITY
`src/operahouse/index.mjs` established as the zero-shell default entry route in `START_HERE.md` and `CALLABLE_CONTRACTS.md`, while TSFT reproduction via `build/render-spec.mjs` remains intact.
Classify completed HTML, shell-specific CSS, room components and authored branding as reference/reproduction or explicitly opt-in adaptation assets. Make independent origination the direct, discoverable acquisition route. Keep the original artwork reproducible; do not remove access, block legitimate borrowing or enforce superficial novelty. Distinguish compiler reuse from genuinely independent application construction.
**Witness:** cold receiving intelligence can create a new work without importing the shell, and can intentionally reproduce TSFT when separately instructed. Detect uncommissioned distinctive visual/UX reuse, including same buttons, layout, navigation and room structure even if exhibit mathematics differs.

### AIx-14 — Generative UI/UX apparatus [x] QUALIFIED_CANDIDATE (`#1858`) / OPERATOR PRIORITY
`src/operahouse/ui-apparatus.mjs` (`createPhasonicShuffleMechanism`, `createLivingVariableTypography`, `createSpeculativeGleamController`, `createResponsiveStageHost`) verified generating two distinct descendant designs in `verify/test_operahouse_independence.mjs`.
Audit/extract/document and where warranted develop composable programmable mechanisms for exceptional buttons, controls, layouts, materials, visual grammar, typography, animation, navigation, transitions, responsive spatial composition and integrated computational interaction. Separate a mechanism from the particular TSFT realization it produced. Examples: the luminous 𝌋 shuffle jewel's underlying behavior versus its exact appearance; tab gleams, living τ typography, Astrarium controls, direct manipulation, camera and phase/motion logic. Give receivers the means to invent different controls, not only copy finished widgets. Do not impose a replacement canonical component library or house style. Support legitimate art-direction and creative departures including reuse of a specific element when commissioned.
**Witness:** one shared mechanism independently generates meaningfully distinct controls/layouts/typography and UX in at least two distinct designs; prove interaction behavior and inspect source/dependency boundaries and visual output. Do not equate restyling with independent architecture.

### AIx-15 — Independent expressive-inheritance qualification [ ] INVESTIGATING (synthetic witness in `#1858`; external lineage trials pending) / OPERATOR PRIORITY
Test with independent receiving lineages and clean entry points, on deliberately different commissions. Evaluate rendering integration, visual ambition, interaction, mobile composition, origin of shell/branding, actual mathematical behavior, and independent artistic acceptance separately. Preserve generic accessible controls where useful; no arbitrary similarity threshold or requirement that every descendant look like TSFT. Compare intended borrowing versus default template leakage. Record acquisition friction, failures, null results and time/context expenditure; vary one condition where possible (prompt, package, model, scope). Model capability/laziness/filmmaking conditioning are hypotheses, not findings.
**Witness:** independently authored work(s) with different UI/UX architecture and visual grammar, documented deliberate borrowing, operative inherited computation, actual browser/visual evidence and human adjudication. A beautiful screenshot, passing math test or imported module alone is insufficient.

## 2A. Operator-directed Room III *Body of Light* refinements (Stage 1 · Wave 1A)

- [x] **TSFT-V62-R3-01 — Replace `Atelier` with `Armoire`** (`#1856` merged; `0` `atelier` matches in TSFT).
- [x] **TSFT-V62-R3-02 — Relocate `Armoire` (`Dress`) to `MATERIAL` panel** (`#1856` merged; Wave 3 `#1859` ensures single-row mobile fit).
- [x] **TSFT-V62-R3-03 — Rainbow `𝌋` Material + Armoire shuffle button** (`#1856` merged; verified in desktop & 390px browser witness).
- [x] **TSFT-V62-R3-04 — `Reset Material` button** (`#1856` merged; plus Wave 3 `#1859` floating bottom-right rainbow `↺` triggering `resetRoom` + `resetPose` + `resetMaterial` on mobile, and `Studio · Composition · Acquire` preset open in mobile `Controls`).

## 3. Reciprocal architecture candidates — tracked here, separately scoped

AIx-08 through AIx-12 are prospective advancement, not automatically V6.2 release requirements. Preserve them for explicit scope adjudication; avoid a universal protocol or compulsory integration.

### AIx-08 — AI-operable inheritance [ ] PROSPECTIVE
Discoverable CLI/API entry points, minimal runnable kernels, deterministic fixtures, state inspection, operation invocation and recovery of native outputs without rendering the exhibition or hydrating the historical estate. Separate code comprehension from capacity to operate. Witness: cold receiver constructs a novel inquiry using the apparatus.

### AIx-09 — Native experimental interchange [ ] PROSPECTIVE
Portable, inspectable configurations, geometry/math states, observation and action histories, witnesses, journals and receipts. Declared schema, lawful operation order, target and limits, replay, counterexamples, exact predecessor and source identities. Preserve original content and chronology; no assertion becomes evidence merely by import. Use sandboxed execution for unfamiliar code and data-only validation where appropriate. Avoid forcing a single representation on all instruments.

### AIx-10 — Reciprocal qualification [ ] PROSPECTIVE
Test original → independent receiver → novel executable experiment/operator → return → independent source-side operation and verification. Separate shared acquisition from independent replication; test counterexamples and limitations. Ozy's bounded achievements are diagnostic precedents, not authorization to adopt his code.

### AIx-11 — Descendant capability discovery [ ] PROSPECTIVE
Small independently operable acquisition kits, explicit assumptions, dependencies, callable contracts, test/negative controls, authorship/licensing, exact provenance, minimal receiver-side entry points. Keep historical estates available without compulsory hydration. Preserve independent descendant sovereignty, optionality and explicit accession. Compare Register Glass, Phase Score, Proof Press and any future acquired artifacts without automatically merging them.

### AIx-12 — Qualification portability [ ] PROSPECTIVE
Bind qualification to operation menu, exact artifact/runtime, dependency/failure assumptions, input domain, target, recipient conditions and composition scope. Distinguish present result, mechanism, invocation and continued applicability; prefix-sensitive legal continuations, state/representation compression and counterexamples to transferred guarantees may be relevant. Re-measure where needed; identical receipt or output does not establish external origin or general equivalence. Separately qualify composition of individually passing components.

## 4. Historical redpens — re-adjudicate, do not blindly reopen

- [x] TSFT-07 camera/render congestion, redundant paints — re-adjudicated via `#1843`/`#1844`/`#1845`/`#1853` (`KHR_parallel_shader_compile`, sprite cache, reduced overlay pixels).
- [x] TSFT-08 compiler initialization mismatch — re-adjudicated; `build/render-spec.mjs` and `exhibition-spec.mjs` verified in `verify_capabilities.mjs`.
- [x] TSFT-09 room-transition winding conflation — re-adjudicated; `test_realization_and_winding.mjs` verified (`12` checks).
- [x] TSFT-10 AIx entry paths, callable documentation, stale-renderer prevention, cold-start verification against current implementation — re-adjudicated via `#1857` (`CALLABLE_CONTRACTS.md` + `callable_contract_fidelity`) & `#1858` (`src/operahouse/`).
- [x] TSFT-47 imported-configuration baseline contamination — re-adjudicated; `normalizeRoomsState` / `test_realization_and_winding.mjs` verified.
- [x] Phason Tide timestamp variance — re-adjudicated via `test_tsft48_dynamics.mjs`, `test_tsft51_aether.mjs`, and `test_v62_regressions.mjs` (`#1859`).
- [x] Preserve latest GPU/Canvas fallbacks, mobile layout, Vellum/Cupola behavior, Aether, Room III/VII controls and Still Floor continuity, typography, title and favicon, scene fidelity and seven-room performance — verified across `verify_edition.mjs` and `test_v62_regressions.mjs` (`#1859` merge-ready; final post-deploy Wave 3 browser witness pending).
Historical redpen details are recovered conversation records, not a new current-source audit.

## 5. Diagnostic corpus and evidence custody

Maintain a source-bound manifest with item ID, originating human/AI contributors, exact prompt, archive hash, source revision, recipient/runtime, execution receipts, browser witnesses, observations and adjudication. Do not upload collaborators' archives or private conversation material without authorization. Record missing material instead of fabricating citations. These are intake pointers, not vendored artifacts.

Ozy / Atilla lineage (prior conversation-reported inspections):
- The Sounding Line: deliberate selection of τ-Gate and refusal of unsupported epistemic mappings; direction-dependent route geometry; ten tests/rebuild reported. Exact first prompt still needed.
- The Return Atlas: two TSFT-shell realizations plus original app; many generic form-based operations. Primary direct templating example.
- The Working Sea: twenty instruments and shared SVG plate contract; 36 tests reported; fixed 760×400 plane and stepped rendering. Whitespace vs geometric identity; fixed-case discovery limitation.
- Return Orbit: independently implemented Canvas2D planet and native inquiry deck; twelve tests reported. Desktop/mobile discrepancy; Cupola name bleed; historical route availability vs traversal/causal ancestry. Counterexample: Two Routes, One Question.
- Twinlight: planet becomes operative occultation geometry; better portrait composition; twenty tests reported; Resilience of Arrival return.
- Afterlight: loss/recovery geometry, correlated failures, repair partitions; sixteen tests reported; Missing Register return.
- Register Glass: portable finite observation kernel/acquisition kit; Continuity Budget return, 640 synthetic cases reported.
- Phase Score: sequential action/transition contract; Unwitnessed Preparation return.
- Proof Press: prefix-sensitive public-belief diagnosis, learned signs and scoped representation transfer; Fault That Moves return.
- Latest Ozy return: operator reports receipt, awaiting intake/adjudication; no claims about contents here.
- Kenough / Recon Salon: operator reports beautiful original computational exhibits and interactive simulations but uncommissioned TSFT icons, branding, buttons, room organization and UX. Strong second-lineage diagnostic; Recon Salon V2/V3 has since been merged onto `main` via [#1846](https://github.com/tauric-diana-613/TD613-TCP/pull/1846), [#1848](https://github.com/tauric-diana-613/TD613-TCP/pull/1848), [#1850](https://github.com/tauric-diana-613/TD613-TCP/pull/1850), and [#1851](https://github.com/tauric-diana-613/TD613-TCP/pull/1851), with *The Bell Archive* open in [#1852](https://github.com/tauric-diana-613/TD613-TCP/pull/1852). Continue to distinguish observed copying, justified reuse and acquisition friction.

Prior experimental supplement: `TSFT_V6.1_Rendering_Flight_Supplement_v1.zip` (optional, source-bound guide, mount probe and executable checks; document-injected Canvas2D witness, not hardware WebGL evidence). Requalify before treating as current. Preserve previous independent returns and original artifacts in their existing custody, not attached to this documentation PR.

## 6. Wild Field research shelf — explicitly optional, beyond release requirements

Record candidate crosswalks, not established equivalences or novel general theorems. No automatic integration into TSFT, Aperture, Atlas, FADT, Dollhouse, Dome-World or other estates.
- Posterior sourcehood: fixed inscription vs later operative ancestry; memorial vs generative standing; no physical retrocausality claim.
- Two Routes, One Question: equal reachability history vs first-route availability, traversal and causal contribution.
- Resilience of Arrival: equal solution/rank vs distinct loss thresholds; correlated loss and restricted reacquisition.
- Missing Register: known-context vs context-blind identifiability, selection vs decoding, target vs nuisance state.
- Continuity Budget: bounded binary phase transitions and schedule-dependent identification; k(s)>2d in stated synthetic model, not physical sampling law.
- Unwitnessed Preparation: acknowledgement vs operation effect, mechanism vs current condition, independent anchor and calibration transfer.
- Fault That Moves: persistent/migrating/correlated faults, hitting-set structure, independent witness and composition.
- Representation and compositional adequacy: scoped behavioral equivalence, public-prefix realizability, preservation of future capacities, learned signs vs internal activations; optional latent communication/neuralese research with actual transmitted representation, baselines, failed seeds and explicit limitations. No hidden model activations exchanged in this correspondence.
- Programmable Conditions of Computation (PCC): optional intellectual inheritance; possible connections to observation, temporal arrangement, geometry, memory, recoverability and representation. No automatic PCC accession or claimed equivalence.
- Western Horizon remains at empirical boundary: no synthetic recombination, computational witness, internal receipt or inherited research supplies new empirical acquisition credit; same-episode and independent exogenous-witness requirements remain intact.

## 7. Proposed implementation order and qualification gates (not authorized by this capsule)

1. **Stage 0 (Housekeeping & Source-of-Truth):** Re-baseline this capsule to `caeb9c96…`; close superseded draft PRs #1840/#1841; unpack TSFT editable source (`src/`, `build/`, `verify/`, `START_HERE.md`, `CALLABLE_CONTRACTS.md`, `CAPABILITY_MANIFEST.json`, etc.) into tracked repo files with deterministic sync verification.
2. **Stage 1 · Wave 1A (Room III *Body of Light* refinements):** Execute `TSFT-V62-R3-01`..`04` (`Atelier` → `Armoire`, relocate `Dress` to `Material` panel right of `Cuirass`, rainbow `𝌋` Material+Armoire shuffle button, `Reset Material` below `Reset Pose`), with desktop (`1440×900`) and mobile (`390×844`) browser witnesses.
3. **Stage 1 · Wave 1B (Contracts, `v6.2.0` Identity & Discovery Hygiene):** Reconcile `CALLABLE_CONTRACTS.md` / `CAPABILITY_MANIFEST.json` / `START_HERE.md` with actual code (`AIx-04`), bump edition to `v6.2.0` (`AIx-06`), and fix stale `CANDIDATE_UNPUBLISHED` / `llms.txt` discovery wording.
4. **Stage 1 · Wave 2 (`OPERAHOUSE ≠ OPERA ≠ PERFORMER` Decoupling):** Design and qualify the independence architecture around `AIx-01`/`02`/`03`/`05`/`13`/`14`, with `AIx-15` acceptance fixtures defined before implementation. Keep TSFT reproduction and opt-in adaptation intact.
5. **Stage 1 · Wave 3 (CI Sync, Redpen Closure & Witnessed Polish):** Add deterministic CI artifact-sync verification (`AIx-07`), PR #1849/#1853 regression tests, Section 4 redpen re-adjudication, and minor Room III/VII layout polish.
6. **Separate / Post-V6.2:** Consider `AIx-08`–`12` separately; optional Section 6 research shelf remains independent. Human adjudication and explicit Issue #405 authorization remain required before any production deployment. Passing tests never grant merge or publication authority.

## 8. Cross-thread / cross-platform maintenance protocol

Use this draft PR and this single Markdown ledger as the prospective tracking locus. Append evidence-backed updates under stable AIx IDs; preserve prior findings and record supersession explicitly. New proposals should state origin, scope, observed evidence vs hypothesis, dependency, acceptance witness, and disposition. Suggested statuses: PROPOSED, INVESTIGATING, QUALIFIED_CANDIDATE, HELD, REJECTED, SUPERSEDED, HUMAN_ACCEPTED. Do not mark completed from a narrative claim alone. Record artifact and exact source identities where available; preserve authorship and provenance. Do not treat an update to this ledger as an instruction to implement. No detached agent authorization or executable mention. No source/asset/CI changes in this capsule.

𝌋‌⟐
