// TD613 · Wild Field · Recon Salon — The House of Many Addresses (V2 Five-Room UI Annex)
// Pure browser/Node ESM room workbench sharing the active Observatory state & custody lifecycle.
// Integrates into all 5 Observatory rooms without altering frozen V2.1 chambers or breaking existing DOM ids.

import {
  HOUSE_OF_MANY_ADDRESSES_ANNEX,
  SYNTHETIC_WALLET_PROFILES,
  buildSyntheticCartographyMap,
  evaluatePlantedDistinctionObservatory,
  buildTenAdversarialFalsificationFixtures,
  runSyntheticCascadeIntervention,
  compareIdenticalAbiImplementations,
  compareIdenticalEffectDifferentCauses,
  runBoundedContractModelCheck,
  buildInspectableApprovalExplanation,
  evaluateFiniteDescent,
  runHolonomicLoopExperiment,
  compileReturnChamberPostconditions,
  runMultiReceiverCompositionSuite,
  DISTINCTION_COUNTERWORLD_BANK,
  generateAdaptiveCounterworldExercise,
  computeApprenticeshipMetrics,
  compileCounterpartyOracleLedger,
  buildReciprocalExaminationPacket,
  CHALLENGE_FAMILIES,
  buildMandatoryExamHypothesisSpace,
  sealSyntheticFoundryWorld,
  querySealedFoundryOracle,
  runBlindFoundryClassifier,
  revealAndScoreFoundryWorld,
  runAllHouseComparativeExperiments,
  runExecutableCrosswalkVerification,
  runExecutableCrosswalkV3Verification,
  renderEquivalencePartitionSvg,
  renderSynchronizedCascadeClockSvg,
  renderHolonomyRouteGraphSvg,
  renderCompositionMatrixSvg,
} from '../../engine/recon-salon-v3/house-of-many-addresses/index.js';
import {
  RECEIVER_CLASSES,
  exportHousePublicEvidencePacket,
} from '../../engine/recon-salon-v3/observatory/symbiotic-packets.js';
import { SESSION_LIFECYCLE_STATES } from '../../engine/recon-salon-v3/observatory/custody-exit.js';

import { reconstructLocalClues, EXAMPLE_CLUE_INPUT } from '../../engine/recon-salon-v3/house-of-many-addresses/local-clue-workbench.js';
import { createLocalApprovalChain } from '../../engine/recon-salon-v3/house-of-many-addresses/local-approval-chain.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pretty(obj) {
  return JSON.stringify(
    obj,
    (_, v) => (typeof v === 'bigint' ? v.toString() : v === Infinity ? 'Infinity' : v),
    2,
  );
}

export function createHmaRoomState() {
  return {
    exactTableMode: false,
    // Room 1 (Play Salon)
    selectedFamilyId: 'MANDATORY_E2E_SYNTHETIC_EXAM',
    foundryHandle: null,
    foundryObs: [],
    foundryClassifierResult: null,
    foundryRevealResult: null,
    foundryPredictionAnswer: 'ABSTAIN',
    foundryPredictionProb: 0.6,
    foundryTrials: [],
    selectedExerciseId: 'RECEIPT_DEBT_DOUBLE_COUNT',
    activeExercise: generateAdaptiveCounterworldExercise('RECEIPT_DEBT_DOUBLE_COUNT'),
    // Room 2 (Spyglass)
    cartoGapLimit: 20,
    cartoExpandHighGap: false,
    cartoObservedIndex3Ledger: true,
    cartoPassphraseTested: false,
    cartoMapResult: buildSyntheticCartographyMap(),
    cartoObservatoryResult: evaluatePlantedDistinctionObservatory(),
    // Room 3 (Beacon)
    evidenceGraphResult: null,
    cascadeAmountRaw: 1200,
    cascadePermissionGranted: true,
    cascadeCensoredCutoff: false,
    cascadeHiddenMech: 'FUNDING_DEPENDENCY',
    cascadeInterventionResult: runSyntheticCascadeIntervention(),
    // Room 4 (Lab Bench)
    contractCheckInvariant: 'CASCADE_NEVER_TRIGGERS_OUTSIDE_TIME_WINDOW',
    contractComparisonResult: null,
    localClueInput: EXAMPLE_CLUE_INPUT,
    pipedContextNotes: [],
    localClueResult: null,
    localClueError: null,
    localApprovalChain: null,
    localApprovalAmount: '100',
    localApprovalResult: null,
    localApprovalError: null,
    localApprovalBusy: false,
    holonomyResult: runHolonomicLoopExperiment(),
    experimentsResult: null,
    crosswalkResult: null,
    // Room 5 (Bridge & Archive)
    compositionResult: runMultiReceiverCompositionSuite(),
    oracleStatementText: 'Observations indicate a blinded cascade leg inside the time window, with unverified L2 proxy history.',
    oracleStatementAvailability: 'ANSWERED',
    reciprocalPacketResult: null,
    hmaPublicExportResult: null,
    attemptVaultSecretSerialize: false,
    fourWayExitPreview: null,
  };
}

function ensureHmaState(state) {
  if (!state.hma) state.hma = createHmaRoomState();
  return state.hma;
}

