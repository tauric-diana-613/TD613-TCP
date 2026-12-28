// TETRA-PRISM 613 · Locus 04 — AEGIS-613 (Bays I-IV) × JANUS-613 (Airlock V3 & COUPLED-13..24) × Offline-Only NEMESIS-613 & JANUS v1/v2
// Resolves Q7 (AEGIS-613), Q8 (NEMESIS-613 offline extension + 13/13 Impossibility Frontier), Q9 (JANUS-613 + RP-TP-03 real key),
// RP-TP-09, RP-TP-10 (in-place sliders), RP-TP-11 (canonical faultState sync), RP-TP-14.

import {
  JANUS613_V3_AIRLOCK,
  auditThomaRpcHypergraphQ3,
  shardAndVerifyThomaCaseVaultV3,
  auditRiemannianS9xS1CounterStylometryBridge,
} from '../../../engine/td613-janus613-v3-coupled-engine.js';
import { runUnbraidedJanusV4CoevolutionBridge } from '../../../engine/td613-unbraided-janus-coupled-bridge.js';
import { runZetaBoJanusCoupledSuite } from '../../../engine/td613-zeta-bo-janus-coupled-core.js';
import {
  createOneCocycleEdgeVault,
  accessOneCocycleVault,
  proveAcyclicForestZeroMutualInformationExact,
} from '../../../engine/td613-cochain-braid-custody.js';
import {
  buildProtectedLiteralLockbox,
  verifyProtectedLiteralLockbox,
} from '../../../engine/hush-protected-literal-lockbox.js';
import { scoreSourceResidue } from '../../../engine/hush-source-residue.js';
import { ReceiverCumulativeKnowledgeLedger } from '../../../engine/td613-cross-enclave-synergy-ledger.js';
import {
  generateAntiStrobeSchedule,
  generatePeriodicJitteredBaseline,
  analyzeSpectralPeriodicityDft,
  analyzeSpectralPeriodicityRayleighFisher,
} from '../../../engine/td613-anti-strobe-scheduler.js';

const IMPOSSIBILITY_FRONTIER_13 = Object.freeze([
  'IF-01: Linear nullspace blindness (O_A v = 0) does NOT imply non-linear QIF blindness.',
  'IF-02: Pairwise marginal independence I(x_i,x_j;s)=0 does NOT preclude ternary Borromean 1-bit leakage.',
  'IF-03: No scalar crown can collapse non-fungible Six-Stratum evidence without falsifying empirical credit.',
  'IF-04: Invertible SPD whitening L^-1 preserves exact algebraic rank (RED-Scar #1).',
  'IF-05: Specular Householder reflection R_n is orthogonal rank-3, never rank-1 (RED-Scar #2).',
  'IF-06: Order-sensitive hash transcripts form a free monoid Sigma*, not a non-Abelian group with inverses (RED-Scar #4/#9).',
  'IF-07: NC-17 taint propagation is a monotone join-semilattice, never erasable by downstream summaries.',
  'IF-08: Exact finite-field GF(613) acyclic (m-1) subsets reveal strictly 0 bits (I=0) regardless of unbounded compute.',
  'IF-09: Malkhi-Reiter Q^2 quorum does NOT imply Q^3 safety under 3-set correlated-provenance covers.',
  'IF-10: Off-chain aperiodic Anti-Strobe schedules hit hard on-chain consensus-slot quantization (12s L1 / 200ms L2).',
  'IF-11: Universal Layer-0 luminance dominance fails across open-weight VLM checkpoints (RED-Scar #10).',
  'IF-12: Layer-0 weight chromaticity does NOT universally predict H3 cross-modal coupling (RED-Scar #11).',
  'IF-13: Adversarial capability representation NEVER grants signing, broadcast, release, or induction authority.',
]);

const JRP_01_TO_10_LEDGER = Object.freeze([
  'JRP-01: Strict Airlock V2/V3 pre-callback enforcement (URL/IP/prototype/authority flags fail-closed HTTP 403).',
  'JRP-02: Exact BigInt Hypergraph Q^3 minimum hitting set (MHS >= 3) replacing naive pair checks.',
  'JRP-03: JANUS-VAULT-V2 blinded HKDF share ratchet eliminating deterministic share linkability.',
  'JRP-04: Exact Shannon-Hodge cochain decomposition separating coboundary drift from non-trivial H^1.',
  'JRP-05: Riemannian S^9 x S^1 counter-stylometry manifold normalization with uniform entropy ceiling.',
  'JRP-06: Closed-loop coevolution bounded termination & equilibrium saddle witness preservation.',
  'JRP-07: Six-Stratum Evidence Vector isolation locking ev_external_empirical = NOT_RUN (0).',
  'JRP-08: Zero-echo RAM purge discipline across transient browser workbenches.',
  'JRP-09: Offline-only isolation keeping live offensive engines outside public GitHub refs.',
  'JRP-10: Live HTML5 Canvas BT.601 Gaboriau Saddle pixel forge with EXIF-stripped PNG export.',
]);

const EXP_XVII_SUMMARY = Object.freeze([
  { id: 'H17-1', scope: '5 Open-Weight VLMs x 4 Sanitizers (alpha*=0.16, M=12)', result: 'PSNR=22.43 dB, stroke_NCC=0.9751; sanitizer catch-22 saddle verified' },
  { id: 'H17-2', scope: 'Dual-Encoder Zero-Shot OSv2 Auto-Tagger Deflection (4 models)', result: 'Checkpoint-dependent deflection bounded; no universal claim' },
  { id: 'H17-3', scope: '4-Modality Bayesian Entity-Resolution (N=24, 100 trials/regime)', result: 'Quad-modal synergy drops sharply once epoch/modality coupling breaks' },
  { id: 'H17-4', scope: '7-Point Amplitude Sensitivity Curve (alpha in [0, 0.32])', result: 'Optimal legibility-vs-evasion crossover pinned at alpha*=0.16' },
]);

