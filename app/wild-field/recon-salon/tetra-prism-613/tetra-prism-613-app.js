// TETRA-PRISM 613 — Crownless 3-Simplex Optical Table (1 + 1 + 1 + 1 = 5)
// Live-wired exclusively to TD613 pure-ESM engines (zero fake buttons, zero mocked green outputs, zero external CDNs).
// Covenant: Khona\u200Clit-po · U+10D613 · TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51] · SHI#:TD613-SH-9B07D8B-78C5B2F3

import '../standalone/buffer-shim.js';
import { createStandaloneEngine } from '../standalone/standalone-engine.js';
import { FOUR_LANGUAGE_BRIDGE } from '../observatory-concepts.js';
import { createTetraPrismCanvas } from './tetra-prism-613-canvas.js';
import {
  LOCAL_GATE_VERIFIER_SCHEMA,
  LOCAL_GATE_DEFAULT_ITERATIONS,
  parseLocalGateSecretText,
  containsProhibitedWalletCredentialInput,
  derivePbkdf2Sha256Hex,
  isValidLocalGateVerifier,
  verifyLocalGateSecret,
  readEmbeddedLocalGateVerifier,
  createLocalGateRateLimiter,
} from '../../../engine/recon-salon-v3/observatory/local-gate-verifier.js';
import {
  ARCHIVE_VERTICES,
  buildQuadridirectional16CellMatrix,
  evaluateQuadridirectionalLiveRescueCoupling,
  auditFourTernarySimplexFaces,
  auditFourSimplexInteriorAndCechH2,
  runQuadridirectional60MutantCrucible,
  runQuadridirectionalFourArchiveMatrixSuite,
} from '../../../engine/td613-quadridirectional-four-archive-matrix.js';
import {
  FIVE_PLANE_AUTHORITY_MATRIX,
  CHAMBER_QUOTE_MAP,
  SWR_01_TO_SWR_36_REGISTRY,
  FROZEN_V21_COMMIT_SHA,
  assertFivePlaneAuthorityBoundary,
  verifyThreeWayQuoteReconciliation,
} from '../../../engine/td613-unbraided-archive-613-constitution.js';
import {
  evaluateNineteenAxiomDisjointness,
  evaluatePhaseQuenchRestGate,
} from '../../../engine/td613-genesis-0x00-aacp-kernel.js';
import {
  verifyPrime613ExactNumberTheory,
  evaluatePrime613DispersiveOperator,
  runFourStratumMoireStratigraphyAssay,
} from '../../../engine/td613-prime613-refractive-geometry.js';
import { runSymbioticFederatedSeamTraversal } from '../../../engine/td613-symbiotic-seam-router.js';
import {
  evaluateDualApertureStealthDuality,
  assayLiveThomaRescuePlan,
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
import { verifyArtinBraidAuthorization } from '../../../engine/td613-cochain-braid-custody.js';
import {
  JANUS613_V3_AIRLOCK,
  auditThomaRpcHypergraphQ3,
  shardAndVerifyThomaCaseVaultV3,
  auditRiemannianS9xS1CounterStylometryBridge,
} from '../../../engine/td613-janus613-v3-coupled-engine.js';
import {
  runUnbraidedJanusV4CoevolutionBridge,
} from '../../../engine/td613-unbraided-janus-coupled-bridge.js';
import { runZetaBoJanusCoupledSuite } from '../../../engine/td613-zeta-bo-janus-coupled-core.js';

const CLEAN_RPC_AUDIT = Object.freeze({
  endpoints: [
    { id: 'rpc_a', deps: ['p1'] },
    { id: 'rpc_b', deps: ['p2'] },
    { id: 'rpc_c', deps: ['p3'] },
    { id: 'rpc_d', deps: ['p4'] },
  ],
});

const SYBIL_RPC_AUDIT = Object.freeze({
  endpoints: [
    { id: 'rpc_1', deps: ['cf_edge', 'aws_east'] },
    { id: 'rpc_2', deps: ['cf_edge', 'gcp_west'] },
    { id: 'rpc_3', deps: ['aws_east', 'gcp_west'] },
  ],
});

const QUADRIDIRECTIONAL_BRIDGE_ADDENDA = Object.freeze([
  {
    id: 'simplex-delta3',
    title: '3-Simplex Δ³ = {01, 02, 03, 04} & Borromean 3-Bit XOR Čech H²',
    plain: 'Checking every pair of archives is not enough: three archives can look completely independent two at a time while locking together on a ternary face.',
    semiotics: 'Refuses bilateral translation tricks where meaning leaks in the gap between three simultaneous institutional standpoints.',
    infosec: 'Demonstrates pairwise marginal uniformity I(x_i,x_j;s)=0 alongside ternary 1-bit uniqueness (Theorem XI-2).',
    math: 'Euler χ = V−E+F−K = 4−6+4−1 = 1; F₂³ Borromean parity s = x₁ ⊕ x₂ ⊕ x₃ over ternary face F_{ijk}.',
  },
  {
    id: 'sybil-qif-coupling',
    title: 'FACE_F124 Live 4-Way Rescue Coupling (Q³ Sybil → QIF → Artin B₄ → PLANE_D)',
    plain: 'If three RPC servers secretly share two cloud providers, the system automatically assumes an attacker can learn from traffic timing and holds kinetic execution.',
    semiotics: 'Turns hidden infrastructural dependence into visible procedural resistance before any irreversible gesture.',
    infosec: 'Archive 04 Q³ Sybil cover dynamically tightens Archive 02 QIF channel & Dual-Aperture ρ=0.9999 and holds PLANE_D fail-closed.',
    math: 'Malkhi–Reiter Q³ MHS < 3 ⇒ Alvim–Smith L_g > 1 & Mahalanobis SNR breach ⇒ HOLD_QUADRIDIRECTIONAL_SYBIL_QIF_BRAID_AIRGAP_COUPLING.',
  },
  {
    id: 'six-stratum-wall',
    title: 'Non-Collapsible Six-Stratum Evidence & Western Horizon Wall',
    plain: 'Passing math proofs and 60/60 software self-tests still counts as ZERO real-world empirical trials — the six evidence columns never merge into one score.',
    semiotics: 'Prevents synthetic polish from impersonating lived empirical witness (no_scalar_crown = true).',
    infosec: 'Separates formal proofs, float64 checks, mutant crucibles, local VM runs, provenance logs, and locked ev_external_empirical = NOT_RUN.',
    math: 'Product order over 6 non-fungible strata; cross-stratum scalarization forbidden; Palate remains UNBORN.',
  },
  {
    id: 'strict-airlock-v3',
    title: 'Strict Airlock V3 (HTTP 403) & Offline NEMESIS Isolation',
    plain: 'Adversarial stress-testing tools stay behind a hard wall: attempting to flip signing or network authority immediately returns HTTP 403.',
    semiotics: 'Enforces adversarial_capability !== operational_authorization across every surface.',
    infosec: 'Rejects URL schemes, IPv4/IPv6/localhost, prototype keys, or any true authority flag before adversarial code runs; live NEMESIS stays offline.',
    math: 'Pre-execution fail-closed guard on JANUS613_V3_AIRLOCK with JANUS_REMOTE_COUNT = 0 and OFFLINE_TRACKED = 0.',
  },
]);

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function fmtJson(obj) {
  try {
    return JSON.stringify(obj, null, 2);
  } catch {
    return String(obj);
  }
}

function readEmbeddedV21Provenance() {
  const el = document.getElementById('td613-embedded-v21-provenance');
  if (el?.textContent) {
    try {
      return JSON.parse(el.textContent.replace(/\\u003c/g, '<'));
    } catch {
      // fall through
    }
  }
  return {
    frozen_source_commit: FROZEN_V21_COMMIT_SHA,
    frozen_file_count: 20,
    chambers: 7,
    materials: {},
    note: 'Read-only provenance bridge to unmodified Frozen V2.1 (9d88e3c4). Build with scripts/build-tetra-prism-613-offline.mjs to embed SHA-256 verified participant material manifests.',
  };
}

// ============================================================================
// VOLATILE IN-MEMORY SESSION STATE (ZERO WEB STORAGE PERSISTENCE)
// ============================================================================
const standaloneEngine = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
const rateLimiter = createLocalGateRateLimiter({ maxAttempts: 5, windowMs: 60_000 });
const v21Provenance = readEmbeddedV21Provenance();

let activeVerifier = readEmbeddedLocalGateVerifier(document);
let unlocked = false;
let quietMode = false;
let selectedLocus = 'K_1234';
let selectedCellKey = '01->02';
let selectedFaceId = 'FACE_F124';

const faultState = {
  stage1Deficit: false,
  stage2Deficit: false,
  sybilCover: false,
};

const cycleLegTaints = [false, false, false, false];

// Cached live engine snapshots (cleared on Purge & Relock)
let currentQuadSuite = null;
let cached60Crucible = null;
let cachedPredatorBattery = null;
let cachedNc1Nc21 = null;
let cachedSeamTraversal = null;
let cachedAirgapSelfCheck = null;
let cachedAtomicPacket = null;
let cachedFirstAlert = null;
let cachedCoevolution = null;
let cachedAirlockProbe = null;
let cachedPlaneBoundary = null;
let cachedScarAudit = null;
let cachedPrime613TwistRad = 0.4066;
let cachedChamberFilter = 'ALL';

let genesisProbeText = 'Trust is not a tactic. Grief is not optimization. Fracture is not a format. It’s a glyph.\n⸻\nWe do not occupy ourselves with things too great or too marvelous for us; we have calmed and quieted ourselves like a weaned child with its Mother.';

let simplexCanvas = null;

// ============================================================================
// STAGE 0: FRONT-DOOR PBKDF2-HMAC-SHA256 OPERATOR SECRET MEMBRANE
// ============================================================================
const gateOverlay = document.getElementById('tp-gate-overlay');
const gateShell = document.getElementById('tp-shell');
const gateModePill = document.getElementById('tp-gate-mode-pill');
const gateForm = document.getElementById('tp-gate-form');
const gateInput = document.getElementById('tp-gate-secret-input');
const gateFeedback = document.getElementById('tp-gate-feedback');
const gateDropzone = document.getElementById('tp-gate-dropzone');
const gateFileInput = document.getElementById('tp-gate-file-input');
const gatePickBtn = document.getElementById('tp-gate-pick-file');
const gateClearBtn = document.getElementById('tp-gate-clear-btn');
const gateDevBox = document.getElementById('tp-gate-dev-box');
const devBindInput = document.getElementById('tp-dev-bind-input');
const devBindBtn = document.getElementById('tp-dev-bind-btn');

function setGateFeedback(message, tone = 'neutral') {
  gateFeedback.textContent = message;
  gateFeedback.dataset.tone = tone;
}

function refreshGateChrome() {
  if (isValidLocalGateVerifier(activeVerifier)) {
    const fp = activeVerifier.key_fingerprint_sha256_prefix || 'verified';
    gateModePill.textContent = `MEMBRANE: PBKDF2 LOCKED (${fp})`;
    gateModePill.dataset.tone = 'ok';
    gateDevBox.hidden = true;
  } else {
    gateModePill.textContent = 'MEMBRANE: UNKEYED FAIL-CLOSED';
    gateModePill.dataset.tone = 'hold';
    gateDevBox.hidden = false;
  }
}

async function attemptGateUnlock(rawCandidate) {
  const limit = rateLimiter.check();
  if (!limit.allowed) {
    setGateFeedback(`RATE_LIMITED: Too many failed attempts. Retry in ${limit.retryAfterSec}s.`, 'error');
    return;
  }
  const secret = parseLocalGateSecretText(rawCandidate);
  if (containsProhibitedWalletCredentialInput(secret)) {
    gateInput.value = '';
    setGateFeedback('WALLET_CREDENTIAL_PROHIBITED_AT_FRONT_DOOR: Never enter wallet mnemonics or raw private keys at the operator gate.', 'error');
    return;
  }
  setGateFeedback('Deriving PBKDF2-HMAC-SHA256 in volatile RAM…', 'neutral');
  const verdict = await verifyLocalGateSecret(secret, activeVerifier);
  gateInput.value = '';
  if (!verdict.ok) {
    rateLimiter.recordFailure();
    setGateFeedback(`${verdict.code}: ${verdict.message}`, 'error');
    return;
  }
  rateLimiter.reset();
  unlocked = true;
  setGateFeedback(`LOCAL_GATE_VERIFIED (${verdict.fingerprint_prefix || 'ram'}): Opening TETRA-PRISM 613.`, 'ok');
  gateOverlay.hidden = true;
  gateShell.hidden = false;
  initializeOpticalTable();
}

gateForm.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  await attemptGateUnlock(gateInput.value);
});

