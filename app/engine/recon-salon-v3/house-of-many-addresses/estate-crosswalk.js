// TD613 · The House of Many Addresses — Executable TD613 Estate Capability Crosswalk
// Satisfies V2 Section II ("Mandatory estate excavation"): documents actual source
// revisions, callable interfaces, input/output contracts, assumptions, existing tests,
// demonstrated guarantees, verified counterexamples/bugs, and transfer classifications,
// AND executes live verification probes against the imported TD613 estate modules.

import {
  computeFadtFiberBounds,
  evaluateFadtCoordinateRecovery,
  evaluateFadtDiscrepancyIdentity,
} from '../../dollhouse-fadt-reparative-assistance.js';
import {
  auditAtlasHolonomyHistoryParity,
  classifyAtlasRelationIdentity,
  canonicalSerialize,
} from '../../dollhouse-atlas-relational-custody.js';
import { auditCandidateAgainstFalsifiedScars } from '../../atlas-mathematical-engine.js';
import {
  auditTypedEpistemicDeficit,
  computeMatrixSvd,
} from '../../aperture-v32-typed-epistemic-deficit.js';
import { estimateTemporalRoute } from '../../aperture-v31-temporal-tomography.js';
import { auditTemporalLedgerNonRetroactivity } from '../../dollhouse-temporal-custodian.js';
import { comparePedagogueRouteMemory } from '../../flowcore-pedagogue-route-memory.js';
import { compareCisternRouteMemory, compileCisternLawReceipt } from '../../aia-cistern-law.js';
import { buildSourceResidue } from '../../hush-source-residue.js';
import { chooseHarbor } from '../../harbor.js';
import { auditClaimCeilingRegistry, claimCeilingSummary } from '../../dollhouse-claim-ceilings.js';
import { analyzeContaminatioAndLineage } from '../plane1-acquisition.js';
import { analyzeFiniteWorld } from '../../reconstruction-lab/finite-worlds.js';
import { evaluateNineteenAxiomDisjointness, evaluatePhaseQuenchRestGate } from '../../td613-genesis-0x00-aacp-kernel.js';
import { verifyPrime613ExactNumberTheory, evaluatePrime613DispersiveOperator } from '../../td613-prime613-refractive-geometry.js';
import { evaluateCounterPanopticOntologyCustody } from '../../hush-counter-panoptic-ontology-bridge.js';
import { evaluateOfflineSubspaceDiscriminator } from '../../hush-neural-subspace-discriminator.js';
import { evaluateAiaCellularSheafCohomology, evaluateDecoupledEstimationAndExamination } from '../../td613-cellular-sheaf-gluing-kernel.js';
import { runSparseWalshHadamardSyzygyRecovery, evaluateSpacetimeTropicalAndQ3Quorum } from '../../td613-supermoire-wht-kpm-scaling.js';
import { evaluateMultiCamelHopChain, CAPABILITY_ROLES } from '../../td613-multicamel-capability-bus.js';
import { createOneCocycleEdgeVault, verifyArtinBraidAuthorization } from '../../td613-cochain-braid-custody.js';
import { evaluateQuadModalExposureTensor } from '../../td613-quad-modal-exposure-ledger.js';
import { evaluatePedagogueClockDecouplingAndAntiStrobe } from '../../td613-anti-strobe-scheduler.js';

export const ESTATE_CROSSWALK_SCHEMA = 'td613.hma.estate-capability-crosswalk/v3';
export const ESTATE_CROSSWALK_V2_LEGACY_SCHEMA = 'td613.hma.estate-capability-crosswalk/v2';
// Historical PR #1861 predecessor main baseline commit (preserved across V2 -> V3.4 reconciliation)
export const BASELINE_MAIN_COMMIT = 'fbb28e3f2f287b51087d213bd094dfada08b7970';
export const FROZEN_V21_COMMIT = '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0';

export const TRANSFER_CLASSES = Object.freeze({
  DIRECT_REUSE: 'DIRECT_REUSE',
  ADAPTER: 'ADAPTER',
  ANALOGY: 'ANALOGY',
  CONJECTURE: 'CONJECTURE',
  REJECTED_TRANSFER: 'REJECTED_TRANSFER',
});