export function createDefaultLocus04State() {
  return {
    subtab: 'AEGIS_613_BAYS',
    // AEGIS Bay I (BT.601 Pixel Forge)
    alpha: 0.16,
    forgePsnrDb: null,
    forgeStrokeNcc: null,
    forgeLastPngDataUrl: '',
    forgeImageLoaded: false,
    // AEGIS Bay II (Hush Lockbox + 8-Feature Stylometry + Strobe)
    bay2Source: 'Harbor ledger 613 confirms covenant boundary Khona\u200Clit-po remains intact.',
    bay2Candidate: 'Harbor ledger 613 confirms covenant boundary Khona\u200Clit-po remains intact.',
    bay2Result: null,
    // AEGIS Bay III (F_613 1-Cocycle Vault + Vault V3 + Synergy Ledger)
    cycleM: 4,
    manifestText: 'td613:tetra-prism-613:synthetic-case-manifest:non-secret',
    edgeVault: null,
    edgeVaultReport: null,
    synergyLedger: new ReceiverCumulativeKnowledgeLedger(),
    synergyLog: [],
    // AEGIS Bay IV (Pareto-Hawkes Anti-Strobe)
    antiStrobeReport: null,
    // JANUS Pure-ESM + Airlock
    cohortSize: 16,
    coevolution: null,
    airlockProbe: null,
    localApiProbe: null,
    // Offline-only NEMESIS + JANUS v1/v2 live results
    offlineOutputs: {},
  };
}

// Live BT.601 Orthonormal SO(3) Pixel Forge on Canvas (AEGIS-613 Bay I · JRP-10)
function renderPracticeMemoAndCloak(canvas, alpha) {
  if (!canvas) return { psnrDb: 0, strokeNcc: 1 };
  const ctx2d = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  // Draw clean practice memo phantom first
  ctx2d.fillStyle = '#f6f3ea';
  ctx2d.fillRect(0, 0, w, h);
  ctx2d.strokeStyle = '#222834';
  ctx2d.lineWidth = 2;
  ctx2d.strokeRect(12, 12, w - 24, h - 24);
  ctx2d.fillStyle = '#141923';
  ctx2d.font = 'bold 16px monospace';
  ctx2d.fillText('TD613 PRACTICE MEMO PHANTOM (MANIFESTLY FICTIONAL)', 24, 42);
  ctx2d.font = '13px monospace';
  ctx2d.fillText('COVENANT: Khona\u200Clit-po · BT.601 SO(3) SADDLE ALPHA=' + alpha.toFixed(2), 24, 70);
  ctx2d.fillText('HARBOR RELAY: PIER 09 · NON-SECRET CALIBRATION SPECIMEN', 24, 96);
  ctx2d.fillText('EXIF ZERO-STRIP: PNG CANVAS SERIALIZATION ONLY', 24, 122);
  ctx2d.fillText('SIGNING: FALSE · BROADCAST: FALSE · EMPIRICAL: 0', 24, 148);

  const orig = ctx2d.getImageData(0, 0, w, h);
  const out = ctx2d.createImageData(w, h);
  const d0 = orig.data;
  const d1 = out.data;

  // BT.601 orthonormal chroma-orthogonal perturbation: preserves luma Y, perturbs (Cb, Cr) via prime-613 harmonic
  let mseSum = 0;
  let sum0 = 0;
  let sum1 = 0;
  const nPix = w * h;
  const y0Arr = new Float32Array(nPix);
  const y1Arr = new Float32Array(nPix);

  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const p = y * w + x;
      const idx = p * 4;
      const r = d0[idx] / 255;
      const g = d0[idx + 1] / 255;
      const b = d0[idx + 2] / 255;

      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const cb = -0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 0.5 * r - 0.418688 * g - 0.081312 * b;

      const wave1 = Math.sin((x * 0.37 + y * 0.23) * Math.PI);
      const wave2 = Math.cos((x * 0.19 - y * 0.41) * Math.PI);
      const cb2 = cb + alpha * 0.18 * wave1;
      const cr2 = cr + alpha * 0.18 * wave2;

      const r2 = Math.max(0, Math.min(1, luma + 1.402 * cr2));
      const g2 = Math.max(0, Math.min(1, luma - 0.344136 * cb2 - 0.714136 * cr2));
      const b2 = Math.max(0, Math.min(1, luma + 1.772 * cb2));

      d1[idx] = Math.round(r2 * 255);
      d1[idx + 1] = Math.round(g2 * 255);
      d1[idx + 2] = Math.round(b2 * 255);
      d1[idx + 3] = 255;

      const dr = d1[idx] - d0[idx];
      const dg = d1[idx + 1] - d0[idx + 1];
      const db = d1[idx + 2] - d0[idx + 2];
      mseSum += (dr * dr + dg * dg + db * db) / 3;

      const luma2 = 0.299 * (d1[idx] / 255) + 0.587 * (d1[idx + 1] / 255) + 0.114 * (d1[idx + 2] / 255);
      y0Arr[p] = luma;
      y1Arr[p] = luma2;
      sum0 += luma;
      sum1 += luma2;
    }
  }

  ctx2d.putImageData(out, 0, 0);
  const mse = mseSum / nPix;
  const psnrDb = mse <= 1e-9 ? 99.0 : Number((10 * Math.log10((255 * 255) / mse)).toFixed(2));
  const m0 = sum0 / nPix;
  const m1 = sum1 / nPix;
  let num = 0;
  let den0 = 0;
  let den1 = 0;
  for (let i = 0; i < nPix; i += 1) {
    const a0 = y0Arr[i] - m0;
    const a1 = y1Arr[i] - m1;
    num += a0 * a1;
    den0 += a0 * a0;
    den1 += a1 * a1;
  }
  const strokeNcc = (den0 > 0 && den1 > 0) ? Number((num / Math.sqrt(den0 * den1)).toFixed(4)) : 1;
  return { psnrDb, strokeNcc };
}