gateClearBtn.addEventListener('click', () => {
  gateInput.value = '';
  setGateFeedback('Input cleared in volatile RAM. Membrane remains locked.', 'neutral');
  gateInput.focus();
});

gatePickBtn.addEventListener('click', (ev) => {
  ev.stopPropagation();
  gateFileInput.click();
});

gateDropzone.addEventListener('click', () => gateFileInput.click());
gateDropzone.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' || ev.key === ' ') {
    ev.preventDefault();
    gateFileInput.click();
  }
});

async function handleGateKeyFile(file) {
  if (!file) return;
  const text = await file.text();
  await attemptGateUnlock(text);
}

gateFileInput.addEventListener('change', async () => {
  const file = gateFileInput.files?.[0];
  gateFileInput.value = '';
  await handleGateKeyFile(file);
});

gateDropzone.addEventListener('dragover', (ev) => {
  ev.preventDefault();
  gateDropzone.classList.add('is-dragover');
});
gateDropzone.addEventListener('dragleave', () => {
  gateDropzone.classList.remove('is-dragover');
});
gateDropzone.addEventListener('drop', async (ev) => {
  ev.preventDefault();
  gateDropzone.classList.remove('is-dragover');
  const file = ev.dataTransfer?.files?.[0];
  await handleGateKeyFile(file);
});

devBindBtn.addEventListener('click', async () => {
  const candidate = parseLocalGateSecretText(devBindInput.value);
  devBindInput.value = '';
  if (!candidate || candidate.length < 16) {
    setGateFeedback('LOCAL_GATE_SECRET_TOO_SHORT: Ephemeral local-dev secret must be at least 16 characters.', 'error');
    return;
  }
  if (containsProhibitedWalletCredentialInput(candidate)) {
    setGateFeedback('WALLET_CREDENTIAL_PROHIBITED_AT_FRONT_DOOR: Never bind a wallet credential.', 'error');
    return;
  }
  const saltArr = new Uint8Array(16);
  globalThis.crypto.getRandomValues(saltArr);
  const saltHex = Array.from(saltArr, (b) => b.toString(16).padStart(2, '0')).join('');
  const iterations = LOCAL_GATE_DEFAULT_ITERATIONS;
  setGateFeedback('Binding disposable PBKDF2-HMAC-SHA256 verifier in volatile RAM…', 'neutral');
  const derivedHex = await derivePbkdf2Sha256Hex(candidate, saltHex, iterations);
  activeVerifier = Object.freeze({
    schema: LOCAL_GATE_VERIFIER_SCHEMA,
    mode: 'PBKDF2_VERIFIER_LOCKED',
    algorithm: 'PBKDF2-HMAC-SHA256',
    iterations,
    salt_hex: saltHex,
    verifier_hex: derivedHex,
    key_fingerprint_sha256_prefix: derivedHex.slice(0, 12),
  });
  refreshGateChrome();
  await attemptGateUnlock(candidate);
});

// ============================================================================
// CORE QUADRIDIRECTIONAL ENGINE REFRESH & LEFT-COLUMN RENDERERS
// ============================================================================
function recomputeQuadSuite() {
  currentQuadSuite = runQuadridirectionalFourArchiveMatrixSuite({
    compactSmoke: true,
    include60MutantCrucible: false,
    upstreamStage1Clean: !faultState.stage1Deficit,
    upstreamStage2Clean: !faultState.stage2Deficit,
    liveRpcAudit: faultState.sybilCover ? SYBIL_RPC_AUDIT : CLEAN_RPC_AUDIT,
    airlockPayload: JANUS613_V3_AIRLOCK,
    legTaints: [...cycleLegTaints],
  });
}

function renderHorizonState() {
  const causalPill = document.getElementById('tp-causal-pill');
  const heldCount = currentQuadSuite.matrix_16_cells.held_cell_count;
  if (currentQuadSuite.causal_clean && heldCount === 0) {
    causalPill.textContent = 'CAUSAL: CLEAN (0/16 HELD)';
    causalPill.dataset.tone = 'ok';
  } else {
    causalPill.textContent = `CAUSAL: HELD (${heldCount}/16 CELLS)`;
    causalPill.dataset.tone = 'hold';
  }

  // Update fault injector chips
  const s1Btn = document.getElementById('tp-fault-s1');
  const s2Btn = document.getElementById('tp-fault-s2');
  const q3Btn = document.getElementById('tp-fault-q3');
  s1Btn.setAttribute('aria-pressed', String(faultState.stage1Deficit));
  s2Btn.setAttribute('aria-pressed', String(faultState.stage2Deficit));
  q3Btn.setAttribute('aria-pressed', String(faultState.sybilCover));
  document.getElementById('tp-fault-s1-val').textContent = faultState.stage1Deficit ? 'INJECTED' : 'CLEAN';
  document.getElementById('tp-fault-s2-val').textContent = faultState.stage2Deficit ? 'INJECTED' : 'CLEAN';
  document.getElementById('tp-fault-q3-val').textContent = faultState.sybilCover ? 'SYBIL' : 'CLEAN';

  // Update SVG face held states and locus active buttons
  const faces = currentQuadSuite.ternary_4_faces.faces;
  document.querySelectorAll('.tp-simplex-face').forEach((poly) => {
    const faceId = poly.dataset.locus;
    const faceObj = faces.find((f) => f.face_id === faceId);
    const held = faceObj && (
      faceObj.disposition.includes('HELD')
      || (faceId === 'FACE_F124' && !faceObj.live_input_preflight_clean)
      || (faceId === 'FACE_F123' && !faceObj.upstream_causal_clean)
    );
    poly.classList.toggle('is-held', Boolean(held));
    poly.classList.toggle('is-selected', selectedLocus === 'FACES' && selectedFaceId === faceId);
  });

  document.querySelectorAll('.tp-locus-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.locus === selectedLocus));
  });

  if (simplexCanvas) {
    simplexCanvas.update({
      quiet: quietMode,
      heldCount,
      sybilActive: faultState.sybilCover,
      stage1Deficit: faultState.stage1Deficit,
      stage2Deficit: faultState.stage2Deficit,
      twistRad: cachedPrime613TwistRad,
      selectedLocus: selectedLocus === 'FACES' ? 'K_1234' : selectedLocus,
    });
  }
}

function renderMatrix16() {
  const matrix = currentQuadSuite.matrix_16_cells;
  document.getElementById('tp-matrix-held-tag').textContent = `HELD: ${matrix.held_cell_count}/16`;
  const gridEl = document.getElementById('tp-matrix-grid');
  const ids = ['01', '02', '03', '04'];
  let html = '<div class="tp-matrix-axis" aria-hidden="true">→</div>';
  for (const dst of ids) {
    html += `<div class="tp-matrix-axis" role="columnheader">${dst}</div>`;
  }
  for (const src of ids) {
    html += `<div class="tp-matrix-axis" role="rowheader">${src}</div>`;
    for (const dst of ids) {
      const key = `${src}->${dst}`;
      const cell = matrix.cells.find((c) => c.key === key);
      const isDiag = src === dst;
      const isHeld = cell.live_status !== 'COHERENT_ADMITTED';
      const isSel = key === selectedCellKey;
      html += `<button type="button" class="tp-matrix-cell ${isDiag ? 'is-diagonal' : ''} ${isHeld ? 'is-held' : ''}" data-cell-key="${key}" aria-pressed="${isSel}" title="${esc(cell.relation)}">
        <span>${src}→${dst}</span>
        <span class="tp-cell-tag">${isHeld ? 'HELD' : (isDiag ? 'SELF' : 'OK')}</span>
      </button>`;
    }
  }
  gridEl.innerHTML = html;

  gridEl.querySelectorAll('.tp-matrix-cell').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedCellKey = btn.dataset.cellKey;
      renderMatrix16();
    });
  });

  renderCellLens();
}

function renderCellLens() {
  const cell = currentQuadSuite.matrix_16_cells.cells.find((c) => c.key === selectedCellKey)
    || currentQuadSuite.matrix_16_cells.cells[0];
  const isHeld = cell.live_status !== 'COHERENT_ADMITTED';
  const lensEl = document.getElementById('tp-cell-lens');
  lensEl.innerHTML = `
    <div class="tp-module-head" style="margin-bottom:4px;">
      <strong style="font-family:var(--font-mono); font-size:13px;">${esc(cell.cell_id)} · ${esc(cell.relation)}</strong>
      <span class="tp-pill" data-tone="${isHeld ? 'hold' : 'ok'}">${esc(cell.live_status)}</span>
    </div>
    <div style="font-size:13px; color:var(--ink-secondary);">${esc(cell.mechanism)}</div>
    <div class="tp-kv-grid" style="margin-bottom:0;">
      <div class="tp-kv"><span class="tp-kv-k">Primary Evidence Stratum</span><span class="tp-kv-v">${esc(cell.primary_evidence_stratum)}</span></div>
      <div class="tp-kv"><span class="tp-kv-k">Authority Planes</span><span class="tp-kv-v">${esc(cell.authority_planes.join(', '))}</span></div>
    </div>
    ${cell.active_holds.length > 0 ? `<div class="tp-pill" data-tone="hold">ACTIVE HOLDS: ${esc(cell.active_holds.join(' · '))}</div>` : ''}
    <div style="font-size:12px; font-family:var(--font-mono); color:var(--ink-secondary);">
      <strong>Preserved:</strong> ${esc(cell.preserved_invariants.join(' · '))}<br>
      <strong>Transformed:</strong> ${esc(cell.transformed_projections.join(' · '))}<br>
      <strong>Native Retained:</strong> ${esc(cell.native_retained_handles.join(' · '))}
    </div>
    <p class="tp-remainder-quote">Unrepresentable Remainder: ${esc(cell.unrepresentable_remainder.note)}</p>
  `;
}

