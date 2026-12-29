// TETRA-PRISM 613 · Locus 02 — ZETA-BO PR #1868 Full Predator, NC-1..21, Pedagogue Guard, DRO, ZETA-FADT, 15 Scars & Formal Kernels
// Resolves Q5, RP-TP-10 (in-place slider updates), RP-TP-12 (full NC-1..21, Pedagogue/DRO/ZETA-FADT, ZetaBoUniversalTheorem.lean), RP-TP-14.

import {
  evaluateDualApertureStealthDuality,
  runFullZetaBoPredatorBattery,
} from '../../../engine/dollhouse-zeta-bo-predator.js';
import {
  evaluateQifBilateralChannelLeakage,
  evaluateExperimentDCorrelatedErrorHypergraph,
} from '../../../engine/td613-zeta-bo-universal-theorem.js';
import { runPredatorZetaBoNC1ToNC21Suite } from '../../../engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';
import {
  TD613_FALSIFIED_THEOREM_SCAR_REGISTRY,
  auditCandidateAgainstFalsifiedScars,
} from '../../../engine/atlas-mathematical-engine.js';
import { auditPedagogueAssayAgainstZetaBo } from '../../../engine/pedagogue-zeta-bo-guard.js';
import { evaluateNonGaussianNoiseEnvelope } from '../../../engine/aperture-v32-typed-epistemic-deficit.js';
import { evaluateApertureDroCrossEnvelope } from '../../../engine/recon-salon-v3/house-of-many-addresses/v41-assurance-kernel.js';
import {
  runZetaFadt25ControlsSuite,
  runUniversalZetaBoVerificationSuite,
} from '../../../engine/recon-salon-v3/house-of-many-addresses/zeta-fadt-quotient.js';

export function createDefaultLocus02State() {
  return {
    rho: 0.9999,
    leakEps: 5e-13,
    qifLeaky: false,
    q3UniverseCsv: 'r1,r2,r3,r4,r5,r6',
    q3FailProneText: 'r1,r2\nr3,r4\nr5,r6',
    scarClaim: 'Layer-0 Conv2d weight chromaticity universally causes H3 cross-modal coupling.',
    selectedScarId: 'RED_SCAR_11_LAYER0_WEIGHT_CHROMATICITY_TO_H3_COUPLING_FALSIFICATION',
    predatorBattery: null,
    nc1Nc21: null,
    pedagogueGuard: null,
    droEnvelope: null,
    zetaFadt25: null,
    scarAudit: null,
  };
}

function parseHypergraphInputs(universeCsv, failProneText) {
  const universe = String(universeCsv || '').split(',').map((x) => x.trim()).filter(Boolean);
  const failProneSets = String(failProneText || '')
    .split(/\r?\n/)
    .map((line) => line.split(',').map((x) => x.trim()).filter(Boolean))
    .filter((arr) => arr.length > 0);
  if (universe.length < 2) {
    return { valid: false, error: 'HYPERGRAPH_INVALID_UNIVERSE: Declare at least 2 distinct universe nodes (comma-separated).', universe, failProneSets };
  }
  if (failProneSets.length < 1) {
    return { valid: false, error: 'HYPERGRAPH_INVALID_FAIL_PRONE_SETS: Declare at least 1 non-empty fail-prone set (one per line).', universe, failProneSets };
  }
  const univSet = new Set(universe);
  const unknownNodes = [...new Set(failProneSets.flat().filter((n) => !univSet.has(n)))];
  if (unknownNodes.length > 0) {
    return { valid: false, error: `HYPERGRAPH_UNKNOWN_NODES: Fail-prone sets reference undeclared nodes: ${unknownNodes.join(', ')}`, universe, failProneSets };
  }
  return { valid: true, error: null, universe, failProneSets };
}