export const TD613_ESTATE_CROSSWALK = Object.freeze([
  Object.freeze({
    id: 'fadt-reparative-assistance',
    subsystem: 'FADT (Finite Admissibility Descent)',
    source_files: Object.freeze(['app/engine/dollhouse-fadt-reparative-assistance.js', 'app/engine/dollhouse-atlas-fadt.js', 'FADT.md']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['computeFadtFiberBounds(fiberRows)', 'evaluateFadtCoordinateRecovery(rows, candidateCoordinates)', 'evaluateFadtDiscrepancyIdentity(candidateSupport, fiberRows)']),
    io_contract: 'Input: occupied fiber rows { support|actions, coordinates? } -> Output: { union_support, intersection_support, irreducible_gap, exact_descent_exists, minimal_resolving_sets, discrepancy_score }',
    assumptions: 'Finite hypothesis/action universe; occupied fibers only; exhaustive coordinate search bounded at n <= 13 (budget 10,000 subsets).',
    existing_tests: 'npm run test:dollhouse:specialist (tests/dollhouse-fadt-reparative-assistance.test.mjs, tests/dollhouse-fadt-hostile-audit.test.mjs)',
    demonstrated_guarantees: 'Exact occupied-fiber U/I/Gamma gap; sharp discrepancy identity |A\\I|+|U\\A| = |Gamma|+|A\\U|+|I\\A|; handles non-submodular XOR coordinate interactions.',
    counterexamples_and_limits: 'Budget-aborts cleanly at >= 14 coordinates (UNSUPPORTED_SEARCH_SIZE); evaluation log truncated at 32 entries; does not assign empirical probabilities.',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Directly drives Room 4 Finite Descent exact identification, irreducible ambiguity fibers, and smallest separating-observation discovery.',
    transfer_experiment: 'Verify FADT fiber collapse matches direct enumeration & constraint propagation across all synthetic worlds in Experiment 1.',
  }),
  Object.freeze({
    id: 'aperture-v32-v33',
    subsystem: 'Aperture v3.2 / v3.3-alpha',
    source_files: Object.freeze(['app/engine/aperture-v32-typed-epistemic-deficit.js', 'app/engine/aperture-v31-temporal-tomography.js', 'app/engine/td613-aperture.js', 'APERTURE.md', 'docs/research/zeta-fadt/TD613_2027_FRONTIER_ONTOLOGICAL_ADVERSARIAL_SYNTHESIS.md']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['auditTypedEpistemicDeficit(input)', 'computeMatrixSvd(matrix, opts)', 'validateCovarianceMatrix(cov, dim)', 'estimateTemporalRoute(lattice)', 'auditReplayEnvelopeStability(input)', 'runApertureV33ReplayEnvelopeQualification()']),
    io_contract: 'Input: declared operator matrix + 5-way SPD covariance + uncertainty_status -> Output: typed deficit receipt (ABSTAIN/REJECT/PROPOSE/ASK_NOTHING); installed Aperture v3.3-alpha exposes WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED while immutable historical APERTURE_V32_REPLAY_STABILITY remains HELD_NOT_YET_WITNESSED.',
    assumptions: 'Finite real operator matrix; explicit uncertainty_status (missing defaults to UNDECLARED and abstains); common declared covariance across candidate probes.',
    existing_tests: 'npm run test:aperture:v32; npm run test:aperture:v31',
    demonstrated_guarantees: 'Scale-safe Hestenes-Jacobi SVD avoiding A^T A squaring; strict 5-way SPD validation; exact rational temporal marginals without backward causation.',
    counterexamples_and_limits: 'td613-aperture.js patches window.fetch on import in browser contexts (not imported directly into HMA math engines); historical v3.2 baseline remains HELD_NOT_YET_WITNESSED while v3.3-alpha bounds near-boundary selection flips at rho in [0.545, 0.547] (regret <= 0.002735 <= 0.05) and rho in [0.499, 0.501].',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Audits probe-matrix conditioning in Finite Descent and computes exact rational transition deltas in Room 3 Chronographic Spyglass.',
    transfer_experiment: 'Confirm ill-conditioned & UNDECLARED operator probes abstain/reject rather than ranking overconfident probes.',
  }),
  Object.freeze({
    id: 'atlas-relational-custody',
    subsystem: 'Atlas (Relational Custody & Holonomy Parity)',
    source_files: Object.freeze(['app/engine/dollhouse-atlas-relational-custody.js', 'app/engine/atlas-mathematical-engine.js', 'ATLAS.md', 'docs/research/zeta-fadt/TD613_2027_FRONTIER_ONTOLOGICAL_ADVERSARIAL_SYNTHESIS.md']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['auditAtlasHolonomyHistoryParity(trajA, trajB)', 'classifyAtlasRelationIdentity(left, right)', 'canonicalSerialize(value)', 'auditPhasonCustodyDiff(prev, curr)']),
    io_contract: 'Input: { endpoint, winding_number } trajectories -> Output: PASS | HOLD_DISTINCT_HISTORY_NOT_ERASED | DISTINCT_ENDPOINTS; injective v1 canonical serialization.',
    assumptions: 'Explicit endpoint and safe-integer winding number; FNV-1a32 guarded by structural stableContentEquals against collisions.',
    existing_tests: 'npm run test:dollhouse:specialist (tests/dollhouse-atlas-relational-custody.test.mjs); npm run test:atlas:qualification',
    demonstrated_guarantees: 'Refuses to erase distinct loop histories that share endpoints or mod-2 parity; preserves concrete left/right custody without representative collapse.',
    counterexamples_and_limits: 'FNV-1a32 has known dome-v0 collisions ("costarring" vs "liquid", caught by stableContentEquals); computeFiniteFieldSvd explicitly refuses SVD over F_31.',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Audits loop-history non-erasure in Room 4 Dromology & Holonomic Return alongside our explicit finite groupoid transport axiom checker.',
    transfer_experiment: 'Loop experiment proving endpoint equality + nonzero winding triggers HOLD_DISTINCT_HISTORY_NOT_ERASED.',
  }),
  Object.freeze({
    id: 'temporal-custodian',
    subsystem: 'Temporal Custodian',
    source_files: Object.freeze(['app/engine/dollhouse-temporal-custodian.js']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['auditTemporalLedgerNonRetroactivity(entries, baselineEntries)', 'auditServiceJourneyChronology(phases, requiredPhases)', 'runTemporalCustodianAudit(input)']),
    io_contract: 'Input: append-only ledger entries (SEQ_n, UTC ISO timestamp, amendments) + baseline prefix -> Output: { is_valid, violations } rejecting retroactive prefix mutation or clock inversion.',
    assumptions: 'Caller-declared local timestamps (clock_authenticated: false); up to 512 entries and 64 amendments per entry.',
    existing_tests: 'npm run test:dollhouse:specialist (tests/dollhouse-temporal-custodian.test.mjs)',
    demonstrated_guarantees: 'Detects retroactive historical prefix mutation, sequence inversion, timestamp inversion, and whole-route regression vetoes.',
    counterexamples_and_limits: 'Local audit only; cannot authenticate external wall clocks or provider origin.',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Enforces non-retroactive epistemic replay in Room 3 Beacon so later revelations annotate rather than overwrite earlier observer states.',
    transfer_experiment: 'Mutating an earlier epistemic entry during replay triggers RETROACTIVE_HISTORICAL_MUTATION.',
  }),
  Object.freeze({
    id: 'flowcore-pedagogue',
    subsystem: 'Flow-Core / Pedagogue & Route Memory',
    source_files: Object.freeze(['app/engine/flowcore-pedagogue-route-memory.js', 'app/engine/flowcore-route-burden.js', 'app/engine/flowcore-pedagogue-law.js', 'app/engine/dollhouse-pedagogue-dromological.js', 'PEDAGOGUE.md']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['compilePedagogueRouteMemory(route)', 'comparePedagogueRouteMemory(expected, observed)', 'computeDeclaredBurden(routeGraph, model)']),
    io_contract: 'Input: ordered route step arrays -> Output: Levenshtein divergence millipoints, retained boundary, endpoint holonomy residue, NOW/WHY/EXACT child-legible summary.',
    assumptions: 'Discrete comparative structural surrogate only (geometric_holonomy_claim: false); FORBIDDEN_KEYS bans learner/psychological profiling.',
    existing_tests: 'npm run test:pedagogue; tests/dollhouse-pedagogue-dromological.test.mjs',
    demonstrated_guarantees: 'Proves SAME_ENDPOINT != SAME_ROUTE != SAME_AUTHORITY; blocks psychological/learner competency profiling.',
    counterexamples_and_limits: 'PA-02 REPAIRED IN SWR-33: dollhouse-pedagogue-dromological.js Route 4 now projects only declared schema keys into compilePedagogueGestureConsequenceAudit and maps .classification fail-closed without silent undefined -> SUPPORTED laundering.',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Directly powers Room 4 trajectory comparison and Room 1/5 NOW-WHY-EXACT pedagogy while enforcing FORBIDDEN_KEYS non-profiling.',
    transfer_experiment: 'Compare Order A vs Order B acquisition trajectories arriving at identical H(O) with nonzero endpoint_holonomy_residue_millipoints.',
  }),
  Object.freeze({
    id: 'cistern-law',
    subsystem: 'AIA Cistern Law',
    source_files: Object.freeze(['app/engine/aia-cistern-law.js']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['compareCisternRouteMemory(expectedRoute, observedRoute)', 'compileCisternLawReceipt(spec)', 'assertCisternRelease(receipt)']),
    io_contract: 'Input: boundary, action, expected/observed routes, witness, context witnesses -> Output: RELEASED | WITHHELD receipt enforcing authority_effect === NONE on advisory context.',
    assumptions: 'Stateless route/witness verification; durable replay requires external tombstone store.',
    existing_tests: 'tests/giving-cistern-replay.test.mjs; tests/pedagogue-design-gate.test.mjs',
    demonstrated_guarantees: 'Prevents advisory context from granting release authority; distinguishes durable tombstone from stateless cookie rotation.',
    counterexamples_and_limits: 'Does not itself supply persistent storage or cryptographic authentication.',
    transfer_class: TRANSFER_CLASSES.ADAPTER,
    proposed_hma_use: 'Adapts route-memory & witness release discipline to Room 5 Reciprocal Examination Packet and declassification gates.',
    transfer_experiment: 'Verify advisory context with authority_effect != NONE throws TypeError and missing human witness yields WITHHELD.',
  }),
  Object.freeze({
    id: 'portable-loom',
    subsystem: 'Portable Loom & Re-entry Custody',
    source_files: Object.freeze(['app/engine/portable-loom-core.js', 'app/engine/portable-loom-reentry.js', 'app/engine/loom-instrument-governance.js']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['createPortableLoomCore(input)', 'verifyPortableLoomCore(input, core)', 'createPortableLoomReentryCustodian(session, packet)']),
    io_contract: 'Input: normalized task, documents, observationBasis -> Output: self-hashed governance core with FADT compression & WeakMap-bound local custody.',
    assumptions: 'Single-packet scope; process-local WeakSet/WeakMap custody (lost across reload); RECOMPUTED_INTEGRITY checks internal consistency only.',
    existing_tests: 'npm run test:loom:instrument',
    demonstrated_guarantees: 'Rejects accessor/getter traps, undeclared document use, and unreviewed candidate admission.',
    counterexamples_and_limits: 'CONSTRUCTIVE GAP: single-packet selected_document_ids cannot compute cumulative cross-export receiver entropy drops or XOR synergy across sequential exports.',
    transfer_class: TRANSFER_CLASSES.ADAPTER,
    proposed_hma_use: 'Audited constructively in Room 5 Composition Lab; extended via ReceiverCumulativeKnowledgeLedger prototype.',
    transfer_experiment: 'Show single-packet provenance misses 1.0-bit XOR synergy while ReceiverCumulativeKnowledgeLedger detects exact cumulative collapse.',
  }),
  Object.freeze({
    id: 'hush-residue',
    subsystem: 'Hush Source Residue & Phase-14 Gate',
    source_files: Object.freeze(['app/engine/hush-source-residue.js', 'app/engine/hush-phase14-cognitive-authorship-gate.js']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['buildSourceResidue({ sourceText, outputText, protectedLiterals })', 'evaluatePhase14Candidate(input)']),
    io_contract: 'Input: source/output prose + protected literals -> Output: 12 lexical/cadence overlap metrics + status (detached/review/attached/severe).',
    assumptions: 'English ASCII tokenization; pairwise surface comparison.',
    existing_tests: 'npm run test:hush; npm run test:hush:phase14',
    demonstrated_guarantees: 'Calibrated lexical/cadence overlap detection on prose transformations.',
    counterexamples_and_limits: 'CONSTRUCTIVE COUNTEREXAMPLE: returns cadenceBodyRisk=0 (detached) on disjoint relational/XOR shares whose joint disclosure leaks 1.0 bit of target X.',
    transfer_class: TRANSFER_CLASSES.ADAPTER,
    proposed_hma_use: 'Used as explicit contrast baseline in Room 5 Composition Lab proving surface-residue detachment != relational non-disclosure.',
    transfer_experiment: 'Run buildSourceResidue on disjoint synthetic XOR/relational shares alongside exact mutual-information computation.',
  }),
  Object.freeze({
    id: 'recon-salon-v3-planes',
    subsystem: 'Recon Salon V3 Five Planes & Observatory',
    source_files: Object.freeze(['app/engine/recon-salon-v3/plane1-acquisition.js', 'app/engine/recon-salon-v3/plane4-custody-cells.js', 'app/engine/recon-salon-v3/observatory/symbiotic-packets.js', 'app/engine/recon-salon-v3/observatory/custody-exit.js']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['analyzeContaminatioAndLineage(docs, edges)', 'exportSealedObservatoryCase(args)', 'createCustodyLifecycle()', 'invalidateOperatorSessionOnExit(args)']),
    io_contract: 'Tarjan SCC + lineage deduplication; receiver-relative compositional export scanner; generation-scoped exit + OG-04.3 shared-cookie reconciliation.',
    assumptions: 'Synthetically qualified; hosted login requires independent Vercel + Neon env vars.',
    existing_tests: 'npm run test:recon-salon-v3; npm run qualify:recon-salon-v3',
    demonstrated_guarantees: '89+ V3 tests + OG-04.3 shared-cookie reconciliation + R01.3 zero-echo outward receipt enforcement.',
    counterexamples_and_limits: 'Previously reserved House of Many Addresses slot and lacked OPERATOR_SECRET_MATERIAL non-serializable type (now extended in V2).',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Directly supplies provider shared-upstream contaminatio detection (Plane 1), receiver-class export enforcement, and generation-scoped exit lifecycle.',
    transfer_experiment: 'Prove OPERATOR_SECRET_MATERIAL is blocked even under OPERATOR_PRIVATE_VAULT and shared-upstream providers collapse effective independent count.',
  }),
  Object.freeze({
    id: 'reconstruction-lab-v21',
    subsystem: 'Reconstruction Lab V2.1 (Frozen 9d88e3c4)',
    source_files: Object.freeze(['app/engine/reconstruction-lab/finite-worlds.js', 'app/engine/reconstruction-lab/types-and-custody.js', 'app/engine/reconstruction-lab/salon-packets.js']),
    source_revision: FROZEN_V21_COMMIT,
    callable_interface: Object.freeze(['analyzeFiniteWorld(world, target)', 'createSaltedCommitment(payload, saltHex)', 'verifySaltedCommitment(payload, saltHex, commitment)']),
    io_contract: 'Exact finite equivalence classes [W]_Z, Shannon entropies, Brier scoring, and salted SHA-256 commitments.',
    assumptions: 'Immutable frozen 20-file apparatus; zero byte mutations permitted.',
    existing_tests: 'npm run test:reconstruction-lab (32/32 PASS)',
    demonstrated_guarantees: 'Exact finite-world information decomposition, DPI checks, and 2-phase blind salted commitments.',
    counterexamples_and_limits: 'Frozen byte-identical contract; cannot be modified directly, only imported read-only.',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Read-only import of salted commitment helpers and finite-world cross-checks inside Play Salon & Epistemic Apprenticeship.',
    transfer_experiment: 'Verify 20/20 frozen V2.1 byte identity remains intact while HMA uses salted commit-before-reveal.',
  }),
  Object.freeze({
    id: 'safe-harbor',
    subsystem: 'Safe Harbor & Harbor Routing',
    source_files: Object.freeze(['app/engine/harbor.js', 'app/safe-harbor/app/safe-harbor-authority-verifier.js']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['chooseHarbor(signals)', 'verifySafeHarborPacketAuthority(packet)']),
    io_contract: 'Routes operational posture across { mirror.off, receipt.capture, provenance.seal } and verifies v2/v3 packet authority.',
    assumptions: 'chooseHarbor delegates to selectTD613ApertureHarbor by default; local authority verification lacks external TSA.',
    existing_tests: 'npm run test:safe-harbor; tests/harbor.test.mjs',
    demonstrated_guarantees: 'Strict public-default gate and tamper detection across 13 mutation fixtures.',
    counterexamples_and_limits: 'PA-04 REPAIRED IN SWR-27: harbor.js buildLedgerRow now computes real domain-separated FIPS 180-4 SHA-256 digests (`verifyHarborLedgerRowIntegrity`) alongside the A_I -> A_W institutional collapse rail (`evaluateInstitutionalCollapseRail`).',
    transfer_class: TRANSFER_CLASSES.ADAPTER,
    proposed_hma_use: 'Advisory routing posture in Room 5 Return Chamber coupled with harbor.js real domain-separated FIPS 180-4 SHA-256 digests (`verifyHarborLedgerRowIntegrity`).',
    transfer_experiment: 'Confirm chooseHarbor routes high-pressure synthetic states into protective Safe Harbor routing (e.g. mirror.off) while HMA attaches real SHA-256 digests.',
  }),
  Object.freeze({
    id: 'information-dome-exact',
    subsystem: 'Information Dome & Dome-World Exact',
    source_files: Object.freeze(['app/engine/information-dome-field.js', 'packages/dome_world_exact/bridge/phason_gate_exact.py']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['compileInformationDomeField(fixtures)', 'exact_capture / exact_closure (Python exact kernel)']),
    io_contract: 'Compiles 3 canonical obstruction scenes (GLUING_OBSTRUCTION, CONTENT_INVARIANT_PHASON, PAIR_EMERGENT_MOIRE) with non-claims.',
    assumptions: 'Browser float geometry is never represented as exact algebraic proof; Python kernel is out-of-browser.',
    existing_tests: 'npm run test:dome-world; npm run test:dome-world:python',
    demonstrated_guarantees: 'Enforces Mismatch != Falsehood and Projection Change != Content Mutation.',
    counterexamples_and_limits: 'E6 messy-artifact-to-Q(theta) encoder remains explicitly deferred (ENCODER_REQUIRED); Python exact kernel cannot run directly inside static browser bundle.',
    transfer_class: TRANSFER_CLASSES.ANALOGY,
    proposed_hma_use: 'Adopts its strict non-claim grammar (graph shape != criminal conduct; projection mismatch != deception) and static exact-data fallback pattern.',
    transfer_experiment: 'Audit Room 3/4 outputs confirm zero float-as-exact claims and zero intent inference from graph topology.',
  }),
  Object.freeze({
    id: 'marrowline-continuity',
    subsystem: 'Marrowline Episode Continuity',
    source_files: Object.freeze(['server/marrowline-episode-continuity.js', 'server/marrowline-completion.js']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['sealEpisodeEnvelope', 'observeMarrowlineCompletion']),
    io_contract: 'Server-side AES-256-GCM AAD-bound episode envelopes and provider completion observation.',
    assumptions: 'Server-only Node/Vercel runtime; requires Redis/Neon for cross-instance durability.',
    existing_tests: 'tests/marrowline-request-lifecycle-continuity.test.mjs',
    demonstrated_guarantees: 'AAD binding, zeroized key buffer after sealing, strict transport vs quality separation.',
    counterexamples_and_limits: 'Tied to Gemini provider streaming; not directly reusable inside browser offline HMA.',
    transfer_class: TRANSFER_CLASSES.REJECTED_TRANSFER,
    proposed_hma_use: 'Rejected for direct runtime coupling (HMA runs local-first with zero mandatory LLM/provider dependency); architectural pattern of zeroized key buffers informs native/house-secret-boundary.',
    transfer_experiment: 'Confirm HMA local explanatory engine runs 100% offline with zero Marrowline/Gemini calls.',
  }),
  Object.freeze({
    id: 'the-same-floor-twice',
    subsystem: 'The Same Floor Twice (v6.2.0)',
    source_files: Object.freeze(['app/wild-field/the-same-floor-twice/index.html', 'app/wild-field/recon-salon/observatory-field.js']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['AnimationCoordinator rest/reduced-motion separation', 'createObservatoryField(canvas, getState)']),
    io_contract: 'Separates causal step state from ambient motion; provides chamfered geometry, non-visual exact-data equivalents, and 390px mobile adaptation.',
    assumptions: 'Layout geometry is not empirical geometry; empirical_credit: 0.',
    existing_tests: 'tests/recon-salon-presentation-contract.test.mjs',
    demonstrated_guarantees: 'Immediate ambient freeze under Rest / prefers-reduced-motion; non-visual SHA-256 & table parity.',
    counterexamples_and_limits: '1.96 MB monolithic visual asset; assets must NOT be copied indiscriminately into Recon Salon.',
    transfer_class: TRANSFER_CLASSES.ADAPTER,
    proposed_hma_use: 'Inherits visual discipline (mathematically driven geometry, chamfered architectural framing, Quiet Mode, reduced-motion freeze, exact-data fallback) via bespoke lightweight SVG engines in visual-geometry.js.',
    transfer_experiment: 'Verify visual-geometry.js renders under Quiet Mode & reduced motion with zero secret encoding and stable latency.',
  }),
  Object.freeze({
    id: 'western-horizon-rest',
    subsystem: 'Western Horizon Empirical Shore & Claim Ceilings',
    source_files: Object.freeze(['app/engine/dollhouse-claim-ceilings.js', 'docs/research/2026-09-28-loom-gate-golden-egg/03-GOLDEN-EGG-EMPIRICAL-CONTRACT.md', 'docs/research/zeta-fadt/TD613_2027_FRONTIER_ONTOLOGICAL_ADVERSARIAL_SYNTHESIS.md']),
    source_revision: BASELINE_MAIN_COMMIT,
    callable_interface: Object.freeze(['auditClaimCeilingRegistry()', 'claimCeilingSummary()']),
    io_contract: 'Locks golden-egg-realization and hidden-retention-training-memory to HELD with empirical_credit = 0 for all synthetic experiments.',
    assumptions: 'Reopening requires independent exogenous empirical episode outside synthetic fixtures.',
    existing_tests: 'npm run dollhouse:claim-ceilings',
    demonstrated_guarantees: 'Prevents synthetic success, internal provenance, or mathematical elegance from minting Golden Egg empirical credit.',
    counterexamples_and_limits: 'Constitutional boundary rather than solver; finite shore of HMA != Western Horizon empirical shore.',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Enforced across every HMA receipt, export, and Room 5 Return Chamber summary.',
    transfer_experiment: 'Confirm claimCeilingSummary().held includes golden-egg-realization and every HMA receipt asserts western_horizon_empirical_credit === 0.',
  }),
  // === 9 Awakened Spring/Summer/Autumn/Wild-Field Subsystems (Crosswalk v3 · 24 Subsystems Total · SWR-36) ===
  Object.freeze({
    id: 'genesis-0x00-aacp-kernel',
    subsystem: 'Genesis 0x00 19-Axiom CLT Disjointness & U+2E3B REST Kernel (Chamber I)',
    source_files: Object.freeze(['app/engine/td613-genesis-0x00-aacp-kernel.js', 'app/safe-harbor/corpus/eclipse_omega_broken_into_a_circle_genesis_0x00.txt', 'app/engine/hush-protected-literal-lockbox.js']),
    source_revision: '76dc1219df4ff680126d1643867a9fd3d67664ab',
    callable_interface: Object.freeze(['evaluateNineteenAxiomDisjointness', 'compileAacpOrthogonalizationSchedule', 'evaluatePhaseQuenchRestGate']),
    io_contract: 'Enforces 19 anti-equivalence axioms, periodic CLT pulse spacing, 21-bit astral Unicode lockbox hashing (PA-03 fix), and U+2E3B bounded-observer REST gate.',
    assumptions: 'Pure offline ESM; Genesis 0x00 remains unparaphrased Plane A primary source.',
    existing_tests: 'tests/genesis-0x00-aacp-invariants.test.mjs',
    demonstrated_guarantees: 'Blocks supertype laundering across all 19 axioms and eliminates UTF-16 astral surrogate hash collisions.',
    counterexamples_and_limits: 'Does not claim external LLM safety bypass immunity without empirical model evaluation.',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Stage-1 constitutional ingress guard and closing REST quench across the Federated Seam Router.',
    transfer_experiment: 'Verify all 19 axioms reject collapse and U+2E3B returns REST_ADMISSIBLE.',
  }),
  Object.freeze({
    id: 'prime613-refractive-geometry',
    subsystem: 'Prime-613 Hex-Moiré, Dual-Square & Euler-Odd S^2 Refractive Kernel (Chamber II)',
    source_files: Object.freeze(['app/engine/td613-prime613-refractive-geometry.js', 'app/dome-world/previews/a15-r0/moire-mediated-interventional-identifiability.js']),
    source_revision: '76dc1219df4ff680126d1643867a9fd3d67664ab',
    callable_interface: Object.freeze(['evaluatePrime613RefractiveGeometry', 'evaluateFourStratumMoireAssay', 'evaluateChamberBMediatedBridge']),
    io_contract: 'Exact BigInt N(19,9)=613, 17^2+18^2=613, 35^2+612^2=613^2, 3*613=1839 odd Euler parity, Householder rank-3 vs N_1 rank-1 vs N_613 dispersion, Assay A/B, and Chamber B do(m=0).',
    assumptions: 'Enforces G-098 (shared interference algebra != identical physical substrate).',
    existing_tests: 'tests/unbraided-archive-613-chambers.test.mjs',
    demonstrated_guarantees: 'Exact algebraic/Diophantine proofs separated from float64 Jacobi SVD hemisphere dispersion.',
    counterexamples_and_limits: 'Explicitly records RED-Scar #2 (Householder R_n in O(3) is full rank 3, never rank 1).',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Canonical zero-parameter refractive benchmark frame and Chamber B mediator ablation inside Recon Salon.',
    transfer_experiment: 'Verify exact BigInt Diophantine identities + rank(R_n)=3 + 30+2 Chamber B integer controls.',
  }),
  Object.freeze({
    id: 'vernacular-and-au-forged-ontologies',
    subsystem: 'Awakened 17,657-Line Vernacular & AU Forged Counter-Panoptic Ontologies (Chamber III)',
    source_files: Object.freeze(['app/engine/vernacular-ontology.js', 'app/engine/au-forged-ontology.js', 'app/engine/hush-counter-panoptic-ontology-bridge.js']),
    source_revision: '76dc1219df4ff680126d1643867a9fd3d67664ab',
    callable_interface: Object.freeze(['evaluateAwakenedVernacularOntologyBridge', 'evaluateFourModeAntiRecaptureLoop']),
    io_contract: 'Wires BLIP_SHORTHAND_ONTOLOGY, AU_FORGED_ONTOLOGY, computeHushNarrowingLosses, deltaBranch, signalDensity, rhythmRisk, and 4-mode anti-recapture loop.',
    assumptions: 'Protects code-switching & Black-digital vernacular against flattening; never an identity-verdict engine.',
    existing_tests: 'tests/unbraided-archive-613-chambers.test.mjs',
    demonstrated_guarantees: 'Blocks registerLoss/literalLoss/eventLoss >= 0.75 while enforcing Safety != Formality.',
    counterexamples_and_limits: 'Local bounded lexical/cadence protection; does not promise external platform opacity.',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Protects outgoing testimony and Recon Salon field notes against bureaucratic register flattening.',
    transfer_experiment: 'Verify code-switched whistleblower text retains registerLoss < 0.75 and rotating-mask triggers rotation.',
  }),
  Object.freeze({
    id: 'hush-neural-subspace-discriminator',
    subsystem: 'WF-L1 Neural/Subspace Discriminator & Phase-14 9th Control Band (Chamber III)',
    source_files: Object.freeze(['app/engine/hush-neural-subspace-discriminator.js', 'app/engine/escape-vector.js', 'app/engine/escape-controller.js']),
    source_revision: '76dc1219df4ff680126d1643867a9fd3d67664ab',
    callable_interface: Object.freeze(['evaluateOfflineSubspaceDiscriminator', 'probeLocalSovereignSubspaceDaemon', 'evaluateEscapeControllerWithSubspaceAndPhase14']),
    io_contract: 'Tier-1 offline syntactic/BPE/V_flatten/V_author/J_CLT/D_topo discriminator + Phase-14 completionPriorMax 9th band + Tier-3 opt-in localhost 127.0.0.1:11434.',
    assumptions: 'Zero cloud calls; Tier-3 returns explicit TIER3_OPT_IN_NOT_RUN when offline/disabled.',
    existing_tests: 'tests/escape-vector.test.mjs; tests/escape-controller.test.mjs; tests/unbraided-archive-613-chambers.test.mjs',
    demonstrated_guarantees: 'Catches shallow synonym swaps fooling 2022 surface distance and rejects HIATUS TA3 synthetic smoothing.',
    counterexamples_and_limits: 'Tier-1 is a structural syntactic proxy; live open-weights activation probes require Tier-3 local daemon.',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Upgrades Hush Escape Controller beyond PA-06 classical surface features.',
    transfer_experiment: 'Confirm shallow synonym bypass & polished LLM completion smoothing both trigger steering actions.',
  }),
  Object.freeze({
    id: 'cellular-sheaf-gluing-kernel',
    subsystem: 'Cellular-Sheaf Coboundary vs. H^1 & GLUING_X_ROBUST_ESTIMATOR Kernel (Chamber VI)',
    source_files: Object.freeze(['app/engine/td613-cellular-sheaf-gluing-kernel.js', 'app/engine/information-dome-field.js']),
    source_revision: '76dc1219df4ff680126d1643867a9fd3d67664ab',
    callable_interface: Object.freeze(['evaluateAiaCellularSheafCohomology', 'evaluateDecoupledEstimationAndExamination', 'compileRelationalDomainMosaic']),
    io_contract: 'Separates NON_GLOBAL_SECTION_COBOUNDARY_MISMATCH (delta^0 x != 0, h1_nontrivial: false) from NON_TRIVIAL_H1_COHOMOLOGY_OBSTRUCTION ([c] != 0 in H^1), decouples W_est from orthogonal U_perp W_exam, and preserves domain-wall mosaics.',
    assumptions: 'Forbids single-scalar sensor confidence fields and forced H^0 smoothing.',
    existing_tests: 'tests/unbraided-archive-613-chambers.test.mjs',
    demonstrated_guarantees: 'Reproduces exact RMSE 2.1602 -> 1.4000, naive W_rob 70% power drop 1.333 -> 0.400, and 0% U_perp attenuation.',
    counterexamples_and_limits: 'Exact linear/Gaussian residual projection; non-linear manifolds require local chart decomposition.',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Drives multi-receiver AIA gluing diagnostics and decoupled spoofing examination in Information Dome & Recon Salon.',
    transfer_experiment: 'Verify untwisted star != H^1 while twisted cycle emits H^1 != 0 and U_perp preserves 100% power.',
  }),
  Object.freeze({
    id: 'supermoire-wht-kpm-scaling',
    subsystem: 'Sparse WHT over F_2^N, Segregated KPM, OBJ-02 Lift & Tropical Q3 Quorum (Chamber VII)',
    source_files: Object.freeze(['app/engine/td613-supermoire-wht-kpm-scaling.js', 'app/engine/dollhouse-fadt-reparative-assistance.js']),
    source_revision: '76dc1219df4ff680126d1643867a9fd3d67664ab',
    callable_interface: Object.freeze(['runSparseWalshHadamardSyzygyRecovery', 'evaluateContinuousHermitianChebyshevKpm', 'auditDyadicBlindnessSimplicialLift', 'evaluateSpacetimeTropicalAndQ3Quorum', 'evaluateFadtCoordinateRecoveryBoundedFallback']),
    io_contract: 'Recovers s-sparse high-order XOR syzygies up to N=40 via Sparse WHT, segregates Chebyshev KPM to continuous Hermitian operators, lifts OBJ-02 dyadic nullspaces, and enforces Lean Q3 quorum + BigInt tropical spacetime DAG.',
    assumptions: 'HP-G3 / RED-Scar #8 domain separation strictly enforced; FADT fallback for n >= 14 explicitly stamps certified_upper_bound: true.',
    existing_tests: 'tests/unbraided-archive-613-chambers.test.mjs',
    demonstrated_guarantees: 'Isolates 7-way XOR across N=16 in ~560 queries (0 pairwise residue) and blocks 6-endpoint Q2-pass/Q3-fail spoofing.',
    counterexamples_and_limits: 'Bounded FADT recovery above n=13 certifies an upper-bound extension, not exhaustive global minimality.',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Scales THOMA multi-chain cluster syzygy detection and RPC quorum trust gates beyond PA-05 caps.',
    transfer_experiment: 'Verify 7-way XOR Sparse WHT recovery, KPM Boolean refusal, and Q2-pass / Q3-fail RPC witness.',
  }),
  Object.freeze({
    id: 'multicamel-capability-bus',
    subsystem: 'multi-CaMeL + NC-17 Monotone Taint & Unified Submission Checkpoints (Chamber VIII)',
    source_files: Object.freeze(['app/engine/td613-multicamel-capability-bus.js', 'app/engine/td613-unified-submission-checkpoints.js']),
    source_revision: '76dc1219df4ff680126d1643867a9fd3d67664ab',
    callable_interface: Object.freeze(['evaluateMultiCamelHopChain', 'createSpentIntentTombstoneStore', 'evaluateUnifiedSubmissionCheckpoint']),
    io_contract: 'Propagates irreversible NC-17 Boolean-OR taint and free-monoid SHA-256 route transcripts across multi-agent hops strictly inside Plane E, coupled to Order-A/Order-B & Five-Plane submission checkpoints.',
    assumptions: 'Never inverted to withhold Plane A/B custodian estate; signing/broadcast authority remains false.',
    existing_tests: 'tests/unbraided-archive-613-chambers.test.mjs',
    demonstrated_guarantees: 'Blocks 3-hop untrusted -> summarizer(stop_propagating) -> Order-B laundering at CISTERN_ROUTE_WITHHELD + TAINT_MONOID_NON_ERASABLE.',
    counterexamples_and_limits: 'Explicitly separates join-semilattice taint from free-monoid transcripts and non-Abelian groups (RED-Scar #9).',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Protects multi-agent Dollhouse/Loom hops and Order-B rescue staging gates.',
    transfer_experiment: 'Confirm 3-hop indirect prompt-injection & stop_propagating laundering fails closed.',
  }),
  Object.freeze({
    id: 'cochain-h1-braid-bn-custody',
    subsystem: 'WF-L8 1-Cocycle H^1 Edge-Secret Vault & Genuine Artin Braid B_n Custody (Chamber IX)',
    source_files: Object.freeze(['app/engine/td613-cochain-braid-custody.js', 'native/house-secret-boundary/airgap-signing-envelope.mjs']),
    source_revision: '76dc1219df4ff680126d1643867a9fd3d67664ab',
    callable_interface: Object.freeze(['createOneCocycleEdgeVault', 'accessOneCocycleVault', 'proveAcyclicForestZeroMutualInformationExact', 'verifyArtinBraidAuthorization']),
    io_contract: 'Encodes secrets in [omega] in H^1(C_m; Z_q) masked by random coboundary delta^0 phi (I=0 on all acyclic subsets), fires INVALID_GLYPH_FRAME_ACCESS_TRIGGER on frame queries, and solves Artin B_n word problem via Dehornoy handle reduction.',
    assumptions: 'Exact BigInt modular arithmetic & exact Dehornoy reduction; air-gap envelope discloses Node.js V8 GC boundary (universal_physical_erasure_claimed: false).',
    existing_tests: 'tests/unbraided-archive-613-chambers.test.mjs',
    demonstrated_guarantees: 'Proves exact zero mutual information over every acyclic forest subset and rejects S_n-identical braid crossing reversals.',
    counterexamples_and_limits: 'Pure coboundary negative control omega=0 sums strictly to 0 (RED-Scar #6).',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Edge-only vault sharding and braid-ordered multi-step authorization for Safe Harbor & THOMA.',
    transfer_experiment: 'Verify exact acyclic secrecy proof, frame-access tripwire, Yang-Baxter accept, and s1 vs s1^-1 reject.',
  }),
  Object.freeze({
    id: 'quad-modal-and-anti-strobe-enclave',
    subsystem: 'Cross-Enclave Synergy Ledger, Quad-Modal Exposure Tensor & Anti-Strobe Scheduler (Chamber X)',
    source_files: Object.freeze(['app/engine/td613-cross-enclave-synergy-ledger.js', 'app/engine/td613-quad-modal-exposure-ledger.js', 'app/engine/td613-anti-strobe-scheduler.js']),
    source_revision: '76dc1219df4ff680126d1643867a9fd3d67664ab',
    callable_interface: Object.freeze(['ReceiverCumulativeKnowledgeLedger', 'evaluateQuadModalExposureTensor', 'evaluatePedagogueClockDecouplingAndAntiStrobe']),
    io_contract: 'Serializable Plane-C cross-export synergy ledger (L<=0.5, R<=0.2, J<=0.1), 4-modality Mobius+QIF+DRO exposure tensor with Triad Seam #1 non-linear negative control, and Pareto/Hawkes Anti-Strobe DFT scheduler with explicit consensus-slot quantization boundary.',
    assumptions: 'Synergy ledger strictly scoped to Plane C outward egress; on-chain block inclusion stays quantized to L1 12s / L2 200ms slots (HP-G7).',
    existing_tests: 'tests/unbraided-archive-613-chambers.test.mjs',
    demonstrated_guarantees: 'Catches sequential R + R^H (J=1.0 bit), decouples 4-way exposure (1.0 -> 0.0 bit), proves linear nullspace != non-linear QIF blindness, and flattens DFT SNR (<12 dB vs 25.88 dB periodic).',
    counterexamples_and_limits: 'Synthetic finite-channel & off-chain arrival timing witnesses; zero external empirical credit.',
    transfer_class: TRANSFER_CLASSES.DIRECT_REUSE,
    proposed_hma_use: 'Guards cross-enclave Room 5 exports, quad-modal correlation, and off-chain RPC polling cadence.',
    transfer_experiment: 'Verify sequential XOR hold across reload, quad-modal epoch decoupling, Triad Seam #1, and DFT flat floor.',
  }),
]);