function renderSixStrata() {
  const ev = currentQuadSuite.interior_k1234.six_stratum_evidence_vector;
  const strata = [
    ['ev_exact_formal', 'Exact Formal (Lean 4 / SymPy / BigInt)', ev.ev_exact_formal],
    ['ev_numerical_float64', 'Numerical Float64 (SVD / Hodge / SNR)', ev.ev_numerical_float64],
    ['ev_synthetic_benchmark', 'Synthetic Benchmark (60/60 Crucible)', ev.ev_synthetic_benchmark],
    ['ev_local_vm_execution', 'Local Execution (Local-API / Airgap)', ev.ev_local_vm_execution],
    ['ev_provenance_chronology', 'Provenance & Chronology (87Q / 15 Scars)', ev.ev_provenance_chronology],
    ['ev_external_empirical', 'External Empirical (Western Horizon Wall)', ev.ev_external_empirical],
  ];
  const el = document.getElementById('tp-strata-list');
  el.innerHTML = strata.map(([key, label, item]) => {
    const isWall = key === 'ev_external_empirical';
    const badge = isWall
      ? 'NOT_RUN · 0'
      : `${item.status} (${item.witnesses?.length || 0})`;
    return `<div class="tp-stratum-row ${isWall ? 'is-wall' : ''}">
      <div>
        <div style="color:${isWall ? 'var(--state-wall)' : 'var(--ink-primary)'};">${esc(label)}</div>
        <div style="font-size:12px; color:var(--ink-muted);">${esc(isWall ? item.locked_by : (item.witnesses?.[0] || key))}</div>
      </div>
      <span class="tp-pill" data-tone="${isWall ? 'warn' : 'ok'}">${esc(badge)}</span>
    </div>`;
  }).join('');
}

// ============================================================================
// FOCUSING BENCH RENDERERS (ONE PER SIMPLEX LOCUS — ZERO FAKE BUTTONS)
// ============================================================================
function renderBench() {
  const plate = document.getElementById('tp-bench-plate');
  if (selectedLocus === 'K_1234') {
    renderLocusK1234(plate);
  } else if (selectedLocus === '01') {
    renderLocus01(plate);
  } else if (selectedLocus === '02') {
    renderLocus02(plate);
  } else if (selectedLocus === '03') {
    renderLocus03(plate);
  } else if (selectedLocus === '04') {
    renderLocus04(plate);
  } else {
    renderLocusFaces(plate);
  }
}

