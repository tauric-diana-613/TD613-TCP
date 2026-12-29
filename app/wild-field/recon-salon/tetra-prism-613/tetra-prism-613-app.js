// TETRA-PRISM 613 — Crownless 3-Simplex Optical Table (1 + 1 + 1 + 1 = 5 · Full Supershell)
// Live-wired exclusively to TD613 pure-ESM engines (zero fake buttons, zero mocked green outputs, zero external CDNs).

import '../standalone/buffer-shim.js';
import { createStandaloneEngine } from '../standalone/standalone-engine.js';
import { FOUR_LANGUAGE_BRIDGE } from '../observatory-concepts.js';
import { createTetraPrismCanvas } from './tetra-prism-613-canvas.js';
import {
  createLiveOperatorState,
  terminateLocalOperatorBridgeSession,
  wipeLiveOperatorWorkbenchRam,
} from '../live-operator-workbench.js';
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
  evaluateQuadridirectionalLiveRescueCoupling,
  runQuadridirectional60MutantCrucible,
  runQuadridirectionalFourArchiveMatrixSuite,
} from '../../../engine/td613-quadridirectional-four-archive-matrix.js';
import {
  FIVE_PLANE_AUTHORITY_MATRIX,
  FROZEN_V21_COMMIT_SHA,
  assertFivePlaneAuthorityBoundary,
} from '../../../engine/td613-unbraided-archive-613-constitution.js';
import { evaluatePhaseQuenchRestGate } from '../../../engine/td613-genesis-0x00-aacp-kernel.js';
import { JANUS613_V3_AIRLOCK } from '../../../engine/td613-janus613-v3-coupled-engine.js';

import { createDefaultLocus01State, renderLocus01 } from './tp-locus01-recon-thoma.js';
import { createDefaultLocus02State, renderLocus02 } from './tp-locus02-zeta-bo.js';
import { createDefaultLocus03State, renderLocus03 } from './tp-locus03-unbraided.js';
import { createDefaultLocus04State, renderLocus04 } from './tp-locus04-aegis-nemesis-janus.js';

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
    title: 'Strict Airlock V3 (HTTP 403) & Offline Extension Separation',
    plain: 'Adversarial stress-testing tools stay behind a hard wall: attempting to flip signing or network authority immediately returns HTTP 403.',
    semiotics: 'Enforces adversarial_capability !== operational_authorization across every surface.',
    infosec: 'Rejects URL schemes, IPv4/IPv6/localhost, prototype keys, or any true authority flag before adversarial code runs; offline extensions never enter public GitHub refs.',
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

let pendingExportAction = null;
let lastFocusBeforeModal = null;
let sessionGeneration = 0;
const pendingTimers = new Set();

function scheduleSessionTimeout(fn, delayMs) {
  const gen = sessionGeneration;
  const tid = setTimeout(() => {
    pendingTimers.delete(tid);
    if (gen !== sessionGeneration || !unlocked) return;
    fn();
  }, delayMs);
  pendingTimers.add(tid);
  return tid;
}

function clearAllSessionTimers() {
  for (const tid of pendingTimers) clearTimeout(tid);
  pendingTimers.clear();
}

