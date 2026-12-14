/**
 * TD613 Wild Field — Reconstruction Laboratory (V2.1)
 * Local Operator Interface Controller
 *
 * Strictly executes the real ESM engine modules from ../../engine/reconstruction-lab/index.js
 * directly in the browser. Zero fabricated telemetry, zero animations substituting for data.
 *
 * V2.1 Restitution:
 *  - Displays separated canonical_scientific_sha256 and execution_receipt_sha256 (DEF-01).
 *  - Adds Open-Candidate Property Reconstruction Psi(X) & V2.1 Campaign live tab (DEF-09).
 *  - Labels built-in Salon walkthrough strictly DEMO_SYNTHETIC_WALKTHROUGH (DEF-06).
 *  - Adds External Salon Packet Import & Fail-Closed Cryptographic Verifier (DEF-04, DEF-07B).
 *  - Includes Graded Hush Perturbation Ladder (G0..G6) with repaired source_residue_risk (DEF-03, DEF-12).
 *  - Surfaces Raw-Text Relational Philology & Read-Only Holonomy Loom channel audit (DEF-13).
 */

import {
  RECONSTRUCTION_LAB_VERSION,
  DEV_PERTURBATION_OPERATORS,
  HELD_OUT_NOVEL_PERTURBATIONS,
  V21_GRADED_PERTURBATION_LADDER,
  DEFAULT_CALIBRATION_CORPUS,
  EXPERIMENTAL_ESTATES,
  SALON_LIFECYCLE_STATES,
  SALON_PACKET_SCHEMA,
  createAuthenticatedParticipantIdentity,
  runFullQualificationSuite,
  runV21QualificationCampaign,
  runFiniteWorldGuardrailBattery,
  measureFinitePerturbationDisplacement,
  evaluateIndependentTransformationUtility,
  runPhilologicalSightSetting,
  runAnisotropicVisibilityExperiment,
  runContractionVsErasureExperiment,
  runPhilologicalDecouplingSuite,
  runRelationalChallengeControls,
  runLoomRelationalChannelAudit,
  runAdversarialEpistemologyBattery,
  runRuptureDiscriminationSuite,
  createSalonChallengeDraft,
  commitSalonChallenge,
  admitSalonObservation,
  commitSalonReconstruction,
  revealSalonGroundTruth,
  scoreSalonChallenge,
  transitionSalonTerminal,
  auditSalonBlindEligibility,
  exportSalonPacketJson,
  verifySalonPacketIntegrity,
  importAndVerifySalonPacketJson,
  runHybridPhilologicalReconstructor,
  runNaiveStylometricBaselineSolver,
  buildOpenCandidateMatchedExperiments,
  runOpenCandidatePropertyReconstructor,
  evaluateOpenCandidateReconstruction,
} from '../../engine/reconstruction-lab/index.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function statusPillClass(status) {
  if (status === 'INFERENTIALLY_RECOVERED') return 'pill-pass';
  if (status === 'SET_VALUED_AMBIGUOUS') return 'pill-warn';
  if (status === 'DIRECTLY_OBSERVED') return 'pill-info';
  return 'pill-neutral';
}

// Tab switching with keyboard & ARIA state sync
const tabs = [...document.querySelectorAll('.tab')];
const panels = [...document.querySelectorAll('.panel')];
tabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    tabs.forEach((t) => {
      const active = t.dataset.tab === target;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    panels.forEach((p) => {
      const active = p.id === `tab-${target}`;
      p.classList.toggle('active', active);
      p.hidden = !active;
    });
  });
});

// Populate Open-Candidate Experiment selector
const openExpSelect = document.getElementById('open-exp-select');
const openExperiments = buildOpenCandidateMatchedExperiments();
openExperiments.forEach((exp) => {
  const opt = document.createElement('option');
  opt.value = exp.id;
  opt.textContent = `${exp.id} — ${exp.description.slice(0, 92)}`;
  openExpSelect.appendChild(opt);
});