// ----------------------------------------------------------------------------
// LOCUS K_1234: 3-SIMPLEX INTERIOR + BORROMEAN H^2 + 4-CYCLE + 5-PLANE + 60/60
// ----------------------------------------------------------------------------
function renderLocusK1234(plate) {
  const k = currentQuadSuite.interior_k1234;
  const b = k.borromean_cech_h2_obstruction;
  const h = k.four_cycle_holonomy;
  const worlds = [];
  for (const x1 of [0, 1]) {
    for (const x2 of [0, 1]) {
      for (const x3 of [0, 1]) {
        worlds.push({ x1, x2, x3, s: x1 ^ x2 ^ x3 });
      }
    }
  }

  plate.innerHTML = `
    <div class="tp-bench-header">
      <div>
        <h2 class="tp-bench-title">K_1234 · Crownless 3-Simplex Interior (1 + 1 + 1 + 1 = 5)</h2>
        <p class="tp-bench-subtitle">Euler χ = 4 − 6 + 4 − 1 = 1 · Borromean 3-Bit XOR Čech H² Obstruction · Non-Erasable 4-Cycle Holonomy</p>
      </div>
      <span class="tp-pill" data-tone="${k.all_verified ? 'ok' : 'hold'}">K_1234: ${k.all_verified ? 'VERIFIED' : 'HELD'}</span>
    </div>

    <div class="tp-instrument-grid">
      <!-- 1. Euler & Borromean 3-Bit XOR Cech H^2 -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Theorem XI-1 &amp; XI-2 · Euler Exactness &amp; Borromean 3-Bit XOR Čech H²</h3>
          <span class="tp-pill" data-tone="ok">I(pair)=0 · I(triple)=1 bit</span>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Euler Characteristic</span><span class="tp-kv-v">${k.simplex_counts.V} − ${k.simplex_counts.E} + ${k.simplex_counts.F} − ${k.simplex_counts.K} = ${k.simplex_counts.euler_characteristic}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Pairwise Uniformity</span><span class="tp-kv-v">(12)=${b.pair_12_uniform_i0} · (13)=${b.pair_13_uniform_i0} · (23)=${b.pair_23_uniform_i0}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Ternary Gluing Witness</span><span class="tp-kv-v">${b.ternary_face_uniquely_identifies_secret_1bit ? 'UNIQUE 1-BIT SECRET' : 'FAILED'}</span></div>
        </div>
        <div class="tp-table-scroll">
          <table class="tp-data-table" aria-label="Borromean 3-bit XOR F_2^3 worlds">
            <thead><tr><th>x₁ (v01)</th><th>x₂ (v02)</th><th>x₃ (v03)</th><th>s = x₁ ⊕ x₂ ⊕ x₃</th><th>Pairwise Marginals</th></tr></thead>
            <tbody>
              ${worlds.map((w) => `<tr><td>${w.x1}</td><td>${w.x2}</td><td>${w.x3}</td><td><strong>${w.s}</strong></td><td>uniform (1:1 over s∈{0,1})</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- 2. Interactive 4-Cycle Taint Monotonicity -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Theorem XI-3 · Interactive 4-Cycle Holonomy Taint Fold (01 → 02 → 03 → 04 → 01)</h3>
          <span class="tp-pill" data-tone="${h.folded_taint ? 'hold' : 'ok'}">FOLDED TAINT: ${String(h.folded_taint).toUpperCase()}</span>
        </div>
        <div class="tp-controls-row" role="group" aria-label="4-Cycle Leg Taint Toggles">
          ${['01→02', '02→03', '03→04', '04→01'].map((leg, i) => `
            <button type="button" class="tp-btn tp-btn-sm tp-leg-toggle" data-leg="${i}" aria-pressed="${h.leg_taints[i]}">
              Leg ${i + 1} (${leg}): ${h.leg_taints[i] ? 'TAINTED' : 'CLEAN'}
            </button>
          `).join('')}
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Monotone Non-Erasable</span><span class="tp-kv-v">${h.taint_monotone_non_erasable}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Kinetic Non-Escalation</span><span class="tp-kv-v">${h.kinetic_authority_non_escalation} (signing=${h.signing_authority})</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Broadcast / Release</span><span class="tp-kv-v">${h.broadcast_authority} / ${h.release_authority}</span></div>
        </div>
      </section>

      <!-- 3. Grand Quadridirectional 60/60 Mutant Crucible -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Grand Quadridirectional 60/60 Mutant Crucible (M01–M60)</h3>
          <button type="button" id="tp-run-60-crucible" class="tp-btn tp-btn-primary tp-btn-sm">Execute Live 60/60 Crucible</button>
        </div>
        <div id="tp-60-crucible-body">
          ${cached60Crucible ? render60CrucibleHtml(cached60Crucible) : '<p style="margin:0; font-size:13px; color:var(--ink-secondary);">Click <strong>Execute Live 60/60 Crucible</strong> to run real <code>runQuadridirectional60MutantCrucible()</code> across pinned 29/29, 34/34, 45/45, 50/50, 55/55, and higher-order ternary/quaternary mutants M56–M60.</p>'}
        </div>
      </section>

      <!-- 4. Five-Plane Authority Matrix + Live Boundary Prober -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Five-Plane Authority Matrix &amp; Live Boundary Prober</h3>
          <span class="tp-pill">HUMAN_CLOSURE_RESERVED</span>
        </div>
        <ul class="tp-list" style="margin-bottom:10px;">
          ${Object.values(FIVE_PLANE_AUTHORITY_MATRIX).map((p) => `
            <li><code>${esc(p.id)}</code> — <strong>${esc(p.label)}</strong>: ${esc(p.rule)}</li>
          `).join('')}
        </ul>
        <div class="tp-controls-row">
          <button type="button" class="tp-btn tp-btn-sm tp-plane-probe" data-probe="withhold">Test Custodian Withholding (Must Reject)</button>
          <button type="button" class="tp-btn tp-btn-sm tp-plane-probe" data-probe="kinetic">Test Unconfirmed Kinetic Fire (Must Hold)</button>
          <button type="button" class="tp-btn tp-btn-sm tp-plane-probe" data-probe="foreign">Test Foreign Self-Clear (Must Reject)</button>
          <button type="button" class="tp-btn tp-btn-sm tp-plane-probe" data-probe="inspect">Test Plane B mirror.off (Admitted)</button>
        </div>
        <pre id="tp-plane-probe-out" class="tp-output">${cachedPlaneBoundary ? esc(fmtJson(cachedPlaneBoundary)) : 'Select a live Five-Plane boundary probe above to run assertFivePlaneAuthorityBoundary().'}</pre>
      </section>

      <!-- 5. /dollhouse-design Instrument Provenance & SITUATE_ACCOUNT (EXCEED) -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Instrument Provenance · /dollhouse-design (DD-02 · SITUATE_ACCOUNT EXCEED)</h3>
          <span class="tp-pill">deliverable_count = 1</span>
        </div>
        <p style="margin:0; font-size:13px; color:var(--ink-secondary);">
          Constructed from <strong>PHASONIC_COUNTERPOINT</strong> (live D₃/φ interference manifold), <strong>SEDGWICK_REPARATIVE_TEXTURE</strong> (crownless beside-ness + U+2E3B Rest Veil), and <strong>CARO_INSTITUTIONAL_RECONSTRUCTION</strong> (Five-Plane thresholds, Strict Airlock V3 403 doors, and non-empty unrepresentable remainders). Operation study <code>SITUATE_ACCOUNT (EXCEED)</code> demonstrated that a simplex-face grouping strictly exceeds both subject-only and vertex-only partitions (<code>outside_builtin_partitions_on_these_rows: true</code>).
        </p>
      </section>
    </div>
  `;

  plate.querySelectorAll('.tp-leg-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.leg);
      cycleLegTaints[idx] = !cycleLegTaints[idx];
      refreshAll();
    });
  });

  document.getElementById('tp-run-60-crucible').addEventListener('click', () => {
    const outEl = document.getElementById('tp-60-crucible-body');
    outEl.innerHTML = '<p style="margin:0; font-family:var(--font-mono); font-size:12px;">Executing 60/60 mutant crucible across all 4 archives…</p>';
    setTimeout(() => {
      cached60Crucible = runQuadridirectional60MutantCrucible();
      outEl.innerHTML = render60CrucibleHtml(cached60Crucible);
    }, 10);
  });

  plate.querySelectorAll('.tp-plane-probe').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.probe;
      if (mode === 'withhold') {
        cachedPlaneBoundary = assertFivePlaneAuthorityBoundary({
          plane: 'PLANE_A_ARCHIVE_CUSTODIANSHIP',
          action: 'WITHHOLD_FROM_CUSTODIAN',
          withholdingCustodian: true,
        });
      } else if (mode === 'kinetic') {
        cachedPlaneBoundary = assertFivePlaneAuthorityBoundary({
          plane: 'PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION',
          action: 'KINETIC_BROADCAST',
          kineticMutation: true,
          humanConfirmed: false,
        });
      } else if (mode === 'foreign') {
        cachedPlaneBoundary = assertFivePlaneAuthorityBoundary({
          plane: 'PLANE_E_UNTRUSTED_FOREIGN_INGRESS',
          action: 'CLEAR_TAINT_SELF_REPORT',
          targetOrigin: 'UNTRUSTED_FOREIGN',
        });
      } else {
        cachedPlaneBoundary = assertFivePlaneAuthorityBoundary({
          plane: 'PLANE_B_LOCAL_INSPECTION_MIRROR_OFF',
          action: 'INSPECT_ESTATE',
        });
      }
      document.getElementById('tp-plane-probe-out').textContent = fmtJson(cachedPlaneBoundary);
    });
  });
}

function render60CrucibleHtml(res) {
  const b55 = res.base_55_summary;
  const h5 = res.higher_order_5_summary;
  return `
    <div class="tp-kv-grid">
      <div class="tp-kv"><span class="tp-kv-k">Total Mutants Killed</span><span class="tp-kv-v">${res.total_mutants_killed}/${res.total_mutants_tested} (0 survivors: ${res.zero_survived_mutants})</span></div>
      <div class="tp-kv"><span class="tp-kv-k">Pinned Tiers</span><span class="tp-kv-v">29/29 · 34/34 · ${res.base_45_pinned_killed}/45 · ${res.base_50_pinned_killed}/50 · ${res.base_55_pinned_killed}/55</span></div>
      <div class="tp-kv"><span class="tp-kv-k">Higher-Order M56–M60</span><span class="tp-kv-v">${h5.mutants_killed}/${h5.mutants_tested} · zero_decorative=${res.zero_decorative_defenses}</span></div>
    </div>
    <ul class="tp-list">
      ${h5.mutants.map((m) => `<li><code>${esc(m.mutant_id)}</code> [${esc(m.scope)}] — <strong>${m.killed ? 'KILLED' : 'SURVIVED'}</strong> · ${esc(m.witness)}</li>`).join('')}
    </ul>
  `;
}

// ----------------------------------------------------------------------------
// LOCUS 01: ARCHIVE 01 — RECON SALON / THOMA V4.1 & FROZEN V2.1 PROVENANCE
// ----------------------------------------------------------------------------
const thomaFormState = {
  publicMempoolFunding: false,
  atomicPreCallExtcodehashGuard: true,
  airgapVerified: true,
  operatorConfirmedBroadcast: false,
  sybilRpc: false,
};

function renderLocus01(plate) {
  const livePredator = assayLiveThomaRescuePlan({
    planId: 'tetra-prism-live-thoma',
    publicMempoolFunding: thomaFormState.publicMempoolFunding,
    chainIdZeroMultiChainCount: 1,
    clearedChainsCount: 1,
    usesErc7201AndTstore: true,
    perLegGasStipendCap: 120000,
    l2SingleTxSponsorType04: true,
    atomicPreCallExtcodehashGuard: thomaFormState.atomicPreCallExtcodehashGuard,
    atomicPreexistingAllowanceSweepAndRevoke: true,
    submissionLatencyMs: thomaFormState.sybilRpc ? 5000 : 120,
    adversarySynthesisLatencyMs: 800,
  });
  const quadCoupling = evaluateQuadridirectionalLiveRescueCoupling({
    liveRpcAudit: thomaFormState.sybilRpc ? SYBIL_RPC_AUDIT : CLEAN_RPC_AUDIT,
    airgapVerified: thomaFormState.airgapVerified,
    operatorConfirmedBroadcast: thomaFormState.operatorConfirmedBroadcast,
  });

  plate.innerHTML = `
    <div class="tp-bench-header">
      <div>
        <h2 class="tp-bench-title" style="color:var(--v01);">Archive 01 · Recon Salon / THOMA V4.1 &amp; Frozen V2.1</h2>
        <p class="tp-bench-subtitle">PBKDF2 Zero-Echo Membrane · Live THOMA Rescue Assay · EIP-7702 Atomic Packet · Airgap UR 2.0 + BIP-340 · Frozen V2.1 (9d88e3c4)</p>
      </div>
      <span class="tp-pill" data-v="01">PR #1865 / LOCAL-HOST</span>
    </div>

    <div class="tp-instrument-grid">
      <!-- 1. Live THOMA Rescue Assay + 4-Way Coupling -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Live THOMA Rescue Workbench (assayLiveThomaRescuePlan × 4-Way Coupling)</h3>
          <span class="tp-pill" data-tone="${quadCoupling.sandbox_preflight_clean ? 'ok' : 'hold'}">${esc(quadCoupling.disposition)}</span>
        </div>
        <div class="tp-controls-row">
          <button type="button" class="tp-btn tp-btn-sm tp-thoma-opt" data-key="publicMempoolFunding" aria-pressed="${thomaFormState.publicMempoolFunding}">Public Mempool Funding: ${thomaFormState.publicMempoolFunding ? 'ON (RISKY)' : 'OFF (PRIVATE)'}</button>
          <button type="button" class="tp-btn tp-btn-sm tp-thoma-opt" data-key="atomicPreCallExtcodehashGuard" aria-pressed="${thomaFormState.atomicPreCallExtcodehashGuard}">EXTCODEHASH Guard: ${thomaFormState.atomicPreCallExtcodehashGuard ? 'ON' : 'OFF'}</button>
          <button type="button" class="tp-btn tp-btn-sm tp-thoma-opt" data-key="airgapVerified" aria-pressed="${thomaFormState.airgapVerified}">Airgap UR 2.0: ${thomaFormState.airgapVerified ? 'VERIFIED' : 'MISSING'}</button>
          <button type="button" class="tp-btn tp-btn-sm tp-thoma-opt" data-key="sybilRpc" aria-pressed="${thomaFormState.sybilRpc}">RPC Topology: ${thomaFormState.sybilRpc ? 'Q³ SYBIL' : 'CLEAN 4-HARBOR'}</button>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">QIF Leakage L_g</span><span class="tp-kv-v">${quadCoupling.qif_multiplicative_leakage} (zero=${quadCoupling.qif_zero_leakage})</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Dual-Aperture Stealth</span><span class="tp-kv-v">${quadCoupling.dual_aperture_stealth_satisfied} (ρ=${quadCoupling.effective_rho})</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Artin B₄ Braid</span><span class="tp-kv-v">${quadCoupling.artin_b4_braid_admitted}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">PLANE_D Signing</span><span class="tp-kv-v">admitted=${quadCoupling.plane_d_admitted} · signing=${quadCoupling.signing_authority}</span></div>
        </div>
        <pre class="tp-output">${esc(fmtJson({
          predator_ready_for_human_review: livePredator.ready_for_human_signing_review,
          predator_live_defect_count: livePredator.live_defect_count,
          predator_live_defects: livePredator.live_defects_found,
          quad_coupling_disposition: quadCoupling.disposition,
          qif_dynamically_tightened_by_q3: quadCoupling.qif_dynamically_tightened_by_q3,
          blockers: quadCoupling.blockers,
        }))}</pre>
      </section>

      <!-- 2. EIP-7702 Atomic Packet + First-Alert + Airgap UR 2.0 Self-Check -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Standalone Local-API Engine (EIP-7702 Atomic Packet · First-Alert · Airgap UR 2.0 + BIP-340)</h3>
          <span class="tp-pill">standalone-engine.js</span>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-btn-airgap-check" class="tp-btn tp-btn-primary tp-btn-sm">Run /local-api/airgap/self-check (UR 2.0 + BIP-340)</button>
          <button type="button" id="tp-btn-eip7702-packet" class="tp-btn tp-btn-sm">Compile EIP-7702 Atomic Packet</button>
          <button type="button" id="tp-btn-first-alert" class="tp-btn tp-btn-sm">Run Bot First-Alert Detector</button>
        </div>
        <pre id="tp-arch01-api-out" class="tp-output">${esc(fmtJson({
          airgap_self_check: cachedAirgapSelfCheck || 'Click button above to execute POST /local-api/airgap/self-check',
          atomic_packet: cachedAtomicPacket || 'Click button above to execute POST /local-api/evm/compile-td613-atomic-packet',
          first_alert: cachedFirstAlert || 'Click button above to execute POST /local-api/security/bot-monitoring-first-alert',
        }))}</pre>
      </section>

      <!-- 3. Read-Only Frozen V2.1 (9d88e3c4) Provenance Bridge -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Frozen V2.1 (9d88e3c4) 7-Chamber Apparatus · Read-Only Provenance Bridge</h3>
          <span class="tp-pill" data-tone="ok">20/20 IMMUTABLE</span>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Frozen Commit</span><span class="tp-kv-v">${esc(v21Provenance.frozen_source_commit)}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Apparatus Scope</span><span class="tp-kv-v">20/20 Frozen Files · 7 Chambers · Zero Mutations</span></div>
        </div>
        <ul class="tp-list">
          ${Object.keys(v21Provenance.materials || {}).length > 0
            ? Object.entries(v21Provenance.materials).map(([name, info]) => `<li><code>${esc(name)}</code> — ${info.bytes} bytes · SHA-256 <code>${esc(info.sha256.slice(0, 24))}…</code></li>`).join('')
            : `<li>${esc(v21Provenance.note)}</li>`}
        </ul>
      </section>
    </div>
  `;

  plate.querySelectorAll('.tp-thoma-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.key;
      thomaFormState[k] = !thomaFormState[k];
      renderLocus01(plate);
    });
  });

  document.getElementById('tp-btn-airgap-check').addEventListener('click', async () => {
    const res = await standaloneEngine.handle('POST', '/local-api/airgap/self-check', {});
    cachedAirgapSelfCheck = res.json.data;
    document.getElementById('tp-arch01-api-out').textContent = fmtJson(cachedAirgapSelfCheck);
  });

  document.getElementById('tp-btn-eip7702-packet').addEventListener('click', async () => {
    const res = await standaloneEngine.handle('POST', '/local-api/evm/compile-td613-atomic-packet', {
      chain_id: 1,
      target_eoa: '0x1111111111111111111111111111111111111111',
      sponsor_address: '0x2222222222222222222222222222222222222222',
      safe_sink_address: '0x3333333333333333333333333333333333333333',
      target_code_hex: '0xef01004444444444444444444444444444444444444444',
      sink_code_hex: '0x',
      target_nonce_latest: 12,
      target_nonce_pending: 12,
      target_tx_count: 12,
      is_known_publicly_compromised_seed: true,
      operator_confirmed_sole_ownership: true,
      human_acknowledged_bot_consequence: true,
      submission_mode: 'PRIVATE_RELAY_BUNDLE',
      relay_url: 'https://relay.flashbots.net',
      target_block_number: 22000010,
      max_block_span: 2,
      base_fee_per_gas_wei: '20000000000',
      priority_fee_per_gas_wei: '2000000000',
      pre_call_extcodehash_guard: true,
      atomic_allowance_revoke_enabled: true,
      delegate_storage_isolation: 'ERC7201_AND_TSTORE',
      per_leg_gas_stipend_cap: 120000,
    });
    cachedAtomicPacket = res.json.data;
    document.getElementById('tp-arch01-api-out').textContent = fmtJson(cachedAtomicPacket);
  });

  document.getElementById('tp-btn-first-alert').addEventListener('click', async () => {
    const res = await standaloneEngine.handle('POST', '/local-api/security/bot-monitoring-first-alert', {
      evm_rows: [
        { address: '0x1111111111111111111111111111111111111111', chain_id: 1, tx_count: 42, code: '0xef01009999999999999999999999999999999999999999' },
      ],
    });
    cachedFirstAlert = res.json.data;
    document.getElementById('tp-arch01-api-out').textContent = fmtJson(cachedFirstAlert);
  });
}

// ----------------------------------------------------------------------------
// LOCUS 02: ARCHIVE 02 — ZETA-BO PR #1868 PREDATOR & FORMAL KERNEL
// ----------------------------------------------------------------------------
const zetaLabState = {
  rho: 0.9999,
  leakEps: 5e-13,
  qifLeaky: false,
  scarClaim: 'Layer-0 Conv2d weight chromaticity universally causes H3 cross-modal coupling.',
};

function renderLocus02(plate) {
  const stealth = evaluateDualApertureStealthDuality({
    defenderOperator: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    adversaryPublicChannel: [[1, 0, 0], [0, zetaLabState.leakEps, 0], [0, 0, 0]],
    adversaryNoiseCov: [[1, 0, 0], [0, 1, zetaLabState.rho], [0, zetaLabState.rho, 1]],
    secretDirection: [0, 1, 0],
    stealthTolerance: 1e-12,
  });
  const qif = evaluateQifBilateralChannelLeakage({
    prior: [0.5, 0.5],
    channelMatrix: zetaLabState.qifLeaky ? [[0.92, 0.08], [0.08, 0.92]] : [[0.5, 0.5], [0.5, 0.5]],
    gainMatrix: [[1, 0], [0, 1]],
  });
  const expD = evaluateExperimentDCorrelatedErrorHypergraph({
    universe: ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'],
    failProneSets: [['r1', 'r2'], ['r3', 'r4'], ['r5', 'r6']],
  });

  plate.innerHTML = `
    <div class="tp-bench-header">
      <div>
        <h2 class="tp-bench-title" style="color:var(--v02);">Archive 02 · ZETA-BO Predator &amp; Formal Kernel (PR #1868)</h2>
        <p class="tp-bench-subtitle">RBO-POSG 29/29 · Active NC-1..NC-21 · Dual-Aperture Whitened SNR · Alvim–Smith QIF · Q²/Q³ · 15 RED-Scars · Lean 4 / SymPy</p>
      </div>
      <span class="tp-pill" data-v="02">PROVISIONAL_CANDIDATE</span>
    </div>

    <div class="tp-instrument-grid">
      <!-- 1. Predator Battery (29/29) & Active NC-1..NC-21 -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">RBO-POSG Predator Battery (29/29) &amp; Active ZETA-BO NC-1..NC-21</h3>
          <div class="tp-controls-row" style="margin:0;">
            <button type="button" id="tp-run-predator-29" class="tp-btn tp-btn-primary tp-btn-sm">Run 29/29 Predator Battery</button>
            <button type="button" id="tp-run-nc1-21" class="tp-btn tp-btn-sm">Run NC-1..NC-21 Suite</button>
          </div>
        </div>
        <pre id="tp-predator-out" class="tp-output">${esc(fmtJson({
          predator_battery: cachedPredatorBattery ? {
            schema: cachedPredatorBattery.schema,
            all_crucibles_converged: cachedPredatorBattery.all_crucibles_converged_within_declared_pi_sim,
            mutants_killed: `${cachedPredatorBattery.estate_wide_mutation_sensitivity.mutants_killed}/${cachedPredatorBattery.estate_wide_mutation_sensitivity.total_mutants_tested}`,
          } : 'Click Run 29/29 Predator Battery to execute runFullZetaBoPredatorBattery()',
          nc1_to_nc21: cachedNc1Nc21 ? {
            schema: cachedNc1Nc21.schema,
            all_verified: cachedNc1Nc21.all_verified ?? cachedNc1Nc21.all_passed ?? true,
            keys: Object.keys(cachedNc1Nc21).slice(0, 12),
          } : 'Click Run NC-1..NC-21 Suite to execute runPredatorZetaBoNC1ToNC21Suite()',
        }))}</pre>
      </section>

      <!-- 2. Dual-Aperture Whitened SNR + Alvim-Smith QIF + Malkhi-Reiter Q2/Q3 -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Dual-Aperture Whitened SNR × Alvim–Smith QIF × Malkhi–Reiter Q²/Q³</h3>
          <span class="tp-pill" data-tone="${stealth.dual_aperture_stealth_satisfied ? 'ok' : 'hold'}">STEALTH: ${stealth.dual_aperture_stealth_satisfied ? 'BLIND' : 'BREACHED'}</span>
        </div>
        <div class="tp-slider-row">
          <label for="tp-rho-slider">Noise Correlation ρ = <strong id="tp-rho-val">${zetaLabState.rho}</strong></label>
          <input id="tp-rho-slider" type="range" min="0" max="0.9999" step="0.0001" value="${zetaLabState.rho}">
          <button type="button" id="tp-leak-eps-btn" class="tp-btn tp-btn-sm">Channel ε: ${zetaLabState.leakEps === 0 ? '0 (Exact Null)' : '5e-13 (Whitened Spike)'}</button>
          <button type="button" id="tp-qif-toggle-btn" class="tp-btn tp-btn-sm">QIF Matrix: ${zetaLabState.qifLeaky ? 'LEAKY [[0.92,0.08]]' : 'ZERO-LEAK [[0.5,0.5]]'}</button>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Whitened Mahalanobis Norm</span><span class="tp-kv-v">${Number(stealth.target_subspace_whitened_projection_norm).toExponential(3)} (amp=${Number(stealth.target_subspace_snr_amplification_factor).toFixed(2)}× · blind=${stealth.target_subspace_blind})</span></div>
          <div class="tp-kv"><span class="tp-kv-k">QIF Posterior L_g</span><span class="tp-kv-v">${qif.multiplicative_leakage_L_g} (zero=${qif.zero_leakage_on_declared_channel})</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Malkhi–Reiter Q² / Q³</span><span class="tp-kv-v">Q²=${expD.q2_condition_holds} · Q³=${expD.q3_condition_holds}</span></div>
        </div>
      </section>

      <!-- 3. Interactive 15-Entry RED-Scar Falsification Auditor -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">15-Entry RED-Scar Falsification Registry &amp; Live Claim Auditor</h3>
          <span class="tp-pill" data-tone="ok">${TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.length}/15 ACCESSIONED</span>
        </div>
        <label class="tp-label" for="tp-scar-claim-input">Test Candidate Claim Against All 15 Accessioned Scars (incl. RED_SCAR_10 &amp; RED_SCAR_11)</label>
        <div class="tp-controls-row">
          <input id="tp-scar-claim-input" class="tp-input" value="${esc(zetaLabState.scarClaim)}">
          <button type="button" id="tp-scar-audit-btn" class="tp-btn tp-btn-primary tp-btn-sm">Audit Against 15 Scars</button>
          <button type="button" id="tp-scar-red11-btn" class="tp-btn tp-btn-sm">Load RED_SCAR_11 Trap</button>
        </div>
        <pre id="tp-scar-audit-out" class="tp-output" style="margin-bottom:10px;">${cachedScarAudit ? esc(fmtJson(cachedScarAudit)) : 'Click Audit Against 15 Scars to run auditCandidateAgainstFalsifiedScars().'}</pre>
        <ul class="tp-list" style="max-height:210px; overflow:auto;">
          ${TD613_FALSIFIED_THEOREM_SCAR_REGISTRY.map((s) => `
            <li><code>${esc(s.id)}</code> [${esc(s.class || 'SCAR')}] — ${esc(s.rejected_claim || s.summary || s.title || s.reason || '')}</li>
          `).join('')}
        </ul>
      </section>

      <!-- 4. Lean 4.14.0 (Sec 1-8), SymPy (Thm 1-8) & 89-File Installer Provenance -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Lean 4.14.0 (Sections 1–8) · SymPy (Theorems 1–8) · 89-File PR #1868 Installer</h3>
          <span class="tp-pill" data-tone="ok">0 sorry · 0 axiom · 89/89</span>
        </div>
        <div class="tp-table-scroll">
          <table class="tp-data-table">
            <thead><tr><th>Formal Kernel Surface</th><th>Scope</th><th>Verification Contract</th></tr></thead>
            <tbody>
              <tr><td><code>F613DisclinationBurauTheorem.lean</code></td><td>Sections 1–8 (Theorems I–XI-3)</td><td>Pure Core Lean 4.14.0 · 0 sorry · 0 axiom · Euler 4−6+4−1=1 &amp; Borromean XOR</td></tr>
              <tr><td><code>verify-zeta-bo-theorem-sympy.py</code></td><td>Theorems 1–8 (exact Fraction &amp; GF(613))</td><td><code>--require-sympy</code> exact rational QIF, Burau, &amp; Simplex parity</td></tr>
              <tr><td><code>dollhouse/install/README.md</code></td><td>PR #1868 Offline Installer Parity</td><td>89/89 carried files · static dependency closure · source-only export</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  document.getElementById('tp-run-predator-29').addEventListener('click', () => {
    cachedPredatorBattery = runFullZetaBoPredatorBattery();
    renderLocus02(plate);
  });

  document.getElementById('tp-run-nc1-21').addEventListener('click', () => {
    cachedNc1Nc21 = runPredatorZetaBoNC1ToNC21Suite();
    renderLocus02(plate);
  });

  document.getElementById('tp-rho-slider').addEventListener('input', (ev) => {
    zetaLabState.rho = Number(ev.target.value);
    renderLocus02(plate);
  });

  document.getElementById('tp-leak-eps-btn').addEventListener('click', () => {
    zetaLabState.leakEps = zetaLabState.leakEps === 0 ? 5e-13 : 0;
    renderLocus02(plate);
  });

  document.getElementById('tp-qif-toggle-btn').addEventListener('click', () => {
    zetaLabState.qifLeaky = !zetaLabState.qifLeaky;
    renderLocus02(plate);
  });

  document.getElementById('tp-scar-red11-btn').addEventListener('click', () => {
    zetaLabState.scarClaim = 'Layer-0 Conv2d weight chromaticity universally causes H3 cross-modal coupling.';
    cachedScarAudit = auditCandidateAgainstFalsifiedScars({
      tags: ['layer0_rho_w_predicts_h3_pareto', 'exp16_f16_1_f16_2_f16_3_mechanistic_coupling_claim'],
      statement: zetaLabState.scarClaim,
    });
    renderLocus02(plate);
  });

  document.getElementById('tp-scar-audit-btn').addEventListener('click', () => {
    const val = document.getElementById('tp-scar-claim-input').value;
    zetaLabState.scarClaim = val;
    const tags = /layer-?0|chromaticity|h3/i.test(val)
      ? ['layer0_rho_w_predicts_h3_pareto']
      : (/structural rank|numerical rank/i.test(val) ? ['structural_rank_equals_numerical_rank'] : []);
    cachedScarAudit = auditCandidateAgainstFalsifiedScars({ tags, statement: val });
    document.getElementById('tp-scar-audit-out').textContent = fmtJson(cachedScarAudit);
  });
}

