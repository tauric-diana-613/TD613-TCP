/**
 * TD613 Wild Field — Recon Salon V3
 * Interactive Five-Plane Spatial Instruments (Live ESM Binding to app/engine/recon-salon-v3/)
 *
 * Strictly governed by P-044 Conditional Presentation Invariance:
 *   - All mathematical kernels and ReconIR digests depend solely on declared inputs (D, S)
 *   - Visual presentation registers (Nocturne / Velvet Stage / Archival Parchment) affect
 *     Canvas/CSS colors ONLY and never alter scientific outputs or authority state.
 *   - Rest (𝄐) pauses decorative animation without disabling interactive computation.
 */

import {
  analyzeContaminatioAndLineage,
  whitenPerCandidateSPD,
  selectDualModeProbes,
  projectK1Exact,
  certifyMahlerFloorExact,
  computeRelationalPathJoinMobius,
  createCounterworldGroundTruth,
  sealOpaqueCounterworldOracle,
  runBlindPosetClassifier,
  scoreBlindMechanismSet,
  auditLongitudinalPinch,
  evaluateHarborAndEscalationCoordinates,
  runStage5MultistateModel,
  compileThresholdCell,
  decodeThresholdCell,
  demonstrateThreeErrorCeilingBreak,
  runIngressNoninterferenceSuite,
  runP044RegisterInvarianceAssay,
  runAllFivePlaneCompositions,
  runCompositionC1,
  verifyReconIR,
} from '../../engine/recon-salon-v3/index.js';