export function renderLocus04(plate, ctx) {
  const { state, faultState, esc, fmtJson, exportReceiptJson, exportReceiptMd } = ctx;
  const s = state.locus04;
  const hasOfflineLoader = typeof globalThis.__TD613_OFFLINE_JANUS_LOADER__ === 'function';

  plate.innerHTML = `
    <div class="tp-bench-header">
      <div>
        <h2 class="tp-bench-title" style="color:var(--v04);">Archive 04 · AEGIS-613 · JANUS-613 · NEMESIS-613 (Strict Airlock V3)</h2>
        <p class="tp-bench-subtitle">Full Defensive AEGIS-613 Bays I–IV · JANUS-613 Coupled Suite &amp; Airlock V3 · Offline-Only NEMESIS-613 CAP-01..06 &amp; JANUS v1/v2</p>
      </div>
      <div class="tp-controls-row" style="margin:0;">
        <span class="tp-pill" data-v="04">${hasOfflineLoader ? 'OFFLINE EXTENSION LOADED' : 'PUBLIC AIRLOCK BUILD'}</span>
        <button type="button" id="tp-l04-export-json" class="tp-btn tp-btn-sm">Export JSON</button>
        <button type="button" id="tp-l04-export-md" class="tp-btn tp-btn-sm">Export MD</button>
      </div>
    </div>

    <div class="tp-subtabs" role="tablist" aria-label="Archive 04 Workspaces">
      <button type="button" class="tp-subtab" data-l04-tab="AEGIS_613_BAYS" aria-pressed="${s.subtab === 'AEGIS_613_BAYS'}">4A · AEGIS-613 Bays I–IV (Q7)</button>
      <button type="button" class="tp-subtab" data-l04-tab="JANUS_AIRLOCK" aria-pressed="${s.subtab === 'JANUS_AIRLOCK'}">4B · JANUS-613 &amp; Strict Airlock V3 (Q9)</button>
      <button type="button" class="tp-subtab" data-l04-tab="OFFLINE_NEMESIS_JANUS" aria-pressed="${s.subtab === 'OFFLINE_NEMESIS_JANUS'}">4C · NEMESIS CAP-01..06 &amp; JANUS v1/v2 (Q8–Q9)</button>
    </div>

    <div id="tp-l04-body"></div>
  `;

  document.getElementById('tp-l04-export-json').addEventListener('click', () => {
    exportReceiptJson('tetra-prism-locus04-aegis-janus-nemesis.json', {
      locus: '04_AEGIS_JANUS_NEMESIS',
      offline_extension_loaded: hasOfflineLoader,
      fault_state: { ...faultState },
      aegis_forge: { alpha: s.alpha, psnr_db: s.forgePsnrDb, stroke_ncc: s.forgeStrokeNcc },
      aegis_bay2: s.bay2Result,
      aegis_bay3_vault: s.edgeVaultReport,
      aegis_bay4_antistrobe: s.antiStrobeReport,
      janus_coevolution: s.coevolution,
      airlock_probe: s.airlockProbe,
    });
  });

  document.getElementById('tp-l04-export-md').addEventListener('click', () => {
    exportReceiptMd('tetra-prism-locus04-aegis-janus-nemesis.md', [
      '# TETRA-PRISM 613 · Locus 04 (AEGIS-613 / JANUS-613 / NEMESIS-613) Receipt',
      `- Offline Extension Loaded: \`${hasOfflineLoader}\` (\`JANUS_REMOTE_COUNT = 0\`, \`OFFLINE_TRACKED = 0\`)`,
      `- Canonical Fault State: \`sybilCover=${faultState.sybilCover}\``,
      `- AEGIS Bay I Forge: α=\`${s.alpha}\`, PSNR=\`${s.forgePsnrDb ?? 'N/A'} dB\`, stroke_NCC=\`${s.forgeStrokeNcc ?? 'N/A'}\``,
      `- Equilibrium Saddle: \`${s.coevolution?.coupled_21_to_24_zeta_bo_janus_v5?.equilibrium_saddle || 'NOT_RUN'}\``,
    ].join('\n'));
  });

  plate.querySelectorAll('[data-l04-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      s.subtab = btn.dataset.l04Tab;
      renderLocus04(plate, ctx);
    });
  });

  const body = document.getElementById('tp-l04-body');
  if (s.subtab === 'AEGIS_613_BAYS') renderAegisBays(body, plate, ctx);
  else if (s.subtab === 'JANUS_AIRLOCK') renderJanusAirlock(body, plate, ctx);
  else renderOfflineNemesisJanus(body, plate, ctx, hasOfflineLoader);
}