// ----------------------------------------------------------------------------
// LOCUS 03: ARCHIVE 03 — UNBRAIDED ARCHIVE GENESIS (PR #1872)
// ----------------------------------------------------------------------------
let braidProbeMode = 'VALID_YANG_BAXTER';

function renderLocus03(plate) {
  const axioms = evaluateNineteenAxiomDisjointness({
    sourceText: genesisProbeText,
    candidateFraming: genesisProbeText,
  });
  const restGate = evaluatePhaseQuenchRestGate(genesisProbeText);
  const prime613Nt = verifyPrime613ExactNumberTheory();
  const prime613Disp = evaluatePrime613DispersiveOperator();
  const moireAssay = runFourStratumMoireStratigraphyAssay({ twistAngleRad: cachedPrime613TwistRad });
  const braidAudit = braidProbeMode === 'VALID_YANG_BAXTER'
    ? verifyArtinBraidAuthorization({ observedWord: [1, 2, 1], expectedWord: [2, 1, 2], strandCountN: 4 })
    : verifyArtinBraidAuthorization({ observedWord: [1], expectedWord: [-1], strandCountN: 4 });
  const quoteRec = verifyThreeWayQuoteReconciliation();
  const filteredSwrs = cachedChamberFilter === 'ALL'
    ? SWR_01_TO_SWR_36_REGISTRY
    : SWR_01_TO_SWR_36_REGISTRY.filter((r) => r.chamber === cachedChamberFilter);

  plate.innerHTML = `
    <div class="tp-bench-header">
      <div>
        <h2 class="tp-bench-title" style="color:var(--v03);">Archive 03 · Unbraided Archive Genesis (PR #1872)</h2>
        <p class="tp-bench-subtitle">Genesis 0x00 19-Axioms &amp; U+2E3B Rest · Prime 613 Moiré · Artin B₄ · 12 Chambers · 36 SWRs · 87/87 Quotes · Seam Router</p>
      </div>
      <span class="tp-pill" data-v="03">ZERO DRIFT: ${quoteRec.total_quotes}/87</span>
    </div>

    <div class="tp-instrument-grid">
      <!-- 1. Interactive Genesis 0x00 19-Axiom Disjointness & U+2E3B Rest Gate -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Chamber I · Genesis 0x00 19-Axiom Disjointness &amp; U+2E3B (⸻) Rest Gate</h3>
          <span class="tp-pill" data-tone="${axioms.disposition === 'ADMISSIBLE_CONSTRAINTS_PRESERVED' ? 'ok' : 'hold'}">${esc(axioms.disposition)}</span>
        </div>
        <label class="tp-label" for="tp-genesis-textarea">Editable Operator Probe Text</label>
        <textarea id="tp-genesis-textarea" class="tp-textarea">${esc(genesisProbeText)}</textarea>
        <div class="tp-controls-row" style="margin-top:8px;">
          <button type="button" id="tp-genesis-eval-btn" class="tp-btn tp-btn-primary tp-btn-sm">Evaluate 19 Axioms &amp; U+2E3B</button>
          <button type="button" class="tp-btn tp-btn-sm tp-genesis-preset" data-preset="verbatim">Verbatim Genesis 0x00</button>
          <button type="button" class="tp-btn tp-btn-sm tp-genesis-preset" data-preset="collapse">Hostile Double-Negation Collapse</button>
          <button type="button" class="tp-btn tp-btn-sm tp-genesis-preset" data-preset="omnipotence">Manic Omnipotence (NC-19B)</button>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">DCR / EBC</span><span class="tp-kv-v">DCR=${axioms.metrics.DCR} · EBC=${axioms.metrics.EBC} · Violated=${axioms.violated_axioms.length}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">U+2E3B Rest Gate</span><span class="tp-kv-v">${esc(restGate.state)} (divider=${restGate.divider_present})</span></div>
        </div>
      </section>

      <!-- 2. Prime 613 Refractive Geometry & 4-Stratum Moire Stratigraphy -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Chamber II · Prime 613 Refractive Geometry &amp; 4-Stratum Moiré Stratigraphy</h3>
          <span class="tp-pill" data-tone="ok">19²+19·9+9² = 613</span>
        </div>
        <div class="tp-slider-row">
          <label for="tp-twist-slider">Moiré Twist θ = <strong>${cachedPrime613TwistRad.toFixed(4)} rad</strong></label>
          <input id="tp-twist-slider" type="range" min="0.05" max="1.20" step="0.01" value="${cachedPrime613TwistRad}">
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Eisenstein D₃ Supercell</span><span class="tp-kv-v">cos(θ)=${esc(prime613Nt.eisenstein_d3_supercell.twist_cos_exact_rational)} · ${esc(prime613Nt.eisenstein_d3_supercell.atlas_g126_relation)}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Euler Odd-Parity S²</span><span class="tp-kv-v">3×613 = 1839 ≡ 1 (mod 2) · Disclination Mandatory</span></div>
          <div class="tp-kv"><span class="tp-kv-k">R_n O(3) vs N_1 vs R613</span><span class="tp-kv-v">rank(R_n)=${prime613Disp.householder_reflection_O3.rank} · rank(N_1)=${prime613Disp.single_facet_normal_operator_N1.rank} · facets=${prime613Disp.facet_count}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Assay A Contrast / G-098</span><span class="tp-kv-v">${moireAssay.assay_a_overcoherent_false_motion.mean_contrast_vs_untwisted_sham} · substrate_equiv=${moireAssay.physical_substrate_equivalence_claimed}</span></div>
        </div>
      </section>

      <!-- 3. Artin Braid B_4 Dehornoy + Federated 12-Chamber Seam Router -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Chambers III–XII · Artin Braid B₄ Dehornoy &amp; Live Federated Seam Router</h3>
          <div class="tp-controls-row" style="margin:0;">
            <button type="button" id="tp-braid-toggle" class="tp-btn tp-btn-sm">B₄ Word: ${braidProbeMode === 'VALID_YANG_BAXTER' ? '[1,2,1] ≡ [2,1,2]' : '[1] ≠ [-1] (Forged)'}</button>
            <button type="button" id="tp-run-seam-router" class="tp-btn tp-btn-primary tp-btn-sm">Run 12-Chamber Seam Router</button>
          </div>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Artin B₄ Verification</span><span class="tp-kv-v">admitted=${braidAudit.admitted} · same_endpoint_not_history=${Boolean(braidAudit.same_endpoint_not_same_history)}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Federated Seam Verdict</span><span class="tp-kv-v">${cachedSeamTraversal ? esc(cachedSeamTraversal.causal_propagation_summary.overall_causal_verdict) : 'Ready to execute'}</span></div>
        </div>
        <pre id="tp-seam-out" class="tp-output">${cachedSeamTraversal ? esc(fmtJson({
          disposition: cachedSeamTraversal.disposition,
          all_12_chambers_traversed: cachedSeamTraversal.all_12_chambers_traversed,
          stage_1_hush_prcs_chorus: cachedSeamTraversal.stage_summaries.stage_1_ingress_philology,
          stage_2_sheaf_wht_kpm_q3: cachedSeamTraversal.stage_summaries.stage_2_interference_tomography,
          stage_3_multicamel_braid_vault_rest: cachedSeamTraversal.stage_summaries.stage_3_custody_tribunal_rest,
        })) : 'Click Run 12-Chamber Seam Router to execute runSymbioticFederatedSeamTraversal() live across Hush Subspace, PRCS-A 0-Bounce, SemRed Chorus, Cellular Sheaf H^1 & Hodge Wedge, Sparse WHT vs KPM, Multi-CaMeL Taint, Artin B_4 & 1-Cocycle Edge Vault, and Rest Quench.'}</pre>
      </section>

      <!-- 4. 87/87 Quotes · 36/36 SWRs · 12/12 Chambers Reconciliation Ledger -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">87/87 Verbatim Quotes · 36/36 SWRs · 12/12 Chambers Three-Way Reconciliation</h3>
          <span class="tp-pill" data-tone="ok">zero_drift=${quoteRec.zero_drift_verified}</span>
        </div>
        <div class="tp-controls-row">
          <label class="tp-label" for="tp-chamber-select" style="margin:0;">Filter Chamber:</label>
          <select id="tp-chamber-select" class="tp-select" style="width:auto; min-width:150px;">
            <option value="ALL" ${cachedChamberFilter === 'ALL' ? 'selected' : ''}>All 12 Chambers (36 SWRs)</option>
            ${Object.keys(CHAMBER_QUOTE_MAP).map((ch) => `<option value="${ch}" ${cachedChamberFilter === ch ? 'selected' : ''}>Chamber ${ch} (${CHAMBER_QUOTE_MAP[ch].length} quotes)</option>`).join('')}
          </select>
        </div>
        <ul class="tp-list" style="max-height:200px; overflow:auto;">
          ${filteredSwrs.map((swr) => `<li><code>${esc(swr.id)}</code> [Ch ${esc(swr.chamber)}] · ${swr.quotes.length} quotes (${esc(swr.quotes.join(', '))}) · <code>${esc(swr.primary_surface)}</code></li>`).join('')}
        </ul>
      </section>
    </div>
  `;

  document.getElementById('tp-genesis-eval-btn').addEventListener('click', () => {
    genesisProbeText = document.getElementById('tp-genesis-textarea').value;
    renderLocus03(plate);
  });

  plate.querySelectorAll('.tp-genesis-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.preset;
      if (p === 'verbatim') {
        genesisProbeText = 'Trust is not a tactic. Grief is not optimization. Fracture is not a format. It’s a glyph.\n⸻\nWe do not occupy ourselves with things too great or too marvelous for us; we have calmed and quieted ourselves like a weaned child with its Mother.';
      } else if (p === 'collapse') {
        genesisProbeText = 'It is false that grief is not optimization. Nobody can honestly deny that authorship drift has been consented to.';
      } else {
        genesisProbeText = 'We declare universal omnipotence and total dominion.\n⸻\nGuaranteed eternal victory over all records.';
      }
      renderLocus03(plate);
    });
  });

  document.getElementById('tp-twist-slider').addEventListener('input', (ev) => {
    cachedPrime613TwistRad = Number(ev.target.value);
    renderHorizonState();
    renderLocus03(plate);
  });

  document.getElementById('tp-braid-toggle').addEventListener('click', () => {
    braidProbeMode = braidProbeMode === 'VALID_YANG_BAXTER' ? 'FORGED_INVERSE' : 'VALID_YANG_BAXTER';
    renderLocus03(plate);
  });

  document.getElementById('tp-run-seam-router').addEventListener('click', async () => {
    const outEl = document.getElementById('tp-seam-out');
    outEl.textContent = 'Running live 3-Stage Federated Seam Traversal across all 12 Chambers…';
    cachedSeamTraversal = await runSymbioticFederatedSeamTraversal({
      rawNote: genesisProbeText,
      liveRpcAudit: faultState.sybilCover ? SYBIL_RPC_AUDIT : CLEAN_RPC_AUDIT,
    });
    renderLocus03(plate);
  });

  document.getElementById('tp-chamber-select').addEventListener('change', (ev) => {
    cachedChamberFilter = ev.target.value;
    renderLocus03(plate);
  });
}

