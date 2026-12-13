/**
 * TD613 Wild Field — Reconstruction Laboratory (V2)
 * Local Operator Interface Controller
 *
 * Strictly executes the real ESM engine modules from ../../engine/reconstruction-lab/index.js
 * directly in the browser. Zero fabricated telemetry, zero animations substituting for data.
 */

import {
  DEV_PERTURBATION_OPERATORS,
  HELD_OUT_NOVEL_PERTURBATIONS,
  DEFAULT_CALIBRATION_CORPUS,
  EXPERIMENTAL_ESTATES,
  SALON_LIFECYCLE_STATES,
  runFullQualificationSuite,
  runFiniteWorldGuardrailBattery,
  measureFinitePerturbationDisplacement,
  runPhilologicalSightSetting,
  runAnisotropicVisibilityExperiment,
  runContractionVsErasureExperiment,
  runPhilologicalDecouplingSuite,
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
  runHybridPhilologicalReconstructor,
  runNaiveStylometricBaselineSolver,
} from '../../engine/reconstruction-lab/index.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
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

// Populate Hush perturbation selector (calibration + held-out clearly labeled)
const opSelect = document.getElementById('hush-operator-select');
const allOps = [...DEV_PERTURBATION_OPERATORS, ...HELD_OUT_NOVEL_PERTURBATIONS];
allOps.forEach((op) => {
  const opt = document.createElement('option');
  opt.value = op.id;
  opt.textContent = `[${op.estate}] ${op.id}`;
  opSelect.appendChild(opt);
});