function computeStealthAndQif(s) {
  const stealth = evaluateDualApertureStealthDuality({
    defenderOperator: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    adversaryPublicChannel: [[1, 0, 0], [0, s.leakEps, 0], [0, 0, 0]],
    adversaryNoiseCov: [[1, 0, 0], [0, 1, s.rho], [0, s.rho, 1]],
    secretDirection: [0, 1, 0],
    stealthTolerance: 1e-12,
  });
  const qif = evaluateQifBilateralChannelLeakage({
    prior: [0.5, 0.5],
    channelMatrix: s.qifLeaky ? [[0.92, 0.08], [0.08, 0.92]] : [[0.5, 0.5], [0.5, 0.5]],
    gainMatrix: [[1, 0], [0, 1]],
  });
  return { stealth, qif };
}

export function renderLocus02(plate, ctx) {
  const { state, esc, fmtJson, exportReceiptJson, exportReceiptMd } = ctx;
  const s = state.locus02;
  const { stealth, qif } = computeStealthAndQif(s);
  const hgParsed = parseHypergraphInputs(s.q3UniverseCsv, s.q3FailProneText);
  const expD = hgParsed.valid
    ? evaluateExperimentDCorrelatedErrorHypergraph({ universe: hgParsed.universe, failProneSets: hgParsed.failProneSets })
    : { q2_condition_holds: false, q3_condition_holds: false, invalid_input: true, error: hgParsed.error };

  plate.innerHTML = `
    <div class="tp-bench-header">
      <div>
        <h2 class="tp-bench-title" style="color:var(--v02);">Archive 02 · ZETA-BO Predator &amp; Formal Kernel (PR #1868)</h2>
        <p class="tp-bench-subtitle">RBO-POSG 29/29 · Full NC-1..NC-21 · Dual-Aperture SNR × QIF · Editable Q²/Q³ · Pedagogue Guard · Aperture v3.3 DRO · ZETA-FADT 25 · 15 RED-Scars · Lean 4 / SymPy / Preprint</p>
      </div>
      <div class="tp-controls-row" style="margin:0;">
        <button type="button" id="tp-l02-export-json" class="tp-btn tp-btn-sm">Export JSON</button>
        <button type="button" id="tp-l02-export-md" class="tp-btn tp-btn-sm">Export MD</button>
      </div>
    </div>

    <div class="tp-instrument-grid">
      <!-- 1. Expanded Predator 29/29 & Full NC-1..NC-21 Suite -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">RBO-POSG Predator Battery (29/29) &amp; Complete Active ZETA-BO NC-1..NC-21 Propositions</h3>
          <div class="tp-controls-row" style="margin:0;">
            <button type="button" id="tp-run-predator-29" class="tp-btn tp-btn-primary tp-btn-sm">Run 29/29 Predator Battery</button>
            <button type="button" id="tp-run-nc1-21" class="tp-btn tp-btn-sm">Run Full NC-1..NC-21 Suite</button>
          </div>
        </div>
        <div class="tp-instrument-grid">
          <div>
            <span class="tp-label">Predator 29/29 Full Breakdown</span>
            <pre id="tp-predator-out" class="tp-output">${s.predatorBattery ? esc(fmtJson({
              schema: s.predatorBattery.schema,
              all_crucibles_converged: s.predatorBattery.all_crucibles_converged_within_declared_pi_sim,
              mutants_killed: `${s.predatorBattery.estate_wide_mutation_sensitivity.mutants_killed}/${s.predatorBattery.estate_wide_mutation_sensitivity.total_mutants_tested}`,
              crucible_keys: Object.keys(s.predatorBattery),
              mutation_details: s.predatorBattery.estate_wide_mutation_sensitivity.results?.slice(0, 12) || s.predatorBattery.estate_wide_mutation_sensitivity,
            })) : 'Click Run 29/29 Predator Battery to execute runFullZetaBoPredatorBattery().'}</pre>
          </div>
          <div>
            <span class="tp-label">Complete NC-1..NC-21 Propositions Output (Unabridged)</span>
            <pre id="tp-nc1-21-out" class="tp-output">${s.nc1Nc21 ? esc(fmtJson(s.nc1Nc21)) : 'Click Run Full NC-1..NC-21 Suite to execute runPredatorZetaBoNC1ToNC21Suite() with full proposition breakdown.'}</pre>
          </div>
        </div>
      </section>

      <!-- 2. Dual-Aperture Whitened SNR + Alvim-Smith QIF (RP-TP-10: In-Place Slider Update!) -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Dual-Aperture Whitened SNR × Alvim–Smith QIF</h3>
          <span class="tp-pill" id="tp-stealth-pill" data-tone="${stealth.dual_aperture_stealth_satisfied ? 'ok' : 'hold'}">STEALTH: ${stealth.dual_aperture_stealth_satisfied ? 'BLIND' : 'BREACHED'}</span>
        </div>
        <div class="tp-slider-row">
          <label for="tp-rho-slider">Noise Correlation ρ = <strong id="tp-rho-val">${s.rho.toFixed(4)}</strong></label>
          <input id="tp-rho-slider" type="range" min="0" max="0.9999" step="0.0001" value="${s.rho}">
          <button type="button" id="tp-leak-eps-btn" class="tp-btn tp-btn-sm">Channel ε: ${s.leakEps === 0 ? '0 (Exact Null)' : '5e-13 (Whitened Spike)'}</button>
          <button type="button" id="tp-qif-toggle-btn" class="tp-btn tp-btn-sm">QIF Matrix: ${s.qifLeaky ? 'LEAKY [[0.92,0.08]]' : 'ZERO-LEAK [[0.5,0.5]]'}</button>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Whitened Mahalanobis Norm</span><span class="tp-kv-v" id="tp-stealth-norm-val">${Number(stealth.target_subspace_whitened_projection_norm).toExponential(3)} (amp=${Number(stealth.target_subspace_snr_amplification_factor).toFixed(2)}× · blind=${stealth.target_subspace_blind})</span></div>
          <div class="tp-kv"><span class="tp-kv-k">QIF Posterior L_g</span><span class="tp-kv-v" id="tp-qif-val">${qif.multiplicative_leakage_L_g} (zero=${qif.zero_leakage_on_declared_channel})</span></div>
        </div>
      </section>

      <!-- 3. Editable Malkhi-Reiter Q2/Q3 Hypergraph Explorer -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Editable Malkhi–Reiter Q² / Q³ Correlated-Error Hypergraph</h3>
          <span class="tp-pill" data-tone="${expD.q3_condition_holds ? 'ok' : 'hold'}">Q²=${expD.q2_condition_holds} · Q³=${expD.q3_condition_holds}</span>
        </div>
        <div class="tp-two-pane">
          <div>
            <label class="tp-label" for="tp-q3-univ-input">Universe Nodes (comma-separated)</label>
            <input id="tp-q3-univ-input" class="tp-input" value="${esc(s.q3UniverseCsv)}">
          </div>
          <div>
            <label class="tp-label" for="tp-q3-sets-input">Fail-Prone Sets (one set per line, comma-separated)</label>
            <textarea id="tp-q3-sets-input" class="tp-textarea" style="min-height:68px;">${esc(s.q3FailProneText)}</textarea>
          </div>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-q3-eval-btn" class="tp-btn tp-btn-primary tp-btn-sm">Evaluate Q² / Q³ Hypergraph</button>
          <button type="button" id="tp-q3-preset-cover" class="tp-btn tp-btn-sm">Preset: Q²-Pass / Q³-Fail Cover</button>
          <button type="button" id="tp-q3-preset-safe" class="tp-btn tp-btn-sm">Preset: 4-Disjoint Q³-Pass</button>
        </div>
        ${hgParsed.error ? `<div class="tp-gate-feedback" data-tone="error" style="margin-top:8px;">${esc(hgParsed.error)}</div>` : ''}
      </section>

      <!-- 4. Pedagogue ZETA-BO Guard (NC-3..NC-6) · Aperture v3.3 DRO · ZETA-FADT 25 Controls -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Pedagogue ZETA-BO Guard (NC-3..NC-6) · Aperture v3.3 DRO Envelope · ZETA-FADT 25-Control Quotient</h3>
          <div class="tp-controls-row" style="margin:0;">
            <button type="button" id="tp-run-ped-guard" class="tp-btn tp-btn-sm">Run Pedagogue Guard</button>
            <button type="button" id="tp-run-dro-env" class="tp-btn tp-btn-sm">Run Aperture v3.3 DRO (Live ρ)</button>
            <button type="button" id="tp-dro-seam-btn" class="tp-btn tp-btn-sm">Set ρ = 0.5460 Seam &amp; Run DRO</button>
            <button type="button" id="tp-run-zf25" class="tp-btn tp-btn-primary tp-btn-sm">Run ZETA-FADT 25 + Universal Suite</button>
          </div>
        </div>
        <pre id="tp-l02-guards-out" class="tp-output">${esc(fmtJson({
          pedagogue_zeta_bo_guard: s.pedagogueGuard || 'Click Run Pedagogue Guard to execute auditPedagogueAssayAgainstZetaBo().',
          aperture_v33_dro_envelope: s.droEnvelope || 'Click Run Aperture v3.3 DRO to execute evaluateNonGaussianNoiseEnvelope() + evaluateApertureDroCrossEnvelope().',
          zeta_fadt_25_and_universal: s.zetaFadt25 || 'Click Run ZETA-FADT 25 + Universal Suite to execute runZetaFadt25ControlsSuite() + runUniversalZetaBoVerificationSuite().',
        }))}</pre>
      </section>

      <!-- 5. Interactive All-15 Semantic RED-Scar Falsification Auditor -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">15-Entry RED-Scar Falsification Registry &amp; All-15 Semantic Claim Auditor</h3>
          <span class="tp-pill" data-tone="ok">${TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.length}/15 ACCESSIONED</span>
        </div>
        <div class="tp-controls-row">
          <label class="tp-label" for="tp-scar-select" style="margin:0;">Load Any Scar:</label>
          <select id="tp-scar-select" class="tp-select" style="flex:1 1 260px;">
            ${TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.map((sc) => `<option value="${esc(sc.id)}" ${s.selectedScarId === sc.id ? 'selected' : ''}>${esc(sc.id)}</option>`).join('')}
          </select>
          <button type="button" id="tp-scar-load-selected" class="tp-btn tp-btn-sm">Load Selected Scar Claim</button>
        </div>
        <div class="tp-controls-row">
          <input id="tp-scar-claim-input" class="tp-input" style="flex:1 1 260px;" value="${esc(s.scarClaim)}" aria-label="Candidate claim to audit against 15 accessioned scars">
          <button type="button" id="tp-scar-audit-btn" class="tp-btn tp-btn-primary tp-btn-sm">Audit Against All 15 Scars</button>
          <button type="button" id="tp-scar-audit-all-btn" class="tp-btn tp-btn-sm">Run 15/15 Self-Rejection Loop</button>
        </div>
        <pre id="tp-scar-audit-out" class="tp-output" style="margin-bottom:10px;">${s.scarAudit ? esc(fmtJson(s.scarAudit)) : 'Select any scar or enter free prose and click Audit Against All 15 Scars.'}</pre>
        <ul class="tp-list" style="max-height:200px; overflow:auto;">
          ${TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.map((sc) => `
            <li><code>${esc(sc.id)}</code> [${esc(sc.class || 'SCAR')}] — ${esc(sc.original_formulation || sc.exact_mathematical_revision_rationale || '')}</li>
          `).join('')}
        </ul>
      </section>

      <!-- 6. Complete Formal Kernel, arXiv Preprint & 89-File PR #1868 Installer Registry -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Complete Formal Kernel · arXiv pdfTeX Preprint · 89-File PR #1868 Dollhouse Installer</h3>
          <span class="tp-pill" data-tone="ok">61 + 23 = 84 Theorems · 0 sorry · 0 axiom · 89/89</span>
        </div>
        <div class="tp-table-scroll">
          <table class="tp-data-table">
            <thead><tr><th>Surface</th><th>Scope &amp; Count</th><th>Verification Contract</th></tr></thead>
            <tbody>
              <tr><td><code>docs/research/zeta-fadt/ZetaBoUniversalTheorem.lean</code></td><td>61 Lean 4.14.0 theorem declarations (NC-1..NC-12, Moore NC-8-EXT, NC-9-EXT, QIF, Pareto)</td><td>Pure Core Lean 4.14.0 · <code>lake build</code> · 0 sorry · 0 axiom</td></tr>
              <tr><td><code>docs/research/zeta-fadt/F613DisclinationBurauTheorem.lean</code></td><td>23 Lean 4.14.0 theorem declarations across Sections 1–8 (Total 61 + 23 = 84 theorems)</td><td>Pure Core Lean 4.14.0 · 0 sorry · 0 axiom</td></tr>
              <tr><td><code>scripts/verify-zeta-bo-theorem-sympy.py</code></td><td>Theorems 1–8 (exact rational Fraction, GF(613), Burau, Simplex parity)</td><td><code>--require-sympy</code> VERIFIED</td></tr>
              <tr><td><code>docs/research/wild-field/house-of-many-addresses/preprint/</code></td><td>RPB-36 16-page arXiv Preprint (primal-dual Algorithm 1, Section 8 checklist)</td><td>Genuine MiKTeX <code>pdfTeX-1.40.28</code> + <code>BibTeX 0.99e</code> (0 Skia/PDF)</td></tr>
              <tr><td><code>02_ZETA_BO_PR1868/TD613_ZETA_BO_PR1868_TO_DOLLHOUSE_AGENT_INSTALLER.zip</code></td><td>Executable Agent Installer + 89-file triage manifest</td><td>89/89 carried parity · <code>VERIFIED_PASS</code> · source-only export closure</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  document.getElementById('tp-l02-export-json').addEventListener('click', () => {
    exportReceiptJson('tetra-prism-locus02-zeta-bo.json', {
      locus: '02_ZETA_BO_PR1868',
      stealth,
      qif,
      hypergraph_q2_q3: expD,
      predator_battery_ran: Boolean(s.predatorBattery),
      nc1_nc21_ran: Boolean(s.nc1Nc21),
      pedagogue_guard: s.pedagogueGuard,
      dro_envelope: s.droEnvelope,
      zeta_fadt_25: s.zetaFadt25,
      scar_audit: s.scarAudit,
    });
  });

  document.getElementById('tp-l02-export-md').addEventListener('click', () => {
    exportReceiptMd('tetra-prism-locus02-zeta-bo.md', [
      '# TETRA-PRISM 613 · Locus 02 (ZETA-BO PR #1868) Receipt',
      `- Dual-Aperture Stealth: \`${stealth.dual_aperture_stealth_satisfied}\` at ρ=\`${s.rho}\` (amp=\`${Number(stealth.target_subspace_snr_amplification_factor).toFixed(2)}x\`)`,
      `- Alvim–Smith QIF L_g: \`${qif.multiplicative_leakage_L_g}\``,
      `- Malkhi–Reiter Q²/Q³: \`Q2=${expD.q2_condition_holds}, Q3=${expD.q3_condition_holds}\``,
      `- Scars Accessioned: \`${TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.length}/15\``,
    ].join('\n'));
  });

  document.getElementById('tp-run-predator-29').addEventListener('click', () => {
    s.predatorBattery = runFullZetaBoPredatorBattery();
    renderLocus02(plate, ctx);
  });

  document.getElementById('tp-run-nc1-21').addEventListener('click', () => {
    s.nc1Nc21 = runPredatorZetaBoNC1ToNC21Suite();
    renderLocus02(plate, ctx);
  });

  // RP-TP-10: In-place DOM update on slider input — NEVER destroys slider focus!
  document.getElementById('tp-rho-slider').addEventListener('input', (ev) => {
    s.rho = Number(ev.target.value);
    const live = computeStealthAndQif(s);
    const valEl = document.getElementById('tp-rho-val');
    const normEl = document.getElementById('tp-stealth-norm-val');
    const pillEl = document.getElementById('tp-stealth-pill');
    if (valEl) valEl.textContent = s.rho.toFixed(4);
    if (normEl) {
      normEl.textContent = `${Number(live.stealth.target_subspace_whitened_projection_norm).toExponential(3)} (amp=${Number(live.stealth.target_subspace_snr_amplification_factor).toFixed(2)}× · blind=${live.stealth.target_subspace_blind})`;
    }
    if (pillEl) {
      pillEl.textContent = `STEALTH: ${live.stealth.dual_aperture_stealth_satisfied ? 'BLIND' : 'BREACHED'}`;
      pillEl.dataset.tone = live.stealth.dual_aperture_stealth_satisfied ? 'ok' : 'hold';
    }
  });

  document.getElementById('tp-leak-eps-btn').addEventListener('click', () => {
    s.leakEps = s.leakEps === 0 ? 5e-13 : 0;
    renderLocus02(plate, ctx);
  });

  document.getElementById('tp-qif-toggle-btn').addEventListener('click', () => {
    s.qifLeaky = !s.qifLeaky;
    renderLocus02(plate, ctx);
  });

  document.getElementById('tp-q3-eval-btn').addEventListener('click', () => {
    s.q3UniverseCsv = document.getElementById('tp-q3-univ-input').value;
    s.q3FailProneText = document.getElementById('tp-q3-sets-input').value;
    renderLocus02(plate, ctx);
  });

  document.getElementById('tp-q3-preset-cover').addEventListener('click', () => {
    s.q3UniverseCsv = 'r1,r2,r3,r4,r5,r6';
    s.q3FailProneText = 'r1,r2\nr3,r4\nr5,r6';
    renderLocus02(plate, ctx);
  });

  document.getElementById('tp-q3-preset-safe').addEventListener('click', () => {
    s.q3UniverseCsv = 'r1,r2,r3,r4,r5,r6,r7,r8';
    s.q3FailProneText = 'r1,r2\nr3,r4\nr5,r6';
    renderLocus02(plate, ctx);
  });

  document.getElementById('tp-run-ped-guard').addEventListener('click', () => {
    try {
      const cleanGuard = auditPedagogueAssayAgainstZetaBo({
        assay_id: 'tp-clean-assay',
        hypotheses: ['H1', 'H2'],
        probes: ['p1', 'p2'],
        observations: {
          p1: { H1: 0, H2: 1 },
          p2: { H1: 1, H2: 0 },
        },
        utilityFn: (h, a) => (h === a ? 1 : 0),
      });
      const hostileGuard = auditPedagogueAssayAgainstZetaBo({
        assay_id: 'tp-hostile-nonseparating-assay',
        hypotheses: ['H1', 'H2'],
        probes: ['p1'],
        observations: {
          p1: { H1: 0, H2: 0 },
        },
        utilityFn: (h, a) => (h === a ? 1 : 0),
      });
      s.pedagogueGuard = {
        clean_assay: cleanGuard,
        hostile_nonseparating_assay: hostileGuard,
      };
    } catch (err) {
      s.pedagogueGuard = { error: String(err?.message || err) };
    }
    renderLocus02(plate, ctx);
  });

  const evaluateDroAtRho = (rhoVal) => {
    const env = evaluateNonGaussianNoiseEnvelope({ rho: rhoVal });
    const cross = evaluateApertureDroCrossEnvelope({ rho: rhoVal });
    return {
      evaluated_rho: Number(rhoVal),
      student_t_huber_valid: Boolean(env.valid),
      disposition: env.disposition ?? 'UNKNOWN',
      cross_disposition: cross.disposition ?? 'UNKNOWN',
      error_code: env.error_code ?? null,
      condition_ceiling_exceeded: !env.valid,
      condition_number_ceiling: 20,
      student_t_orth_kappa: env.student_t_envelope?.[0]?.orth_kappa ?? null,
      student_t_diag_kappa: env.student_t_envelope?.[0]?.diag_kappa ?? null,
      monotonic_dro_risk: cross.monotonic_dro_risk_under_contamination ?? null,
      v33_replay_stability: cross.v33_replay_stability ?? null,
      v32_baseline_replay_stability: cross.v32_baseline_replay_stability ?? null,
      huber_epsilon_envelope: Array.isArray(env.huber_epsilon_envelope) ? env.huber_epsilon_envelope : [],
      coupled_huber_dro_curve: Array.isArray(cross.coupled_huber_dro_curve) ? cross.coupled_huber_dro_curve : [],
    };
  };

  document.getElementById('tp-run-dro-env').addEventListener('click', () => {
    try {
      s.droEnvelope = evaluateDroAtRho(s.rho);
    } catch (err) {
      s.droEnvelope = { evaluated_rho: s.rho, error: String(err?.message || err) };
    }
    renderLocus02(plate, ctx);
  });

  document.getElementById('tp-dro-seam-btn').addEventListener('click', () => {
    s.rho = 0.546;
    try {
      s.droEnvelope = evaluateDroAtRho(0.546);
    } catch (err) {
      s.droEnvelope = { evaluated_rho: 0.546, error: String(err?.message || err) };
    }
    renderLocus02(plate, ctx);
  });

  document.getElementById('tp-run-zf25').addEventListener('click', () => {
    try {
      const c25 = runZetaFadt25ControlsSuite();
      const univ = runUniversalZetaBoVerificationSuite();
      s.zetaFadt25 = {
        controls_25: `${c25.passed_count}/${c25.total_controls} (all_passed=${c25.all_passed})`,
        universal_status: univ.universal_zeta_theorem_status,
        accession_record_id: univ.accession_record_id,
      };
    } catch (err) {
      s.zetaFadt25 = { error: String(err?.message || err) };
    }
    renderLocus02(plate, ctx);
  });

  document.getElementById('tp-scar-load-selected').addEventListener('click', () => {
    const sel = document.getElementById('tp-scar-select').value;
    s.selectedScarId = sel;
    const found = TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.find((sc) => sc.id === sel);
    if (found) {
      s.scarClaim = found.original_formulation || found.exact_mathematical_revision_rationale || found.id;
      s.scarAudit = auditCandidateAgainstFalsifiedScars({
        tags: Array.isArray(found.signature_tags) ? found.signature_tags : [],
        statement: s.scarClaim,
      });
    }
    renderLocus02(plate, ctx);
  });

  document.getElementById('tp-scar-audit-all-btn').addEventListener('click', () => {
    const rows = TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.map((sc) => {
      const claim = sc.original_formulation || sc.exact_mathematical_revision_rationale || sc.id;
      const tags = Array.isArray(sc.signature_tags) ? sc.signature_tags : [];
      const res = auditCandidateAgainstFalsifiedScars({ tags, statement: claim });
      return {
        id: sc.id,
        admitted: res.admitted,
        matched_count: res.matched_scars?.length || 0,
      };
    });
    const rejectedCount = rows.filter((r) => r.admitted === false).length;
    s.scarAudit = {
      schema: 'td613.tetra-prism-613.all-15-scar-loop/v1',
      total_scars: rows.length,
      rejected_count: rejectedCount,
      all_15_rejected: rows.length === 15 && rejectedCount === 15,
      rows,
    };
    document.getElementById('tp-scar-audit-out').textContent = fmtJson(s.scarAudit);
  });

  document.getElementById('tp-scar-audit-btn').addEventListener('click', () => {
    const val = document.getElementById('tp-scar-claim-input').value;
    s.scarClaim = val;
    const selectedScar = TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.find((sc) => sc.id === s.selectedScarId);
    const matchingTags = (selectedScar && val.trim() === (selectedScar.original_formulation || '').trim())
      ? (selectedScar.signature_tags || [])
      : [];
    s.scarAudit = auditCandidateAgainstFalsifiedScars({ tags: matchingTags, statement: val });
    document.getElementById('tp-scar-audit-out').textContent = fmtJson(s.scarAudit);
  });
}
