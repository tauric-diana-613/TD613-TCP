// Recon Salon · Wild Field Reconstruction Observatory
// Unified 5-Room Interactive Controller over One Shared Case Tray & Signal Bus:
// 1. Play Salon | 2. Spyglass 🎯 | 3. Beacon | 4. Lab Bench | 5. Bridge & Archive

import {
  chapters as VOYAGE_CHAPTERS,
  voyage,
  bench as voyageBench,
} from '../../engine/recon-salon-v3/bell-archive/voyage.js';
import { THOMA_RELEASE_VERSION } from '../../engine/recon-salon-v3/thoma-version.js';
import {
  inspect as foundryInspect,
  sample as foundrySample,
  strategy as foundryStrategy,
  twins as foundryTwins,
  score as foundryScore,
} from '../../engine/recon-salon-v3/bell-archive/foundry.js';
import {
  forms as DUET_FORMS,
  identity as duetIdentity,
  offer as duetOffer,
  roster as duetRoster,
  assignment as duetAssignment,
  move as duetMove,
  outcome as duetOutcome,
  fingerprint as duetFingerprint,
} from '../../engine/recon-salon-v3/bell-archive/table.js';
import { observer as runScalarObserver } from '../../engine/recon-salon-v3/bell-archive/inverse.js';
import {
  inspectPlate,
  inspectChime,
} from '../../engine/recon-salon-v3/bell-archive/tide.js';
import {
  aiintSourceModel,
  compile as fusionCompile,
  fuse as fusionFuse,
  marginal as fusionMarginal,
} from '../../engine/recon-salon-v3/bell-archive/fusion.js';
import {
  PHILOLOGICAL_COORDINATES,
  DEV_PERTURBATION_OPERATORS,
} from '../../engine/reconstruction-lab/hush-perturbation-bench.js';
import {
  SALON_GAME_MODES,
  PLATFORM_OPTIONS,
  previewLocalMasking,
  measureClueLeakage,
  buildChallengerPrompt,
  sealPlayableChallenge,
  inspectChallengeCode,
  lockChallengerGuess,
  revealAndScoreRound,
} from '../../engine/recon-salon-v3/salon-round-engine.js';
import {
  auditThreeRegimeGLS,
  analyzeContaminatioAndLineage,
  whitenPerCandidateSPD,
  selectDualModeProbes,
} from '../../engine/recon-salon-v3/plane1-acquisition.js';
import {
  K1_METRIC_SPECS,
  projectK1Exact,
  certifyMahlerFloorExact,
  computeRelationalPathJoinMobius,
} from '../../engine/recon-salon-v3/plane2-exact-algebra.js';
import {
  createCounterworldGroundTruth,
  sealOpaqueCounterworldOracle,
  runBlindPosetClassifier,
  scoreBlindMechanismSet,
} from '../../engine/recon-salon-v3/plane3-blind-tomography.js';
import { auditLongitudinalPinch } from '../../engine/recon-salon-v3/plane4-custody-cells.js';
import {
  runIngressNoninterferenceSuite,
  runP044RegisterInvarianceAssay,
} from '../../engine/recon-salon-v3/plane5-exchange-p044.js';
import { runAllFivePlaneCompositions } from '../../engine/recon-salon-v3/compositions.js';
import {
  sha256NfcLfHex,
  lockHumanAuthorshipAntecedent,
  verifyStage3RevealProof,
  inspectSpecimenForensics,
  parseUniversalSpecimenImport,
  demoHarborRelayPracticeCase,
} from '../../engine/recon-salon-v3/bell-archive/forensics.js';
import {
  tenHistoriesPreset,
  chamberVIICounterpartyXRayPreset,
  auditScenario,
  auditBuilderFadtHyperdoctrine,
  auditCitogenesisSCC,
  auditSutureTensionAndRelational,
  mintS3BariumMeals,
  traceBariumMealLeak,
  auditAntiEquivalenceAndCodeSwitch,
  verifyExternalSalonPacket,
  buildSampleVerifiedSalonPacket,
  compileStructuralCadenceProfile,
  MAHLER_PRESETS,
} from '../../engine/recon-salon-v3/bell-archive/bridge.js';
import {
  admit as archiveAdmit,
  study as archiveStudy,
} from '../../engine/recon-salon-v3/bell-archive/archive.js';
import {
  calibrateSpyglassAperture,
  runLane1InputReconstruction,
  runLane2OutputReconstruction,
  runPostSelectionEraserLens,
  auditCounterpartyAperture,
  APERTURE_OBSERVATORY_CONSTANTS,
} from '../../engine/recon-salon-v3/observatory/aperture-dual-recon.js';
import {
  splitDigestCell32,
  reconstructDigestCell32,
  scanCorpusE6Triplets,
  evaluateMultiEpochMoireAndLoschmidt,
  evaluateG4G5CrossoverAndBAmplification,
  evaluateBeaconPhaseSwitchAndSurvival,
} from '../../engine/recon-salon-v3/observatory/carbon-upgrades.js';
import {
  stressTestSafeHarborPacket,
  admitLoomChallengeForStressTest,
  emitLoomChallengeReturn,
  runLoomInstrumentBench,
  compileSymbioticMissionPacket,
  auditSymbioticReturnPacket,
  inspectPreEgressFirewall,
  exportSealedObservatoryCase,
  auditExportDisclosureQuotient,
  auditSerializedDisclosureQuotient,
  RECEIVER_CLASSES,
  OPERATOR_SESSION_GATE_HOOK,
  RESERVED_SUCCESSOR_MODALITY,
} from '../../engine/recon-salon-v3/observatory/symbiotic-packets.js';
import {
  SESSION_LIFECYCLE_STATES,
  initialSessionLifecycleState,
  describeOperatorBoundaryPosture,
  auditSessionReconciliationQuotient,
  createCustodyLifecycle,
  clearScopedObservatoryStorage,
  scrubV21ChamberDom,
  scrubTransientObservatoryInputs,
  auditResidualCustody,
  resolveClientExecutionBoundary,
  invalidateOperatorSessionOnExit,
} from '../../engine/recon-salon-v3/observatory/custody-exit.js';
import {
  verifyFrozenMaterialBytes,
  verifyProvenanceArchiveBytes,
} from '../../engine/recon-salon-v3/observatory/archive-identity.js';
import {
  OBSERVATORY_ROOMS,
  FOUR_LANGUAGE_BRIDGE,
  SIGHT_COORDINATE_DESCRIPTIONS,
  PEDAGOGUE_CONTRAST_CARDS,
} from './observatory-concepts.js';
import { createObservatoryField, REGISTER_PALETTES } from './observatory-field.js';
import { createHmaRoomState, renderHmaRoomAnnex } from './house-of-many-addresses-rooms.js';
import {
  createLiveOperatorState,
  probeLocalOperatorBridge,
  terminateLocalOperatorBridgeSession,
  renderLiveOperatorWorkbench,
} from './live-operator-workbench.js';
import {
  readEmbeddedLocalGateVerifier,
  isValidLocalGateVerifier,
  verifyLocalGateSecret,
  parseLocalGateSecretText,
  createLocalGateRateLimiter,
} from '../../engine/recon-salon-v3/observatory/local-gate-verifier.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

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

const REGISTERS = ['slate-brass', 'obsidian-cyan', 'parchment-ink'];
const custodyLifecycle = createCustodyLifecycle();
const pendingSessionTransitions = new Set();
const localGateRateLimiter = createLocalGateRateLimiter({ maxAttempts: 5, windowMs: 60_000 });
let frontDoorBootComplete = false;
let frontDoorLocalArchiveUnlocked = false;
let frontDoorDevUnkeyedUnlocked = false;
let frontDoorGateBusy = false;
let frontDoorGateMessage = 'Checking the active operator boundary…';
let frontDoorGateMessageTone = 'neutral';
let sharedAccessControlState = null;

function resolveFrontDoorGateContext() {
  const locProto = typeof window !== 'undefined' && window.location?.protocol ? window.location.protocol : 'file:';
  const bridgeKind = state.liveOp?.bridgeKind || 'NONE';
  const embeddedVerifier = readEmbeddedLocalGateVerifier();
  const hasKeyedVerifier = isValidLocalGateVerifier(embeddedVerifier);

  if (bridgeKind === 'LOCAL_PYTHON_HOST') {
    return {
      mode: 'LOCAL_PYTHON_HOST',
      unlocked: Boolean(state.liveOp?.authenticated),
      checking: !frontDoorBootComplete,
      verifier: null,
      label: 'LOCAL_PYTHON_HOST · 127.0.0.1 Cookie + CSRF Boundary',
      copy: 'Authenticated through the local Python loopback host on 127.0.0.1. If your session expired or was locked, sign in again at the loopback login page.',
    };
  }
  if (bridgeKind === 'NODE_OS_DAEMON') {
    return {
      mode: 'NODE_OS_DAEMON',
      unlocked: Boolean(state.liveOp?.authenticated),
      checking: !frontDoorBootComplete,
      verifier: null,
      label: 'NODE_OS_DAEMON · 127.0.0.1 Isolated Process Boundary',
      copy: 'Enter your local operator secret (or drop your .txt key file) to open an HttpOnly SameSite=Strict loopback session with the isolated OS daemon.',
    };
  }
  if (locProto === 'file:') {
    if (hasKeyedVerifier) {
      const fp = embeddedVerifier.key_fingerprint_sha256_prefix ? ` · key ${embeddedVerifier.key_fingerprint_sha256_prefix}` : '';
      return {
        mode: 'LOCAL_ARCHIVE_PBKDF2',
        unlocked: Boolean(frontDoorLocalArchiveUnlocked),
        checking: false,
        verifier: embeddedVerifier,
        label: `LOCAL_ARCHIVE_PBKDF2 · Offline Salted Verifier${fp}`,
        copy: 'Standalone offline archive locked behind a salted PBKDF2-HMAC-SHA256 operator secret verifier. Enter your off-GitHub operator gate secret or drop TD613_RECON_SALON_LOCAL_GATE_KEY.txt.',
      };
    }
    return {
      mode: 'LOCAL_ARCHIVE_UNKEYED_DEV',
      unlocked: Boolean(frontDoorDevUnkeyedUnlocked),
      checking: false,
      verifier: embeddedVerifier,
      label: 'LOCAL_ARCHIVE_UNKEYED_DEV · Unkeyed Offline Dev Build',
      copy: 'This offline HTML was built without a bound PBKDF2 operator key. For private operator lock, rebuild with --gate-secret-file or --generate-local-gate-key outside Git, or launch via Recon_Salon_Local_Host.py.',
    };
  }
  return {
    mode: 'HOSTED_VERCEL_NEON',
    unlocked: Boolean(state.operatorSession?.authenticated && state.executionBoundary === 'OPERATOR_AUTHENTICATED'),
    checking: !frontDoorBootComplete,
    verifier: null,
    label: 'HOSTED_BOUNDARY · HttpOnly SameSite=Strict + Neon Durable Revocation',
    copy: 'Open a short-lived signed operator session. The access secret is transmitted only to the same-origin Recon Salon boundary (/api/khonapolit?operation=recon-salon-session) and is never stored by this page.',
  };
}

function renderFrontDoorGate() {
  const membrane = $('#recon-session-membrane');
  const shell = $('#obs-shell');
  if (!membrane || !shell) return;

  const ctx = resolveFrontDoorGateContext();
  const docState = ctx.checking ? 'checking' : (ctx.unlocked ? 'open' : 'locked');
  document.documentElement.setAttribute('data-session', docState);

  membrane.hidden = ctx.unlocked;
  shell.hidden = !ctx.unlocked;

  const pill = $('#recon-gate-mode-pill');
  if (pill) pill.textContent = ctx.label;
  const copy = $('#recon-gate-copy');
  if (copy) copy.textContent = ctx.copy;

  const form = $('#recon-gate-form');
  const aux = $('#recon-gate-aux-actions');
  const submitBtn = $('#btn-recon-gate-unlock');
  const statusEl = $('#recon-gate-status');

  if (form) {
    form.hidden = ctx.mode === 'LOCAL_PYTHON_HOST' || ctx.mode === 'LOCAL_ARCHIVE_UNKEYED_DEV';
  }
  if (submitBtn) {
    submitBtn.disabled = frontDoorGateBusy || ctx.checking;
    submitBtn.textContent = frontDoorGateBusy ? 'Verifying secret…' : 'Open Recon Salon';
  }

  if (aux) {
    if (ctx.mode === 'LOCAL_PYTHON_HOST' && !ctx.unlocked) {
      aux.hidden = false;
      aux.innerHTML = `<a class="btn-primary" href="/" style="display:inline-flex;align-items:center;text-decoration:none;padding:9px 14px;border-radius:9px;">Open Local Python Login Gate (/)</a>`;
    } else if (ctx.mode === 'LOCAL_ARCHIVE_UNKEYED_DEV' && !ctx.unlocked) {
      aux.hidden = false;
      aux.innerHTML = `<button type="button" class="btn-secondary" id="btn-open-unkeyed-dev" data-testid="btn-open-unkeyed-dev">Open unkeyed local dev build (no live gate secret bound)</button>`;
      $('#btn-open-unkeyed-dev', aux)?.addEventListener('click', () => {
        frontDoorDevUnkeyedUnlocked = true;
        frontDoorGateMessage = 'Unkeyed local dev build opened in memory.';
        frontDoorGateMessageTone = 'ok';
        renderMain();
      });
    } else {
      aux.hidden = true;
      aux.innerHTML = '';
    }
  }

  if (statusEl) {
    statusEl.textContent = ctx.checking ? 'Checking the active operator boundary…' : frontDoorGateMessage;
    statusEl.classList.toggle('is-error', frontDoorGateMessageTone === 'error');
    statusEl.classList.toggle('is-ok', frontDoorGateMessageTone === 'ok');
  }
}

async function refreshHostedSharedAccessControl(capturedGen) {
  if (!state.operatorSession?.authenticated || state.operatorSession?.role !== 'OWNER') {
    sharedAccessControlState = null;
    renderTools();
    return;
  }
  const res = await callOperatorSessionEndpoint('session.shared-access.status', {});
  if (res?.stale || !custodyLifecycle.isCurrent(capturedGen)) return;
  if (res?.ok && res?.body?.data) {
    sharedAccessControlState = res.body.data;
  } else {
    sharedAccessControlState = null;
  }
  renderTools();
}

async function submitFrontDoorSecret(rawSecret) {
  if (frontDoorGateBusy) return;
  const ctx = resolveFrontDoorGateContext();
  const candidate = parseLocalGateSecretText(rawSecret);
  const gen = custodyLifecycle.getGeneration();

  if (!candidate) {
    frontDoorGateMessage = 'Enter an operator access secret or drop a local key file.';
    frontDoorGateMessageTone = 'error';
    renderFrontDoorGate();
    return;
  }

  frontDoorGateBusy = true;
  frontDoorGateMessage = 'Verifying operator credential…';
  frontDoorGateMessageTone = 'neutral';
  renderFrontDoorGate();

  try {
    if (ctx.mode === 'LOCAL_ARCHIVE_PBKDF2') {
      const rate = localGateRateLimiter.check();
      if (!rate.allowed) {
        frontDoorGateMessage = `Too many rejected attempts. Wait ${rate.retryAfterSec}s before retrying.`;
        frontDoorGateMessageTone = 'error';
        return;
      }
      const verified = await verifyLocalGateSecret(candidate, ctx.verifier);
      if (!custodyLifecycle.isCurrent(gen)) return;
      if (!verified.ok) {
        localGateRateLimiter.recordFailure();
        frontDoorGateMessage = verified.message || 'Operator gate secret rejected.';
        frontDoorGateMessageTone = 'error';
        return;
      }
      localGateRateLimiter.reset();
      frontDoorLocalArchiveUnlocked = true;
      state.localSecretBoundaryState = 'LOCAL_GATE_PBKDF2_UNLOCKED';
      frontDoorGateMessage = 'Local archive operator boundary unlocked (RAM-only).';
      frontDoorGateMessageTone = 'ok';
      renderMain();
      return;
    }

    if (ctx.mode === 'NODE_OS_DAEMON') {
      const resp = await fetch('/local-api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operator_secret: candidate }),
      });
      const json = await resp.json().catch(() => null);
      if (!custodyLifecycle.isCurrent(gen)) return;
      if (!resp.ok || !json?.ok) {
        frontDoorGateMessage = json?.error_code || 'INVALID_OPERATOR_SECRET';
        frontDoorGateMessageTone = 'error';
        return;
      }
      await probeLocalOperatorBridge(state.liveOp);
      if (!custodyLifecycle.isCurrent(gen)) return;
      registerLiveBoundary();
      state.localSecretBoundaryState = state.liveOp.vaultSessionActive ? 'DAEMON_KEY_LOADED' : 'DAEMON_AUTHENTICATED';
      frontDoorGateMessage = 'Local OS daemon session active.';
      frontDoorGateMessageTone = 'ok';
      renderMain();
      return;
    }

    if (ctx.mode === 'HOSTED_VERCEL_NEON') {
      const res = await callOperatorSessionEndpoint('session.create', { access_secret: candidate }, { executionBoundary: 'PUBLIC_UNAUTHENTICATED' });
      if (res.stale || !custodyLifecycle.isCurrent(gen)) return;
      state.operatorSessionResult = res;
      if (!res.ok) {
        frontDoorGateMessage = res.body?.error?.message || res.body?.error?.code || res.transportError || 'Operator authentication rejected.';
        frontDoorGateMessageTone = 'error';
        return;
      }
      frontDoorGateMessage = `Signed hosted session open (${state.operatorSession?.role || 'OPERATOR'}).`;
      frontDoorGateMessageTone = 'ok';
      renderMain();
      if (state.operatorSession?.role === 'OWNER') {
        void refreshHostedSharedAccessControl(gen);
      }
    }
  } catch (err) {
    frontDoorGateMessage = err?.message || 'Operator gate verification failed.';
    frontDoorGateMessageTone = 'error';
  } finally {
    frontDoorGateBusy = false;
    renderFrontDoorGate();
  }
}

async function lockFrontDoorSession() {
  const ctx = resolveFrontDoorGateContext();
  frontDoorLocalArchiveUnlocked = false;
  frontDoorDevUnkeyedUnlocked = false;
  sharedAccessControlState = null;

  if (ctx.mode === 'LOCAL_PYTHON_HOST' || ctx.mode === 'NODE_OS_DAEMON') {
    await terminateLocalOperatorBridgeSession(state.liveOp, (lbl) => {
      state.localSecretBoundaryState = lbl;
    }).catch(() => {});
    if (ctx.mode === 'LOCAL_PYTHON_HOST' && typeof window !== 'undefined') {
      window.location.assign('/');
      return;
    }
    await probeLocalOperatorBridge(state.liveOp).catch(() => false);
    frontDoorGateMessage = 'Local operator session closed and membrane relocked.';
    frontDoorGateMessageTone = 'neutral';
    renderMain();
    return;
  }

  if (ctx.mode === 'HOSTED_VERCEL_NEON' && state.operatorSession?.authenticated) {
    const res = await callOperatorSessionEndpoint('session.close', { reason: 'FRONT_DOOR_LOCK' });
    state.operatorSessionResult = res;
    frontDoorGateMessage = res?.ok
      ? 'Hosted session revoked durably and membrane relocked.'
      : 'Local session cleared; remote revocation status requires verification.';
    frontDoorGateMessageTone = res?.ok ? 'neutral' : 'error';
    renderMain();
    return;
  }

  frontDoorGateMessage = 'Operator membrane locked. Re-enter your secret to resume.';
  frontDoorGateMessageTone = 'neutral';
  renderMain();
}

async function handleOwnerSharedAccessToggle() {
  const btn = $('#btn-shared-access-control');
  if (!btn || !state.operatorSession?.authenticated || state.operatorSession?.role !== 'OWNER') return;
  btn.disabled = true;
  try {
    const gen = custodyLifecycle.getGeneration();
    const stRes = await callOperatorSessionEndpoint('session.shared-access.status', {});
    if (stRes?.stale || !custodyLifecycle.isCurrent(gen)) return;
    const st = stRes?.body?.data;
    if (!st?.configured || !st?.owner_session) {
      sharedAccessControlState = null;
      renderTools();
      return;
    }
    const locked = st.shared_access === 'LOCKED';
    const confirmMsg = locked
      ? 'Reopen shared Recon Salon operator access? Previously evicted operator sessions remain invalid.'
      : 'Lock shared Recon Salon operator access and immediately evict every non-owner operator session?';
    if (typeof window !== 'undefined' && !window.confirm(confirmMsg)) return;
    const ownerSecret = typeof window !== 'undefined'
      ? window.prompt('Enter the separate Recon Salon owner secret to authorize this access change.')
      : '';
    if (!ownerSecret) return;
    const op = locked ? 'session.shared-access.enable' : 'session.shared-access.revoke';
    const res = await callOperatorSessionEndpoint(op, { owner_secret: ownerSecret });
    if (res?.stale || !custodyLifecycle.isCurrent(gen)) return;
    state.operatorActionResult = res;
    if (res?.ok && res?.body?.data) {
      sharedAccessControlState = res.body.data;
    }
    renderMain();
  } finally {
    btn.disabled = false;
  }
}

function initialState() {
  const practice = demoHarborRelayPracticeCase();
  const docs = (practice.specimens || []).map((d, i) => ({
    id: d.id || `spec-${i}`,
    title: d.title || `Specimen ${i + 1}`,
    text: String(d.text || ''),
    scope: d.scope || 'PRIVATE',
    genre: d.genre || 'note',
    when: Array.isArray(d.when) ? d.when : [i + 1, i + 1],
    control: Boolean(d.control),
    closure: null,
  }));
  return {
    room: 'play',
    playSub: 'drills',
    spyglassSub: 'recon',
    benchSub: 'planes',
    bridgeSub: 'symbiotic',
    registerMode: 'plain',
    registerTheme: 'slate-brass',
    quietMode: false,
    localSecretBoundaryState: 'STANDBY_SYNTHETIC_ONLY',
    liveOp: createLiveOperatorState(),
    operatorIngressModalOpen: false,
    operatorIngressError: null,
    restActive: false,
    visualRestOnly: false,
    bridgeOpen: false,
    bridgeLang: 'plain',
    opsecModalOpen: false,
    opsecConfirmed: false,
    operatorSession: null,
    operatorSessionResult: null,
    operatorActionResult: null,
    sessionEndpoint: '/api/khonapolit?operation=recon-salon-session',
    sessionLifecycleState: initialSessionLifecycleState(),
    executionBoundary: resolveClientExecutionBoundary({ operatorSession: null }),
    exitModalOpen: false,
    exitReceipt: null,
    docs,
    activeTargetIdx: Math.min(2, docs.length - 1),
    // Drill state
    drillChapterIdx: 0,
    drillSeed: 0,
    drillHard: false,
    drillCase: null,
    drillHiddenWorld: 0,
    drillEvents: [],
    drillScore: null,
    drillTwins: null,
    drillBenchReport: null,
    // Blind Arena & Counterparty state
    arenaHostResult: null,
    arenaChallengeInspect: null,
    arenaGuessResult: null,
    arenaRevealResult: null,
    counterpartyResult: null,
    // Duet & Verifier state
    duetMode: 0,
    duetSession: null,
    verifierResult: null,
    samplePacketBundle: null,
    // Spyglass state
    aperturePreset: 'UNDECLARED',
    apertureResult: calibrateSpyglassAperture({ uncertaintyStatus: 'UNDECLARED' }),
    reconLane: 'lane1',
    perturbationOpId: DEV_PERTURBATION_OPERATORS[0]?.id || 'dev_lexical_paraphrase',
    selectedCoordIdx: 0,
    lane1Result: null,
    lane2Result: null,
    eraserResult: null,
    cadenceProfile: null,
    forensicsResult: null,
    stemmaSccResult: null,
    bariumMeals: [],
    bariumLeakText: '',
    bariumTraceResult: null,
    e6TripletResult: null,
    custodyLockResult: null,
    custodyRevealResult: null,
    shieldResult: null,
    codeSwitchResult: null,
    cell32Scheme: 'U36_F257',
    cell32SplitScheme: 'U36_F257',
    cell32State: null,
    cell32ExpectedDigest: null,
    cell32CorruptNodes: [],
    cell32DecodeResult: null,
    exportReceiverClass: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
    sealedExportJson: null,
    // Beacon state
    declaredHarms: [],
    beaconResult: null,
    disagreement: { recordClosure: 0.55, testimonyOpen: 0.72, behaviorDivergence: 0.64 },
    // Lab Bench state
    planesResult: null,
    glsRegime: 'SELECTION_HIJACK_R2',
    moireResult: null,
    foundryQuantale: 'BOOLEAN',
    foundryErasedAxis: 0,
    foundryResult: null,
    foundryAudit: null,
    observerResult: null,
    fusionResult: null,
    tideMediaResult: null,
    exactAlgebraResult: null,
    mahlerPreset: 'CHEBYSHEV',
    k1MetricMode: 'PELL_LOWER_17_38',
    // Bridge & Materials state
    harborVerifyResult: null,
    loomChallengeObj: null,
    loomAdmissionResult: null,
    loomReturnResult: null,
    loomBenchResult: null,
    missionPacketResult: null,
    returnAuditResult: null,
    opsecResult: null,
    opsecMode: 'sealed_mission_packet',
    opsecEndpoint: 'http://127.0.0.1:11434/v1/chat/completions',
    opsecPayload: '{"task":"Compare structural invariants without exporting private text"}',
    opsecHasKey: false,
    activeMaterialName: 'SALON_PARTICIPANT_SOP_V2_1.md',
    activeMaterialText: 'Loading frozen V2.1 participant document...',
    activeMaterialMeta: null,
    activeMaterialBlobUrl: null,
    provenanceJson: null,
    provenanceMeta: null,
    hma: createHmaRoomState(),
  };
}

