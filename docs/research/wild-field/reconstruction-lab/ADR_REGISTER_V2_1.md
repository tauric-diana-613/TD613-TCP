# TD613 · Wild Field — Reconstruction Laboratory V2.1 Architectural Decision Register

- **Commission:** `TD613.WILD.FIELD.RECONSTRUCTION.LABORATORY/V2.1.POST-AUDIT.RESTITUTION`
- **Ancestry Preserved:** Base `80adcb47501396d13c90316198c1e9d36cf73192` → Historical V2 Witness `97d6caefa65f0b35323cb43e1013c20ed20559de` (tree `b5c22f836684a576f4682ae4ab74dae78ab0e785`, preserved untouched) → V2.1 Successor Commits on PR `#1842`
- **Prior Register:** `docs/research/wild-field/reconstruction-lab/ADR_REGISTER.md` (ADR-001 through ADR-007 preserved verbatim without rewrite)

---

## ADR-008 · Dual-Digest Separation Preserving Temporal Evidence (`DEF-01`)

- **Context:** In V2 (`97d6caef`), `report_sha256` hashed wall-clock `elapsed_ms` and `dromological_curve.points[*].elapsed_ms`, making identical seeded runs produce different receipt digests. Erasing timing measurements would violate dromological fidelity-resource accounting.
- **Decision:** Implement `buildDualDigestEnvelope()` / `verifyDualDigestEnvelope()` in `app/engine/reconstruction-lab/types-and-custody.js` emitting two explicit digest surfaces on both V2 and V2.1 qualification suites:
  1. `canonical_scientific_sha256` — hashes exact specification version, implementation version, and deterministic scientific content with zero wall-clock fields.
  2. `execution_receipt_sha256` — binds `canonical_scientific_sha256` together with preserved `elapsed_ms`, per-point `dromological_curve_timings_ms`, subprocess isolation count, and `executed_at_utc`.
- **Consequence:** Independent environments reproduce `canonical_scientific_sha256` bit-for-bit while retaining wall-clock Time as inspectable scientific evidence.

---

## ADR-009 · Three-Level Trust Boundary & Fail-Closed Salon Custody (`DEF-04`, `DEF-05`, `DEF-06`, `DEF-07B`, `DEF-10`)

- **Context:** V2 audit demonstrated that forged `ARCHIVED` packets imported cleanly (`DEF-04`), `parametersOpeningSecret` was discarded (`DEF-05`), demos wore `FRESH_COLLABORATOR` (`DEF-06`), UI lacked external packet verification (`DEF-07B`), and single-process `WeakMap` separation was insufficient against unrestricted in-process operators (`DEF-10`).
- **Decision:**
  1. Codify `TRUST_BOUNDARY_ASSESSMENT` explicitly distinguishing `L1_IN_PROCESS_WEAKMAP` (application abstraction only), `L2_OS_SUBPROCESS_ISOLATION` (`scripts/run-reconstruction-lab-isolated-operator.mjs` with scrubbed `env` and stdin-only portable observation JSON), and `L3_CROSS_PARTY_OFFLINE_CUSTODY` (required for genuine blind scientific qualification).
  2. Implement `validateSalonPacketStructure()` and `verifySalonPacketIntegrity()` verifying monotonic 7-state history, `admitted_observation_digest`, salted openings for BOTH ground truth and parameters (`custodianLocalVaultEnvelope`), submission `receipt_sha256`, scoring coverage, non-ranking guard, post-reveal lock, and optional WebCrypto ECDSA P-256 participant signatures.
  3. Add two-phase multi-operator submissions (`commitSalonSubmissionDigest` → `discloseSalonSubmission`) and permanently quarantine demonstrations inside `EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH` (`blind_evidence_exhausted: true`).
  4. State explicitly on every packet and verifier report that internal SHA-256 digests establish byte consistency only, NOT external chronology or participant identity.
- **Consequence:** Forged, incomplete, duplicated, reordered, tampered, and secret-leaking packets fail closed in library, CLI, and Operator UI.

---

## ADR-010 · Separation of Closed-Candidate Baseline from Open-Candidate Property Reconstruction $\Psi(X)$ (`DEF-07A`, `DEF-09`)

- **Context:** V2's textual solver (`hybrid-philological-anchor`) operated strictly over an enumerated 4–6 item `candidatePool` and leaked `T2`/`T3` wrapper stopwords in `extractAnchorTokens()`.
- **Decision:**
  1. Stamp explicit 9-class `OPERATION_CLASSES` on every `ReconstructionReceipt`.
  2. Remove all 9 transform-specific boilerplate stopwords from `extractAnchorTokens()` (`DEF-07A`) and retain `hybrid-philological-anchor` explicitly as `BOUNDED_CLOSED_CANDIDATE_BASELINE` (`CLOSED_CANDIDATE_IDENTIFICATION`), evaluated alongside comparable `baseline-lexical-tfidf` and `baseline-statistical-naive-bayes` baselines.
  3. Build a separate lane (`app/engine/reconstruction-lab/open-candidate-reconstructor.js`) that throws fail-closed if a `candidatePool` is passed, reconstructing typed $\Psi(X) = (\psi_1(X), \dots, \psi_8(X))$ across all 8 property families while assigning ZERO inferential reconstruction credit to `DIRECTLY_OBSERVED` echoes and independently scoring supported inferential recovery, set-valued coverage, contradictory inferences, unsupported specificity, appropriate uncertainty, and false reconstruction.