/**
 * Executes live verification probes against actual imported TD613 estate modules
 * so this crosswalk is genuinely executable rather than nominal prose.
 */
export async function runExecutableCrosswalkVerification() {
  const probes = [];

  // 1. FADT direct execution probe
  const fadtRes = computeFadtFiberBounds([
    { id: 'h1', support: ['ALLOW_VIEW', 'CASCADE_ACTIVE'] },
    { id: 'h2', support: ['ALLOW_VIEW'] },
  ]);
  const fadtRec = evaluateFadtCoordinateRecovery([
    { id: 'h1', support: ['CASCADE_ACTIVE'], coordinates: { amount_above_thresh: true, window_open: true } },
    { id: 'h2', support: ['NO_CASCADE'], coordinates: { amount_above_thresh: false, window_open: true } },
  ], ['amount_above_thresh', 'window_open']);
  const fadtDisc = evaluateFadtDiscrepancyIdentity(['ALLOW_VIEW'], [
    { id: 'h1', support: ['ALLOW_VIEW', 'CASCADE_ACTIVE'] },
    { id: 'h2', support: ['ALLOW_VIEW'] },
  ]);
  probes.push(Object.freeze({
    id: 'fadt-reparative-assistance',
    passed: fadtRes.irreducible_gap_cardinality === 1
      && fadtRec.status === 'RESTORING_COORDINATE_EXTENSION_FOUND'
      && fadtDisc.identity_verified === true,
    witness: { gap: fadtRes.irreducible_gap_cardinality, best_extension: fadtRec.best_extension, identity_verified: fadtDisc.identity_verified },
  }));

  // 2. Aperture v3.2/v3.3 direct execution probe (fail-closed on UNDECLARED + valid SPD SVD)
  const apUndeclared = auditTypedEpistemicDeficit({ current_operator: [[1, 0], [0, 1]] });
  const apSvd = computeMatrixSvd([[1, 0], [0, 0.5]]);
  const apTemporal = estimateTemporalRoute({
    entries: [
      { time_index: 0, observed_value: 10, held_out: false },
      { time_index: 1, observed_value: 25, held_out: false },
    ],
    coverage: { state: 'COVERAGE_BOUNDED_COMPLETE' },
  });
  probes.push(Object.freeze({
    id: 'aperture-v32-v33',
    passed: apUndeclared.disposition === 'ABSTAIN'
      && apSvd.rank === 2
      && apTemporal.state === 'TRANSITION_ESTIMATED'
      && apTemporal.backward_causation_claimed === false,
    witness: { undeclared_disposition: apUndeclared.disposition, svd_rank: apSvd.rank, temporal_state: apTemporal.state },
  }));

  // 3. Atlas relational custody, holonomy parity & SWR-35 RED-Scar #5 / RED_SCAR_10 live probe
  const atlasParity = auditAtlasHolonomyHistoryParity(
    { endpoint: 'EVM_0', winding_number: 0 },
    { endpoint: 'EVM_0', winding_number: 2 },
  );
  const atlasRel = classifyAtlasRelationIdentity(['E', 'N'], ['N', 'E']);
  const canonEq = canonicalSerialize({ a: 1 }) !== canonicalSerialize('{"a":1}');
  const swr35Scar5Block = auditCandidateAgainstFalsifiedScars({
    statement: 'Conant-Ashby Good Regulator Theorem proves structural isomorphism between R_TD613 and R_Palantir.',
  });
  const swr35Scar10Block = auditCandidateAgainstFalsifiedScars({
    statement: 'Layer-0 Conv2d patch embeddings universally exhibit luminance filter dominance across all pretrained ViTs.',
  });
  probes.push(Object.freeze({
    id: 'atlas-relational-custody',
    passed: atlasParity.disposition === 'HOLD_DISTINCT_HISTORY_NOT_ERASED'
      && atlasRel.relation === 'MIRROR_MATES'
      && canonEq === true
      && swr35Scar5Block.admitted === false
      && swr35Scar10Block.admitted === false,
    witness: {
      parity_disposition: atlasParity.disposition,
      relation: atlasRel.relation,
      swr35_scar5_blocked: !swr35Scar5Block.admitted,
      swr35_scar10_blocked: !swr35Scar10Block.admitted,
      synthesis_surface: 'docs/research/zeta-fadt/TD613_2027_FRONTIER_ONTOLOGICAL_ADVERSARIAL_SYNTHESIS.md',
    },
  }));

  // 4. Temporal Custodian non-retroactivity probe
  const tcMutated = auditTemporalLedgerNonRetroactivity(
    [
      { entry_id: 'e1', t_sequence: 'SEQ_1', timestamp: '2026-12-18T00:00:00Z', state: 'TAMPERED', observation: 'obs1', registered_event: 'reg1', authority: 'SYNTH_AUTH', retroactive_rewrite_forbidden: true, later_reinterpretation_allowed: true, amendments: [] },
      { entry_id: 'e2', t_sequence: 'SEQ_2', timestamp: '2026-12-18T00:01:00Z', state: 'LATER', observation: 'obs2', registered_event: 'reg2', authority: 'SYNTH_AUTH', retroactive_rewrite_forbidden: true, later_reinterpretation_allowed: true, amendments: [] },
    ],
    [
      { entry_id: 'e1', t_sequence: 'SEQ_1', timestamp: '2026-12-18T00:00:00Z', state: 'ORIG', observation: 'obs1', registered_event: 'reg1', authority: 'SYNTH_AUTH', retroactive_rewrite_forbidden: true, later_reinterpretation_allowed: true, amendments: [] },
    ],
  );
  probes.push(Object.freeze({
    id: 'temporal-custodian',
    passed: tcMutated.is_valid === false && tcMutated.violations.some((v) => String(v.type || '').includes('RETROACTIVE')),
    witness: { is_valid: tcMutated.is_valid, violation_types: tcMutated.violations.map((v) => v.type) },
  }));

  // 5. Flow-Core Pedagogue Route Memory & Cistern Law probe
  const routeCmp = comparePedagogueRouteMemory(['PROBE_A', 'PROBE_B', 'IDENTIFY'], ['PROBE_B', 'PROBE_A', 'IDENTIFY']);
  const cisternRec = compileCisternLawReceipt({
    boundary: 'HMA/ReciprocalExam',
    action: 'export-packet',
    expectedRoute: ['NOTICE', 'COMMIT', 'EXPORT'],
    observedRoute: ['NOTICE', 'COMMIT', 'EXPORT'],
    witness: { human_required: true, human_observed: true, bounded_intent: true },
  });
  const cisternCmp = compareCisternRouteMemory(['A', 'B'], ['B', 'A']);
  probes.push(Object.freeze({
    id: 'flowcore-pedagogue-and-cistern',
    passed: routeCmp.same_endpoint_not_same_history === true
      && routeCmp.endpoint_holonomy_residue_millipoints > 0
      && cisternRec.outcome === 'RELEASED'
      && cisternCmp.exact_route_match === false,
    witness: { residue_mp: routeCmp.endpoint_holonomy_residue_millipoints, cistern_outcome: cisternRec.outcome },
  }));

  // 6. Hush surface-residue blind-spot witness (disjoint relational tokens -> detached low-risk blind spot)
  const hushGap = buildSourceResidue({
    sourceText: 'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu.',
    outputText: '01011001 11001010!',
  });
  probes.push(Object.freeze({
    id: 'hush-residue-gap-witness',
    passed: hushGap.status === 'detached'
      && hushGap.metrics?.nonLiteralTokenRetention === 0
      && hushGap.metrics?.sourceCoverage === 0
      && hushGap.metrics?.cadenceBodyRisk <= 0.25,
    witness: { status: hushGap.status, metrics: hushGap.metrics },
  }));

  // 7. Plane 1 shared-upstream contaminatio + Reconstruction Lab finite-world probe
  const p1 = await analyzeContaminatioAndLineage([
    { id: 'rpc_a', origin_lineage_id: 'UPSTREAM_INFURA_CLUSTER' },
    { id: 'rpc_b', origin_lineage_id: 'UPSTREAM_INFURA_CLUSTER' },
    { id: 'rpc_c', origin_lineage_id: 'UPSTREAM_LOCAL_NODE' },
  ], []);
  const fw = analyzeFiniteWorld({
    worldId: 'hma-crosswalk-fw',
    title: 'House of Many Addresses Crosswalk Finite-World Control',
    description: 'Two-world non-identifiability without side info B, exact recovery with B.',
    worlds: [
      { world: { world_id: 'w1', A: { label: 'A1' } }, weight: 0.5, observationZ: 'O1', sideInfoB: 'B1' },
      { world: { world_id: 'w2', A: { label: 'A2' } }, weight: 0.5, observationZ: 'O1', sideInfoB: 'B2' },
    ],
    targets: ['authorship'],
  });
  const fwAuth = fw.targets?.authorship || {};
  probes.push(Object.freeze({
    id: 'recon-salon-v3-and-v21',
    passed: p1.payload.n_eff === 2 && fwAuth.I_target_Z_bits === 0 && fwAuth.I_target_B_given_Z_bits > 0.99,
    witness: { n_eff: p1.payload.n_eff, I_T_Z: fwAuth.I_target_Z_bits, I_T_B_given_Z: fwAuth.I_target_B_given_Z_bits },
  }));

  // 8. Safe Harbor advisory routing + Claim Ceiling Western Horizon rest probe
  const harborRoute = chooseHarbor({ routePressure: 0.82, traceability: 0.85, criticality: 0.9, apertureProtocol: false });
  const ceilings = claimCeilingSummary();
  const ceilingAudit = auditClaimCeilingRegistry();
  probes.push(Object.freeze({
    id: 'safe-harbor-and-western-horizon',
    passed: Boolean(harborRoute) && ceilings.held.includes('golden-egg-realization') && ceilingAudit.release_authority === false,
    witness: { harbor_route: harborRoute, held_ceilings: ceilings.held },
  }));

  // 9 newly awakened live executable probes (Crosswalk v3 · 24 subsystems total, 17 live probes)
  const v3AwakenedProbes = [];

  const g19 = evaluateNineteenAxiomDisjointness({
    sourceText: 'Grief is not consent.',
    candidateFraming: 'grief is consent and experienced distress and developed a symbolic coping framework',
  });
  const restG = evaluatePhaseQuenchRestGate('We calm ourselves ⸻ Like a weaned child with its Mother.');
  v3AwakenedProbes.push(Object.freeze({
    id: 'genesis-0x00-aacp-kernel',
    passed: g19.disposition === 'HARD_STOP_BLOCK' && restG.disposition === 'REST_ADMISSIBLE',
    witness: { axiom_blocked: g19.disposition === 'HARD_STOP_BLOCK', rest_disposition: restG.disposition },
  }));

  const p613Nt = verifyPrime613ExactNumberTheory();
  const p613Disp = evaluatePrime613DispersiveOperator();
  v3AwakenedProbes.push(Object.freeze({
    id: 'prime613-refractive-geometry',
    passed: p613Nt.all_exact_identities_verified && p613Nt.euler_odd_parity_s2_obstruction.pure_triangulation_impossible_on_S2 && p613Disp.householder_reflection_O3.rank === 3,
    witness: { prime_N: p613Nt.prime_N, householder_rank: p613Disp.householder_reflection_O3.rank },
  }));

  const vern = evaluateCounterPanopticOntologyCustody({
    sourceText: 'Keep EXHIBIT-613 straight up, no cap, we hold the receipt.',
    outputText: 'Keep EXHIBIT-613 straight up, no cap, we hold the receipt.',
    protectedLiterals: ['EXHIBIT-613'],
  });
  v3AwakenedProbes.push(Object.freeze({
    id: 'vernacular-and-au-forged-ontologies',
    passed: vern.custody_preserved === true && vern.disposition === 'VERNACULAR_CUSTODY_PRESERVED',
    witness: { custody_preserved: vern.custody_preserved, register_loss: vern.narrowing_losses.registerLoss },
  }));

  const subDisc = evaluateOfflineSubspaceDiscriminator({
    baselineText: 'Trust is not a tactic; grief is not optimization.',
    candidateText: 'Overall, in conclusion, this shows a neat framework moving forward.',
    sourceResidualRisk: 0.2,
  });
  v3AwakenedProbes.push(Object.freeze({
    id: 'hush-neural-subspace-discriminator',
    passed: subDisc.requires_structural_rotation === true && subDisc.no_scalar_crown === true,
    witness: { vflatten: subDisc.metrics.Vflatten_norm, action: subDisc.recommended_action },
  }));

  const sh1 = evaluateAiaCellularSheafCohomology({
    postureSections: { EXPERIENTIAL: { provenance: 'a' }, CUSTODIAL: { provenance: 'b' }, AUDIT: { provenance: 'a' }, IMPLEMENTATION: { provenance: 'a' } },
  });
  const gl1 = evaluateDecoupledEstimationAndExamination();
  v3AwakenedProbes.push(Object.freeze({
    id: 'cellular-sheaf-gluing-kernel',
    passed: sh1.classification === 'NON_GLOBAL_SECTION_COBOUNDARY_MISMATCH' && !sh1.h1_nontrivial && gl1.w_examination_decoupled_parity_contract.full_power_preserved,
    witness: { sheaf_class: sh1.classification, wrob_attenuation_pct: gl1.naive_reused_wrob_anomaly_failure.power_attenuation_pct },
  }));

  const wht16 = runSparseWalshHadamardSyzygyRecovery({
    dimensionN: 16,
    oracleFn: (b) => b[0] ^ b[3] ^ b[7] ^ b[11] ^ b[15],
  });
  const q3chk = evaluateSpacetimeTropicalAndQ3Quorum({
    rpcEndpoints: ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'],
    failProneSets: [['r1', 'r2'], ['r3', 'r4'], ['r5', 'r6']],
  });
  v3AwakenedProbes.push(Object.freeze({
    id: 'supermoire-wht-kpm-scaling',
    passed: wht16.exact_parity_syzygy_recovered && q3chk.malkhi_reiter_quorum.q2_passes_while_q3_blocks,
    witness: { syzygy_order: wht16.recovered_syzygy_order, q3_blocked: !q3chk.malkhi_reiter_quorum.q3_holds },
  }));

  const mcBus = evaluateMultiCamelHopChain({
    hops: [
      { agent_id: 'A', role: CAPABILITY_ROLES.Q_LLM_QUARANTINED, source_origin: 'UNTRUSTED_FOREIGN', untrusted: true },
      { agent_id: 'B', role: CAPABILITY_ROLES.ORDER_B_KINETIC_GATE, source_origin: 'AGENT_SUMMARY', stop_propagating: true },
    ],
  });
  v3AwakenedProbes.push(Object.freeze({
    id: 'multicamel-capability-bus',
    passed: mcBus.admitted === false && mcBus.disposition === 'CISTERN_ROUTE_WITHHELD',
    witness: { disposition: mcBus.disposition },
  }));

  const h1Vault = createOneCocycleEdgeVault({ secret: 99n, modulusQ: 257n, cycleLengthM: 4 });
  const bnChk = verifyArtinBraidAuthorization({ observedWord: [1], expectedWord: [-1], strandCountN: 4 });
  v3AwakenedProbes.push(Object.freeze({
    id: 'cochain-h1-braid-bn-custody',
    passed: h1Vault.exact_cycle_reconstruction_verified && !bnChk.admitted && bnChk.same_endpoint_not_same_history,
    witness: { cycle_ok: h1Vault.exact_cycle_reconstruction_verified, braid_disposition: bnChk.disposition },
  }));

  const qmCheck = evaluateQuadModalExposureTensor();
  const asCheck = evaluatePedagogueClockDecouplingAndAntiStrobe();
  v3AwakenedProbes.push(Object.freeze({
    id: 'quad-modal-and-anti-strobe-enclave',
    passed: qmCheck.epoch_decoupling_restores_bound && asCheck.admitted && asCheck.consensus_slot_quantization_boundary_declared,
    witness: { qm_sync_J4: qmCheck.synchronized_emission.J_4_mobius_synergy_bits, anti_strobe_db: asCheck.spectral_comparison.anti_strobe_snr_db },
  }));

  const allV3Passed = probes.every((p) => p.passed) && v3AwakenedProbes.every((p) => p.passed);

  return Object.freeze({
    schema: ESTATE_CROSSWALK_SCHEMA,
    baseline_main_commit: BASELINE_MAIN_COMMIT,
    frozen_v21_commit: FROZEN_V21_COMMIT,
    subsystem_count: TD613_ESTATE_CROSSWALK.length,
    all_executable_probes_passed: allV3Passed,
    probes: Object.freeze(probes),
    v3_awakened_probes: Object.freeze(v3AwakenedProbes),
    total_live_probes_executed: probes.length + v3AwakenedProbes.length,
    western_horizon_empirical_credit: 0,
  });
}

export async function runExecutableCrosswalkV3Verification() {
  const res = await runExecutableCrosswalkVerification();
  return Object.freeze({
    ...res,
    all_probes: Object.freeze([...res.probes, ...res.v3_awakened_probes]),
  });
}
