/**
 * Recon Salon — Spatial Exhibition Controller (recon-salon-preview/v2.0.0)
 *
 * Passed through The Same Floor Twice:
 *   - Living kinetic glyph typography (`Recon Salon`) responding to mathematical tension
 *   - Single coordinated rAF loop with instant Rest (𝄐) zero-motion freeze & hidden-tab pause
 *   - 3 bespoke Recon Salon registers (Nocturne · Velvet Stage · Archival Parchment)
 *   - 100% live frozen engine bindings (`../../engine/reconstruction-lab/index.js`) with
 *     seamless bidirectional sync to frozen `../reconstruction-lab/lab-ui.js` controls
 *   - Zero mutations to frozen scientific apparatus; all qualification ceilings preserved
 */

import {
  V21_GRADED_PERTURBATION_LADDER,
  DEV_PERTURBATION_OPERATORS,
  HELD_OUT_NOVEL_PERTURBATIONS,
  DEFAULT_CALIBRATION_CORPUS,
  EXPERIMENTAL_ESTATES,
  SALON_LIFECYCLE_STATES,
  RECONSTRUCTION_LAB_VERSION,
  buildOpenCandidateMatchedExperiments,
  runOpenCandidatePropertyReconstructor,
  evaluateOpenCandidateReconstruction,
  runLatifaInquiryReserveSuite,
  runFiniteWorldGuardrailBattery,
  measureFinitePerturbationDisplacement,
  evaluateIndependentTransformationUtility,
  runAnisotropicVisibilityExperiment,
  runContractionVsErasureExperiment,
  runPhilologicalDecouplingSuite,
  runRelationalChallengeControls,
  runLoomRelationalChannelAudit,
  runAdversarialEpistemologyBattery,
  runRuptureDiscriminationSuite,
  createAuthenticatedParticipantIdentity,
  createSalonChallengeDraft,
  commitSalonChallenge,
  admitSalonObservation,
  commitSalonReconstruction,
  revealSalonGroundTruth,
  scoreSalonChallenge,
  transitionSalonTerminal,
  auditSalonBlindEligibility,
  verifySalonPacketIntegrity,
  importAndVerifySalonPacketJson,
  runHybridPhilologicalReconstructor,
  runNaiveStylometricBaselineSolver,
} from '../../engine/reconstruction-lab/index.js';

import { createSalonWebGLField } from './salon-webgl-field.js';
import { createLatifaDancer, LATIFA_MOVEMENTS } from './salon-latifa-dancer.js';
import { createChamberInstruments } from './salon-chambers-canvas.js';
import { createV3InstrumentsController, V3_PLANE_META } from './salon-v3-instruments.js';
import { createPlayArenaController } from './salon-play-arena.js';

const REGISTERS = Object.freeze([
  { id: 'SALON_NOCTURNE', label: '◈ Nocturne', index: 0 },
  { id: 'VELVET_STAGE', label: '✦ Velvet Stage', index: 1 },
  { id: 'ARCHIVAL_PARCHMENT', label: '▤ Parchment', index: 2 },
]);

const PALETTES = Object.freeze({
  SALON_NOCTURNE: {
    ink: '#eff4fb',
    inkSoft: 'rgba(203, 217, 236, 0.76)',
    surface: 'rgba(8, 13, 25, 0.84)',
    surfaceSolid: '#0a1020',
    hairline: 'rgba(102, 214, 198, 0.18)',
    hairlineStrong: 'rgba(56, 232, 200, 0.42)',
    primary: '#38e8c8',
    primaryInk: '#031915',
    primarySoftStrong: 'rgba(56, 232, 200, 0.46)',
    primaryGlow: 'rgba(56, 232, 200, 0.28)',
    accent: '#eab676',
    accentSoftStrong: 'rgba(234, 182, 118, 0.44)',
    accentGlow: 'rgba(234, 182, 118, 0.24)',
    iris: '#b794f6',
    cinnabar: '#f2647d',
    cinnabarSoft: 'rgba(242, 100, 125, 0.38)',
    echo: '#9bb0c9',
  },
  VELVET_STAGE: {
    ink: '#fdf5ff',
    inkSoft: 'rgba(235, 212, 245, 0.80)',
    surface: 'rgba(18, 9, 32, 0.85)',
    surfaceSolid: '#150b27',
    hairline: 'rgba(255, 117, 143, 0.22)',
    hairlineStrong: 'rgba(69, 245, 220, 0.45)',
    primary: '#45f5dc',
    primaryInk: '#07191a',
    primarySoftStrong: 'rgba(69, 245, 220, 0.48)',
    primaryGlow: 'rgba(69, 245, 220, 0.30)',
    accent: '#ff758f',
    accentSoftStrong: 'rgba(255, 117, 143, 0.48)',
    accentGlow: 'rgba(255, 117, 143, 0.28)',
    iris: '#f7c95c',
    cinnabar: '#ff4d7d',
    cinnabarSoft: 'rgba(255, 77, 125, 0.42)',
    echo: '#cbb6de',
  },
  ARCHIVAL_PARCHMENT: {
    ink: '#142236',
    inkSoft: 'rgba(20, 34, 54, 0.72)',
    surface: 'rgba(248, 246, 239, 0.92)',
    surfaceSolid: '#faf8f2',
    hairline: 'rgba(20, 34, 54, 0.16)',
    hairlineStrong: 'rgba(11, 122, 104, 0.42)',
    primary: '#0b7a68',
    primaryInk: '#faf8f2',
    primarySoftStrong: 'rgba(11, 122, 104, 0.42)',
    primaryGlow: 'rgba(11, 122, 104, 0.18)',
    accent: '#9c5714',
    accentSoftStrong: 'rgba(156, 87, 20, 0.42)',
    accentGlow: 'rgba(156, 87, 20, 0.16)',
    iris: '#5c3fa6',
    cinnabar: '#b52a45',
    cinnabarSoft: 'rgba(181, 42, 69, 0.34)',
    echo: '#4b5d73',
  },
});

const CHAMBERS = Object.freeze([
  {
    id: 'gates',
    index: 0,
    roman: 'I',
    eyebrow: 'I · DUAL-DIGEST QUALIFICATION OBSERVATORY',
    heading: 'Chamber I · Controlled Gates A–H & Dual-Digest Restitution',
    kicker: 'CONTROLLED HARNESS · WALL-CLOCK INVARIANT',
    title: 'Gates A–H Observatory',
    desc: 'Inner ring holds immutable canonical_scientific_sha256; outer ring rotates temporal execution_receipt_sha256. Click any gate A–H to inspect.',
  },
  {
    id: 'open-v21',
    index: 1,
    roman: 'II',
    eyebrow: 'II · INQUIRY FLOOR & OPEN-CANDIDATE Ψ(X)',
    heading: 'Chamber II · Inquiry Reserve, Open Ψ(X) & V2.1 Campaign',
    kicker: 'ZERO CANDIDATE POOL · INQUIRY RESERVE LIVE',
    title: 'Inquiry Floor & Open Ψ(X)',
    desc: 'Drag the glowing stage resonators or orbit 3D space; click any orbiting Ψ(X) satellite to inspect its derivation.',
  },
  {
    id: 'finite',
    index: 2,
    roman: 'III',
    eyebrow: 'III · FINITE WORLDS & S₃ SCHEDULE–STATE LAG',
    heading: 'Chamber III · 10 Finite Worlds & Exact S₃ Schedule–State Atlas',
    kicker: 'EXACT DISCRETE SHANNON H / I · FADT QUOTIENTS',
    title: 'Finite Worlds & S₃ Lag',
    desc: 'Scrub stage k = 0 → 3 to witness τ_schedule = 2 < τ_state = 3 across all 6 S₃ schedules, or click any of the 10 finite worlds on the orbital dial.',
  },
  {
    id: 'hush',
    index: 3,
    roman: 'IV',
    eyebrow: 'IV · HUSH PERTURBATION Δφ_T(x) SCULPTURE',
    heading: 'Chamber IV · 24-Coordinate Δφ_T(x) & Repaired Source Residue',
    kicker: '24-COORDINATE DISPLACEMENT · G0–G6 LADDER',
    title: 'Hush Δφ_T(x) Instrument',
    desc: 'Scrub the V2.1 graded ladder G0 → G6 to watch 24 signed coordinates and the 4-axis utility diamond respond live without mutating canonical Hush.',
  },
  {
    id: 'geometry',
    index: 4,
    roman: 'V',
    eyebrow: 'V · ANISOTROPIC INFORMATION GEOMETRY & APERTURE SVD',
    heading: 'Chamber V · Anisotropic Visibility, Water-Filling & Contraction ≠ Erasure',
    kicker: 'APERTURE v3.3-α SVD · REPLAY STABILITY HELD',
    title: 'Anisotropic SVD Chamber',
    desc: 'Drag to orbit the 3D covariance ellipsoid λ=[10,8,5,0.5]: unconstrained projection keeps 97.87% aggregate variance while flattening Protected Coord #3 to 0.00%.',
  },
  {
    id: 'adversarial',
    index: 5,
    roman: 'VI',
    eyebrow: 'VI · BILATERAL RELATIONAL SEAM, LOOM & RUPTURE',
    heading: 'Chamber VI · Relational Philology, Read-Only Loom & 8-Class Rupture',
    kicker: 'BILATERAL SEAM · READ-ONLY LOOM CHANNEL',
    title: 'Philology, Loom & Rupture',
    desc: 'Switch between the Bilateral Relational Seam, Read-Only Holonomy Loom bit-flow ribbons, and the 8-class rupture oscilloscope + 10 adversarial traps.',
  },
  {
    id: 'salon',
    index: 6,
    roman: 'VII',
    eyebrow: 'VII · RECIPROCAL SALON CRYPTOGRAPHIC CUSTODY',
    heading: 'Chamber VII · 7-State ECDSA P-256 Custody Ring & Fail-Closed Verifier',
    kicker: 'WEBCRYPTO ECDSA P-256 · DEMO ≠ BLIND CREDIT',
    title: 'Reciprocal Salon Astrolabe',
    desc: 'Execute a live 7-state synthetic walkthrough (DEMO ONLY) or verify external Salon packets fail-closed. Watch the Blind-Eligibility Seal break at REVEALED.',
  },
]);