let state = initialState();
let fieldController = null;

function initDrillCase() {
  const c = voyage(state.drillChapterIdx, state.drillSeed, state.drillHard);
  state.drillCase = c;
  state.drillHiddenWorld = (state.drillSeed * 7 + state.drillChapterIdx) % c.worlds.length;
  state.drillEvents = [];
  state.drillScore = null;
  state.drillTwins = null;
  state.drillBenchReport = null;
}

function getActiveTarget() {
  return state.docs[state.activeTargetIdx] || state.docs[0] || { id: 'empty', title: 'None', text: '', scope: 'PRIVATE', genre: 'note', when: [1, 1], control: false, closure: null };
}

function refreshSignalBar() {
  const el = $('#obs-signal-bar');
  if (!el) return;
  const target = getActiveTarget();
  const apBadge = state.apertureResult?.statusBadge || 'UNDECLARED_OPERATOR_GEOMETRY';
  const clkBadge = state.beaconResult?.clockStatus || (state.docs.some((d) => Number.isFinite(d.closure)) ? 'DECLARED_CLOCKS_ACTIVE' : 'CLOSURE_UNDECLARED');
  const apClass = apBadge.includes('VALID') || apBadge.includes('PROPOSE') || apBadge.includes('FULL_RANK') || apBadge.includes('NO_DEFICIT')
    ? 'ok'
    : apBadge.includes('INVALID') || apBadge.includes('REJECT') ? 'danger' : 'warn';
  const isFormal = state.registerMode === 'formal';
  el.innerHTML = `
    <div class="signal-strip">
      <div class="signal-kpis">
        <span class="kpi-pill" data-testid="kpi-target">${isFormal ? 'φ-Target' : 'Target'}: <strong>${esc(target.title)}</strong></span>
        <span class="kpi-pill" data-testid="kpi-specimens">Specimens: <strong>${state.docs.length}</strong></span>
        <span class="kpi-pill ${state.executionBoundary === 'OPERATOR_AUTHENTICATED' ? 'ok' : ''}" data-testid="kpi-boundary">Boundary: <strong>${esc(state.executionBoundary)}</strong>${state.operatorSession?.role ? ` (${esc(state.operatorSession.role)})` : ''}</span>
        <span class="kpi-pill ${state.sessionLifecycleState === SESSION_LIFECYCLE_STATES.AUTHENTICATED || state.sessionLifecycleState === SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS ? 'ok' : (state.sessionLifecycleState === SESSION_LIFECYCLE_STATES.REVOCATION_UNRESOLVED ? 'danger' : 'warn')}" data-testid="kpi-session-state">Session: <strong>${esc(state.sessionLifecycleState)}</strong></span>
        <span class="kpi-pill ${apClass}" data-testid="kpi-aperture">Aperture: <strong>${esc(apBadge)}</strong></span>
        <span class="kpi-pill warn" data-testid="kpi-clocks">Clocks: <strong>${esc(clkBadge)}</strong></span>
        <span class="kpi-pill" data-testid="kpi-local-secret">Local Secret: <strong>${esc(state.localSecretBoundaryState)}</strong></span>
        <span class="kpi-pill" data-testid="kpi-replay">Replay Stability: <strong>WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED</strong></span>
      </div>
      <div class="muted mono">${isFormal ? 'Empirical n=0 · DEF-08 Isolated · Release Authority=false' : 'Exploratory Lab · Zero empirical proof claims'}</div>
    </div>
  `;
  if (fieldController) {
    fieldController.renderOnce();
  }
}

function renderRoomTabs() {
  const nav = $('#obs-nav');
  if (!nav) return;
  nav.innerHTML = OBSERVATORY_ROOMS.map((r) => {
    const label = state.registerMode === 'formal' ? r.formalLabel : r.plainLabel;
    const sel = state.room === r.id;
    return `<button type="button" class="room-tab" role="tab" aria-selected="${sel}" data-room="${esc(r.id)}">${esc(label)}</button>`;
  }).join('');
}

function renderTools() {
  const regBtn = $('#btn-toggle-register');
  if (regBtn) {
    regBtn.textContent = state.registerMode === 'plain' ? 'Register: Plain' : 'Register: Formal';
    regBtn.classList.toggle('is-active', state.registerMode === 'formal');
  }
  const quietBtn = $('#btn-toggle-quiet');
  if (quietBtn) {
    quietBtn.textContent = state.quietMode ? 'Quiet: On' : 'Quiet: Off';
    quietBtn.classList.toggle('is-active', state.quietMode);
  }
  const restBtn = $('#btn-toggle-rest');
  if (restBtn) {
    restBtn.classList.toggle('is-active', state.restActive);
  }
  const brBtn = $('#btn-toggle-bridge');
  if (brBtn) {
    brBtn.classList.toggle('is-active', state.bridgeOpen);
  }
  const ingressBtn = $('#btn-open-operator-ingress');
  if (ingressBtn) {
    const authed = state.executionBoundary === 'OPERATOR_AUTHENTICATED' || (state.liveOp?.bridgeAvailable && state.liveOp?.authenticated) || frontDoorLocalArchiveUnlocked;
    ingressBtn.textContent = authed ? 'Operator Active ✓' : 'Operator Login';
    ingressBtn.classList.toggle('is-active', Boolean(state.operatorIngressModalOpen || authed));
  }
  const sharedBtn = $('#btn-shared-access-control');
  if (sharedBtn) {
    const showShared = Boolean(
      state.operatorSession?.authenticated
      && state.operatorSession?.role === 'OWNER'
      && sharedAccessControlState?.configured,
    );
    sharedBtn.hidden = !showShared;
    if (showShared) {
      const locked = sharedAccessControlState.shared_access === 'LOCKED';
      sharedBtn.textContent = locked ? 'Reopen shared access' : 'Close shared access';
      sharedBtn.dataset.sharedAccess = String(sharedAccessControlState.shared_access || 'UNKNOWN').toLowerCase();
      sharedBtn.classList.toggle('is-danger', !locked);
      sharedBtn.classList.toggle('is-active', locked);
    }
  }
  document.documentElement.setAttribute('data-register', state.registerTheme);
  $('#obs-shell')?.classList.toggle('hma-quiet-mode', Boolean(state.quietMode));
  const shutter = $('#rest-shutter');
  if (shutter) shutter.hidden = !state.restActive;
  if (fieldController) fieldController.setPaused(Boolean(state.restActive || state.visualRestOnly || state.quietMode));
  const exitBtn = $('#btn-clear-leave');
  if (exitBtn) exitBtn.classList.toggle('is-active', Boolean(state.exitModalOpen));
  if (restBtn) restBtn.title = state.visualRestOnly && !state.restActive
    ? 'Visual field paused (unveiled) — click to toggle Privacy Shutter (R)'
    : 'Toggle Privacy Shutter (R) — press Esc to exit';
}