// Populate Hush perturbation selector (graded V2.1 ladder + calibration + held-out clearly labeled)
const opSelect = document.getElementById('hush-operator-select');
const allOps = [
  ...V21_GRADED_PERTURBATION_LADDER,
  ...DEV_PERTURBATION_OPERATORS,
  ...HELD_OUT_NOVEL_PERTURBATIONS,
];
allOps.forEach((op) => {
  const opt = document.createElement('option');
  opt.value = op.id;
  const prov = op.provenance_class || op.estate || 'OPERATOR';
  opt.textContent = `[${prov}] ${op.id}`;
  opSelect.appendChild(opt);
});

// 1. Gates A-H (Dual-Digest Restitution)
document.getElementById('btn-run-gates').addEventListener('click', async () => {
  const banner = document.getElementById('gates-status-banner');
  const grid = document.getElementById('gates-grid');
  const ceBox = document.getElementById('counterexamples-box');
  const ceList = document.getElementById('counterexamples-list');
  banner.textContent = 'Running live Gates A–H qualification suite...';
  grid.innerHTML = '';

  const rep = await runFullQualificationSuite({ seed: 6132026 });
  const st = rep.scientific_qualification_status;
  banner.innerHTML = `Controlled Gates: <strong>${st.gates_passed_count}/${st.gates_total_count}</strong> | Open-World Empirical: <strong>${esc(st.open_world_empirical_status)}</strong> | Western Horizon: <strong>${esc(st.western_horizon_status)}</strong><br>Canonical Scientific SHA-256: <code>${esc(rep.canonical_scientific_sha256.slice(0, 20))}…</code> | Execution Receipt SHA-256: <code>${esc(rep.execution_receipt_sha256.slice(0, 20))}…</code> (${rep.elapsed_ms} ms)`;

  for (const g of rep.gates) {
    const card = document.createElement('article');
    card.className = `card ${g.passed ? 'pass' : 'fail'}`;
    card.innerHTML = `
      <div class="card-title">
        <span>${esc(g.gate)}</span>
        <span class="pill ${g.passed ? 'pill-pass' : 'pill-fail'}">${g.passed ? 'PASS' : 'FAIL'}</span>
      </div>
      <p class="muted">${esc(g.summary)}</p>
    `;
    grid.appendChild(card);
  }

  ceBox.classList.remove('hidden');
  ceList.innerHTML = rep.documented_counterexamples
    .map((ce) => `<li><strong>${esc(ce.id)}:</strong> ${esc(ce.finding)}</li>`)
    .join('');
});

// 2. Open-Candidate Property Reconstruction Psi(X) & V2.1 Campaign
document.getElementById('btn-run-open-exp').addEventListener('click', async () => {
  const out = document.getElementById('open-v21-output');
  const exp = openExperiments.find((e) => e.id === openExpSelect.value) || openExperiments[0];
  const receipt = await runOpenCandidatePropertyReconstructor({
    observationZ: exp.observation_Z,
    authorizedSideInfoB: exp.authorized_side_info_B,
    requestedProperties: exp.requested_properties,
  });
  const ev = evaluateOpenCandidateReconstruction(receipt, exp.ground_truth);
  const allCoords = Object.values(receipt.candidate_reconstruction.psi).flat();
  const coordRows = allCoords.map((c) => `
    <tr>
      <td>${esc(c.family)}</td>
      <td><code>${esc(c.property_key)}</code></td>
      <td><span class="pill ${statusPillClass(c.epistemic_status)}">${esc(c.epistemic_status)}${c.epistemic_status === 'DIRECTLY_OBSERVED' ? ' (0 CREDIT)' : ''}</span></td>
      <td>${c.value !== null ? esc(JSON.stringify(c.value)) : (c.compatible_alternatives.length ? esc(c.compatible_alternatives.join(' | ')) : '—')}</td>
      <td>${esc(c.rationale)}</td>
    </tr>
  `).join('');

  out.innerHTML = `
    <div class="notice">
      Experiment: <strong>${esc(exp.id)}</strong> | Operation: <strong>${esc(receipt.operation_class)}</strong> | Candidate Pool Used: <strong>FALSE</strong> |
      Observed Echo Credit: <strong>0</strong> (echoes=${ev.observed_echo_count}) |
      Supported Inferential Recovery: <strong>${ev.supported_inferential_recovery_rate !== null ? `${(ev.supported_inferential_recovery_rate * 100).toFixed(1)}%` : 'N/A'}</strong> |
      Appropriate Uncertainty: <strong>${ev.appropriate_uncertainty_rate !== null ? `${(ev.appropriate_uncertainty_rate * 100).toFixed(1)}%` : 'N/A'}</strong> |
      False Reconstructions: <strong>${ev.false_reconstruction_count}</strong>
    </div>
    <h3>Admitted Observation Z</h3>
    <pre>${esc(exp.observation_Z.transformed_text)}</pre>
    <h3>Typed Property Vector Ψ(X)</h3>
    <table>
      <thead><tr><th>Family</th><th>Property</th><th>Epistemic Status</th><th>Value / Compatible Set</th><th>Rationale</th></tr></thead>
      <tbody>${coordRows}</tbody>
    </table>
  `;
});