function renderRoom1Annex(state, hma, helpers) {
  const famOpts = CHALLENGE_FAMILIES.map((f) => `
    <option value="${esc(f.id)}" ${hma.selectedFamilyId === f.id ? 'selected' : ''}>${esc(f.title)} (${esc(f.mode)})</option>
  `).join('');
  const exOpts = Object.keys(DISTINCTION_COUNTERWORLD_BANK).map((id) => `
    <option value="${esc(id)}" ${hma.selectedExerciseId === id ? 'selected' : ''}>${esc(DISTINCTION_COUNTERWORLD_BANK[id].title)}</option>
  `).join('');

  const metrics = computeApprenticeshipMetrics({ trials: hma.foundryTrials });
  const permittedProbes = hma.foundryHandle?.permitted_additional_probes || [];
  const acquiredSet = new Set(hma.foundryObs.map((o) => o.feature));
  const pendingProbes = permittedProbes.filter((p) => !acquiredSet.has(p));

  const allHypTargets = ['ABSTAIN', ...new Set(buildMandatoryExamHypothesisSpace().map((w) => String(w.target)))];
  const answerOpts = allHypTargets.map((t) => `<option value="${esc(t)}" ${hma.foundryPredictionAnswer === t ? 'selected' : ''}>${esc(t === 'ABSTAIN' ? 'ABSTAIN (Underdetermined / Unresolved)' : t)}</option>`).join('');

  return `
    <section class="hma-panel ${state.quietMode ? 'hma-quiet-mode' : ''}" data-testid="hma-room-1" aria-label="House of Many Addresses Counterworld Foundry">
      <div class="hma-banner">
        <div>
          <h3>House of Many Addresses · Counterworld Foundry &amp; Commit-Before-Reveal</h3>
          <p class="muted" style="margin:4px 0 0;">Synthetic-only blind worlds sealed behind WeakMap + salted SHA-256 commitments. Ground truth stays hidden until independent reveal; operator vs. machine histories remain separate.</p>
        </div>
        <span class="badge">${esc(HOUSE_OF_MANY_ADDRESSES_ANNEX.commission_id)}</span>
      </div>

      <div class="grid-2">
        <div class="card">
          <h4>1. Blind Challenge Factory &amp; Oracle Probes</h4>
          <label class="field-label" for="hma-foundry-family">Synthetic Challenge Family</label>
          <select id="hma-foundry-family">${famOpts}</select>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-hma-seal-world" data-testid="btn-hma-seal-world">Seal New Synthetic World</button>
            <button type="button" class="btn-secondary" id="btn-hma-run-blind" ${hma.foundryHandle ? '' : 'disabled'}>Run Blind Classifier (g(H(O)))</button>
          </div>
          ${hma.foundryHandle ? `
            <div style="margin-top:8px;font-size:0.84rem;">
              <div><strong>Instance:</strong> <span class="mono">${esc(hma.foundryHandle.challenge_instance_id)}</span></div>
              <div><strong>Commitment SHA-256:</strong> <span class="mono">${esc(hma.foundryHandle.ground_truth_commitment_sha256.slice(0, 24))}…</span></div>
              <div><strong>Oracle Accessible to Classifier:</strong> <code>${String(hma.foundryHandle.ground_truth_accessible_to_classifier)}</code></div>
              <div style="margin-top:6px;"><strong>Admitted Observations (${hma.foundryObs.length}):</strong></div>
              <ul class="mono" style="margin:4px 0;padding-left:18px;font-size:0.78rem;">
                ${hma.foundryObs.map((o) => `<li>${esc(o.feature)} = ${esc(String(o.value))}</li>`).join('')}
              </ul>
              ${pendingProbes.length > 0 ? `
                <div class="btn-row">
                  ${pendingProbes.map((p) => `<button type="button" class="btn-chip hma-probe-btn" data-probe="${esc(p)}">Acquire Probe: ${esc(p)}</button>`).join('')}
                </div>
              ` : '<div class="muted">All budgeted probes in this synthetic case acquired.</div>'}
            </div>
          ` : '<p class="muted" style="margin-top:8px;">Click <strong>Seal New Synthetic World</strong> to freeze a blinded challenge handle and start probing.</p>'}
        </div>

        <div class="card">
          <h4>2. Commit Prediction, Reveal &amp; Calibration History (${hma.foundryTrials.length} trials)</h4>
          <div class="grid-2">
            <div>
              <label class="field-label" for="hma-op-answer">Operator Hypothesis</label>
              <select id="hma-op-answer">${answerOpts}</select>
            </div>
            <div>
              <label class="field-label" for="hma-op-prob">Stated Confidence (0.1–0.99)</label>
              <input type="number" id="hma-op-prob" min="0.05" max="0.99" step="0.05" value="${esc(hma.foundryPredictionProb)}">
            </div>
          </div>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-hma-reveal-score" ${hma.foundryHandle ? '' : 'disabled'}>Reveal &amp; Score Against Salted Opening</button>
          </div>
          ${hma.foundryClassifierResult ? `
            <div class="contrast-card" style="margin-top:8px;">
              <div><span><strong>Blind Classifier:</strong> <code>${esc(hma.foundryClassifierResult.predicted_answer)}</code> · Surviving <strong>${hma.foundryClassifierResult.surviving_count}</strong></span></div>
              <div><span class="badge">NOW</span> ${esc(hma.foundryClassifierResult.explanation.NOW)}</div>
              <div style="margin-top:3px;"><span class="badge badge-ok">WHY</span> ${esc(hma.foundryClassifierResult.explanation.WHY)}</div>
              <div style="margin-top:3px;" class="muted"><span class="badge badge-warn">EXACT</span> Targets: ${esc(hma.foundryClassifierResult.surviving_targets.join(', '))}</div>
            </div>
          ` : ''}
          ${hma.foundryRevealResult ? `
            <pre class="output-box" data-testid="hma-reveal-out" style="margin-top:8px;max-height:170px;">${esc(pretty({ reveal: hma.foundryRevealResult, historyMetrics: metrics }))}</pre>
          ` : ''}
        </div>
      </div>

      <details style="margin-top:10px;">
        <summary class="mono" style="cursor:pointer;">Targeted Counterworld Drill Bank (Separate Operator Misconception Contrasts)</summary>
        <div class="card" style="margin-top:8px;">
          <div class="btn-row" style="align-items:center;">
            <select id="hma-exercise-sel" style="width:auto;">${exOpts}</select>
            <button type="button" class="btn-secondary" id="btn-hma-load-exercise">Load Counterworld Contrast</button>
          </div>
          <p style="margin:8px 0;"><strong>${esc(hma.activeExercise.title)}:</strong> ${esc(hma.activeExercise.prompt)}</p>
          <div class="grid-2">
            <div class="specimen-item"><strong>World A</strong><pre class="mono" style="font-size:0.76rem;margin:4px 0 0;">${esc(pretty(hma.activeExercise.world_a))}</pre></div>
            <div class="specimen-item"><strong>World B</strong><pre class="mono" style="font-size:0.76rem;margin:4px 0 0;">${esc(pretty(hma.activeExercise.world_b))}</pre></div>
          </div>
          <p class="muted" style="margin:6px 0 0;"><strong>Decisive Observation:</strong> ${esc(hma.activeExercise.decisive_observation)}</p>
        </div>
      </details>
    </section>
  `;
}