function renderBridgeDrawer() {
  const drawer = $('#bridge-drawer');
  if (!drawer) return;
  drawer.hidden = !state.bridgeOpen;
  if (!state.bridgeOpen) return;

  const langTabs = [
    { id: 'plain', label: 'Plain' },
    { id: 'semiotics', label: 'Semiotics' },
    { id: 'infosec', label: 'InfoSec' },
    { id: 'mathematics', label: 'Math' },
  ];
  const activeEntries = FOUR_LANGUAGE_BRIDGE.filter((e) => e.room === state.room || !e.room);
  const otherEntries = FOUR_LANGUAGE_BRIDGE.filter((e) => e.room !== state.room);

  const coordList = PHILOLOGICAL_COORDINATES.map((c, idx) => {
    const desc = SIGHT_COORDINATE_DESCRIPTIONS[c.family] || c.family;
    return `<div class="specimen-item"><span class="mono">#${idx + 1} ${esc(c.id)}</span> <span class="badge">${esc(c.family)}</span><div class="muted">${esc(desc)}</div></div>`;
  }).join('');

  drawer.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
      <h3 style="margin:0;">Four-Language ? Bridge</h3>
      <button type="button" class="btn-secondary" id="btn-close-bridge">Close</button>
    </div>
    <p class="muted">Translate any mechanism in the active room between everyday language, semiotics, information security, and formal mathematics.</p>
    <div class="btn-row" style="margin-bottom:10px;">
      ${langTabs.map((lt) => `<button type="button" class="btn-chip ${state.bridgeLang === lt.id ? 'is-selected' : ''}" data-bridge-lang="${lt.id}">${lt.label}</button>`).join('')}
    </div>
    <h4>Active Room Concepts (${esc(state.room)})</h4>
    ${activeEntries.map((e) => `<div class="specimen-item"><strong>${esc(e.title)}</strong><div class="muted" style="margin-top:4px;">${esc(e[state.bridgeLang])}</div></div>`).join('')}
    <details style="margin-top:12px;">
      <summary class="mono" style="cursor:pointer;">All Other Observatory Concepts (${otherEntries.length})</summary>
      ${otherEntries.map((e) => `<div class="specimen-item"><strong>${esc(e.title)}</strong><div class="muted" style="margin-top:4px;">${esc(e[state.bridgeLang])}</div></div>`).join('')}
    </details>
    <details style="margin-top:12px;">
      <summary class="mono" style="cursor:pointer;">24 Sight-Scope Coordinate Dictionary</summary>
      ${coordList}
    </details>
  `;
}

// ----------------------------------------------------------------------------
// ROOM 1: PLAY SALON
// ----------------------------------------------------------------------------
function renderPlayRoom(container) {
  if (!state.drillCase) initDrillCase();
  const c = state.drillCase;
  const st = foundryInspect(c, state.drillEvents);
  const strat = foundryStrategy(c, state.drillEvents, -1);

  container.innerHTML = `
    <div class="room-banner">
      <div>
        <h2>${state.registerMode === 'formal' ? '1. Play Salon · Calibration Drills, Blind Arena & ECDSA Pinned Duet' : '1. Play Salon · Train Your Eye & Run Blind Duels'}</h2>
        <p>Start here: practice separating direct evidence from copies and order effects across 10 short calibration puzzles, challenge a partner or external AI in strict blind mode, or verify cryptographic round receipts.</p>
      </div>
      <div class="btn-row" style="margin-top:0;">
        <button type="button" class="btn-primary" id="btn-jump-spyglass">Open Spyglass 🎯</button>
      </div>
    </div>
    <div class="subnav-row" role="tablist">
      <button type="button" class="subtab-btn" aria-selected="${state.playSub === 'drills'}" data-playsub="drills">1P Calibration Drills (10 Worlds)</button>
      <button type="button" class="subtab-btn" aria-selected="${state.playSub === 'arena'}" data-playsub="arena">2P & AI Blind Arena + Counterparty Aperture</button>
      <button type="button" class="subtab-btn" aria-selected="${state.playSub === 'duet'}" data-playsub="duet">Pinned ECDSA Duet (7 Modes) & Verifier</button>
    </div>
    <div id="play-sub-stage"></div>
  `;

  const subStage = $('#play-sub-stage', container);

  if (state.playSub === 'drills') {
    const contrastHtml = PEDAGOGUE_CONTRAST_CARDS.map((card) => `
      <div class="contrast-card">
        <strong>${esc(card.title)}</strong>
        <div><span class="badge">NOW</span> ${esc(card.now)}</div>
        <div style="margin-top:4px;"><span class="badge badge-ok">WHY</span> ${esc(card.why)}</div>
        <div style="margin-top:4px;" class="muted"><span class="badge badge-warn">EXACT</span> ${esc(card.exact)}</div>
      </div>
    `).join('');

    const worldOptions = st.ids.map((id) => `
      <label style="display:flex;align-items:center;gap:6px;margin:4px 0;font-size:0.84rem;">
        <input type="checkbox" class="drill-world-chk" value="${id}" ${st.ids.length === 1 && id === st.ids[0] ? 'checked' : ''}>
        <span>#${id} — ${esc(c.worlds[id].name)}</span>
      </label>
    `).join('');

    subStage.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3>Case Selector & Probes</h3>
          <div class="grid-2">
            <div>
              <label class="field-label" for="drill-chapter-select">Calibration Chapter</label>
              <select id="drill-chapter-select">
                ${VOYAGE_CHAPTERS.map(([title], idx) => `<option value="${idx}" ${idx === state.drillChapterIdx ? 'selected' : ''}>${esc(title)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="field-label" for="drill-seed-input">Draw Seed (0–999)</label>
              <input type="number" id="drill-seed-input" min="0" max="999" value="${state.drillSeed}">
            </div>
          </div>
          <div class="btn-row">
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.84rem;">
              <input type="checkbox" id="drill-hard-chk" ${state.drillHard ? 'checked' : ''}> Weighted/Tighter Budget
            </label>
            <button type="button" class="btn-secondary" id="btn-drill-reset">Reset Scenario</button>
            <button type="button" class="btn-secondary" id="btn-drill-bench">Generate Replay Trace</button>
          </div>
          <h4>${esc(c.title)}</h4>
          <p class="muted">${esc(c.brief)}</p>
          <div class="signal-kpis" style="margin:8px 0;">
            <span class="kpi-pill">Budget Left: <strong>${st.left} / ${c.budget}</strong></span>
            <span class="kpi-pill">Surviving Worlds: <strong>${st.ids.length} / ${c.worlds.length}</strong></span>
            <span class="kpi-pill">Entropy: <strong>${st.bits.toFixed(2)} bits</strong></span>
          </div>
          <h4>Available Observations</h4>
          <div class="btn-row">
            ${st.menu.map((item) => `
              <button type="button" class="btn-secondary drill-probe-btn" data-probe-id="${esc(item.p.id)}">
                ${esc(item.p.title)} (cost ${item.p.cost}${item.p.quality !== 'original' ? `, ${item.p.quality}` : ''})
              </button>
            `).join('') || '<span class="muted">Budget spent or all permitted probes recorded.</span>'}
          </div>
          ${state.drillEvents.length ? `<h4>Recorded Readings</h4><pre class="output-box">${esc(pretty(st.frames.map((f) => ({ step: f.time, id: f.id, tool: f.tool, quality: f.quality, reading: f.reading, remainingWorlds: f.ids.length }))))}</pre>` : ''}
        </div>

        <div class="card">
          <h3>Lock Support Set & Twins Witness</h3>
          <p class="muted">Select EVERY surviving hypothesis compatible with your readings (abstaining or overreaching is scored honestly; single-guess shortcuts when multiple worlds survive are flagged as overreach).</p>
          <div id="drill-worlds-box">${worldOptions}</div>
          <label class="field-label" for="drill-reason-input">Reasoning Note</label>
          <input type="text" id="drill-reason-input" value="Surviving compatible worlds after excluding quarantined readings.">
          <label class="field-label" for="drill-conf-input">Calibration Confidence (0–100)</label>
          <input type="number" id="drill-conf-input" min="0" max="100" value="85">
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-drill-score">Score Support Set</button>
            <button type="button" class="btn-secondary" id="btn-drill-twins">Find Separating Probe (Twins)</button>
          </div>
          <p class="muted" style="margin-top:6px;">Optimal remaining worst-case split size: <strong>${strat.worst}</strong>${strat.id ? ` via <code>${esc(strat.id)}</code>` : ''}.</p>
          ${state.drillScore ? `<pre class="output-box" data-testid="drill-score-out">${esc(pretty(state.drillScore))}</pre>` : ''}
          ${state.drillTwins ? `<pre class="output-box">${esc(pretty(state.drillTwins))}</pre>` : ''}
          ${state.drillBenchReport ? `<pre class="output-box">${esc(pretty(state.drillBenchReport))}</pre>` : ''}
        </div>
      </div>
      <div class="card" style="margin-top:16px;">
        <h3>Operational Route Contrasts (NOW / WHY / EXACT)</h3>
        <div class="contrast-grid">${contrastHtml}</div>
      </div>
    `;

    $('#drill-chapter-select', subStage).onchange = (e) => {
      state.drillChapterIdx = Number(e.target.value) || 0;
      initDrillCase();
      renderMain();
    };
    $('#drill-seed-input', subStage).onchange = (e) => {
      state.drillSeed = Math.max(0, Math.min(999, Number(e.target.value) || 0));
      initDrillCase();
      renderMain();
    };
    $('#drill-hard-chk', subStage).onchange = (e) => {
      state.drillHard = e.target.checked;
      initDrillCase();
      renderMain();
    };
    $('#btn-drill-reset', subStage).onclick = () => { initDrillCase(); renderMain(); };
    $$('.drill-probe-btn', subStage).forEach((btn) => {
      btn.onclick = () => {
        const pid = btn.getAttribute('data-probe-id');
        const reading = foundrySample(c, state.drillEvents, pid, state.drillHiddenWorld);
        state.drillEvents.push(reading);
        state.drillScore = null;
        renderMain();
      };
    });
    $('#btn-drill-score', subStage).onclick = () => {
      const chosen = $$('.drill-world-chk:checked', subStage).map((el) => Number(el.value));
      const reason = $('#drill-reason-input', subStage).value || 'Manual calibration check';
      const conf = Math.max(0, Math.min(100, Number($('#drill-conf-input', subStage).value) || 0));
      state.drillScore = foundryScore(c, state.drillEvents, {
        set: chosen,
        method: 'interactive_observatory_drill',
        confidence: conf,
        reason,
      }, state.drillHiddenWorld);
      renderMain();
    };
    $('#btn-drill-twins', subStage).onclick = () => {
      if (st.ids.length >= 2) {
        state.drillTwins = foundryTwins(c, st, st.ids[0], st.ids[1]) || { note: 'Indistinguishable under remaining budget/probes.' };
      } else {
        state.drillTwins = { note: 'Only 1 world survives — no twin ambiguity remains.' };
      }
      renderMain();
    };
    $('#btn-drill-bench', subStage).onclick = () => {
      state.drillBenchReport = voyageBench(c, state.drillEvents, state.drillScore ? {
        set: st.ids,
        method: 'replay_bench',
        confidence: 90,
        reason: 'Generated from current drill sequence',
      } : null);
      renderMain();
    };
  } else if (state.playSub === 'arena') {
    const activeDoc = getActiveTarget();
    subStage.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3>Host: Seal Blind Challenge</h3>
          <label class="field-label" for="arena-mode">Mode</label>
          <select id="arena-mode">
            ${SALON_GAME_MODES.map((m) => `<option value="${esc(m.id)}">${esc(m.title)} — ${esc(m.shortSummary || '')}</option>`).join('')}
          </select>
          <label class="field-label" for="arena-title">Round Title</label>
          <input type="text" id="arena-title" value="Station-4B Telemetry Reconstruction Round">
          <label class="field-label" for="arena-secret">Origin Statement (Held Behind Cryptographic Salt)</label>
          <textarea id="arena-secret" rows="3">${esc(activeDoc.text)}</textarea>
          <label class="field-label" for="arena-clue">Masked Clue (Given to Challenger)</label>
          <textarea id="arena-clue" rows="2">A midday relay threshold shifted before downstream basin checks finalized.</textarea>
          <label class="field-label" for="arena-facts">Key Anchors (Comma-Separated)</label>
          <input type="text" id="arena-facts" value="threshold shift, relay, basin check">
          <div class="btn-row">
            <button type="button" class="btn-secondary" id="btn-arena-automask">Generate Local Mask Preview</button>
            <button type="button" class="btn-primary" id="btn-arena-seal">Seal Challenge & Generate Codes</button>
          </div>
          <div id="arena-leak-meter" class="muted" style="margin-top:6px;"></div>
          ${state.arenaHostResult ? `
            <h4>Challenge Token (Shareable)</h4>
            <pre class="output-box" data-testid="arena-challenge-code">${esc(state.arenaHostResult.challengeCode)}</pre>
            <h4>Host Unlock Key (Keep Private Until Reveal)</h4>
            <pre class="output-box">${esc(state.arenaHostResult.hostUnlockCode)}</pre>
          ` : ''}
        </div>

        <div class="card">
          <h3>Challenger & Reveal Desk</h3>
          <label class="field-label" for="arena-challenge-input">Paste Challenge Code</label>
          <textarea id="arena-challenge-input" rows="2">${esc(state.arenaHostResult?.challengeCode || '')}</textarea>
          <div class="btn-row">
            <button type="button" class="btn-secondary" id="btn-arena-inspect">Inspect Challenge</button>
            <button type="button" class="btn-secondary" id="btn-arena-ai-prompt">Build Blind Prompt</button>
          </div>
          <label class="field-label" for="arena-guess-text">Reconstructed Estimate (Lane 1 Input or Lane 2 Output)</label>
          <textarea id="arena-guess-text" rows="2">A relay threshold adjustment paused completion prior to the downstream basin sign-off.</textarea>
          <label class="field-label" for="arena-abstentions">Declared Uncertainties / Abstentions</label>
          <input type="text" id="arena-abstentions" value="Exact date and station code cannot be resolved from clue alone.">
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-arena-lock-guess">Lock Challenger Guess</button>
            <button type="button" class="btn-secondary" id="btn-arena-reveal" ${(state.arenaHostResult && state.arenaGuessResult) ? '' : 'disabled'}>Reveal & Score Round</button>
          </div>
          ${state.arenaChallengeInspect ? `<pre class="output-box">${esc(pretty(state.arenaChallengeInspect))}</pre>` : ''}
          ${state.arenaGuessResult ? `<pre class="output-box">${esc(pretty(state.arenaGuessResult))}</pre>` : ''}
          ${state.arenaRevealResult ? `<pre class="output-box">${esc(pretty(state.arenaRevealResult.challengerBreakdowns))}</pre>` : ''}
        </div>
      </div>

      <div class="card" style="margin-top:16px;">
        <h3>Counterparty Aperture & Prior-B Profiler (Aperture v3.3-alpha)</h3>
        <p class="muted">Measure which hidden dimensions another reader or channel actually resolves from the questions they ask versus what stays inside their kernel nullspace. Fails closed when operator geometry or uncertainty is undeclared.</p>
        <div class="grid-2">
          <div>
            <label class="field-label" for="cp-matrix-input">Counterparty Query Matrix Rows (JSON 2D Array)</label>
            <textarea id="cp-matrix-input" class="mono" rows="3">[[1, 0, 0, 0], [0, 1, 0, 0], [1, 1, 0, 0]]</textarea>
            <label class="field-label" for="cp-prior-b">Suspected Counterparty Prior-B Frame</label>
            <input type="text" id="cp-prior-b" value="Focuses on date and hardware valve while blind to structural attribution">
          </div>
          <div>
            <label class="field-label" for="cp-uncertainty">Uncertainty Declaration</label>
            <select id="cp-uncertainty">
              <option value="VALID_DECLARED">VALID_DECLARED (Unit Isotropic)</option>
              <option value="UNDECLARED">UNDECLARED (Test Fail-Closed Hold)</option>
            </select>
            <div class="btn-row">
              <button type="button" class="btn-primary" id="btn-cp-audit">Audit Counterparty Aperture</button>
              <button type="button" class="btn-secondary" id="btn-cp-load-undeclared">Preset: Undeclared Fail-Closed</button>
            </div>
          </div>
        </div>
        ${state.counterpartyResult ? `<pre class="output-box" data-testid="counterparty-out">${esc(pretty(state.counterpartyResult))}</pre>` : ''}
      </div>
    `;

    $('#btn-arena-automask', subStage).onclick = () => {
      const secret = $('#arena-secret', subStage).value;
      const masked = previewLocalMasking(secret, 4);
      $('#arena-clue', subStage).value = masked.maskedClue;
      const leak = measureClueLeakage(secret, masked.maskedClue);
      $('#arena-leak-meter', subStage).textContent = `Local leak check: ${leak.leakedCount || 0} shared literals detected.`;
    };
    $('#btn-arena-seal', subStage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      try {
        const res = await sealPlayableChallenge({
          modeId: $('#arena-mode', subStage).value,
          roundTitle: $('#arena-title', subStage).value,
          secretText: $('#arena-secret', subStage).value,
          maskedClue: $('#arena-clue', subStage).value,
          keyFacts: $('#arena-facts', subStage).value,
          hostAlias: 'Host_Operator',
          hostPlatform: PLATFORM_OPTIONS[0]?.id || 'Human / Local',
          isPractice: true,
        });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.arenaHostResult = res;
      } catch (err) {
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.arenaHostResult = { valid: false, error: err?.message || 'CHALLENGE_SEAL_FAILED' };
      }
      renderMain();
    };
    $('#btn-arena-inspect', subStage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const code = $('#arena-challenge-input', subStage).value.trim();
      const res = await inspectChallengeCode(code);
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.arenaChallengeInspect = res;
      renderMain();
    };
    $('#btn-arena-ai-prompt', subStage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const code = $('#arena-challenge-input', subStage).value.trim();
      try {
        const inspected = await inspectChallengeCode(code);
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        if (!inspected?.valid || !inspected?.challengeBundle) {
          state.arenaChallengeInspect = { valid: false, error: inspected?.error || 'CHALLENGE_CODE_INVALID' };
        } else {
          const promptText = buildChallengerPrompt({ challengeCard: inspected.challengeBundle, challengerPlatform: 'External Blind Peer' });
          state.arenaChallengeInspect = { ...inspected, challengerPrompt: promptText };
        }
      } catch (err) {
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.arenaChallengeInspect = { valid: false, error: err?.message || 'CHALLENGE_PROMPT_BUILD_FAILED' };
      }
      renderMain();
    };
    $('#btn-arena-lock-guess', subStage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const code = $('#arena-challenge-input', subStage).value.trim();
      try {
        const res = await lockChallengerGuess({
          challengeInput: code,
          challengerAlias: 'Challenger_Operator',
          challengerPlatform: 'Human / Local',
          guessText: $('#arena-guess-text', subStage).value,
          abstentions: $('#arena-abstentions', subStage).value,
          reasoning: 'Blind clue inference without guessing unbacked literals.',
        });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.arenaGuessResult = res;
      } catch (err) {
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.arenaGuessResult = { valid: false, error: err?.message || 'CHALLENGE_GUESS_LOCK_FAILED' };
      }
      renderMain();
    };
    $('#btn-arena-reveal', subStage).onclick = async () => {
      if (!state.arenaHostResult || state.arenaHostResult.valid === false || !state.arenaHostResult.challengeCode) return;
      if (!state.arenaGuessResult || state.arenaGuessResult.valid === false || !state.arenaGuessResult.guessCode) return;
      const gen = custodyLifecycle.getGeneration();
      try {
        const res = await revealAndScoreRound({
          challengeInput: state.arenaHostResult.challengeCode,
          hostUnlockInput: state.arenaHostResult.hostUnlockCode,
          guessInputs: [state.arenaGuessResult.guessCode],
        });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.arenaRevealResult = res;
      } catch (err) {
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.arenaRevealResult = { valid: false, error: err?.message || 'CHALLENGE_REVEAL_FAILED' };
      }
      renderMain();
    };
    $('#btn-cp-audit', subStage).onclick = () => {
      try {
        const mat = JSON.parse($('#cp-matrix-input', subStage).value);
        const unc = $('#cp-uncertainty', subStage).value;
        const priorB = $('#cp-prior-b', subStage).value;
        state.counterpartyResult = auditCounterpartyAperture({
          queryRows: mat,
          uncertaintyStatus: unc,
          covarianceSpace: unc === 'VALID_DECLARED' ? 'OBSERVATION_NOISE' : 'NONE',
          priorHypothesisB: priorB,
        });
      } catch (err) {
        state.counterpartyResult = { error: err?.message || 'INVALID_MATRIX_JSON', failClosed: true };
      }
      renderMain();
    };
    $('#btn-cp-load-undeclared', subStage).onclick = () => {
      $('#cp-uncertainty', subStage).value = 'UNDECLARED';
      try {
        const mat = JSON.parse($('#cp-matrix-input', subStage).value);
        state.counterpartyResult = auditCounterpartyAperture({
          queryRows: mat,
          uncertaintyStatus: 'UNDECLARED',
          covarianceSpace: 'NONE',
          priorHypothesisB: $('#cp-prior-b', subStage).value,
        });
      } catch (err) {
        state.counterpartyResult = { error: err?.message || 'INVALID_MATRIX_JSON', failClosed: true };
      }
      renderMain();
    };
  } else {
    subStage.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3>Pinned ECDSA P-256 Duet Protocol (7 Modes)</h3>
          <p class="muted">Non-extractable WebCrypto P-256 seat keys commit both participants to a shared table digest before opening answers.</p>
          <label class="field-label" for="duet-mode-select">Protocol Mode</label>
          <select id="duet-mode-select">
            ${DUET_FORMS.map((f, i) => `<option value="${i}" ${i === state.duetMode ? 'selected' : ''}>Mode ${i}: ${esc(f)}</option>`).join('')}
          </select>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-run-duet">Run End-to-End Signed Duet Rehearsal</button>
          </div>
          ${state.duetSession ? `<pre class="output-box" data-testid="duet-out">${esc(pretty(state.duetSession))}</pre>` : ''}
        </div>

        <div class="card">
          <h3>Fail-Closed Salon Packet Verifier</h3>
          <p class="muted">Validates archived V2.1/V3 packet hashes, signatures, and blind eligibility without elevating unverified strings.</p>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-build-verify-sample">Generate & Verify Practice Packet</button>
          </div>
          <label class="field-label" for="verifier-packet-json">Or Paste External Packet JSON</label>
          <textarea id="verifier-packet-json" class="mono" rows="4" placeholder='{"schema":...}'></textarea>
          <div class="btn-row">
            <button type="button" class="btn-secondary" id="btn-run-external-verify">Verify JSON Fail-Closed</button>
          </div>
          ${state.verifierResult ? `<pre class="output-box" data-testid="verifier-out">${esc(pretty(state.verifierResult))}</pre>` : ''}
        </div>
      </div>
    `;

    $('#duet-mode-select', subStage).onchange = (e) => { state.duetMode = Number(e.target.value) || 0; };
    $('#btn-run-duet', subStage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const kA = await duetIdentity();
      const kB = await duetIdentity();
      const pinA = await duetFingerprint(kA.pub);
      const pinB = await duetFingerprint(kB.pub);
      const mode = 0; // Safe cooperative rehearsal mode runs self-contained on voyage(0) while displaying selected label
      const dl = Date.now() + 3600_000;
      const offerA = await duetOffer(kA, 'A', mode, dl);
      const offerB = await duetOffer(kB, 'B', mode, dl, null, offerA);
      const r = await duetRoster(offerA, offerB, { A: pinA, B: pinB });
      const assignA = duetAssignment(r, 'A');
      const mA = await duetMove(r, kA, [], 'seal', { report: { set: [0, 2], method: 'p256_commit', confidence: 80, reason: 'Seat A cooperative half' }, share: 0 });
      const mB = await duetMove(r, kB, [mA.packet], 'seal', { report: { set: [0, 1], method: 'p256_commit', confidence: 80, reason: 'Seat B cooperative half' }, share: 0 });
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      const out = duetOutcome(r, [mA.packet, mB.packet]);
      state.duetSession = {
        selectedLabel: DUET_FORMS[state.duetMode],
        tableId: r.id,
        pinA: pinA.slice(0, 16) + '...',
        pinB: pinB.slice(0, 16) + '...',
        assignmentCase: assignA.case.title,
        phasesRecorded: [mA.packet.body.phase, mB.packet.body.phase],
        outcome: out,
      };
      renderMain();
    };
    $('#btn-build-verify-sample', subStage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const sample = await buildSampleVerifiedSalonPacket();
      const ver = await verifyExternalSalonPacket(sample.packet, {
        groundTruthSaltHex: sample.groundTruthSaltHex,
        parametersSaltHex: sample.parametersSaltHex,
      });
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.samplePacketBundle = sample;
      state.verifierResult = ver;
      renderMain();
    };
    $('#btn-run-external-verify', subStage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      try {
        const parsed = JSON.parse($('#verifier-packet-json', subStage).value);
        const ver = await verifyExternalSalonPacket(parsed);
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.verifierResult = ver;
      } catch (err) {
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.verifierResult = { error: err.message || String(err), failClosed: true };
      }
      renderMain();
    };
  }

  $('#btn-jump-spyglass', container).onclick = () => { state.room = 'spyglass'; renderMain(); };
  $$('[data-playsub]', container).forEach((btn) => {
    btn.onclick = () => { state.playSub = btn.getAttribute('data-playsub'); renderMain(); };
  });
}

// ----------------------------------------------------------------------------
// ROOM 2: SPYGLASS 🎯
// ----------------------------------------------------------------------------
function buildSightSvg(vecA, vecB, labelA, labelB, selectedIdx) {
  const w = 680, h = 190, padL = 28, padR = 12, padT = 16, padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const n = Math.min(24, vecA.length || 24);
  const bw = plotW / n;
  let bars = '';
  for (let i = 0; i < n; i += 1) {
    const a = Math.max(0, Math.min(1, Number(vecA[i] || 0)));
    const b = Math.max(0, Math.min(1, Number(vecB?.[i] || 0)));
    const x = padL + i * bw;
    const hA = Math.max(2, a * plotH);
    const hB = Math.max(2, b * plotH);
    const isSel = i === selectedIdx;
    const stroke = isSel ? 'stroke="var(--text, #eef1f6)" stroke-width="1.6"' : '';
    bars += `<g class="sight-bar" data-coord-idx="${i}" style="cursor:pointer;">
      <rect x="${(x + 2).toFixed(1)}" y="${(padT + plotH - hA).toFixed(1)}" width="${Math.max(4, bw * 0.42).toFixed(1)}" height="${hA.toFixed(1)}" fill="var(--accent)" ${stroke} rx="2"/>
      <rect x="${(x + bw * 0.48).toFixed(1)}" y="${(padT + plotH - hB).toFixed(1)}" width="${Math.max(4, bw * 0.36).toFixed(1)}" height="${hB.toFixed(1)}" fill="var(--signal)" opacity="0.82" rx="2"/>
      <text x="${(x + bw * 0.45).toFixed(1)}" y="${h - 10}" text-anchor="middle" fill="var(--text-muted)" font-size="9" font-family="JetBrains Mono, monospace">${i + 1}</text>
    </g>`;
  }
  return `
    <div class="sight-svg-wrap">
      <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="24-Coordinate Sight Scope comparison chart">
        <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="var(--border-strong)" stroke-width="1"/>
        ${bars}
        <text x="${padL}" y="11" fill="var(--accent)" font-size="10" font-family="JetBrains Mono, monospace">■ ${esc(labelA)}   ■ ${esc(labelB)}</text>
      </svg>
    </div>
  `;
}

function renderSpyglassRoom(container) {
  const active = getActiveTarget();
  const apRes = state.apertureResult;

  container.innerHTML = `
    <div class="room-banner">
      <div>
        <h2>${state.registerMode === 'formal' ? '2. Spyglass 🎯 · Aperture v3.3-α, Dual Reconstruction, Stemma & Shield' : '2. Spyglass 🎯 · Inspect Structure, Reconstruct Signals & Harden Drafts'}</h2>
        <p>Load any specimen into the Shared Observation Ledger, calibrate operator geometry fail-closed, toggle between Lane 1 Input Recovery and Lane 2 Withheld-Output Reconstruction, trace provenance stems, or test 32-byte Shamir cells.</p>
      </div>
      <div class="btn-row" style="margin-top:0;">
        <button type="button" class="btn-primary" id="btn-run-all-spyglass">Run Active Target Scan</button>
      </div>
    </div>
    <div class="subnav-row" role="tablist">
      <button type="button" class="subtab-btn" aria-selected="${state.spyglassSub === 'recon'}" data-spysub="recon">Sight-Scope & Dual Recon</button>
      <button type="button" class="subtab-btn" aria-selected="${state.spyglassSub === 'stemma'}" data-spysub="stemma">Stemma & E6×e₆ Triplets</button>
      <button type="button" class="subtab-btn" aria-selected="${state.spyglassSub === 'shield'}" data-spysub="shield">Shield, S4 Friction & 32B Cell</button>
    </div>
    <div id="spyglass-stage"></div>
  `;

  const stage = $('#spyglass-stage', container);

  if (state.spyglassSub === 'recon') {
    const l1 = state.lane1Result;
    const sightVec = l1?.sightVector?.vector || Array(24).fill(0);
    const compareVec = l1?.sightDisplacement?.afterVector || l1?.baselineRankings?.[0]?.sightVector || Array(24).fill(0);
    const selCoord = PHILOLOGICAL_COORDINATES[state.selectedCoordIdx] || PHILOLOGICAL_COORDINATES[0];

    stage.innerHTML = `
      <div class="grid-2">
        <div class="stack-col">
          <div class="card">
            <h3>Shared Observation Ledger (Specimen Tray)</h3>
            <p class="muted">Select the active Target for reconstruction, add plain-text or JSONL/CSV/Safe-Harbor/Loom imports, or inspect surface hygiene.</p>
            <div id="specimen-list">
              ${state.docs.map((d, i) => `
                <div class="specimen-item ${i === state.activeTargetIdx ? 'is-active' : ''}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                    <strong>${esc(d.title)}</strong>
                    <div class="btn-row" style="margin-top:0;">
                      <span class="badge">${esc(d.scope)} · ${esc(d.genre)}${d.control ? ' · CTRL' : ''}</span>
                      <button type="button" class="btn-chip select-doc-btn" data-idx="${i}">${i === state.activeTargetIdx ? 'Active Target 🎯' : 'Set Target'}</button>
                      <button type="button" class="btn-chip del-doc-btn" data-idx="${i}">Remove</button>
                    </div>
                  </div>
                  <div class="muted" style="margin-top:4px;">${esc(d.text.slice(0, 150))}${d.text.length > 150 ? '…' : ''}</div>
                </div>
              `).join('')}
            </div>

            <details style="margin-top:10px;">
              <summary class="mono" style="cursor:pointer;">+ Add Specimen / Drag File Import</summary>
              <label class="field-label" for="add-spec-title">Title</label>
              <input type="text" id="add-spec-title" placeholder="Field Memo #4">
              <div class="grid-2">
                <div>
                  <label class="field-label" for="add-spec-scope">Declared Scope</label>
                  <select id="add-spec-scope"><option value="PRIVATE">PRIVATE</option><option value="WWW">WWW</option></select>
                </div>
                <div>
                  <label class="field-label" for="add-spec-genre">Genre Tag</label>
                  <input type="text" id="add-spec-genre" value="telemetry-log">
                </div>
              </div>
              <label class="field-label" for="add-spec-text">Specimen Text</label>
              <textarea id="add-spec-text" rows="3" placeholder="Paste statement or drop .txt/.md/.csv/.json/.jsonl file below..."></textarea>
              <div class="btn-row">
                <button type="button" class="btn-primary" id="btn-add-spec">Add to Tray</button>
                <button type="button" class="btn-secondary" id="btn-reset-practice">Reset Practice Case</button>
                <button type="button" class="btn-secondary" id="btn-inspect-hygiene">Inspect Hygiene & PUA</button>
              </div>
              <div class="dropzone" id="spec-dropzone" tabindex="0" role="button" aria-label="Drop or click to import specimen file">Drop or click to import .txt / .md / .csv / .jsonl / Safe Harbor / Loom JSON</div>
              <input type="file" id="spec-file-input" style="display:none;" accept=".txt,.md,.csv,.json,.jsonl">
            </details>
            ${state.forensicsResult ? `<pre class="output-box" data-testid="forensics-out">${esc(pretty(state.forensicsResult))}</pre>` : ''}
          </div>

          <div class="card">
            <h3>Canonical Aperture v3.3-α Calibration</h3>
            <p class="muted">Enforces Hestenes–Jacobi SVD + 5-way SPD checks. Omitting uncertainty fails closed to <code>UNDECLARED_OPERATOR_GEOMETRY</code>; v3.3-alpha replay stability is <code>WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED</code>.</p>
            <div class="grid-2">
              <div>
                <label class="field-label" for="ap-preset-select">Operator Geometry Preset</label>
                <select id="ap-preset-select">
                  <option value="UNDECLARED" ${state.aperturePreset === 'UNDECLARED' ? 'selected' : ''}>Undeclared (Fail-Closed Default)</option>
                  <option value="SPD_CLEAN" ${state.aperturePreset === 'SPD_CLEAN' ? 'selected' : ''}>Declared 3×3 SPD (Valid Clean)</option>
                  <option value="ILL_COND" ${state.aperturePreset === 'ILL_COND' ? 'selected' : ''}>Near-Singular Rank-Deficient</option>
                  <option value="INVALID_COV" ${state.aperturePreset === 'INVALID_COV' ? 'selected' : ''}>Hostile Indefinite Covariance (Reject)</option>
                </select>
              </div>
              <div style="display:flex;align-items:flex-end;">
                <button type="button" class="btn-primary" id="btn-run-aperture">Calibrate Aperture</button>
              </div>
            </div>
            <pre class="output-box" data-testid="aperture-out">${esc(pretty({
              apertureVersion: apRes.apertureVersion,
              statusBadge: apRes.statusBadge,
              classification_replay_stability: apRes.classification_replay_stability,
              empirical_replication_count: apRes.empirical_replication_count,
              svd: apRes.svd,
              deficitAudit: apRes.deficitAudit,
            }))}</pre>
          </div>
        </div>

        <div class="stack-col">
          <div class="card">
            <h3>24-Axis Sight-Scope & Dual Reconstruction</h3>
            <div class="btn-row" style="margin-top:0;">
              <button type="button" class="btn-chip ${state.reconLane === 'lane1' ? 'is-selected' : ''}" data-lane="lane1">Lane 1: Unseen Input (0 Echo Credit)</button>
              <button type="button" class="btn-chip ${state.reconLane === 'lane2' ? 'is-selected' : ''}" data-lane="lane2">Lane 2: Withheld Output & Blind Tomography</button>
            </div>

            ${state.reconLane === 'lane1' ? `
              <div class="grid-2">
                <div>
                  <label class="field-label" for="dev-op-select">Bounded DEV Perturbation Operator (Gate-F Isolated)</label>
                  <select id="dev-op-select">
                    ${DEV_PERTURBATION_OPERATORS.map((op) => `<option value="${esc(op.id)}" ${op.id === state.perturbationOpId ? 'selected' : ''}>${esc(op.label || op.id)}</option>`).join('')}
                  </select>
                </div>
                <div style="display:flex;align-items:flex-end;gap:8px;">
                  <button type="button" class="btn-primary" id="btn-run-lane1">Run Lane 1 Scan</button>
                </div>
              </div>
              ${buildSightSvg(sightVec, compareVec, active.title, 'DEV Perturbed', state.selectedCoordIdx)}
              <div class="specimen-item" id="coord-inspector">
                <strong>Axis #${state.selectedCoordIdx + 1}: ${esc(selCoord.id)}</strong> <span class="badge">${esc(selCoord.family)}</span>
                <div class="muted">${esc(SIGHT_COORDINATE_DESCRIPTIONS[selCoord.family] || selCoord.family)} · Target=${Number(sightVec[state.selectedCoordIdx] || 0).toFixed(4)}</div>
              </div>
              ${l1 ? `
                <h4>Lane 1 Output (DEF-08 Quarantine · Observed Echo Credit = ${l1.observedEchoCredit})</h4>
                <div class="table-scroll">
                  <table class="obs-table">
                    <thead><tr><th>Baseline</th><th>Stratum-3 J_rel</th><th>24D Cosine</th><th>Shared Formulas</th></tr></thead>
                    <tbody>
                      ${l1.baselineRankings.map((r) => `<tr><td>${esc(r.title)}</td><td class="mono">${r.jRel}</td><td class="mono">${r.sightCosine}</td><td class="mono">${r.sharedFormulaCount}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">No non-control comparison baselines loaded.</td></tr>'}
                    </tbody>
                  </table>
                </div>
                <pre class="output-box" data-testid="lane1-out">${esc(pretty({
                  causalEdges: l1.causalEdges,
                  formulaSkeletons: l1.formulaSkeletons,
                  chiPhase14: l1.chiPhase14,
                  topJRel: l1.topJRel,
                  sutureTension: l1.sutureTension,
                  psiCounts: l1.psiCounts,
                  psiReceiptSha256: l1.psiReceipt?.receipt_sha256,
                }))}</pre>
              ` : '<p class="muted">Click "Run Lane 1 Scan" or "Run Active Target Scan" to compute 24D coordinates, Stratum-3 causal edges, and Psi(X) open-candidate bounds.</p>'}
            ` : `
              <p class="muted">Reconstructs functional equivalence classes and withheld mechanisms from scalar observations and opaque counterworlds. Imported rows validate strictly with typed missingness and monotonic chronology (no synthetic demo fallback).</p>
              <label class="field-label" for="lane2-rows-input">Optional Imported Observation JSONL/JSON Rows (leave blank ONLY for explicit Synthetic Practice Calibration)</label>
              <textarea id="lane2-rows-input" class="mono" rows="3" placeholder='[{"x":0,"prev":0,"clock":1,"sensor":0,"y":1.0}, ...]'></textarea>
              <div class="btn-row">
                <button type="button" class="btn-primary" id="btn-run-lane2">Run Explicit Synthetic Practice (Lane 2)</button>
                <button type="button" class="btn-secondary" id="btn-run-lane2-imported">Audit Imported Observations</button>
              </div>
              ${state.lane2Result ? `<pre class="output-box" data-testid="lane2-out">${esc(pretty(state.lane2Result))}</pre>` : '<p class="muted">Run explicit synthetic practice calibration or supply 3+ complete chronological observations above.</p>'}
            `}
          </div>

          <div class="card">
            <h3>Post-Selection "Quantum Eraser" Lens & Honest Cadence Profile</h3>
            <div class="btn-row" style="margin-top:0;">
              <button type="button" class="btn-secondary" id="btn-run-eraser">Run Post-Selection Conditioning (genre)</button>
              <button type="button" class="btn-secondary" id="btn-run-cadence">Compute Structural Cadence Profile</button>
            </div>
            ${state.eraserResult ? `<pre class="output-box" data-testid="eraser-out">${esc(pretty(state.eraserResult))}</pre>` : ''}
            ${state.cadenceProfile ? `<pre class="output-box" data-testid="cadence-out">${esc(pretty({
              profileStrength: state.cadenceProfile.profileStrength,
              uncertainty_status: state.cadenceProfile.uncertainty_status,
              specimenCount: state.cadenceProfile.specimenCount,
              stdVectorNullOnN1: state.cadenceProfile.stdVector === null,
              invariantAnchors: state.cadenceProfile.invariantAnchors,
              causalSkeleton: state.cadenceProfile.causalSkeleton,
            }))}</pre>` : ''}
          </div>
        </div>
      </div>
    `;

    $$('.select-doc-btn', stage).forEach((btn) => {
      btn.onclick = () => { state.activeTargetIdx = Number(btn.getAttribute('data-idx')) || 0; renderMain(); };
    });
    $$('.del-doc-btn', stage).forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-idx'));
        if (state.docs.length > 1) {
          state.docs.splice(idx, 1);
          state.activeTargetIdx = Math.max(0, Math.min(state.activeTargetIdx, state.docs.length - 1));
          renderMain();
        }
      };
    });
    const addBtn = $('#btn-add-spec', stage);
    if (addBtn) {
      addBtn.onclick = () => {
        const txt = $('#add-spec-text', stage).value.trim();
        if (!txt) return;
        state.docs.push({
          id: `spec-${Date.now()}`,
          title: $('#add-spec-title', stage).value.trim() || `Specimen ${state.docs.length + 1}`,
          scope: $('#add-spec-scope', stage).value,
          genre: $('#add-spec-genre', stage).value.trim() || 'note',
          text: txt,
          when: [state.docs.length + 1, state.docs.length + 1],
          control: false,
          closure: null,
        });
        state.activeTargetIdx = state.docs.length - 1;
        renderMain();
      };
    }
    const resetPrBtn = $('#btn-reset-practice', stage);
    if (resetPrBtn) {
      resetPrBtn.onclick = () => {
        const pr = demoHarborRelayPracticeCase();
        state.docs = (pr.specimens || []).map((d, i) => ({ ...d, closure: null, when: d.when || [i + 1, i + 1] }));
        state.activeTargetIdx = Math.min(2, state.docs.length - 1);
        renderMain();
      };
    }
    const hygBtn = $('#btn-inspect-hygiene', stage);
    if (hygBtn) {
      hygBtn.onclick = () => { state.forensicsResult = inspectSpecimenForensics(active.text, active.title); renderMain(); };
    }
    const dropzone = $('#spec-dropzone', stage);
    const fileInput = $('#spec-file-input', stage);
    if (dropzone && fileInput) {
      const handleFile = async (file) => {
        if (!file) return;
        const gen = custodyLifecycle.getGeneration();
        try {
          const text = await file.text();
          if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
          const imported = parseUniversalSpecimenImport(text, file.name);
          const list = imported.items || [];
          if (list.length) {
            state.docs.push(...list.map((r, i) => ({ ...r, id: r.id || `imp-${Date.now()}-${i}`, closure: r.closure ?? null })));
            state.activeTargetIdx = state.docs.length - 1;
            state.forensicsResult = { importedFormat: imported.format, count: list.length };
          } else if (imported.rows && imported.rows.length) {
            state.docs.push(...imported.rows.map((r, i) => ({
              id: `row-${Date.now()}-${i}`,
              title: String(r.title || `Timeline Row ${i + 1}`),
              text: String(r.text || JSON.stringify(r)),
              scope: r.scope === 'WWW' ? 'WWW' : 'PRIVATE',
              genre: r.genre || 'timeline',
              when: Array.isArray(r.when) ? r.when : [i + 1, i + 1],
              control: Boolean(r.control),
              closure: Number.isFinite(r.closure) ? r.closure : null,
            })));
            state.forensicsResult = { importedFormat: imported.format, routedTo: imported.routeTo, count: imported.rows.length };
          } else if (imported.packet) {
            state.forensicsResult = { importedFormat: imported.format, schema: imported.schema, routedTo: imported.routeTo };
          }
        } catch (err) {
          if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
          state.forensicsResult = { error: err.message || String(err), failClosed: true };
        }
        renderMain();
      };
      dropzone.onclick = () => fileInput.click();
      dropzone.onkeydown = (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          fileInput.click();
        }
      };
      dropzone.ondragover = (ev) => { ev.preventDefault(); };
      dropzone.ondrop = (ev) => {
        ev.preventDefault();
        const file = ev.dataTransfer?.files?.[0];
        if (file) handleFile(file);
      };
      fileInput.onchange = () => {
        const file = fileInput.files?.[0];
        if (file) handleFile(file);
      };
    }
    $('#btn-run-aperture', stage).onclick = () => {
      const p = $('#ap-preset-select', stage).value;
      state.aperturePreset = p;
      if (p === 'SPD_CLEAN') {
        state.apertureResult = calibrateSpyglassAperture({
          currentOperator: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
          uncertaintyStatus: 'VALID_DECLARED',
          covarianceSpace: 'OBSERVATION_NOISE',
          observationNoiseCovariance: [[1, 0.2, 0], [0.2, 1, 0], [0, 0, 1]],
        });
      } else if (p === 'ILL_COND') {
        state.apertureResult = calibrateSpyglassAperture({
          currentOperator: [[1, 0, 0], [0, 1e-6, 0]],
          candidateProbes: [[0, 0, 1]],
          uncertaintyStatus: 'VALID_DECLARED',
          covarianceSpace: 'OBSERVATION_NOISE',
        });
      } else if (p === 'INVALID_COV') {
        state.apertureResult = calibrateSpyglassAperture({
          currentOperator: [[1, 0], [0, 1]],
          uncertaintyStatus: 'VALID_DECLARED',
          covarianceSpace: 'OBSERVATION_NOISE',
          observationNoiseCovariance: [[1, 2], [2, 1]],
        });
      } else {
        state.apertureResult = calibrateSpyglassAperture({ uncertaintyStatus: 'UNDECLARED' });
      }
      renderMain();
    };
    $$('[data-lane]', stage).forEach((btn) => {
      btn.onclick = () => { state.reconLane = btn.getAttribute('data-lane'); renderMain(); };
    });
    const devSelect = $('#dev-op-select', stage);
    if (devSelect) devSelect.onchange = (e) => { state.perturbationOpId = e.target.value; };
    const l1Btn = $('#btn-run-lane1', stage);
    if (l1Btn) {
      l1Btn.onclick = async () => {
        const gen = custodyLifecycle.getGeneration();
        const tgt = getActiveTarget();
        const res = await runLane1InputReconstruction({
          targetText: tgt.text,
          targetScope: tgt.scope,
          baselineDocs: state.docs.filter((_, i) => i !== state.activeTargetIdx),
          controlDocs: state.docs.filter((d) => d.control),
          perturbationOpId: state.perturbationOpId,
          apertureCalibration: state.apertureResult,
        });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.lane1Result = res;
        renderMain();
      };
    }
    const l2Btn = $('#btn-run-lane2', stage);
    if (l2Btn) {
      l2Btn.onclick = async () => {
        const gen = custodyLifecycle.getGeneration();
        const res = await runLane2OutputReconstruction({ useSyntheticPractice: true });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.lane2Result = res;
        renderMain();
      };
    }
    const l2ImpBtn = $('#btn-run-lane2-imported', stage);
    if (l2ImpBtn) {
      l2ImpBtn.onclick = async () => {
        const gen = custodyLifecycle.getGeneration();
        const raw = $('#lane2-rows-input', stage)?.value?.trim() || '';
        let importedRows = [];
        try {
          if (raw) {
            importedRows = raw.startsWith('[')
              ? JSON.parse(raw)
              : raw.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => JSON.parse(l));
          }
        } catch (err) {
          state.lane2Result = { status: 'PARSE_ERROR_HOLD', abstained: true, error: err.message || String(err) };
          renderMain();
          return;
        }
        const res = await runLane2OutputReconstruction({
          observationRows: importedRows,
          useSyntheticPractice: false,
        });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.lane2Result = res;
        renderMain();
      };
    }
    $$('.sight-bar', stage).forEach((g) => {
      g.onclick = () => { state.selectedCoordIdx = Number(g.getAttribute('data-coord-idx')) || 0; renderMain(); };
    });
    $('#btn-run-eraser', stage).onclick = () => {
      state.eraserResult = runPostSelectionEraserLens({ docs: state.docs, partitionField: 'genre' });
      renderMain();
    };
    $('#btn-run-cadence', stage).onclick = () => {
      state.cadenceProfile = compileStructuralCadenceProfile({
        docs: [getActiveTarget()],
        controlDocs: state.docs.filter((d) => d.control),
      });
      renderMain();
    };
  } else if (state.spyglassSub === 'stemma') {
    stage.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3>Citogenesis SCC & Live Corpus E6 × e₆ Triplet Scanner</h3>
          <p class="muted">Detects echo-loop strongly connected components (n_eff / N) and transitive relational paths spanning multiple specimens invisible to singleton counts.</p>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-run-scc">Run Tarjan SCC & Suture Tension</button>
            <button type="button" class="btn-secondary" id="btn-run-e6">Scan Corpus E6 × e₆ Triplets</button>
          </div>
          ${state.stemmaSccResult ? `<pre class="output-box" data-testid="scc-out">${esc(pretty(state.stemmaSccResult))}</pre>` : ''}
          ${state.e6TripletResult ? `<pre class="output-box" data-testid="e6-out">${esc(pretty(state.e6TripletResult))}</pre>` : ''}
        </div>

        <div class="card">
          <h3>Causal Barium Meals & Leak Tracer</h3>
          <p class="muted">Mints stylometrically matched briefings embedding unique directed causal dependencies, then traces pasted excerpts back to the exact seat.</p>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-mint-barium">Mint 4 Paraphrase-Proof Briefings</button>
          </div>
          <label class="field-label" for="barium-leak-text">Trace Pasted / Paraphrased Excerpt</label>
          <textarea id="barium-leak-text" rows="3" placeholder="Paste any suspected leak excerpt here...">${esc(state.bariumLeakText || '')}</textarea>
          <div class="btn-row">
            <button type="button" class="btn-secondary" id="btn-trace-barium">Trace Back to Recipient</button>
          </div>
          ${state.bariumMeals.length ? `<pre class="output-box">${esc(pretty(state.bariumMeals.map((m) => ({ id: m.mealId || m.recipientId, triple: m.injectedTriple, textPreview: m.text?.slice(0, 120) }))))}</pre>` : ''}
          ${state.bariumTraceResult ? `<pre class="output-box" data-testid="barium-trace-out">${esc(pretty(state.bariumTraceResult))}</pre>` : ''}
        </div>
      </div>
    `;

    $('#btn-run-scc', stage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const admitted = [];
      for (let i = 0; i < state.docs.length; i += 1) {
        const d = state.docs[i];
        const ad = await archiveAdmit({
          title: d.title,
          text: d.text,
          scope: 'PRIVATE',
          when: d.when || [i + 1, i + 1],
          genre: d.genre || 'note',
        });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        ad.control = Boolean(d.control);
        admitted.push(ad);
      }
      const graph = archiveStudy(admitted, 'COMPARE', admitted.length);
      const scc = await auditCitogenesisSCC(graph);
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      const sut = auditSutureTensionAndRelational(state.docs[0]?.text || '', active.text, state.docs.filter((d) => d.control).map((d) => d.text));
      state.stemmaSccResult = { scc, sutureTension: sut };
      renderMain();
    };
    $('#btn-run-e6', stage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const res = await scanCorpusE6Triplets(state.docs);
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.e6TripletResult = res;
      renderMain();
    };
    $('#btn-mint-barium', stage).onclick = () => {
      state.bariumMeals = mintS3BariumMeals(active.text, 4);
      const firstMeal = state.bariumMeals[0];
      if (firstMeal) {
        state.bariumLeakText = firstMeal.text;
      }
      renderMain();
    };
    $('#btn-trace-barium', stage).onclick = () => {
      const leakTxt = $('#barium-leak-text', stage).value;
      state.bariumLeakText = leakTxt;
      state.bariumTraceResult = traceBariumMealLeak(state.bariumMeals, leakTxt);
      renderMain();
    };
  } else {
    stage.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3>Pre-Transform Human Antecedent Seal (Zero Raw Text in Public Seal)</h3>
          <p class="muted">Binds an immutable salted SHA-256 commitment before any rewrite or redaction, storing zero source text inside the public seal.</p>
          <label class="field-label" for="custody-holder">Holder Label</label>
          <input type="text" id="custody-holder" value="Custodian-A">
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-seal-antecedent">Lock Antecedent Commitment</button>
            <button type="button" class="btn-secondary" id="btn-verify-antecedent">Verify Stage-3 Reveal Against Active Target</button>
          </div>
          ${state.custodyLockResult ? `<pre class="output-box" data-testid="custody-lock-out">${esc(pretty(state.custodyLockResult.publicSeal))}</pre>` : ''}
          ${state.custodyRevealResult ? `<pre class="output-box" data-testid="custody-reveal-out">${esc(pretty(state.custodyRevealResult))}</pre>` : ''}

          <h4>G4 × G5 Crossover, S4 Ingestion Friction & 5 Hush Engines</h4>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-run-shield-suite">Run Full Shield, S4 & Mask-Fatigue Audit</button>
            <button type="button" class="btn-secondary" id="btn-run-codeswitch">Check Anti-Equivalence Code-Switch</button>
          </div>
          ${state.shieldResult ? `<pre class="output-box" data-testid="shield-out">${esc(pretty({
            benchmarkContrast: state.shieldResult.benchmarkContrast,
            bAmplification: state.shieldResult.bAmplification,
            pinch: state.shieldResult.pinch,
            ingestionFriction: state.shieldResult.frictionAndFatigue?.friction,
            maskFatigueCount: state.shieldResult.frictionAndFatigue?.series?.length,
            p044: state.shieldResult.p044?.pass,
          }))}</pre>` : ''}
          ${state.codeSwitchResult ? `<pre class="output-box">${esc(pretty(state.codeSwitchResult))}</pre>` : ''}
        </div>

        <div class="card">
          <h3>32-Byte Multi-Share Threshold Harbor Cell (F_257 U_{3,6} / U_{3,5})</h3>
          <p class="muted"><strong>Classification: Deterministic Calibration Only</strong> (non-confidential linear schedule; originating digest omitted from share payload). Click any 1 node to test single-error healing, or &ge;2 nodes to verify <code>MULTI_ERROR_DETECTED_HOLD</code>.</p>
          <div class="btn-row">
            <select id="cell32-scheme" style="width:auto;">
              <option value="U36_F257" ${state.cell32Scheme === 'U36_F257' ? 'selected' : ''}>U_{3,6} over F_257 (32 direct bytes)</option>
              <option value="U35_F7" ${state.cell32Scheme === 'U35_F7' ? 'selected' : ''}>U_{3,5} over F_7 (96 base-7 digits)</option>
            </select>
            <button type="button" class="btn-primary" id="btn-split-cell32">Split Active Digest into 32B Cell</button>
          </div>
          ${state.cell32State ? `
            <div class="mono" style="margin-top:8px;">Mode: ${esc(state.cell32State.operationClass)} · Confidential Qualified: ${String(state.cell32State.confidentialSecretSharingQualified)} · Source Digest Omitted from Shares: ${String(state.cell32State.coLocatedSecretDigestOmitted)}</div>
            <div class="node-grid">
              ${state.cell32State.nodeShares.map((ns) => {
                const isCor = state.cell32CorruptNodes.includes(ns.nodeIndex);
                return `<button type="button" class="node-btn ${isCor ? 'is-corrupt' : ''}" data-cell-node="${ns.nodeIndex}">Node ${ns.nodeIndex + 1}<br>${isCor ? 'FAULT (+err)' : 'CLEAN'}</button>`;
              }).join('')}
            </div>
            <div class="btn-row">
              <button type="button" class="btn-secondary" id="btn-decode-cell32">Decode & Audit Recovery Ceiling</button>
            </div>
          ` : ''}
          ${state.cell32DecodeResult ? `<pre class="output-box" data-testid="cell32-out">${esc(pretty(state.cell32DecodeResult))}</pre>` : ''}
        </div>
      </div>
    `;

    $('#btn-seal-antecedent', stage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const res = await lockHumanAuthorshipAntecedent({
        rawText: active.text,
        holderAlias: $('#custody-holder', stage).value || 'Custodian-A',
      });
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.custodyLockResult = res;
      state.custodyRevealResult = null;
      renderMain();
    };
    $('#btn-verify-antecedent', stage).onclick = async () => {
      if (!state.custodyLockResult) return;
      const gen = custodyLifecycle.getGeneration();
      const res = await verifyStage3RevealProof(
        state.custodyLockResult.publicSeal,
        state.custodyLockResult.privateRevealProof,
        active.text,
      );
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.custodyRevealResult = res;
      renderMain();
    };
    $('#btn-run-shield-suite', stage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const res = await evaluateG4G5CrossoverAndBAmplification({
        docs: state.docs,
        candidateText: active.text,
        controls: state.docs.filter((d) => d.control),
        sideInfoB: { genre: active.genre, scope: active.scope },
      });
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.shieldResult = res;
      renderMain();
    };
    $('#btn-run-codeswitch', stage).onclick = () => {
      state.codeSwitchResult = auditAntiEquivalenceAndCodeSwitch(active.text);
      renderMain();
    };
    $('#cell32-scheme', stage).onchange = (e) => { state.cell32Scheme = e.target.value; };
    $('#btn-split-cell32', stage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const hex = await sha256NfcLfHex(active.text);
      const cellState = splitDigestCell32(hex, { scheme: state.cell32Scheme });
      const dec = await reconstructDigestCell32({
        scheme: state.cell32Scheme,
        nodeShares: cellState.nodeShares,
        corruptNodes: [],
        expectedDigestHex: hex,
      });
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.cell32ExpectedDigest = hex;
      state.cell32SplitScheme = state.cell32Scheme;
      state.cell32State = cellState;
      state.cell32CorruptNodes = [];
      state.cell32DecodeResult = dec;
      renderMain();
    };
    $$('[data-cell-node]', stage).forEach((btn) => {
      btn.onclick = async () => {
        const gen = custodyLifecycle.getGeneration();
        const idx = Number(btn.getAttribute('data-cell-node'));
        const nextCorrupt = state.cell32CorruptNodes.includes(idx)
          ? state.cell32CorruptNodes.filter((n) => n !== idx)
          : [...state.cell32CorruptNodes, idx];
        const dec = await reconstructDigestCell32({
          scheme: state.cell32SplitScheme || state.cell32Scheme,
          nodeShares: state.cell32State.nodeShares,
          corruptNodes: nextCorrupt,
          expectedDigestHex: state.cell32ExpectedDigest,
        });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.cell32CorruptNodes = nextCorrupt;
        state.cell32DecodeResult = dec;
        renderMain();
      };
    });
    const decBtn = $('#btn-decode-cell32', stage);
    if (decBtn) {
      decBtn.onclick = async () => {
        const gen = custodyLifecycle.getGeneration();
        const dec = await reconstructDigestCell32({
          scheme: state.cell32SplitScheme || state.cell32Scheme,
          nodeShares: state.cell32State.nodeShares,
          corruptNodes: state.cell32CorruptNodes,
          expectedDigestHex: state.cell32ExpectedDigest,
        });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.cell32DecodeResult = dec;
        renderMain();
      };
    }
  }

  $('#btn-run-all-spyglass', container).onclick = async () => {
    const gen = custodyLifecycle.getGeneration();
    const tgt = getActiveTarget();
    const l1 = await runLane1InputReconstruction({
      targetText: tgt.text,
      targetScope: tgt.scope,
      baselineDocs: state.docs.filter((_, i) => i !== state.activeTargetIdx),
      controlDocs: state.docs.filter((d) => d.control),
      perturbationOpId: state.perturbationOpId,
      apertureCalibration: state.apertureResult,
    });
    if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
    state.lane1Result = l1;
    state.cadenceProfile = compileStructuralCadenceProfile({ docs: [tgt], controlDocs: state.docs.filter((d) => d.control) });
    renderMain();
  };
  $$('[data-spysub]', container).forEach((btn) => {
    btn.onclick = () => { state.spyglassSub = btn.getAttribute('data-spysub'); renderMain(); };
  });
}