document.getElementById('btn-run-v21-campaign').addEventListener('click', async () => {
  const out = document.getElementById('open-v21-output');
  out.innerHTML = '<div class="notice">Executing custody-enforced V2.1 Qualification Campaign (270 custody sessions + Open-Candidate lane + Mock 3-Arm Frontier + Latifa Inquiry Reserve)...</div>';
  const rep = await runV21QualificationCampaign({ seed: 6132026 });
  const st = rep.scientific_claim_status;
  const solverRows = Object.entries(rep.comparable_closed_baselines).map(([id, m]) => `
    <tr>
      <td>${esc(id)}</td>
      <td>${(m.exact_decision_accuracy * 100).toFixed(2)}% (${m.exact_hits}/${m.trial_count})</td>
      <td>${m.brier_score_multiclass}</td>
      <td>[${m.trial_exact_clopper_pearson_ci.lower}, ${m.trial_exact_clopper_pearson_ci.upper}]</td>
    </tr>
  `).join('');
  const armSummary = rep.frontier_three_arm_mock_comparison.summary;
  out.innerHTML = `
    <div class="notice">
      V2.1 Checks: <strong>${st.campaign_engineering_checks_passed ? 'ALL PASSED' : 'FAILED'}</strong> |
      Custody Sessions Verified: <strong>${rep.custody_enforcement_summary.custody_sessions_verified}/${rep.custody_enforcement_summary.custody_sessions_executed}</strong> |
      External Blind Credit: <strong>${esc(st.fresh_external_blind_qualification_status)}</strong> |
      Aperture Hold: <strong>${esc(st.canonical_aperture_replay_stability)}</strong><br>
      Canonical Scientific SHA-256: <code>${esc(rep.canonical_scientific_sha256.slice(0, 24))}…</code> |
      Execution Receipt SHA-256: <code>${esc(rep.execution_receipt_sha256.slice(0, 24))}…</code> (${rep.elapsed_ms} ms)
    </div>
    <h3>Comparable Closed-Candidate Baselines (Hard Same-Domain × 5 Nontrivial Grades)</h3>
    <table>
      <thead><tr><th>Solver</th><th>Exact Decision Accuracy</th><th>Multiclass Brier</th><th>95% Clopper–Pearson CI</th></tr></thead>
      <tbody>${solverRows}</tbody>
    </table>
    <h3>Local Mock 3-Arm Frontier Comparison (Hosted API Strictly HELD)</h3>
    <div class="notice">
      Arm A Deterministic: <strong>${armSummary.arm_A_deterministic.correct_decisions}/${armSummary.arm_A_deterministic.total_cases}</strong> (false=${armSummary.arm_A_deterministic.unsupported_false_claims}) |
      Arm B Mock Frontier-Only: <strong>${armSummary.arm_B_frontier_only_mock.correct_decisions}/${armSummary.arm_B_frontier_only_mock.total_cases}</strong> (false=${armSummary.arm_B_frontier_only_mock.unsupported_false_claims}) |
      Arm C Hybrid Mock: <strong>${armSummary.arm_C_hybrid_mock.correct_decisions}/${armSummary.arm_C_hybrid_mock.total_cases}</strong> (vetoes=${armSummary.arm_C_hybrid_mock.vetoes_applied}, raw errors preserved=${armSummary.arm_C_hybrid_mock.all_raw_errors_preserved_separately})
    </div>
    <h3>Preserved Closed-Candidate Failures (${rep.preserved_failures_and_counterexamples.length})</h3>
    <pre>${esc(JSON.stringify(rep.preserved_failures_and_counterexamples, null, 2))}</pre>
  `;
});