const ALL_HUSH_OPS = [
  ...V21_GRADED_PERTURBATION_LADDER,
  ...DEV_PERTURBATION_OPERATORS,
  ...HELD_OUT_NOVEL_PERTURBATIONS,
];

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function bootReconSalon() {
  const shell = document.getElementById('salon-shell');
  const webglCanvas = document.getElementById('salon-webgl');
  const stageCanvas = document.getElementById('salon-stage');
  const stageCtx = stageCanvas.getContext('2d');
  if (!shell || !webglCanvas || !stageCanvas || !stageCtx) return;

  const prefersReduced = typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let syncingFromDock = false;
  const openExperiments = buildOpenCandidateMatchedExperiments();

  const app = {
    workspaceMode: 'PLAY_SALON',
    chamberId: 'open-v21', // Default V2.1 archive chamber: Inquiry Floor & Open Ψ(X)
    registerIdx: 0,
    isRest: prefersReduced,
    isComputingHeavy: false,
    time: 0,
    lastFrameTs: 0,
    rafId: 0,
    probeX: 0.54,
    probeY: 0.48,
    selectedOpenExpId: openExperiments[0]?.id || '',
    hushGradeIdx: 4, // Starts at G4 (opposite anisotropic axis vs G5!)
    inspectMessage: '',
    data: {
      gatesReport: null,
      latifaReserve: null,
      openReceipt: null,
      openEval: null,
      finiteWorlds: null,
      hushDisplacement: null,
      hushUtility: null,
      aniso: null,
      cve: null,
      phil: null,
      rel: null,
      loom: null,
      adv: null,
      rup: null,
      salonDemo: null,
      salonVerifyResult: null,
    },
  };

  // Restore user register preference safely
  try {
    const savedReg = window.sessionStorage.getItem('td613_recon_salon_register');
    const found = REGISTERS.findIndex((r) => r.id === savedReg);
    if (found >= 0) app.registerIdx = found;
  } catch { /* storage blocked in private mode */ }

  const glField = createSalonWebGLField(webglCanvas);
  const latifaDancer = createLatifaDancer();
  const chamberInstruments = createChamberInstruments();
  let midnightCase = null;
  const playArenaCtrl = createPlayArenaController({
    onInvestigateMidnight: (report) => {
      midnightCase = report;
      v3Ctrl.state.activePlane = 'p1';
      switchWorkspaceMode('V3_FIVE_PLANE');
      document.getElementById('midnight-case-study')?.focus({ preventScroll: true });
      document.getElementById('midnight-case-study')?.scrollIntoView({ block: 'nearest' });
    },
    onStatus: (msg) => setInspect(msg),
    onOpenInLedgerVerifier: ({
      archivedJson,
      trustedPublicKeys,
      groundTruthSaltHex,
      parametersSaltHex,
    }) => {
      switchWorkspaceMode('V21_FROZEN_ARCHIVE');
      switchChamber('salon');
      const pktEl = document.getElementById('salon-packet-input');
      const keysEl = document.getElementById('salon-trusted-keys');
      const gtEl = document.getElementById('salon-gt-salt');
      const prEl = document.getElementById('salon-params-salt');
      const reqEl = document.getElementById('salon-require-archived');
      if (pktEl) pktEl.value = archivedJson || '';
      if (keysEl) keysEl.value = trustedPublicKeys ? JSON.stringify(trustedPublicKeys, null, 2) : '';
      if (gtEl) gtEl.value = groundTruthSaltHex || '';
      if (prEl) prEl.value = parametersSaltHex || '';
      if (reqEl) reqEl.checked = true;
      openLedgerDrawer(true);
      verifyCurrentSalonPacketLive(true);
    },
  });
  const v3Ctrl = createV3InstrumentsController({
    getPalette,
    onStateChange: () => {
      renderV3Workbench();
      updateTelemetryPlaque();
      renderOnce();
    },
  });

  // Kinetic living typography on <h1>Recon Salon</h1>
  const glyphSpans = initializeKineticTitle();

  // Sync initial DOM state
  applyRegister(app.registerIdx);
  applyRest(app.isRest);

  function getChamber() {
    return CHAMBERS.find((c) => c.id === app.chamberId) || CHAMBERS[1];
  }

  function getPalette() {
    return PALETTES[REGISTERS[app.registerIdx].id] || PALETTES.SALON_NOCTURNE;
  }

  function renderV3Workbench() {
    const wb = document.getElementById('v3-workbench');
    if (!wb) return;
    if (app.workspaceMode !== 'V3_FIVE_PLANE') {
      wb.hidden = true;
      return;
    }
    wb.hidden = false;
    wb.innerHTML = v3Ctrl.renderPanelMarkup();
    v3Ctrl.wirePanelEvents(wb);
    if (midnightCase && v3Ctrl.state.activePlane === 'p1') {
      const study = document.createElement('section');
      study.id = 'midnight-case-study';
      study.className = 'v3-card';
      study.tabIndex = -1;
      const add = (tag, value) => {
        const el = document.createElement(tag);
        el.textContent = value;
        study.append(el);
        return el;
      };
      add('h3', 'The Midnight Line · Your acquisition history');
      add('p', 'Fictional case · uniform candidate-set model · R0 unearned. One check = one unit of cost; opening reports are free.');
      add('p', midnightCase.initial_candidates + ' opening candidates → ' + midnightCase.remaining_candidates.length
        + ' remaining · ' + midnightCase.cost_checks + ' checks · ' + midnightCase.information_bits.toFixed(2) + ' bits of reduction.');
      for (const [i, opening] of midnightCase.opening_reports.entries()) {
        const corrected = midnightCase.corrected_openings?.[i];
        add('p', 'Opening ' + (i + 1) + ': ' + opening.ticket.join(' · ') + ' — ' + opening.count + '/3'
          + (corrected ? ' (deduced actual: ' + corrected.actual + '/3)' : ''));
      }
      for (const step of midnightCase.checks) {
        add('p', 'Check ' + step.step + ': ' + step.ticket.join(' · ') + ' → ' + step.count + '/3; '
          + step.before + ' → ' + step.after + ' worlds; ' + step.information_bits.toFixed(2)
          + ' bits observed; uniform expected gain ' + step.expected_bits_uniform.toFixed(2)
          + ' bits; reply groups [' + step.reply_groups.join(', ') + ']; worst case ' + step.worst_case
          + ' vs survivor-only minimax ' + step.survivor_minimax_worst + '.');
      }
      add('p', 'Remaining compatible tickets: ' + midnightCase.remaining_candidates.map(t => t.join(' · ')).join('; '));
      if (!midnightCase.resolved) add('p', 'The admitted checks do not uniquely determine the ticket. Revealing the answer does not retroactively supply inferential credit.');
      const back = add('button', 'Return to your case');
      back.type = 'button';
      back.className = 'arena-btn';
      back.onclick = () => switchWorkspaceMode('PLAY_SALON');
      const clear = add('button', 'Clear case study');
      clear.type = 'button';
      clear.className = 'arena-btn';
      clear.onclick = () => { midnightCase = null; renderV3Workbench(); };
      wb.prepend(study);
    }
  }

  function switchV3Plane(planeId) {
    const meta = V3_PLANE_META.find((p) => p.id === planeId) || V3_PLANE_META[0];
    v3Ctrl.state.activePlane = meta.id;
    document.querySelectorAll('#v3-plane-nav .tab-btn').forEach((btn) => {
      const active = btn.dataset.plane === meta.id;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    renderV3Workbench();
    updateTelemetryPlaque();
    renderOnce();
    v3Ctrl.computePlane(meta.id);
  }

  function switchWorkspaceMode(mode) {
    const validModes = new Set(['PLAY_SALON', 'V3_FIVE_PLANE', 'V21_FROZEN_ARCHIVE']);
    app.workspaceMode = validModes.has(mode) ? mode : 'PLAY_SALON';
    const isPlay = app.workspaceMode === 'PLAY_SALON';
    const isV3 = app.workspaceMode === 'V3_FIVE_PLANE';
    const isV21 = app.workspaceMode === 'V21_FROZEN_ARCHIVE';
    shell.setAttribute('data-workspace', app.workspaceMode);
    document.documentElement.setAttribute('data-workspace', app.workspaceMode);
    setMobileToolsOpen(false);

    const playArena = document.getElementById('play-arena');
    const v3Nav = document.getElementById('v3-plane-nav');
    const v21Nav = document.getElementById('v21-chamber-nav');
    const wb = document.getElementById('v3-workbench');
    const dock = document.getElementById('center-dock');
    const modeBtn = document.getElementById('btn-workspace-mode');

    if (playArena) {
      playArena.hidden = !isPlay;
      if (isPlay) playArenaCtrl.mount(playArena);
    }
    if (v3Nav) v3Nav.hidden = !isV3;
    if (v21Nav) v21Nav.hidden = !isV21;
    if (wb) wb.hidden = !isV3;
    if (dock) dock.hidden = !isV21;

    document.querySelectorAll('#workspace-switcher .ws-btn').forEach((btn) => {
      const active = btn.dataset.workspaceTarget === app.workspaceMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (modeBtn) {
      modeBtn.setAttribute('aria-pressed', String(!isPlay));
      modeBtn.textContent = isPlay
        ? 'Play Salon ⇄ Lab Bench'
        : isV3
          ? 'Lab Bench ⇄ V2.1'
          : 'V2.1 Archive ⇄ Play';
    }

    if (isPlay) {
      const eyebrow = document.getElementById('hud-chamber-eyebrow');
      const heading = document.getElementById('ledger-chamber-heading');
      if (eyebrow) eyebrow.textContent = 'PLAY SALON · BLIND RECONSTRUCTION ARENA';
      if (heading) heading.textContent = 'Play Salon & Verified Cryptographic Ledger';
      renderOnce();
    } else if (isV3) {
      setInspect('');
      switchV3Plane(v3Ctrl.state.activePlane || 'p1');
    } else {
      updateTelemetryPlaque();
      renderCenterDock();
      renderOnce();
    }
  }

  function resizeCanvases() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    glField.resize(w, h);
    if (stageCanvas.width !== Math.round(w * dpr) || stageCanvas.height !== Math.round(h * dpr)) {
      stageCanvas.width = Math.round(w * dpr);
      stageCanvas.height = Math.round(h * dpr);
    }
    stageCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderOnce();
  }

  function computeShaderMetrics() {
    let energy = 0.78;
    let aniso = 0.55;
    let disp = 0.35;
    let sym = 0.5;
    if (app.chamberId === 'open-v21') {
      energy = app.registerIdx === 1 ? 1.05 : 0.88;
      aniso = 0.45 + latifaDancer.state.movementIndex * 0.14;
      disp = 0.35 + (app.data.openEval?.supported_inferential_recovery_rate ?? 0.5) * 0.45;
    } else if (app.chamberId === 'hush' && app.data.hushDisplacement) {
      disp = Math.min(1.4, app.data.hushDisplacement.norms.l2 * 0.45);
      energy = 0.65 + app.data.hushDisplacement.source_residue_risk * 0.55;
    } else if (app.chamberId === 'geometry') {
      aniso = 1.25;
      energy = 0.84;
    } else if (app.chamberId === 'gates' && app.data.gatesReport) {
      energy = 0.96;
    }
    return [energy, aniso, disp, sym];
  }

  function updateKineticTypography() {
    if (!glyphSpans.length || app.isRest) return;
    const t = app.time;
    const amp = app.chamberId === 'open-v21' ? 2.4 : 1.4;
    for (let i = 0; i < glyphSpans.length; i++) {
      const sp = glyphSpans[i];
      const wave = Math.sin(t * 1.45 + i * 0.62 + app.probeX * 2.4) * amp;
      sp.style.transform = `translate3d(0, ${wave.toFixed(2)}px, 0)`;
    }
  }

  function renderOnce() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ch = getChamber();
    const palette = getPalette();
    const isV3 = app.workspaceMode === 'V3_FIVE_PLANE';
    const v3Idx = Math.max(0, V3_PLANE_META.findIndex((p) => p.id === v3Ctrl.state.activePlane));

    glField.render({
      time: app.time,
      chamberIndex: isV3 ? v3Idx : ch.index,
      registerIndex: app.registerIdx,
      probeX: app.probeX,
      probeY: app.probeY,
      metrics: computeShaderMetrics(),
    });

    stageCtx.clearRect(0, 0, w, h);

    if (app.workspaceMode === 'PLAY_SALON') {
      return;
    }

    if (isV3) {
      v3Ctrl.drawCanvas(stageCtx, w, h, app.time, app.isRest);
      return;
    }

    if (app.chamberId === 'open-v21') {
      latifaDancer.render(stageCtx, {
        width: w,
        height: h,
        palette,
        time: app.time,
        isRest: app.isRest,
        latifaData: app.data.latifaReserve,
        openReceipt: app.data.openReceipt,
        openEval: app.data.openEval,
      });
    } else {
      chamberInstruments.renderChamber(stageCtx, app.chamberId, {
        width: w,
        height: h,
        palette,
        time: app.time,
        isRest: app.isRest,
        data: app.data,
      });
    }
  }

  function tick(ts) {
    if (app.isRest || app.isComputingHeavy || document.hidden) {
      app.rafId = 0;
      return;
    }
    const dt = app.lastFrameTs ? Math.min(0.05, (ts - app.lastFrameTs) / 1000) : 0.016;
    app.lastFrameTs = ts;
    app.time += dt;
    if (app.workspaceMode === 'V21_FROZEN_ARCHIVE' && app.chamberId === 'open-v21') {
      latifaDancer.step(dt, false);
    }
    updateKineticTypography();
    renderOnce();
    app.rafId = requestAnimationFrame(tick);
  }

  function ensureLoop() {
    if (app.isRest || app.isComputingHeavy || document.hidden) {
      if (app.rafId) {
        cancelAnimationFrame(app.rafId);
        app.rafId = 0;
      }
      renderOnce();
      return;
    }
    if (!app.rafId) {
      app.lastFrameTs = 0;
      app.rafId = requestAnimationFrame(tick);
    }
  }

  function setMobileToolsOpen(open) {
    const tray = document.getElementById('whisper-actions');
    const toggle = document.getElementById('btn-mobile-tools');
    if (tray) tray.classList.toggle('is-open', Boolean(open));
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(Boolean(open)));
      toggle.textContent = open ? 'Tools ✕' : 'Tools ▾';
    }
  }

  function applyRegister(idx) {
    app.registerIdx = ((idx % REGISTERS.length) + REGISTERS.length) % REGISTERS.length;
    const reg = REGISTERS[app.registerIdx];
    shell.setAttribute('data-register', reg.id);
    document.documentElement.setAttribute('data-register', reg.id);
    const lbl = document.getElementById('register-label');
    if (lbl) lbl.textContent = reg.label;
    document.querySelectorAll('.register-pip').forEach((p, i) => {
      p.classList.toggle('is-on', i === app.registerIdx);
    });
    try {
      window.sessionStorage.setItem('td613_recon_salon_register', reg.id);
    } catch { /* ignore */ }
    renderOnce();
  }

  function applyRest(restOn) {
    app.isRest = Boolean(restOn);
    shell.setAttribute('data-rest', String(app.isRest));
    const btn = document.getElementById('btn-toggle-rest');
    if (btn) {
      btn.setAttribute('aria-pressed', String(app.isRest));
      btn.textContent = app.isRest ? '𝄐 Resting' : '𝄐 Rest';
    }
    if (app.isRest) {
      for (const sp of glyphSpans) sp.style.transform = 'translate3d(0,0,0)';
    }
    ensureLoop();
  }

  function setInspect(text) {
    app.inspectMessage = text || '';
    const el = document.getElementById('telemetry-inspect');
    if (!el) return;
    if (app.inspectMessage) {
      el.hidden = false;
      el.textContent = app.inspectMessage;
    } else {
      el.hidden = true;
      el.textContent = '';
    }
  }

  function updateTelemetryPlaque() {
    if (app.workspaceMode === 'PLAY_SALON') {
      const eyebrow = document.getElementById('hud-chamber-eyebrow');
      const heading = document.getElementById('ledger-chamber-heading');
      if (eyebrow) eyebrow.textContent = 'PLAY SALON · BLIND RECONSTRUCTION ARENA';
      if (heading) heading.textContent = 'Play Salon & Verified Cryptographic Ledger';
      return;
    }
    if (app.workspaceMode === 'V3_FIVE_PLANE') {
      const meta = V3_PLANE_META.find((p) => p.id === v3Ctrl.state.activePlane) || V3_PLANE_META[0];
      const reg = REGISTERS[app.registerIdx] || REGISTERS[0];
      const eyebrow = document.getElementById('hud-chamber-eyebrow');
      const heading = document.getElementById('ledger-chamber-heading');
      const kicker = document.getElementById('telemetry-kicker');
      const title = document.getElementById('telemetry-title');
      const desc = document.getElementById('telemetry-desc');
      const statsEl = document.getElementById('telemetry-stats');

      if (eyebrow) eyebrow.textContent = meta.eyebrow;
      if (heading) heading.textContent = `${meta.roman} · ${meta.title} (V2.1 Archive Available)`;
      if (kicker) kicker.textContent = 'RECON SALON V3 · FIVE-PLANE APPARATUS';
      if (title) title.textContent = meta.title;
      if (desc) desc.textContent = meta.desc;

      if (statsEl) {
        const v3Stats = [
          { label: 'Active Plane', val: `${meta.roman} · ${meta.shortLabel}`, cls: 'is-primary' },
          { label: 'ReconIR Ceiling', val: 'R0_UNEARNED', cls: 'is-accent' },
          { label: 'P-044 Register', val: `${reg.id} (UI ONLY)`, cls: 'is-iris' },
          { label: 'Frozen V2.1', val: '20/20 BYTE-IDENTICAL', cls: 'is-primary' },
        ];
        statsEl.innerHTML = v3Stats.map((s) => `
          <div class="t-stat">
            <span class="t-stat-label">${esc(s.label)}</span>
            <span class="t-stat-val ${s.cls || ''}">${esc(s.val)}</span>
          </div>
        `).join('');
      }
      return;
    }

    const ch = getChamber();
    const eyebrow = document.getElementById('hud-chamber-eyebrow');
    const heading = document.getElementById('ledger-chamber-heading');
    const kicker = document.getElementById('telemetry-kicker');
    const title = document.getElementById('telemetry-title');
    const desc = document.getElementById('telemetry-desc');
    const statsEl = document.getElementById('telemetry-stats');

    if (eyebrow) eyebrow.textContent = ch.eyebrow;
    if (heading) heading.textContent = ch.heading;
    if (kicker) kicker.textContent = ch.kicker;
    if (title) title.textContent = ch.title;
    if (desc) desc.textContent = ch.desc;

    let stats = [];
    if (app.chamberId === 'open-v21') {
      const mv = LATIFA_MOVEMENTS[latifaDancer.state.movementIndex];
      const ev = app.data.openEval;
      if (desc && mv) desc.textContent = mv.subtitle;
      stats = [
        { label: 'Inquiry Movement', val: mv.short, cls: 'is-accent' },
        { label: 'Candidate Pool', val: 'FALSE (OPEN)', cls: 'is-primary' },
        {
          label: 'Inferential Rec.',
          val: ev?.supported_inferential_recovery_rate !== null && ev?.supported_inferential_recovery_rate !== undefined
            ? `${(ev.supported_inferential_recovery_rate * 100).toFixed(0)}% (${ev.supported_inferential_recovery_count}/${ev.concealed_recoverable_total})`
            : 'N/A (0 False)',
          cls: 'is-primary',
        },
        { label: 'Echo Credit / False', val: `0 credit · ${ev?.false_reconstruction_count ?? 0} false`, cls: 'is-iris' },
      ];
    } else if (app.chamberId === 'gates') {
      const rep = app.data.gatesReport;
      const st = rep?.scientific_qualification_status;
      stats = [
        { label: 'Controlled Gates', val: st ? `${st.gates_passed_count}/${st.gates_total_count} PASS` : 'Pending Run', cls: 'is-primary' },
        { label: 'Open-World Blind', val: st ? st.open_world_empirical_status : 'UNEARNED', cls: 'is-accent' },
        { label: 'Scientific SHA', val: rep ? `${rep.canonical_scientific_sha256.slice(0, 10)}…` : '—', cls: 'is-primary' },
        { label: 'Western Horizon', val: 'AT REST', cls: 'is-cinnabar' },
      ];
    } else if (app.chamberId === 'finite' && app.data.finiteWorlds) {
      const fw = app.data.finiteWorlds;
      const s3 = fw.s3_schedule_state_atlas;
      stats = [
        { label: 'Guardrails', val: `${fw.passed_count}/${fw.total_count} VERIFIED`, cls: 'is-primary' },
        { label: 'Lag Asymmetry', val: `τ_sched ${s3.tau_schedule} < τ_state ${s3.tau_state_on_unimodular}`, cls: 'is-accent' },
        { label: 'Obs → Holonomy', val: `${s3.distinct_full_observation_matrices} → ${s3.distinct_terminal_holonomies}`, cls: 'is-iris' },
        { label: 'Active Stage', val: `k = ${chamberInstruments.ui.s3Stage.toFixed(1)}`, cls: 'is-primary' },
      ];
    } else if (app.chamberId === 'hush' && app.data.hushDisplacement) {
      const d = app.data.hushDisplacement;
      const u = app.data.hushUtility;
      stats = [
        { label: '‖Δφ_T(x)‖₂', val: `${d.norms.l2.toFixed(4)} (${d.displacement_verified ? 'PASS' : 'LOW'})`, cls: d.displacement_verified ? 'is-primary' : 'is-cinnabar' },
        { label: 'Source Residue', val: `${d.source_residue_risk.toFixed(3)} ${d.source_residue_status}`, cls: 'is-accent' },
        { label: 'Op IDs / Concepts', val: u ? `${(u.operational_identifier_preservation * 100).toFixed(0)}% / ${(u.propositional_concept_preservation * 100).toFixed(0)}%` : '—', cls: 'is-iris' },
        { label: 'Canonical Hush', val: 'READ-ONLY (0 MUT)', cls: 'is-primary' },
      ];
    } else if (app.chamberId === 'geometry' && app.data.aniso && app.data.cve) {
      const a = app.data.aniso;
      stats = [
        { label: 'Unconstrained Agg.', val: `${(a.unconstrained_projection.aggregate_variance_retained * 100).toFixed(2)}%`, cls: 'is-accent' },
        { label: 'Protected Coord #3', val: '0.00% (CONCEALED)', cls: 'is-cinnabar' },
        { label: 'Contraction ≠ Loss', val: String(app.data.cve.contraction_does_not_entail_erasure_proven).toUpperCase(), cls: 'is-primary' },
        { label: 'Aperture Replay', val: 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED', cls: 'is-accent' },
      ];
    } else if (app.chamberId === 'adversarial' && app.data.adv) {
      stats = [
        { label: 'Adversarial Traps', val: `${app.data.adv.passed_count}/${app.data.adv.total_count} PASS`, cls: 'is-primary' },
        { label: 'Rupture 8-Class', val: `${app.data.rup.passed_count}/${app.data.rup.total_count} MATCH`, cls: 'is-primary' },
        { label: 'Loom Bits (Lex/Rel)', val: `${app.data.loom.control_lex_bag_only_bits} / ${app.data.loom.control_full_relational_bits} of ${app.data.loom.secret_entropy_bits}b`, cls: 'is-accent' },
        { label: 'Canonical Loom', val: 'READ-ONLY AUDIT', cls: 'is-iris' },
      ];
    } else if (app.chamberId === 'salon') {
      const sd = app.data.salonDemo;
      const vr = app.data.salonVerifyResult;
      stats = [
        { label: 'Custody Estate', val: 'DEMO ONLY (0 BLIND)', cls: 'is-accent' },
        { label: 'Lifecycle Ring', val: sd ? `7/7 ${sd.archived.state}` : 'Ready', cls: 'is-primary' },
        { label: 'ECDSA P-256', val: sd ? `${sd.integrity.verified_signers.length} Signers · ${sd.integrity.cryptographic_checks_passed} Checks` : 'Run Demo', cls: 'is-iris' },
        { label: 'Verifier Verdict', val: vr ? (vr.valid ? 'VERIFIED' : 'REJECTED') : 'Awaiting Packet', cls: vr ? (vr.valid ? 'is-primary' : 'is-cinnabar') : 'is-accent' },
      ];
    }

    if (statsEl) {
      statsEl.innerHTML = stats.map((s) => `
        <div class="t-stat">
          <span class="t-stat-label">${esc(s.label)}</span>
          <span class="t-stat-val ${s.cls || ''}">${esc(s.val)}</span>
        </div>
      `).join('');
    }
  }

  function renderCenterDock() {
    const dock = document.getElementById('center-dock');
    if (!dock) return;
    dock.innerHTML = '';

    if (app.chamberId === 'open-v21') {
      const grpMov = document.createElement('div');
      grpMov.className = 'dock-group';
      const lbl = document.createElement('span');
      lbl.className = 'dock-label';
      lbl.textContent = 'Inquiry Sequence';
      grpMov.appendChild(lbl);

      LATIFA_MOVEMENTS.forEach((mv, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `facet-btn${idx === latifaDancer.state.movementIndex ? ' is-active' : ''}`;
        b.textContent = `I${idx + 1}`;
        b.title = mv.title;
        b.addEventListener('click', () => {
          latifaDancer.setMovement(idx);
          setInspect(`${mv.title}: ${mv.subtitle}`);
          renderCenterDock();
          updateTelemetryPlaque();
          renderOnce();
        });
        grpMov.appendChild(b);
      });

      const sep = document.createElement('span');
      sep.className = 'dock-sep';

      const grpExp = document.createElement('div');
      grpExp.className = 'dock-group';
      const sel = document.createElement('select');
      sel.className = 'dock-select';
      sel.setAttribute('aria-label', 'Switch Open-Candidate Experiment');
      openExperiments.forEach((exp) => {
        const opt = document.createElement('option');
        opt.value = exp.id;
        opt.textContent = exp.id.replace('OPEN-EXP-', 'EXP-');
        if (exp.id === app.selectedOpenExpId) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener('change', async () => {
        app.selectedOpenExpId = sel.value;
        const ledgerSel = document.getElementById('open-exp-select');
        if (ledgerSel) ledgerSel.value = sel.value;
        await refreshOpenCandidateExperiment(sel.value, true);
      });

      const btnOrbit = document.createElement('button');
      btnOrbit.type = 'button';
      btnOrbit.className = `facet-btn${latifaDancer.state.autoOrbit ? ' is-active' : ''}`;
      btnOrbit.textContent = latifaDancer.state.autoOrbit ? 'Orbit On' : 'Orbit Hold';
      btnOrbit.addEventListener('click', () => {
        latifaDancer.state.autoOrbit = !latifaDancer.state.autoOrbit;
        renderCenterDock();
      });

      const btnVelvet = document.createElement('button');
      btnVelvet.type = 'button';
      btnVelvet.className = 'facet-btn facet-btn-velvet';
      btnVelvet.textContent = '✦ Velvet Floor';
      btnVelvet.addEventListener('click', () => applyRegister(app.registerIdx === 1 ? 0 : 1));

      const btnCamp = document.createElement('button');
      btnCamp.type = 'button';
      btnCamp.className = 'facet-btn facet-btn-accent';
      btnCamp.textContent = 'Run V2.1 Campaign';
      btnCamp.addEventListener('click', () => {
        openLedgerDrawer(true);
        document.getElementById('btn-run-v21-campaign')?.click();
      });

      grpExp.append(sel, btnOrbit, btnVelvet, btnCamp);
      dock.append(grpMov, sep, grpExp);
    } else if (app.chamberId === 'gates') {
      const btnRun = document.createElement('button');
      btnRun.type = 'button';
      btnRun.className = 'facet-btn is-active';
      btnRun.textContent = 'Run Live Gates A–H';
      btnRun.addEventListener('click', () => runGatesLive());

      const btnLedger = document.createElement('button');
      btnLedger.type = 'button';
      btnLedger.className = 'facet-btn facet-btn-accent';
      btnLedger.textContent = 'Inspect Dual-Digest Ledger';
      btnLedger.addEventListener('click', () => openLedgerDrawer(true));

      dock.append(btnRun, btnLedger);
    } else if (app.chamberId === 'finite') {
      const lbl = document.createElement('span');
      lbl.className = 'dock-label';
      lbl.textContent = `S₃ Stage k = ${chamberInstruments.ui.s3Stage.toFixed(1)}`;
      const slider = document.createElement('input');
      slider.type = 'range';
      slider.className = 'salon-slider';
      slider.min = '0.2';
      slider.max = '3.0';
      slider.step = '0.1';
      slider.value = String(chamberInstruments.ui.s3Stage);
      slider.setAttribute('aria-label', 'Scrub S3 schedule stage k from 0 to 3');
      slider.addEventListener('input', () => {
        chamberInstruments.ui.s3Stage = parseFloat(slider.value);
        lbl.textContent = `S₃ Stage k = ${chamberInstruments.ui.s3Stage.toFixed(1)}`;
        updateTelemetryPlaque();
        renderOnce();
      });

      const btnRun = document.createElement('button');
      btnRun.type = 'button';
      btnRun.className = 'facet-btn facet-btn-accent';
      btnRun.textContent = 'Populate Full Finite-World Table';
      btnRun.addEventListener('click', () => {
        openLedgerDrawer(true);
        document.getElementById('btn-run-finite')?.click();
      });

      dock.append(lbl, slider, btnRun);
    } else if (app.chamberId === 'hush') {
      const lbl = document.createElement('span');
      lbl.className = 'dock-label';
      const curOp = V21_GRADED_PERTURBATION_LADDER[app.hushGradeIdx] || V21_GRADED_PERTURBATION_LADDER[0];
      lbl.textContent = `Grade G${app.hushGradeIdx}`;

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.className = 'salon-slider';
      slider.min = '0';
      slider.max = String(V21_GRADED_PERTURBATION_LADDER.length - 1);
      slider.step = '1';
      slider.value = String(app.hushGradeIdx);
      slider.setAttribute('aria-label', 'Scrub perturbation ladder grade G0 to G6');
      slider.addEventListener('input', () => {
        app.hushGradeIdx = parseInt(slider.value, 10);
        const op = V21_GRADED_PERTURBATION_LADDER[app.hushGradeIdx];
        lbl.textContent = `Grade G${app.hushGradeIdx}`;
        const opSel = document.getElementById('hush-operator-select');
        if (opSel && op) opSel.value = op.id;
        refreshHushMeasurement(op?.id, false);
        setInspect(`Active Operator: ${op.id} (${op.provenance_class})`);
      });

      const btnEdit = document.createElement('button');
      btnEdit.type = 'button';
      btnEdit.className = 'facet-btn';
      btnEdit.textContent = 'Edit Source Text / All Ops';
      btnEdit.addEventListener('click', () => {
        openLedgerDrawer(true);
        document.getElementById('btn-run-hush')?.click();
      });

      const btnSight = document.createElement('button');
      btnSight.type = 'button';
      btnSight.className = 'facet-btn facet-btn-accent';
      btnSight.textContent = 'Sight-Setting Audit';
      btnSight.addEventListener('click', () => {
        openLedgerDrawer(true);
        document.getElementById('btn-run-sight')?.click();
      });

      dock.append(lbl, slider, btnEdit, btnSight);
      if (curOp) setInspect(`Active Operator: ${curOp.id} (${curOp.provenance_class})`);
    } else if (app.chamberId === 'geometry') {
      const views = [
        { id: 'ellipsoid', label: '3D Covariance Ellipsoid' },
        { id: 'waterfilling', label: 'Rate–Distortion Water-Filling' },
        { id: 'contraction', label: 'Contraction ≠ Erasure' },
      ];
      views.forEach((v) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `facet-btn${chamberInstruments.ui.geomView === v.id ? ' is-active' : ''}`;
        b.textContent = v.label;
        b.addEventListener('click', () => {
          chamberInstruments.ui.geomView = v.id;
          renderCenterDock();
          renderOnce();
        });
        dock.appendChild(b);
      });

      const btnJson = document.createElement('button');
      btnJson.type = 'button';
      btnJson.className = 'facet-btn facet-btn-accent';
      btnJson.textContent = 'Open SVD Receipts';
      btnJson.addEventListener('click', () => {
        openLedgerDrawer(true);
        document.getElementById('btn-run-geometry')?.click();
      });
      dock.appendChild(btnJson);
    } else if (app.chamberId === 'adversarial') {
      const views = [
        { id: 'seam', label: 'Bilateral Relational Seam' },
        { id: 'loom', label: 'Read-Only Loom Channel' },
        { id: 'rupture', label: '8-Class Rupture & 10 Traps' },
      ];
      views.forEach((v) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `facet-btn${chamberInstruments.ui.advView === v.id ? ' is-active' : ''}`;
        b.textContent = v.label;
        b.addEventListener('click', () => {
          chamberInstruments.ui.advView = v.id;
          renderCenterDock();
          renderOnce();
        });
        dock.appendChild(b);
      });

      const btnBat = document.createElement('button');
      btnBat.type = 'button';
      btnBat.className = 'facet-btn facet-btn-accent';
      btnBat.textContent = 'Open Full Trap & DAG Tables';
      btnBat.addEventListener('click', () => {
        openLedgerDrawer(true);
        document.getElementById('btn-run-adversarial')?.click();
      });
      dock.appendChild(btnBat);
    } else if (app.chamberId === 'salon') {
      const btnDemo = document.createElement('button');
      btnDemo.type = 'button';
      btnDemo.className = 'facet-btn is-active';
      btnDemo.textContent = 'Run 7-State ECDSA Demo (DEMO ONLY)';
      btnDemo.addEventListener('click', () => runSalonDemoLive(true));

      const btnVerify = document.createElement('button');
      btnVerify.type = 'button';
      btnVerify.className = 'facet-btn facet-btn-accent';
      btnVerify.textContent = 'External Packet Verifier';
      btnVerify.addEventListener('click', () => openLedgerDrawer(true));

      const btnForge = document.createElement('button');
      btnForge.type = 'button';
      btnForge.className = 'facet-btn';
      btnForge.textContent = 'Test Forged Rejection';
      btnForge.addEventListener('click', async () => {
        openLedgerDrawer(true);
        document.getElementById('btn-load-forged-salon')?.click();
        await verifyCurrentSalonPacketLive(true);
      });

      dock.append(btnDemo, btnVerify, btnForge);
    }
  }

  function openLedgerDrawer(open) {
    const drawer = document.getElementById('ledger-drawer');
    const toggleBtn = document.getElementById('btn-toggle-ledger');
    if (!drawer) return;
    drawer.hidden = !open;
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(open));
  }

  function switchChamber(chamberId) {
    app.chamberId = chamberId;
    setInspect('');
    document.querySelectorAll('.constellation-nav .tab-btn').forEach((btn) => {
      const active = btn.dataset.tab === chamberId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      const active = panel.id === `tab-${chamberId}`;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
    updateTelemetryPlaque();
    renderCenterDock();
    renderOnce();
  }

  // =========================================================================
  // LIVE FROZEN ENGINE RUNNERS (Zero fabricated data; synced to lab-ui.js)
  // =========================================================================
  async function refreshOpenCandidateExperiment(expId, alsoTriggerLedger) {
    const exp = openExperiments.find((e) => e.id === expId) || openExperiments[0];
    if (!exp) return;
    app.selectedOpenExpId = exp.id;
    const receipt = await runOpenCandidatePropertyReconstructor({
      observationZ: exp.observation_Z,
      authorizedSideInfoB: exp.authorized_side_info_B,
      requestedProperties: exp.requested_properties,
    });
    const ev = evaluateOpenCandidateReconstruction(receipt, exp.ground_truth);
    app.data.openReceipt = receipt;
    app.data.openEval = ev;
    if (alsoTriggerLedger) {
      syncingFromDock = true;
      document.getElementById('btn-run-open-exp')?.click();
      syncingFromDock = false;
    }
    updateTelemetryPlaque();
    renderOnce();
  }

  async function refreshLatifaReserve() {
    const res = await runLatifaInquiryReserveSuite();
    app.data.latifaReserve = res;
    renderLatifaLedgerSummary(res);
    updateTelemetryPlaque();
    renderOnce();
  }

  function renderLatifaLedgerSummary(res) {
    const box = document.getElementById('inquiry-reserve-ledger-output');
    if (!box || !res) return;
    const i12 = res.inquiries.inquiries_1_and_2_anisotropic_and_relational;
    const i3 = res.inquiries.inquiry_3_cross_coordinate_interference;
    const i4 = res.inquiries.inquiry_4_epistemic_hysteresis;
    const i5 = res.inquiries.inquiry_5_lab_classification_stability;
    const i6 = res.inquiries.inquiry_6_cross_representation_generalization;
    box.innerHTML = `
      <h3>Optional Inquiry Reserve (6 Live Exploratory Assays)</h3>
      <div class="notice">
        <strong>Status:</strong> <code>${esc(res.exploratory_status)}</code> |
        <strong>Anisotropy Observed:</strong> ${i12.anisotropic_susceptibility_observed} |
        <strong>P2 Residue Divergence:</strong> ${i3.max_divergence_witness.abs_divergence} |
        <strong>24-Perm ACH Drift:</strong> ${i4.deterministic_ach_max_posterior_drift} vs Recency ${i4.simulated_recency_biased_max_drift} |
        <strong>Canonical Aperture Hold:</strong> <code>${esc(i5.canonical_aperture_replay_stability_hold)}</code> (modified=${i5.canonical_aperture_modified})
      </div>
      <p class="muted">${esc(i12.key_observation)}</p>
      <p class="muted"><strong>Inquiry 6 (Anchor-Free Prose AF-01):</strong> ${esc(i6.anchor_free_paraphrase_probe.honest_limitation)}</p>
    `;
  }

  function hydrateGatesFromFrozenDom() {
    const grid = document.getElementById('gates-grid');
    const banner = document.getElementById('gates-status-banner');
    if (!grid || grid.children.length < 8) return false;
    app.isComputingHeavy = false;
    const gates = [...grid.querySelectorAll('.card')].map((card) => {
      const spans = card.querySelectorAll('.card-title span');
      const gate = spans[0]?.textContent?.trim() || 'GATE';
      const passed = card.classList.contains('pass');
      const summary = card.querySelector('p')?.textContent?.trim() || '';
      return { gate, passed, summary };
    });
    const text = banner?.textContent || '';
    const sciM = /Canonical Scientific SHA-256:\s*([0-9a-f]+)/i.exec(text);
    const exeM = /Execution Receipt SHA-256:\s*([0-9a-f]+)/i.exec(text);
    const passedCount = gates.filter((g) => g.passed).length;
    // Expand 20-hex prefix deterministically across 64 ring ticks while keeping exact hex readout
    const padHex = (h) => (h ? (h.repeat(4)).slice(0, 64) : '0'.repeat(64));
    app.data.gatesReport = {
      gates,
      scientific_qualification_status: {
        gates_passed_count: passedCount,
        gates_total_count: gates.length,
        open_world_empirical_status: 'UNEARNED',
        western_horizon_status: 'AT_REST',
      },
      canonical_scientific_sha256: padHex(sciM?.[1]),
      execution_receipt_sha256: padHex(exeM?.[1]),
    };
    setInspect(`Sealed ${passedCount}/${gates.length} controlled gates · SCI ${(sciM?.[1] || '').slice(0, 14)}…`);
    updateTelemetryPlaque();
    ensureLoop();
    return true;
  }

  function runGatesLive() {
    app.isComputingHeavy = true;
    ensureLoop();
    setInspect('Executing live Gates A–H qualification suite...');
    document.getElementById('btn-run-gates')?.click();
  }

  function refreshHushMeasurement(opId, triggerLedgerButton) {
    const srcEl = document.getElementById('hush-source-input');
    const src = srcEl?.value || DEFAULT_CALIBRATION_CORPUS[0].text;
    const op = ALL_HUSH_OPS.find((o) => o.id === opId) || V21_GRADED_PERTURBATION_LADDER[app.hushGradeIdx] || ALL_HUSH_OPS[0];
    const lits = ['2026-04-12', 'CASE-4401', 'Docket 44B'].filter((l) => src.includes(l));
    const tx = op.apply(src, lits);
    app.data.hushDisplacement = measureFinitePerturbationDisplacement({
      sourceText: src,
      transformedText: tx,
      perturbationId: op.id,
      intendedFamilies: op.intended_families || [],
      protectedLiterals: lits,
    });
    app.data.hushUtility = evaluateIndependentTransformationUtility({ text: src, protectedLiterals: lits }, tx);
    if (triggerLedgerButton) {
      syncingFromDock = true;
      document.getElementById('btn-run-hush')?.click();
      syncingFromDock = false;
    }
    updateTelemetryPlaque();
    renderOnce();
  }

  async function runSalonDemoLive(triggerLedgerButton) {
    setInspect('Generating WebCrypto ECDSA P-256 keys & sealing 7-state walkthrough (DEMO ONLY)...');
    const setter = await createAuthenticatedParticipantIdentity('Practice_Setter');
    const gatekeeper = await createAuthenticatedParticipantIdentity('Practice_Gatekeeper');
    const challengerA = await createAuthenticatedParticipantIdentity('Practice_Challenger_A');
    const src = DEFAULT_CALIBRATION_CORPUS[0];
    const pool = DEFAULT_CALIBRATION_CORPUS.map((p) => ({ id: p.id, text: p.text }));

    const draft = createSalonChallengeDraft({
      challengeId: 'SALON-SPATIAL-DEMO-01',
      estate: EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH,
      authorCollaborator: 'Practice_Setter',
      custodianCollaborator: 'Practice_Setter',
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
      custodianPrivateKeyJwk: setter.privateKeyLocalOnly.private_key_jwk,
    });
    const admitted = await admitSalonObservation(committed, {
      apertureController: 'Practice_Gatekeeper',
      observationZ: {
        transformed_text: DEV_PERTURBATION_OPERATORS[1].apply(src.text, src.protectedLiterals),
      },
      aperturePrivateKeyJwk: gatekeeper.privateKeyLocalOnly.private_key_jwk,
    });
    const recA = await runHybridPhilologicalReconstructor({
      observedText: admitted.admitted_packet.observation_Z.transformed_text,
      candidatePool: pool,
      targetProperty: 'input_content',
    });
    const recB = await runNaiveStylometricBaselineSolver({
      observedText: admitted.admitted_packet.observation_Z.transformed_text,
      candidatePool: pool,
      targetProperty: 'input_content',
    });
    let pkt = await commitSalonReconstruction(admitted, {
      collaboratorId: 'Practice_Challenger_A',
      methodologyDescriptor: 'hybrid-philological-anchor',
      apparatusRevision: RECONSTRUCTION_LAB_VERSION,
      candidateReceipt: recA,
      operatorPrivateKeyJwk: challengerA.privateKeyLocalOnly.private_key_jwk,
    });
    pkt = await commitSalonReconstruction(pkt, {
      collaboratorId: 'Practice_Gatekeeper',
      methodologyDescriptor: 'baseline-naive-stylometric',
      apparatusRevision: RECONSTRUCTION_LAB_VERSION,
      candidateReceipt: recB,
      operatorPrivateKeyJwk: gatekeeper.privateKeyLocalOnly.private_key_jwk,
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
      evaluatorId: 'Practice_Setter',
      scorerFn: ({ groundTruth, submission }) => ({
        matched: submission.committed_receipt.candidate_reconstruction === groundTruth.source_id,
        recovery_mode: submission.committed_receipt.recovery_mode,
      }),
    });
    const archived = transitionSalonTerminal(scored, SALON_LIFECYCLE_STATES.ARCHIVED, 'Archived after synthetic browser demo.');
    const integrity = await verifySalonPacketIntegrity(archived, {
      groundTruthSaltHex: custodianOpeningSecret.saltHex,
      parametersSaltHex: parametersOpeningSecret.saltHex,
      requireArchived: true,
      trustedPublicKeys: {
        Practice_Setter: setter.publicIdentity.public_key_jwk,
        Practice_Gatekeeper: gatekeeper.publicIdentity.public_key_jwk,
        Practice_Challenger_A: challengerA.publicIdentity.public_key_jwk,
      },
    });
    app.data.salonDemo = { archived, integrity, preElig, postElig };
    app.data.salonVerifyResult = null;
    if (triggerLedgerButton) document.getElementById('btn-run-salon')?.click();
    setInspect(`DEMO ONLY: ${integrity.cryptographic_checks_passed} checks, ${integrity.verified_signers.length} ECDSA P-256 signers · Blind ${preElig.eligible_as_independent_blind_evidence} → ${postElig.eligible_as_independent_blind_evidence}`);
    updateTelemetryPlaque();
    renderOnce();
  }

  async function verifyCurrentSalonPacketLive(triggerLedgerButton) {
    const raw = document.getElementById('salon-packet-input')?.value?.trim();
    if (!raw) return;
    let trustedPublicKeys = null;
    const kRaw = document.getElementById('salon-trusted-keys')?.value?.trim();
    if (kRaw) {
      try { trustedPublicKeys = JSON.parse(kRaw); } catch { trustedPublicKeys = null; }
    }
    const res = await importAndVerifySalonPacketJson(raw, {
      groundTruthSaltHex: document.getElementById('salon-gt-salt')?.value?.trim() || null,
      parametersSaltHex: document.getElementById('salon-params-salt')?.value?.trim() || null,
      requireArchived: Boolean(document.getElementById('salon-require-archived')?.checked),
      trustedPublicKeys,
    });
    app.data.salonVerifyResult = res;
    if (triggerLedgerButton) {
      syncingFromDock = true;
      document.getElementById('btn-verify-salon-packet')?.click();
      syncingFromDock = false;
    }
    setInspect(res.valid ? 'External packet VERIFIED fail-closed.' : `REJECTED FAIL-CLOSED (${res.verification.error_count} errors).`);
    updateTelemetryPlaque();
    renderOnce();
  }

  // STAGE POINTER INTERACTION (Drag Inquiry Resonators, Orbit 3D Ellipsoid, Click Nodes)
  // =========================================================================
  stageCanvas.addEventListener('pointerdown', (ev) => {
    if (app.workspaceMode !== 'V21_FROZEN_ARCHIVE') return;
    const rect = stageCanvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    stageCanvas.setPointerCapture?.(ev.pointerId);

    if (app.chamberId === 'open-v21') {
      const hit = latifaDancer.handlePointerDown(x, y);
      if (hit?.kind === 'satellite') {
        if (hit.satellite) {
          const c = hit.satellite.coord;
          setInspect(`${c.property_key} [${c.epistemic_status}${c.epistemic_status === 'DIRECTLY_OBSERVED' ? ' · 0 CREDIT' : ''}] — ${c.rationale}`);
        } else {
          setInspect('');
        }
      } else if (hit?.kind === 'joint-grab') {
        stageCanvas.classList.add('is-dragging');
        setInspect(`Leading stage via ${hit.jointId} resonator — release to spring gently back into motion.`);
      } else {
        stageCanvas.classList.add('is-dragging');
      }
      renderOnce();
    } else {
      const hit = chamberInstruments.handlePointerDown(app.chamberId, x, y);
      if (hit?.kind === 'inspect') setInspect(hit.text);
      else if (hit?.kind === 'drag-start') stageCanvas.classList.add('is-dragging');
      updateTelemetryPlaque();
      renderOnce();
    }
  });

  stageCanvas.addEventListener('pointermove', (ev) => {
    const rect = stageCanvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    app.probeX = x / Math.max(1, rect.width);
    app.probeY = y / Math.max(1, rect.height);
    if (app.workspaceMode !== 'V21_FROZEN_ARCHIVE') return;

    let res = { dragging: false, hoverTarget: false };
    if (app.chamberId === 'open-v21') {
      res = latifaDancer.handlePointerMove(x, y);
    } else {
      res = chamberInstruments.handlePointerMove(app.chamberId, x, y);
    }
    stageCanvas.classList.toggle('is-dragging', Boolean(res.dragging));
    stageCanvas.classList.toggle('is-hover-target', Boolean(!res.dragging && res.hoverTarget));
    if (app.isRest || res.dragging) renderOnce();
  });

  const endDrag = () => {
    latifaDancer.handlePointerUp();
    chamberInstruments.handlePointerUp();
    stageCanvas.classList.remove('is-dragging');
  };
  stageCanvas.addEventListener('pointerup', endDrag);
  stageCanvas.addEventListener('pointercancel', endDrag);

  // =========================================================================
  // UI EVENTS, BIDIRECTIONAL LEDGER SYNC & MODALS
  // =========================================================================
  document.querySelectorAll('.constellation-nav .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (app.workspaceMode !== 'V21_FROZEN_ARCHIVE') switchWorkspaceMode('V21_FROZEN_ARCHIVE');
      switchChamber(btn.dataset.tab);
    });
  });

  document.querySelectorAll('#v3-plane-nav .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (app.workspaceMode !== 'V3_FIVE_PLANE') switchWorkspaceMode('V3_FIVE_PLANE');
      switchV3Plane(btn.dataset.plane);
    });
  });

  document.querySelectorAll('#workspace-switcher .ws-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchWorkspaceMode(btn.dataset.workspaceTarget));
  });

  document.getElementById('btn-workspace-mode')?.addEventListener('click', () => {
    const order = ['PLAY_SALON', 'V3_FIVE_PLANE', 'V21_FROZEN_ARCHIVE'];
    const next = order[(order.indexOf(app.workspaceMode) + 1) % order.length];
    switchWorkspaceMode(next);
  });

  document.getElementById('btn-mobile-tools')?.addEventListener('click', () => {
    const tray = document.getElementById('whisper-actions');
    setMobileToolsOpen(!tray?.classList.contains('is-open'));
  });
  document.getElementById('whisper-actions')?.addEventListener('click', (ev) => {
    if (ev.target?.closest?.('button')) setMobileToolsOpen(false);
  });

  document.getElementById('btn-register-jewel')?.addEventListener('click', () => applyRegister(app.registerIdx + 1));
  document.getElementById('btn-toggle-rest')?.addEventListener('click', () => applyRest(!app.isRest));
  document.getElementById('btn-toggle-ledger')?.addEventListener('click', () => {
    const drawer = document.getElementById('ledger-drawer');
    openLedgerDrawer(Boolean(drawer?.hidden));
  });
  document.getElementById('btn-close-ledger')?.addEventListener('click', () => openLedgerDrawer(false));

  document.getElementById('btn-collapse-telemetry')?.addEventListener('click', (ev) => {
    const plaque = document.getElementById('floating-telemetry');
    if (!plaque) return;
    const collapsed = plaque.classList.toggle('is-collapsed');
    ev.currentTarget.textContent = collapsed ? '+' : '−';
    ev.currentTarget.setAttribute('aria-expanded', String(!collapsed));
  });

  // Observe frozen lab-ui.js #gates-grid updates so Gates A-H runs EXACTLY ONCE!
  const gatesGridEl = document.getElementById('gates-grid');
  if (gatesGridEl) {
    new MutationObserver(() => {
      if (gatesGridEl.children.length >= 8) hydrateGatesFromFrozenDom();
    }).observe(gatesGridEl, { childList: true });
  }
  document.getElementById('btn-run-open-exp')?.addEventListener('click', () => {
    if (syncingFromDock) return;
    const id = document.getElementById('open-exp-select')?.value || app.selectedOpenExpId;
    refreshOpenCandidateExperiment(id, false);
  });
  document.getElementById('btn-run-hush')?.addEventListener('click', () => {
    if (syncingFromDock) return;
    const opId = document.getElementById('hush-operator-select')?.value;
    refreshHushMeasurement(opId, false);
  });
  document.getElementById('btn-verify-salon-packet')?.addEventListener('click', () => {
    if (syncingFromDock) return;
    verifyCurrentSalonPacketLive(false);
  });

  // On phones the Tools tray closes after launch, so its toggle becomes the return point.
  const modalOpeners = new WeakMap();
  const openModal = (id, opener = document.activeElement) => {
    const dialog = document.getElementById(id);
    if (!dialog || dialog.open) return;
    modalOpeners.set(dialog, opener);
    dialog.showModal();
  };
  document.querySelectorAll('dialog.salon-modal-backdrop').forEach((dialog) => {
    dialog.querySelector('[data-close-modal]')?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (ev) => {
      if (ev.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      const opener = modalOpeners.get(dialog);
      const mobileToggle = document.getElementById('btn-mobile-tools');
      const target = opener?.getClientRects().length ? opener : mobileToggle;
      if (target?.getClientRects().length) target.focus({ preventScroll: true });
    });
  });

  document.getElementById('btn-open-materials')?.addEventListener('click', (ev) => {
    openModal('materials-modal', ev.currentTarget);
    loadMaterialDocument('SALON_PARTICIPANT_SOP_V2_1.md');
  });
  document.getElementById('btn-open-provenance')?.addEventListener('click', (ev) => {
    openModal('provenance-modal', ev.currentTarget);
    loadProvenanceModal();
  });
  document.getElementById('ceiling-seal')?.addEventListener('click', (ev) => {
    openModal('provenance-modal', ev.currentTarget);
    loadProvenanceModal();
  });
  document.getElementById('btn-open-guide')?.addEventListener('click', (ev) => openModal('guide-modal', ev.currentTarget));

  document.querySelectorAll('.material-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.material-card').forEach((c) => c.classList.remove('is-selected'));
      card.classList.add('is-selected');
      loadMaterialDocument(card.dataset.material);
    });
  });

  // Keyboard shortcuts (ignored when typing inside inputs/textareas/selects)
  window.addEventListener('keydown', (ev) => {
    if (ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.altKey
      || document.querySelector('dialog.salon-modal-backdrop[open]')) return;
    const tag = document.activeElement?.tagName;
    if ((tag === 'INPUT' && document.activeElement.type !== 'radio') || tag === 'TEXTAREA' || tag === 'SELECT') {
      if (ev.key === 'Escape') document.activeElement.blur();
      return;
    }
    if (ev.key === 'Escape') {
      setMobileToolsOpen(false);
      openLedgerDrawer(false);
    } else if (ev.key >= '1' && ev.key <= '7') {
      if (app.workspaceMode === 'PLAY_SALON') {
        const idx = parseInt(ev.key, 10) - 1;
        const tabIds = ['set', 'crack', 'reveal'];
        if (tabIds[idx]) playArenaCtrl.setTab(tabIds[idx]);
      } else if (app.workspaceMode === 'V3_FIVE_PLANE') {
        const idx = parseInt(ev.key, 10) - 1;
        const plane = V3_PLANE_META[idx];
        if (plane) switchV3Plane(plane.id);
      } else {
        const ch = CHAMBERS[parseInt(ev.key, 10) - 1];
        if (ch) switchChamber(ch.id);
      }
    } else if (ev.key === 'v' || ev.key === 'V') {
      const order = ['PLAY_SALON', 'V3_FIVE_PLANE', 'V21_FROZEN_ARCHIVE'];
      const next = order[(order.indexOf(app.workspaceMode) + 1) % order.length];
      switchWorkspaceMode(next);
    } else if (ev.key === 'r' || ev.key === 'R') {
      applyRest(!app.isRest);
    } else if (ev.key === 'g' || ev.key === 'G') {
      applyRegister(app.registerIdx + 1);
    } else if (ev.key === 'l' || ev.key === 'L') {
      const drawer = document.getElementById('ledger-drawer');
      openLedgerDrawer(Boolean(drawer?.hidden));
    } else if (ev.key === 'm' || ev.key === 'M') {
      openModal('materials-modal');
      loadMaterialDocument('SALON_PARTICIPANT_SOP_V2_1.md');
    } else if (ev.key === '?') {
      openModal('guide-modal');
    }
  });

  document.addEventListener('visibilitychange', () => ensureLoop());
  window.addEventListener('resize', resizeCanvases);

  // =========================================================================
  // INITIAL WARM ENGINE HYDRATION (Real frozen computations on boot!)
  // =========================================================================
  app.data.finiteWorlds = runFiniteWorldGuardrailBattery();
  app.data.aniso = runAnisotropicVisibilityExperiment();
  app.data.cve = runContractionVsErasureExperiment();
  app.data.phil = runPhilologicalDecouplingSuite();
  app.data.rel = runRelationalChallengeControls();
  app.data.loom = runLoomRelationalChannelAudit();
  app.data.adv = runAdversarialEpistemologyBattery();
  app.data.rup = runRuptureDiscriminationSuite();
  refreshHushMeasurement(V21_GRADED_PERTURBATION_LADDER[app.hushGradeIdx].id, false);

  switchChamber('open-v21');
  switchWorkspaceMode('PLAY_SALON');
  resizeCanvases();
  ensureLoop();

  // Async frozen computations (fast < 0.5s: Inquiry Reserve + Open-Candidate Ψ(X) EXP-01)
  Promise.all([
    refreshLatifaReserve(),
    refreshOpenCandidateExperiment(app.selectedOpenExpId, false),
  ]).then(() => {
    renderOnce();
  }).catch((err) => {
    setInspect(`Engine initialization notice: ${err?.message || err}`);
  });
}