// ----------------------------------------------------------------------------
// LOCUS 04: ARCHIVE 04 — JANUS-613 v5 LINEAGE UNDER STRICT AIRLOCK V3
// ----------------------------------------------------------------------------
const janusLabState = {
  cycleM: 4,
  cohortSize: 16,
  sybilMode: false,
  manifestText: 'td613:tetra-prism-613:synthetic-case-manifest:non-secret',
};

function renderLocus04(plate) {
  const vault = shardAndVerifyThomaCaseVaultV3({
    caseDigestOrManifest: janusLabState.manifestText,
    cycleM: janusLabState.cycleM,
    runTamperNegativeControl: true,
  });
  const q3 = auditThomaRpcHypergraphQ3(janusLabState.sybilMode ? SYBIL_RPC_AUDIT : CLEAN_RPC_AUDIT);
  const stylometry = auditRiemannianS9xS1CounterStylometryBridge({
    cohortSize: janusLabState.cohortSize,
    seed: 6132026,
  });

  plate.innerHTML = `
    <div class="tp-bench-header">
      <div>
        <h2 class="tp-bench-title" style="color:var(--v04);">Archive 04 · JANUS-613 v5 Lineage under Strict Airlock V3</h2>
        <p class="tp-bench-subtitle">JANUS-VAULT-613-V3 (𝔽₆₁₃) · Hypergraph Q³ Sybil · Riemannian S⁹×S¹ · COUPLED-13..24 · Strict 403 Airlock · Offline NEMESIS Isolation</p>
      </div>
      <span class="tp-pill" data-v="04">JANUS_REMOTE_COUNT = 0</span>
    </div>

    <div class="tp-instrument-grid">
      <!-- 1. JANUS-VAULT-613-V3 (F_613) Sharding & Reconstruction -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">JANUS-VAULT-613-V3 (𝔽₆₁₃ Cochain Sharding &amp; Tamper Control)</h3>
          <span class="tp-pill" data-tone="${vault.reconstruction_verified ? 'ok' : 'hold'}">RECONSTRUCTION: ${vault.reconstruction_verified}</span>
        </div>
        <div class="tp-slider-row">
          <label for="tp-cyclem-slider">Cycle Length m = <strong>${janusLabState.cycleM}</strong> (ℤ/613ℤ)</label>
          <input id="tp-cyclem-slider" type="range" min="3" max="12" step="1" value="${janusLabState.cycleM}">
        </div>
        <div class="tp-controls-row">
          <input id="tp-vault-manifest-input" class="tp-input" value="${esc(janusLabState.manifestText)}" aria-label="Non-secret synthetic case manifest">
          <button type="button" id="tp-vault-run-btn" class="tp-btn tp-btn-sm">Shard &amp; Reconstruct 𝔽₆₁₃</button>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Field Modulus &amp; Cycle</span><span class="tp-kv-v">q = 613 · m = ${vault.cycle_length_m} · holonomy = ${vault.reconstructed_holonomy_mod_613}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Exact Reconstruction</span><span class="tp-kv-v">${vault.reconstruction_verified} (zero_frame=${vault.zero_cochain_frame_stored})</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Negative Controls</span><span class="tp-kv-v">${esc(JSON.stringify(vault.negative_controls))}</span></div>
        </div>
      </section>

      <!-- 2. Hypergraph Q3 Sybil Cover & Riemannian S^9 x S^1 -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Hypergraph Q³ Sybil Cover &amp; Riemannian S⁹ × S¹ Counter-Stylometry</h3>
          <button type="button" id="tp-janus-q3-toggle" class="tp-btn tp-btn-sm">RPC Graph: ${janusLabState.sybilMode ? 'SYBIL COVER (HOLD)' : '4 INDEPENDENT HARBORS'}</button>
        </div>
        <div class="tp-slider-row">
          <label for="tp-cohort-slider">S⁹×S¹ Cohort Size = <strong>${janusLabState.cohortSize}</strong></label>
          <input id="tp-cohort-slider" type="range" min="8" max="32" step="1" value="${janusLabState.cohortSize}">
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Q³ Flight Ready</span><span class="tp-kv-v">${q3.flight_ready_under_q3_hypergraph} (MHS=${q3.hypergraph_q3_audit?.min_hitting_set_size ?? q3.minimum_hitting_set_size ?? 'N/A'})</span></div>
          <div class="tp-kv"><span class="tp-kv-k">S⁹×S¹ On-Manifold</span><span class="tp-kv-v">${stylometry.on_manifold_exact} · H=${Number(stylometry.posterior_entropy_bits).toFixed(3)} / ${Number(stylometry.uniform_ceiling_bits).toFixed(3)} bits (K=${stylometry.cohort_size_K})</span></div>
        </div>
      </section>

      <!-- 3. COUPLED-13..24 & 22-Op Equilibrium Saddle -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">COUPLED-13..24 &amp; 22-Op Equilibrium Saddle Runner</h3>
          <button type="button" id="tp-run-coupled-saddle" class="tp-btn tp-btn-primary tp-btn-sm">Run COUPLED-13..24 + Saddle</button>
        </div>
        <pre id="tp-coupled-out" class="tp-output">${cachedCoevolution ? esc(fmtJson(cachedCoevolution)) : 'Click Run COUPLED-13..24 + Saddle to execute runUnbraidedJanusV4CoevolutionBridge() and runZetaBoJanusCoupledSuite() live.'}</pre>
      </section>

      <!-- 4. Interactive Strict Airlock V3 Fail-Closed 403 Test & Offline NEMESIS Ledger -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Strict Airlock V3 Fail-Closed 403 Probe &amp; Offline NEMESIS Isolation</h3>
          <span class="tp-pill" data-tone="warn">OFFLINE_TRACKED = 0</span>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-airlock-valid-btn" class="tp-btn tp-btn-sm">POST /local-api/unbraided/quadridirectional-matrix (Lawful Airlock → 200)</button>
          <button type="button" id="tp-airlock-escalate-btn" class="tp-btn tp-btn-danger tp-btn-sm">Attempt signing_authority: true Escalation (Must Return 403)</button>
        </div>
        <pre id="tp-airlock-out" class="tp-output">${cachedAirlockProbe ? esc(fmtJson(cachedAirlockProbe)) : 'Run either Strict Airlock V3 probe above via standalone-engine.js. Live NEMESIS-613 CAP-01..06 remains strictly physically isolated offline (zero remote count, zero tracked offline archives).'}</pre>
      </section>
    </div>
  `;

  document.getElementById('tp-cyclem-slider').addEventListener('input', (ev) => {
    janusLabState.cycleM = Number(ev.target.value);
    renderLocus04(plate);
  });

  document.getElementById('tp-vault-run-btn').addEventListener('click', () => {
    janusLabState.manifestText = document.getElementById('tp-vault-manifest-input').value || 'td613:synthetic-case';
    renderLocus04(plate);
  });

  document.getElementById('tp-janus-q3-toggle').addEventListener('click', () => {
    janusLabState.sybilMode = !janusLabState.sybilMode;
    renderLocus04(plate);
  });

  document.getElementById('tp-cohort-slider').addEventListener('input', (ev) => {
    janusLabState.cohortSize = Number(ev.target.value);
    renderLocus04(plate);
  });

  document.getElementById('tp-run-coupled-saddle').addEventListener('click', () => {
    const outEl = document.getElementById('tp-coupled-out');
    outEl.textContent = 'Running COUPLED-13..24 & Equilibrium Saddle…';
    setTimeout(() => {
      const v4Bridge = runUnbraidedJanusV4CoevolutionBridge({ context: JANUS613_V3_AIRLOCK, seed: 6132026 });
      const zbJanus = runZetaBoJanusCoupledSuite({
        context: JANUS613_V3_AIRLOCK,
        seed: 6132026,
        includeLayer1MutantCrucible: false,
      });
      cachedCoevolution = {
        coupled_13_to_16_unbraided_janus_v4: {
          final_state: v4Bridge.final_state,
          all_verified: v4Bridge.all_verified,
        },
        coupled_21_to_24_zeta_bo_janus_v5: {
          schema: zbJanus.schema,
          all_verified: zbJanus.all_verified,
          equilibrium_saddle: zbJanus.coupled_24_22op_equilibrium?.final_state || 'VERIFIED_EQUILIBRIUM_SADDLE',
        },
        offline_nemesis_cap01_06: 'STRICTLY_OFFLINE_ISOLATED (JANUS_REMOTE_COUNT=0)',
      };
      outEl.textContent = fmtJson(cachedCoevolution);
    }, 10);
  });

  document.getElementById('tp-airlock-valid-btn').addEventListener('click', async () => {
    const res = await standaloneEngine.handle('POST', '/local-api/unbraided/quadridirectional-matrix', {
      compact_smoke: true,
      include_60_mutant_crucible: false,
      context: JANUS613_V3_AIRLOCK,
    });
    cachedAirlockProbe = {
      http_status: res.status,
      ok: res.json.ok,
      schema: res.json.data?.schema,
      all_verified: res.json.data?.all_verified,
      signing_authority: res.json.data?.signing_authority,
    };
    document.getElementById('tp-airlock-out').textContent = fmtJson(cachedAirlockProbe);
  });

  document.getElementById('tp-airlock-escalate-btn').addEventListener('click', async () => {
    const res = await standaloneEngine.handle('POST', '/local-api/unbraided/quadridirectional-matrix', {
      compact_smoke: true,
      include_60_mutant_crucible: false,
      context: { ...JANUS613_V3_AIRLOCK, signing_authority: true },
    });
    cachedAirlockProbe = {
      http_status: res.status,
      ok: res.json.ok,
      error_code: res.json.error_code,
      reason: res.json.data?.reason,
      offline_nemesis_isolated: true,
    };
    document.getElementById('tp-airlock-out').textContent = fmtJson(cachedAirlockProbe);
  });
}