// 3. Finite Worlds & S3 Lag
document.getElementById('btn-run-finite').addEventListener('click', () => {
  const out = document.getElementById('finite-output');
  const fw = runFiniteWorldGuardrailBattery();
  const s3 = fw.s3_schedule_state_atlas;
  const rows = fw.assertions.map((a) => `
    <tr>
      <td>${esc(a.id)}</td>
      <td><span class="pill ${a.passed ? 'pill-pass' : 'pill-fail'}">${a.passed ? 'VERIFIED' : 'FAILED'}</span></td>
      <td>${esc(a.name)}</td>
    </tr>
  `).join('');

  const s3Rows = s3.schedules.map((s) => `
    <tr>
      <td>${esc(s.schedule)}</td>
      <td>${s.determinant}</td>
      <td>${s.unimodular_invertible ? 'YES' : 'NO'}</td>
      <td>[${s.prefix_ranks.join(', ')}]</td>
      <td>${s.tau_state ?? 'NON_IDENTIFIABLE'}</td>
    </tr>
  `).join('');

  out.innerHTML = `
    <div class="notice">Finite-World Guardrails: <strong>${fw.passed_count}/${fw.total_count}</strong> | Western Horizon Twin DPI: <strong>${fw.dpi_checks.western_horizon_twin.passed ? 'HOLD (I=0)' : 'FAIL'}</strong></div>
    <table>
      <thead><tr><th>ID</th><th>Status</th><th>Epistemic Guardrail</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <h3>S₃ Schedule–State Identifiability Lag (τ_schedule = ${s3.tau_schedule} &lt; τ_state = ${s3.tau_state_on_unimodular}; 6 obs matrices vs ${s3.distinct_terminal_holonomies} terminal holonomies)</h3>
    <table>
      <thead><tr><th>Schedule</th><th>det O(π)</th><th>Invertible</th><th>Prefix Ranks (k=1,2,3)</th><th>τ_state</th></tr></thead>
      <tbody>${s3Rows}</tbody>
    </table>
  `;
});