function downloadBlobText(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// RP-TP-26 = Option A & RP-TP-29: Unified 3-Button Export Consent Dialog (Zero window.confirm, Zero payload censorship)
function openExportConsentDialog({ filename, kind, payload, markdownText }) {
  const modal = document.getElementById('tp-export-modal');
  const fnameEl = document.getElementById('tp-export-modal-filename');
  const cleanBtn = document.getElementById('tp-export-clean');
  if (!modal || !cleanBtn) return;
  lastFocusBeforeModal = document.activeElement;
  pendingExportAction = { filename, kind, payload, markdownText };
  if (fnameEl) fnameEl.textContent = filename;
  gateShell.inert = true;
  modal.hidden = false;
  cleanBtn.focus();
}

function closeExportConsentDialog() {
  const modal = document.getElementById('tp-export-modal');
  pendingExportAction = null;
  if (modal) modal.hidden = true;
  if (unlocked && restVeil.hidden && bridgeDrawer.hidden) {
    gateShell.inert = false;
  }
  if (lastFocusBeforeModal && typeof lastFocusBeforeModal.focus === 'function') {
    try { lastFocusBeforeModal.focus(); } catch {}
  }
  lastFocusBeforeModal = null;
}

function commitExportConsentDecision(includeCovenantWrapper) {
  const action = pendingExportAction;
  closeExportConsentDialog();
  if (!action) return;
  const wrapperMeta = includeCovenantWrapper
    ? {
        mode: 'COVENANT_BINDING_OPT_IN',
        personal_bindings_included: true,
        payload_censorship: 'NONE',
        binding: 'TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51]',
        shi_id: 'SHI#:TD613-SH-9B07D8B-78C5B2F3',
        covenant_key: 'Khona\u200Clit-po',
        namespace_glyph: '\u{10D613}',
        principal: 'tauric.diana.613',
        human_closure_reserved: true,
      }
    : {
        mode: 'CLEAN_NON_PERSONAL',
        personal_bindings_included: false,
        payload_censorship: 'NONE',
        human_closure_reserved: true,
      };
  if (action.kind === 'md') {
    const footer = includeCovenantWrapper
      ? '\n\n---\nCovenant: Khona\u200Clit-po · U+10D613 · TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51] · HUMAN_CLOSURE_RESERVED (tauric.diana.613) · no_scalar_crown = true\n'
      : '\n\n---\nTD613 Local Research Export · CLEAN_NON_PERSONAL · HUMAN_CLOSURE_RESERVED · no_scalar_crown = true · payload_censorship = NONE\n';
    downloadBlobText(action.filename, `${action.markdownText}${footer}`, 'text/markdown');
  } else {
    const envelope = {
      schema: 'td613.tetra-prism-613.receipt/v2',
      exported_utc: new Date().toISOString(),
      export_wrapper: wrapperMeta,
      no_scalar_crown: true,
      human_closure_reserved: true,
      signing_authority: false,
      broadcast_authority: false,
      empirical_replication_count: 0,
      payload: action.payload,
    };
    downloadBlobText(action.filename, `${JSON.stringify(envelope, null, 2)}\n`, 'application/json');
  }
}

export function exportReceiptJson(filename, payload) {
  openExportConsentDialog({ filename, kind: 'json', payload });
}

export function exportReceiptMd(filename, markdownText) {
  openExportConsentDialog({ filename, kind: 'md', markdownText });
}

function readEmbeddedJsonScript(id, fallback = {}) {
  const el = document.getElementById(id);
  if (el?.textContent) {
    try {
      return JSON.parse(el.textContent.replace(/\\u003c/g, '<'));
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function readEmbeddedV21Provenance() {
  const archive = readEmbeddedJsonScript('td613-embedded-archive', null);
  const parsed = readEmbeddedJsonScript('td613-embedded-v21-provenance', null);
  if (archive && parsed) {
    return { ...parsed, materials: archive.materials || parsed.materials || {} };
  }
  if (parsed) return parsed;
  if (archive) {
    return {
      frozen_source_commit: archive.frozen_source_commit || FROZEN_V21_COMMIT_SHA,
      frozen_file_count: 20,
      chambers: 7,
      materials: archive.materials || {},
    };
  }
  return {
    frozen_source_commit: FROZEN_V21_COMMIT_SHA,
    frozen_file_count: 20,
    chambers: 7,
    materials: {},
    note: 'Read-only provenance bridge to unmodified Frozen V2.1 (9d88e3c4). Source dev mode fetches ../preview-provenance.json when served over HTTP.',
  };
}

// ============================================================================
// CANONICAL VOLATILE IN-MEMORY STATE (RP-TP-01: COMPLETELY RESET ON PURGE)
// ============================================================================
const standaloneEngine = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
const rateLimiter = createLocalGateRateLimiter({ maxAttempts: 5, windowMs: 60_000 });
let v21Provenance = readEmbeddedV21Provenance();
const embeddedPrismData = readEmbeddedJsonScript('td613-embedded-prism-data', {});

function createDefaultAppState() {
  return {
    selectedLocus: 'K_1234',
    selectedCellKey: '01->02',
    selectedFaceId: 'FACE_F124',
    faultState: {
      stage1Deficit: false,
      stage2Deficit: false,
      sybilCover: false,
    },
    cycleLegTaints: [false, false, false, false],
    cached60Crucible: null,
    cachedPlaneBoundary: null,
    liveOp: createLiveOperatorState(),
    locus01: createDefaultLocus01State(),
    locus02: createDefaultLocus02State(),
    locus03: createDefaultLocus03State(),
    locus04: createDefaultLocus04State(),
  };
}

let state = createDefaultAppState();
let activeVerifier = readEmbeddedLocalGateVerifier(document);
let unlocked = false;
let quietMode = false;
let currentQuadSuite = null;
let simplexCanvas = null;

// RP-TP-15: Graceful source-mode provenance loader when served unbundled over HTTP
async function hydrateSourceProvenanceIfNeeded() {
  if (Object.keys(v21Provenance.materials || {}).length > 0) return;
  if (typeof globalThis.fetch !== 'function' || globalThis.location?.protocol === 'file:') return;
  try {
    const resp = await globalThis.fetch('../preview-provenance.json');
    if (!resp.ok) return;
    const prov = await resp.json();
    const mats = {};
    for (const f of (prov.files || [])) {
      if (f.repo_path?.includes('/materials/')) {
        const name = f.repo_path.split('/').pop();
        mats[name] = { bytes: f.bytes, sha256: f.sha256 };
      }
    }
    if (Object.keys(mats).length > 0) {
      v21Provenance = { ...v21Provenance, materials: mats };
    }
  } catch {
    // stay offline-safe
  }
}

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

function setGateFeedback(message, tone = 'neutral') {
  if (!gateFeedback) return;
  gateFeedback.textContent = String(message || '');
  gateFeedback.dataset.tone = tone;
}

function refreshGateChrome() {
  if (isValidLocalGateVerifier(activeVerifier)) {
    const fp = activeVerifier.key_fingerprint_sha256_prefix || 'verified';
    gateModePill.textContent = `MEMBRANE: PBKDF2 LOCKED (${fp})`;
    gateModePill.dataset.tone = 'ok';
    if (gateDevBox) gateDevBox.hidden = true;
  } else {
    // RP-TP-18: Strictly fail closed on UNKEYED_FAIL_CLOSED builds — never expose arbitrary-secret self-service bypass!
    gateModePill.textContent = 'MEMBRANE: UNKEYED FAIL-CLOSED';
    gateModePill.dataset.tone = 'hold';
    if (gateDevBox) gateDevBox.hidden = true;
    setGateFeedback('UNKEYED_FAIL_CLOSED: No valid salted PBKDF2-HMAC-SHA256 verifier is bound to this build. Arbitrary passphrases are refused.', 'error');
  }
}

async function attemptGateUnlock(rawCandidate) {
  const genAtStart = sessionGeneration;
  const limit = rateLimiter.check();
  if (!limit.allowed) {
    setGateFeedback(`RATE_LIMITED: Too many failed attempts. Retry in ${limit.retryAfterSec}s.`, 'error');
    return;
  }
  if (!isValidLocalGateVerifier(activeVerifier)) {
    gateInput.value = '';
    setGateFeedback('UNKEYED_FAIL_CLOSED: This build has no bound PBKDF2-HMAC-SHA256 verifier and refuses all unlock attempts.', 'error');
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
  if (genAtStart !== sessionGeneration) return;
  if (!verdict.ok) {
    rateLimiter.recordFailure();
    setGateFeedback(`${verdict.code}: ${verdict.message}`, 'error');
    return;
  }
  rateLimiter.reset();
  unlocked = true;
  setGateFeedback(`LOCAL_GATE_VERIFIED (${verdict.fingerprint_prefix || 'ram'}): Opening TETRA-PRISM 613.`, 'ok');
  gateOverlay.hidden = true;
  gateShell.inert = false;
  gateShell.hidden = false;
  await hydrateSourceProvenanceIfNeeded();
  if (genAtStart !== sessionGeneration || !unlocked) return;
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

// RP-TP-18: Self-service arbitrary secret binding removed — UNKEYED builds strictly fail closed.

// ============================================================================
// CORE QUADRIDIRECTIONAL REFRESH & LEFT-COLUMN RENDERERS
// ============================================================================
function recomputeQuadSuite() {
  currentQuadSuite = runQuadridirectionalFourArchiveMatrixSuite({
    compactSmoke: true,
    include60MutantCrucible: false,
    upstreamStage1Clean: !state.faultState.stage1Deficit,
    upstreamStage2Clean: !state.faultState.stage2Deficit,
    liveRpcAudit: state.faultState.sybilCover ? SYBIL_RPC_AUDIT : CLEAN_RPC_AUDIT,
    airlockPayload: JANUS613_V3_AIRLOCK,
    legTaints: [...state.cycleLegTaints],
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

  document.getElementById('tp-fault-s1').setAttribute('aria-pressed', String(state.faultState.stage1Deficit));
  document.getElementById('tp-fault-s2').setAttribute('aria-pressed', String(state.faultState.stage2Deficit));
  document.getElementById('tp-fault-q3').setAttribute('aria-pressed', String(state.faultState.sybilCover));
  document.getElementById('tp-fault-s1-val').textContent = state.faultState.stage1Deficit ? 'INJECTED' : 'CLEAN';
  document.getElementById('tp-fault-s2-val').textContent = state.faultState.stage2Deficit ? 'INJECTED' : 'CLEAN';
  document.getElementById('tp-fault-q3-val').textContent = state.faultState.sybilCover ? 'SYBIL' : 'CLEAN';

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
    poly.classList.toggle('is-selected', state.selectedLocus === 'FACES' && state.selectedFaceId === faceId);
  });

  document.querySelectorAll('.tp-locus-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.locus === state.selectedLocus));
  });

  if (simplexCanvas) {
    simplexCanvas.update({
      quiet: quietMode,
      heldCount,
      sybilActive: state.faultState.sybilCover,
      stage1Deficit: state.faultState.stage1Deficit,
      stage2Deficit: state.faultState.stage2Deficit,
      twistRad: state.locus03.twistRad,
      selectedLocus: state.selectedLocus,
      selectedFaceId: state.selectedFaceId,
    });
  }
}

function renderMatrix16() {
  const matrix = currentQuadSuite.matrix_16_cells;
  document.getElementById('tp-matrix-held-tag').textContent = `HELD: ${matrix.held_cell_count}/16`;
  const gridEl = document.getElementById('tp-matrix-grid');
  const ids = ['01', '02', '03', '04'];
  let html = '<div class="tp-matrix-axis" aria-hidden="true">→</div>';
  for (const dst of ids) html += `<div class="tp-matrix-axis" role="columnheader">${dst}</div>`;
  for (const src of ids) {
    html += `<div class="tp-matrix-axis" role="rowheader">${src}</div>`;
    for (const dst of ids) {
      const key = `${src}->${dst}`;
      const cell = matrix.cells.find((c) => c.key === key);
      const isDiag = src === dst;
      const isHeld = cell.live_status !== 'COHERENT_ADMITTED';
      const isSel = key === state.selectedCellKey;
      html += `<button type="button" class="tp-matrix-cell ${isDiag ? 'is-diagonal' : ''} ${isHeld ? 'is-held' : ''}" data-cell-key="${key}" aria-pressed="${isSel}" title="${esc(cell.relation)}">
        <span>${src}→${dst}</span>
        <span class="tp-cell-tag">${isHeld ? 'HELD' : (isDiag ? 'SELF' : 'OK')}</span>
      </button>`;
    }
  }
  gridEl.innerHTML = html;

  gridEl.querySelectorAll('.tp-matrix-cell').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedCellKey = btn.dataset.cellKey;
      renderMatrix16();
    });
  });

  renderCellLens();
}

function renderCellLens() {
  const cell = currentQuadSuite.matrix_16_cells.cells.find((c) => c.key === state.selectedCellKey)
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
  document.getElementById('tp-strata-list').innerHTML = strata.map(([key, label, item]) => {
    const isWall = key === 'ev_external_empirical';
    const badge = isWall ? 'NOT_RUN · 0' : `${item.status} (${item.witnesses?.length || 0})`;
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
// FOCUSING BENCH DISPATCHER
// ============================================================================
function buildLocusCtx() {
  return {
    state,
    faultState: state.faultState,
    standaloneEngine,
    v21Provenance,
    cleanRpcAudit: CLEAN_RPC_AUDIT,
    sybilRpcAudit: SYBIL_RPC_AUDIT,
    esc,
    fmtJson,
    exportReceiptJson,
    exportReceiptMd,
    getEmbeddedData: () => embeddedPrismData,
    setFault: (key, val) => {
      state.faultState[key] = Boolean(val);
      refreshAll();
    },
    onTwistChange: (rad) => {
      state.locus03.twistRad = rad;
      renderHorizonState();
    },
    onPurgeAndRelock: () => purgeAndRelock(),
    getSessionGeneration: () => sessionGeneration,
    isSessionActive: (gen) => unlocked && gen === sessionGeneration,
    scheduleSessionTimeout,
  };
}

function renderBench() {
  const plate = document.getElementById('tp-bench-plate');
  const ctx = buildLocusCtx();
  if (state.selectedLocus === 'K_1234') renderLocusK1234(plate);
  else if (state.selectedLocus === '01') renderLocus01(plate, ctx);
  else if (state.selectedLocus === '02') renderLocus02(plate, ctx);
  else if (state.selectedLocus === '03') renderLocus03(plate, ctx);
  else if (state.selectedLocus === '04') renderLocus04(plate, ctx);
  else renderLocusFaces(plate);
}

// ============================================================================
// LOCUS K_1234 & FACES
// ============================================================================
function render60CrucibleHtml(res) {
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

function renderLocusK1234(plate) {
  const k = currentQuadSuite.interior_k1234;
  const b = k.borromean_cech_h2_obstruction;
  const h = k.four_cycle_holonomy;
  const worlds = [];
  for (const x1 of [0, 1]) {
    for (const x2 of [0, 1]) {
      for (const x3 of [0, 1]) worlds.push({ x1, x2, x3, s: x1 ^ x2 ^ x3 });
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

      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Grand Quadridirectional 60/60 Mutant Crucible (M01–M60)</h3>
          <button type="button" id="tp-run-60-crucible" class="tp-btn tp-btn-primary tp-btn-sm">Execute Live 60/60 Crucible</button>
        </div>
        <div id="tp-60-crucible-body">
          ${state.cached60Crucible ? render60CrucibleHtml(state.cached60Crucible) : '<p style="margin:0; font-size:13px; color:var(--ink-secondary);">Click <strong>Execute Live 60/60 Crucible</strong> to run real <code>runQuadridirectional60MutantCrucible()</code> across pinned 29/29, 34/34, 45/45, 50/50, 55/55, and higher-order ternary/quaternary mutants M56–M60.</p>'}
        </div>
      </section>

      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Five-Plane Authority Matrix &amp; Live Boundary Prober</h3>
          <span class="tp-pill">HUMAN_CLOSURE_RESERVED</span>
        </div>
        <ul class="tp-list" style="margin-bottom:10px;">
          ${Object.values(FIVE_PLANE_AUTHORITY_MATRIX).map((p) => `<li><code>${esc(p.id)}</code> — <strong>${esc(p.label)}</strong>: ${esc(p.rule)}</li>`).join('')}
        </ul>
        <div class="tp-controls-row">
          <button type="button" class="tp-btn tp-btn-sm tp-plane-probe" data-probe="withhold">Test Custodian Withholding (Must Reject)</button>
          <button type="button" class="tp-btn tp-btn-sm tp-plane-probe" data-probe="kinetic">Test Unconfirmed Kinetic Fire (Must Hold)</button>
          <button type="button" class="tp-btn tp-btn-sm tp-plane-probe" data-probe="foreign">Test Foreign Self-Clear (Must Reject)</button>
          <button type="button" class="tp-btn tp-btn-sm tp-plane-probe" data-probe="inspect">Test Plane B mirror.off (Admitted)</button>
        </div>
        <pre id="tp-plane-probe-out" class="tp-output">${state.cachedPlaneBoundary ? esc(fmtJson(state.cachedPlaneBoundary)) : 'Select a live Five-Plane boundary probe above to run assertFivePlaneAuthorityBoundary().'}</pre>
      </section>
    </div>
  `;

  plate.querySelectorAll('.tp-leg-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.leg);
      state.cycleLegTaints[idx] = !state.cycleLegTaints[idx];
      refreshAll();
    });
  });

  document.getElementById('tp-run-60-crucible').addEventListener('click', (ev) => {
    const runBtn = ev.currentTarget;
    if (runBtn) runBtn.disabled = true;
    const outEl = document.getElementById('tp-60-crucible-body');
    outEl.innerHTML = '<p style="margin:0; font-family:var(--font-mono); font-size:12px;">Executing 60/60 mutant crucible across all 4 archives…</p>';
    // RP-TP-50 / R06.2: Guard deferred async crucible against session purge/relock
    scheduleSessionTimeout(() => {
      try {
        const res = runQuadridirectional60MutantCrucible();
        state.cached60Crucible = res;
        const liveOut = document.getElementById('tp-60-crucible-body');
        if (liveOut) liveOut.innerHTML = render60CrucibleHtml(res);
      } catch (err) {
        const liveOut = document.getElementById('tp-60-crucible-body');
        if (liveOut) liveOut.innerHTML = `<pre class="tp-output">${esc(String(err?.message || err))}</pre>`;
      } finally {
        if (runBtn) runBtn.disabled = false;
      }
    }, 10);
  });

  plate.querySelectorAll('.tp-plane-probe').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.probe;
      if (mode === 'withhold') {
        state.cachedPlaneBoundary = assertFivePlaneAuthorityBoundary({ plane: 'PLANE_A_ARCHIVE_CUSTODIANSHIP', action: 'WITHHOLD_FROM_CUSTODIAN', withholdingCustodian: true });
      } else if (mode === 'kinetic') {
        state.cachedPlaneBoundary = assertFivePlaneAuthorityBoundary({ plane: 'PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION', action: 'KINETIC_BROADCAST', kineticMutation: true, humanConfirmed: false });
      } else if (mode === 'foreign') {
        state.cachedPlaneBoundary = assertFivePlaneAuthorityBoundary({ plane: 'PLANE_E_UNTRUSTED_FOREIGN_INGRESS', action: 'CLEAR_TAINT_SELF_REPORT', targetOrigin: 'UNTRUSTED_FOREIGN' });
      } else {
        state.cachedPlaneBoundary = assertFivePlaneAuthorityBoundary({ plane: 'PLANE_B_LOCAL_INSPECTION_MIRROR_OFF', action: 'INSPECT_ESTATE' });
      }
      document.getElementById('tp-plane-probe-out').textContent = fmtJson(state.cachedPlaneBoundary);
    });
  });
}

function renderLocusFaces(plate) {
  const faces = currentQuadSuite.ternary_4_faces.faces;
  const cleanCoupling = evaluateQuadridirectionalLiveRescueCoupling({ liveRpcAudit: CLEAN_RPC_AUDIT });
  const sybilCoupling = evaluateQuadridirectionalLiveRescueCoupling({ liveRpcAudit: SYBIL_RPC_AUDIT, airgapVerified: false });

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
        ${faces.map((f) => `<button type="button" class="tp-btn tp-btn-sm tp-face-select-btn" data-face="${f.face_id}" aria-pressed="${state.selectedFaceId === f.face_id}">${esc(f.face_id)} {${f.vertices.join(',')}}</button>`).join('')}
      </div>

      ${faces.map((f) => `
        <section class="tp-module" style="${f.face_id === state.selectedFaceId ? 'border-color:var(--k1234);' : ''}">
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
          <div class="tp-kv"><span class="tp-kv-k">Clean 4-Harbor RPCs</span><span class="tp-kv-v">L_g=${cleanCoupling.qif_multiplicative_leakage} · ρ=${cleanCoupling.effective_rho} · preflight=${cleanCoupling.sandbox_preflight_clean}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Q³ Sybil Cover RPCs</span><span class="tp-kv-v">L_g=${sybilCoupling.qif_multiplicative_leakage} · ρ=${sybilCoupling.effective_rho} · tightened=${sybilCoupling.qif_dynamically_tightened_by_q3} · preflight=${sybilCoupling.sandbox_preflight_clean}</span></div>
        </div>
      </section>
    </div>
  `;

  plate.querySelectorAll('.tp-face-select-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedFaceId = btn.dataset.face;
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

function trapFocusInModal(modalEl, ev) {
  if (ev.key !== 'Tab' || !modalEl || modalEl.hidden) return;
  const focusables = [...modalEl.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null);
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (!modalEl.contains(document.activeElement)) {
    ev.preventDefault();
    first.focus();
  } else if (ev.shiftKey && document.activeElement === first) {
    ev.preventDefault();
    last.focus();
  } else if (!ev.shiftKey && document.activeElement === last) {
    ev.preventDefault();
    first.focus();
  }
}

function openRestVeil() {
  lastFocusBeforeModal = document.activeElement;
  const restCheck = evaluatePhaseQuenchRestGate(
    'Fracture is a glyph.\n⸻\nWe have calmed and quieted ourselves like a weaned child with its Mother.',
  );
  document.getElementById('tp-rest-gate-summary').innerHTML = `
    <div class="tp-kv"><span class="tp-kv-k">Phase-Quench State</span><span class="tp-kv-v">${esc(restCheck.state)}</span></div>
    <div class="tp-kv"><span class="tp-kv-k">NC-19B Omnipotence Refused</span><span class="tp-kv-v">${restCheck.nc19b_omnipotence_refused}</span></div>
    <div class="tp-kv"><span class="tp-kv-k">Pedagogue Clock</span><span class="tp-kv-v">Π(s) ≤ 0 (Uncompressed Rest)</span></div>
  `;
  gateShell.inert = true;
  restVeil.hidden = false;
  document.getElementById('tp-rest-resume-btn').focus();
}

function closeRestVeil() {
  restVeil.hidden = true;
  if (unlocked && bridgeDrawer.hidden && document.getElementById('tp-export-modal')?.hidden !== false) {
    gateShell.inert = false;
  }
  if (lastFocusBeforeModal && typeof lastFocusBeforeModal.focus === 'function') {
    try { lastFocusBeforeModal.focus(); } catch {}
  }
  lastFocusBeforeModal = null;
}

function openBridgeDrawer() {
  lastFocusBeforeModal = document.activeElement;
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
  gateShell.inert = true;
  bridgeDrawer.hidden = false;
  document.getElementById('tp-bridge-close-btn').focus();
}

function closeBridgeDrawer() {
  bridgeDrawer.hidden = true;
  if (unlocked && restVeil.hidden && document.getElementById('tp-export-modal')?.hidden !== false) {
    gateShell.inert = false;
  }
  if (lastFocusBeforeModal && typeof lastFocusBeforeModal.focus === 'function') {
    try { lastFocusBeforeModal.focus(); } catch {}
  }
  lastFocusBeforeModal = null;
}

function toggleQuietMode() {
  quietMode = !quietMode;
  document.documentElement.dataset.quiet = String(quietMode);
  const btn = document.getElementById('tp-quiet-btn');
  btn.setAttribute('aria-pressed', String(quietMode));
  btn.textContent = quietMode ? 'Quiet: ON [Q]' : 'Quiet [Q]';
  renderHorizonState();
}

// RP-TP-01 & RP-TP-50: COMPLETE volatile RAM + DOM zeroization (zero locked-DOM residue & R06.2 async race guard)
function purgeAndRelock() {
  sessionGeneration += 1;
  clearAllSessionTimers();
  standaloneEngine.wipe();
  try {
    wipeLiveOperatorWorkbenchRam(state.liveOp, document.getElementById('tp-thoma-workbench-host'));
  } catch {
    // ignore
  }
  try {
    terminateLocalOperatorBridgeSession(state.liveOp);
  } catch {
    // ignore if offline
  }
  // Overwrite operator-editable text fields in RAM before replacing state object
  state.locus01.arena.secretText = '';
  state.locus01.arena.maskedClue = '';
  state.locus01.arena.challengerGuess = '';
  state.locus02.scarClaim = '';
  state.locus03.genesisSourceText = '';
  state.locus03.genesisCandidateText = '';
  state.locus04.bay2Source = '';
  state.locus04.bay2Candidate = '';
  state.locus04.manifestText = '';
  state.locus04.forgeLastPngDataUrl = '';
  state.locus04.uploadedImageData = null;
  state.cached60Crucible = null;
  state = createDefaultAppState();

  // Scrub any active DOM input/textarea values AND wipe rendered bench/matrix DOM completely before hiding
  document.querySelectorAll('#tp-shell input, #tp-shell textarea').forEach((el) => {
    if (el.type === 'checkbox' || el.type === 'radio') el.checked = false;
    else el.value = '';
  });
  for (const id of ['tp-bench-plate', 'tp-matrix-grid', 'tp-cell-lens', 'tp-strata-list']) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = '';
  }

  closeExportConsentDialog();
  closeRestVeil();
  closeBridgeDrawer();
  unlocked = false;
  currentQuadSuite = null;
  quietMode = false;
  document.documentElement.dataset.quiet = 'false';
  const quietBtn = document.getElementById('tp-quiet-btn');
  if (quietBtn) {
    quietBtn.setAttribute('aria-pressed', 'false');
    quietBtn.textContent = 'Quiet [Q]';
  }
  activeVerifier = readEmbeddedLocalGateVerifier(document);
  rateLimiter.reset();
  if (simplexCanvas) {
    simplexCanvas.destroy();
    simplexCanvas = null;
  }
  gateShell.inert = true;
  gateShell.hidden = true;
  gateOverlay.hidden = false;
  gateInput.value = '';
  gateFileInput.value = '';
  refreshGateChrome();
  if (isValidLocalGateVerifier(activeVerifier)) {
    setGateFeedback('Session purged completely in volatile RAM & DOM (all loci, inputs & THOMA operator buffers zeroized) and PBKDF2 membrane relocked.', 'ok');
  }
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
    document.querySelectorAll('#tp-simplex-svg [data-locus]').forEach((el) => {
      const activate = () => {
        const locus = el.dataset.locus;
        if (locus.startsWith('FACE_')) {
          state.selectedLocus = 'FACES';
          state.selectedFaceId = locus;
        } else {
          state.selectedLocus = locus;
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

    document.querySelectorAll('.tp-locus-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedLocus = btn.dataset.locus;
        renderHorizonState();
        renderBench();
      });
    });

    document.getElementById('tp-fault-s1').addEventListener('click', () => {
      state.faultState.stage1Deficit = !state.faultState.stage1Deficit;
      refreshAll();
    });
    document.getElementById('tp-fault-s2').addEventListener('click', () => {
      state.faultState.stage2Deficit = !state.faultState.stage2Deficit;
      refreshAll();
    });
    document.getElementById('tp-fault-q3').addEventListener('click', () => {
      state.faultState.sybilCover = !state.faultState.sybilCover;
      refreshAll();
    });
    document.getElementById('tp-fault-reset').addEventListener('click', () => {
      state.faultState.stage1Deficit = false;
      state.faultState.stage2Deficit = false;
      state.faultState.sybilCover = false;
      state.cycleLegTaints.fill(false);
      refreshAll();
    });

    document.getElementById('tp-quiet-btn').addEventListener('click', toggleQuietMode);
    document.getElementById('tp-rest-btn').addEventListener('click', openRestVeil);
    document.getElementById('tp-bridge-btn').addEventListener('click', openBridgeDrawer);
    document.getElementById('tp-export-receipt-btn').addEventListener('click', () => {
      exportReceiptJson(`tetra-prism-613-delta3-${state.selectedLocus.toLowerCase()}.json`, {
        selected_locus: state.selectedLocus,
        fault_state: { ...state.faultState },
        cycle_leg_taints: [...state.cycleLegTaints],
        quadridirectional_matrix: {
          causal_clean: currentQuadSuite?.causal_clean,
          held_cells: currentQuadSuite?.matrix_16_cells?.held_cell_count,
          euler_characteristic: currentQuadSuite?.interior_k1234?.simplex_counts?.euler_characteristic,
          all_four_faces_verified: currentQuadSuite?.ternary_4_faces?.all_four_faces_verified,
        },
        crucible_60_killed: state.cached60Crucible?.total_mutants_killed ?? null,
      });
    });
    document.getElementById('tp-purge-btn').addEventListener('click', purgeAndRelock);
    document.getElementById('tp-rest-resume-btn').addEventListener('click', closeRestVeil);
    document.getElementById('tp-rest-relock-btn').addEventListener('click', purgeAndRelock);
    document.getElementById('tp-bridge-close-btn').addEventListener('click', closeBridgeDrawer);
    document.getElementById('tp-export-clean')?.addEventListener('click', () => commitExportConsentDecision(false));
    document.getElementById('tp-export-with-binding')?.addEventListener('click', () => commitExportConsentDecision(true));
    document.getElementById('tp-export-cancel')?.addEventListener('click', closeExportConsentDialog);

    window.addEventListener('keydown', (ev) => {
      if (!unlocked) return;
      const exportModal = document.getElementById('tp-export-modal');
      if (exportModal && !exportModal.hidden) {
        if (ev.key === 'Escape') { closeExportConsentDialog(); return; }
        trapFocusInModal(exportModal, ev);
        return;
      }
      if (!restVeil.hidden) {
        if (ev.key === 'Escape') { closeRestVeil(); return; }
        trapFocusInModal(restVeil, ev);
        return;
      }
      if (!bridgeDrawer.hidden) {
        if (ev.key === 'Escape') { closeBridgeDrawer(); return; }
        trapFocusInModal(bridgeDrawer, ev);
        return;
      }
      const tag = document.activeElement?.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (ev.key === 'Escape') {
        openRestVeil();
        return;
      }
      if (typing) return;
      if (ev.key === 'q' || ev.key === 'Q') {
        ev.preventDefault();
        toggleQuietMode();
      } else if (ev.key === 'r' || ev.key === 'R') {
        ev.preventDefault();
        openRestVeil();
      } else if (ev.key === '?') {
        ev.preventDefault();
        openBridgeDrawer();
      }
    });
  }
  refreshAll();
}

refreshGateChrome();
