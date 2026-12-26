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

export const ESTATE_CROSSWALK_SCHEMA = 'td613.hma.estate-capability-crosswalk/v2';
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
    source_files: Object.freeze(['app/engine/aperture-v32-typed-epistemic-deficit.js', 'app/engine/aperture-v31-temporal-tomography.js', 'app/engine/td613-aperture.js', 'APERTURE.md']),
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
    source_files: Object.freeze(['app/engine/dollhouse-atlas-relational-custody.js', 'app/engine/atlas-mathematical-engine.js', 'ATLAS.md']),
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
    counterexamples_and_limits: 'EXCAVATED DEFECT (preserved untouched outside HMA scope): dollhouse-pedagogue-dromological.js:147-156 Route 4 dispatches value.gestures||value.task into compilePedagogueGestureConsequenceAudit which rejects extra keys with TypeError and returns .classification rather than .verdict.',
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
    counterexamples_and_limits: 'EXCAVATED LIMITATION: harbor.js buildLedgerRow emits literal placeholder receipt_hash ("sha256:" + eventId), not SHA-256; v2 badge uses FNV-1a64 while v3 uses SHA-256.',
    transfer_class: TRANSFER_CLASSES.ADAPTER,
    proposed_hma_use: 'Advisory routing posture in Room 5 Return Chamber without relying on harbor.js placeholder hashes (HMA uses real SHA-256 digests).',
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
    source_files: Object.freeze(['app/engine/dollhouse-claim-ceilings.js', 'docs/research/2026-09-28-loom-gate-golden-egg/03-GOLDEN-EGG-EMPIRICAL-CONTRACT.md']),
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

  // 3. Atlas relational custody & holonomy parity probe
  const atlasParity = auditAtlasHolonomyHistoryParity(
    { endpoint: 'EVM_0', winding_number: 0 },
    { endpoint: 'EVM_0', winding_number: 2 },
  );
  const atlasRel = classifyAtlasRelationIdentity(['E', 'N'], ['N', 'E']);
  const canonEq = canonicalSerialize({ a: 1 }) !== canonicalSerialize('{"a":1}');
  probes.push(Object.freeze({
    id: 'atlas-relational-custody',
    passed: atlasParity.disposition === 'HOLD_DISTINCT_HISTORY_NOT_ERASED'
      && atlasRel.relation === 'MIRROR_MATES'
      && canonEq === true,
    witness: { parity_disposition: atlasParity.disposition, relation: atlasRel.relation },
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

  return Object.freeze({
    schema: ESTATE_CROSSWALK_SCHEMA,
    baseline_main_commit: BASELINE_MAIN_COMMIT,
    frozen_v21_commit: FROZEN_V21_COMMIT,
    subsystem_count: TD613_ESTATE_CROSSWALK.length,
    all_executable_probes_passed: probes.every((p) => p.passed),
    probes: Object.freeze(probes),
    western_horizon_empirical_credit: 0,
  });
}