// 4. Hush Perturbation Δφ_T(x) & Repaired Source Residue
document.getElementById('btn-run-hush').addEventListener('click', () => {
  const out = document.getElementById('hush-output');
  const src = document.getElementById('hush-source-input').value;
  const op = allOps.find((o) => o.id === opSelect.value) || allOps[0];
  const lits = ['2026-04-12', 'CASE-4401', 'Docket 44B'].filter((l) => src.includes(l));
  const tx = op.apply(src, lits);
  const disp = measureFinitePerturbationDisplacement({
    sourceText: src,
    transformedText: tx,
    perturbationId: op.id,
    intendedFamilies: op.intended_families || [],
    protectedLiterals: lits,
  });
  const util = evaluateIndependentTransformationUtility({ text: src, protectedLiterals: lits }, tx);
  const topCoords = Object.entries(disp.delta_by_id)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .slice(0, 8)
    .map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v >= 0 ? '+' : ''}${v}</td></tr>`)
    .join('');

  out.innerHTML = `
    <div class="notice">
      Operator: <strong>${esc(op.id)}</strong> | Provenance: <strong>${esc(op.provenance_class || 'UNDECLARED')}</strong> | ||Δφ||₂ = <strong>${disp.norms.l2}</strong> |
      Displacement Gate: <span class="pill ${disp.displacement_verified ? 'pill-pass' : 'pill-warn'}">${disp.displacement_verified ? 'VERIFIED' : 'BELOW FLOOR'}</span> |
      Repaired Source Residue Risk: <strong>${disp.source_residue_risk}</strong> (${esc(disp.source_residue_status)})<br>
      Independent Utility — Op IDs: <strong>${util.operational_identifier_preservation}</strong> | Concepts: <strong>${util.propositional_concept_preservation}</strong> | Polarity: <strong>${util.polarity_preservation}</strong> | Readability: <strong>${util.human_actionability_readability}</strong>
    </div>
    <h3>Transformed Surface T(x)</h3>
    <pre>${esc(tx)}</pre>
    <h3>Top Displaced Coordinates Δφ_T(x)</h3>
    <table><thead><tr><th>Coordinate</th><th>Signed Δφ</th></tr></thead><tbody>${topCoords}</tbody></table>
  `;
});

document.getElementById('btn-run-sight').addEventListener('click', async () => {
  const out = document.getElementById('hush-output');
  const res = await runPhilologicalSightSetting(DEFAULT_CALIBRATION_CORPUS);
  const rows = res.operator_reports.map((r) => `
    <tr>
      <td>${esc(r.operator_id)}</td>
      <td>${r.test_retest_deterministic ? 'YES' : 'NO'}</td>
      <td>${r.mean_l2_displacement}</td>
      <td>${r.verified_displacement_rate}</td>
      <td>${r.mean_specificity_ratio}</td>
    </tr>
  `).join('');
  out.innerHTML = `
    <div class="notice">
      Canonical Hush Bit-Identical Non-Interference: <strong>${res.canonical_hush_non_interference.preserved_bit_identical}</strong> |
      Cross-Family Coupled Pairs (|r|≥0.70): <strong>${res.cross_coordinate_interference.cross_family_interference_count}</strong> |
      Genre Confound Warning: <strong>${res.genre_topic_confounding.genre_confound_warning}</strong>
    </div>
    <table>
      <thead><tr><th>Operator</th><th>Deterministic</th><th>Mean ||Δφ||₂</th><th>Verified Gate Rate</th><th>Specificity</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  `;
});

// 5. Information Geometry
document.getElementById('btn-run-geometry').addEventListener('click', () => {
  const out = document.getElementById('geometry-output');
  const aniso = runAnisotropicVisibilityExperiment();
  const cve = runContractionVsErasureExperiment();
  out.innerHTML = `
    <div class="notice">
      Anisotropic Concealment Proven: <strong>${aniso.unconstrained_projection.aggregate_conceals_catastrophic_failure}</strong>
      (Aggregate Retained: ${(aniso.unconstrained_projection.aggregate_variance_retained * 100).toFixed(2)}% vs Protected Coord #3: 0.00%) |
      Contraction ≠ Erasure Proven: <strong>${cve.contraction_does_not_entail_erasure_proven}</strong>
    </div>
    <h3>Anisotropic Visibility &amp; Rate-Distortion Water-Filling</h3>
    <pre>${esc(JSON.stringify(aniso, null, 2))}</pre>
    <h3>Invertible Contraction vs Genuine Lossy Projection</h3>
    <pre>${esc(JSON.stringify(cve, null, 2))}</pre>
  `;
});

// 6. Philology, Loom & Rupture
document.getElementById('btn-run-adversarial').addEventListener('click', () => {
  const out = document.getElementById('adversarial-output');
  const adv = runAdversarialEpistemologyBattery();
  const phil = runPhilologicalDecouplingSuite();
  const rel = runRelationalChallengeControls();
  const loom = runLoomRelationalChannelAudit();
  const rup = runRuptureDiscriminationSuite();
  const advRows = adv.challenges.map((c) => `
    <tr><td>${esc(c.id)}</td><td><span class="pill ${c.passed ? 'pill-pass' : 'pill-fail'}">${c.passed ? 'PASS' : 'FAIL'}</span></td><td>${esc(c.detail)}</td></tr>
  `).join('');
  const rupRows = rup.cases.map((c) => `
    <tr><td>${esc(c.substrate)}</td><td>${esc(c.expected)}</td><td>${esc(c.observed)}</td><td><span class="pill ${c.matched ? 'pill-pass' : 'pill-fail'}">${c.matched ? 'MATCH' : 'MISS'}</span></td></tr>
  `).join('');
  out.innerHTML = `
    <div class="notice">
      Adversarial Epistemology: <strong>${adv.passed_count}/${adv.total_count}</strong> |
      Symbolic Philology DAG: <strong>${phil.dag_verification.all_passed ? 'PASS' : 'FAIL'}</strong> |
      Raw Relational Controls (Wording-Changed + Flipped): <strong>${rel.wording_changed_relation_preserved.all_passed && rel.surface_similar_relation_flipped.all_passed ? 'PASS' : 'FAIL'}</strong> |
      Read-Only Loom Audit: <strong>${loom.control_lex_bag_only_bits}/${loom.secret_entropy_bits} bits (lex only) vs ${loom.control_full_relational_bits}/${loom.secret_entropy_bits} bits (full)</strong> |
      Rupture: <strong>${rup.passed_count}/${rup.total_count}</strong>
    </div>
    <h3>Read-Only Holonomy Loom Finite-Channel Audit (Zero Mutation to Canonical Loom)</h3>
    <pre>${esc(JSON.stringify(loom, null, 2))}</pre>
    <h3>10 Adversarial Epistemology Traps</h3>
    <table><thead><tr><th>Challenge</th><th>Status</th><th>Finding</th></tr></thead><tbody>${advRows}</tbody></table>
    <h3>Controlled 8-Class Rupture &amp; Residual Discrimination</h3>
    <table><thead><tr><th>Substrate</th><th>Expected</th><th>Observed</th><th>Match</th></tr></thead><tbody>${rupRows}</tbody></table>
  `;
});

// 7. Reciprocal Salon & External Packet Verifier (DEF-04, DEF-05, DEF-06, DEF-07B)
async function buildSignedDemoSalonBundle() {
  const tawanna = await createAuthenticatedParticipantIdentity('Tawanna');
  const atilla = await createAuthenticatedParticipantIdentity('Atilla');
  const omalley = await createAuthenticatedParticipantIdentity("O'Malley");
  const src = DEFAULT_CALIBRATION_CORPUS[0];
  const pool = DEFAULT_CALIBRATION_CORPUS.map((p) => ({ id: p.id, text: p.text }));

  const draft = createSalonChallengeDraft({
    challengeId: 'SALON-UI-DEMO-01',
    estate: EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH,
    authorCollaborator: 'Tawanna',
    custodianCollaborator: 'Tawanna',
    targetProperty: 'input_content',
    methodologyNotes: 'DEMO ONLY: synthetic browser walkthrough (zero blind qualification credit).',
  });
  const {
    packet: committed,
    custodianOpeningSecret,
    parametersOpeningSecret,
    custodianLocalVaultEnvelope,
  } = await commitSalonChallenge(draft, {
    groundTruthPayload: { source_id: src.id },
    experimentalParameters: { pool_size: pool.length },
    permittedEvidenceManifest: ['transformed_text_only'],
    custodianPrivateKeyJwk: tawanna.privateKeyLocalOnly.private_key_jwk,
  });
  const admitted = await admitSalonObservation(committed, {
    apertureController: 'Atilla',
    observationZ: {
      transformed_text: DEV_PERTURBATION_OPERATORS[1].apply(src.text, src.protectedLiterals),
    },
    aperturePrivateKeyJwk: atilla.privateKeyLocalOnly.private_key_jwk,
  });
  const recOMalley = await runHybridPhilologicalReconstructor({
    observedText: admitted.admitted_packet.observation_Z.transformed_text,
    candidatePool: pool,
    targetProperty: 'input_content',
  });
  const recAtilla = await runNaiveStylometricBaselineSolver({
    observedText: admitted.admitted_packet.observation_Z.transformed_text,
    candidatePool: pool,
    targetProperty: 'input_content',
  });
  let pkt = await commitSalonReconstruction(admitted, {
    collaboratorId: "O'Malley",
    methodologyDescriptor: 'hybrid-philological-anchor',
    apparatusRevision: RECONSTRUCTION_LAB_VERSION,
    candidateReceipt: recOMalley,
    operatorPrivateKeyJwk: omalley.privateKeyLocalOnly.private_key_jwk,
  });
  pkt = await commitSalonReconstruction(pkt, {
    collaboratorId: 'Atilla',
    methodologyDescriptor: 'baseline-naive-stylometric',
    apparatusRevision: RECONSTRUCTION_LAB_VERSION,
    candidateReceipt: recAtilla,
    operatorPrivateKeyJwk: atilla.privateKeyLocalOnly.private_key_jwk,
  });
  const preElig = auditSalonBlindEligibility(pkt);
  const revealed = await revealSalonGroundTruth(pkt, {
    groundTruthPayload: { source_id: src.id },
    saltHex: custodianOpeningSecret.saltHex,
    parametersPayload: custodianLocalVaultEnvelope.parameters_payload,
    parametersSaltHex: parametersOpeningSecret.saltHex,
  });
  const postElig = auditSalonBlindEligibility(revealed);
  const scored = scoreSalonChallenge(revealed, {
    evaluatorId: 'Tawanna',
    scorerFn: ({ groundTruth, submission }) => ({
      matched: submission.committed_receipt.candidate_reconstruction === groundTruth.source_id,
      recovery_mode: submission.committed_receipt.recovery_mode,
    }),
  });
  const archived = transitionSalonTerminal(scored, SALON_LIFECYCLE_STATES.ARCHIVED, 'Archived after synthetic browser demo.');
  const trustedPublicKeys = {
    Tawanna: tawanna.publicIdentity.public_key_jwk,
    Atilla: atilla.publicIdentity.public_key_jwk,
    "O'Malley": omalley.publicIdentity.public_key_jwk,
  };
  return {
    archived,
    preElig,
    postElig,
    groundTruthSaltHex: custodianOpeningSecret.saltHex,
    parametersSaltHex: parametersOpeningSecret.saltHex,
    trustedPublicKeys,
  };
}

document.getElementById('btn-run-salon').addEventListener('click', async () => {
  const out = document.getElementById('salon-output');
  const { archived, preElig, postElig, groundTruthSaltHex, parametersSaltHex, trustedPublicKeys } = await buildSignedDemoSalonBundle();
  const integrity = await verifySalonPacketIntegrity(archived, {
    groundTruthSaltHex,
    parametersSaltHex,
    requireArchived: true,
    trustedPublicKeys,
  });
  out.innerHTML = `
    <div class="notice">
      <strong>DEMO ONLY (DEMO_SYNTHETIC_WALKTHROUGH — ZERO BLIND CREDIT)</strong> |
      Challenge: <strong>${esc(archived.challenge_id)}</strong> | Final State: <strong>${esc(archived.state)}</strong> |
      Integrity Verified: <span class="pill ${integrity.valid ? 'pill-pass' : 'pill-fail'}">${integrity.valid ? 'VERIFIED' : 'FAILED'}</span> (${integrity.cryptographic_checks_passed} checks, ${integrity.verified_signers.length} ECDSA P-256 signers) |
      Pre-Reveal Blind Eligible: <strong>${preElig.eligible_as_independent_blind_evidence}</strong> →
      Post-Reveal Blind Eligible: <strong>${postElig.eligible_as_independent_blind_evidence}</strong>
    </div>
    <h3>Lifecycle History, Cryptographic Verification &amp; Non-Ranking Collaborator Scores</h3>
    <pre>${esc(JSON.stringify({
      initial_estate: archived.initial_estate,
      is_demonstration_only: archived.is_demonstration_only,
      integrity_verification: integrity,
      scoring_records: archived.scoring_records,
      history: archived.history,
    }, null, 2))}</pre>
  `;
});

// External Packet Verifier controls (DEF-04 / DEF-07B)
const salonFileInput = document.getElementById('salon-file-input');
const salonPacketInput = document.getElementById('salon-packet-input');
const salonGtSaltInput = document.getElementById('salon-gt-salt');
const salonParamsSaltInput = document.getElementById('salon-params-salt');
const salonTrustedKeysInput = document.getElementById('salon-trusted-keys');
const salonRequireArchivedInput = document.getElementById('salon-require-archived');
const salonVerifyOutput = document.getElementById('salon-verify-output');

salonFileInput.addEventListener('change', async (ev) => {
  const file = ev.target.files?.[0];
  if (!file) return;
  salonPacketInput.value = await file.text();
});

document.getElementById('btn-load-valid-salon').addEventListener('click', async () => {
  const bundle = await buildSignedDemoSalonBundle();
  salonPacketInput.value = JSON.stringify(JSON.parse(exportSalonPacketJson(bundle.archived)), null, 2);
  salonGtSaltInput.value = bundle.groundTruthSaltHex;
  salonParamsSaltInput.value = bundle.parametersSaltHex;
  salonTrustedKeysInput.value = JSON.stringify(bundle.trustedPublicKeys);
  salonRequireArchivedInput.checked = true;
});

document.getElementById('btn-load-forged-salon').addEventListener('click', () => {
  const forged = {
    schema: SALON_PACKET_SCHEMA,
    challenge_id: 'FORGED-ARCHIVED-01',
    state: 'ARCHIVED',
    initial_estate: 'FRESH_COLLABORATOR',
    current_estate: 'FRESH_COLLABORATOR',
    blind_evidence_exhausted: false,
    commitments: {},
    history: [],
  };
  salonPacketInput.value = JSON.stringify(forged, null, 2);
  salonGtSaltInput.value = '';
  salonParamsSaltInput.value = '';
  salonTrustedKeysInput.value = '';
  salonRequireArchivedInput.checked = true;
});

document.getElementById('btn-verify-salon-packet').addEventListener('click', async () => {
  const raw = salonPacketInput.value.trim();
  if (!raw) {
    salonVerifyOutput.innerHTML = '<div class="notice">Paste or upload a Salon Packet JSON first.</div>';
    return;
  }
  let trustedPublicKeys = null;
  const keysRaw = salonTrustedKeysInput.value.trim();
  if (keysRaw) {
    try {
      trustedPublicKeys = JSON.parse(keysRaw);
    } catch (err) {
      salonVerifyOutput.innerHTML = `<div class="notice"><span class="pill pill-fail">REJECTED</span> Invalid Trusted Public Keys JSON: ${esc(err.message)}</div>`;
      return;
    }
  }
  const result = await importAndVerifySalonPacketJson(raw, {
    groundTruthSaltHex: salonGtSaltInput.value.trim() || null,
    parametersSaltHex: salonParamsSaltInput.value.trim() || null,
    requireArchived: salonRequireArchivedInput.checked,
    trustedPublicKeys,
  });
  const elig = result.packet ? auditSalonBlindEligibility(result.packet) : null;
  const v = result.verification;
  const errorList = v.errors.length
    ? `<h4>Fail-Closed Rejection Reasons (${v.error_count})</h4><ul class="evidence-list">${v.errors.map((e) => `<li><code>${esc(e)}</code></li>`).join('')}</ul>`
    : '';
  const warnList = v.warnings.length
    ? `<h4>Advisory Warnings</h4><ul class="evidence-list">${v.warnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>`
    : '';
  salonVerifyOutput.innerHTML = `
    <div class="notice">
      Verification Verdict: <span class="pill ${result.valid ? 'pill-pass' : 'pill-fail'}">${result.valid ? 'VERIFIED' : 'REJECTED_FAIL_CLOSED'}</span> |
      Challenge: <strong>${esc(v.challenge_id ?? 'INVALID')}</strong> |
      State: <strong>${esc(v.state ?? 'UNKNOWN')}</strong> |
      Estate: <code>${esc(v.initial_estate ?? 'UNKNOWN')} → ${esc(v.current_estate ?? 'UNKNOWN')}</code> |
      Crypto Checks Passed: <strong>${v.cryptographic_checks_passed}</strong> |
      Verified ECDSA Signers: <strong>${(v.verified_signers || []).length}</strong> |
      Blind Eligible: <strong>${elig ? elig.eligible_as_independent_blind_evidence : false}</strong>
    </div>
    ${errorList}
    ${warnList}
  `;
});