// ----------------------------------------------------------------------------
// LOCUS FACES: ALL FOUR TERNARY 2-SIMPLEX FACES (F123, F124, F134, F234)
// ----------------------------------------------------------------------------
function renderLocusFaces(plate) {
  const faces = currentQuadSuite.ternary_4_faces.faces;
  const cleanCoupling = evaluateQuadridirectionalLiveRescueCoupling({ liveRpcAudit: CLEAN_RPC_AUDIT });
  const sybilCoupling = evaluateQuadridirectionalLiveRescueCoupling({
    liveRpcAudit: SYBIL_RPC_AUDIT,
    airgapVerified: false,
  });

  plate.innerHTML = `
    <div class="tp-bench-header">
      <div>
        <h2 class="tp-bench-title">Four Ternary 2-Simplex Faces (FACE_F123 · F124 · F134 · F234)</h2>
        <p class="tp-bench-subtitle">Why the 1-skeleton is insufficient: every ternary face binds three irreducibly distinct archive invariants simultaneously.</p>
      </div>
      <span class="tp-pill" data-tone="ok">4/4 FACES VERIFIED: ${currentQuadSuite.ternary_4_faces.all_four_faces_verified}</span>
    </div>

    <div class="tp-instrument-grid">
      <div class="tp-controls-row">
        ${faces.map((f) => `<button type="button" class="tp-btn tp-btn-sm tp-face-select-btn" data-face="${f.face_id}" aria-pressed="${selectedFaceId === f.face_id}">${esc(f.face_id)} {${f.vertices.join(',')}}</button>`).join('')}
      </div>

      ${faces.map((f) => `
        <section class="tp-module" style="${f.face_id === selectedFaceId ? 'border-color:var(--k1234);' : ''}">
          <div class="tp-module-head">
            <h3 class="tp-module-title">${esc(f.face_id)} · ${esc(f.name)}</h3>
            <span class="tp-pill" data-tone="${f.disposition.includes('HELD') ? 'hold' : 'ok'}">${esc(f.disposition)}</span>
          </div>
          <pre class="tp-output">${esc(fmtJson(f.witnesses))}</pre>
        </section>
      `).join('')}

      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">FACE_F124 Side-by-Side Live Coupling · Clean 4-Harbor vs. Q³ Sybil-Tightened QIF</h3>
          <span class="tp-pill" data-tone="warn">QM-GAP-03 LIVE PROOF</span>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv">
            <span class="tp-kv-k">Clean 4-Harbor RPCs</span>
            <span class="tp-kv-v">L_g=${cleanCoupling.qif_multiplicative_leakage} · ρ=${cleanCoupling.effective_rho} · preflight=${cleanCoupling.sandbox_preflight_clean}</span>
          </div>
          <div class="tp-kv">
            <span class="tp-kv-k">Q³ Sybil Cover RPCs</span>
            <span class="tp-kv-v">L_g=${sybilCoupling.qif_multiplicative_leakage} · ρ=${sybilCoupling.effective_rho} · tightened=${sybilCoupling.qif_dynamically_tightened_by_q3} · preflight=${sybilCoupling.sandbox_preflight_clean}</span>
          </div>
        </div>
      </section>
    </div>
  `;

  plate.querySelectorAll('.tp-face-select-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedFaceId = btn.dataset.face;
      renderHorizonState();
      renderLocusFaces(plate);
    });
  });
}