- **Consequence:** Closed-candidate matching is never conflated with open-candidate reconstruction, and the apparatus can recover genuinely concealed properties (via conservation, protocol, and dependency entailment under authorized side constraints $B$) while refusing claims on observationally underdetermined targets.

---

## ADR-011 · Raw-Text Relational Extraction Separate from Symbolic Philology DAG & Read-Only Loom Channel Inheritance (`DEF-13`)

- **Context:** V2's `reconstructPhilologicalDag()` consumed hand-annotated `propositions[]` and `rare_innovations[]`, and Holonomy Loom's finite-channel MI engine was not yet audited for read-only integration.
- **Decision:**
  1. Create `app/engine/reconstruction-lab/philology-raw-relational.js` separating raw-text proposition/directed-relation/polarity/anomaly extraction (`extractRawPhilologicalRepresentation`) from symbolic DAG inference (`reconstructPhilologicalDag`), and qualify both side-by-side while preserving raw extraction loss honestly.
  2. Add controlled challenges contrasting wording-changed/relation-preserved pairs against surface-similar/relation-flipped pairs (causal direction & negation flips).
  3. Import canonical `app/dome-world/holonomy-loom/observer-channel.js::analyzeFiniteChannel` read-only (`runLoomRelationalChannelAudit`) with zero modification to canonical Loom to verify exact finite-channel entropy, bag-of-words lexical blindness (1.0/2.0 bits), protected utility-vs-uncertainty trade-offs (0.5 residual bits at 100% authorized accuracy), and fail-closed `HELD_MISSING_CHANNELS` refusal.

---

## ADR-012 · Full 5-Stage Hush Pipeline Audit, Repaired Source-Residue Sensor & Mandatory Transformation-Effect Gating (`DEF-02`, `DEF-03`, `DEF-12`)

- **Context:** V2 read an undefined property `buildSourceResidue().sourceResidueRisk` (`DEF-03`), passed a zero-displacement no-op in Gate F (`DEF-02`), called `recomposeSyntaxCandidate` in degraded fallback mode, and used a 10-line synthetic proxy for `T3` (`DEF-12`).
- **Decision:**
  1. Repair the sensor via `measureSourceResidueSensor()` combining `buildSourceResidue()` + `scoreSourceResidue()` and empirically audit its independence from lexical stem Jaccard via `auditSourceResidueIndependence()` ($r = 0.7046, R^2 = 0.4965 \implies$ partially independent order/run coordinate).
  2. Wire the real 5-stage inherited Hush pipeline (`buildMeaningPlan` → `buildPayloadMap` → `buildPayloadBindingMap` → `buildRealizationPlan` → `recomposeSyntaxCandidate`) read-only (`runFullHushSyntaxPipeline`) without modifying any canonical Hush file or advancing Hush's claim ceiling.
  3. Enforce `TRANSFORMATION_PROVENANCE_CLASSES` on every operator, require mandatory `auditTransformationEffect()` (refusing generalization credit to `CONTROL_IDENTITY` and effective no-ops), and evaluate utility independently of solver lexical overlap via `evaluateIndependentTransformationUtility()` across operational IDs, propositional concepts, polarity, and human readability.

---

## ADR-013 · Hardened Frontier-Model Adapter with Automated Pre-Egress Firewall & Raw-vs-Adjudicated Separation (`DEF-08`)

- **Context:** V2's frontier adapter trusted a caller Boolean for privacy, lacked schema validation and posteriors, omitted token/cost/prompt-hash telemetry, and risked allowing deterministic vetoes to conceal model errors.
- **Decision:**
  1. Enforce automated recursive pre-egress inspection (`scanAdmittedPacketForEgressSafety`) blocking custody keys, canaries, private keys, API tokens, emails, and SSN-shaped PII even when caller flags `containsPrivateCustodyMaterial = false`.
  2. Enforce `validateFrontierProviderResponse()` rejecting malformed objects and non-simplex posteriors fail-closed.
  3. Preserve `raw_model_output` verbatim alongside `adjudicated_output` whenever deterministic adjudication vetoes an overconfident claim, and qualify the full three-arm protocol locally via `runMockThreeArmFrontierComparison()` while keeping live hosted calls strictly `HELD_PENDING_HUMAN_AUTHORIZATION`.

---

## ADR-014 · Exact Finite-Sample Statistics, Hierarchical Ancestry & Preserved Aperture Hold (`DEF-11`, `DEF-14`)

- **Context:** Percentile bootstrap collapsed to `[1, 1]` at 100% accuracy (`DEF-11`), paired McNemar tests were absent, super-clustering across contributors/templates was unmodeled, and `APERTURE_V32_REPLAY_STABILITY` remained `HELD_NOT_YET_WITNESSED`.
- **Decision:**
  1. Implement pure-JS exact `clopperPearsonInterval()`, exact two-sided `exactMcNemarTest()`, degenerate-bootstrap warnings paired with exact cluster bounds, and `buildHierarchicalAncestryAudit()` explicitly marking Kish `DEFF` as a planning heuristic only.
  2. Add `app/engine/reconstruction-lab/inquiry-reserve.js` to investigate Latifa's 6 optional inquiries — including laboratory-specific epoch/threshold classification stability — while strictly preserving `APERTURE_V32_REPLAY_STABILITY === 'HELD_NOT_YET_WITNESSED'` unmodified in canonical Aperture and visibly displayed in all receipts and UI banners.