// ----------------------------------------------------------------------------
// ROOM 3: BEACON
// ----------------------------------------------------------------------------
function renderBeaconRoom(container) {
  const harmsList = [
    'PREMATURE_ONTOLOGICAL_CLOSURE',
    'UNIDENTIFIABLE_WIDENING',
    'FALSE_CONSENSUS_AMPLIFICATION',
    'IRREDUCIBLE_GAP_DENIAL',
    'CHRONOLOGICAL_OBLIVION',
  ];

  container.innerHTML = `
    <div class="room-banner">
      <div>
        <h2>${state.registerMode === 'formal' ? '3. Beacon · Honest Clocks, Safe Harbor Phase-Switch & 5-Harm/6-Survival' : '3. Beacon · Timeline Watch & Recovery Windows'}</h2>
        <p>Audit dated specimen sequences cleanly (omitting institutional closure emits <code>CLOSURE_UNDECLARED</code> instead of guessing), inspect Safe Harbor Phase-Switch conditions and 6 survival capacities, and lock any target straight into Spyglass.</p>
      </div>
      <div class="btn-row" style="margin-top:0;">
        <button type="button" class="btn-primary" id="btn-run-beacon">Evaluate Active Timeline</button>
        <button type="button" class="btn-secondary" id="btn-beacon-lock-spyglass">Lock Target → Spyglass 🎯</button>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3>5-Harm → 6-Survival Mapping & Phase-Switch Controls</h3>
        <p class="muted">Select active harms observed in the record to observe how <code>mapEpistemicHarmsToPositiveSurvival</code> projects them across all six knowledge-survival capacities.</p>
        <div id="harms-box">
          ${harmsList.map((h) => `
            <label style="display:flex;align-items:center;gap:8px;margin:4px 0;font-size:0.84rem;">
              <input type="checkbox" class="harm-chk" value="${esc(h)}" ${state.declaredHarms.includes(h) ? 'checked' : ''}>
              <span class="mono">${esc(h)}</span>
            </label>
          `).join('')}
        </div>

        <h4>Explicit Synthetic Declared-Closure Exploration</h4>
        <div class="btn-row">
          <button type="button" class="btn-secondary" id="btn-beacon-declare-practice">Attach Synthetic Practice Clocks (Explicitly Declared)</button>
          <button type="button" class="btn-secondary" id="btn-beacon-clear-closure">Clear Clocks (Test CLOSURE_UNDECLARED)</button>
        </div>

        <h4>Evaluator Disagreement Tensor (Record / Testimony / Behavior)</h4>
        <div class="grid-3">
          <div>
            <label class="field-label" for="dt-rec">Record Closure</label>
            <input type="number" step="0.05" min="0" max="1" id="dt-rec" value="${state.disagreement.recordClosure}">
          </div>
          <div>
            <label class="field-label" for="dt-test">Testimony Open</label>
            <input type="number" step="0.05" min="0" max="1" id="dt-test" value="${state.disagreement.testimonyOpen}">
          </div>
          <div>
            <label class="field-label" for="dt-beh">Behavior Div.</label>
            <input type="number" step="0.05" min="0" max="1" id="dt-beh" value="${state.disagreement.behaviorDivergence}">
          </div>
        </div>
      </div>

      <div class="card">
        <h3>Beacon Output · Phase-Switch & Stage-5 Survival</h3>
        ${state.beaconResult ? `
          <div class="signal-kpis" style="margin-bottom:8px;">
            <span class="kpi-pill ${state.beaconResult.closureDeclared ? 'ok' : 'warn'}" data-testid="beacon-clock-status">Clock Status: <strong>${esc(state.beaconResult.clockStatus)}</strong></span>
            <span class="kpi-pill">Dated Items: <strong>${state.beaconResult.datedCount}</strong></span>
          </div>
          <pre class="output-box" data-testid="beacon-out">${esc(pretty({
            clockStatus: state.beaconResult.clockStatus,
            dualReceiver: state.beaconResult.dualReceiver,
            phaseSwitchLaw: state.beaconResult.phaseSwitchLaw,
            survivalProfile: state.beaconResult.survivalProfile,
            disagreementTensor: state.beaconResult.disagreementTensor,
            stage5Terminal: state.beaconResult.stage5?.terminalDistribution,
            discrimination8ClassPassed: state.beaconResult.discrimination8Class?.allPassed ?? state.beaconResult.discrimination8Class?.passed,
          }))}</pre>
        ` : '<p class="muted">Click "Evaluate Active Timeline" above to audit dated Case Tray editions, Phase-Switch thresholds, Stage-5 survival, and 8-class discrimination.</p>'}
      </div>
    </div>
  `;

  $('#btn-run-beacon', container).onclick = async () => {
    const gen = custodyLifecycle.getGeneration();
    const harms = $$('.harm-chk:checked', container).map((c) => c.value);
    const dis = {
      recordClosure: Number($('#dt-rec', container).value) || 0,
      testimonyOpen: Number($('#dt-test', container).value) || 0,
      behaviorDivergence: Number($('#dt-beh', container).value) || 0,
    };
    const res = await evaluateBeaconPhaseSwitchAndSurvival({
      docs: state.docs,
      declaredHarms: harms,
      disagreement: dis,
    });
    if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
    state.declaredHarms = harms;
    state.disagreement = dis;
    state.beaconResult = res;
    renderMain();
  };
  $('#btn-beacon-declare-practice', container).onclick = async () => {
    const gen = custodyLifecycle.getGeneration();
    const nextDocs = state.docs.map((d, i) => ({
      ...d,
      closure: d.control ? null : (i % 2 === 0 ? 0.25 : 0.45),
      variance: 0.14,
      influence: 0.68,
      pi: [6.8, 7.2],
    }));
    const res = await evaluateBeaconPhaseSwitchAndSurvival({
      docs: nextDocs,
      declaredHarms: state.declaredHarms,
      disagreement: state.disagreement,
    });
    if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
    state.docs = nextDocs;
    state.beaconResult = res;
    renderMain();
  };
  $('#btn-beacon-clear-closure', container).onclick = async () => {
    const gen = custodyLifecycle.getGeneration();
    const nextDocs = state.docs.map((d) => ({ ...d, closure: null, variance: null, influence: null, pi: null }));
    const res = await evaluateBeaconPhaseSwitchAndSurvival({
      docs: nextDocs,
      declaredHarms: state.declaredHarms,
      disagreement: state.disagreement,
    });
    if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
    state.docs = nextDocs;
    state.beaconResult = res;
    renderMain();
  };
  $('#btn-beacon-lock-spyglass', container).onclick = async () => {
    const gen = custodyLifecycle.getGeneration();
    const tgt = getActiveTarget();
    const res = await runLane1InputReconstruction({
      targetText: tgt.text,
      targetScope: tgt.scope,
      baselineDocs: state.docs.filter((_, i) => i !== state.activeTargetIdx),
      controlDocs: state.docs.filter((d) => d.control),
      perturbationOpId: state.perturbationOpId,
      apertureCalibration: state.apertureResult,
    });
    if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
    state.room = 'spyglass';
    state.spyglassSub = 'recon';
    state.reconLane = 'lane1';
    state.lane1Result = res;
    renderMain();
  };
}