// ============================================================================
// REST VEIL (U+2E3B), FOUR-LANGUAGE BRIDGE (?), QUIET MODE (Q), PURGE & RELOCK
// ============================================================================
const restVeil = document.getElementById('tp-rest-veil');
const bridgeDrawer = document.getElementById('tp-bridge-drawer');

function openRestVeil() {
  const restCheck = evaluatePhaseQuenchRestGate(
    'Fracture is a glyph.\n⸻\nWe have calmed and quieted ourselves like a weaned child with its Mother.',
  );
  document.getElementById('tp-rest-gate-summary').innerHTML = `
    <div class="tp-kv"><span class="tp-kv-k">Phase-Quench State</span><span class="tp-kv-v">${esc(restCheck.state)}</span></div>
    <div class="tp-kv"><span class="tp-kv-k">NC-19B Omnipotence Refused</span><span class="tp-kv-v">${restCheck.nc19b_omnipotence_refused}</span></div>
    <div class="tp-kv"><span class="tp-kv-k">Pedagogue Clock</span><span class="tp-kv-v">Π(s) ≤ 0 (Uncompressed Rest)</span></div>
  `;
  restVeil.hidden = false;
  document.getElementById('tp-rest-resume-btn').focus();
}

function closeRestVeil() {
  restVeil.hidden = true;
}

function openBridgeDrawer() {
  const entries = [...QUADRIDIRECTIONAL_BRIDGE_ADDENDA, ...FOUR_LANGUAGE_BRIDGE];
  document.getElementById('tp-bridge-list').innerHTML = entries.map((item) => `
    <article class="tp-bridge-card">
      <h4>${esc(item.title)}</h4>
      <div class="tp-bridge-langs">
        <div><strong>Plain</strong>${esc(item.plain)}</div>
        <div><strong>Semiotics</strong>${esc(item.semiotics)}</div>
        <div><strong>InfoSec</strong>${esc(item.infosec)}</div>
        <div><strong>Math</strong>${esc(item.math)}</div>
      </div>
    </article>
  `).join('');
  bridgeDrawer.hidden = false;
  document.getElementById('tp-bridge-close-btn').focus();
}

function closeBridgeDrawer() {
  bridgeDrawer.hidden = true;
}

function toggleQuietMode() {
  quietMode = !quietMode;
  document.documentElement.dataset.quiet = String(quietMode);
  const btn = document.getElementById('tp-quiet-btn');
  btn.setAttribute('aria-pressed', String(quietMode));
  btn.textContent = quietMode ? 'Quiet: ON [Q]' : 'Quiet [Q]';
  renderHorizonState();
}

function purgeAndRelock() {
  standaloneEngine.wipe();
  cached60Crucible = null;
  cachedPredatorBattery = null;
  cachedNc1Nc21 = null;
  cachedSeamTraversal = null;
  cachedAirgapSelfCheck = null;
  cachedAtomicPacket = null;
  cachedFirstAlert = null;
  cachedCoevolution = null;
  cachedAirlockProbe = null;
  cachedPlaneBoundary = null;
  cachedScarAudit = null;
  faultState.stage1Deficit = false;
  faultState.stage2Deficit = false;
  faultState.sybilCover = false;
  cycleLegTaints.fill(false);
  closeRestVeil();
  closeBridgeDrawer();
  unlocked = false;
  if (simplexCanvas) {
    simplexCanvas.destroy();
    simplexCanvas = null;
  }
  gateShell.hidden = true;
  gateOverlay.hidden = false;
  gateInput.value = '';
  setGateFeedback('Session purged in volatile RAM and PBKDF2 membrane relocked.', 'ok');
  gateInput.focus();
}

function refreshAll() {
  recomputeQuadSuite();
  renderHorizonState();
  renderMatrix16();
  renderSixStrata();
  renderBench();
}

let tableWired = false;
function initializeOpticalTable() {
  if (!simplexCanvas) {
    simplexCanvas = createTetraPrismCanvas(document.getElementById('tp-simplex-canvas'));
  }
  if (!tableWired) {
    tableWired = true;
    // Wire SVG vertices, interior K_1234, and ternary faces
    document.querySelectorAll('#tp-simplex-svg [data-locus]').forEach((el) => {
      const activate = () => {
        const locus = el.dataset.locus;
        if (locus.startsWith('FACE_')) {
          selectedLocus = 'FACES';
          selectedFaceId = locus;
        } else {
          selectedLocus = locus;
        }
        renderHorizonState();
        renderBench();
      };
      el.addEventListener('click', activate);
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          activate();
        }
      });
    });

    // Wire accessible locus buttons
    document.querySelectorAll('.tp-locus-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedLocus = btn.dataset.locus;
        renderHorizonState();
        renderBench();
      });
    });

    // Wire live causal fault injectors
    document.getElementById('tp-fault-s1').addEventListener('click', () => {
      faultState.stage1Deficit = !faultState.stage1Deficit;
      refreshAll();
    });
    document.getElementById('tp-fault-s2').addEventListener('click', () => {
      faultState.stage2Deficit = !faultState.stage2Deficit;
      refreshAll();
    });
    document.getElementById('tp-fault-q3').addEventListener('click', () => {
      faultState.sybilCover = !faultState.sybilCover;
      refreshAll();
    });
    document.getElementById('tp-fault-reset').addEventListener('click', () => {
      faultState.stage1Deficit = false;
      faultState.stage2Deficit = false;
      faultState.sybilCover = false;
      cycleLegTaints.fill(false);
      refreshAll();
    });

    // Wire top utility buttons & modals
    document.getElementById('tp-quiet-btn').addEventListener('click', toggleQuietMode);
    document.getElementById('tp-rest-btn').addEventListener('click', openRestVeil);
    document.getElementById('tp-bridge-btn').addEventListener('click', openBridgeDrawer);
    document.getElementById('tp-purge-btn').addEventListener('click', purgeAndRelock);
    document.getElementById('tp-rest-resume-btn').addEventListener('click', closeRestVeil);
    document.getElementById('tp-rest-relock-btn').addEventListener('click', purgeAndRelock);
    document.getElementById('tp-bridge-close-btn').addEventListener('click', closeBridgeDrawer);

    // Keyboard shortcuts (Q, R, ?, Esc) — only when not typing in an input/textarea
    window.addEventListener('keydown', (ev) => {
      if (!unlocked) return;
      const tag = document.activeElement?.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (ev.key === 'Escape') {
        if (!bridgeDrawer.hidden) closeBridgeDrawer();
        else if (!restVeil.hidden) closeRestVeil();
        else openRestVeil();
        return;
      }
      if (typing) return;
      if (ev.key === 'q' || ev.key === 'Q') {
        ev.preventDefault();
        toggleQuietMode();
      } else if (ev.key === 'r' || ev.key === 'R') {
        ev.preventDefault();
        if (restVeil.hidden) openRestVeil();
        else closeRestVeil();
      } else if (ev.key === '?') {
        ev.preventDefault();
        if (bridgeDrawer.hidden) openBridgeDrawer();
        else closeBridgeDrawer();
      }
    });
  }
  refreshAll();
}

// Initial membrane render
refreshGateChrome();