// ============================================================================
// 4A. FULL DEFENSIVE AEGIS-613 BAYS I-IV (Q7 — PUBLIC & OFFLINE BUILDS)
// ============================================================================
function renderAegisBays(body, plate, ctx) {
  const { state, faultState, esc, fmtJson, setFault, cleanRpcAudit, sybilRpcAudit } = ctx;
  const s = state.locus04;
  const vault = shardAndVerifyThomaCaseVaultV3({
    caseDigestOrManifest: s.manifestText,
    cycleM: s.cycleM,
    runTamperNegativeControl: true,
  });
  const q3 = auditThomaRpcHypergraphQ3(faultState.sybilCover ? sybilRpcAudit : cleanRpcAudit);

  body.innerHTML = `
    <div class="tp-instrument-grid">
      <!-- Bay I: BT.601 Pixel Counter-Ingestion Forge & EXIF Zero-Strip PNG -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">AEGIS Bay I · BT.601 Orthonormal SO(3) Pixel Forge &amp; EXIF Zero-Strip PNG Export</h3>
          <span class="tp-pill" id="tp-forge-metrics-pill" data-tone="ok">PSNR: ${s.forgePsnrDb ?? '—'} dB · NCC: ${s.forgeStrokeNcc ?? '—'}</span>
        </div>
        <canvas id="tp-aegis-forge-canvas" class="tp-forge-canvas" width="480" height="176" aria-label="BT.601 Pixel Counter-Ingestion Forge Canvas"></canvas>
        <div class="tp-slider-row">
          <label for="tp-aegis-alpha-slider">Gaboriau Saddle Cloak α = <strong id="tp-aegis-alpha-val">${s.alpha.toFixed(2)}</strong></label>
          <input id="tp-aegis-alpha-slider" type="range" min="0" max="0.35" step="0.01" value="${s.alpha}">
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-aegis-phantom-btn" class="tp-btn tp-btn-primary tp-btn-sm">Generate Practice Memo Phantom</button>
          <button type="button" id="tp-aegis-export-png-btn" class="tp-btn tp-btn-sm">Export EXIF-Stripped PNG</button>
          <input type="file" id="tp-aegis-img-upload" accept="image/*" hidden>
          <button type="button" id="tp-aegis-upload-btn" class="tp-btn tp-btn-sm">Load Local Image</button>
        </div>
      </section>

      <!-- Bay II: Hush Protected-Literal Lockbox + 8-Feature Stylometric Shift + 5-Detector Strobe Audit -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">AEGIS Bay II · Hush Protected-Literal Lockbox · 8-Feature Stylometry · 5-Detector Strobe</h3>
          <button type="button" id="tp-aegis-bay2-run" class="tp-btn tp-btn-primary tp-btn-sm">Run Lockbox + Stylometry + Strobe Audit</button>
        </div>
        <div class="tp-two-pane">
          <div>
            <label class="tp-label" for="tp-bay2-src">Source Text (Protected Literals Locked)</label>
            <textarea id="tp-bay2-src" class="tp-textarea">${esc(s.bay2Source)}</textarea>
          </div>
          <div>
            <label class="tp-label" for="tp-bay2-cand">Candidate Text (Test Paraphrase Drop)</label>
            <textarea id="tp-bay2-cand" class="tp-textarea">${esc(s.bay2Candidate)}</textarea>
          </div>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-aegis-bay2-drop" class="tp-btn tp-btn-danger tp-btn-sm">Test Hostile LLM-Paraphrase Drop</button>
        </div>
        <pre id="tp-aegis-bay2-out" class="tp-output">${s.bay2Result ? esc(fmtJson(s.bay2Result)) : 'Click Run Lockbox + Stylometry + Strobe Audit above.'}</pre>
      </section>

      <!-- Bay III: F_613 1-Cocycle Multi-Harbor Edge-Secret Vault + Q3 & Receiver Synergy Egress Ledger -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">AEGIS Bay III · 𝔽₆₁₃ 1-Cocycle Edge-Secret Vault · Q³ Quorum · Receiver Synergy Egress Ledger</h3>
          <button type="button" id="tp-janus-q3-toggle" class="tp-btn tp-btn-sm" aria-pressed="${faultState.sybilCover}">RPC Graph (Δ³ Synced): ${faultState.sybilCover ? 'SYBIL COVER (HOLD)' : '4 INDEPENDENT HARBORS'}</button>
        </div>
        <div class="tp-slider-row">
          <label for="tp-cyclem-slider">Cycle Length m = <strong id="tp-cyclem-val">${s.cycleM}</strong> (ℤ/613ℤ)</label>
          <input id="tp-cyclem-slider" type="range" min="3" max="12" step="1" value="${s.cycleM}">
        </div>
        <div class="tp-controls-row">
          <input id="tp-vault-manifest-input" class="tp-input" style="flex:1 1 240px;" value="${esc(s.manifestText)}" aria-label="Non-secret synthetic case manifest">
          <button type="button" id="tp-vault-run-btn" class="tp-btn tp-btn-sm">Shard &amp; Reconstruct Vault V3</button>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-edge-split-btn" class="tp-btn tp-btn-primary tp-btn-sm">Split via CSPRNG over 𝔽₆₁₃</button>
          <button type="button" id="tp-edge-acyclic-btn" class="tp-btn tp-btn-sm">Verify Acyclic (m−1) Subset (I=0)</button>
          <button type="button" id="tp-edge-trap-btn" class="tp-btn tp-btn-danger tp-btn-sm">Test 0-Cochain Frame Trap</button>
          <button type="button" id="tp-edge-reconstruct-btn" class="tp-btn tp-btn-sm">Reconstruct Full Cycle</button>
          <button type="button" id="tp-synergy-record-btn" class="tp-btn tp-btn-sm">Evaluate &amp; Record Synergy Egress</button>
          <button type="button" id="tp-synergy-reset-btn" class="tp-btn tp-btn-sm">Reset Synergy Ledger</button>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Vault V3 (q=613)</span><span class="tp-kv-v" id="tp-vault-v3-val">m=${vault.cycle_length_m} · holonomy=${vault.reconstructed_holonomy_mod_613} · verified=${vault.reconstruction_verified}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Q³ Hypergraph Flight Ready</span><span class="tp-kv-v">${q3.flight_ready_under_q3_hypergraph} (MHS=${q3.hypergraph_q3_audit?.min_hitting_set_size ?? 'N/A'})</span></div>
        </div>
        <pre id="tp-edge-vault-out" class="tp-output">${esc(fmtJson({
          edge_vault_report: s.edgeVaultReport || 'Click Split / Acyclic I=0 / 0-Cochain Trap / Reconstruct above.',
          synergy_egress_log: s.synergyLog,
        }))}</pre>
      </section>

      <!-- Bay IV: Anti-Strobe Pareto-Hawkes Scheduler + Exp XVII Stopping-Boundary Ledger -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">AEGIS Bay IV · Pareto–Hawkes Anti-Strobe Scheduler &amp; Experiment XVII Stopping-Boundary Ledger</h3>
          <button type="button" id="tp-aegis-bay4-run" class="tp-btn tp-btn-primary tp-btn-sm">Generate Pareto–Hawkes vs Periodic Strobe</button>
        </div>
        <pre id="tp-aegis-bay4-out" class="tp-output" style="margin-bottom:10px;">${s.antiStrobeReport ? esc(fmtJson(s.antiStrobeReport)) : 'Click Generate Pareto–Hawkes vs Periodic Strobe to compare aperiodic schedule vs periodic strobe DFT.'}</pre>
        <div class="tp-table-scroll">
          <table class="tp-data-table">
            <thead><tr><th>Experiment XVII</th><th>Scope</th><th>Verified Stopping Boundary</th></tr></thead>
            <tbody>
              ${EXP_XVII_SUMMARY.map((row) => `<tr><td><code>${esc(row.id)}</code></td><td>${esc(row.scope)}</td><td>${esc(row.result)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  // Initialize BT.601 Pixel Forge canvas immediately
  const forgeCanvas = document.getElementById('tp-aegis-forge-canvas');
  const initMetrics = renderPracticeMemoAndCloak(forgeCanvas, s.alpha);
  s.forgePsnrDb = initMetrics.psnrDb;
  s.forgeStrokeNcc = initMetrics.strokeNcc;
  const pillEl = document.getElementById('tp-forge-metrics-pill');
  if (pillEl) pillEl.textContent = `PSNR: ${s.forgePsnrDb} dB · NCC: ${s.forgeStrokeNcc}`;

  // RP-TP-10: In-place alpha slider update!
  document.getElementById('tp-aegis-alpha-slider').addEventListener('input', (ev) => {
    s.alpha = Number(ev.target.value);
    const valEl = document.getElementById('tp-aegis-alpha-val');
    if (valEl) valEl.textContent = s.alpha.toFixed(2);
    const m = renderPracticeMemoAndCloak(forgeCanvas, s.alpha);
    s.forgePsnrDb = m.psnrDb;
    s.forgeStrokeNcc = m.strokeNcc;
    const mp = document.getElementById('tp-forge-metrics-pill');
    if (mp) mp.textContent = `PSNR: ${m.psnrDb} dB · NCC: ${m.strokeNcc}`;
  });

  document.getElementById('tp-aegis-phantom-btn').addEventListener('click', () => {
    const m = renderPracticeMemoAndCloak(forgeCanvas, s.alpha);
    s.forgePsnrDb = m.psnrDb;
    s.forgeStrokeNcc = m.strokeNcc;
    const mp = document.getElementById('tp-forge-metrics-pill');
    if (mp) mp.textContent = `PSNR: ${m.psnrDb} dB · NCC: ${m.strokeNcc}`;
  });

  document.getElementById('tp-aegis-export-png-btn').addEventListener('click', () => {
    const dataUrl = forgeCanvas.toDataURL('image/png');
    s.forgeLastPngDataUrl = dataUrl;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `aegis613_exif_stripped_alpha_${s.alpha.toFixed(2)}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  document.getElementById('tp-aegis-upload-btn').addEventListener('click', () => {
    document.getElementById('tp-aegis-img-upload').click();
  });

  document.getElementById('tp-aegis-img-upload').addEventListener('change', (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      forgeCanvas.getContext('2d').drawImage(img, 0, 0, forgeCanvas.width, forgeCanvas.height);
      s.forgeImageLoaded = true;
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });

  const runBay2 = (overrideCand = null) => {
    s.bay2Source = document.getElementById('tp-bay2-src').value;
    if (overrideCand !== null) {
      s.bay2Candidate = overrideCand;
      document.getElementById('tp-bay2-cand').value = overrideCand;
    } else {
      s.bay2Candidate = document.getElementById('tp-bay2-cand').value;
    }
    const lockbox = buildProtectedLiteralLockbox(s.bay2Source);
    const verify = verifyProtectedLiteralLockbox(lockbox, s.bay2Candidate);
    const residue = scoreSourceResidue(s.bay2Source, s.bay2Candidate);
    const strobe = analyzeSpectralPeriodicityRayleighFisher([0, 31000, 97000, 211000, 389000, 613000, 947000, 1423000]);
    s.bay2Result = {
      lockbox_count: lockbox.protected_literals?.length ?? lockbox.entries?.length ?? 0,
      lockbox_preserved: verify.all_preserved ?? verify.valid ?? verify.preserved,
      missing_literals: verify.missing_literals || verify.dropped || [],
      source_residue: residue,
      strobe_rayleigh_fisher: strobe,
    };
    document.getElementById('tp-aegis-bay2-out').textContent = fmtJson(s.bay2Result);
  };

  document.getElementById('tp-aegis-bay2-run').addEventListener('click', () => runBay2(null));
  document.getElementById('tp-aegis-bay2-drop').addEventListener('click', () => {
    runBay2('The administrative record confirms standard policy compliance.');
  });

  // RP-TP-11: Canonical faultState sync!
  document.getElementById('tp-janus-q3-toggle').addEventListener('click', () => {
    setFault('sybilCover', !faultState.sybilCover);
  });

  // RP-TP-10: In-place cycleM slider update!
  document.getElementById('tp-cyclem-slider').addEventListener('input', (ev) => {
    s.cycleM = Number(ev.target.value);
    const valEl = document.getElementById('tp-cyclem-val');
    if (valEl) valEl.textContent = String(s.cycleM);
    const vLive = shardAndVerifyThomaCaseVaultV3({
      caseDigestOrManifest: s.manifestText,
      cycleM: s.cycleM,
      runTamperNegativeControl: true,
    });
    const vv = document.getElementById('tp-vault-v3-val');
    if (vv) vv.textContent = `m=${vLive.cycle_length_m} · holonomy=${vLive.reconstructed_holonomy_mod_613} · verified=${vLive.reconstruction_verified}`;
  });

  document.getElementById('tp-vault-run-btn').addEventListener('click', () => {
    s.manifestText = document.getElementById('tp-vault-manifest-input').value || 'td613:synthetic-case';
    renderLocus04(plate, ctx);
  });

  const refreshEdgeOut = () => {
    document.getElementById('tp-edge-vault-out').textContent = fmtJson({
      edge_vault_report: s.edgeVaultReport,
      synergy_egress_log: s.synergyLog,
    });
  };

  document.getElementById('tp-edge-split-btn').addEventListener('click', () => {
    s.edgeVault = createOneCocycleEdgeVault({ secretResidue: 421, cycleLengthM: s.cycleM, seed: 613 });
    s.edgeVaultReport = { action: 'SPLIT_GF613', cycle_length_m: s.cycleM, edge_shares: s.edgeVault.edge_shares || s.edgeVault.shares };
    refreshEdgeOut();
  });

  document.getElementById('tp-edge-acyclic-btn').addEventListener('click', () => {
    const exactM = Math.max(3, Math.min(5, Number(s.cycleM) || 4));
    const proof = proveAcyclicForestZeroMutualInformationExact({ modulusQ: 5, cycleLengthM: exactM });
    s.edgeVaultReport = { action: 'ACYCLIC_SUBSET_ZERO_MI', exact_modulus_q: 5, cycle_length_m: exactM, exact_mutual_information_bits: proof.mutual_information_bits ?? 0, proof };
    refreshEdgeOut();
  });

  document.getElementById('tp-edge-trap-btn').addEventListener('click', () => {
    if (!s.edgeVault) s.edgeVault = createOneCocycleEdgeVault({ secretResidue: 421, cycleLengthM: s.cycleM, seed: 613 });
    s.edgeVaultReport = { action: 'FRAME_COCHAIN_TRAP', result: accessOneCocycleVault({ vault: s.edgeVault, queryType: 'FRAME_COCHAIN_QUERY' }) };
    refreshEdgeOut();
  });

  document.getElementById('tp-edge-reconstruct-btn').addEventListener('click', () => {
    if (!s.edgeVault) s.edgeVault = createOneCocycleEdgeVault({ secretResidue: 421, cycleLengthM: s.cycleM, seed: 613 });
    s.edgeVaultReport = { action: 'RECONSTRUCT_FULL_CYCLE', result: accessOneCocycleVault({ vault: s.edgeVault, queryType: 'FULL_CYCLE_HOLONOMY' }) };
    refreshEdgeOut();
  });

  document.getElementById('tp-synergy-record-btn').addEventListener('click', () => {
    const step = s.synergyLog.length + 1;
    const rule = step === 1 ? ((x, r) => r) : ((x, r) => x ^ r);
    const res = s.synergyLedger.evaluateAndRecordRelease({
      receiverId: 'harbor_rcv',
      secretDomain: [0, 1],
      releaseId: `rel_${step}`,
      channelRowDistribution: [[0.5, 0.5], [0.5, 0.5]],
      revealRule: rule,
    });
    s.synergyLog.push({ step, admitted: res.admitted, disposition: res.disposition, synergy_J_bits: res.five_surface_metrics?.synergy_J_bits });
    refreshEdgeOut();
  });

  document.getElementById('tp-synergy-reset-btn').addEventListener('click', () => {
    s.synergyLedger = new ReceiverCumulativeKnowledgeLedger();
    s.synergyLog = [];
    refreshEdgeOut();
  });

  document.getElementById('tp-aegis-bay4-run').addEventListener('click', () => {
    const aperiodic = generateAntiStrobeSchedule({ eventCount: 24, seed: 613 });
    const periodic = generatePeriodicJitteredBaseline({ eventCount: 24, periodMs: 60000, jitterStdMs: 1000, seed: 613 });
    const dftAperiodic = analyzeSpectralPeriodicityDft(aperiodic.timestamps_ms);
    const dftPeriodic = analyzeSpectralPeriodicityDft(periodic.timestamps_ms);
    s.antiStrobeReport = {
      aperiodic_pareto_hawkes: dftAperiodic,
      hostile_periodic_strobe: dftPeriodic,
    };
    document.getElementById('tp-aegis-bay4-out').textContent = fmtJson(s.antiStrobeReport);
  });
}

// ============================================================================
// 4B. JANUS-613 COUPLED SUITE, STRICT AIRLOCK V3, JRP-01..10 & 13/13 FRONTIER
// ============================================================================
function renderJanusAirlock(body, plate, ctx) {
  const { state, standaloneEngine, esc, fmtJson } = ctx;
  const s = state.locus04;
  const stylometry = auditRiemannianS9xS1CounterStylometryBridge({ cohortSize: s.cohortSize, seed: 6132026 });
  const paretoPoints = [8, 12, 16, 24, 32].map((k) => {
    const r = auditRiemannianS9xS1CounterStylometryBridge({ cohortSize: k, seed: 6132026 });
    return { K: k, on_manifold: r.on_manifold_exact, H_bits: Number(r.posterior_entropy_bits).toFixed(3), ceiling_bits: Number(r.uniform_ceiling_bits).toFixed(3) };
  });

  body.innerHTML = `
    <div class="tp-instrument-grid">
      <!-- Riemannian S^9 x S^1 + Pareto Table (RP-TP-10 In-Place Slider) -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Riemannian S⁹ × S¹ Counter-Stylometry &amp; Multi-Point Pareto Frontier</h3>
          <span class="tp-pill" id="tp-s9s1-pill" data-tone="ok">on_manifold=${stylometry.on_manifold_exact} · H=${Number(stylometry.posterior_entropy_bits).toFixed(3)}/${Number(stylometry.uniform_ceiling_bits).toFixed(3)} bits</span>
        </div>
        <div class="tp-slider-row">
          <label for="tp-cohort-slider">S⁹×S¹ Cohort Size K = <strong id="tp-cohort-val">${s.cohortSize}</strong></label>
          <input id="tp-cohort-slider" type="range" min="8" max="32" step="1" value="${s.cohortSize}">
        </div>
        <div class="tp-table-scroll">
          <table class="tp-data-table">
            <thead><tr><th>Cohort K</th><th>On S⁹×S¹ Manifold</th><th>Posterior H (bits)</th><th>Uniform Ceiling log₂(K)</th></tr></thead>
            <tbody>
              ${paretoPoints.map((p) => `<tr><td>${p.K}</td><td>${p.on_manifold}</td><td>${p.H_bits}</td><td>${p.ceiling_bits}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- COUPLED-13..24 & 22-Op Equilibrium Saddle (RP-TP-03 Fixed Key!) -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">COUPLED-13..24 &amp; 22-Op Equilibrium Saddle (RP-TP-03 Fail-Closed Key)</h3>
          <button type="button" id="tp-run-coupled-saddle" class="tp-btn tp-btn-primary tp-btn-sm">Run COUPLED-13..24 + Saddle</button>
        </div>
        <pre id="tp-coupled-out" class="tp-output">${s.coevolution ? esc(fmtJson(s.coevolution)) : 'Click Run COUPLED-13..24 + Saddle above.'}</pre>
      </section>

      <!-- Strict Airlock V3 200/403 & Live Local-API JANUS/Unbraided Route Probes -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Strict Airlock V3 (200 / 403) &amp; Direct /local-api/janus/* + /local-api/unbraided/* Probes</h3>
          <span class="tp-pill" data-tone="warn">OFFLINE_TRACKED = 0 · JANUS_REMOTE_COUNT = 0</span>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-airlock-valid-btn" class="tp-btn tp-btn-sm">POST /local-api/unbraided/quadridirectional-matrix (Lawful → 200)</button>
          <button type="button" id="tp-airlock-escalate-btn" class="tp-btn tp-btn-danger tp-btn-sm">Attempt signing_authority: true (Must Return 403)</button>
          <button type="button" id="tp-janus-api-suite-btn" class="tp-btn tp-btn-primary tp-btn-sm">Run /local-api/janus/* &amp; /unbraided/* Routes</button>
        </div>
        <pre id="tp-airlock-out" class="tp-output">${s.airlockProbe ? esc(fmtJson(s.airlockProbe)) : 'Run any Strict Airlock V3 or Local-API probe above.'}</pre>
      </section>

      <!-- Non-Weaponized 13/13 Impossibility Frontier & JRP-01..10 Ledger -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">13/13 Non-Generalization &amp; Impossibility Frontier · JRP-01..JRP-10 Hardening Ledger</h3>
          <span class="tp-pill" data-tone="ok">13/13 · 10/10</span>
        </div>
        <div class="tp-two-pane">
          <ul class="tp-list" style="max-height:220px; overflow:auto;">
            ${IMPOSSIBILITY_FRONTIER_13.map((line) => `<li>${esc(line)}</li>`).join('')}
          </ul>
          <ul class="tp-list" style="max-height:220px; overflow:auto;">
            ${JRP_01_TO_10_LEDGER.map((line) => `<li>${esc(line)}</li>`).join('')}
          </ul>
        </div>
      </section>
    </div>
  `;

  // RP-TP-10: In-place cohort slider update!
  document.getElementById('tp-cohort-slider').addEventListener('input', (ev) => {
    s.cohortSize = Number(ev.target.value);
    const valEl = document.getElementById('tp-cohort-val');
    if (valEl) valEl.textContent = String(s.cohortSize);
    const live = auditRiemannianS9xS1CounterStylometryBridge({ cohortSize: s.cohortSize, seed: 6132026 });
    const pillEl = document.getElementById('tp-s9s1-pill');
    if (pillEl) pillEl.textContent = `on_manifold=${live.on_manifold_exact} · H=${Number(live.posterior_entropy_bits).toFixed(3)}/${Number(live.uniform_ceiling_bits).toFixed(3)} bits`;
  });

  document.getElementById('tp-run-coupled-saddle').addEventListener('click', (ev) => {
    const runBtn = ev.currentTarget;
    if (runBtn) runBtn.disabled = true;
    const outEl = document.getElementById('tp-coupled-out');
    outEl.textContent = 'Running COUPLED-13..24 & Equilibrium Saddle…';
    setTimeout(() => {
      try {
        const v4Bridge = runUnbraidedJanusV4CoevolutionBridge({ context: JANUS613_V3_AIRLOCK, seed: 6132026 });
        const zbJanus = runZetaBoJanusCoupledSuite({
          context: JANUS613_V3_AIRLOCK,
          seed: 6132026,
          includeLayer1MutantCrucible: false,
        });
        // RP-TP-03: Read exact real key coupled_23_22op_coevolution_lean4.final_state with fail-closed fallback!
        const realSaddle = zbJanus.coupled_23_22op_coevolution_lean4?.final_state || 'MISSING_EQUILIBRIUM_WITNESS';
        s.coevolution = {
          coupled_13_to_16_unbraided_janus_v4: {
            final_state: v4Bridge.final_state,
            all_verified: v4Bridge.all_verified,
          },
          coupled_21_to_24_zeta_bo_janus_v5: {
            schema: zbJanus.schema,
            all_verified: zbJanus.all_verified,
            equilibrium_saddle: realSaddle,
          },
        };
        outEl.textContent = fmtJson(s.coevolution);
      } catch (err) {
        outEl.textContent = fmtJson({ error: String(err?.message || err) });
      } finally {
        if (runBtn) runBtn.disabled = false;
      }
    }, 10);
  });

  document.getElementById('tp-airlock-valid-btn').addEventListener('click', async () => {
    const res = await standaloneEngine.handle('POST', '/local-api/unbraided/quadridirectional-matrix', {
      compact_smoke: true,
      include_60_mutant_crucible: false,
      context: JANUS613_V3_AIRLOCK,
    });
    s.airlockProbe = { http_status: res.status, ok: res.json.ok, schema: res.json.data?.schema, all_verified: res.json.data?.all_verified, signing_authority: res.json.data?.signing_authority };
    document.getElementById('tp-airlock-out').textContent = fmtJson(s.airlockProbe);
  });

  document.getElementById('tp-airlock-escalate-btn').addEventListener('click', async () => {
    const res = await standaloneEngine.handle('POST', '/local-api/unbraided/quadridirectional-matrix', {
      compact_smoke: true,
      include_60_mutant_crucible: false,
      context: { ...JANUS613_V3_AIRLOCK, signing_authority: true },
    });
    s.airlockProbe = { http_status: res.status, ok: res.json.ok, error_code: res.json.error_code, reason: res.json.data?.reason };
    document.getElementById('tp-airlock-out').textContent = fmtJson(s.airlockProbe);
  });

  document.getElementById('tp-janus-api-suite-btn').addEventListener('click', async () => {
    try {
      const r1 = await standaloneEngine.handle('POST', '/local-api/janus/hypergraph-q3', { endpoints: [{ id: 'r1', deps: ['p1'] }, { id: 'r2', deps: ['p2'] }, { id: 'r3', deps: ['p3'] }, { id: 'r4', deps: ['p4'] }] });
      const r2 = await standaloneEngine.handle('POST', '/local-api/janus/vault-v3-roundtrip', { manifest: s.manifestText, cycle_m: s.cycleM });
      const r3 = await standaloneEngine.handle('POST', '/local-api/unbraided/zeta-bo-fusion', { compact_smoke: true, include_50_mutant_crucible: false });
      const r4 = await standaloneEngine.handle('POST', '/local-api/unbraided/zeta-bo-janus-v5', { context: JANUS613_V3_AIRLOCK });
      s.airlockProbe = {
        janus_hypergraph_q3: r1.status,
        janus_vault_v3: r2.status,
        unbraided_zeta_bo_fusion: r3.status,
        unbraided_zeta_bo_janus_v5: r4.status,
      };
      document.getElementById('tp-airlock-out').textContent = fmtJson(s.airlockProbe);
    } catch (err) {
      document.getElementById('tp-airlock-out').textContent = fmtJson({ error: String(err?.message || err) });
    }
  });
}

// ============================================================================
// 4C. OFFLINE-ONLY FULL-POTENCY NEMESIS-613 (CAP-01..06) & JANUS v1/v2 (COUPLED-01..08)
// ============================================================================
function renderOfflineNemesisJanus(body, plate, ctx, hasOfflineLoader) {
  const { state, esc, fmtJson } = ctx;
  const s = state.locus04;

  if (!hasOfflineLoader) {
    body.innerHTML = `
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Offline-Only NEMESIS-613 &amp; JANUS v1/v2 Extension (Strict GitHub Custody Separation)</h3>
          <span class="tp-pill" data-tone="warn">OFFLINE_EXTENSION_NOT_BUNDLED_IN_PUBLIC_BUILD</span>
        </div>
        <p style="margin:0 0 10px; font-size:13px; color:var(--ink-secondary);">
          This public GitHub build preserves <code>OFFLINE_TRACKED = 0</code> and <code>JANUS_REMOTE_COUNT = 0</code>. To mount the live offline <code>NEMESIS-613</code> (12-Organ Map, <code>CAP-01</code>–<code>CAP-06</code>) and <code>JANUS-613 v1/v2</code> (<code>COUPLED-01</code>–<code>COUPLED-08</code>, <code>JANUS-VAULT-V2</code> Blinded HKDF Ratchet) engines into a local PBKDF2-locked standalone HTML, run <code>scripts/build-tetra-prism-613-offline.mjs --gate-secret-file ... --include-offline-janus-branch</code>.
        </p>
      </section>
    `;
    return;
  }

  body.innerHTML = `
    <div class="tp-instrument-grid">
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">NEMESIS-613 First-Class Adversarial Capability Surface (Offline-Only · Strict Airlock V3)</h3>
          <span class="tp-pill" data-tone="warn">OFFLINE LOCAL ONLY · signing=false</span>
        </div>
        <div class="tp-controls-row">
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="nemesis_cap01">CAP-01 · RBO-POSG Lookahead</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="nemesis_cap02">CAP-02 · Nullspace Sniper &amp; GLS Seam-Flip</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="nemesis_cap03">CAP-03 · Sparse WHT &amp; BCH Unlearning Wake</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="nemesis_cap04">CAP-04 · Multi-Silo Collage &amp; Weighted MHS</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="nemesis_cap05">CAP-05 · Cellular Sheaf H¹ Wedge</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="nemesis_cap06">CAP-06 · Reverse-CEGIS Attack-DAG</button>
          <button type="button" class="tp-btn tp-btn-primary tp-btn-sm tp-off-run" data-op="nemesis_all">Run Full NEMESIS CAP-01..06 + 13/13 Frontier</button>
        </div>
        <pre id="tp-offline-nemesis-out" class="tp-output">${s.offlineOutputs.nemesis ? esc(fmtJson(s.offlineOutputs.nemesis)) : 'Click any NEMESIS-613 CAP-01..06 button above to execute the live offline engine under Strict Airlock V3.'}</pre>
      </section>

      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">JANUS-613 v1/v2 Coupled Coevolution &amp; Blinded HKDF Vault-V2 (Offline-Only)</h3>
          <span class="tp-pill" data-tone="ok">COUPLED-01..08 · VAULT-V2</span>
        </div>
        <div class="tp-controls-row">
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c01">COUPLED-01 · Voronoi Diffusion</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c02">COUPLED-02 · Cryptanalytic × VLM</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c03">COUPLED-03 · Dual-Use GF(613) Ring</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c04v2">COUPLED-04-V2 · Closed-Loop Coevolution</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c05">COUPLED-05 · Interop Matrix</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c06">COUPLED-06 · S⁹×S¹ Shell Pareto</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c07">COUPLED-07 · Vault-V2 Blinded HKDF</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c08">COUPLED-08 · Shannon-Hodge &amp; Airlock V2</button>
        </div>
        <pre id="tp-offline-janus-out" class="tp-output">${s.offlineOutputs.janus ? esc(fmtJson(s.offlineOutputs.janus)) : 'Click any JANUS-613 v1/v2 COUPLED-01..08 button above to execute the live offline coevolution engine.'}</pre>
      </section>
    </div>
  `;

  body.querySelectorAll('.tp-off-run').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const op = btn.dataset.op;
      btn.disabled = true;
      try {
        const bundle = await globalThis.__TD613_OFFLINE_JANUS_LOADER__();
        const { nemesis, janusV1, janusV2 } = bundle;
        if (op.startsWith('nemesis_')) {
          let r;
          if (op === 'nemesis_cap01') r = nemesis.runCap01RboPosgLookahead();
          else if (op === 'nemesis_cap02') r = nemesis.runCap02ApertureSnipingAndSeamSteering();
          else if (op === 'nemesis_cap03') r = nemesis.runCap03SparseWhtAndBlindTomography();
          else if (op === 'nemesis_cap04') r = nemesis.runCap04MultiSiloSynergyAndMhsQuorum();
          else if (op === 'nemesis_cap05') r = nemesis.runCap05CellularSheafH1Wedge();
          else if (op === 'nemesis_cap06') r = nemesis.runCap06ReverseCegisDagSynthesizer();
          else r = nemesis.runAllNemesis613CapabilityExperiments();
          s.offlineOutputs.nemesis = {
            op,
            airlock: nemesis.CAPABILITY_AUTHORIZATION_AIRLOCK,
            summary: r?.preregistered_checks_summary || r?.summary || r,
          };
          document.getElementById('tp-offline-nemesis-out').textContent = fmtJson(s.offlineOutputs.nemesis);
        } else {
          let r;
          if (op === 'janus_c01') r = janusV1.runCoupled01MaxEntropyVoronoiDiffusion();
          else if (op === 'janus_c02') r = janusV1.runCoupled02CrossStackCryptanalyticAndVlmStress();
          else if (op === 'janus_c03') r = janusV1.runCoupled03DualUseGf613CochainRing();
          else if (op === 'janus_c04v2') r = janusV2.runCoupled04V2LiveClosedLoopCoevolution();
          else if (op === 'janus_c05') r = janusV1.runCoupled05ZeroOmissionInteropMatrix();
          else if (op === 'janus_c06') r = janusV2.runCoupled06RiemannianShellParetoFrontier();
          else if (op === 'janus_c07') {
            const split = janusV2.splitSecretJanusVaultV2({ plaintext: 'TD613_SYNTHETIC_VAULT_V2_CHECK', cycleM: 4 });
            const rec = janusV2.reconstructSecretJanusVaultV2(split.shares);
            r = { vault_v2_roundtrip: rec, coupled_07: janusV2.runCoupled07JanusVaultV2BlindedHkdfRatchet() };
          } else {
            r = janusV2.runCoupled08ExactShannonHodgeAndAirlockV2();
          }
          s.offlineOutputs.janus = { op, result: r };
          document.getElementById('tp-offline-janus-out').textContent = fmtJson(s.offlineOutputs.janus);
        }
      } catch (err) {
        const target = op.startsWith('nemesis_') ? 'tp-offline-nemesis-out' : 'tp-offline-janus-out';
        document.getElementById(target).textContent = fmtJson({ op, error: String(err?.message || err) });
      } finally {
        btn.disabled = false;
      }
    });
  });
}