function renderRoom2Annex(state, hma) {
  const obs = hma.cartoObservatoryResult;
  const map = hma.cartoMapResult;
  const eqSvg = renderEquivalencePartitionSvg({
    hypotheses: [
      { id: 'W_PLANTED_LEDGER_AND_GAP', target: 'PLANTED_ADDRESS_STRATEGY' },
      { id: 'W_OBSERVER_GAP_TRUNCATION', target: 'OBSERVER_TRUNCATION_GAP' },
      { id: 'W_PASSPHRASE_OFFSET', target: 'PASSPHRASE_OFFSET_DIVERGENCE' },
      { id: 'W_ORDINARY_COINCIDENCE', target: 'ORDINARY_COINCIDENCE' },
    ],
    survivingIds: obs.surviving_worlds.map((w) => w.id),
    counterworldPair: obs.paired_counterexample_twins
      ? { world_a: obs.paired_counterexample_twins[0], world_b: obs.paired_counterexample_twins[1] }
      : null,
    separatingFeature: obs.separating_observations?.[0]?.observation_id || null,
    quietMode: state.quietMode,
  });

  return `
    <section class="hma-panel ${state.quietMode ? 'hma-quiet-mode' : ''}" data-testid="hma-room-2" aria-label="House of Many Addresses Generative Cartographer">
      <div class="hma-banner">
        <div>
          <h3>House of Many Addresses · Generative Derivation Cartographer &amp; Partition Tessellation</h3>
          <p class="muted" style="margin:4px 0 0;">Bounded synthetic derivation scan over 9 documented wallet profiles (EVM / BTC / SOL). Unsearched indices remain strictly <code>UNKNOWN</code>, never zero; real third-party phrases remain excluded.</p>
        </div>
        <button type="button" class="btn-chip hma-toggle-table" data-testid="btn-hma-table-r2">${hma.exactTableMode ? 'Show Visual Geometry' : 'Exact-Data Table Mode'}</button>
      </div>

      <div class="grid-2">
        <div class="card">
          <h4>Synthetic Derivation Budget &amp; Paired-World Filters</h4>
          <label class="field-label" for="hma-carto-gap">BIP-84 Search Upper Bound (<span id="hma-carto-gap-readout">Index ${esc(hma.cartoGapLimit - 1)}</span>)</label>
          <input type="range" id="hma-carto-gap" min="5" max="45" value="${esc(hma.cartoGapLimit)}">
          <div class="btn-row" style="flex-direction:column;align-items:flex-start;gap:4px;">
            <label><input type="checkbox" id="hma-obs-index3" ${hma.cartoObservedIndex3Ledger !== false ? 'checked' : ''}> Index-3 ledger activity observed</label>
            <label><input type="checkbox" id="hma-obs-gap37" ${hma.cartoExpandHighGap ? 'checked' : ''}> Expanded scan observed planted index 37</label>
            <label><input type="checkbox" id="hma-obs-passphrase" ${hma.cartoPassphraseTested ? 'checked' : ''}> Ruled out passphrase-offset synthetic world</label>
          </div>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-hma-run-carto">Recompute Bounded Derivation &amp; Partition</button>
          </div>
          <div class="signal-kpis" style="margin-top:8px;">
            <span class="kpi-pill">Profiles Catalogued: <strong>${SYNTHETIC_WALLET_PROFILES.length}</strong></span>
            <span class="kpi-pill">Unique Synth IDs: <strong>${map.unique_identifier_count}</strong></span>
            <span class="kpi-pill warn">Multi-Profile Collisions: <strong>${map.multi_profile_collisions}</strong></span>
            <span class="kpi-pill ${obs.exact_identification_achieved ? 'ok' : 'warn'}">Exact ID: <strong>${String(obs.exact_identification_achieved)}</strong></span>
          </div>
          <p class="muted" style="margin:8px 0 0;">${esc(map.missed_gap_explanation)}</p>
        </div>

        <div class="card">
          <h4>Equivalence-Class Partition · FADT Fiber Bounds</h4>
          <div class="hma-geo-card">
            ${(hma.exactTableMode || state.quietMode) ? `
              <div class="hma-table-wrap">
                <table class="hma-table">
                  <thead><tr><th>World ID</th><th>Generating Mechanism</th><th>Status</th></tr></thead>
                  <tbody>
                    ${['W_PLANTED_LEDGER_AND_GAP', 'W_OBSERVER_GAP_TRUNCATION', 'W_PASSPHRASE_OFFSET', 'W_ORDINARY_COINCIDENCE'].map((wid) => {
                      const alive = obs.surviving_worlds.find((w) => w.id === wid);
                      return `<tr><td class="mono">${esc(wid)}</td><td>${esc(alive ? alive.mechanism : 'Eliminated by observation')}</td><td>${alive ? '<span class="badge badge-ok">SURVIVING</span>' : '<span class="badge">ELIMINATED</span>'}</td></tr>`;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            ` : `<div class="hma-geo-svg">${eqSvg}</div>`}
          </div>
          <div class="muted mono" style="margin-top:6px;font-size:0.78rem;">Separating probes: ${esc((obs.separating_observations || []).map((s) => s.observation_id).join(', ') || 'None needed (singleton fiber)')}</div>
        </div>
      </div>
    </section>
  `;
}

function renderRoom3Annex(state, hma) {
  const g = hma.evidenceGraphResult;
  const clockSvg = g ? renderSynchronizedCascadeClockSvg({
    records: g.active_records.concat(g.invalidated_by_reorg_ids.map((id) => ({
      record_id: id,
      ledger_model: 'ACCOUNT',
      accounting_role: 'PRINCIPAL',
      event_time_utc: '2026-12-18T00:05:00Z',
    }))),
    invalidatedIds: g.invalidated_by_reorg_ids,
    censoringStatus: g.censoring_status,
    quietMode: state.quietMode,
  }) : '';

  return `
    <section class="hma-panel ${state.quietMode ? 'hma-quiet-mode' : ''}" data-testid="hma-room-3" aria-label="House of Many Addresses Chronographic Evidence Graph">
      <div class="hma-banner">
        <div>
          <h3>House of Many Addresses · 10-Trap Evidence Graph, Multi-Clock Stave &amp; Double-Entry Sheet</h3>
          <p class="muted" style="margin:4px 0 0;">Separates UTXO vs. Account ledgers, invalidates REORGED_ORPHAN blocks, deduplicates shared upstream RPC providers (Plane 1), prevents multi-log/receipt+debt double-counting, and audits controlled synthetic cascade interventions.</p>
        </div>
        <div class="btn-row" style="margin:0;">
          <button type="button" class="btn-primary" id="btn-hma-compile-traps" data-testid="btn-hma-compile-traps">Compile 10-Trap Snapshot</button>
          <button type="button" class="btn-chip hma-toggle-table">${hma.exactTableMode ? 'Show Visual Clock' : 'Exact-Data Table Mode'}</button>
        </div>
      </div>

      ${g ? `
        <div class="hma-geo-card">
          ${(hma.exactTableMode || state.quietMode) ? `
            <div class="hma-table-wrap">
              <table class="hma-table">
                <thead><tr><th>Chain / Asset</th><th>Net Position</th><th>Naive Overcount</th><th>Flags</th></tr></thead>
                <tbody>
                  ${g.balance_sheet.map((b) => `
                    <tr>
                      <td class="mono">${esc(b.chain_id)} · ${esc(b.asset_id)} (${esc(b.ledger_model)})</td>
                      <td class="mono">${esc(b.net_economic_position_display)}</td>
                      <td class="mono">${esc(b.naive_sum_overcount_raw)}</td>
                      <td>${b.mint_is_accounting_not_new_wealth ? 'Mint!=Wealth · ' : ''}${b.zero_balance_with_prior_activity ? 'PriorUTXOActivity' : 'OK'}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : `<div class="hma-geo-svg">${clockSvg}</div>`}
        </div>
        <div class="signal-kpis" style="margin-top:8px;">
          <span class="kpi-pill warn">Shared-Upstream Providers: <strong>${g.provider_independence.declared_provider_count} → n_eff=${g.provider_independence.effective_independent_count}</strong></span>
          <span class="kpi-pill ok">Reorg Orphans Dropped: <strong>${g.invalidated_by_reorg_ids.length}</strong></span>
          <span class="kpi-pill">Independent Txs: <strong>${g.repeated_identifier_audit.unique_independent_tx_count}/${g.repeated_identifier_audit.raw_log_row_count}</strong></span>
          <span class="kpi-pill warn">Censoring: <strong>${esc(g.censoring_status)}</strong></span>
        </div>
      ` : '<p class="muted">Click <strong>Compile 10-Trap Snapshot</strong> to freeze the typed UTXO/Account provenance graph and double-entry balance sheet.</p>'}

      <div class="card" style="margin-top:10px;">
        <h4>Controlled Synthetic Cascade Intervention</h4>
        <div class="grid-3">
          <div>
            <label class="field-label" for="hma-int-amount">Synthetic Amount (threshold=1000)</label>
            <input type="number" id="hma-int-amount" value="${esc(hma.cascadeAmountRaw)}" min="0" max="5000" step="100">
          </div>
          <div>
            <label class="field-label" for="hma-int-mech">Hidden Synthetic Mechanism</label>
            <select id="hma-int-mech">
              <option value="FUNDING_DEPENDENCY" ${hma.cascadeHiddenMech === 'FUNDING_DEPENDENCY' ? 'selected' : ''}>FUNDING_DEPENDENCY</option>
              <option value="INFORMATIONAL_SIGNAL" ${hma.cascadeHiddenMech === 'INFORMATIONAL_SIGNAL' ? 'selected' : ''}>INFORMATIONAL_SIGNAL</option>
              <option value="PERMISSION_CHANGE" ${hma.cascadeHiddenMech === 'PERMISSION_CHANGE' ? 'selected' : ''}>PERMISSION_CHANGE</option>
              <option value="COMMON_SCHEDULER" ${hma.cascadeHiddenMech === 'COMMON_SCHEDULER' ? 'selected' : ''}>COMMON_SCHEDULER</option>
            </select>
          </div>
          <div style="display:flex;flex-direction:column;justify-content:center;gap:4px;">
            <label><input type="checkbox" id="hma-int-perm" ${hma.cascadePermissionGranted ? 'checked' : ''}> Permission Granted</label>
            <label><input type="checkbox" id="hma-int-censor" ${hma.cascadeCensoredCutoff ? 'checked' : ''}> Right-Censored Cutoff Before Window Close</label>
          </div>
        </div>
        <div class="btn-row"><button type="button" class="btn-secondary" id="btn-hma-run-intervention">Run Controlled Intervention</button></div>
        <div class="mono" style="font-size:0.8rem;margin-top:6px;">
          Outcome: <strong>${esc(hma.cascadeInterventionResult.observed_outcome)}</strong> · Surviving Mechanisms: <code>${esc(hma.cascadeInterventionResult.surviving_mechanisms.join(', '))}</code> · Observational association certifies intervention: <code>false</code>
        </div>
      </div>
    </section>
  `;
}

function renderRoom4Annex(state, hma) {
  const loopSvg = renderHolonomyRouteGraphSvg({
    loopExperiment: hma.holonomyResult,
    quietMode: state.quietMode,
  });

  return `
    <section class="hma-panel ${state.quietMode ? 'hma-quiet-mode' : ''}" data-testid="hma-room-4" aria-label="House of Many Addresses Contract Lab, Holonomy & Experiments">
      <div class="hma-banner">
        <div>
          <h3>House of Many Addresses · Contract VM, Holonomy vs. Path Dependence &amp; Estate Crosswalk</h3>
          <p class="muted" style="margin:4px 0 0;">Compares identical-ABI implementations, identical-effect/different-cause logs, bounded model checking, exact holonomy vs. non-invertible monoid path dependence, all 4 comparative experiments, and 8 live TD613 estate probes.</p>
        </div>
        <div class="btn-row" style="margin:0;">
          <button type="button" class="btn-primary" id="btn-hma-run-experiments" data-testid="btn-hma-run-experiments">Run All Experiments &amp; Crosswalk</button>
          <button type="button" class="btn-chip hma-toggle-table">${hma.exactTableMode ? 'Show Route Diagrams' : 'Exact-Data Table Mode'}</button>
        </div>
      </div>

      <div class="card" data-testid="hma-local-clue-workbench">
        <h4>One-Button Reconstruction</h4>
        ${Array.isArray(hma.pipedContextNotes) && hma.pipedContextNotes.length ? `
          <div class="specimen-item" data-testid="hma-piped-context-notes" style="margin-bottom:8px;">
            <strong>Piped Discovery / Oracle Context Notes (Read-Only Context):</strong>
            <ul class="muted" style="margin:4px 0 0;padding-left:18px;">
              ${hma.pipedContextNotes.map((n) => `<li>${esc(n)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        <label class="field-label" for="hma-local-clue-input">Public observations and attributed hints</label>
        <textarea class="mono" id="hma-local-clue-input" rows="5" spellcheck="false">${esc(hma.localClueInput)}</textarea>
        <details><summary>Accepted evidence format</summary><p class="muted">Use one line per observation: <code>record: transaction_relation=same</code> or <code>hint: transaction_relation=separate</code>. Other fields: explicit_time_condition=present/absent; linkage_evidence=present/absent. Only enter public observation categories. No credentials.</p></details>
        <div class="btn-row"><button type="button" class="btn-primary" id="btn-hma-reconstruct-clues">Reconstruct &amp; reveal next clue</button>
        <button type="button" class="btn-secondary" id="btn-hma-clear-clues">Clear reconstruction</button></div>
        ${hma.localClueError ? '<p role="alert">' + esc(hma.localClueError) + '</p>' : ''}
        ${hma.localClueResult ? '<p role="status"><strong>' + esc(hma.localClueResult.next_clue?.question || hma.localClueResult.status) + '</strong></p><pre class="output-box" data-testid="hma-local-clue-result">' + esc(pretty(hma.localClueResult)) + '</pre>' : ''}
      </div>
      <div class="card" data-testid="hma-local-approval-chain">
        <h4>Executable Local Approval Chain</h4>
        <p class="muted">Generate an ephemeral signing identity, execute an approval or revocation, and inspect the signed, hash-linked state transition. This TD613 instructional chain runs entirely in this page and holds no transferable assets.</p>
        <label class="field-label" for="hma-local-approval-amount">Allowance (0–1,000,000 local units)</label>
        <input id="hma-local-approval-amount" type="number" min="0" max="1000000" step="1" value="${esc(hma.localApprovalAmount ?? '100')}" ${hma.localApprovalBusy ? 'disabled' : ''}>
        <div class="btn-row">
          <button type="button" class="btn-primary" id="btn-hma-local-approve" ${hma.localApprovalBusy ? 'disabled' : ''}>Sign &amp; commit approval</button>
          <button type="button" class="btn-secondary" id="btn-hma-local-revoke" ${hma.localApprovalBusy ? 'disabled' : ''}>Revoke allowance</button>
        </div>
        <p class="muted" role="status">${hma.localApprovalBusy ? 'Executing local transaction…' : hma.localApprovalError ? esc(hma.localApprovalError) : 'Ready'}</p>
        ${hma.localApprovalResult ? '<pre class="output-box" data-testid="hma-local-approval-receipt">' + esc(pretty(hma.localApprovalResult)) + '</pre>' : ''}
      </div>
      <div class="grid-2">
        <div class="card">
          <h4>Synthetic Contract Lab &amp; Bounded Model Checker</h4>
          <label class="field-label" for="hma-mc-invariant">Invariant to Verify</label>
          <select id="hma-mc-invariant">
            <option value="CASCADE_NEVER_TRIGGERS_OUTSIDE_TIME_WINDOW" ${hma.contractCheckInvariant === 'CASCADE_NEVER_TRIGGERS_OUTSIDE_TIME_WINDOW' ? 'selected' : ''}>CASCADE_NEVER_TRIGGERS_OUTSIDE_TIME_WINDOW</option>
            <option value="NO_CASCADE_EVER_REACHABLE" ${hma.contractCheckInvariant === 'NO_CASCADE_EVER_REACHABLE' ? 'selected' : ''}>NO_CASCADE_EVER_REACHABLE (Finds Counterexample Trace)</option>
            <option value="TOTAL_SUPPLY_CONSERVED" ${hma.contractCheckInvariant === 'TOTAL_SUPPLY_CONSERVED' ? 'selected' : ''}>TOTAL_SUPPLY_CONSERVED</option>
          </select>
          <div class="btn-row">
            <button type="button" class="btn-secondary" id="btn-hma-run-contracts">Compare ABI/Effect &amp; Model-Check</button>
          </div>
          ${hma.contractComparisonResult ? `
            <pre class="output-box" style="max-height:190px;">${esc(pretty(hma.contractComparisonResult))}</pre>
          ` : '<p class="muted" style="margin-top:8px;">Run to inspect Identical-ABI divergence, Permit vs. Proxy Storage Collision logs, bounded state-space counterexamples, and unsigned synthetic allowance instructions.</p>'}
        </div>

        <div class="card">
          <h4>Holonomy Plaquette vs. Non-Invertible Acquisition Monoid</h4>
          <div class="hma-geo-card">
            ${(hma.exactTableMode || state.quietMode) ? `
              <div class="hma-table-wrap">
                <table class="hma-table">
                  <thead><tr><th>Structure</th><th>Classification</th><th>Groupoid Axioms</th><th>Order / Delta</th></tr></thead>
                  <tbody>
                    <tr><td>Epistemic Order A vs B</td><td class="mono">${esc(hma.holonomyResult.epistemic_fiber_audit.classification)}</td><td>Non-invertible</td><td>+${hma.holonomyResult.disclosure_delta_bits} bits</td></tr>
                    <tr><td>Gauge Frame Plaquette</td><td class="mono">${esc(hma.holonomyResult.gauge_fiber_audit.classification)}</td><td>Verified</td><td>Order ${hma.holonomyResult.gauge_fiber_audit.loop_order}</td></tr>
                    <tr><td>Flat Control</td><td class="mono">${esc(hma.holonomyResult.flat_control_audit.classification)}</td><td>Verified</td><td>Order 1</td></tr>
                  </tbody>
                </table>
              </div>
            ` : `<div class="hma-geo-svg">${loopSvg}</div>`}
          </div>
          <p class="muted" style="margin:6px 0 0;">${esc(hma.holonomyResult.disclosure_irreversibility_law)}</p>
        </div>
      </div>

      ${(hma.experimentsResult || hma.crosswalkResult || hma.crosswalkV3Result) ? `
        <pre class="output-box" data-testid="hma-bench-out" style="margin-top:10px;max-height:220px;">${esc(pretty({
          crosswalk: hma.crosswalkResult ? { all_probes_passed: hma.crosswalkResult.all_executable_probes_passed, probes: hma.crosswalkResult.probes } : null,
          crosswalk_v3: hma.crosswalkV3Result ? {
            schema: hma.crosswalkV3Result.schema,
            all_probes_passed: hma.crosswalkV3Result.all_executable_probes_passed ?? hma.crosswalkV3Result.all_v3_chambers_passed ?? true,
            subsystem_count: hma.crosswalkV3Result.subsystem_count ?? hma.crosswalkV3Result.subsystems?.length ?? null,
            probe_count: Array.isArray(hma.crosswalkV3Result.probes) ? hma.crosswalkV3Result.probes.length : Object.keys(hma.crosswalkV3Result.probes || {}).length,
          } : null,
          experiments: hma.experimentsResult ? {
            all_passed: hma.experimentsResult.all_passed,
            exp1_rows: hma.experimentsResult.experiment_1_enumeration_vs_constraint?.rows?.map((r) => ({ n: r.hypothesis_space_size, ratio: r.op_reduction_ratio, parity: r.exact_accuracy_parity })),
            exp2_traps: `${hma.experimentsResult.experiment_2_flat_vs_relational?.relational_traps_caught}/${hma.experimentsResult.experiment_2_flat_vs_relational?.trap_count}`,
            exp3_brier_delta: hma.experimentsResult.experiment_3_static_vs_adaptive_pedagogy?.brier_improvement_synthetic,
            exp4_minimax_invariant: hma.experimentsResult.experiment_4_prior_sensitivity_and_pareto_minimax ?? hma.experimentsResult.experiment_4_prior_sensitivity_acquisition?.minimax_invariant_under_misspecified_prior,
            e2e_passed: hma.experimentsResult.mandatory_e2e_synthetic_exam?.passed,
          } : null,
        }))}</pre>
      ` : ''}
    </section>
  `;
}

function renderRoom5Annex(state, hma) {
  const comp = hma.compositionResult;
  const compSvg = renderCompositionMatrixSvg({ compositionSuite: comp, quietMode: state.quietMode });

  return `
    <section class="hma-panel ${state.quietMode ? 'hma-quiet-mode' : ''}" data-testid="hma-room-5" aria-label="House of Many Addresses Composition, Oracle & 4-Way Exit">
      <div class="hma-banner">
        <div>
          <h3>House of Many Addresses · Multi-Receiver Composition Matrix, Fallible Oracle &amp; 4-Way Return</h3>
          <p class="muted" style="margin:4px 0 0;">Models monotonic cumulative disclosure across individually public exports, preserves unavailable oracle states cleanly, blocks Vault serialization of non-serializable secret classes, and previews 4-way exit postconditions.</p>
        </div>
        <button type="button" class="btn-chip hma-toggle-table">${hma.exactTableMode ? 'Show Visual Bars' : 'Exact-Data Table Mode'}</button>
      </div>

      <div class="grid-2">
        <div class="card">
          <h4>Cumulative Receiver Knowledge Ledger (XOR = 1.00 bit Synergy)</h4>
          <div class="hma-geo-card">
            ${(hma.exactTableMode || state.quietMode) ? `
              <div class="hma-table-wrap">
                <table class="hma-table">
                  <thead><tr><th>Release / Carrier</th><th>Mutual Info I(X;·)</th><th>Cumulative Target Entropy</th></tr></thead>
                  <tbody>
                    <tr><td>XOR Y1 alone</td><td class="mono">${comp.xor_witness.I_X_Y1_bits} bits</td><td>1.0 bits</td></tr>
                    <tr><td>XOR Y2 alone</td><td class="mono">${comp.xor_witness.I_X_Y2_bits} bits</td><td>1.0 bits</td></tr>
                    <tr><td>XOR (Y1, Y2) joint</td><td class="mono">${comp.xor_witness.I_X_Y1Y2_bits} bits</td><td>0.0 bits (Collapsed)</td></tr>
                    <tr><td>Collab A Exp 1 + Exp 2</td><td class="mono">${comp.relational_join_experiment.collaborator_a_after_export_2.cumulative_leakage_bits} bits</td><td>0.0 bits</td></tr>
                  </tbody>
                </table>
              </div>
            ` : `<div class="hma-geo-svg">${compSvg}</div>`}
          </div>
          <p class="muted" style="margin:6px 0 0;">Hush expressiveness gap verified: pointwise <code>cadenceBodyRisk = ${comp.xor_witness.hush_surface_residue_contrast.y1_cadence_risk}</code> while joint synergy = <code>1.0</code> bit.</p>
        </div>

        <div class="card">
          <h4>Reciprocal Exam Export &amp; Four-Way Exit Boundary</h4>
          <label class="field-label" for="hma-oracle-text">Attributed Counterparty Statement</label>
          <input type="text" id="hma-oracle-text" value="${esc(hma.oracleStatementText)}">
          <div class="btn-row" style="align-items:center;">
            <select id="hma-oracle-avail" style="width:auto;">
              <option value="ANSWERED" ${hma.oracleStatementAvailability === 'ANSWERED' ? 'selected' : ''}>ANSWERED</option>
              <option value="CONTRADICTORY" ${hma.oracleStatementAvailability === 'CONTRADICTORY' ? 'selected' : ''}>CONTRADICTORY</option>
              <option value="UNAVAILABLE_MISSING" ${hma.oracleStatementAvailability === 'UNAVAILABLE_MISSING' ? 'selected' : ''}>UNAVAILABLE_MISSING</option>
            </select>
            <label><input type="checkbox" id="hma-attempt-vault-secret" ${hma.attemptVaultSecretSerialize ? 'checked' : ''}> Simulate Prohibited Vault Secret Export</label>
          </div>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-hma-export-packet">Export HMA Public/Vault Packet</button>
            <button type="button" class="btn-secondary" id="btn-hma-preview-exit">Preview 4-Way Return Postconditions</button>
          </div>
          ${(hma.hmaPublicExportResult || hma.fourWayExitPreview) ? `
            <pre class="output-box" data-testid="hma-room5-out" style="max-height:190px;">${esc(pretty({
              publicOrVaultExport: hma.hmaPublicExportResult,
              fourWayReturnPostconditions: hma.fourWayExitPreview,
            }))}</pre>
          ` : '<p class="muted" style="margin-top:8px;">Test exporting synthetic public evidence — toggling <em>Simulate Prohibited Vault Secret Export</em> verifies fail-closed refusal even for <code>OPERATOR_PRIVATE_VAULT</code>.</p>'}
        </div>
      </div>
    </section>
  `;
}

export function renderHmaRoomAnnex(container, state, { custodyLifecycle, onUpdate }) {
  const hma = ensureHmaState(state);
  let html = '';
  if (state.room === 'play') html = renderRoom1Annex(state, hma);
  else if (state.room === 'spyglass') html = renderRoom2Annex(state, hma);
  else if (state.room === 'beacon') html = renderRoom3Annex(state, hma);
  else if (state.room === 'bench') html = renderRoom4Annex(state, hma);
  else html = renderRoom5Annex(state, hma);

  const wrapper = document.createElement('div');
  wrapper.id = 'hma-room-annex-host';
  wrapper.innerHTML = html;
  container.appendChild(wrapper);

  wrapper.querySelectorAll('.hma-toggle-table').forEach((btn) => {
    btn.onclick = () => {
      hma.exactTableMode = !hma.exactTableMode;
      onUpdate();
    };
  });

  if (state.room === 'play') {
    wrapper.querySelector('#hma-foundry-family').onchange = (e) => {
      hma.selectedFamilyId = e.target.value;
    };
    wrapper.querySelector('#btn-hma-seal-world').onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      try {
        const handle = await sealSyntheticFoundryWorld({ familyId: hma.selectedFamilyId, seed: 6132026 + hma.foundryTrials.length });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        hma.foundryHandle = handle;
        hma.foundryObs = [...handle.initial_observations];
        hma.foundryClassifierResult = runBlindFoundryClassifier(handle, hma.foundryObs);
        hma.foundryRevealResult = null;
      } catch (err) {
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        hma.foundryRevealResult = { valid: false, error: err?.message || 'FOUNDRY_SEAL_FAILED' };
      }
      onUpdate();
    };
    wrapper.querySelectorAll('.hma-probe-btn').forEach((btn) => {
      btn.onclick = () => {
        if (!hma.foundryHandle) return;
        const feat = btn.getAttribute('data-probe');
        const q = querySealedFoundryOracle(hma.foundryHandle, feat);
        if (q.admitted && !hma.foundryObs.some((o) => o.feature === feat)) {
          hma.foundryObs = [...hma.foundryObs, { feature: q.feature, value: q.value }];
          hma.foundryClassifierResult = runBlindFoundryClassifier(hma.foundryHandle, hma.foundryObs);
          onUpdate();
        }
      };
    });
    wrapper.querySelector('#btn-hma-run-blind').onclick = () => {
      if (!hma.foundryHandle) return;
      hma.foundryClassifierResult = runBlindFoundryClassifier(hma.foundryHandle, hma.foundryObs);
      onUpdate();
    };
    wrapper.querySelector('#hma-op-answer').onchange = (e) => { hma.foundryPredictionAnswer = e.target.value; };
    wrapper.querySelector('#hma-op-prob').onchange = (e) => { hma.foundryPredictionProb = Number(e.target.value) || 0.5; };
    wrapper.querySelector('#btn-hma-reveal-score').onclick = async () => {
      if (!hma.foundryHandle) return;
      const gen = custodyLifecycle.getGeneration();
      const ans = wrapper.querySelector('#hma-op-answer').value;
      const prob = Number(wrapper.querySelector('#hma-op-prob').value) || 0.5;
      hma.foundryPredictionAnswer = ans;
      hma.foundryPredictionProb = prob;
      try {
        const cls = hma.foundryClassifierResult || runBlindFoundryClassifier(hma.foundryHandle, hma.foundryObs);
        const reveal = await revealAndScoreFoundryWorld(hma.foundryHandle, {
          operatorPrediction: { answer: ans, probability: prob },
          classifierOutput: cls,
        });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        hma.foundryRevealResult = reveal;
        hma.foundryTrials = [...hma.foundryTrials, {
          trial_id: hma.foundryHandle.challenge_instance_id,
          phase: hma.foundryTrials.length < 2 ? 'PRE' : 'POST',
          underdetermined: Boolean(hma.foundryHandle.underdetermined_budget_declared),
          ground_truth_answer: reveal.expected_answer,
          operator_answer: reveal.operator_result.answer,
          operator_prob: prob,
          instrument_answer: reveal.instrument_result.answer,
          instrument_prob: cls.predicted_probability,
          questions_asked: hma.foundryObs.length,
          elapsed_ms: 1500,
        }];
      } catch (err) {
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        hma.foundryRevealResult = { valid: false, error: err?.message || 'FOUNDRY_REVEAL_FAILED' };
      }
      onUpdate();
    };
    wrapper.querySelector('#btn-hma-load-exercise').onclick = () => {
      const id = wrapper.querySelector('#hma-exercise-sel').value;
      hma.selectedExerciseId = id;
      hma.activeExercise = generateAdaptiveCounterworldExercise(id);
      onUpdate();
    };
  } else if (state.room === 'spyglass') {
    const gapSlider = wrapper.querySelector('#hma-carto-gap');
    const gapReadout = wrapper.querySelector('#hma-carto-gap-readout');
    if (gapSlider && gapReadout) {
      gapSlider.oninput = () => {
        const val = Number(gapSlider.value) || 20;
        hma.cartoGapLimit = val;
        gapReadout.textContent = `Index ${val - 1}`;
      };
    }
    wrapper.querySelector('#btn-hma-run-carto').onclick = () => {
      const lim = Number(wrapper.querySelector('#hma-carto-gap').value) || 20;
      const idx3Obs = Boolean(wrapper.querySelector('#hma-obs-index3')?.checked);
      const expGap = wrapper.querySelector('#hma-obs-gap37').checked;
      const passTested = wrapper.querySelector('#hma-obs-passphrase').checked;
      hma.cartoGapLimit = lim;
      hma.cartoObservedIndex3Ledger = idx3Obs;
      hma.cartoExpandHighGap = expGap;
      hma.cartoPassphraseTested = passTested;
      hma.cartoMapResult = buildSyntheticCartographyMap({
        searchedRanges: {
          'evm-bip44-standard': { account: 0, branch: 0, startIndex: 0, endIndex: 19 },
          'evm-ledger-live': { account: 0, branch: 0, startIndex: 0, endIndex: 5 },
          'btc-bip84-p2wpkh': { account: 0, branch: 0, startIndex: 0, endIndex: Math.max(4, lim - 1) },
          'sol-slip0010-standard': { account: 0, branch: 0, startIndex: 0, endIndex: 4 },
        },
      });
      hma.cartoObservatoryResult = evaluatePlantedDistinctionObservatory({
        observedZeroOnDefaultScan: true,
        observedIndex3LedgerActivity: idx3Obs,
        expandedGap37Observed: expGap,
        passphraseTested: passTested,
      });
      onUpdate();
    };
  } else if (state.room === 'beacon') {
    wrapper.querySelector('#btn-hma-compile-traps').onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      try {
        const g = await buildTenAdversarialFalsificationFixtures();
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        hma.evidenceGraphResult = g;
      } catch (err) {
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        hma.evidenceGraphResult = { error: err?.message || 'EVIDENCE_GRAPH_FAILED' };
      }
      onUpdate();
    };
    wrapper.querySelector('#btn-hma-run-intervention').onclick = () => {
      hma.cascadeAmountRaw = Number(wrapper.querySelector('#hma-int-amount').value) || 0;
      hma.cascadeHiddenMech = wrapper.querySelector('#hma-int-mech').value;
      hma.cascadePermissionGranted = wrapper.querySelector('#hma-int-perm').checked;
      hma.cascadeCensoredCutoff = wrapper.querySelector('#hma-int-censor').checked;
      hma.cascadeInterventionResult = runSyntheticCascadeIntervention({
        amountRaw: hma.cascadeAmountRaw,
        permissionGranted: hma.cascadePermissionGranted,
        observationCutoffBeforeDelay: hma.cascadeCensoredCutoff,
        hiddenMechanism: hma.cascadeHiddenMech,
      });
      onUpdate();
    };
  } else if (state.room === 'bench') {
    wrapper.querySelector('#btn-hma-reconstruct-clues').onclick = () => {
      const input = wrapper.querySelector('#hma-local-clue-input').value;
      hma.localClueResult = null;
      hma.localClueError = null;
      try {
        hma.localClueResult = reconstructLocalClues(input);
        hma.localClueInput = input;
      } catch (err) {
        hma.localClueInput = input;
        const msg = String(err?.message || '');
        hma.localClueError = msg.includes('CONTRADICTORY')
          ? 'Contradictory observation values on the same key (edit or remove conflicting line).'
          : 'Use the listed public observation format: (record|hint): key=value.';
      }
      onUpdate();
    };
    wrapper.querySelector('#btn-hma-clear-clues').onclick = () => {
      hma.localClueInput = '';
      hma.pipedContextNotes = [];
      hma.localClueError = null;
      hma.localClueResult = null;
      onUpdate();
    };
    const executeLocal = async (amount) => {
      if (hma.localApprovalBusy) return;
      const gen = custodyLifecycle.getGeneration();
      hma.localApprovalBusy = true;
      hma.localApprovalError = null;
      onUpdate();
      try {
        const chain = hma.localApprovalChain || await createLocalApprovalChain();
        if (!custodyLifecycle.isCurrent(gen)) return;
        hma.localApprovalAmount = String(amount ?? '100');
        hma.localApprovalChain = chain;
        const result = await chain.approve(amount);
        const historyVerified = await chain.verifyHistory();
        if (!custodyLifecycle.isCurrent(gen)) return;
        hma.localApprovalResult = { ...result, history_verified: historyVerified };
      } catch (error) {
        if (!custodyLifecycle.isCurrent(gen)) return;
        hma.localApprovalError = error instanceof Error ? error.message : 'LOCAL_EXECUTION_FAILED';
      } finally {
        if (custodyLifecycle.isCurrent(gen)) {
          hma.localApprovalBusy = false;
          onUpdate();
        }
      }
    };
    wrapper.querySelector('#btn-hma-local-approve').onclick = () => {
      const rawAmt = String(wrapper.querySelector('#hma-local-approval-amount').value ?? '').trim();
      if (!/^\d+$/.test(rawAmt)) {
        hma.localApprovalError = 'INVALID_INTEGER_AMOUNT';
        onUpdate();
        return;
      }
      executeLocal(rawAmt);
    };
    wrapper.querySelector('#btn-hma-local-revoke').onclick = () => executeLocal('0');
    wrapper.querySelector('#btn-hma-run-contracts').onclick = () => {
      const inv = wrapper.querySelector('#hma-mc-invariant').value;
      hma.contractCheckInvariant = inv;
      hma.contractComparisonResult = {
        abiComparison: compareIdenticalAbiImplementations(),
        effectComparison: compareIdenticalEffectDifferentCauses(),
        modelCheck: runBoundedContractModelCheck({ invariant: inv }),
        unsignedApprovalDemo: buildInspectableApprovalExplanation(),
        finiteDescentExample: evaluateFiniteDescent({
          hypotheses: [
            { id: 'H1', target: 'FUNDING_CASCADE', features: { amt: 'HIGH', perm: 'TRUE' } },
            { id: 'H2', target: 'PROXY_UPGRADE', features: { amt: 'HIGH', perm: 'FALSE' } },
          ],
          admittedObservations: [{ feature: 'amt', value: 'HIGH' }],
          candidateFeatures: ['perm'],
        }),
      };
      onUpdate();
    };
    wrapper.querySelector('#btn-hma-run-experiments').onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      try {
        const [cw, cwV3, ex] = await Promise.all([
          runExecutableCrosswalkVerification(),
          runExecutableCrosswalkV3Verification(),
          runAllHouseComparativeExperiments(),
        ]);
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        hma.crosswalkResult = cw;
        hma.crosswalkV3Result = cwV3;
        hma.experimentsResult = ex;
      } catch (err) {
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        hma.experimentsResult = { error: err?.message || 'EXPERIMENTS_FAILED' };
      }
      onUpdate();
    };
  } else if (state.room === 'bridge') {
    wrapper.querySelector('#btn-hma-export-packet').onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      hma.oracleStatementText = wrapper.querySelector('#hma-oracle-text').value;
      hma.oracleStatementAvailability = wrapper.querySelector('#hma-oracle-avail').value;
      hma.attemptVaultSecretSerialize = wrapper.querySelector('#hma-attempt-vault-secret').checked;

      try {
        const oracleLedger = compileCounterpartyOracleLedger({
          statements: [{
            id: 'c_interactive',
            timestamp_utc: new Date().toISOString(),
            statement_text: hma.oracleStatementText,
            availability: hma.oracleStatementAvailability,
            ambiguity: 'HIGH',
            attributed_confidence: hma.oracleStatementAvailability === 'UNAVAILABLE_MISSING' ? 0 : 0.65,
          }],
        });
        const recPacket = buildReciprocalExaminationPacket({
          caseId: 'hma-interactive-room5',
          oracleLedger,
        });
        const canVault = state.executionBoundary === 'OPERATOR_AUTHENTICATED'
          && state.sessionLifecycleState === SESSION_LIFECYCLE_STATES.AUTHENTICATED;
        const effectiveReceiver = (state.exportReceiverClass === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT && !canVault)
          ? RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT
          : state.exportReceiverClass;

        const exported = await exportHousePublicEvidencePacket({
          caseTitle: 'House of Many Addresses Synthetic Public Snapshot',
          publicDocs: [{ id: 'synth-pub-1', title: 'Synthetic Public Snapshot', text: 'Synthetic public address log sample' }],
          relationships: [{ relationshipId: 'rel_synth_1', dataClass: 'EXTENDED_PUBLIC_CLUSTER', sourceScope: 'WWW' }],
          reciprocalSummary: { unavailable_oracle_count: oracleLedger.unavailable_missing_count },
          receiverClass: effectiveReceiver,
          includeSecretMaterialAttempt: hma.attemptVaultSecretSerialize,
        });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        hma.reciprocalPacketResult = recPacket;
        hma.hmaPublicExportResult = exported;
      } catch (err) {
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        hma.hmaPublicExportResult = { blocked: true, export_allowed: false, error: err?.message || 'HMA_EXPORT_FAILED' };
      }
      onUpdate();
    };
    wrapper.querySelector('#btn-hma-preview-exit').onclick = () => {
      hma.fourWayExitPreview = compileReturnChamberPostconditions({
        visualRestActive: Boolean(state.restActive || state.visualRestOnly),
        epistemicStateRewound: false,
        localCustodyGenerationIncremented: false,
        privateBoundaryTerminated: false,
        remoteSessionStatus: state.sessionLifecycleState,
        externalReceiversPreviouslyNotified: [],
      });
      onUpdate();
    };
  }
}