function initializeKineticTitle() {
  const h1 = document.querySelector('#brand-title-wrap h1');
  if (!h1) return [];
  const raw = h1.textContent.trim();
  const spans = [];
  h1.textContent = '';
  const words = raw.split(/\s+/);
  let idx = 0;
  words.forEach((word, wIdx) => {
    const wSpan = document.createElement('span');
    wSpan.className = 'salon-word';
    for (const ch of word) {
      const g = document.createElement('span');
      g.className = 'salon-glyph';
      g.textContent = ch;
      if (idx === 0 || idx === 5 || idx === raw.length - 2) g.dataset.tick = '1';
      wSpan.appendChild(g);
      spans.push(g);
      idx += 1;
    }
    h1.appendChild(wSpan);
    if (wIdx < words.length - 1) {
      const sp = document.createElement('span');
      sp.className = 'salon-space';
      sp.textContent = ' ';
      h1.appendChild(sp);
      idx += 1;
    }
  });
  return spans;
}

const materialCache = new Map();
async function loadMaterialDocument(filename) {
  const viewer = document.getElementById('material-viewer');
  const nameEl = document.getElementById('material-active-name');
  const dlEl = document.getElementById('material-download-link');
  if (!viewer) return;
  if (nameEl) nameEl.textContent = filename;
  if (dlEl) {
    dlEl.href = `./materials/${filename}`;
    dlEl.setAttribute('download', filename);
  }
  if (materialCache.has(filename)) {
    viewer.textContent = materialCache.get(filename);
    return;
  }
  viewer.textContent = `Loading ./materials/${filename}...`;
  try {
    const resp = await fetch(`./materials/${filename}`, { cache: 'no-store' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const text = await resp.text();
    materialCache.set(filename, text);
    viewer.textContent = text;
  } catch (err) {
    viewer.textContent = `Could not load ./materials/${filename}: ${err?.message || err}`;
  }
}

let provenanceLoaded = false;
async function loadProvenanceModal() {
  if (provenanceLoaded) return;
  const body = document.getElementById('provenance-body');
  if (!body) return;
  try {
    const resp = await fetch('./preview-provenance.json', { cache: 'no-store' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const prov = await resp.json();
    provenanceLoaded = true;
    const rows = (prov.files || []).map((f) => `
      <tr>
        <td><code>${esc(f.served_path || f.repo_path)}</code></td>
        <td><span class="pill ${f.classification === 'FROZEN_SCIENTIFIC_APPARATUS' ? 'pill-pass' : 'pill-warn'}">${esc(f.classification)}</span></td>
        <td><code>${esc((f.sha256 || '').slice(0, 16))}…</code></td>
      </tr>
    `).join('');
    body.innerHTML = `
      <div class="notice">
        <strong>Frozen Scientific Apparatus Commit:</strong> <code>${esc(prov.frozen_source_commit)}</code><br>
        <strong>Presentation Layer Version:</strong> <code>${esc(prov.presentation_layer_version)}</code><br>
        <strong>Apparatus Version:</strong> <code>${esc(prov.apparatus_version)}</code><br>
        <strong>Tracked Files:</strong> ${prov.counts?.frozen_files ?? 0} frozen scientific files + ${prov.counts?.presentation_files ?? 0} presentation files
      </div>
      <h3>Preserved Scientific Ceilings</h3>
      <ul>
        <li><strong>Demonstrations vs Qualification:</strong> <code>${esc(prov.preserved_ceilings?.demonstrations_vs_qualification)}</code></li>
        <li><strong>Hosted Frontier:</strong> <code>${esc(prov.preserved_ceilings?.hosted_frontier)}</code></li>
        <li><strong>Western Horizon:</strong> <code>${esc(prov.preserved_ceilings?.western_horizon)}</code></li>
        <li><strong>Aperture Replay Stability:</strong> <code>${esc(prov.preserved_ceilings?.aperture_replay_stability)}</code></li>
      </ul>
      <h3>Offline OFL-1.1 Typefaces</h3>
      <p>Self-hosted local WOFF2 variable fonts (Cormorant Garamond, Syne, Space Grotesk, JetBrains Mono — zero runtime external CDN calls). License preserved in <a href="./fonts/OFL-1.1.txt" target="_blank" rel="noopener"><code>./fonts/OFL-1.1.txt</code></a>.</p>
      <h3>SHA-256 Tracked Manifest</h3>
      <table>
        <thead><tr><th>Path</th><th>Classification</th><th>SHA-256</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  } catch (err) {
    body.innerHTML = `<div class="notice notice-warn">Unable to load preview-provenance.json: ${esc(err?.message || err)}</div>`;
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootReconSalon, { once: true });
} else {
  bootReconSalon();
}