// 1. Gates A-H
document.getElementById('btn-run-gates').addEventListener('click', async () => {
  const banner = document.getElementById('gates-status-banner');
  const grid = document.getElementById('gates-grid');
  const ceBox = document.getElementById('counterexamples-box');
  const ceList = document.getElementById('counterexamples-list');
  banner.textContent = 'Running live Gates A–H qualification suite...';
  grid.innerHTML = '';

  const rep = await runFullQualificationSuite({ seed: 6132026 });
  const st = rep.scientific_qualification_status;
  banner.innerHTML = `Controlled Gates: <strong>${st.gates_passed_count}/${st.gates_total_count}</strong> | Open-World Empirical: <strong>${esc(st.open_world_empirical_status)}</strong> | Western Horizon: <strong>${esc(st.western_horizon_status)}</strong> | SHA-256: <code>${esc(rep.report_sha256.slice(0, 16))}…</code> (${rep.elapsed_ms} ms)`;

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

// 2. Finite Worlds & S3 Lag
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

// 3. Hush Perturbation Δφ_T(x)
document.getElementById('btn-run-hush').addEventListener('click', () => {
  const out = document.getElementById('hush-output');
  const src = document.getElementById('hush-source-input').value;
  const op = allOps.find((o) => o.id === opSelect.value) || allOps[0];
  const tx = op.apply(src, ['2026-04-12', 'Docket 44B']);
  const disp = measureFinitePerturbationDisplacement({
    sourceText: src,
    transformedText: tx,
    perturbationId: op.id,
    intendedFamilies: op.intended_families,
    protectedLiterals: ['2026-04-12', 'Docket 44B'],
  });
  const topCoords = Object.entries(disp.delta_by_id)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .slice(0, 8)
    .map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v >= 0 ? '+' : ''}${v}</td></tr>`)
    .join('');

  out.innerHTML = `
    <div class="notice">
      Operator: <strong>${esc(op.id)}</strong> | ||Δφ||₂ = <strong>${disp.norms.l2}</strong> |
      Displacement Gate: <span class="pill ${disp.displacement_verified ? 'pill-pass' : 'pill-warn'}">${disp.displacement_verified ? 'VERIFIED' : 'BELOW FLOOR'}</span> |
      Specificity Ratio: <strong>${disp.coordinate_specificity_ratio ?? 'N/A'}</strong> |
      Source Residue Risk: <strong>${disp.source_residue_risk}</strong>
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

// 4. Information Geometry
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

// 5. Philology, ACH & Rupture
document.getElementById('btn-run-adversarial').addEventListener('click', () => {
  const out = document.getElementById('adversarial-output');
  const adv = runAdversarialEpistemologyBattery();
  const phil = runPhilologicalDecouplingSuite();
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
      Philological DAG &amp; Anti-Equivalences: <strong>${phil.dag_verification.all_passed && phil.anti_equivalence_guards.all_five_blocked ? 'PASS' : 'FAIL'}</strong> |
      Rupture Discrimination: <strong>${rup.passed_count}/${rup.total_count}</strong>
    </div>
    <h3>10 Adversarial Epistemology Traps</h3>
    <table><thead><tr><th>Challenge</th><th>Status</th><th>Finding</th></tr></thead><tbody>${advRows}</tbody></table>
    <h3>Controlled 8-Class Rupture &amp; Residual Discrimination</h3>
    <table><thead><tr><th>Substrate</th><th>Expected</th><th>Observed</th><th>Match</th></tr></thead><tbody>${rupRows}</tbody></table>
  `;
});

// 6. Reciprocal Salon
document.getElementById('btn-run-salon').addEventListener('click', async () => {
  const out = document.getElementById('salon-output');
  const src = DEFAULT_CALIBRATION_CORPUS[0];
  const pool = DEFAULT_CALIBRATION_CORPUS.map((p) => ({ id: p.id, text: p.text }));
  const draft = createSalonChallengeDraft({
    challengeId: 'SALON-UI-LIVE-01',
    estate: EXPERIMENTAL_ESTATES.FRESH_COLLABORATOR,
    authorCollaborator: 'Tawanna',
    custodianCollaborator: 'Tawanna',
    targetProperty: 'input_content',
    methodologyNotes: 'Live browser execution of 7-state Salon lifecycle with salted WebCrypto SHA-256.',
  });
  const { packet: committed, custodianOpeningSecret } = await commitSalonChallenge(draft, {
    groundTruthPayload: { source_id: src.id },
    experimentalParameters: { pool_size: pool.length },
    permittedEvidenceManifest: ['transformed_text_only'],
  });
  const admitted = await admitSalonObservation(committed, {
    apertureController: 'Atilla',
    observationZ: {
      transformed_text: DEV_PERTURBATION_OPERATORS[1].apply(src.text, src.protectedLiterals),
    },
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
    apparatusRevision: '2.0.0-wild-field',
    candidateReceipt: recOMalley,
  });
  pkt = await commitSalonReconstruction(pkt, {
    collaboratorId: 'Atilla',
    methodologyDescriptor: 'baseline-naive-stylometric',
    apparatusRevision: '2.0.0-wild-field',
    candidateReceipt: recAtilla,
  });
  const preElig = auditSalonBlindEligibility(pkt);
  const revealed = await revealSalonGroundTruth(pkt, {
    groundTruthPayload: { source_id: src.id },
    saltHex: custodianOpeningSecret.saltHex,
  });
  const postElig = auditSalonBlindEligibility(revealed);
  const scored = scoreSalonChallenge(revealed, {
    evaluatorId: 'Tawanna',
    scorerFn: ({ groundTruth, submission }) => ({
      matched: submission.committed_receipt.candidate_reconstruction === groundTruth.source_id,
      recovery_mode: submission.committed_receipt.recovery_mode,
    }),
  });
  const archived = transitionSalonTerminal(scored, SALON_LIFECYCLE_STATES.ARCHIVED, 'Archived after live browser demonstration.');

  out.innerHTML = `
    <div class="notice">
      Challenge: <strong>${esc(archived.challenge_id)}</strong> | Final State: <strong>${esc(archived.state)}</strong> |
      Pre-Reveal Blind Eligible: <strong>${preElig.eligible_as_independent_blind_evidence}</strong> →
      Post-Reveal Blind Eligible: <strong>${postElig.eligible_as_independent_blind_evidence}</strong> (Estate: <code>${esc(archived.current_estate)}</code>)
    </div>
    <h3>Lifecycle History &amp; Non-Ranking Collaborator Scores</h3>
    <pre>${esc(JSON.stringify({
      salted_ground_truth_commitment: archived.commitments.ground_truth,
      scoring_records: archived.scoring_records,
      comparability_guard: archived.comparability_guard,
      history: archived.history,
    }, null, 2))}</pre>
  `;
});
