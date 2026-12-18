// Four-Language ? Bridge Glossary, 24-Coordinate Sight-Scope Dictionary,
// and PR #1852 NOW / WHY / EXACT Contrasts for Recon Salon Observatory.

export const OBSERVATORY_ROOMS = Object.freeze([
  {
    id: 'play',
    plainLabel: '1. Play Salon',
    formalLabel: '1. Play Salon (Drills · Arena · Pinned Duet)',
    summary: 'Calibrate your structural eye in 10 solo puzzles, run blind Human-vs-Human or Counterparty-Prior duels, and verify signed ECDSA receipts.',
  },
  {
    id: 'spyglass',
    plainLabel: '2. Spyglass 🎯',
    formalLabel: '2. Spyglass 🎯 (Aperture v3.3-α · Dual Recon · Stemma · Shield)',
    summary: 'Inspect a message’s 24-axis structural fingerprint, test input & withheld-output reconstruction, scan transitive provenance triplets, and harden drafts with 32-byte Shamir cells.',
  },
  {
    id: 'beacon',
    plainLabel: '3. Beacon',
    formalLabel: '3. Beacon (Rupture Clocks · Phase-Switch · Survival)',
    summary: 'Track dated releases on explicit time clocks, map epistemic harms into positive survival capacities, and lock active targets straight into Spyglass.',
  },
  {
    id: 'bench',
    plainLabel: '4. Lab Bench',
    formalLabel: '4. Lab Bench (Planes I–V · FADT · Observer · Exact K₁)',
    summary: 'Run V3 Five-Plane compositions with full 6/6 ATLAS-05 context, multi-epoch Moiré/Loschmidt traces, 430-state FADT order traps, black-box inversion, and exact BigInt algebra.',
  },
  {
    id: 'bridge',
    plainLabel: '5. Bridge & Archive',
    formalLabel: '5. Bridge & Archive (Harbor/Loom Packets · V2.1 Frozen Chambers)',
    summary: 'Exchange Symbiotic Safe Harbor / Portable Loom / Hush contracts behind a Pre-Egress OPSEC firewall, alongside the unmodified frozen V2.1 7-chamber archive.',
  },
]);