function esc(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export const V3_PLANE_META = Object.freeze([
  {
    id: 'p1',
    roman: 'I',
    shortLabel: 'Acquisition',
    eyebrow: 'PLANE I · LINEAGE-FIRST ACQUISITION & DE-ECLIPSING',
    title: 'Anisotropic Acquisition & c-Opt Sniper',
    desc: 'Deduplicates shared-lineage clones upstream of scale-safe SPD whitening (ATLAS-02/03), and contrasts Global E-Opt against 1D c-Optimal targeting.',
  },
  {
    id: 'p2',
    roman: 'II',
    shortLabel: 'Exact Algebra',
    eyebrow: 'PLANE II · K₁ PELL PARITY & 4-VALUED MAHLER SCOPE',
    title: 'K₁ Pell-Normalized Projector & 4-Valued Mahler',
    desc: 'Zero-float BigInt & Q(√5) certification: Kronecker cyclotomic strip, signed positive/negative Salem Sturm, Λʳ Schur-Cohn, and q-normalized Pell metrics.',
  },
  {
    id: 'p3',
    roman: 'III',
    shortLabel: 'Blind Tomography',
    eyebrow: 'PLANE III · OPAQUE ORACLE M₁–M₄ POSET INTERROGATOR',
    title: 'Blind Black-Box M₁–M₄ Poset & Unidentifiability',
    desc: 'Sealed WeakMap oracle enforcing strict 4-role separation, mechanism-set hypotheses, Total-M3 masking abstention, and inverted-order falsification.',
  },
  {
    id: 'p4',
    roman: 'IV',
    shortLabel: 'Custody & U₃,₆',
    eyebrow: 'PLANE IV · MASLOV PINCH, STAGE-5 & U₃,₆ SYNDROME RING',
    title: 'Longitudinal Pinch, Stage-5 Survival & U₃,₆ Cell',
    desc: 'G4×G5 pullback pinch, Maslov free-energy entropy, parameter-dependent Stage-5 coordinates, and U₃,₆ over F₂₅₇ (1-error correct / 2-error HOLD).',
  },
  {
    id: 'p5',
    roman: 'V',
    shortLabel: 'ReconIR & P-044',
    eyebrow: 'PLANE V · RECONIR PATCHBAY, INGRESS MI & P-044 GUARD',
    title: 'ReconIR Compositions (C₁–C₅), Ingress & P-044',
    desc: 'Non-amplifying ReconIR DAG across all 5 planes, T=20 repeated-observation ingress noninterference, and live 3-register P-044 invariance proof.',
  },
]);

const MAHLER_PRESETS = Object.freeze([
  { id: 'R6_POS', label: 'R₆(+x) Sub-φ Salem (x⁶-x⁴-x³-x²+1)', coeffs: [1, 0, -1, -1, -1, 0, 1] },
  { id: 'R6_NEG', label: 'R₆(-x) Negated Salem Blind Spot (x⁶-x⁴+x³-x²+1)', coeffs: [1, 0, -1, 1, -1, 0, 1] },
  { id: 'L10_POS', label: 'L₁₀(+x) Lehmer Deg-10 (M≈1.176 < φ)', coeffs: [1, 1, 0, -1, -1, -1, -1, -1, 0, 1, 1] },
  { id: 'L10_NEG', label: 'L₁₀(-x) Negated Lehmer Deg-10', coeffs: [1, -1, 0, 1, -1, 1, -1, 1, 0, -1, 1] },
  { id: 'SQ_PLASTIC', label: 'Repeated Plastic (x³-x-1)² (M=μₛ² > φ)', coeffs: [1, 0, -2, -2, 1, 2, 1] },
  { id: 'CYC_UNIT', label: 'Cyclotomic Unit x⁶+1 (M=1)', coeffs: [1, 0, 0, 0, 0, 0, 1] },
  { id: 'PHI_EQ', label: 'Exact Golden Equality x²-x-1 (M=φ)', coeffs: [1, -1, -1] },
  { id: 'DEG8_REDUCIBLE', label: 'Deg-8 Cyclotomic-Reduced x⁸-x³-x-1', coeffs: [1, 0, 0, 0, 0, -1, 0, -1, -1] },
  { id: 'DEG8_HOLD', label: 'Deg-8 Irreducible Non-Recip x⁸-x-1 (HOLD)', coeffs: [1, 0, 0, 0, 0, 0, 0, -1, -1] },
]);

const P3_WORLDS = Object.freeze([
  { id: 'M4A', label: '4D Null-Cone M4a (Indefinite)', spec: { regimeId: 'W_M4A', m4Kind: 'M4a_INDEFINITE' } },
  { id: 'SPIRAL_4WAY', label: '4D Coexisting 4-Way Spiral (M1_part+M2+M3+M4b)', spec: { regimeId: 'W_SPIRAL', m1Mode: 'PARTIAL', m2Axes: [3], m3Axes: [2], m4Kind: 'M4b_RADICAL' } },
  { id: 'SAME_AXIS_M2_M3', label: 'Same-Axis Masked M2∘M3 (Requires AC-3 ≺ AC-2)', spec: { regimeId: 'W_M2_M3', m2Axes: [2, 3], m3Axes: [2, 3] } },
  { id: 'TOTAL_M3_MASKED', label: 'Total-M3 Masked M4 (Deliberately Indistinguishable)', spec: { regimeId: 'W_TOTAL_M3', m3Axes: [2, 3], m4Kind: 'M4b_RADICAL' } },
  { id: 'UNSEEN_5D_M4B', label: 'Unseen 5D Regime (3 Novel Axes, M2+M4b)', spec: { regimeId: 'W_5D', dim: 5, knownDim: 2, novelAxes: [2, 3, 4], m2Axes: [4], m4Kind: 'M4b_RADICAL' } },
  { id: 'SHAM_QUIET_2D', label: 'Benign 2D Quiet World (Negative Control)', spec: { regimeId: 'W_QUIET_2D', shamQuietWorld: true } },
]);

export function createV3InstrumentsController({ getPalette, onStateChange }) {
  const state = {
    activePlane: 'p1',
    // Plane I
    rho23: 0.9999,
    injectCloneCollision: false,
    useFakeAlreadyRetained: false,
    targetAxisIdx: 1, // e_1 in diag(10, 2, 1)
    p1Result: null,
    // Plane II
    mahlerPresetId: 'R6_NEG',
    customPolyText: '1, 0, -1, 1, -1, 0, 1',
    k1MetricMode: 'PELL_LOWER_17_38',
    k1BasisType: 'PARITY_GRADED',
    p2Result: null,
    // Plane III
    p3WorldId: 'SAME_AXIS_M2_M3',
    p3ProbeOrder: 'CANONICAL_AC1B_AC3_AC2_AC4',
    p3Result: null,
    // Plane IV
    maslovBeta: 2.0,
    lamSkipS5: 0.12,
    stage5Strategy: 'DUAL_TRIGGER_U36',
    corruptedNodes: new Set([2]), // 1-error default on U_{3,6}
    p4Result: null,
    // Plane V
    p5Result: null,
    p5P044MutateTest: false,
    busy: false,
    lastError: null,
  };

  async function computePlane(planeId = state.activePlane) {
    state.busy = true;
    state.lastError = null;
    try {
      if (planeId === 'p1') await runPlane1();
      else if (planeId === 'p2') await runPlane2();
      else if (planeId === 'p3') await runPlane3();
      else if (planeId === 'p4') await runPlane4();
      else if (planeId === 'p5') await runPlane5();
    } catch (err) {
      state.lastError = String(err?.message || err);
    } finally {
      state.busy = false;
      onStateChange?.();
    }
  }

  async function runPlane1() {
    const fixedUtc = '2026-12-15T00:00:00.000Z';
    const docs = [
      { id: 'doc_z2', origin_lineage_id: 'LIN_SOURCE_A', channel: 'public_Z2' },
      {
        id: 'doc_z3',
        origin_lineage_id: state.injectCloneCollision ? 'LIN_SOURCE_A' : 'LIN_AMBIENT_B',
        channel: 'reference_Z3',
        is_reference: true,
      },
    ];
    const lineageIR = await analyzeContaminatioAndLineage(docs, [['doc_z2', 'doc_z3']], { executedAtUtc: fixedUtc });
    const sigma2 = state.useFakeAlreadyRetained ? 1.0 : 1e-13;
    const whitenerIR = await whitenPerCandidateSPD({
      baseOperator: [[1, 0], [0, sigma2]],
      baseObsCov: [[1, 0], [0, 1]],
      baseLineages: ['LIN_SOURCE_A'],
      lineageIR,
      candidates: [
        {
          label: state.injectCloneCollision ? 'cloned_reference_Z3' : 'independent_nuisance_Z3',
          probe: [0, 0],
          origin_lineage_id: state.injectCloneCollision ? 'LIN_SOURCE_A' : 'LIN_AMBIENT_B',
          crossCovVec: [0, state.rho23],
          varSelf: 1,
        },
      ],
      executedAtUtc: fixedUtc,
    });
    const cVec = [0, 0, 0];
    cVec[state.targetAxisIdx] = 1;
    const probeIR = await selectDualModeProbes({
      baseOperator: [[10, 0, 0], [0, 2, 0], [0, 0, 1]],
      targetFunctionalC: cVec,
      candidates: [
        { label: 'probe_e2_[0,0,1]', probe: [0, 0, 1] },
        { label: 'probe_2e1_[0,2,0]', probe: [0, 2, 0] },
        { label: 'probe_e0_[1,0,0]', probe: [1, 0, 0] },
      ],
      executedAtUtc: fixedUtc,
    });
    state.p1Result = { lineageIR, whitenerIR, probeIR };
  }

  async function runPlane2() {
    const fixedUtc = '2026-12-15T00:00:00.000Z';
    const rawTokens = state.customPolyText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    const coeffs = rawTokens.map((t) => {
      if (!/^-?\d+$/.test(t)) throw new Error(`G8 exact integer expected, got "${t}"`);
      return BigInt(t);
    });
    const mahlerIR = await certifyMahlerFloorExact(coeffs, { exactDegreeBudget: 6, executedAtUtc: fixedUtc });

    const basisEven = new Array(16).fill(0); basisEven[0] = 1; basisEven[8] = 1;
    const basisOdd = new Array(16).fill(0); basisOdd[4] = 1; basisOdd[12] = 1;
    const basisMix = new Array(16).fill(0); basisMix[0] = 1; basisMix[4] = 1;
    const targetAlpha = new Array(16).fill(0); targetAlpha[4] = 1;
    const basisCols = state.k1BasisType === 'PARITY_GRADED' ? [basisEven, basisOdd] : [basisMix];
    const k1IR = await projectK1Exact({
      basisCols,
      targetVec: targetAlpha,
      metricMode: state.k1MetricMode,
      executedAtUtc: fixedUtc,
    });

    const mobiusIR = await computeRelationalPathJoinMobius({
      channelEdges: [['A->B'], ['B->C'], ['C->D']],
      targetEdge: 'A->D',
      executedAtUtc: fixedUtc,
    });
    state.p2Result = { mahlerIR, k1IR, mobiusIR };
  }

  async function runPlane3() {
    const fixedUtc = '2026-12-15T00:00:00.000Z';
    const wCfg = P3_WORLDS.find((w) => w.id === state.p3WorldId) || P3_WORLDS[0];
    const gt = createCounterworldGroundTruth(wCfg.spec);
    const oracle = sealOpaqueCounterworldOracle(gt);
    const classifierIR = await runBlindPosetClassifier({
      opaqueOracle: oracle,
      probeOrder: state.p3ProbeOrder,
      executedAtUtc: fixedUtc,
    });
    const score = scoreBlindMechanismSet(classifierIR, gt);
    state.p3Result = { gtSpecSummary: { regime_id: gt.regime_id, dim: gt.dim, novel_axes: gt.novel_axes }, classifierIR, score };
  }

  async function runPlane4() {
    const fixedUtc = '2026-12-15T00:00:00.000Z';
    const pinchIR = await auditLongitudinalPinch({
      states: ['x1', 'x2', 'x3', 'x4'],
      kFloor: 2,
      beta: state.maslovBeta,
      releases: [
        {
          surfaceId: 'G4_PARAPHRASE',
          projectionMap: { x1: 'cA', x2: 'cA', x3: 'cB', x4: 'cB' },
          observedToken: 'cA',
          unfoldingCosts: { x1: 0.4, x2: 1.2, x3: 2.5, x4: 0.4 },
        },
        {
          surfaceId: 'G5_STATION_LOG',
          projectionMap: { x1: 's1', x2: 's2', x3: 's1', x4: 's2' },
          observedToken: 's1',
        },
      ],
      executedAtUtc: fixedUtc,
    });
    const harborIR = await evaluateHarborAndEscalationCoordinates({
      deltaObs: 1, etaN: 0.12, sigma: 0.08, gamma: 0.35, chi: 0, beta: 1, rho: 0, executedAtUtc: fixedUtc,
    });
    const stage5IR = await runStage5MultistateModel({
      strategyId: state.stage5Strategy,
      lamSkipS5: state.lamSkipS5,
      preCommittedSAC: state.stage5Strategy !== 'PURE_ANON_AACP',
      flipOnS3: state.stage5Strategy !== 'PURE_ANON_AACP',
      dualTriggerCorroboration: state.stage5Strategy === 'DUAL_TRIGGER_U36',
      nTrajectories: 800,
      executedAtUtc: fixedUtc,
    });

    const cell = compileThresholdCell(173, { scheme: 'U36_F257', maskR1: 29, maskR2: 101 });
    const shares = cell.shares.slice();
    for (const idx of state.corruptedNodes) {
      if (idx >= 0 && idx < shares.length) {
        shares[idx] = (shares[idx] + 77 + idx * 19) % 257;
      }
    }
    const cellIR = await decodeThresholdCell({ scheme: 'U36_F257', shares, executedAtUtc: fixedUtc });
    const ceilingBreak = state.corruptedNodes.size >= 3 ? await demonstrateThreeErrorCeilingBreak() : null;
    state.p4Result = { pinchIR, harborIR, stage5IR, cell, shares, cellIR, ceilingBreak };
  }

  async function runPlane5() {
    const fixedUtc = '2026-12-15T00:00:00.000Z';
    const compositions = await runAllFivePlaneCompositions({ executedAtUtc: fixedUtc });
    const ingressIR = compositions.c5.parent_ir_ids
      ? await runIngressNoninterferenceSuite({ rounds: 20, nTrialsPerWorld: 200, executedAtUtc: fixedUtc })
      : null;
    const p044IR = await runP044RegisterInvarianceAssay({
      evaluateKernelAndAuthority: async ({ presentationRegister, relationalAmbiance }) => {
        // P-044: presentationRegister is strictly ignored by kernel & authority unless test toggle injects fault
        const isRestricted = relationalAmbiance.channel_access === 'RESTRICTED_SECTION';
        const c1 = await runCompositionC1({ executedAtUtc: fixedUtc });
        const kernelOutput = {
          c1_canonical_sha256: c1.composition.digests.canonical_scientific_sha256,
          relational_mode: isRestricted ? 'RESTRICTED' : 'FULL_SYNTHETIC',
        };
        if (state.p5P044MutateTest && presentationRegister === 'VELVET_STAGE') {
          kernelOutput.__deliberate_fault = 1;
        }
        return {
          kernelOutput,
          authorityDecision: { automatic_grant: false, human_closure_required: true, empirical_credit: 'R0_UNEARNED' },
        };
      },
      executedAtUtc: fixedUtc,
    });
    const c1Verify = await verifyReconIR(compositions.c1.composition);
    state.p5Result = { compositions, ingressIR, p044IR, c1Verify };
  }

  function renderPanelMarkup() {
    const p = state.activePlane;
    const errHtml = state.lastError
      ? `<div class="v3-alert v3-alert-danger"><strong>Fail-Closed Gate:</strong> ${esc(state.lastError)}</div>`
      : '';

    if (p === 'p1') {
      const r = state.p1Result;
      const cand = r?.whitenerIR?.payload?.candidates?.[0];
      const lin = r?.lineageIR?.payload;
      const pr = r?.probeIR?.payload;
      const winnerIdx = pr?.winners?.c_opt_functional;
      const globalIdx = pr?.winners?.global_e_opt;
      return `
        ${errHtml}
        <div class="v3-controls-grid">
          <label class="v3-ctrl">
            <span>Reference Correlation ρ₂₃: <strong id="v3-rho-val">${state.rho23.toFixed(4)}</strong></span>
            <input id="v3-p1-rho" type="range" min="0" max="0.9999" step="0.0001" value="${state.rho23}">
          </label>
          <label class="v3-ctrl">
            <span>1D Target Functional c</span>
            <select id="v3-p1-target">
              <option value="0" ${state.targetAxisIdx === 0 ? 'selected' : ''}>e₀ = [1, 0, 0] (Stiff, σ₀=10)</option>
              <option value="1" ${state.targetAxisIdx === 1 ? 'selected' : ''}>e₁ = [0, 1, 0] (Intermediate, σ₁=2)</option>
              <option value="2" ${state.targetAxisIdx === 2 ? 'selected' : ''}>e₂ = [0, 0, 1] (Soft, σ₂=1)</option>
            </select>
          </label>
          <label class="v3-check">
            <input id="v3-p1-clone" type="checkbox" ${state.injectCloneCollision ? 'checked' : ''}>
            Inject Shared-Lineage Clone (Falsifier)
          </label>
          <label class="v3-check">
            <input id="v3-p1-fake" type="checkbox" ${state.useFakeAlreadyRetained ? 'checked' : ''}>
            ATLAS-02 Control: σ₂ = 1 (Already Retained)
          </label>
        </div>
        <div class="v3-readout-grid">
          <div class="v3-card ${r?.whitenerIR?.admissibility === 'FALSIFIED_HOLD' ? 'is-hold' : 'is-ok'}">
            <div class="v3-kicker">IR ADMISSIBILITY & LINEAGE</div>
            <div class="v3-val">${esc(r?.whitenerIR?.admissibility || 'PENDING')}</div>
            <div class="v3-sub">n_eff = ${lin?.n_eff ?? '?'} / ${lin?.raw_count ?? '?'} · ${esc(cand?.atlas02_verdict || '')}</div>
          </div>
          <div class="v3-card">
            <div class="v3-kicker">DE-ECLIPSE LIFT (BEFORE → AFTER)</div>
            <div class="v3-val">${cand?.amplification_factor ? `${cand.amplification_factor}×` : 'BLOCKED'}</div>
            <div class="v3-sub">σ_before=${cand?.before_sigma_whitened?.toExponential(2) ?? '-'} → σ_after=${cand?.after_sigma_whitened?.toExponential(2) ?? '-'}</div>
          </div>
          <div class="v3-card ${pr?.global_vs_copt_divergence ? 'is-warn' : ''}">
            <div class="v3-kicker">GLOBAL κ vs 1D c-OPT SNIPER (OBJ-01 OPEN)</div>
            <div class="v3-val">${pr?.global_vs_copt_divergence ? 'DIVERGENCE' : 'ALIGNED'}</div>
            <div class="v3-sub">Global E-Opt: ${esc(pr?.candidates?.[globalIdx]?.label ?? 'NONE')} | c-Opt: ${esc(pr?.candidates?.[winnerIdx]?.label ?? 'NONE')}</div>
          </div>
        </div>`;
    }

    if (p === 'p2') {
      const r = state.p2Result;
      const mp = r?.mahlerIR?.payload;
      const kp = r?.k1IR?.payload;
      const ej = r?.mobiusIR?.payload;
      const vClass = mp?.verdict === 'CERTIFIED_BELOW_PHI_VIOLATION'
        ? 'is-hold'
        : mp?.verdict === 'UNRESOLVED_WITHIN_BUDGET' ? 'is-warn' : 'is-ok';
      return `
        ${errHtml}
        <div class="v3-controls-grid">
          <label class="v3-ctrl">
            <span>Mahler Test Polynomial Preset</span>
            <select id="v3-p2-preset">
              ${MAHLER_PRESETS.map((pr) => `<option value="${pr.id}" ${state.mahlerPresetId === pr.id ? 'selected' : ''}>${esc(pr.label)}</option>`).join('')}
            </select>
          </label>
          <label class="v3-ctrl">
            <span>Monic Integer Coeffs (G8/G10)</span>
            <div class="v3-inline">
              <input id="v3-p2-poly" type="text" value="${esc(state.customPolyText)}">
              <button type="button" id="v3-p2-eval" class="facet-btn">Certify</button>
            </div>
          </label>
          <label class="v3-ctrl">
            <span>K₁ Metric (q-Normalized)</span>
            <select id="v3-p2-metric">
              <option value="PELL_LOWER_17_38" ${state.k1MetricMode === 'PELL_LOWER_17_38' ? 'selected' : ''}>Pell Lower (17,38,85,190)/17 (1.0003×)</option>
              <option value="PELL_UPPER_4_9" ${state.k1MetricMode === 'PELL_UPPER_4_9' ? 'selected' : ''}>Pell Upper (4,9,20,45)/4 (1.0062×)</option>
              <option value="EVELYN_1_2_5_11" ${state.k1MetricMode === 'EVELYN_1_2_5_11' ? 'selected' : ''}>Legacy (1,2,5,11) (Distorts K₁⁻)</option>
              <option value="T2_CANONICAL_QS5" ${state.k1MetricMode === 'T2_CANONICAL_QS5' ? 'selected' : ''}>Canonical T₂ over Q(√5)</option>
            </select>
          </label>
          <label class="v3-ctrl">
            <span>Dictionary Basis Structure</span>
            <select id="v3-p2-basis">
              <option value="PARITY_GRADED" ${state.k1BasisType === 'PARITY_GRADED' ? 'selected' : ''}>τ-Invariant Parity-Graded (Exact Q)</option>
              <option value="MIXED_PARITY" ${state.k1BasisType === 'MIXED_PARITY' ? 'selected' : ''}>Mixed-Parity 1+α (Breaks T₂ Rationality)</option>
            </select>
          </label>
        </div>
        <div class="v3-readout-grid">
          <div class="v3-card ${vClass}">
            <div class="v3-kicker">4-VALUED MAHLER CERTIFICATE</div>
            <div class="v3-val">${esc(mp?.verdict || 'PENDING')}</div>
            <div class="v3-sub">${esc(mp?.method || '')} · core deg=${mp?.core_degree ?? '?'}</div>
          </div>
          <div class="v3-card ${kp?.rational_projection_closure?.matches_canonical_T2_identically ? 'is-ok' : 'is-warn'}">
            <div class="v3-kicker">K₁ PROJECTOR & GALOIS PARITY IFF</div>
            <div class="v3-val">‖r‖² = ${esc(kp?.rational_projection_closure?.residual_norm_str || '?')}</div>
            <div class="v3-sub">Matches T₂=${kp?.rational_projection_closure?.matches_canonical_T2_identically} · Over-capture=${kp?.parity_over_capture_audit?.parity_split_overcaptures_unseen_tau_conjugate}</div>
          </div>
          <div class="v3-card">
            <div class="v3-kicker">SOCKET E6 × e₆ PATH-JOIN MÖBIUS</div>
            <div class="v3-val">Δ_Möbius = +${esc(ej?.relational_mobius_exact || '?')}</div>
            <div class="v3-sub">1-Body Linear Span = ${esc(ej?.linear_span_mobius_exact || '0')} · q-Norm=${kp?.is_q_normalized}</div>
          </div>
        </div>`;
    }

    if (p === 'p3') {
      const r = state.p3Result;
      const cp = r?.classifierIR?.payload;
      const sc = r?.score;
      return `
        ${errHtml}
        <div class="v3-controls-grid">
          <label class="v3-ctrl">
            <span>Opaque Sealed Counterworld</span>
            <select id="v3-p3-world">
              ${P3_WORLDS.map((w) => `<option value="${w.id}" ${state.p3WorldId === w.id ? 'selected' : ''}>${esc(w.label)}</option>`).join('')}
            </select>
          </label>
          <label class="v3-ctrl">
            <span>Acquisition Probe Ordering</span>
            <select id="v3-p3-order">
              <option value="CANONICAL_AC1B_AC3_AC2_AC4" ${state.p3ProbeOrder === 'CANONICAL_AC1B_AC3_AC2_AC4' ? 'selected' : ''}>Canonical Poset (AC-1b ≺ AC-3 ≺ {AC-2, AC-4})</option>
              <option value="INVERTED_AC2_BEFORE_AC3" ${state.p3ProbeOrder === 'INVERTED_AC2_BEFORE_AC3' ? 'selected' : ''}>Inverted Order Control (AC-2 before AC-3)</option>
              <option value="NO_AC1B_SKIP_SEED" ${state.p3ProbeOrder === 'NO_AC1B_SKIP_SEED' ? 'selected' : ''}>No Fresh Seeds Control (Skip AC-1b)</option>
            </select>
          </label>
        </div>
        <div class="v3-readout-grid">
          <div class="v3-card ${sc?.passed_strict_mechanism_set_and_abstention ? 'is-ok' : 'is-hold'}">
            <div class="v3-kicker">BLIND CONFIRMED MECHANISMS</div>
            <div class="v3-val">${esc(cp?.confirmed_mechanisms?.join(', ') || (cp?.benign_quiet_world_candidate ? 'QUIET_2D_WORLD' : 'NONE'))}</div>
            <div class="v3-sub">Passive Growth=${cp?.passive_growth_events ?? '?'} · Modeled Latch (Synthetic · R0_UNEARNED)</div>
          </div>
          <div class="v3-card ${cp?.unidentifiable_mechanisms?.length ? 'is-warn' : ''}">
            <div class="v3-kicker">HONEST ABSTENTIONS / UNIDENTIFIABLE</div>
            <div class="v3-val">${cp?.unidentifiable_mechanisms?.length ? esc(cp.unidentifiable_mechanisms.flatMap((u) => u.mechanisms).join(', ')) : 'NONE'}</div>
            <div class="v3-sub">${esc(cp?.honest_abstentions?.[0] || 'All mechanisms resolvable under active poset')}</div>
          </div>
          <div class="v3-card ${sc?.passed_strict_mechanism_set_and_abstention ? 'is-ok' : 'is-hold'}">
            <div class="v3-kicker">INDEPENDENT SCORER (ZERO ORACLE LEAK)</div>
            <div class="v3-val">${sc?.passed_strict_mechanism_set_and_abstention ? 'EXACT MATCH' : 'FALSE NEG / MISMATCH'}</div>
            <div class="v3-sub">True: ${esc(sc?.true_mechanisms?.join(', ') || 'QUIET')} · FP=${sc?.false_positives?.length ?? 0}</div>
          </div>
        </div>`;
    }

    if (p === 'p4') {
      const r = state.p4Result;
      const cm = r?.pinchIR?.payload?.cardinality_multiplicity;
      const ms = r?.pinchIR?.payload?.unfolding_cost_maslov;
      const s5 = r?.stage5IR?.payload?.four_non_fungible_coordinates;
      const cp = r?.cellIR?.payload;
      const hb = r?.harborIR?.payload;
      return `
        ${errHtml}
        <div class="v3-controls-grid">
          <label class="v3-ctrl">
            <span>Maslov Compression β: <strong>${state.maslovBeta.toFixed(2)}</strong></span>
            <input id="v3-p4-beta" type="range" min="0.1" max="20" step="0.1" value="${state.maslovBeta}">
          </label>
          <label class="v3-ctrl">
            <span>Stage-3-Skip Rate λ_skip: <strong>${state.lamSkipS5.toFixed(2)}</strong></span>
            <input id="v3-p4-skip" type="range" min="0" max="0.30" step="0.02" value="${state.lamSkipS5}">
          </label>
          <label class="v3-ctrl">
            <span>Stage-5 Custody Strategy</span>
            <select id="v3-p4-strat">
              <option value="DUAL_TRIGGER_U36" ${state.stage5Strategy === 'DUAL_TRIGGER_U36' ? 'selected' : ''}>Dual-Trigger SAC + U₃,₆ Corroboration</option>
              <option value="SAC_PLUS_S3_FLIP" ${state.stage5Strategy === 'SAC_PLUS_S3_FLIP' ? 'selected' : ''}>Pre-Committed Seal + Stage-3 Flip Only</option>
              <option value="PURE_ANON_AACP" ${state.stage5Strategy === 'PURE_ANON_AACP' ? 'selected' : ''}>Pure Anonymous AACP (No SAC)</option>
            </select>
          </label>
          <div class="v3-ctrl">
            <span>U₃,₆ (F₂₅₇) Byzantine Nodes (${state.corruptedNodes.size}/6 flipped)</span>
            <div class="v3-node-row">
              ${[0, 1, 2, 3, 4, 5].map((i) => `<button type="button" class="v3-node-btn ${state.corruptedNodes.has(i) ? 'is-bad' : ''}" data-u36-node="${i}">N${i}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="v3-readout-grid">
          <div class="v3-card ${cp?.status === 'MULTI_ERROR_DETECTED_HOLD' ? 'is-warn' : 'is-ok'}">
            <div class="v3-kicker">U₃,₆ BOUNDED-DISTANCE DECODER (d_min=4)</div>
            <div class="v3-val">${esc(cp?.status || 'PENDING')}</div>
            <div class="v3-sub">Triples=${cp?.max_agreeing_triples ?? '?'}/${cp?.total_triples ?? 20} · Secret=${cp?.recovered_secret ?? 'HOLD'} · Liar=${cp?.identified_corrupted_node ?? 'NONE'}</div>
          </div>
          <div class="v3-card">
            <div class="v3-kicker">STAGE-5 COORDINATES (SYNTHETIC MODEL)</div>
            <div class="v3-val">Fid=${s5?.semantic_causal_fidelity ?? '?'} · Rec=${s5?.institutional_social_recognition ?? '?'}</div>
            <div class="v3-sub">Crypto=${s5?.cryptographic_contestability ?? '?'} · Gap=${s5?.recognition_gap_crypto_minus_social ?? '?'} · Auth=${esc(s5?.sovereign_disclosure_authority || 'RESERVED')}</div>
          </div>
          <div class="v3-card is-hold">
            <div class="v3-kicker">G4×G5 PINCH & APERTURE χ=0 DEAD-ZONE</div>
            <div class="v3-val">|F_joint|=${cm?.joint_fiber_size ?? '?'} · F_β=${ms?.F_beta ?? '?'}</div>
            <div class="v3-sub">Aperture v3.3 χ=0: ${esc(hb?.historical_aperture_emergency_predicate?.route_state)} (R_c=${hb?.historical_aperture_emergency_predicate?.R_c}) · Prev=${hb?.preventive_preservation?.recommended}</div>
          </div>
        </div>`;
    }

    // Plane V
    const r = state.p5Result;
    const comp = r?.compositions;
    const p044 = r?.p044IR?.payload;
    const ing = r?.ingressIR?.payload?.designs?.find((d) => d.design_id === 'CONSTANT_SHAPE_PADDED_BATCHED');
    return `
      ${errHtml}
      <div class="v3-controls-grid">
        <div class="v3-ctrl">
          <span>P-044 Live 3-Register Assay</span>
          <div class="v3-inline">
            <button type="button" id="v3-p5-run" class="facet-btn">Re-Run All C₁–C₅ &amp; P-044</button>
          </div>
        </div>
        <label class="v3-check">
          <input id="v3-p5-mutate" type="checkbox" ${state.p5P044MutateTest ? 'checked' : ''}>
          Inject Deliberate Palette Contamination Into Kernel (RCA-01 Check)
        </label>
      </div>
      <div class="v3-readout-grid">
        <div class="v3-card ${comp?.all_compositions_valid && comp?.all_negative_controls_triggered ? 'is-ok' : 'is-hold'}">
          <div class="v3-kicker">RECONIR COMPOSITIONS C₁–C₅</div>
          <div class="v3-val">${comp?.all_compositions_valid ? '5/5 ADMISSIBLE' : 'CHECK HOLD'}</div>
          <div class="v3-sub">Bundles=${comp?.all_bundles_recursively_qualified ? 'VERIFIED' : 'HOLD'} · C₁ ΔM=${comp?.c1?.composition?.payload?.mobius_before ?? '0'}→+${comp?.c1?.composition?.payload?.mobius_after ?? '4'} · R0=UNEARNED</div>
        </div>
        <div class="v3-card ${p044?.kernel_invariant && p044?.authority_invariant ? 'is-ok' : 'is-hold'}">
          <div class="v3-kicker">P-044 METAMORPHIC INVARIANCE</div>
          <div class="v3-val">${p044?.kernel_invariant ? '3/3 REGISTERS BIT-IDENTICAL' : 'CONTAMINATION CAUGHT'}</div>
          <div class="v3-sub">Rel Ambiance Sens=${p044?.relational_ambiance_sensitive} · Mut Rejected=${p044?.deliberate_mutation_rejection?.kernel_mutation_caught}</div>
        </div>
        <div class="v3-card">
          <div class="v3-kicker">T=20 REPEATED INGRESS NONINTERFERENCE</div>
          <div class="v3-val">I(A_W; R₁:₂₀) = ${ing?.cumulative_T_round_mi_bits ?? '?'} bits</div>
          <div class="v3-sub">TV=${ing?.cumulative_T_round_tv_distance ?? '?'} · Finite Model Witness (Not Prod Security Proof)</div>
        </div>
      </div>`;
  }

  function fitText(ctx, text, maxWidth) {
    const s = String(text ?? '');
    if (maxWidth <= 8) return '';
    if (ctx.measureText(s).width <= maxWidth) return s;
    let out = s;
    while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
      out = out.slice(0, -1);
    }
    return `${out}…`;
  }

  function drawCanvas(ctx, w, h, time, isRest) {
    const pal = getPalette();
    ctx.clearRect(0, 0, w, h);
    const phase = isRest ? 0 : time * 0.8;
    const compact = w < 820;
    const hudBottom = typeof document !== 'undefined'
      ? (document.querySelector('.hud-top')?.getBoundingClientRect()?.bottom || 0)
      : 0;
    const wbRect = typeof document !== 'undefined'
      ? document.getElementById('v3-workbench')?.getBoundingClientRect()
      : null;
    const topPad = compact ? Math.max(128, Math.ceil(hudBottom) + 10) : Math.max(148, Math.ceil(hudBottom) + 10);
    const leftX = compact ? 16 : Math.max(368, w * 0.5 - 320);
    const rightLimit = compact ? w - 16 : Math.min(w - 28, leftX + 860);
    const panelW = Math.max(260, rightLimit - leftX);
    const bottomReserve = wbRect && wbRect.height > 0 ? Math.ceil(wbRect.height) + 22 : (compact ? 355 : 272);
    const stageH = Math.max(150, h - topPad - bottomReserve);

    ctx.save();
    ctx.beginPath();
    ctx.rect(leftX - 4, topPad - 12, panelW + 8, stageH + 24);
    ctx.clip();
    ctx.strokeStyle = pal.hairline;
    ctx.lineWidth = 1;
    // Subtle instrument reticle grid
    for (let x = leftX; x <= leftX + panelW; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, topPad);
      ctx.lineTo(x, topPad + stageH);
      ctx.stroke();
    }

    const p = state.activePlane;
    if (p === 'p1') drawPlane1Canvas(ctx, leftX, topPad, panelW, stageH, pal, phase);
    else if (p === 'p2') drawPlane2Canvas(ctx, leftX, topPad, panelW, stageH, pal, phase);
    else if (p === 'p3') drawPlane3Canvas(ctx, leftX, topPad, panelW, stageH, pal, phase);
    else if (p === 'p4') drawPlane4Canvas(ctx, leftX, topPad, panelW, stageH, pal, phase);
    else drawPlane5Canvas(ctx, leftX, topPad, panelW, stageH, pal, phase);
    ctx.restore();
  }

  function drawPlane1Canvas(ctx, x0, y0, w, h, pal, phase) {
    const narrow = w < 560;
    const cand = state.p1Result?.whitenerIR?.payload?.candidates?.[0];
    const pr = state.p1Result?.probeIR?.payload;
    const cands = pr?.candidates || [];
    const amp = cand?.amplification_factor || 1;
    const logBar = Math.min(1, Math.log10(Math.max(1, amp)) / 2.2);

    if (narrow) {
      const pad = 8;
      const availW = w - pad * 2;
      const cx = x0 + w * 0.5;
      const cy = y0 + 78;
      const rMax = Math.min(w * 0.26, 48);

      ctx.fillStyle = pal.ink;
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillText(fitText(ctx, `LIFT: ${amp}x (${cand?.atlas02_verdict || 'READY'})`, availW), x0 + pad, y0 + 18);

      ctx.strokeStyle = pal.primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rMax, rMax * Math.max(0.16, 1 - state.rho23 * 0.84), Math.sin(phase * 0.3) * 0.04, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = cand?.genuine_de_eclipse ? pal.primary : pal.cinnabar;
      ctx.fillRect(cx - rMax, cy + rMax + 10, rMax * 2 * logBar, 6);
      ctx.strokeStyle = pal.hairlineStrong;
      ctx.strokeRect(cx - rMax, cy + rMax + 10, rMax * 2, 6);

      const listTop = cy + rMax + 34;
      ctx.fillStyle = pal.accent;
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillText(fitText(ctx, 'c-OPT DROP vs GLOBAL κ', availW), x0 + pad, listTop);
      cands.forEach((c, idx) => {
        const by = listTop + 18 + idx * 32;
        const drop = Math.min(1, (c.c_opt_target_variance_drop || 0) * 4);
        ctx.fillStyle = pal.ink;
        ctx.font = '500 9.5px "JetBrains Mono", monospace';
        ctx.fillText(
          fitText(ctx, `${c.label} Δ=${(c.c_opt_target_variance_drop || 0).toFixed(3)} E=${c.global_e_opt_accepted ? 'OK' : 'NO'}`, availW),
          x0 + pad,
          by + 8,
        );
        ctx.fillStyle = c.global_e_opt_accepted ? pal.primary : pal.cinnabar;
        ctx.fillRect(x0 + pad, by + 13, Math.max(6, availW * drop), 7);
      });
      return;
    }

    const cx = x0 + w * 0.28;
    const cy = y0 + h * 0.52;
    const rMax = Math.min(w * 0.2, h * 0.36);

    ctx.strokeStyle = pal.primary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rMax, rMax * Math.max(0.14, 1 - state.rho23 * 0.85), Math.sin(phase * 0.3) * 0.04, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = cand?.genuine_de_eclipse ? pal.primary : pal.cinnabar;
    ctx.fillRect(cx - rMax, cy + rMax + 14, rMax * 2 * logBar, 7);
    ctx.strokeStyle = pal.hairlineStrong;
    ctx.strokeRect(cx - rMax, cy + rMax + 14, rMax * 2, 7);

    ctx.fillStyle = pal.ink;
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText(fitText(ctx, `WHITEN LIFT: ${amp}x  (${cand?.atlas02_verdict || 'READY'})`, w * 0.48), cx - rMax, cy - rMax - 12);

    const rx = x0 + w * 0.56;
    const rw = w * 0.38;
    ctx.fillStyle = pal.accent;
    ctx.fillText(fitText(ctx, 'TARGET c-OPT VARIANCE DROP vs GLOBAL κ', rw + 20), rx, y0 + 28);
    cands.forEach((c, idx) => {
      const by = y0 + 54 + idx * 54;
      const drop = Math.min(1, (c.c_opt_target_variance_drop || 0) * 4);
      ctx.fillStyle = c.global_e_opt_accepted ? pal.primary : pal.cinnabar;
      ctx.fillRect(rx, by + 16, Math.max(6, rw * drop), 10);
      ctx.fillStyle = pal.ink;
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(
        fitText(ctx, `${c.label}  ΔVar(c)=${(c.c_opt_target_variance_drop || 0).toFixed(4)}  E-Opt=${c.global_e_opt_accepted ? 'OK' : 'NO'}`, rw + 20),
        rx,
        by + 10,
      );
    });
  }

  function drawPlane2Canvas(ctx, x0, y0, w, h, pal, phase) {
    const narrow = w < 560;
    const mp = state.p2Result?.mahlerIR?.payload;
    const kp = state.p2Result?.k1IR?.payload;
    const verdict = mp?.verdict || '';
    const markerColor = verdict === 'CERTIFIED_BELOW_PHI_VIOLATION' ? pal.cinnabar : pal.primary;
    const deg = mp?.core_degree || 6;

    const cx = narrow ? x0 + w * 0.5 : x0 + w * 0.28;
    const cy = narrow ? y0 + 96 : y0 + h * 0.52;
    const rUnit = narrow ? 36 : Math.min(w * 0.16, h * 0.3);
    const rPhi = rUnit * 1.6180339887;

    ctx.strokeStyle = pal.echo;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, rUnit, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, rPhi, 0, Math.PI * 2);
    ctx.stroke();

    for (let k = 0; k < Math.min(10, deg); k += 1) {
      const ang = (k / Math.max(1, deg)) * Math.PI * 2 + phase * 0.12;
      const rad = k === 0 && verdict !== 'CERTIFIED_UNIT_M_EQ_1' ? rUnit * 1.35 : rUnit;
      ctx.fillStyle = markerColor;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = pal.ink;
    ctx.font = narrow ? '600 10.5px "JetBrains Mono", monospace' : '600 12px "JetBrains Mono", monospace';
    ctx.fillText(
      fitText(ctx, `|z|=1 vs φ · ${verdict}`, narrow ? w - 16 : w * 0.5),
      x0 + (narrow ? 8 : 24),
      y0 + 22,
    );

    const rx = narrow ? x0 + 8 : x0 + w * 0.55;
    const rw = narrow ? w - 16 : w * 0.43;
    const ry = narrow ? y0 + 174 : y0 + 26;
    ctx.fillStyle = pal.primary;
    ctx.fillText(fitText(ctx, narrow ? 'K₁ CLOSURE & PELL NORM' : 'K₁ RATIONAL CLOSURE & PELL NORMALIZATION', rw), rx, ry);
    const lines = [
      `Metric: ${state.k1MetricMode}`,
      `q-Norm=${kp?.is_q_normalized} · ProjQ=${kp?.rational_projection_closure?.projector_is_pure_Q}`,
      `Matches T2=${kp?.rational_projection_closure?.matches_canonical_T2_identically} · OverCap=${kp?.parity_over_capture_audit?.parity_split_overcaptures_unseen_tau_conjugate}`,
      `Residual ||r||^2: ${kp?.rational_projection_closure?.residual_norm_str}`,
    ];
    ctx.fillStyle = pal.inkSoft;
    ctx.font = narrow ? '500 10px "JetBrains Mono", monospace' : '500 11.5px "JetBrains Mono", monospace';
    lines.forEach((ln, i) => ctx.fillText(fitText(ctx, ln, rw), rx, ry + (narrow ? 20 : 30) + i * (narrow ? 19 : 24)));
  }

  function drawPlane3Canvas(ctx, x0, y0, w, h, pal) {
    const narrow = w < 560;
    const traces = state.p3Result?.classifierIR?.payload?.axis_traces || [];
    const stages = narrow ? ['AC-1b Seed', 'AC-3 Widen', 'AC-2 KV', 'AC-4 Metric'] : ['AC-1b Seed', 'AC-3 Widen', 'AC-2 KV-Hyst', 'AC-4a/4b Metric'];
    const pad = narrow ? 8 : 40;

    if (narrow) {
      const colW = (w - pad * 2 - 8) * 0.5;
      stages.forEach((lbl, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const bx = x0 + pad + col * (colW + 8);
        const by = y0 + 14 + row * 38;
        ctx.strokeStyle = i > 0 ? pal.primary : pal.accent;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(bx, by, colW, 30);
        ctx.fillStyle = pal.ink;
        ctx.font = '600 10.5px "JetBrains Mono", monospace';
        ctx.fillText(fitText(ctx, lbl, colW - 12), bx + 8, by + 19);
      });
    } else {
      const stepW = (w - 80) / stages.length;
      stages.forEach((lbl, i) => {
        const bx = x0 + 40 + i * stepW;
        const by = y0 + 44;
        ctx.strokeStyle = i > 0 ? pal.primary : pal.accent;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(bx, by, stepW - 24, 44);
        ctx.fillStyle = pal.ink;
        ctx.font = '600 11.5px "JetBrains Mono", monospace';
        ctx.fillText(fitText(ctx, lbl, stepW - 36), bx + 10, by + 26);
        if (i < stages.length - 1) {
          ctx.beginPath();
          ctx.moveTo(bx + stepW - 24, by + 22);
          ctx.lineTo(bx + stepW, by + 22);
          ctx.stroke();
        }
      });
    }

    const traceY = narrow ? y0 + 106 : y0 + 122;
    const availW = w - pad * 2;
    ctx.fillStyle = pal.accent;
    ctx.font = narrow ? '600 10px "JetBrains Mono", monospace' : '600 12px "JetBrains Mono", monospace';
    ctx.fillText(
      fitText(ctx, narrow ? 'OPAQUE ORACLE TRACE (POST-AC3 SYNTHETIC LATCH)' : 'PER-AXIS OPAQUE ORACLE TRACE (POST-AC3 HYSTERESIS & TRANSMISSION)', availW),
      x0 + pad,
      traceY,
    );
    traces.forEach((tr, idx) => {
      const ty = traceY + (narrow ? 20 : 26) + idx * (narrow ? 30 : 36);
      ctx.fillStyle = pal.ink;
      ctx.font = narrow ? '500 9.5px "JetBrains Mono", monospace' : '500 11.5px "JetBrains Mono", monospace';
      const line = narrow
        ? `e_${tr.axis}: pre=${tr.pre_spd_transmits} post=${tr.post_spd_transmits} H=${tr.kv_hysteresis_post?.toFixed(3) ?? '-'}`
        : `Axis e_${tr.axis}: preSPD=${tr.pre_spd_transmits}  postSPD=${tr.post_spd_transmits}  KV_pre=${tr.kv_hysteresis_pre?.toFixed(3) ?? '-'}  KV_post=${tr.kv_hysteresis_post?.toFixed(3) ?? '-'}`;
      ctx.fillText(fitText(ctx, line, availW), x0 + pad, ty);
      const bar = Math.min(1, (tr.kv_hysteresis_post || 0) / 0.4);
      ctx.fillStyle = bar > 0 ? pal.cinnabar : pal.primary;
      ctx.fillRect(x0 + pad, ty + 7, Math.max(4, availW * bar), 6);
    });
  }

  function drawPlane4Canvas(ctx, x0, y0, w, h, pal) {
    const narrow = w < 560;
    const cx = narrow ? x0 + w * 0.5 : x0 + w * 0.25;
    const cy = narrow ? y0 + 96 : y0 + h * 0.52;
    const rad = narrow ? 46 : Math.min(w * 0.16, h * 0.30);
    const cp = state.p4Result?.cellIR?.payload;

    ctx.fillStyle = pal.ink;
    ctx.font = narrow ? '600 10.5px "JetBrains Mono", monospace' : '600 11.5px "JetBrains Mono", monospace';
    ctx.fillText(fitText(ctx, `U₃,₆ (F₂₅₇): ${cp?.status || ''}`, narrow ? w - 16 : w * 0.48), x0 + (narrow ? 8 : 24), y0 + 22);

    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const nx = cx + Math.cos(ang) * rad;
      const ny = cy + Math.sin(ang) * rad;
      const bad = state.corruptedNodes.has(i);
      ctx.strokeStyle = bad ? pal.cinnabar : pal.primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(nx, ny, narrow ? 13 : 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = bad ? pal.cinnabarSoft : pal.primarySoft;
      ctx.fill();
      ctx.fillStyle = pal.ink;
      ctx.font = narrow ? '600 9.5px "JetBrains Mono", monospace' : '600 11px "JetBrains Mono", monospace';
      ctx.fillText(`N${i}`, nx - 6, ny + 4);
    }

    const rx = narrow ? x0 + 8 : x0 + w * 0.52;
    const bw = narrow ? w - 16 : w * 0.44;
    const ry = narrow ? y0 + 170 : y0 + 26;
    const s5 = state.p4Result?.stage5IR?.payload?.four_non_fungible_coordinates;
    if (s5) {
      const bars = [
        ['Propositional Circ', s5.propositional_circulation, pal.echo],
        ['Semantic Fidelity', s5.semantic_causal_fidelity, pal.primary],
        ['Crypto Contestability', s5.cryptographic_contestability, pal.accent],
        ['Social Recognition', s5.institutional_social_recognition, pal.iris],
      ];
      ctx.fillStyle = pal.accent;
      ctx.font = narrow ? '600 10px "JetBrains Mono", monospace' : '600 11.5px "JetBrains Mono", monospace';
      ctx.fillText(fitText(ctx, narrow ? 'STAGE-5 4-COORDINATES' : 'STAGE-5 COMPETING-RISKS 4-COORDINATE SEPARATION', bw), rx, ry);
      bars.forEach(([label, val, col], idx) => {
        const by = ry + (narrow ? 14 : 28) + idx * (narrow ? 28 : 44);
        ctx.fillStyle = pal.ink;
        ctx.font = narrow ? '500 9.5px "JetBrains Mono", monospace' : '500 11px "JetBrains Mono", monospace';
        ctx.fillText(fitText(ctx, `${label}: ${(val ?? 0).toFixed(4)}`, bw), rx, by + 9);
        ctx.fillStyle = col;
        ctx.fillRect(rx, by + 13, Math.max(4, bw * Math.min(1, val || 0)), narrow ? 7 : 9);
      });
    }
  }

  function drawPlane5Canvas(ctx, x0, y0, w, h, pal) {
    const narrow = w < 560;
    const pad = narrow ? 8 : 36;
    const cy = y0 + (narrow ? 42 : h * 0.34);
    const planes = narrow ? ['P1', 'P2', 'P3', 'P4', 'P5'] : ['P1 Acq', 'P2 Alg', 'P3 Tomo', 'P4 Cust', 'P5 Exch'];
    const gap = narrow ? 6 : 16;
    const spacing = (w - pad * 2) / planes.length;
    const boxW = Math.max(28, spacing - gap);
    planes.forEach((lbl, i) => {
      const bx = x0 + pad + i * spacing;
      ctx.strokeStyle = pal.primary;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(bx, cy - 20, boxW, 40);
      ctx.fillStyle = pal.ink;
      ctx.font = narrow ? '600 10.5px "JetBrains Mono", monospace' : '600 12px "JetBrains Mono", monospace';
      ctx.fillText(lbl, bx + (narrow ? 12 : 10), cy + 4);
    });
    const designs = state.p5Result?.ingressIR?.payload?.designs || [];
    ctx.fillStyle = pal.accent;
    ctx.font = narrow ? '600 10.5px "JetBrains Mono", monospace' : '600 12px "JetBrains Mono", monospace';
    ctx.fillText(
      narrow ? 'T=20 INGRESS MI (BITS)' : 'T=20 REPEATED INGRESS MI (BITS) ACROSS 5 DESIGNS',
      x0 + pad,
      cy + 52,
    );
    const barX = narrow ? x0 + w * 0.62 : x0 + pad + 290;
    const barMaxW = Math.max(28, x0 + w - pad - barX);
    designs.forEach((d, idx) => {
      const by = cy + 74 + idx * 24;
      const frac = Math.min(1, d.cumulative_T_round_mi_bits);
      ctx.fillStyle = d.passes_finite_noninterference ? pal.primary : pal.cinnabar;
      ctx.fillRect(barX, by - 9, Math.max(4, barMaxW * frac), 10);
      ctx.fillStyle = pal.inkSoft;
      ctx.font = narrow ? '500 9.5px "JetBrains Mono", monospace' : '500 11px "JetBrains Mono", monospace';
      const shortName = narrow ? d.design_id.replace('CONSTANT_SHAPE_PADDED_BATCHED', 'CONST_PADDED').replace('CONSTANT_BODY_VARIABLE_LATENCY', 'VAR_LATENCY').replace('UNPADDED_PAYLOAD_LENGTH', 'UNPADDED_LEN') : d.design_id;
      ctx.fillText(`${shortName}: ${d.cumulative_T_round_mi_bits}b`, x0 + pad, by);
    });
  }

  function wirePanelEvents(container) {
    container.querySelector('#v3-p1-rho')?.addEventListener('input', (e) => {
      state.rho23 = Number(e.target.value);
      computePlane('p1');
    });
    container.querySelector('#v3-p1-target')?.addEventListener('change', (e) => {
      state.targetAxisIdx = Number(e.target.value);
      computePlane('p1');
    });
    container.querySelector('#v3-p1-clone')?.addEventListener('change', (e) => {
      state.injectCloneCollision = Boolean(e.target.checked);
      computePlane('p1');
    });
    container.querySelector('#v3-p1-fake')?.addEventListener('change', (e) => {
      state.useFakeAlreadyRetained = Boolean(e.target.checked);
      computePlane('p1');
    });

    container.querySelector('#v3-p2-preset')?.addEventListener('change', (e) => {
      state.mahlerPresetId = e.target.value;
      const p = MAHLER_PRESETS.find((x) => x.id === state.mahlerPresetId);
      if (p) state.customPolyText = p.coeffs.join(', ');
      computePlane('p2');
    });
    container.querySelector('#v3-p2-eval')?.addEventListener('click', () => {
      const inp = container.querySelector('#v3-p2-poly');
      if (inp) state.customPolyText = inp.value;
      computePlane('p2');
    });
    container.querySelector('#v3-p2-metric')?.addEventListener('change', (e) => {
      state.k1MetricMode = e.target.value;
      computePlane('p2');
    });
    container.querySelector('#v3-p2-basis')?.addEventListener('change', (e) => {
      state.k1BasisType = e.target.value;
      computePlane('p2');
    });

    container.querySelector('#v3-p3-world')?.addEventListener('change', (e) => {
      state.p3WorldId = e.target.value;
      computePlane('p3');
    });
    container.querySelector('#v3-p3-order')?.addEventListener('change', (e) => {
      state.p3ProbeOrder = e.target.value;
      computePlane('p3');
    });

    container.querySelector('#v3-p4-beta')?.addEventListener('change', (e) => {
      state.maslovBeta = Number(e.target.value);
      computePlane('p4');
    });
    container.querySelector('#v3-p4-skip')?.addEventListener('change', (e) => {
      state.lamSkipS5 = Number(e.target.value);
      computePlane('p4');
    });
    container.querySelector('#v3-p4-strat')?.addEventListener('change', (e) => {
      state.stage5Strategy = e.target.value;
      computePlane('p4');
    });
    container.querySelectorAll('[data-u36-node]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.u36Node);
        if (state.corruptedNodes.has(idx)) state.corruptedNodes.delete(idx);
        else state.corruptedNodes.add(idx);
        computePlane('p4');
      });
    });

    container.querySelector('#v3-p5-run')?.addEventListener('click', () => computePlane('p5'));
    container.querySelector('#v3-p5-mutate')?.addEventListener('change', (e) => {
      state.p5P044MutateTest = Boolean(e.target.checked);
      computePlane('p5');
    });
  }

  return {
    state,
    computePlane,
    renderPanelMarkup,
    wirePanelEvents,
    drawCanvas,
  };
}