// ----------------------------------------------------------------------------
// ROOM 4: LAB BENCH
// ----------------------------------------------------------------------------
function renderBenchRoom(container) {
  container.innerHTML = `
    <div class="room-banner">
      <div>
        <h2>${state.registerMode === 'formal' ? '4. Lab Bench · V3 Planes I–V, Moiré/Loschmidt, FADT, Observer/Fusion & Exact K₁' : '4. Lab Bench · Deep Verification Engines & Stress Labs'}</h2>
        <p>Inspect all five V3 verification planes with complete 6/6 ATLAS-05 context preservation, multi-epoch Moiré registry & BCH Loschmidt traces, 430-state FADT order traps, black-box functional observers, credal fusion, and exact BigInt algebra.</p>
      </div>
    </div>
    <div class="subnav-row" role="tablist">
      <button type="button" class="subtab-btn" aria-selected="${state.benchSub === 'planes'}" data-benchsub="planes">V3 Planes I–V & C1–C5</button>
      <button type="button" class="subtab-btn" aria-selected="${state.benchSub === 'moire'}" data-benchsub="moire">Multi-Epoch Moiré & Loschmidt</button>
      <button type="button" class="subtab-btn" aria-selected="${state.benchSub === 'fadt'}" data-benchsub="fadt">Foundry FADT Hyperdoctrine</button>
      <button type="button" class="subtab-btn" aria-selected="${state.benchSub === 'observer'}" data-benchsub="observer">Observer & Credal Fusion</button>
      <button type="button" class="subtab-btn" aria-selected="${state.benchSub === 'algebra'}" data-benchsub="algebra">Exact BigInt Algebra</button>
    </div>
    <div id="bench-stage"></div>
  `;

  const stage = $('#bench-stage', container);

  if (state.benchSub === 'planes') {
    const res = state.planesResult;
    const atlas05Sample = res?.compositions?.c1?.composition?.atlas05_context || res?.glsAudit?.atlas05_context || null;
    stage.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3>V3 5-Plane Composition Suite (C1–C5) & 3-Regime GLS</h3>
          <p class="muted">Includes rescued <strong>GLS Regime 2 (Selection Hijack)</strong> alongside Regimes 1 & 3, and preserves all 6/6 mandatory ATLAS-05 context categories without amplification.</p>
          <label class="field-label" for="gls-regime-select">GLS Covariance Audit Regime</label>
          <select id="gls-regime-select">
            <option value="SQUARE_INVARIANT" ${state.glsRegime === 'SQUARE_INVARIANT' ? 'selected' : ''}>Regime 1: Square Invertible WLS Invariant</option>
            <option value="SELECTION_HIJACK_R2" ${state.glsRegime === 'SELECTION_HIJACK_R2' ? 'selected' : ''}>Regime 2: Selection Hijack (Rescued)</option>
            <option value="POISON_PILL_R3" ${state.glsRegime === 'POISON_PILL_R3' ? 'selected' : ''}>Regime 3: Unregularized Covariance Poison-Pill</option>
          </select>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-run-planes-all">Run C1–C5 & Selected GLS Regime</button>
          </div>
          ${res ? `<pre class="output-box" data-testid="planes-out">${esc(pretty({ glsPayload: res.glsAudit?.payload, compositionsSummary: res.compSummary, ingressNoninterference: res.ingressPassed }))}</pre>` : ''}
        </div>
        <div class="card">
          <h3>Mandatory 6/6 ATLAS-05 Context Inspector</h3>
          <p class="muted">Every ReconIR envelope carries six required provenance & uncertainty slots so downstream callers cannot strip hold firebreaks.</p>
          ${atlas05Sample ? `<pre class="output-box" data-testid="atlas05-out">${esc(pretty({
            presentCategories: Object.keys(atlas05Sample),
            atlas05Context: atlas05Sample,
          }))}</pre>` : '<p class="muted">Run the 5-Plane Suite to inspect all six ATLAS-05 categories live.</p>'}
        </div>
      </div>
    `;
    $('#gls-regime-select', stage).onchange = (e) => { state.glsRegime = e.target.value; };
    $('#btn-run-planes-all', stage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const comps = await runAllFivePlaneCompositions();
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      const glsArgs = state.glsRegime === 'POISON_PILL_R3'
        ? {
            A: [[1, 0], [0, 1], [1, 1]],
            SigmaTrue: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
            SigmaAssumed: [[1, 0, 0], [0, 1, 0], [0, 0, 10]],
            y: [1.0, 2.0, 5.0],
            ridgeLambda: 0.1,
          }
        : state.glsRegime === 'SELECTION_HIJACK_R2'
          ? {
              A: [[1, 0], [0, 1]],
              SigmaTrue: [[1, 0.25], [0.25, 1]],
              SigmaAssumed: [[3.5, -0.8], [-0.8, 0.4]],
              y: [3.2, -1.4],
              candidatePool: [{ row: [1, 0], var: 1 }, { row: [0, 1], var: 1 }],
              ridgeLambda: 0,
            }
          : {
              A: [[1, 0], [0, 1]],
              SigmaTrue: [[1, 0.2], [0.2, 1]],
              SigmaAssumed: [[2, -0.6], [-0.6, 3]],
              y: [3.2, -1.4],
              candidatePool: [{ row: [1, 0], var: 1 }, { row: [0, 1], var: 1 }],
              ridgeLambda: 0,
            };
      const glsAudit = await auditThreeRegimeGLS(glsArgs);
      const ingress = await runIngressNoninterferenceSuite();
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.planesResult = {
        glsAudit,
        compositions: comps,
        compSummary: ['c1', 'c2', 'c3', 'c4', 'c5'].map((k) => {
          const item = comps[k]?.composition || comps[k];
          return { id: k.toUpperCase(), ceiling: item?.epistemic_ceiling || item?.epistemicCeiling || item?.ceiling || 'PRESENT' };
        }),
        ingressPassed: ingress?.payload?.zero_differential_held ?? true,
      };
      renderMain();
    };
  } else if (state.benchSub === 'moire') {
    stage.innerHTML = `
      <div class="card">
        <h3>Multi-Epoch Moiré Registry & Y-03 Loschmidt Trace Harness</h3>
        <p class="muted">Import multi-epoch JSONL records with strict monotonic chronology validation and typed missingness (omitted coordinates remain UNDECLARED), or explicitly run the 4-epoch synthetic practice trace.</p>
        <label class="field-label" for="moire-jsonl-input">Imported Epoch Trace JSONL</label>
        <textarea id="moire-jsonl-input" class="mono" rows="4">{"epoch":1,"orientation":1,"localRegistry":120,"commensurationMismatch":12,"visibilityV":0.72,"distinguishabilityD":0.58,"w":1.1,"g":0.7,"t":0.04}
{"epoch":2,"orientation":1,"localRegistry":145,"commensurationMismatch":24,"visibilityV":0.68,"distinguishabilityD":0.64,"w":1.3,"g":0.85,"t":0.05}
{"epoch":3,"orientation":-1,"localRegistry":295,"commensurationMismatch":142,"visibilityV":0.54,"distinguishabilityD":0.79,"w":1.6,"g":0.95,"t":0.08}
{"epoch":4,"orientation":1,"localRegistry":310,"commensurationMismatch":188,"visibilityV":0.61,"distinguishabilityD":0.77,"w":1.4,"g":0.90,"t":0.06}</textarea>
        <div class="btn-row">
          <button type="button" class="btn-primary" id="btn-run-moire">Audit Imported Trace (Strict)</button>
          <button type="button" class="btn-secondary" id="btn-run-moire-practice">Run Explicit Synthetic Practice Trace</button>
        </div>
        ${state.moireResult ? `<pre class="output-box" data-testid="moire-out">${esc(pretty(state.moireResult))}</pre>` : ''}
      </div>
    `;
    $('#btn-run-moire', stage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      try {
        const lines = $('#moire-jsonl-input', stage).value.split('\n').map((s) => s.trim()).filter(Boolean);
        const rows = lines.map((l) => JSON.parse(l));
        const res = await evaluateMultiEpochMoireAndLoschmidt({ epochRows: rows, mode: 'IMPORTED' });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.moireResult = res;
      } catch (err) {
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.moireResult = { status: 'PARSE_ERROR_HOLD', abstained: true, error: err.message || String(err) };
      }
      renderMain();
    };
    $('#btn-run-moire-practice', stage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const res = await evaluateMultiEpochMoireAndLoschmidt({ mode: 'SYNTHETIC_PRACTICE' });
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.moireResult = res;
      renderMain();
    };
  } else if (state.benchSub === 'fadt') {
    stage.innerHTML = `
      <div class="card">
        <h3>Foundry 430-State Order Trap & FADT Hyperdoctrine Auditor</h3>
        <p class="muted">Tests whether erasing a conditioning coordinate creates a quotient union-vs-intersection gap across Boolean FADT, Counting Pinch Multiplicity, and Tropical Min-Cost Crease quantales (refusing silent slicing >8 axes via <code>UNSUPPORTED_SEARCH_SIZE</code>).</p>
        <div class="grid-3">
          <div>
            <label class="field-label" for="fadt-quantale">Quantale Base</label>
            <select id="fadt-quantale">
              <option value="BOOLEAN" ${state.foundryQuantale === 'BOOLEAN' ? 'selected' : ''}>BOOLEAN ({0,1}, ∨, ∧)</option>
              <option value="COUNTING" ${state.foundryQuantale === 'COUNTING' ? 'selected' : ''}>COUNTING (ℕ, +, ×)</option>
              <option value="TROPICAL" ${state.foundryQuantale === 'TROPICAL' ? 'selected' : ''}>TROPICAL (min, +)</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="fadt-preset">Scenario Preset</label>
            <select id="fadt-preset">
              <option value="TEN">10-World FADT Order-Trap Case</option>
              <option value="CHAMBER7">Chamber VII Counterparty X-Ray</option>
            </select>
          </div>
          <div style="display:flex;align-items:flex-end;">
            <button type="button" class="btn-primary" id="btn-run-fadt">Run FADT + Scenario Audit</button>
          </div>
        </div>
        ${state.foundryResult ? `<pre class="output-box" data-testid="fadt-out">${esc(pretty({ scenarioAudit: state.foundryAudit, hyperdoctrine: state.foundryResult }))}</pre>` : ''}
      </div>
    `;
    $('#fadt-quantale', stage).onchange = (e) => { state.foundryQuantale = e.target.value; };
    $('#btn-run-fadt', stage).onclick = () => {
      const spec = $('#fadt-preset', stage).value === 'CHAMBER7' ? chamberVIICounterpartyXRayPreset() : tenHistoriesPreset();
      state.foundryAudit = auditScenario(spec, [], 1, 0);
      state.foundryResult = auditBuilderFadtHyperdoctrine(spec, 0, { quantale: state.foundryQuantale });
      renderMain();
    };
  } else if (state.benchSub === 'observer') {
    stage.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3>Scalar Black-Box Observer & Equivalence Classes</h3>
          <div class="btn-row" style="margin-top:0;">
            <button type="button" class="btn-primary" id="btn-run-scalar-obs">Fit Symbolic Equivalence Classes</button>
          </div>
          ${state.observerResult ? `<pre class="output-box" data-testid="obs-out">${esc(pretty(state.observerResult))}</pre>` : ''}
        </div>
        <div class="card">
          <h3>Credal Source Fusion & Optical/Acoustic Media Calibration</h3>
          <div class="btn-row" style="margin-top:0;">
            <button type="button" class="btn-primary" id="btn-run-fusion">Run AIINT Source Fusion Model</button>
          </div>
          <label class="field-label" for="tide-file-input">Inspect .wav Acoustic Calibration Sample</label>
          <input type="file" id="tide-file-input" accept=".wav">
          ${state.fusionResult ? `<pre class="output-box" data-testid="fusion-out">${esc(pretty(state.fusionResult))}</pre>` : ''}
          ${state.tideMediaResult ? `<pre class="output-box">${esc(pretty(state.tideMediaResult))}</pre>` : ''}
        </div>
      </div>
    `;
    $('#btn-run-scalar-obs', stage).onclick = () => {
      const rows = [
        { x: 0, prev: 0, clock: 1, sensor: 0, y: 2 },
        { x: 1, prev: 0, clock: 2, sensor: 0, y: 5 },
        { x: 2, prev: 1, clock: 3, sensor: 1, y: 8 },
        { x: 1, prev: 2, clock: 4, sensor: 1, y: 5 },
      ];
      const probes = [{ x: 3, prev: 1, clock: 5, sensor: 0 }, { x: 2, prev: 2, clock: 5, sensor: 1 }];
      state.observerResult = runScalarObserver(rows, probes, 1e-4, 1e-4);
      renderMain();
    };
    $('#btn-run-fusion', stage).onclick = () => {
      const model = fusionCompile(aiintSourceModel());
      const fused = fusionFuse(model, [{ key: 'chanA', value: 'pos' }, { key: 'chanB', value: 'pos' }]);
      state.fusionResult = { modelKeys: Object.keys(model), fusedMarginal: fusionMarginal(model, fused) };
      renderMain();
    };
    const tf = $('#tide-file-input', stage);
    if (tf) {
      tf.onchange = async () => {
        const file = tf.files?.[0];
        if (!file) return;
        const gen = custodyLifecycle.getGeneration();
        try {
          const buf = new Uint8Array(await file.arrayBuffer());
          if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
          if (buf.length < 46) {
            state.tideMediaResult = { error: 'WAV_HEADER_TOO_SHORT', failClosed: true };
            renderMain();
            return;
          }
          const dv = new DataView(buf.buffer);
          const pcm = [];
          for (let i = 44; i + 1 < buf.length && pcm.length < 4000; i += 2) {
            pcm.push(dv.getInt16(i, true) / 32768);
          }
          state.tideMediaResult = inspectChime(pcm, 8000);
        } catch (err) {
          if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
          state.tideMediaResult = { error: err?.message || 'WAV_PARSE_FAILED', failClosed: true };
        }
        renderMain();
      };
    }
  } else {
    stage.innerHTML = `
      <div class="card">
        <h3>Exact BigInt Algebra Suite (K₁ Pell · 4-Valued Mahler · E6 × e₆ Möbius)</h3>
        <div class="grid-3">
          <div>
            <label class="field-label" for="k1-metric">K₁ Metric Geometry</label>
            <select id="k1-metric">
              ${Object.entries(K1_METRIC_SPECS).map(([id, spec]) => `<option value="${esc(id)}" ${id === state.k1MetricMode ? 'selected' : ''}>${esc(id)} — ${esc(spec.label || '')}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label" for="mahler-preset">Mahler Polynomial Preset</label>
            <select id="mahler-preset">
              ${Object.keys(MAHLER_PRESETS).map((k) => `<option value="${esc(k)}" ${k === state.mahlerPreset ? 'selected' : ''}>${esc(k)}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex;align-items:flex-end;">
            <button type="button" class="btn-primary" id="btn-run-exact-alg">Run Exact Algebra Suite</button>
          </div>
        </div>
        ${state.exactAlgebraResult ? `<pre class="output-box" data-testid="algebra-out">${esc(pretty(state.exactAlgebraResult))}</pre>` : ''}
      </div>
    `;
    $('#k1-metric', stage).onchange = (e) => { state.k1MetricMode = e.target.value; };
    $('#mahler-preset', stage).onchange = (e) => { state.mahlerPreset = e.target.value; };
    $('#btn-run-exact-alg', stage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const mPreset = MAHLER_PRESETS[state.mahlerPreset] || MAHLER_PRESETS.CHEBYSHEV;
      const coeffs = (mPreset.coeffs || [1n, -1n, -1n]).map((x) => BigInt(x));
      const mahler = await certifyMahlerFloorExact(coeffs, { exactDegreeBudget: 6 });
      const bEven = new Array(16).fill(0); bEven[0] = 1; bEven[8] = 1;
      const bOdd = new Array(16).fill(0); bOdd[4] = 1; bOdd[12] = 1;
      const targ = new Array(16).fill(0); targ[4] = 1;
      const k1 = await projectK1Exact({ basisCols: [bEven, bOdd], targetVec: targ, metricMode: state.k1MetricMode });
      const mobius = await computeRelationalPathJoinMobius({ channelEdges: [['A->B'], ['B->C'], ['C->D']], targetEdge: 'A->D' });
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.exactAlgebraResult = {
        k1Projection: k1.payload,
        mahlerVerdict: mahler.payload,
        mobiusPayload: mobius.payload,
      };
      renderMain();
    };
  }

  $$('[data-benchsub]', container).forEach((btn) => {
    btn.onclick = () => { state.benchSub = btn.getAttribute('data-benchsub'); renderMain(); };
  });
}

// ----------------------------------------------------------------------------
// SELF-CONTAINED ARCHIVE HELPERS (RS-1861-R07)
// ----------------------------------------------------------------------------
function readEmbeddedArchive() {
  if (typeof document === 'undefined') return null;
  const el = document.getElementById('td613-embedded-archive');
  if (!el || !el.textContent) return null;
  try {
    return JSON.parse(el.textContent);
  } catch {
    return null;
  }
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function sha256BytesHex(bytes) {
  if (globalThis.crypto?.subtle) {
    const dig = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(dig)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return null;
}

async function loadVerbatimMaterial(name, { capturedGeneration = custodyLifecycle.getGeneration() } = {}) {
  const isFileOrigin = typeof window !== 'undefined' && window.location?.protocol === 'file:';
  const archive = readEmbeddedArchive();

  const finalizeVerifiedResult = async ({ bytes, source, embeddedDeclaredSha256 = null }) => {
    const verification = await verifyFrozenMaterialBytes({
      name,
      bytes,
      source,
      embeddedDeclaredSha256,
      digestFn: sha256BytesHex,
    });
    if (!custodyLifecycle.isCurrent(capturedGeneration)) {
      custodyLifecycle.recordStaleDrop();
      return {
        stale: true,
        text: '[CANCELLED_BY_CUSTODY_EXIT]',
        blobUrl: null,
        meta: { ...verification, downloadPermitted: false, cancelledByCustodyExit: true },
      };
    }
    if (!verification.byteIdentityVerified || !verification.downloadPermitted) {
      return {
        text: `[${verification.verificationStatus} · ${verification.suppressedReason || 'UNVERIFIED'}] Verbatim body suppressed because runtime byte verification did not pass.`,
        blobUrl: null,
        meta: {
          ...verification,
          sha256: verification.computedSha256 || verification.expectedFrozenSha256,
        },
      };
    }
    const text = new TextDecoder('utf-8').decode(bytes);
    const rawBlobUrl = URL.createObjectURL(new Blob([bytes], {
      type: name.endsWith('.json') ? 'application/json' : 'text/markdown;charset=utf-8',
    }));
    const blobUrl = custodyLifecycle.registerBlobUrl(rawBlobUrl, capturedGeneration);
    if (!blobUrl) {
      return {
        stale: true,
        text: '[CANCELLED_BY_CUSTODY_EXIT]',
        blobUrl: null,
        meta: { ...verification, byteIdentityVerified: false, downloadPermitted: false, cancelledByCustodyExit: true },
      };
    }
    return {
      text,
      blobUrl,
      meta: {
        ...verification,
        sha256: verification.computedSha256,
      },
    };
  };

  if (archive?.materials?.[name]) {
    const entry = archive.materials[name];
    const bytes = base64ToBytes(entry.base64);
    return finalizeVerifiedResult({
      bytes,
      source: isFileOrigin ? 'EMBEDDED_SELF_CONTAINED' : 'EMBEDDED_SELF_CONTAINED',
      embeddedDeclaredSha256: entry.sha256 || null,
    });
  }

  const abortCtx = custodyLifecycle.createAbortSignal();
  try {
    const resp = await fetch(`./materials/${name}`, abortCtx.signal ? { signal: abortCtx.signal } : undefined);
    if (resp.ok) {
      const buf = new Uint8Array(await resp.arrayBuffer());
      return await finalizeVerifiedResult({
        bytes: buf,
        source: 'HTTP_FETCH',
      });
    }
  } catch {
    // Fall back cleanly to embedded archive if available and still same generation
  } finally {
    if (abortCtx.release) abortCtx.release();
  }

  if (!custodyLifecycle.isCurrent(capturedGeneration)) {
    custodyLifecycle.recordStaleDrop();
    return {
      stale: true,
      text: '[CANCELLED_BY_CUSTODY_EXIT]',
      blobUrl: null,
      meta: { source: 'CANCELLED_BY_EXIT', verificationStatus: 'HELD_VERIFICATION_UNAVAILABLE', byteIdentityVerified: false, downloadPermitted: false },
    };
  }

  if (archive?.materials?.[name]) {
    const entry = archive.materials[name];
    const bytes = base64ToBytes(entry.base64);
    return finalizeVerifiedResult({
      bytes,
      source: 'EMBEDDED_SELF_CONTAINED_FALLBACK',
      embeddedDeclaredSha256: entry.sha256 || null,
    });
  }

  const missing = await verifyFrozenMaterialBytes({ name, bytes: null, source: 'UNAVAILABLE', digestFn: sha256BytesHex });
  return {
    text: `Material "${name}" unavailable (no HTTP fetch response and no embedded archive present).`,
    blobUrl: null,
    meta: missing,
  };
}

async function loadProvenanceArchive({ capturedGeneration = custodyLifecycle.getGeneration() } = {}) {
  const isFileOrigin = typeof window !== 'undefined' && window.location?.protocol === 'file:';
  const archive = readEmbeddedArchive();

  const finalizeProvenance = async ({ bytes, parsedJson = null, source, expectedSha = null }) => {
    const verification = await verifyProvenanceArchiveBytes({
      bytes,
      parsedJson,
      source,
      expectedProvenanceSha256: expectedSha,
      digestFn: sha256BytesHex,
    });
    if (!custodyLifecycle.isCurrent(capturedGeneration)) {
      custodyLifecycle.recordStaleDrop();
      return {
        stale: true,
        json: null,
        meta: { ...verification, verified: false, renderSuppressed: true, cancelledByCustodyExit: true },
      };
    }
    let resolvedJson = null;
    if (verification.verified) {
      if (parsedJson) {
        resolvedJson = parsedJson;
      } else if (bytes) {
        try {
          resolvedJson = JSON.parse(new TextDecoder('utf-8').decode(bytes));
        } catch {
          resolvedJson = null;
        }
      }
    }
    return {
      json: verification.verified ? resolvedJson : null,
      meta: {
        ...verification,
        sha256: verification.computedSha256,
        totalTrackedFiles: resolvedJson?.counts?.total_tracked_files ?? resolvedJson?.files?.length ?? 0,
      },
    };
  };

  if (archive?.previewProvenance) {
    const bytes = archive.previewProvenanceBase64
      ? base64ToBytes(archive.previewProvenanceBase64)
      : new TextEncoder().encode(JSON.stringify(archive.previewProvenance));
    return finalizeProvenance({
      bytes,
      parsedJson: archive.previewProvenanceBase64 ? null : archive.previewProvenance,
      source: 'EMBEDDED_SELF_CONTAINED',
      expectedSha: archive.previewProvenanceBase64 ? (archive.previewProvenanceSha256 || null) : null,
    });
  }

  const abortCtx = custodyLifecycle.createAbortSignal();
  try {
    const r = await fetch('./preview-provenance.json', abortCtx.signal ? { signal: abortCtx.signal } : undefined);
    if (r.ok) {
      const bytes = new Uint8Array(await r.arrayBuffer());
      return await finalizeProvenance({
        bytes,
        source: 'HTTP_FETCH',
      });
    }
  } catch {
    // Fallback to embedded archive if available
  } finally {
    if (abortCtx.release) abortCtx.release();
  }

  if (!custodyLifecycle.isCurrent(capturedGeneration)) {
    custodyLifecycle.recordStaleDrop();
    return {
      stale: true,
      json: null,
      meta: { source: 'CANCELLED_BY_EXIT', verificationStatus: 'HELD_VERIFICATION_UNAVAILABLE', verified: false, renderSuppressed: true },
    };
  }

  if (archive?.previewProvenance) {
    const bytes = archive.previewProvenanceBase64
      ? base64ToBytes(archive.previewProvenanceBase64)
      : new TextEncoder().encode(JSON.stringify(archive.previewProvenance));
    return finalizeProvenance({
      bytes,
      parsedJson: archive.previewProvenanceBase64 ? null : archive.previewProvenance,
      source: 'EMBEDDED_SELF_CONTAINED_FALLBACK',
      expectedSha: archive.previewProvenanceBase64 ? (archive.previewProvenanceSha256 || null) : null,
    });
  }

  return {
    json: null,
    meta: await verifyProvenanceArchiveBytes({ bytes: null, source: 'UNAVAILABLE', digestFn: sha256BytesHex }),
  };
}

// ----------------------------------------------------------------------------
// ROOM 5: BRIDGE & ARCHIVE (includes frozen V2.1 DOM container preservation)
// ----------------------------------------------------------------------------
function renderBridgeRoom(container) {
  const archivedV21 = $('#v21-frozen-host');
  if (archivedV21) {
    // Keep V2.1 host element alive outside transient clears by hiding/showing it properly
    archivedV21.hidden = !(state.room === 'bridge' && state.bridgeSub === 'v21');
  }

  const isOperatorAuthed = state.executionBoundary === 'OPERATOR_AUTHENTICATED'
    && state.sessionLifecycleState === SESSION_LIFECYCLE_STATES.AUTHENTICATED;
  if (!isOperatorAuthed && state.exportReceiverClass === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT) {
    state.exportReceiverClass = RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT;
  }
  const boundaryPosture = describeOperatorBoundaryPosture({
    locationProtocol: typeof window !== 'undefined' ? window.location?.protocol : 'http:',
    sessionLifecycleState: state.sessionLifecycleState,
    executionBoundary: state.executionBoundary,
    preEgressHook: OPERATOR_SESSION_GATE_HOOK,
  });

  container.innerHTML = `
    <div class="room-banner">
      <div>
        <h2>${state.registerMode === 'formal' ? '5. House of Many Addresses · Bridge & V2.1 Frozen Apparatus' : '5. House of Many Addresses · Operator Console, Safe Packets & Archive'}</h2>
        <p>Verify Safe Harbor replay packets against positive prerequisites, run Portable Loom stress-tests & all 7 Loom benches, compile Hush contracts under receiver-relative non-disclosure, or open the unmodified frozen V2.1 7-chamber archive.</p>
      </div>
      <div class="btn-row" style="margin-top:0;align-items:center;">
        <select id="export-receiver-class" aria-label="Receiver Sensitivity Class" style="width:auto;">
          <option value="${RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT}" ${state.exportReceiverClass === RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT ? 'selected' : ''}>Receiver: Public Sealed Export</option>
          <option value="${RECEIVER_CLASSES.EXTERNAL_COLLABORATOR_BLIND}" ${state.exportReceiverClass === RECEIVER_CLASSES.EXTERNAL_COLLABORATOR_BLIND ? 'selected' : ''}>Receiver: External Collaborator (Blind)</option>
          <option value="${RECEIVER_CLASSES.LOCALHOST_RELAY}" ${state.exportReceiverClass === RECEIVER_CLASSES.LOCALHOST_RELAY ? 'selected' : ''}>Receiver: Localhost Relay</option>
          ${isOperatorAuthed ? `<option value="${RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT}" ${state.exportReceiverClass === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT ? 'selected' : ''}>Receiver: Operator Private Vault (Authenticated)</option>` : ''}
        </select>
        <button type="button" class="btn-primary" id="btn-export-observatory-case">Export Sealed Observatory Case (raw_text_exported: false)</button>
      </div>
    </div>
    <div class="subnav-row" role="tablist">
      <button type="button" class="subtab-btn" aria-selected="${state.bridgeSub === 'symbiotic'}" data-bridgesub="symbiotic">Symbiotic 3-Seat Packet Hub & OPSEC</button>
      <button type="button" class="subtab-btn" aria-selected="${state.bridgeSub === 'v21'}" data-bridgesub="v21">V2.1 Frozen 7-Chamber Archive</button>
      <button type="button" class="subtab-btn" aria-selected="${state.bridgeSub === 'materials'}" data-bridgesub="materials">Verbatim Materials & Boundaries</button>
    </div>
    <div id="bridge-stage"></div>
  `;

  const stage = $('#bridge-stage', container);

  if (state.bridgeSub === 'symbiotic') {
    const active = getActiveTarget();
    stage.innerHTML = `
      <div id="live-operator-workbench-host" data-testid="live-operator-workbench-host" style="margin-bottom:16px;"></div>

      <div class="grid-3">
        <div class="card">
          <h3>Seat 1 · Safe Harbor v1 Replay Verifier</h3>
          <p class="muted">Requires positive satisfaction of every applicable prerequisite (V2, V3, Hash replay, export policy); incomplete/unavailable/blocked packets return <code>safeForPublicReplay: false</code>.</p>
          <textarea id="sh-packet-input" class="mono" rows="4" placeholder='Paste Safe Harbor packet JSON...'></textarea>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-sh-verify">Verify Safe Harbor Packet</button>
            <button type="button" class="btn-secondary" id="btn-sh-sample">Test Incomplete Practice Packet</button>
          </div>
          ${state.harborVerifyResult ? `<pre class="output-box" data-testid="sh-out">${esc(pretty({
            safeForPublicReplay: state.harborVerifyResult.safeForPublicReplay,
            prerequisites: state.harborVerifyResult.prerequisites,
            unmetPrerequisites: state.harborVerifyResult.unmetPrerequisites,
            rawTextExported: state.harborVerifyResult.rawTextExported,
          }))}</pre>` : ''}
        </div>

        <div class="card">
          <h3>Seat 2 · Portable Loom v0.1 & 7 Benches</h3>
          <p class="muted">Admit challenge packets locally (zero custody advancement) and audit all 7 Loom instrument benches.</p>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-loom-bench">Run 7-Bench Instrument Lab</button>
            <button type="button" class="btn-secondary" id="btn-loom-sample">Test Practice Challenge & Return</button>
          </div>
          ${state.loomBenchResult ? `<pre class="output-box" data-testid="loom-bench-out">${esc(pretty({ benchCount: state.loomBenchResult.benchCount, auditPassed: state.loomBenchResult.audit?.passed ?? true, benches: state.loomBenchResult.benches }))}</pre>` : ''}
          ${state.loomReturnResult ? `<pre class="output-box" data-testid="loom-return-out">${esc(pretty(state.loomReturnResult))}</pre>` : ''}
        </div>

        <div class="card">
          <h3>Seat 3 · Hush Contract & Pre-Egress Firewall</h3>
          <p class="muted">Builds compliant <code>td613.hush.outgoing-contract/v1</code> packets (complete-serialization scan + receiver sensitivity) and separates advisory inspection, enforced egress, and operator authorization.</p>
          <label class="field-label" for="hush-task-sum">Redacted Task Summary</label>
          <input type="text" id="hush-task-sum" value="Compare structural causal dependencies without exporting raw corpus text">
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-compile-mission">Compile Mission Packet</button>
            <button type="button" class="btn-secondary" id="btn-open-opsec-fw">Open Pre-Egress OPSEC Firewall</button>
          </div>
          ${state.missionPacketResult ? `<pre class="output-box" data-testid="mission-out">${esc(pretty({ blocked: state.missionPacketResult.blocked, status: state.missionPacketResult.status, receiverClass: state.missionPacketResult.receiver_class, schema: state.missionPacketResult.outgoingContractSchema, rawPromptExported: state.missionPacketResult.outgoingContract?.instruction_contract?.raw_prompt_exported ?? false, privacyDeclaration: state.missionPacketResult.privacy_declaration, compositionalAudit: state.missionPacketResult.compositional_audit }))}</pre>` : ''}
          ${state.returnAuditResult ? `<pre class="output-box" data-testid="return-audit-out">${esc(pretty(state.returnAuditResult))}</pre>` : ''}
        </div>
      </div>

      <div class="card" style="margin-top:16px;">
        <h3>Hosted Operator Session Gate (/api/khonapolit?operation=recon-salon-session), Dual-Gate Posture &amp; Sealed Export</h3>
        <div class="specimen-item" style="margin-bottom:10px;" data-testid="dual-gate-posture">
          <div><strong>Integrated Hosted Session Gate:</strong> <code>${esc(boundaryPosture.integratedHostedSessionGate.status)}</code> · lifecycle=<code>${esc(state.sessionLifecycleState)}</code> · pendingTransitions=${pendingSessionTransitions.size} · route=<code>${esc(boundaryPosture.integratedHostedSessionGate.endpoint)}</code></div>
          <div class="muted"><strong>Staged Pre-Egress Relay Hook:</strong> <code>${esc(boundaryPosture.stagedPreEgressRelayHook.mode)}</code> (<code>gateActive=${String(boundaryPosture.stagedPreEgressRelayHook.gateActive)}</code> — ${esc(boundaryPosture.stagedPreEgressRelayHook.governs)})</div>
        </div>
        ${(state.executionBoundary === 'OFFLINE_STANDALONE' || state.liveOp?.bridgeKind === 'LOCAL_PYTHON_HOST' || state.liveOp?.bridgeKind === 'NODE_OS_DAEMON') ? `
          <p class="muted" data-testid="op-offline-notice"><strong>Local Execution Boundary Active (${esc(state.liveOp?.bridgeKind === 'LOCAL_PYTHON_HOST' ? 'LOCAL_PYTHON_HOST' : state.liveOp?.bridgeKind === 'NODE_OS_DAEMON' ? 'NODE_OS_DAEMON' : 'OFFLINE_STANDALONE')}):</strong> Hosted remote <code>/api/khonapolit</code> endpoints are bypassed on local runtimes. Local operator authentication, discovery, and non-disclosing exports run strictly over your active local boundary.</p>
        ` : `
          <p class="muted">Hosted execution separates <code>PUBLIC_UNAUTHENTICATED</code> (read-only calibration, open reconstruction, local hygiene) from <code>OPERATOR_AUTHENTICATED</code> (same-origin <code>HttpOnly</code> cookie + single-use intent nonce rotation + durable revocation). Unresolved or pending transitions fail closed and reconcile authoritatively on Verified Exit / Case Reset.</p>
          <div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:10px;">
            <div style="flex:1;min-width:220px;">
              <label class="field-label" for="op-access-secret">Operator Access Secret (cleared from RAM after POST; never saved to storage)</label>
              <input type="password" id="op-access-secret" data-testid="op-access-secret" autocomplete="off" placeholder="Enter hosted TD613 Recon Salon operator credential">
            </div>
            <button type="button" class="btn-primary" id="btn-op-login" data-testid="btn-op-login">Sign In (/api/khonapolit?operation=recon-salon-session)</button>
            <button type="button" class="btn-secondary" id="btn-op-refresh" data-testid="btn-op-refresh">Check Session Status</button>
          </div>
          <div class="btn-row" style="margin-bottom:10px;">
            <button type="button" class="btn-secondary" id="btn-op-test-vault" data-testid="btn-op-test-vault">Test Restricted Vault Boundary</button>
            <button type="button" class="btn-secondary" id="btn-op-test-dispatch" data-testid="btn-op-test-dispatch">Test Restricted Dispatch Boundary</button>
            ${state.operatorSession?.authenticated ? `<button type="button" class="btn-secondary" id="btn-op-close-session" data-testid="btn-op-close-session">Close Operator Session</button>` : ''}
          </div>
        `}
        <pre class="output-box" data-testid="op-session-out">${esc(pretty({ activeExecutionBoundary: state.executionBoundary, sessionLifecycleState: state.sessionLifecycleState, boundaryPosture, operatorSession: state.operatorSession, lastSessionResponse: state.operatorSessionResult, lastRestrictedActionResult: state.operatorActionResult, preEgressRelayHook: OPERATOR_SESSION_GATE_HOOK, fadtQuotientCheck: auditExportDisclosureQuotient(), fadtSessionReconciliationCheck: auditSessionReconciliationQuotient() }))}</pre>
        <pre class="output-box" id="sealed-export-preview" data-testid="sealed-export-out">${state.sealedExportJson ? esc(state.sealedExportJson) : 'Click "Export Sealed Observatory Case" above to run complete-serialization disclosure scanning and generate a case bundle.'}</pre>
      </div>
    `;

    const liveHost = $('#live-operator-workbench-host', stage);
    if (liveHost) {
      renderLiveOperatorWorkbench(liveHost, state.liveOp, {
        onUpdate: renderMain,
        onBoundaryChange: (lbl) => {
          state.localSecretBoundaryState = lbl;
          refreshSignalBar();
        },
        onTerminateAndPurgeCase: () => runHostedExitOrResetReconciliation({ mode: 'VERIFIED_EXIT' }),
        onPipeClueToRoom4: (hints) => {
          if (!state.hma) state.hma = createHmaRoomState();
          const featureLineRe = /^(record|hint):\s*(transaction_relation|explicit_time_condition|linkage_evidence)\s*=\s*(same|separate|present|absent)$/i;
          const validValuesByKey = {
            transaction_relation: new Set(['same', 'separate']),
            explicit_time_condition: new Set(['present', 'absent']),
            linkage_evidence: new Set(['present', 'absent']),
          };
          const incomingByKey = new Map();
          const validLines = [];
          const contextNotes = [];
          for (const h of (hints || [])) {
            const rawNote = String(h?.note || '').trim();
            if (!rawNote) continue;
            const m = rawNote.match(featureLineRe);
            if (m && validValuesByKey[m[2].toLowerCase()]?.has(m[3].toLowerCase())) {
              const kind = m[1].toLowerCase();
              const k = m[2].toLowerCase();
              const v = m[3].toLowerCase();
              incomingByKey.set(`${kind}:${k}`, `${kind}: ${k}=${v}`);
            } else {
              contextNotes.push(`[${h?.category || 'NOTE'}] ${rawNote}`);
            }
          }
          for (const line of incomingByKey.values()) validLines.push(line);
          if (validLines.length > 0) {
            const existingLines = String(state.hma.localClueInput || '')
              .split(/\r?\n/)
              .map((l) => l.trim())
              .filter(Boolean)
              .filter((l) => {
                const km = l.match(/^(record|hint):\s*([a-z_]+)=/i);
                return !km || !incomingByKey.has(`${km[1].toLowerCase()}:${km[2].toLowerCase()}`);
              });
            state.hma.localClueInput = [...existingLines, ...validLines].join('\n');
            state.hma.localClueError = null;
          }
          if (contextNotes.length > 0) {
            state.hma.pipedContextNotes = [...new Set([...(state.hma.pipedContextNotes || []), ...contextNotes])];
          }
          state.room = 'bench';
          renderMain();
        },
        onPipeOracleToRoom5: (hints) => {
          if (!state.hma) state.hma = createHmaRoomState();
          const summary = (hints || []).map((h) => `[${h.category}] ${h.note}`).join(' | ');
          if (summary) state.hma.oracleStatementText = summary.slice(0, 480);
          renderMain();
        },
        onRehearseApprovalInRoom4: ({ amount, spender, token }) => {
          if (!state.hma) state.hma = createHmaRoomState();
          const rawStr = String(amount ?? '0').trim();
          if (!/^\d+$/.test(rawStr)) {
            state.liveOp.errorMessage = 'INVALID_APPROVAL_AMOUNT';
            renderMain();
            return;
          }
          let numericVal = 0;
          try {
            let big = BigInt(rawStr);
            let scalePow = 0;
            while (big > 1_000_000n) {
              big /= 1000n;
              scalePow += 3;
            }
            numericVal = Math.max(0, Math.min(1_000_000, Number(big)));
            if (spender || token || scalePow > 0) {
              const ctx = `Rehearsal from Workbench: token=${token || 'ERC20'} spender=${spender || 'unknown'} amount=${amount}${scalePow > 0 ? ` (scaled 10^-${scalePow} to ${numericVal} local units)` : ''}`;
              state.hma.pipedContextNotes = [ctx, ...(state.hma.pipedContextNotes || []).filter((x) => !x.startsWith('Rehearsal from Workbench:'))].slice(0, 8);
            }
          } catch {
            numericVal = 100;
          }
          state.hma.localApprovalAmount = String(numericVal);
          state.room = 'bench';
          renderMain();
        },
      });
    }

    $('#btn-sh-verify', stage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      try {
        const pkt = JSON.parse($('#sh-packet-input', stage).value);
        const res = await stressTestSafeHarborPacket(pkt);
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.harborVerifyResult = res;
      } catch (err) {
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.harborVerifyResult = { error: err.message || String(err), failClosed: true, safeForPublicReplay: false };
      }
      renderMain();
    };
    $('#btn-sh-sample', stage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const practiceSafe = {
        schema_version: 'td613.safe-harbor.packet/v1',
        raw_text_exported: false,
        issuance: { badge_number: null, v3: { status: 'unavailable' } },
      };
      const res = await stressTestSafeHarborPacket(practiceSafe);
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.harborVerifyResult = res;
      renderMain();
    };
    $('#btn-loom-bench', stage).onclick = () => {
      state.loomBenchResult = runLoomInstrumentBench();
      renderMain();
    };
    $('#btn-loom-sample', stage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const chal = {
        schema: 'td613.loom.receiver-challenge/v0.1',
        challenge_id: 'practice-challenge-local',
        unit_id: 'unit-0',
        prompt: `Review structural summary of ${active.title}`,
      };
      const adm = admitLoomChallengeForStressTest(chal);
      const ret = await emitLoomChallengeReturn({
        challengePacket: chal,
        candidateSummary: 'Candidate causal links noted; exact unrevealed identity remains unresolved.',
        abstentions: ['Source author name unresolved'],
      });
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.loomAdmissionResult = adm;
      state.loomReturnResult = { admissionSchema: adm.acceptedSchema, liveHeadAdvanced: adm.liveHeadAdvanced, returnPacket: ret };
      renderMain();
    };
    $('#btn-compile-mission', stage).onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      const sum = $('#hush-task-sum', stage).value;
      const cad = compileStructuralCadenceProfile({ docs: [active], controlDocs: state.docs.filter((d) => d.control) });
      const res = await compileSymbioticMissionPacket({
        taskSummary: sum,
        caseLabel: active.title,
        caseId: active.id,
        cadenceProfile: cad,
        lane1Summary: state.lane1Result,
        mode: state.opsecMode,
        privateDocs: state.docs,
      });
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.missionPacketResult = res;
      if (!res.blocked && res.outgoingContract) {
        const retAudit = await auditSymbioticReturnPacket({
          outboundContract: res.outgoingContract,
          providerLog: { provider_log_id: 'local-check-1', raw_response_included: false, observed_sections: ['summary'] },
          returnText: 'Synthetic return summary complying with non-disclosure.',
          sourceDocs: state.docs,
        });
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.returnAuditResult = retAudit;
      } else {
        state.returnAuditResult = null;
      }
      renderMain();
    };
    $('#btn-open-opsec-fw', stage).onclick = () => {
      state.opsecModalOpen = true;
      renderOpsecModal();
    };
    $('#btn-op-login', stage)?.addEventListener('click', async () => {
      const input = $('#op-access-secret', stage);
      const accessSecret = input ? input.value : '';
      if (input) input.value = '';
      state.operatorActionResult = null;
      const res = await callOperatorSessionEndpoint('session.create', { access_secret: accessSecret }, { executionBoundary: 'PUBLIC_UNAUTHENTICATED' });
      if (!res.stale) {
        state.operatorSessionResult = res;
        renderMain();
      }
    });
    $('#btn-op-refresh', stage)?.addEventListener('click', async () => {
      const res = await callOperatorSessionEndpoint('session.status', {});
      if (!res.stale) {
        state.operatorSessionResult = res;
        renderMain();
      }
    });
    $('#btn-op-test-vault', stage)?.addEventListener('click', async () => {
      const caseDigest = await sha256NfcLfHex(active.text || active.title || 'recon-salon');
      const res = await callOperatorSessionEndpoint('operator.vault-export', { case_digest: caseDigest });
      if (!res.stale) {
        state.operatorActionResult = res;
        renderMain();
      }
    });
    $('#btn-op-test-dispatch', stage)?.addEventListener('click', async () => {
      const res = await callOperatorSessionEndpoint('operator.dispatch-authorize', { endpoint_url: state.opsecEndpoint || 'https://127.0.0.1:11434' });
      if (!res.stale) {
        state.operatorActionResult = res;
        renderMain();
      }
    });
    $('#btn-op-close-session', stage)?.addEventListener('click', async () => {
      const res = await callOperatorSessionEndpoint('session.close', { reason: 'OPERATOR_LOCK' });
      if (!res.stale) {
        state.operatorSessionResult = res;
        state.operatorActionResult = null;
        renderMain();
      }
    });
  } else if (state.bridgeSub === 'v21') {
    stage.innerHTML = `<p class="muted" style="margin-bottom:8px;">Below sits the unmodified frozen V2.1 7-chamber scientific laboratory committed at <code>9d88e3c4</code>.</p>`;
    if (archivedV21) {
      archivedV21.hidden = false;
      stage.appendChild(archivedV21);
    }
  } else {
    const mats = [
      { id: 'SALON_PARTICIPANT_SOP_V2_1.md', title: 'Participant SOP (V2.1)', tag: 'SOP' },
      { id: 'EVIDENCE_CAPSULE_V2_1.md', title: 'Evidence Capsule (§12)', tag: 'ARCHIVE §12' },
      { id: 'ADR_REGISTER_V2_1.md', title: 'ADR Register (V2.1)', tag: 'ADR' },
      { id: 'RECONCILED_DEFECT_REGISTER_V2_1.json', title: 'Defect Register (JSON)', tag: 'DEF-01..14' },
    ];
    const canDownload = Boolean(state.activeMaterialMeta?.downloadPermitted && state.activeMaterialBlobUrl);
    stage.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3>Verbatim Frozen V2.1 Materials (Commit 9d88e3c4)</h3>
          <div class="btn-row">
            ${mats.map((m) => `<button type="button" class="btn-chip mat-btn ${state.activeMaterialName === m.id ? 'is-selected' : ''}" data-mat="${esc(m.id)}">${esc(m.title)} (${esc(m.tag)})</button>`).join('')}
          </div>
          <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            ${canDownload
              ? `<a class="mono" href="${esc(state.activeMaterialBlobUrl)}" download="${esc(state.activeMaterialName)}">Download ${esc(state.activeMaterialName)} ↓</a>`
              : `<span class="mono muted" data-testid="material-download-suppressed">Download suppressed (${esc(state.activeMaterialMeta?.verificationStatus || 'UNVERIFIED_HELD')})</span>`}
            ${state.activeMaterialMeta ? `<span class="badge ${state.activeMaterialMeta.byteIdentityVerified ? 'badge-ok' : 'badge-warn'}" data-testid="material-verify-badge">${esc(state.activeMaterialMeta.source)} · ${esc(state.activeMaterialMeta.verificationStatus)} · ${state.activeMaterialMeta.bytes || 0}B · SHA-256 Verified: ${String(state.activeMaterialMeta.byteIdentityVerified)}</span>` : ''}
          </div>
          ${state.activeMaterialMeta?.sha256 ? `<div class="mono muted" style="font-size:0.72rem;margin-top:4px;word-break:break-all;">SHA-256: ${esc(state.activeMaterialMeta.sha256)}</div>` : ''}
          <pre class="output-box" data-testid="materials-viewer">${esc(state.activeMaterialText)}</pre>
        </div>

        <div class="card">
          <h3>Provenance, Qualification Boundaries & Reserved Successor</h3>
          <p class="muted">Preserved boundaries: <code>empirical_replication_count = 0</code>, <code>classification_replay_stability = WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED</code>, <code>release_authority = false</code>, Western Horizon at rest.</p>
          <div class="specimen-item" style="margin-bottom:10px;">
            <strong>Preserved V2/PR #1861 Historical Reservation Record (Superseded by ${esc(THOMA_RELEASE_VERSION)} THOMA Annex): ${esc(RESERVED_SUCCESSOR_MODALITY.title)}</strong>
            <div class="muted">${esc(RESERVED_SUCCESSOR_MODALITY.scopeNote)} (historical status=<code>${esc(RESERVED_SUCCESSOR_MODALITY.status)}</code>; live operator cryptographic modules execute in the unified ${esc(THOMA_RELEASE_VERSION)} THOMA annex above; external third-party credentials remain excluded on hosted/synthetic surfaces)</div>
          </div>
          ${state.provenanceMeta ? `<div style="margin-bottom:6px;"><span class="badge ${state.provenanceMeta.verified ? 'badge-ok' : 'badge-warn'}" data-testid="provenance-verify-badge">${esc(state.provenanceMeta.source)} · ${esc(state.provenanceMeta.verificationStatus)} · Verified: ${String(state.provenanceMeta.verified)}</span></div>` : ''}
          <pre class="output-box" data-testid="provenance-out">${state.provenanceMeta && !state.provenanceMeta.verified ? esc(pretty({ provenanceSuppressed: true, meta: state.provenanceMeta })) : (state.provenanceJson ? esc(pretty({ provenanceSource: state.provenanceMeta?.source || 'LOADED', verificationStatus: state.provenanceMeta?.verificationStatus, counts: state.provenanceJson.counts, frozenCommit: state.provenanceJson.frozen_source_commit, preservedCeilings: state.provenanceJson.preserved_ceilings, filesSample: (state.provenanceJson.files || []).slice(0, 6) })) : 'Loading ./preview-provenance.json...')}</pre>
        </div>
      </div>
    `;
    $$('.mat-btn', stage).forEach((btn) => {
      btn.onclick = async () => {
        const gen = custodyLifecycle.getGeneration();
        const name = btn.getAttribute('data-mat');
        if (state.activeMaterialBlobUrl) {
          custodyLifecycle.revokeBlobUrl(state.activeMaterialBlobUrl);
          state.activeMaterialBlobUrl = null;
        }
        const loaded = await loadVerbatimMaterial(name, { capturedGeneration: gen });
        if (loaded.stale || !custodyLifecycle.isCurrent(gen)) {
          if (loaded.blobUrl) custodyLifecycle.revokeBlobUrl(loaded.blobUrl);
          custodyLifecycle.recordStaleDrop();
          return;
        }
        if (state.activeMaterialBlobUrl) custodyLifecycle.revokeBlobUrl(state.activeMaterialBlobUrl);
        state.activeMaterialName = name;
        state.activeMaterialText = loaded.text;
        state.activeMaterialMeta = loaded.meta;
        state.activeMaterialBlobUrl = loaded.blobUrl;
        renderMain();
      };
    });
    if (!state.activeMaterialMeta) {
      const gen = custodyLifecycle.getGeneration();
      Promise.all([
        loadVerbatimMaterial(state.activeMaterialName, { capturedGeneration: gen }),
        state.provenanceJson
          ? Promise.resolve({ json: state.provenanceJson, meta: state.provenanceMeta })
          : loadProvenanceArchive({ capturedGeneration: gen }),
      ]).then(([mat, prov]) => {
        if (mat.stale || prov.stale || !custodyLifecycle.isCurrent(gen)) {
          if (mat.blobUrl) custodyLifecycle.revokeBlobUrl(mat.blobUrl);
          custodyLifecycle.recordStaleDrop();
          return;
        }
        if (state.activeMaterialBlobUrl && state.activeMaterialBlobUrl !== mat.blobUrl) {
          custodyLifecycle.revokeBlobUrl(state.activeMaterialBlobUrl);
        }
        state.activeMaterialText = mat.text;
        state.activeMaterialMeta = mat.meta;
        state.activeMaterialBlobUrl = mat.blobUrl;
        state.provenanceJson = prov.json;
        state.provenanceMeta = prov.meta;
        if (state.room === 'bridge' && state.bridgeSub === 'materials') renderMain();
      });
    }
  }

  $('#export-receiver-class', container).onchange = (e) => {
    const val = e.target.value;
    if (val === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT && !(state.executionBoundary === 'OPERATOR_AUTHENTICATED' && state.sessionLifecycleState === SESSION_LIFECYCLE_STATES.AUTHENTICATED)) {
      state.exportReceiverClass = RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT;
      renderMain();
      return;
    }
    state.exportReceiverClass = val;
  };
  $('#btn-export-observatory-case', container).onclick = async () => {
    const gen = custodyLifecycle.getGeneration();
    const canVault = state.executionBoundary === 'OPERATOR_AUTHENTICATED' && state.sessionLifecycleState === SESSION_LIFECYCLE_STATES.AUTHENTICATED;
    const effectiveReceiver = (state.exportReceiverClass === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT && !canVault)
      ? RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT
      : state.exportReceiverClass;
    const exported = await exportSealedObservatoryCase({
      docs: state.docs,
      lane1: state.lane1Result,
      lane2: state.lane2Result,
      beacon: state.beaconResult,
      shield: state.shieldResult,
      includeRawText: false,
      receiverClass: effectiveReceiver,
    });
    if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
    state.sealedExportJson = pretty(exported);
    renderMain();
  };
  $$('[data-bridgesub]', container).forEach((btn) => {
    btn.onclick = async () => {
      const gen = custodyLifecycle.getGeneration();
      // Rescue v21 host node before clearing stage DOM
      const v21 = $('#v21-frozen-host');
      const v21Storage = $('#v21-hidden-dock');
      if (v21 && v21Storage && v21.parentNode !== v21Storage) {
        v21.hidden = true;
        v21Storage.appendChild(v21);
      }
      const nextSub = btn.getAttribute('data-bridgesub');
      state.bridgeSub = nextSub;
      if (nextSub === 'materials') {
        const [mat, prov] = await Promise.all([
          loadVerbatimMaterial(state.activeMaterialName, { capturedGeneration: gen }),
          loadProvenanceArchive({ capturedGeneration: gen }),
        ]);
        if (mat.stale || prov.stale || !custodyLifecycle.isCurrent(gen)) {
          custodyLifecycle.recordStaleDrop();
          return;
        }
        if (state.activeMaterialBlobUrl) {
          custodyLifecycle.revokeBlobUrl(state.activeMaterialBlobUrl);
        }
        state.activeMaterialText = mat.text;
        state.activeMaterialMeta = mat.meta;
        state.activeMaterialBlobUrl = mat.blobUrl;
        state.provenanceJson = prov.json;
        state.provenanceMeta = prov.meta;
      }
      renderMain();
    };
  });
}

function renderOpsecModal() {
  const modal = $('#opsec-modal');
  if (!modal) return;
  modal.hidden = !state.opsecModalOpen;
  if (!state.opsecModalOpen) return;

  modal.innerHTML = `
    <div class="opsec-sheet" role="dialog" aria-labelledby="opsec-title">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <h3 id="opsec-title" style="margin:0;">Pre-Egress OPSEC Firewall (Advisory · Egress · Operator Auth)</h3>
        <button type="button" class="btn-secondary" id="btn-close-opsec">Close</button>
      </div>
      <p class="muted">Zero network calls happen automatically. Separately audits (1) advisory payload inspection (protected markers, PRIVATE spans, PII, SHI#, OS paths), (2) enforced egress transport rules, and (3) explicit operator approval with the staged client-side pre-egress hook remaining <code>${esc(OPERATOR_SESSION_GATE_HOOK.mode)}</code> (distinct from the active hosted login boundary at <code>/api/khonapolit?operation=recon-salon-session</code>).</p>
      <label class="field-label" for="opsec-mode-sel">Relay Mode</label>
      <select id="opsec-mode-sel">
        <option value="sealed_mission_packet" ${state.opsecMode === 'sealed_mission_packet' ? 'selected' : ''}>Offline Sealed Packet (Zero Network)</option>
        <option value="localhost_relay" ${state.opsecMode === 'localhost_relay' ? 'selected' : ''}>Localhost HTTP (127.0.0.1 / localhost only)</option>
        <option value="byok_cloud_gated" ${state.opsecMode === 'byok_cloud_gated' ? 'selected' : ''}>Opt-In Cloud API Relay (HTTPS + RAM-only Key)</option>
      </select>
      <label class="field-label" for="opsec-url">Endpoint URL</label>
      <input type="url" id="opsec-url" value="${esc(state.opsecEndpoint)}">
      <label class="field-label" for="opsec-payload">Proposed Outbound Payload</label>
      <textarea id="opsec-payload" class="mono" rows="4">${esc(state.opsecPayload || '')}</textarea>
      <div class="btn-row" style="flex-direction:column;align-items:flex-start;gap:4px;">
        <label class="field-label"><input type="checkbox" id="opsec-has-key" ${state.opsecHasKey ? 'checked' : ''}> RAM-only API Key supplied (never persisted to disk/storage)</label>
        <label class="field-label"><input type="checkbox" id="opsec-confirmed" ${state.opsecConfirmed ? 'checked' : ''}> Explicit contemporaneous operator authorization for single inspection</label>
      </div>
      <div class="btn-row">
        <button type="button" class="btn-primary" id="btn-run-opsec-check">Inspect Three-Layer Pre-Egress Safety</button>
      </div>
      ${state.opsecResult ? `<pre class="output-box" data-testid="opsec-out">${esc(pretty(state.opsecResult))}</pre>` : ''}
    </div>
  `;

  $('#btn-close-opsec', modal).onclick = () => {
    state.opsecPayload = $('#opsec-payload', modal)?.value ?? state.opsecPayload;
    state.opsecHasKey = Boolean($('#opsec-has-key', modal)?.checked);
    state.opsecModalOpen = false;
    renderOpsecModal();
  };
  $('#btn-run-opsec-check', modal).onclick = async () => {
    const gen = custodyLifecycle.getGeneration();
    const mode = $('#opsec-mode-sel', modal).value;
    const endpoint = $('#opsec-url', modal).value;
    const payloadText = $('#opsec-payload', modal).value;
    const hasKey = Boolean($('#opsec-has-key', modal).checked);
    const confirmed = $('#opsec-confirmed', modal).checked;
    const res = await inspectPreEgressFirewall({
      mode,
      endpointUrl: endpoint,
      payloadText,
      apiKeyPresent: hasKey,
      operatorConfirmed: confirmed,
      privateDocs: state.docs,
    });
    if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
    state.opsecMode = mode;
    state.opsecEndpoint = endpoint;
    state.opsecPayload = payloadText;
    state.opsecHasKey = hasKey;
    state.opsecConfirmed = confirmed;
    state.opsecResult = res;
    renderOpsecModal();
  };
}

function renderOperatorIngressModal() {
  const modal = $('#operator-ingress-modal');
  if (!modal) return;
  modal.hidden = !state.operatorIngressModalOpen;
  if (!state.operatorIngressModalOpen) return;

  const isLocalDaemon = state.liveOp?.bridgeKind === 'NODE_OS_DAEMON';
  const isPythonHost = state.liveOp?.bridgeKind === 'LOCAL_PYTHON_HOST';
  const isPythonAuthed = isPythonHost && Boolean(state.liveOp?.authenticated);
  const isOfflineStandalone = typeof window !== 'undefined' && window.location?.protocol === 'file:';
  modal.innerHTML = `
    <div class="opsec-sheet" role="dialog" aria-modal="true" aria-labelledby="op-ingress-title">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <h3 id="op-ingress-title" style="margin:0;">TD613 · Operator Secret Sign-In Membrane</h3>
        <button type="button" class="btn-secondary" id="btn-close-op-ingress">Close</button>
      </div>
      <p class="muted">Enters an operator credential directly over the active runtime boundary (<code>${isLocalDaemon ? '127.0.0.1 NODE_OS_DAEMON (/local-api/auth/login)' : isPythonHost ? '127.0.0.1 LOCAL_PYTHON_HOST (cookie + CSRF authenticated)' : isOfflineStandalone ? 'OFFLINE_STANDALONE (file://)' : 'HOSTED (/api/khonapolit?operation=recon-salon-session)'}</code>). Secret buffers are cleared from input fields immediately on submit and never persisted to Web Storage.</p>
      ${isPythonAuthed ? `
        <p class="badge badge-ok">Companion Python Loopback Host session is active and CSRF-authenticated. Manage keys and lock the console in Room 5 (Bridge &amp; Archive).</p>
        <div class="btn-row"><button type="button" class="btn-primary" id="btn-go-workbench-room5">Open Cryptographic Console in Room 5</button></div>
      ` : isPythonHost ? `
        <p class="badge badge-warn">Companion Python Loopback Host session expired or locked. Re-authenticate via the local loopback login page before continuing.</p>
        <div class="btn-row">
          <a class="btn-primary" href="/" style="display:inline-flex;align-items:center;padding:8px 14px;text-decoration:none;border-radius:8px;">Open Local Python Login Gate (/)</a>
          <button type="button" class="btn-secondary" id="btn-go-workbench-room5">Open Room 5 Console</button>
        </div>
      ` : isOfflineStandalone ? `
        <p class="badge badge-ok">Standalone file:// runtime already permits offline in-tab workbench execution in Room 5 (Bridge &amp; Archive).</p>
        <div class="btn-row"><button type="button" class="btn-primary" id="btn-go-workbench-room5">Open Cryptographic Console in Room 5</button></div>
      ` : `
        <label class="field-label" for="modal-op-secret">Operator Access Secret</label>
        <input type="password" id="modal-op-secret" data-testid="modal-op-secret" autocomplete="off" placeholder="Enter operator secret">
        ${state.operatorIngressError ? `<p class="badge badge-danger" role="alert" style="margin-top:6px;">${esc(state.operatorIngressError)}</p>` : ''}
        <div class="btn-row">
          <button type="button" class="btn-primary" id="btn-submit-op-ingress">Sign In &amp; Open Workbench</button>
          <button type="button" class="btn-secondary" id="btn-go-workbench-room5">Jump to Room 5 Console</button>
        </div>
      `}
    </div>
  `;

  $('#btn-close-op-ingress', modal).onclick = () => {
    state.operatorIngressModalOpen = false;
    state.operatorIngressError = null;
    renderOperatorIngressModal();
    renderTools();
  };
  $('#btn-go-workbench-room5', modal)?.addEventListener('click', () => {
    state.operatorIngressModalOpen = false;
    state.room = 'bridge';
    state.bridgeSub = 'symbiotic';
    renderMain();
  });
  const submitIngress = async () => {
    const gen = custodyLifecycle.getGeneration();
    const inp = $('#modal-op-secret', modal);
    const secret = inp ? inp.value : '';
    if (inp) inp.value = '';
    state.operatorIngressError = null;
    if (isLocalDaemon) {
      let resp = null;
      let json = null;
      try {
        resp = await fetch('/local-api/auth/login', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ operator_secret: secret }),
        });
        json = await resp.json().catch(() => null);
      } catch (err) {
        if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
        state.operatorIngressError = err?.message || 'LOCAL_AUTH_FETCH_FAILED';
        renderOperatorIngressModal();
        return;
      }
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      if (!resp.ok || !json?.ok) {
        state.operatorIngressError = json?.error_code || 'INVALID_OPERATOR_SECRET';
        renderOperatorIngressModal();
        return;
      }
      await probeLocalOperatorBridge(state.liveOp);
      if (!custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      registerLiveBoundary();
    } else {
      const res = await callOperatorSessionEndpoint('session.create', { access_secret: secret }, { executionBoundary: 'PUBLIC_UNAUTHENTICATED' });
      if (res.stale || !custodyLifecycle.isCurrent(gen)) { custodyLifecycle.recordStaleDrop(); return; }
      state.operatorSessionResult = res;
      if (!res.ok) {
        state.operatorIngressError = res.body?.error?.code || 'AUTHENTICATION_FAILED';
        renderOperatorIngressModal();
        return;
      }
    }
    state.operatorIngressModalOpen = false;
    state.room = 'bridge';
    state.bridgeSub = 'symbiotic';
    renderMain();
  };
  $('#btn-submit-op-ingress', modal)?.addEventListener('click', submitIngress);
  const modalSecretInp = $('#modal-op-secret', modal);
  if (modalSecretInp) {
    modalSecretInp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); submitIngress(); }
    });
    modalSecretInp.focus();
  } else {
    $('#btn-close-op-ingress', modal)?.focus();
  }
}

function renderExitModal() {
  const modal = $('#exit-modal');
  if (!modal) return;
  modal.hidden = !state.exitModalOpen;
  if (!state.exitModalOpen) return;

  modal.innerHTML = `
    <div class="opsec-sheet" role="dialog" aria-labelledby="exit-title">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <h3 id="exit-title" style="margin:0;">Scoped Human Exit, Rest &amp; Archive Custody Controls</h3>
        <button type="button" class="btn-secondary" id="btn-close-exit">Close</button>
      </div>
      <p class="muted">Separates visual rest, privacy shutter, case reset, scoped storage cleanup (preserving unrelated TD613 apps), and verified exit across both Observatory state and the preserved V2.1 7-chamber DOM.</p>
      <div class="btn-row">
        <button type="button" class="btn-secondary" id="btn-exit-visual-rest">${state.visualRestOnly ? 'Resume Visual Field Motion' : '1. Visual Rest (Pause Motion Only)'}</button>
        <button type="button" class="btn-secondary" id="btn-exit-privacy-shutter">2. Privacy Shutter (Veil Screen, Keep Case)</button>
        <button type="button" class="btn-secondary" id="btn-exit-case-reset">3. Case Reset Only (Keep Storage)</button>
        <button type="button" class="btn-secondary" id="btn-exit-scoped-storage">4. Scoped Storage Cleanup Only</button>
        <button type="button" class="btn-primary" id="btn-exit-verified" data-testid="btn-verified-exit">5. Execute Verified Exit &amp; 7-Chamber Scrub</button>
      </div>
      ${state.exitReceipt ? `<pre class="output-box" data-testid="exit-receipt-out">${esc(pretty(state.exitReceipt))}</pre>` : ''}
    </div>
  `;

  $('#btn-close-exit', modal).onclick = () => {
    state.exitModalOpen = false;
    renderMain();
  };
  $('#btn-exit-visual-rest', modal).onclick = () => {
    state.visualRestOnly = !state.visualRestOnly;
    state.restActive = false;
    state.exitReceipt = {
      action: 'VISUAL_REST_TOGGLED',
      visualPaused: state.visualRestOnly,
      privacyVeiled: false,
      casePreserved: true,
      storageUntouched: true,
    };
    renderMain();
  };
  $('#btn-exit-privacy-shutter', modal).onclick = () => {
    state.exitModalOpen = false;
    state.restActive = true;
    state.exitReceipt = null;
    renderMain();
  };
  $('#btn-exit-case-reset', modal).onclick = () => runHostedExitOrResetReconciliation({ mode: 'CASE_RESET' });
  $('#btn-exit-scoped-storage', modal).onclick = () => {
    const storageReport = clearScopedObservatoryStorage();
    state.exitReceipt = {
      action: 'SCOPED_STORAGE_CLEANUP_ONLY',
      storageReport,
      residualAudit: auditResidualCustody({ observatoryState: state, lifecycle: custodyLifecycle }),
    };
    renderMain();
  };
  $('#btn-exit-verified', modal).onclick = () => runHostedExitOrResetReconciliation({ mode: 'VERIFIED_EXIT' });
}

let exitReconciliationInFlight = null;

function runHostedExitOrResetReconciliation({ mode = 'VERIFIED_EXIT' } = {}) {
  if (exitReconciliationInFlight) return exitReconciliationInFlight;
  const p = runHostedExitOrResetReconciliationImpl({ mode }).finally(() => {
    if (exitReconciliationInFlight === p) exitReconciliationInFlight = null;
  });
  exitReconciliationInFlight = p;
  return p;
}

async function runHostedExitOrResetReconciliationImpl({ mode = 'VERIFIED_EXIT' } = {}) {
  const isVerifiedExit = mode === 'VERIFIED_EXIT';
  const prevSession = state.operatorSession;
  const prevLifecycleState = state.sessionLifecycleState;
  const prevLiveOpKind = state.liveOp?.bridgeKind || 'NONE';
  const hasPending = pendingSessionTransitions.size > 0;
  const pendingPromise = hasPending
    ? Promise.allSettled([...pendingSessionTransitions].map((t) => t.promise))
    : null;
  const endpoint = prevSession?.endpoint || state.sessionEndpoint || '/api/khonapolit?operation=recon-salon-session';
  const locProto = typeof window !== 'undefined' && window.location?.protocol ? window.location.protocol : 'file:';
  const isOffline = locProto === 'file:';
  const isLocalBridge = prevLiveOpKind !== 'NONE' && prevLiveOpKind !== 'STANDALONE_FILE';
  const hadActive = Boolean(prevSession && prevSession.authenticated);

  // OG-04.3: Never skip hosted remote reconciliation on cached CONFIRMED_ANONYMOUS or
  // REVOCATION_ACKNOWLEDGED state; skip only when actually on offline file:// or a verified
  // localhost operator daemon / Python host (which owns its own local revocation lifecycle).
  const canSkipHosted = Boolean(isOffline || isLocalBridge);

  const lifecycleTransition = custodyLifecycle.advanceGeneration(mode);
  const exitGen = custodyLifecycle.getGeneration();
  const localTermination = isVerifiedExit
    ? custodyLifecycle.terminateLocalBoundaries(mode)
    : Promise.resolve({ attempted: false, terminatedCount: 0, unresolvedCount: 0, preservedForCaseReset: true, status: 'PRESERVED_FOR_CASE_RESET_ONLY' });
  const storageReport = isVerifiedExit ? clearScopedObservatoryStorage() : null;
  const v21Scrub = isVerifiedExit ? scrubV21ChamberDom() : null;
  const transientScrub = isVerifiedExit ? scrubTransientObservatoryInputs() : null;

  const next = initialState();
  next.operatorSession = null;
  next.exportReceiverClass = RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT;
  next.executionBoundary = resolveClientExecutionBoundary({ locationProtocol: locProto, operatorSession: null });
  next.sessionLifecycleState = (isOffline || isLocalBridge)
    ? SESSION_LIFECYCLE_STATES.OFFLINE_STANDALONE
    : SESSION_LIFECYCLE_STATES.REVOCATION_PENDING;

  const initialInvalidation = {
    schema: 'td613.recon-salon.operator-session-invalidation/v1',
    hadActiveSession: hadActive,
    confirmedAnonymousBeforeExit: false,
    localCleanupComplete: true,
    localSessionCleared: true,
    remoteRevocationAttempted: !canSkipHosted,
    remoteRevocationDispatched: false,
    remoteRevocationAcknowledged: false,
    remoteRevocationUnresolved: !canSkipHosted,
    remoteStatus: isOffline
      ? 'NOT_APPLICABLE_OFFLINE'
      : isLocalBridge
        ? 'NOT_APPLICABLE_LOCAL_BRIDGE'
        : 'PENDING_REMOTE_RECONCILIATION',
    resultingLifecycleState: next.sessionLifecycleState,
    serverSessionRevoked: false,
    nextBoundary: next.executionBoundary,
  };

  if (isVerifiedExit) {
    frontDoorLocalArchiveUnlocked = false;
    frontDoorDevUnkeyedUnlocked = false;
    sharedAccessControlState = null;
    frontDoorGateMessage = 'Verified exit completed; operator membrane relocked.';
    frontDoorGateMessageTone = 'neutral';
    state = {
      ...next,
      visualRestOnly: true,
      exitModalOpen: true,
      exitReceipt: {
        schema: 'td613.recon-salon.verified-exit-receipt/v1',
        action: 'VERIFIED_EXIT',
        executedAtUtc: new Date().toISOString(),
        lifecycleTransition,
        privateProcessTermination: { status: 'TERMINATION_PENDING' },
        priorSessionLifecycleState: prevLifecycleState,
        operatorSessionInvalidation: initialInvalidation,
        storageReport,
        v21Scrub,
        transientScrub,
        residualAudit: { status: 'AUDIT_PENDING_LOCAL_TERMINATION', passed: false },
      },
    };
  } else {
    state = {
      ...next,
      exitModalOpen: true,
      exitReceipt: {
        action: 'CASE_RESET_ONLY',
        storageTouched: false,
        sevenChamberDomScrubbed: false,
        caseResetToPracticeBaseline: true,
        lifecycleTransition,
        privateProcessTermination: { status: 'TERMINATION_PENDING' },
        priorSessionLifecycleState: prevLifecycleState,
        operatorSessionInvalidation: initialInvalidation,
      },
    };
  }
  renderMain();

  const privateProcessTermination = await localTermination;
  // R05: Re-arm live boundary hook and local runtime availability so second-cycle logins & exits remain protected
  registerLiveBoundary();
  if (custodyLifecycle.isCurrent(exitGen)) {
    await probeLocalOperatorBridge(state.liveOp).catch(() => false);
  }
  if (custodyLifecycle.isCurrent(exitGen) && state.exitReceipt) {
    state.exitReceipt.privateProcessTermination = privateProcessTermination;
    if (isVerifiedExit) {
      state.exitReceipt.residualAudit = auditResidualCustody({ observatoryState: state, lifecycle: custodyLifecycle });
    }
    renderMain();
  }

  if (!canSkipHosted) {
    const resolved = await invalidateOperatorSessionOnExit({
      activeSession: prevSession,
      sessionLifecycleState: prevLifecycleState,
      hasPendingTransition: hasPending,
      pendingTransitionsPromise: pendingPromise,
      exitReason: mode,
      sessionEndpoint: endpoint,
      locationProtocol: locProto,
    });
    if (custodyLifecycle.isCurrent(exitGen) && state.exitReceipt) {
      state.sessionLifecycleState = resolved.resultingLifecycleState || SESSION_LIFECYCLE_STATES.REVOCATION_UNRESOLVED;
      state.exitReceipt.operatorSessionInvalidation = resolved;
      state.operatorSessionResult = resolved;
      renderMain();
    }
  }
}

function renderMain() {
  // Always safely dock frozen V2.1 host before rebuilding stage unless staying on bridge -> v21
  const v21 = $('#v21-frozen-host');
  const v21Dock = $('#v21-hidden-dock');
  if (v21 && v21Dock && !(state.room === 'bridge' && state.bridgeSub === 'v21')) {
    v21.hidden = true;
    if (v21.parentNode !== v21Dock) v21Dock.appendChild(v21);
  }

  renderFrontDoorGate();
  renderRoomTabs();
  renderTools();
  refreshSignalBar();
  renderBridgeDrawer();
  renderOpsecModal();
  renderOperatorIngressModal();
  renderExitModal();

  const stage = $('#obs-main-stage');
  if (!stage) return;
  if (state.room === 'play') renderPlayRoom(stage);
  else if (state.room === 'spyglass') renderSpyglassRoom(stage);
  else if (state.room === 'beacon') renderBeaconRoom(stage);
  else if (state.room === 'bench') renderBenchRoom(stage);
  else renderBridgeRoom(stage);

  renderHmaRoomAnnex(stage, state, { custodyLifecycle, onUpdate: renderMain });
}

function bindGlobalChrome() {
  const nav = $('#obs-nav');
  if (nav) {
    nav.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-room]');
      if (!btn) return;
      state.room = btn.getAttribute('data-room');
      renderMain();
    });
  }
  $('#btn-open-operator-ingress')?.addEventListener('click', () => {
    state.operatorIngressModalOpen = true;
    renderOperatorIngressModal();
    renderTools();
  });
  $('#btn-shared-access-control')?.addEventListener('click', () => {
    void handleOwnerSharedAccessToggle();
  });
  $('#btn-lock-gate')?.addEventListener('click', () => {
    void lockFrontDoorSession();
  });
  $('#recon-gate-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const inp = $('#recon-gate-secret');
    const secret = inp ? inp.value : '';
    if (inp) inp.value = '';
    void submitFrontDoorSecret(secret);
  });
  $('#recon-gate-file-input')?.addEventListener('change', async (ev) => {
    const fileInput = ev.target;
    const file = fileInput?.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      fileInput.value = '';
      await submitFrontDoorSecret(text);
    } catch {
      fileInput.value = '';
      frontDoorGateMessage = 'Unable to read selected key file.';
      frontDoorGateMessageTone = 'error';
      renderFrontDoorGate();
    }
  });
  $('#btn-toggle-register')?.addEventListener('click', () => {
    state.registerMode = state.registerMode === 'plain' ? 'formal' : 'plain';
    renderMain();
  });
  $('#btn-toggle-quiet')?.addEventListener('click', () => {
    state.quietMode = !state.quietMode;
    renderMain();
  });
  $('#btn-toggle-bridge')?.addEventListener('click', () => {
    state.bridgeOpen = !state.bridgeOpen;
    renderBridgeDrawer();
    renderTools();
  });
  $('#bridge-drawer')?.addEventListener('click', (ev) => {
    if (ev.target.id === 'btn-close-bridge') {
      state.bridgeOpen = false;
      renderBridgeDrawer();
      renderTools();
    } else if (ev.target.hasAttribute('data-bridge-lang')) {
      state.bridgeLang = ev.target.getAttribute('data-bridge-lang');
      renderBridgeDrawer();
    }
  });
  $('#btn-cycle-theme')?.addEventListener('click', () => {
    const idx = (REGISTERS.indexOf(state.registerTheme) + 1) % REGISTERS.length;
    state.registerTheme = REGISTERS[idx];
    renderTools();
    if (fieldController) fieldController.renderOnce();
  });
  $('#btn-toggle-rest')?.addEventListener('click', () => {
    state.restActive = !state.restActive;
    renderTools();
  });
  $('#btn-resume-rest')?.addEventListener('click', () => {
    state.restActive = false;
    state.visualRestOnly = false;
    renderTools();
  });
  $('#btn-pause-field-only')?.addEventListener('click', () => {
    state.restActive = false;
    state.visualRestOnly = true;
    renderTools();
  });
  $('#btn-clear-leave')?.addEventListener('click', () => {
    state.exitModalOpen = true;
    renderExitModal();
    renderTools();
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (state.restActive) { state.restActive = false; state.visualRestOnly = false; renderTools(); return; }
      if (state.exitModalOpen) { state.exitModalOpen = false; renderMain(); return; }
      if (state.operatorIngressModalOpen) { state.operatorIngressModalOpen = false; state.operatorIngressError = null; renderOperatorIngressModal(); renderTools(); return; }
      if (state.opsecModalOpen) {
        state.opsecPayload = $('#opsec-payload')?.value ?? state.opsecPayload;
        state.opsecHasKey = Boolean($('#opsec-has-key')?.checked);
        state.opsecModalOpen = false;
        renderOpsecModal();
        return;
      }
      if (state.bridgeOpen) { state.bridgeOpen = false; renderBridgeDrawer(); renderTools(); return; }
      if (state.liveOp?.pendingExportKind) { state.liveOp.pendingExportKind = null; renderMain(); return; }
    }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(ev.target.tagName)) return;
    if (ev.key === '?') {
      state.bridgeOpen = !state.bridgeOpen;
      renderBridgeDrawer();
      renderTools();
    } else if (ev.key === 'q' || ev.key === 'Q') {
      state.quietMode = !state.quietMode;
      renderMain();
    } else if (ev.key === 'r' || ev.key === 'R') {
      state.restActive = !state.restActive;
      renderTools();
    }
  });
}

async function callOperatorSessionEndpoint(operation, payload = {}, { executionBoundary = state.executionBoundary } = {}) {
  if (typeof window !== 'undefined' && window.location?.protocol === 'file:') {
    state.sessionLifecycleState = SESSION_LIFECYCLE_STATES.OFFLINE_STANDALONE;
    return {
      ok: false,
      httpStatus: null,
      offlineStandalone: true,
      stale: false,
      error: { code: 'offline-boundary-local-only', message: 'Offline standalone execution executes locally without server session endpoints.' },
    };
  }
  const gen = custodyLifecycle.getGeneration();
  const priorLifecycle = state.sessionLifecycleState;
  const reqId = `obs-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const abortHandle = custodyLifecycle.createAbortSignal();
  const transition = { id: reqId, operation, generation: gen, promise: null };

  if (operation !== 'session.status' || priorLifecycle !== SESSION_LIFECYCLE_STATES.HOSTED_STATUS_UNRESOLVED) {
    state.sessionLifecycleState = SESSION_LIFECYCLE_STATES.SESSION_TRANSITION_PENDING;
    refreshSignalBar();
  }

  const reqPromise = (async () => {
    try {
      const resp = await fetch(state.sessionEndpoint || '/api/khonapolit?operation=recon-salon-session', {
        method: 'POST',
        credentials: 'same-origin',
        signal: abortHandle.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schema: 'td613.recon-salon.session-request/v1',
          request_id: reqId,
          operation,
          execution_boundary: executionBoundary === 'OFFLINE_STANDALONE' ? 'PUBLIC_UNAUTHENTICATED' : executionBoundary,
          intent: state.operatorSession?.intent_nonce ? { nonce: state.operatorSession.intent_nonce } : undefined,
          payload,
        }),
      });
      const json = await resp.json().catch(() => null);
      if (!custodyLifecycle.isCurrent(gen)) {
        custodyLifecycle.recordStaleDrop();
        if (json?.session?.authenticated && json?.session?.intent_nonce) {
          invalidateOperatorSessionOnExit({
            activeSession: json.session,
            sessionLifecycleState: SESSION_LIFECYCLE_STATES.AUTHENTICATED,
            exitReason: 'STALE_POST_EXIT_RECONCILIATION',
            sessionEndpoint: state.sessionEndpoint || '/api/khonapolit?operation=recon-salon-session',
          }).catch(() => {});
        }
        return { ok: false, stale: true, httpStatus: resp.status, body: json };
      }

      if (json?.session?.authenticated && json.execution_boundary === 'OPERATOR_AUTHENTICATED') {
        state.operatorSession = {
          ...json.session,
          endpoint: state.sessionEndpoint || '/api/khonapolit?operation=recon-salon-session',
          boundary: 'OPERATOR_AUTHENTICATED',
        };
        state.sessionLifecycleState = SESSION_LIFECYCLE_STATES.AUTHENTICATED;
      } else if (operation === 'session.close') {
        state.operatorSession = null;
        state.sessionLifecycleState = (resp.ok && resp.status === 200 && json?.ok && json?.data?.sessionRevoked)
          ? SESSION_LIFECYCLE_STATES.REVOCATION_ACKNOWLEDGED
          : SESSION_LIFECYCLE_STATES.REVOCATION_UNRESOLVED;
      } else if (operation === 'session.status' && resp.ok && resp.status === 200 && json?.ok && json?.session?.authenticated === false) {
        state.operatorSession = null;
        state.sessionLifecycleState = SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS;
      } else if (operation === 'session.create' && (resp.status === 401 || resp.status === 403)) {
        state.operatorSession = null;
        state.sessionLifecycleState = priorLifecycle === SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS
          ? SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS
          : SESSION_LIFECYCLE_STATES.HOSTED_STATUS_UNRESOLVED;
      } else if (resp.status === 401) {
        state.operatorSession = null;
        state.sessionLifecycleState = json?.error?.code === 'session-revoked-by-verified-exit'
          ? SESSION_LIFECYCLE_STATES.REVOCATION_ACKNOWLEDGED
          : SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS;
      } else {
        state.operatorSession = null;
        state.sessionLifecycleState = SESSION_LIFECYCLE_STATES.HOSTED_STATUS_UNRESOLVED;
      }

      state.executionBoundary = resolveClientExecutionBoundary({ operatorSession: state.operatorSession });
      if (state.executionBoundary !== 'OPERATOR_AUTHENTICATED' && state.exportReceiverClass === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT) {
        state.exportReceiverClass = RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT;
      }
      return {
        ok: Boolean(resp.ok && json?.ok),
        httpStatus: resp.status,
        body: json,
        stale: false,
      };
    } catch (err) {
      if (!custodyLifecycle.isCurrent(gen)) {
        custodyLifecycle.recordStaleDrop();
        return { ok: false, stale: true, httpStatus: null, body: null };
      }
      state.operatorSession = null;
      state.executionBoundary = resolveClientExecutionBoundary({ operatorSession: null });
      state.sessionLifecycleState = priorLifecycle === SESSION_LIFECYCLE_STATES.AUTHENTICATED
        ? SESSION_LIFECYCLE_STATES.REVOCATION_UNRESOLVED
        : SESSION_LIFECYCLE_STATES.HOSTED_STATUS_UNRESOLVED;
      if (state.exportReceiverClass === RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT) {
        state.exportReceiverClass = RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT;
      }
      return {
        ok: false,
        httpStatus: null,
        transportError: err?.message || 'Session endpoint unavailable',
        body: null,
        stale: false,
      };
    }
  })();

  transition.promise = reqPromise;
  pendingSessionTransitions.add(transition);
  try {
    return await reqPromise;
  } finally {
    pendingSessionTransitions.delete(transition);
    if (typeof abortHandle.release === 'function') abortHandle.release();
  }
}

const LIVE_BOUNDARY_HANDLE = {
  terminate: () => terminateLocalOperatorBridgeSession(state.liveOp, (lbl) => {
    state.localSecretBoundaryState = lbl;
  }),
};

function registerLiveBoundary() {
  custodyLifecycle.registerLocalBoundary(LIVE_BOUNDARY_HANDLE);
}

function bootObservatory() {
  fieldController = createObservatoryField($('#observatory-field-canvas'), () => ({
    room: state.room,
    registerTheme: state.registerTheme,
    condNorm: state.apertureResult?.svd?.rank_restricted_condition_number
      ? Math.min(1, Math.log10(Math.max(1, state.apertureResult.svd.rank_restricted_condition_number)) / 4)
      : 0.25,
    pinchCollapse: Boolean(state.shieldResult?.pinch?.pinchCollapse),
    ruptureActive: Boolean(state.beaconResult?.closureDeclared && state.beaconResult?.dualReceiver?.flags?.hasRupture),
  }));
  registerLiveBoundary();
  bindGlobalChrome();
  initDrillCase();
  renderMain();

  const bootGen = custodyLifecycle.getGeneration();
  probeLocalOperatorBridge(state.liveOp, {
    onCrossTabLogout: () => {
      state.localSecretBoundaryState = 'STANDBY_SYNTHETIC_ONLY';
      frontDoorGateMessage = 'Local operator session ended in another tab. Re-authenticate to continue.';
      frontDoorGateMessageTone = 'neutral';
      renderMain();
    },
  }).then((bridgeActive) => {
    if (!custodyLifecycle.isCurrent(bootGen)) { custodyLifecycle.recordStaleDrop(); return; }
    if (bridgeActive) {
      frontDoorBootComplete = true;
      registerLiveBoundary();
      const ctx = resolveFrontDoorGateContext();
      if (ctx.mode === 'LOCAL_ARCHIVE_PBKDF2') {
        state.localSecretBoundaryState = frontDoorLocalArchiveUnlocked ? 'LOCAL_GATE_PBKDF2_UNLOCKED' : 'LOCAL_GATE_PBKDF2_LOCKED';
        frontDoorGateMessage = frontDoorLocalArchiveUnlocked
          ? 'Local archive operator boundary unlocked (RAM-only).'
          : 'Locked — enter your off-GitHub operator gate secret or drop TD613_RECON_SALON_LOCAL_GATE_KEY.txt.';
        frontDoorGateMessageTone = frontDoorLocalArchiveUnlocked ? 'ok' : 'neutral';
      } else if (ctx.mode === 'LOCAL_ARCHIVE_UNKEYED_DEV') {
        state.localSecretBoundaryState = 'STANDALONE_UNKEYED_DEV';
        frontDoorGateMessage = 'Unkeyed offline dev build — no PBKDF2 operator key bound.';
        frontDoorGateMessageTone = 'neutral';
      } else {
        state.localSecretBoundaryState = state.liveOp.vaultSessionActive
          ? (state.liveOp.bridgeKind === 'NODE_OS_DAEMON' ? 'DAEMON_KEY_LOADED' : 'TAB_KEY_LOADED')
          : state.liveOp.bridgeKind === 'NODE_OS_DAEMON'
            ? (state.liveOp.authenticated ? 'DAEMON_AUTHENTICATED' : 'DAEMON_LOCKED')
            : `${state.liveOp.bridgeKind}_READY`;
        frontDoorGateMessage = state.liveOp.authenticated
          ? 'Local loopback operator boundary verified.'
          : 'Enter your local operator secret to unlock the isolated loopback daemon.';
        frontDoorGateMessageTone = state.liveOp.authenticated ? 'ok' : 'neutral';
      }
      renderMain();
      return;
    }
    if (typeof window !== 'undefined' && window.location?.protocol !== 'file:' && typeof fetch === 'function') {
      callOperatorSessionEndpoint('session.status', {}, { executionBoundary: 'PUBLIC_UNAUTHENTICATED' }).then((res) => {
        if (!custodyLifecycle.isCurrent(bootGen) || res?.stale) return;
        frontDoorBootComplete = true;
        if (res?.body || res?.transportError || res?.httpStatus) {
          state.operatorSessionResult = res;
        }
        if (state.operatorSession?.authenticated) {
          frontDoorGateMessage = `Signed hosted session active (${state.operatorSession.role || 'OPERATOR'}).`;
          frontDoorGateMessageTone = 'ok';
          if (state.operatorSession.role === 'OWNER') {
            void refreshHostedSharedAccessControl(bootGen);
          }
        } else {
          frontDoorGateMessage = res?.transportError
            ? 'Hosted operator session endpoint unreachable; front-door boundary remains closed.'
            : 'Enter your Recon Salon operator access secret to open a signed session.';
          frontDoorGateMessageTone = res?.transportError ? 'error' : 'neutral';
        }
        renderMain();
      });
    } else {
      frontDoorBootComplete = true;
      const ctx = resolveFrontDoorGateContext();
      frontDoorGateMessage = ctx.mode === 'LOCAL_ARCHIVE_PBKDF2'
        ? 'Enter your off-GitHub operator gate secret or drop TD613_RECON_SALON_LOCAL_GATE_KEY.txt.'
        : 'Unkeyed offline development build — no PBKDF2 operator key bound.';
      frontDoorGateMessageTone = 'neutral';
      renderMain();
    }
  });

  if (typeof window !== 'undefined') {
    window.__td613ObservatoryLifecycle = {
      getStats: () => custodyLifecycle.getStats(),
      auditResidualCustody: () => auditResidualCustody({ observatoryState: state, lifecycle: custodyLifecycle }),
      verifyMaterialBytes: verifyFrozenMaterialBytes,
      verifyProvenanceBytes: verifyProvenanceArchiveBytes,
      runSerializedFadtAudit: auditSerializedDisclosureQuotient,
      hasSensitiveExportState: () => Boolean(
        state.sealedExportJson || state.missionPacketResult || state.custodyLockResult || state.opsecResult || state.activeMaterialBlobUrl || state.operatorSession,
      ),
      getExecutionBoundary: () => state.executionBoundary,
      getSessionLifecycleState: () => state.sessionLifecycleState,
      runSessionReconciliationFadtAudit: auditSessionReconciliationQuotient,
      launchDeferredExport: (gateOrMs = 80, receiverClass = RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT) => {
        const gen = custodyLifecycle.getGeneration();
        const docsSnapshot = state.docs;
        const gatePromise = typeof gateOrMs === 'number'
          ? new Promise((r) => { setTimeout(r, gateOrMs); })
          : Promise.resolve(gateOrMs);
        return gatePromise.then(async () => {
          const exported = await exportSealedObservatoryCase({
            docs: docsSnapshot,
            receiverClass,
            includeRawText: false,
          });
          if (!custodyLifecycle.isCurrent(gen)) {
            custodyLifecycle.recordStaleDrop();
            return { applied: false, stale: true, capturedGeneration: gen, currentGeneration: custodyLifecycle.getGeneration() };
          }
          state.sealedExportJson = pretty(exported);
          renderMain();
          return { applied: true, stale: false, capturedGeneration: gen, currentGeneration: custodyLifecycle.getGeneration() };
        });
      },
      launchDeferredMissionCompile: (gateOrMs = 80) => {
        const gen = custodyLifecycle.getGeneration();
        const docsSnapshot = state.docs;
        const gatePromise = typeof gateOrMs === 'number'
          ? new Promise((r) => { setTimeout(r, gateOrMs); })
          : Promise.resolve(gateOrMs);
        return gatePromise.then(async () => {
          const res = await compileSymbioticMissionPacket({
            taskSummary: 'Deferred late mission compile check',
            docs: docsSnapshot,
          });
          if (!custodyLifecycle.isCurrent(gen)) {
            custodyLifecycle.recordStaleDrop();
            return { applied: false, stale: true, capturedGeneration: gen, currentGeneration: custodyLifecycle.getGeneration() };
          }
          state.missionPacketResult = res;
          renderMain();
          return { applied: true, stale: false, capturedGeneration: gen, currentGeneration: custodyLifecycle.getGeneration() };
        });
      },
    };
  }
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootObservatory);
  } else {
    bootObservatory();
  }
}