export const FOUR_LANGUAGE_BRIDGE = Object.freeze([
  {
    id: 'sight-scope',
    room: 'spyglass',
    title: '24-Axis Sight-Scope & Structural Fingerprint',
    plain: 'A ruler with 24 transparent structural measurements (clause depth, punctuation cadence, relational links, rare notation) — NOT an AI-detector score or identity verdict.',
    semiotics: 'Separates durable syntagmatic / relational invariants (how causes bind effects) from superficial lexical register polishing.',
    infosec: 'Reveals which structural features survive aggressive paraphrasing vs which features wash out, without leaking raw secret text.',
    math: 'Feature map φ: Text → ℝ²⁴ benchmarked under bounded finite-difference perturbations T_k (DEV set only; Gate-F held-out set isolated).',
  },
  {
    id: 'dual-recon',
    room: 'spyglass',
    title: 'Dual Reconstruction (Lane 1 Input X vs. Lane 2 Output Z)',
    plain: 'Two opposite questions: (1) Given a polished summary Z, what raw causal structure X likely stood behind it? (2) Given sparse outputs, what black-box rule generated Z?',
    semiotics: 'Lane 1 performs antecedent stemmatics (copy vs antecedent); Lane 2 reconstructs the hidden generating grammar from boundary constraints.',
    infosec: 'Maintains DEF-08 quarantine: any reconstructed draft earns 0 echo credit and stays strictly separated from verified evidence.',
    math: 'Lane 1: Open-candidate Ψ(Z | B) with observed_echo_credit = 0. Lane 2: Functional quotient observer(rows, probes) + blind poset tomography.',
  },
  {
    id: 'quantum-eraser',
    room: 'spyglass',
    title: 'Post-Selection ("Quantum Eraser") Lens',
    plain: 'Checks whether two texts that look muddled together suddenly snap into distinct patterns once you sort them by a declared context tag (genre, date, channel).',
    semiotics: 'Tests whether apparent interpretive cancellation is actually an artifact of pooling distinct pragmatic registers.',
    infosec: 'Detects conditional leakage that vanishes under global statistics but re-emerges when conditioned on public channel metadata.',
    math: 'Evaluates dispersion reduction across declared partition fibers F_b without fabricating uncollected conditioning labels.',
  },
  {
    id: 'counterparty-aperture',
    room: 'play',
    title: 'Counterparty Aperture & Prior-B Profiler',
    plain: 'Looks at the sequence of questions another reader or channel asks you, to see which topics their lens resolves sharply and which stay in their blind spot.',
    semiotics: 'Inverts observation: treats the interrogator’s questionnaire as a diagnostic frame revealing their presuppositions (Prior B).',
    infosec: 'Audits what an external auditor or adversary can actually algebraically solve versus what lies in the kernel nullspace.',
    math: 'Applies Aperture v3.3-alpha Hestenes–Jacobi SVD + 5-way SPD covariance gate to counterparty query matrix A; fails closed on UNDECLARED geometry.',
  },
  {
    id: 'aperture-calibration',
    room: 'spyglass',
    title: 'Aperture v3.3-alpha Strict Calibration',
    plain: 'Checks whether a matrix of probes actually separates hidden variables cleanly or collapses from bad scaling or missing uncertainty declarations.',
    semiotics: 'Distinguishes real absence of resolution from uncalibrated noise so neither analyst mistakes ignorance for neutrality.',
    infosec: 'Fail-closed guard: omitting covariance or uncertainty_status emits UNDECLARED_OPERATOR_GEOMETRY / ABSTAIN instead of faking an identity matrix.',
    math: 'Scale-safe Hestenes–Jacobi SVD + 5-way SPD Cholesky/Jacobi validator; replay stability remains HELD_NOT_YET_WITNESSED.',
  },
  {
    id: 'pinch-b-amp',
    room: 'spyglass',
    title: 'G4 × G5 Pinch & 32-Byte Shamir Cell',
    plain: 'Even if a single redacted memo hides cleanly (97.87%), posting a second version or sharing outside context can pinch identity down to 1 possibility (0.00%). The 32-byte cell splits a hash across 6 seats so 1 corrupt seat heals cleanly, while 2 corrupt seats halt without blaming anyone.',
    semiotics: 'Cross-context compositional collision: two individually innocent paraphrases uniquely intersect on their hidden referent.',
    infosec: 'S4 normalization audit + Mask-Fatigue drift + bounded-distance U_{3,6} over F_257 protecting full 32-byte SHA-256 commitments.',
    math: 'Intersection |F_{G4}(c_1) ∩ F_{G5}(c_2)| ≤ 1; Reed–Solomon / Shamir U_{3,6}(F_257) with d_min = 4 (1-error correct, >=2 hold).',
  },
  {
    id: 'beacon-phase',
    room: 'beacon',
    title: 'Honest Rupture Clocks & Safe Harbor Phase-Switch',
    plain: 'Timeline of when a public record claims something is finished versus whether the underlying issue is still open. Missing dates never invent a fake "0.5" clock.',
    semiotics: 'Tracks temporal discrepancy between institutional settlement claims and persistent testimonial / operational rupture.',
    infosec: 'Models arrival competition (early protective awareness vs recapture pressure) and converts 5 harms into 6 survival capacities.',
    math: 'closure = null -> CLOSURE_UNDECLARED; Stage-5 CTMC survival matrix exp(QT); H_E vs R_c yields Δ_Morpheus = H_E - R_c.',
  },
  {
    id: 'symbiotic-packets',
    room: 'bridge',
    title: 'Symbiotic 3-Seat Packets & Pre-Egress Firewall',
    plain: 'Lets Safe Harbor provenance packets, Portable Loom blind challenges, and Hush provider contracts validate one another while refusing to export your raw drafts by default.',
    semiotics: 'Separates public attestation from sealed private text so collaborators verify structure without surrendering authorship custody.',
    infosec: 'Enforces raw_text_exported: false by default, blocks localhost/cloud leaks (PII, SHI#, OS paths), and isolates DEF-08 model hypotheses.',
    math: 'Canonical JSON + dual SHA-256 replay + Hush Phase-6 relational comparison + Loom 6-bench invariance invariants.',
  },
]);

export const SIGHT_COORDINATE_DESCRIPTIONS = Object.freeze({
  lexical_selection: 'Vocabulary diversity & rare/function word balance',
  punctuation: 'Semicolons, dashes, parentheses & terminal rhythm',
  orthography: 'Capitalization, hyphenation & numeric token cadence',
  syntax: 'Subordinate clause depth & modifier branching',
  register: 'Compression, hedging & impersonal scaffolding',
  discourse: 'Connective transitions, causal signposts & framing',
  unicode_representational: 'Normalization boundaries & delimiter structure',
  relational_structure: 'Directed subject–predicate–object dependency invariants',
});

export const PEDAGOGUE_CONTRAST_CARDS = Object.freeze([
  {
    id: 'key-versus-slip',
    title: 'Observation Budget vs. Ambiguity',
    now: 'Each check spends one observation step.',
    why: 'A well-chosen second check resolves ambiguity cleanly.',
    exact: 'An overlapping slip leaves four indistinguishable worlds with zero remaining budget to separate them.',
  },
  {
    id: 'finding-versus-reveal',
    title: 'Hypothesis vs. Revealed Custody',
    now: 'Lock a hypothesis first, or reveal the answer directly.',
    why: 'Revealing skips blind discrimination and exposes the ground truth.',
    exact: 'Verified receipts strictly record whether a run was guided, assisted, independent, or revealed.',
  },
  {
    id: 'receipt-versus-custody',
    title: 'Local Receipt vs. Hidden Custody',
    now: 'Inspect previous turns before sealing a case packet.',
    why: 'A local SHA-256 receipt binds visible computation history.',
    exact: 'Local verification never independently witnesses hidden external custody or grants empirical authority.',
  },
]);
