// TETRA-PRISM 613 · Locus 01 — Recon Salon / THOMA V4.1 / Frozen V2.1 (9d88e3c4) / Bell Archive / Custody & Exit
// Zero-omission unified workspace covering Q2 (Playable LLM Secret Reconstruction Trial), Q3 (7 Recon Salon routes),
// Q4 (Full THOMA V4.1 RPB-B-0 4-Tab Live Operator Workbench + embedded Python local host), RP-TP-04, RP-TP-06..08, RP-TP-11, RP-TP-14.

import {
  SALON_GAME_MODES,
  PRACTICE_FIXTURES,
  previewLocalMasking,
  measureClueLeakage,
  buildMaskingPrompt,
  buildChallengerPrompt,
  sealPlayableChallenge,
  inspectChallengeCode,
  lockChallengerGuess,
  revealAndScoreRound,
} from '../../../engine/recon-salon-v3/salon-round-engine.js';
import {
  renderLiveOperatorWorkbench,
  probeLocalOperatorBridge,
  terminateLocalOperatorBridgeSession,
} from '../live-operator-workbench.js';
import {
  runFullQualificationSuite,
  evaluateOpenCandidateReconstruction,
  runV21QualificationCampaign,
  buildCanonicalFiniteWorlds,
  computeS3ScheduleStateAtlas,
  runFullHushSyntaxPipeline,
  runPhilologicalSightSetting,
  runAnisotropicVisibilityExperiment,
  runContractionVsErasureExperiment,
  runAdversarialEpistemologyBattery,
  runRuptureDiscriminationSuite,
  createSalonChallengeDraft,
  verifySalonPacketIntegrity,
} from '../../../engine/reconstruction-lab/index.js';
import {
  calibrateSpyglassAperture,
  auditCounterpartyAperture,
} from '../../../engine/recon-salon-v3/observatory/aperture-dual-recon.js';
import {
  describeOperatorBoundaryPosture,
  auditSessionReconciliationQuotient,
  clearScopedObservatoryStorage,
} from '../../../engine/recon-salon-v3/observatory/custody-exit.js';
import {
  verifyFrozenMaterialBytes,
  VERIFICATION_STATES,
} from '../../../engine/recon-salon-v3/observatory/archive-identity.js';
import {
  buildExportContract,
  inspectPreEgressFirewall,
} from '../../../engine/recon-salon-v3/observatory/symbiotic-packets.js';
import {
  chapters as bellArchiveChapters,
  voyage as runBellVoyage,
} from '../../../engine/recon-salon-v3/bell-archive/voyage.js';
import {
  demoHarborRelayPracticeCase,
  inspectSpecimenForensics,
} from '../../../engine/recon-salon-v3/bell-archive/forensics.js';
import {
  deal as duetDeal,
  support as duetSupport,
  verifyDeal as duetVerifyDeal,
  grade as duetGrade,
} from '../../../engine/recon-salon-v3/bell-archive/duet.js';
import {
  survey as duetSurvey,
  replay as duetReplay,
} from '../../../engine/recon-salon-v3/bell-archive/field.js';
import { evaluateQuadridirectionalLiveRescueCoupling } from '../../../engine/td613-quadridirectional-four-archive-matrix.js';
import { assayLiveThomaRescuePlan } from '../../../engine/dollhouse-zeta-bo-predator.js';

export function createDefaultLocus01State() {
  return {
    subtab: 'PLAY_ARENA',
    // Q2: Recon Salon Playable LLM Secret Reconstruction Trial
    arena: {
      modeId: 'MASKED_DISPATCH',
      isPractice: true,
      maskGradeIndex: 4,
      hostAlias: 'Host',
      hostPlatform: 'Any AI',
      roundTitle: 'Practice Harbor Coordination Round',
      secretText: 'Harbor beacon relay shifts to pier nine forty minutes before sunrise under lantern code 613.',
      keyFactsText: 'Relocation to numbered pier\nPre-sunrise timing window\nNumeric code withheld',
      maskedClue: 'Coastal transit schedule adjusts at an eastern dock prior to first light under a reserved identifier.',
      leakageReport: null,
      maskingPrompt: '',
      sealedChallenge: null,
      activeChallengeCode: '',
      externalCardInput: '',
      externalHostKeyInput: '',
      externalGuessInput: '',
      lastGuessCode: '',
      inspectedCard: null,
      challengerAlias: 'Challenger A',
      challengerPlatform: 'Local Evaluator',
      challengerGuess: 'Coastal schedule shifts to pier nine before sunrise while withholding the exact numeric code.',
      challengerAbstentions: 'Exact numeric lantern identifier withheld',
      challengerPrompt: '',
      lockedGuesses: [],
      revealResult: null,
      aegisStylometryAudit: null,
      lastError: '',
    },
    // Q4: THOMA coupling & hardened Local-API probes (RP-TP-04)
    thomaCoupling: {
      publicMempoolFunding: false,
      atomicPreCallExtcodehashGuard: true,
      airgapVerified: true,
      operatorConfirmedBroadcast: false,
      targetEoa: '0x1111111111111111111111111111111111111111',
      sponsorAddress: '0x2222222222222222222222222222222222222222',
      safeSinkAddress: '0x3333333333333333333333333333333333333333',
      chainId: 1,
      delegateCodeHex: '0xef01009999999999999999999999999999999999999999',
      txCount: 42,
      bridgeProbeResult: null,
      pyHostDownloadStatus: null,
      airgapSelfCheck: null,
      atomicPacket: null,
      firstAlert: null,
      flightInteropReport: null,
    },
    // Q3: Frozen V2.1 (9d88e3c4) 7 interactive chambers
    frozenV21: {
      gatesAH: null,
      openPsi: null,
      finiteS3: null,
      hushSight: null,
      geomSvd: null,
      philRupture: null,
      salonCustody: null,
      viewedMaterialText: '',
      materialVerificationReport: null,
      tamperTestReport: null,
    },
    // Q3: Spyglass + Bell Archive + Custody/Exit
    observatory: {
      spyglassOperatorCsv: '1,0.25;0.25,1',
      spyglassUncertaintyStatus: 'VALID_DECLARED',
      spyglassCovSpace: 'OBSERVATION_NOISE',
      spyglassResult: null,
      bellChapterIndex: 0,
      bellSeed: 613,
      bellHardMode: false,
      bellResult: null,
      bellDuetKind: 'pilot',
      bellDuetVariant: 0,
      bellDuetKeysCsv: 'plate,bell',
      bellDuetWorld: 0,
      bellDuetAnswerCsv: '0',
      bellDuetResult: null,
      custodyResult: null,
      exitAuditReport: null,
    },
  };
}

async function downloadEmbeddedPythonHost(ctx) {
  const el = document.getElementById('td613-local-server');
  if (!el?.textContent?.trim()) {
    return { ok: false, status: 'EMBEDDED_LOCAL_HOST_ABSENT', download_permitted: false };
  }
  const binStr = atob(el.textContent.trim());
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i += 1) bytes[i] = binStr.charCodeAt(i);

  const embedded = ctx.getEmbeddedData?.() || {};
  const expectedSha = typeof embedded.local_host_py_sha256 === 'string'
    ? embedded.local_host_py_sha256.toLowerCase()
    : null;
  const expectedBytes = Number.isInteger(embedded.local_host_py_bytes)
    ? embedded.local_host_py_bytes
    : null;

  let computedSha = null;
  if (typeof ctx.runtimeSha256Hex === 'function') {
    computedSha = (await ctx.runtimeSha256Hex(bytes)).toLowerCase();
  }

  if (expectedSha) {
    if (!computedSha || computedSha !== expectedSha || (expectedBytes !== null && bytes.length !== expectedBytes)) {
      return {
        ok: false,
        status: 'DIGEST_MISMATCH_HELD',
        download_permitted: false,
        expected_sha256: expectedSha,
        computed_sha256: computedSha,
        expected_bytes: expectedBytes,
        actual_bytes: bytes.length,
      };
    }
  } else if (!computedSha) {
    return {
      ok: false,
      status: 'HELD_VERIFICATION_UNAVAILABLE',
      download_permitted: false,
    };
  }

  const blob = new Blob([bytes], { type: 'text/x-python' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Recon_Salon_Local_Host.py';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return {
    ok: true,
    status: expectedSha ? 'VERIFIED_LOCAL_HOST_PY_SHA256' : 'SHA256_COMPUTED_NO_PIN',
    download_permitted: true,
    computed_sha256: computedSha,
    bytes: bytes.length,
  };
}

export function renderLocus01(plate, ctx) {
  const { state, faultState, standaloneEngine, v21Provenance, esc, fmtJson, setFault, exportReceiptJson, exportReceiptMd } = ctx;
  const s = state.locus01;
  const hasEmbeddedPyHost = Boolean(document.getElementById('td613-local-server')?.textContent?.trim());

  plate.innerHTML = `
    <div class="tp-bench-header">
      <div>
        <h2 class="tp-bench-title" style="color:var(--v01);">Archive 01 · Recon Salon · THOMA V4.1 · Frozen V2.1 (9d88e3c4)</h2>
        <p class="tp-bench-subtitle">Full Playable LLM Secret Reconstruction Arena · Live 4-Tab THOMA RPB-B-0 Workbench · 7 Frozen V2.1 Chambers · Spyglass · Bell Archive · Custody/Exit</p>
      </div>
      <div class="tp-controls-row" style="margin:0;">
        <button type="button" id="tp-l01-export-json" class="tp-btn tp-btn-sm">Export JSON</button>
        <button type="button" id="tp-l01-export-md" class="tp-btn tp-btn-sm">Export MD</button>
      </div>
    </div>

    <div class="tp-subtabs" role="tablist" aria-label="Archive 01 Workspaces">
      <button type="button" class="tp-subtab" data-l01-tab="PLAY_ARENA" aria-pressed="${s.subtab === 'PLAY_ARENA'}">1A · Recon Salon Play Arena (Q2)</button>
      <button type="button" class="tp-subtab" data-l01-tab="THOMA_RPB_B0" aria-pressed="${s.subtab === 'THOMA_RPB_B0'}">1B · THOMA V4.1 RPB-B-0 Workbench (Q4)</button>
      <button type="button" class="tp-subtab" data-l01-tab="FROZEN_V21" aria-pressed="${s.subtab === 'FROZEN_V21'}">1C · Frozen V2.1 7 Chambers (Q3)</button>
      <button type="button" class="tp-subtab" data-l01-tab="SPYGLASS_BELL_EXIT" aria-pressed="${s.subtab === 'SPYGLASS_BELL_EXIT'}">1D · Spyglass · Bell Archive · Custody/Exit (Q3)</button>
      <button type="button" class="tp-subtab" data-l01-tab="QUAD_LOCAL_API" aria-pressed="${s.subtab === 'QUAD_LOCAL_API'}">1E · Δ³ THOMA Coupling &amp; Local-API (RP-TP-04)</button>
    </div>

    <div id="tp-l01-body"></div>
  `;

  document.getElementById('tp-l01-export-json').addEventListener('click', () => {
    exportReceiptJson('tetra-prism-locus01-recon-thoma.json', {
      locus: '01_RECON_SALON_THOMA_V41',
      fault_state: { ...faultState },
      play_arena_reveal: s.arena.revealResult,
      thoma_coupling: {
        airgap_self_check: s.thomaCoupling.airgapSelfCheck,
        atomic_packet: s.thomaCoupling.atomicPacket,
        first_alert: s.thomaCoupling.firstAlert,
      },
      frozen_v21_commit: v21Provenance.frozen_source_commit,
      observatory: s.observatory,
    });
  });

  document.getElementById('tp-l01-export-md').addEventListener('click', () => {
    exportReceiptMd('tetra-prism-locus01-recon-thoma.md', [
      '# TETRA-PRISM 613 · Locus 01 (Recon Salon / THOMA V4.1) Receipt',
      `- Subtab: \`${s.subtab}\``,
      `- Canonical Fault State: \`stage1=${faultState.stage1Deficit}, stage2=${faultState.stage2Deficit}, sybil=${faultState.sybilCover}\``,
      `- Play Arena Sealed: \`${Boolean(s.arena.sealedChallenge)}\` · Locked Challengers: \`${s.arena.lockedGuesses.length}\` · Revealed: \`${Boolean(s.arena.revealResult)}\``,
      `- Embedded Local Python Host: \`${hasEmbeddedPyHost}\``,
      `- First-Alert Triggered: \`${Boolean(s.thomaCoupling.firstAlert?.alert_triggered)}\``,
      `- Frozen V2.1 Commit: \`${v21Provenance.frozen_source_commit}\` (status=\`${v21Provenance.provenance_status || 'UNVERIFIED'}\`, byte_verified=\`${Boolean(v21Provenance.byte_verified)}\`)`,
    ].join('\n'));
  });

  plate.querySelectorAll('[data-l01-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      s.subtab = btn.dataset.l01Tab;
      renderLocus01(plate, ctx);
    });
  });

  const body = document.getElementById('tp-l01-body');
  if (s.subtab === 'PLAY_ARENA') renderPlayArena(body, plate, ctx);
  else if (s.subtab === 'THOMA_RPB_B0') renderThomaWorkbench(body, plate, ctx, hasEmbeddedPyHost);
  else if (s.subtab === 'FROZEN_V21') renderFrozenV21(body, plate, ctx);
  else if (s.subtab === 'SPYGLASS_BELL_EXIT') renderSpyglassBellExit(body, plate, ctx);
  else renderQuadLocalApi(body, plate, ctx);
}

// ============================================================================
// 1A. PLAYABLE RECON SALON LLM SECRET RECONSTRUCTION ARENA (Q2)
// ============================================================================
function renderPlayArena(body, plate, ctx) {
  const { state, esc, fmtJson, exportReceiptJson } = ctx;
  const a = state.locus01.arena;

  body.innerHTML = `
    <div class="tp-instrument-grid">
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Step 1 · Host Secret, Auto-Masking, Leakage Meter &amp; Cryptographic Seal (salon-round-engine.js)</h3>
          <span class="tp-pill" data-tone="${a.sealedChallenge ? 'ok' : 'warn'}">${a.sealedChallenge ? 'SEALED: RECON-CHALLENGE-v1' : 'DRAFTING ROUND'}</span>
        </div>

        <div class="tp-controls-row">
          <label class="tp-label" for="tp-arena-mode" style="margin:0;">Game Mode:</label>
          <select id="tp-arena-mode" class="tp-select" style="width:auto; min-width:200px;">
            ${SALON_GAME_MODES.map((m) => `<option value="${esc(m.id)}" ${a.modeId === m.id ? 'selected' : ''}>${esc(m.id)} — ${esc(m.label || m.title || '')}</option>`).join('')}
          </select>
          <label class="tp-label" for="tp-arena-trial-class" style="margin:0;">Trial Class:</label>
          <select id="tp-arena-trial-class" class="tp-select" style="width:auto; min-width:170px;">
            <option value="PRACTICE_FIXTURE" ${a.isPractice ? 'selected' : ''}>Practice Fixture (isPractice=true)</option>
            <option value="LIVE_OPERATOR_TRIAL" ${!a.isPractice ? 'selected' : ''}>Live Operator Trial (isPractice=false)</option>
          </select>
          <label class="tp-label" for="tp-arena-grade" style="margin:0;">Mask Grade:</label>
          <select id="tp-arena-grade" class="tp-select" style="width:auto; min-width:110px;">
            <option value="1" ${Number(a.maskGradeIndex) === 1 ? 'selected' : ''}>G1 (Light)</option>
            <option value="2" ${Number(a.maskGradeIndex) === 2 ? 'selected' : ''}>G2 (Medium)</option>
            <option value="3" ${Number(a.maskGradeIndex) === 3 ? 'selected' : ''}>G3 (Strong)</option>
            <option value="4" ${Number(a.maskGradeIndex) === 4 ? 'selected' : ''}>G4 (Max)</option>
          </select>
          ${PRACTICE_FIXTURES.map((fx) => `<button type="button" class="tp-btn tp-btn-sm tp-arena-fixture" data-fixture="${esc(fx.id)}">Load ${esc(fx.id)}</button>`).join('')}
        </div>

        <div class="tp-two-pane">
          <div>
            <label class="tp-label" for="tp-arena-host">Host Alias</label>
            <input id="tp-arena-host" class="tp-input" value="${esc(a.hostAlias)}">
          </div>
          <div>
            <label class="tp-label" for="tp-arena-title">Round Title</label>
            <input id="tp-arena-title" class="tp-input" value="${esc(a.roundTitle)}">
          </div>
        </div>

        <div class="tp-two-pane">
          <div>
            <label class="tp-label" for="tp-arena-secret">Secret Original (Committed Locally via Salted SHA-256)</label>
            <textarea id="tp-arena-secret" class="tp-textarea">${esc(a.secretText)}</textarea>
          </div>
          <div>
            <label class="tp-label" for="tp-arena-clue">Masked Clue Shared With Challengers &amp; LLMs</label>
            <textarea id="tp-arena-clue" class="tp-textarea">${esc(a.maskedClue)}</textarea>
          </div>
        </div>

        <div style="margin-bottom:10px;">
          <label class="tp-label" for="tp-arena-facts">Key Facts (One Per Line)</label>
          <textarea id="tp-arena-facts" class="tp-textarea" style="min-height:68px;">${esc(a.keyFactsText)}</textarea>
        </div>

        <div class="tp-controls-row">
          <button type="button" id="tp-arena-automask-btn" class="tp-btn tp-btn-sm">Auto-Mask &amp; Measure Leakage</button>
          <button type="button" id="tp-arena-aegis-audit-btn" class="tp-btn tp-btn-sm">Audit Masked Clue via AEGIS Lockbox + 8-Feature Stylometry + JANUS S⁹×S¹</button>
          <button type="button" id="tp-arena-mask-prompt-btn" class="tp-btn tp-btn-sm">Build AI Masking Prompt</button>
          <button type="button" id="tp-arena-seal-btn" class="tp-btn tp-btn-primary tp-btn-sm">Seal Challenge Card (RECON-CHALLENGE-v1 + RECON-KEY-v1)</button>
          <button type="button" id="tp-arena-inspect-btn" class="tp-btn tp-btn-sm" ${(a.activeChallengeCode || a.sealedChallenge?.challengeCode) ? '' : 'disabled'}>Inspect Sealed Card</button>
        </div>

        ${a.aegisStylometryAudit ? `<pre id="tp-arena-aegis-out" class="tp-output" style="margin-bottom:8px;">${esc(fmtJson(a.aegisStylometryAudit))}</pre>` : ''}

        ${a.lastError ? `<div class="tp-gate-feedback" data-tone="error" style="margin-bottom:8px;">${esc(a.lastError)}</div>` : ''}

        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Clue Leakage Risk</span><span class="tp-kv-v">${a.leakageReport ? `${a.leakageReport.sourceResidueStatus} (risk=${a.leakageReport.sourceResidueRisk}, literal=${a.leakageReport.literalLeakRatio})` : 'Click Auto-Mask & Measure Leakage'}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Active Challenge Code</span><span class="tp-kv-v">${(a.activeChallengeCode || a.sealedChallenge?.challengeCode) ? `${(a.activeChallengeCode || a.sealedChallenge.challengeCode).length} chars ready` : 'Not sealed or imported yet'}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Card Inspection</span><span class="tp-kv-v">${a.inspectedCard ? `valid=${a.inspectedCard.valid}` : 'Awaiting inspection'}</span></div>
        </div>

        ${a.sealedChallenge ? `
          <div class="tp-two-pane" style="margin-top:8px;">
            <div>
              <label class="tp-label" for="tp-arena-challenge-card-out">Full Shareable Challenge Card (RECON-CHALLENGE-v1)</label>
              <textarea id="tp-arena-challenge-card-out" class="tp-textarea" readonly style="min-height:60px;">${esc(a.sealedChallenge.challengeCode)}</textarea>
            </div>
            <div>
              <label class="tp-label" for="tp-arena-host-key-out">Host Private Unlock Key (RECON-KEY-v1 · Keep Local)</label>
              <textarea id="tp-arena-host-key-out" class="tp-textarea" readonly style="min-height:60px;">${esc(a.sealedChallenge.hostUnlockCode)}</textarea>
            </div>
          </div>
        ` : ''}

        <div class="tp-controls-row" style="margin-top:8px;">
          <input id="tp-arena-external-card-input" class="tp-input" style="flex:1 1 260px;" placeholder="Paste external RECON-CHALLENGE-v1 card from Host context…" value="${esc(a.externalCardInput || '')}">
          <button type="button" id="tp-arena-load-external-card-btn" class="tp-btn tp-btn-sm">Load External Challenge Card</button>
        </div>

        ${a.maskingPrompt ? `<pre class="tp-output" style="margin-top:8px;">${esc(a.maskingPrompt)}</pre>` : ''}
      </section>

      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Step 2 · Multi-Challenger Guess Lock &amp; Abstentions (2-Context Ready)</h3>
          <span class="tp-pill" data-tone="${a.lockedGuesses.length > 0 ? 'ok' : 'warn'}">LOCKED GUESSES: ${a.lockedGuesses.length}</span>
        </div>

        <div class="tp-two-pane">
          <div>
            <label class="tp-label" for="tp-arena-challenger">Challenger Alias</label>
            <input id="tp-arena-challenger" class="tp-input" value="${esc(a.challengerAlias)}">
          </div>
          <div>
            <label class="tp-label" for="tp-arena-platform">AI / Human Platform</label>
            <input id="tp-arena-platform" class="tp-input" value="${esc(a.challengerPlatform)}">
          </div>
        </div>

        <div class="tp-two-pane">
          <div>
            <label class="tp-label" for="tp-arena-guess">Reconstructed Secret Guess</label>
            <textarea id="tp-arena-guess" class="tp-textarea">${esc(a.challengerGuess)}</textarea>
          </div>
          <div>
            <label class="tp-label" for="tp-arena-abstentions">Explicit Abstentions (Withheld Unknowns)</label>
            <textarea id="tp-arena-abstentions" class="tp-textarea">${esc(a.challengerAbstentions)}</textarea>
          </div>
        </div>

        <div class="tp-controls-row">
          <button type="button" id="tp-arena-challenger-prompt-btn" class="tp-btn tp-btn-sm" ${(a.activeChallengeCode || a.sealedChallenge) ? '' : 'disabled'}>Build Challenger AI Prompt</button>
          <button type="button" id="tp-arena-lock-guess-btn" class="tp-btn tp-btn-primary tp-btn-sm" ${(a.activeChallengeCode || a.sealedChallenge) ? '' : 'disabled'}>Lock Challenger Guess</button>
          <button type="button" id="tp-arena-reveal-btn" class="tp-btn tp-btn-primary tp-btn-sm" ${(a.activeChallengeCode || a.sealedChallenge?.challengeCode) && (a.externalHostKeyInput.trim() || a.sealedChallenge?.hostUnlockCode) && a.lockedGuesses.length > 0 ? '' : 'disabled'}>Reveal &amp; Score Round</button>
          <button type="button" id="tp-arena-export-btn" class="tp-btn tp-btn-sm" ${a.revealResult ? '' : 'disabled'}>Export Scored Packet JSON</button>
        </div>

        ${a.lastGuessCode ? `
          <div style="margin-bottom:8px;">
            <label class="tp-label" for="tp-arena-guess-code-out">Latest Locked Guess Token (Share Back to Host Context)</label>
            <textarea id="tp-arena-guess-code-out" class="tp-textarea" readonly style="min-height:52px;">${esc(a.lastGuessCode)}</textarea>
          </div>
        ` : ''}

        <div class="tp-controls-row" style="margin-bottom:8px;">
          <input id="tp-arena-external-guess-input" class="tp-input" style="flex:1 1 260px;" placeholder="Paste external RECON-GUESS-v1 token from Challenger context…" value="${esc(a.externalGuessInput || '')}">
          <button type="button" id="tp-arena-import-guess-btn" class="tp-btn tp-btn-sm" ${(a.activeChallengeCode || a.sealedChallenge?.challengeCode) ? '' : 'disabled'}>Import External Guess</button>
        </div>

        <div class="tp-controls-row" style="margin-bottom:8px;">
          <input id="tp-arena-external-host-key-input" class="tp-input" style="flex:1 1 260px;" placeholder="Optional 3rd-Context Judge Reveal: paste RECON-KEY-v1 host unlock key…" value="${esc(a.externalHostKeyInput || '')}">
        </div>

        ${a.challengerPrompt ? `<pre class="tp-output" style="margin-bottom:8px;">${esc(a.challengerPrompt)}</pre>` : ''}

        ${a.lockedGuesses.length > 0 ? `
          <ul class="tp-list" style="margin-bottom:8px;">
            ${a.lockedGuesses.map((g, i) => `<li><strong>#${i + 1} ${esc(g.alias)}</strong> [${esc(g.platform)}] · token <code>${esc(g.guessCode.slice(0, 28))}…</code></li>`).join('')}
          </ul>
        ` : ''}

        <pre id="tp-arena-reveal-out" class="tp-output">${a.revealResult ? esc(fmtJson({
          verification: a.revealResult.verification,
          blindAudit: a.revealResult.blindAudit,
          challengerBreakdowns: a.revealResult.challengerBreakdowns,
        })) : 'Seal a challenge card, lock one or more challenger guesses, then click Reveal & Score Round.'}</pre>
      </section>
    </div>
  `;

  const syncArenaInputs = () => {
    a.modeId = document.getElementById('tp-arena-mode')?.value || a.modeId;
    a.isPractice = (document.getElementById('tp-arena-trial-class')?.value || 'PRACTICE_FIXTURE') === 'PRACTICE_FIXTURE';
    const rawGrade = Number(document.getElementById('tp-arena-grade')?.value);
    a.maskGradeIndex = Number.isInteger(rawGrade) && rawGrade >= 1 && rawGrade <= 4 ? rawGrade : 4;
    a.hostAlias = document.getElementById('tp-arena-host')?.value || '';
    a.roundTitle = document.getElementById('tp-arena-title')?.value || '';
    a.secretText = document.getElementById('tp-arena-secret')?.value || '';
    a.maskedClue = document.getElementById('tp-arena-clue')?.value || '';
    a.keyFactsText = document.getElementById('tp-arena-facts')?.value || '';
    a.challengerAlias = document.getElementById('tp-arena-challenger')?.value || '';
    a.challengerPlatform = document.getElementById('tp-arena-platform')?.value || '';
    a.challengerGuess = document.getElementById('tp-arena-guess')?.value || '';
    a.challengerAbstentions = document.getElementById('tp-arena-abstentions')?.value || '';
    a.externalCardInput = document.getElementById('tp-arena-external-card-input')?.value || '';
    a.externalGuessInput = document.getElementById('tp-arena-external-guess-input')?.value || '';
    a.externalHostKeyInput = document.getElementById('tp-arena-external-host-key-input')?.value || '';
  };

  document.getElementById('tp-arena-external-host-key-input')?.addEventListener('input', (ev) => {
    a.externalHostKeyInput = ev.target.value || '';
    const revealBtn = document.getElementById('tp-arena-reveal-btn');
    if (revealBtn) {
      const hasCard = Boolean(a.activeChallengeCode || a.sealedChallenge?.challengeCode);
      const hasKey = Boolean(a.externalHostKeyInput.trim() || a.sealedChallenge?.hostUnlockCode);
      revealBtn.disabled = !(hasCard && hasKey && a.lockedGuesses.length > 0);
    }
  });

  body.querySelectorAll('.tp-arena-fixture').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fx = PRACTICE_FIXTURES.find((f) => f.id === btn.dataset.fixture);
      if (!fx) return;
      a.modeId = fx.modeId || a.modeId;
      a.roundTitle = fx.roundTitle || fx.title || fx.id;
      a.secretText = fx.secretText || fx.secret || a.secretText;
      a.maskedClue = fx.maskedClue || fx.clue || a.maskedClue;
      a.keyFactsText = Array.isArray(fx.keyFacts) ? fx.keyFacts.join('\n') : a.keyFactsText;
      a.leakageReport = measureClueLeakage(a.secretText, a.maskedClue);
      a.lastError = '';
      renderLocus01(plate, ctx);
    });
  });

  document.getElementById('tp-arena-automask-btn').addEventListener('click', () => {
    try {
      syncArenaInputs();
      const masked = previewLocalMasking(a.secretText, a.maskGradeIndex);
      if (masked?.maskedText) a.maskedClue = masked.maskedText;
      a.leakageReport = measureClueLeakage(a.secretText, a.maskedClue);
      a.lastError = '';
    } catch (err) {
      a.lastError = String(err?.message || err);
    }
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-arena-mask-prompt-btn').addEventListener('click', () => {
    try {
      syncArenaInputs();
      a.maskingPrompt = buildMaskingPrompt({
        modeId: a.modeId,
        secretText: a.secretText,
        roundTitle: a.roundTitle,
        hostPlatform: a.hostPlatform,
      });
      a.lastError = '';
    } catch (err) {
      a.lastError = String(err?.message || err);
    }
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-arena-seal-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    try {
      syncArenaInputs();
      const facts = a.keyFactsText.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
      a.leakageReport = measureClueLeakage(a.secretText, a.maskedClue);
      const sealed = await sealPlayableChallenge({
        hostAlias: a.hostAlias,
        hostPlatform: a.hostPlatform,
        modeId: a.modeId,
        roundTitle: a.roundTitle,
        secretText: a.secretText,
        keyFacts: facts,
        maskedClue: a.maskedClue,
        isPractice: Boolean(a.isPractice),
      });
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      a.sealedChallenge = sealed;
      a.activeChallengeCode = sealed.challengeCode;
      a.inspectedCard = await inspectChallengeCode(sealed.challengeCode);
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      a.lockedGuesses = [];
      a.lastGuessCode = '';
      a.revealResult = null;
      a.lastError = '';
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      a.lastError = String(err?.message || err);
    }
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-arena-load-external-card-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    try {
      syncArenaInputs();
      const cardCode = a.externalCardInput.trim();
      if (!cardCode) throw new Error('Paste a RECON-CHALLENGE-v1 card code first.');
      const inspected = await inspectChallengeCode(cardCode);
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      if (!inspected?.valid) throw new Error('External challenge card failed cryptographic inspection.');
      a.activeChallengeCode = cardCode;
      a.inspectedCard = inspected;
      if (inspected.maskedClue) a.maskedClue = inspected.maskedClue;
      if (inspected.challengeBundle?.metadata?.round_title) a.roundTitle = inspected.challengeBundle.metadata.round_title;
      if (inspected.challengeBundle?.metadata?.mode_id) a.modeId = inspected.challengeBundle.metadata.mode_id;
      a.lastError = '';
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      a.lastError = String(err?.message || err);
    }
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-arena-inspect-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    const code = a.activeChallengeCode || a.sealedChallenge?.challengeCode;
    if (!code) return;
    try {
      const inspected = await inspectChallengeCode(code);
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      a.inspectedCard = inspected;
      a.lastError = '';
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      a.lastError = String(err?.message || err);
    }
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-arena-aegis-audit-btn')?.addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    syncArenaInputs();
    try {
      const shield = await ctx.runLiveFlightAegisShield(state.liveOp, {
        mode: 'export_audit',
        sourceText: a.secretText,
        candidateText: a.maskedClue,
      });
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const s9s1 = ctx.auditRiemannianS9xS1CounterStylometryBridge({
        sourceText: a.secretText,
        candidateText: a.maskedClue,
        cohortSize: 16,
        seed: 6132026,
      });
      a.aegisStylometryAudit = {
        aegis_bay2_lockbox_and_stylometry: shield.bay2_export_audit,
        janus_riemannian_s9xs1: {
          on_manifold_exact: s9s1.on_manifold_exact,
          posterior_entropy_bits: s9s1.posterior_entropy_bits,
          uniform_ceiling_bits: s9s1.uniform_ceiling_bits,
        },
      };
      a.lastError = '';
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      a.lastError = String(err?.message || err);
    }
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-arena-challenger-prompt-btn').addEventListener('click', () => {
    const challengeCard = a.inspectedCard?.challengeBundle || a.sealedChallenge?.challengeBundle || {
      metadata: {
        round_title: a.roundTitle,
        mode_id: a.modeId,
        challenge_id: 'LOCAL-DRAFT',
      },
      admitted_packet_envelope: {
        admitted_packet: {
          observation_Z: { masked_clue: a.maskedClue },
        },
      },
    };
    try {
      syncArenaInputs();
      a.challengerPrompt = buildChallengerPrompt({
        challengeCard,
        challengerPlatform: a.challengerPlatform,
      });
      a.lastError = '';
    } catch (err) {
      a.lastError = String(err?.message || err);
    }
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-arena-lock-guess-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    const challengeCode = a.activeChallengeCode || a.sealedChallenge?.challengeCode;
    if (!challengeCode) return;
    try {
      syncArenaInputs();
      const locked = await lockChallengerGuess({
        challengeInput: challengeCode,
        challengerAlias: a.challengerAlias,
        challengerPlatform: a.challengerPlatform,
        guessText: a.challengerGuess,
        abstentionsText: a.challengerAbstentions,
      });
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      a.lastGuessCode = locked.guessCode;
      a.lockedGuesses.push({
        alias: a.challengerAlias,
        platform: a.challengerPlatform,
        guessCode: locked.guessCode,
      });
      a.lastError = '';
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      a.lastError = String(err?.message || err);
    }
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-arena-import-guess-btn').addEventListener('click', () => {
    if (!(a.activeChallengeCode || a.sealedChallenge?.challengeCode)) return;
    try {
      syncArenaInputs();
      const rawGuess = a.externalGuessInput.trim();
      if (!rawGuess) throw new Error('Paste an external guess token first.');
      a.lockedGuesses.push({
        alias: 'External Challenger',
        platform: 'Cross-Context',
        guessCode: rawGuess,
      });
      a.externalGuessInput = '';
      a.lastError = '';
    } catch (err) {
      a.lastError = String(err?.message || err);
    }
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-arena-reveal-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    syncArenaInputs();
    const challengeInput = a.activeChallengeCode || a.sealedChallenge?.challengeCode || '';
    const hostUnlockInput = a.externalHostKeyInput.trim() || a.sealedChallenge?.hostUnlockCode || '';
    if (!challengeInput || !hostUnlockInput || a.lockedGuesses.length === 0) return;
    try {
      const revealed = await revealAndScoreRound({
        challengeInput,
        hostUnlockInput,
        guessInputs: a.lockedGuesses.map((g) => g.guessCode),
        judgeAlias: a.hostAlias,
      });
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      a.revealResult = revealed;
      a.lastError = '';
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      a.lastError = String(err?.message || err);
    }
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-arena-export-btn').addEventListener('click', () => {
    if (!a.revealResult) return;
    exportReceiptJson('recon-salon-scored-round.json', a.revealResult);
  });
}

// ============================================================================
// 1B. FULL MOUNTED THOMA V4.1 4-TAB LIVE OPERATOR WORKBENCH (Q4 / RPB-B-0)
// ============================================================================
function renderThomaWorkbench(body, plate, ctx, hasEmbeddedPyHost) {
  const { state, esc, fmtJson, onPurgeAndRelock } = ctx;
  const tc = state.locus01.thomaCoupling;

  body.innerHTML = `
    <div class="tp-instrument-grid">
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">THOMA V4.1 Runtime Transport &amp; Companion Python Localhost Host</h3>
          <span class="tp-pill" data-tone="${hasEmbeddedPyHost ? 'ok' : 'warn'}">PYTHON HOST: ${hasEmbeddedPyHost ? 'EMBEDDED (td613-local-server)' : 'SOURCE DEV MODE'}</span>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-thoma-probe-bridge-btn" class="tp-btn tp-btn-sm">Probe 127.0.0.1 Python/Node Daemon Bridge</button>
          <button type="button" id="tp-thoma-download-py-btn" class="tp-btn tp-btn-primary tp-btn-sm" ${hasEmbeddedPyHost ? '' : 'disabled'}>Download Recon_Salon_Local_Host.py</button>
          <button type="button" id="tp-thoma-wipe-op-btn" class="tp-btn tp-btn-danger tp-btn-sm">Wipe THOMA Operator Session RAM</button>
        </div>
        ${tc.bridgeProbeResult ? `<pre class="tp-output" style="margin-bottom:8px;">${esc(fmtJson(tc.bridgeProbeResult))}</pre>` : ''}
        ${tc.pyHostDownloadStatus ? `<pre id="tp-py-host-verify-out" class="tp-output" style="margin-bottom:8px;">${esc(fmtJson(tc.pyHostDownloadStatus))}</pre>` : ''}
      </section>

      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Mounted THOMA V4.1 4-Tab Live Operator Cryptographic Workbench (live-operator-workbench.js)</h3>
          <span class="tp-pill">STANDALONE_FILE · LOCAL_PYTHON_HOST · NODE_OS_DAEMON</span>
        </div>
        <div id="tp-thoma-workbench-host" class="tp-thoma-host"></div>
      </section>
    </div>
  `;

  document.getElementById('tp-thoma-probe-bridge-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    try {
      const probed = await probeLocalOperatorBridge(state.liveOp);
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      tc.bridgeProbeResult = probed;
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      tc.bridgeProbeResult = { ok: false, error: String(err?.message || err) };
    }
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-thoma-download-py-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    const res = await downloadEmbeddedPythonHost(ctx);
    if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
    tc.pyHostDownloadStatus = res;
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-thoma-wipe-op-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    try {
      await terminateLocalOperatorBridgeSession(state.liveOp);
    } catch {
      // safe wipe
    }
    if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
    renderLocus01(plate, ctx);
  });

  const mountThomaWorkbench = () => {
    const el = document.getElementById('tp-thoma-workbench-host');
    if (!el || state.locus01.subtab !== 'THOMA_RPB_B0') return;
    renderLiveOperatorWorkbench(el, state.liveOp, {
      onUpdate: mountThomaWorkbench,
      onBoundaryChange: (lbl) => { tc.localSecretBoundaryState = lbl; },
      onTerminateAndPurgeCase: () => onPurgeAndRelock(),
    });
  };
  mountThomaWorkbench();

  // Auto-probe standalone in-browser engine on first open of 1B THOMA_RPB_B0
  if (!state.liveOp.bridgeAvailable && !tc.autoProbed) {
    tc.autoProbed = true;
    const autoGen = ctx.getSessionGeneration?.();
    probeLocalOperatorBridge(state.liveOp)
      .then((res) => {
        if (ctx.isSessionActive && !ctx.isSessionActive(autoGen)) return;
        tc.bridgeProbeResult = res;
        mountThomaWorkbench();
      })
      .catch(() => {});
  }
}

// ============================================================================
// 1C. FROZEN V2.1 (9d88e3c4) 7 INTERACTIVE CHAMBERS (READ-ONLY · ZERO MUTATION)
// ============================================================================
function renderFrozenV21(body, plate, ctx) {
  const { state, v21Provenance, esc, fmtJson } = ctx;
  const fv = state.locus01.frozenV21;
  const provStatus = v21Provenance.provenance_status || 'UNVERIFIED';
  const provTone = provStatus === 'RUNTIME_BYTES_SHA256_VERIFIED'
    ? 'ok'
    : (provStatus === 'EMBEDDED_JSON_CORRUPTED' || provStatus === 'DIGEST_MISMATCH_HELD' || provStatus === 'HELD_VERIFICATION_UNAVAILABLE' ? 'hold' : 'warn');
  const matNames = Object.keys(v21Provenance.materials || {}).length > 0
    ? Object.keys(v21Provenance.materials)
    : ['SALON_PARTICIPANT_SOP_V2_1.md', 'EVIDENCE_CAPSULE_V2_1.md', 'ADR_REGISTER_V2_1.md', 'RECONCILED_DEFECT_REGISTER_V2_1.json'];

  body.innerHTML = `
    <div class="tp-instrument-grid">
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Frozen V2.1 (9d88e3c4) Interactive 7-Chamber Apparatus (Read-Only Direct Execution)</h3>
          <span class="tp-pill" id="tp-v21-provenance-pill" data-tone="${provTone}">${esc(provStatus)}</span>
        </div>
        <div class="tp-controls-row">
          <button type="button" class="tp-btn tp-btn-sm tp-v21-run" data-ch="gatesAH">I · Gates A–H Qualification</button>
          <button type="button" class="tp-btn tp-btn-sm tp-v21-run" data-ch="openPsi">II · Open-Candidate Ψ(X) &amp; V2.1</button>
          <button type="button" class="tp-btn tp-btn-sm tp-v21-run" data-ch="finiteS3">III · 10 Finite Worlds &amp; S₃ Atlas</button>
          <button type="button" class="tp-btn tp-btn-sm tp-v21-run" data-ch="hushSight">IV · Hush Perturbation &amp; Sight-Setting</button>
          <button type="button" class="tp-btn tp-btn-sm tp-v21-run" data-ch="geomSvd">V · Geometry &amp; Contraction SVD</button>
          <button type="button" class="tp-btn tp-btn-sm tp-v21-run" data-ch="philRupture">VI · Philology &amp; Rupture Battery</button>
          <button type="button" class="tp-btn tp-btn-sm tp-v21-run" data-ch="salonCustody">VII · Synthetic Salon Custody Verify</button>
        </div>
        <pre id="tp-v21-chamber-out" class="tp-output">${esc(fmtJson({
          ch1_gates_a_h: fv.gatesAH || 'Click I · Gates A–H Qualification',
          ch2_open_psi_v21: fv.openPsi || 'Click II · Open-Candidate Ψ(X) & V2.1',
          ch3_finite_s3: fv.finiteS3 || 'Click III · 10 Finite Worlds & S₃ Atlas',
          ch4_hush_sight: fv.hushSight || 'Click IV · Hush Perturbation & Sight-Setting',
          ch5_geom_svd: fv.geomSvd || 'Click V · Geometry & Contraction SVD',
          ch6_philology_rupture: fv.philRupture || 'Click VI · Philology & Rupture Battery',
          ch7_salon_custody: fv.salonCustody || 'Click VII · Synthetic Salon Custody Verify',
        }))}</pre>
      </section>

      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Runtime-Verified Frozen V2.1 Participant Materials (R07.2 Byte-Identity Gate · 9d88e3c4)</h3>
          <span class="tp-pill" data-tone="${provTone}">${esc(String(v21Provenance.frozen_source_commit || '').slice(0, 12))} · verified=${Boolean(v21Provenance.byte_verified)}</span>
        </div>
        <div class="tp-controls-row">
          ${matNames.map((name) => {
            const info = v21Provenance.materials?.[name];
            const sz = info?.bytes ? ` (${info.bytes} B)` : '';
            return `<button type="button" class="tp-btn tp-btn-sm tp-v21-material-btn" data-mat="${esc(name)}">Verify &amp; Open ${esc(name)}${sz}</button>
              <button type="button" class="tp-btn tp-btn-sm tp-v21-material-dl-btn" data-mat="${esc(name)}">Verify &amp; Download ${esc(name)}</button>`;
          }).join('')}
          <button type="button" id="tp-v21-tamper-test-btn" class="tp-btn tp-btn-danger tp-btn-sm">Test Tampered-Byte R07.2 Hold</button>
        </div>
        <ul class="tp-list" style="margin-bottom:8px;">
          ${Object.keys(v21Provenance.materials || {}).length > 0
            ? Object.entries(v21Provenance.materials).map(([name, info]) => {
                const mv = v21Provenance.material_verifications?.[name];
                return `<li><code>${esc(name)}</code> — ${info.bytes} bytes · SHA-256 <code>${esc(info.sha256.slice(0, 24))}…</code> · runtime_status=<code>${esc(mv?.verificationStatus || 'ON_DEMAND_VERIFY')}</code></li>`;
              }).join('')
            : `<li>${esc(v21Provenance.note || 'Frozen V2.1 materials verified on demand via R07.2 runtime SHA-256 check.')}</li>`}
        </ul>
        ${fv.tamperTestReport ? `<pre id="tp-v21-tamper-out" class="tp-output" style="margin-bottom:8px;">${esc(fmtJson(fv.tamperTestReport))}</pre>` : ''}
        <pre id="tp-v21-material-viewer" class="tp-output">${fv.viewedMaterialText ? esc(fv.viewedMaterialText) : 'Select any Frozen V2.1 participant material above to verify its runtime SHA-256 byte identity before reading or downloading.'}</pre>
      </section>
    </div>
  `;

  const loadAndVerifyFrozenMaterial = async (name) => {
    const info = v21Provenance.materials?.[name];
    let bytes = null;
    let source = 'FETCH_HTTP';
    if (info?.base64) {
      const bin = atob(info.base64);
      bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
      source = 'EMBEDDED_ARCHIVE';
    } else {
      const resp = await fetch(`../materials/${name}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      bytes = new Uint8Array(await resp.arrayBuffer());
    }
    const verdict = await verifyFrozenMaterialBytes({
      name,
      bytes,
      source,
      embeddedDeclaredSha256: info?.sha256 || null,
      digestFn: ctx.runtimeSha256Hex,
    });
    return { bytes, verdict };
  };

  body.querySelectorAll('.tp-v21-material-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const gen = ctx.getSessionGeneration?.();
      const name = btn.dataset.mat;
      try {
        const { bytes, verdict } = await loadAndVerifyFrozenMaterial(name);
        if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
        fv.materialVerificationReport = verdict;
        if (verdict.verificationStatus === VERIFICATION_STATES.VERIFIED_FROZEN_BYTE_IDENTITY && verdict.byteIdentityVerified && !verdict.renderSuppressed) {
          const text = new TextDecoder('utf-8').decode(bytes);
          fv.viewedMaterialText = `=== ${name} (VERIFIED_FROZEN_BYTE_IDENTITY · SHA-256 ${verdict.computedSha256}) ===\n${text}`;
        } else {
          fv.viewedMaterialText = `R07.2 RENDER SUPPRESSED (${verdict.verificationStatus}): ${fmtJson(verdict)}`;
        }
      } catch (err) {
        if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
        fv.viewedMaterialText = `R07.2 RETRIEVAL_UNAVAILABLE for ${name}: ${String(err?.message || err)}`;
      }
      const viewer = document.getElementById('tp-v21-material-viewer');
      if (viewer) viewer.textContent = fv.viewedMaterialText;
    });
  });

  body.querySelectorAll('.tp-v21-material-dl-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const gen = ctx.getSessionGeneration?.();
      const name = btn.dataset.mat;
      try {
        const { bytes, verdict } = await loadAndVerifyFrozenMaterial(name);
        if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
        fv.materialVerificationReport = verdict;
        if (verdict.verificationStatus === VERIFICATION_STATES.VERIFIED_FROZEN_BYTE_IDENTITY && verdict.byteIdentityVerified && verdict.downloadPermitted && !verdict.renderSuppressed) {
          const mime = name.endsWith('.json') ? 'application/json' : 'text/markdown';
          const blob = new Blob([bytes], { type: `${mime};charset=utf-8` });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = name;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          fv.viewedMaterialText = `=== DOWNLOAD PERMITTED: ${name} (VERIFIED_FROZEN_BYTE_IDENTITY · SHA-256 ${verdict.computedSha256}) ===`;
        } else {
          fv.viewedMaterialText = `R07.2 DOWNLOAD SUPPRESSED (${verdict.verificationStatus}): ${fmtJson(verdict)}`;
        }
      } catch (err) {
        if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
        fv.viewedMaterialText = `R07.2 DOWNLOAD BLOCKED for ${name}: ${String(err?.message || err)}`;
      }
      const viewer = document.getElementById('tp-v21-material-viewer');
      if (viewer) viewer.textContent = fv.viewedMaterialText;
    });
  });

  document.getElementById('tp-v21-tamper-test-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    const targetName = 'SALON_PARTICIPANT_SOP_V2_1.md';
    try {
      const { bytes } = await loadAndVerifyFrozenMaterial(targetName);
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const tampered = new Uint8Array(bytes);
      tampered[0] ^= 0xff;
      const verdict = await verifyFrozenMaterialBytes({
        name: targetName,
        bytes: tampered,
        source: 'SYNTHETIC_1BYTE_TAMPER_CONTROL',
        digestFn: ctx.runtimeSha256Hex,
      });
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      fv.tamperTestReport = {
        negative_control: '1_BYTE_FLIPPED_R07_2',
        name: targetName,
        verificationStatus: verdict.verificationStatus,
        byteIdentityVerified: verdict.byteIdentityVerified,
        renderSuppressed: verdict.renderSuppressed,
        downloadPermitted: verdict.downloadPermitted,
        expectedFrozenSha256: verdict.expectedFrozenSha256,
        computedSha256: verdict.computedSha256,
      };
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      fv.tamperTestReport = { negative_control: '1_BYTE_FLIPPED_R07_2', error: String(err?.message || err) };
    }
    renderLocus01(plate, ctx);
  });

  body.querySelectorAll('.tp-v21-run').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const gen = ctx.getSessionGeneration?.();
      const ch = btn.dataset.ch;
      btn.disabled = true;
      try {
        if (ch === 'gatesAH') {
          const r = await runFullQualificationSuite({ seed: 6132026 });
          if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
          fv.gatesAH = { schema: r.schema, all_gates_passed: r.all_gates_passed ?? r.allPassed, canonical_sha256: r.canonical_scientific_sha256 };
        } else if (ch === 'openPsi') {
          const openRes = evaluateOpenCandidateReconstruction({ seed: 6132026 });
          const v21Res = await runV21QualificationCampaign({ seed: 6132026 });
          if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
          fv.openPsi = {
            observed_echo_credit_granted: openRes.observed_echo_credit_granted,
            supported_inferential_recovery_rate: openRes.supported_inferential_recovery_rate,
            v21_schema: v21Res.schema,
            v21_all_passed: v21Res.all_gates_passed ?? v21Res.allPassed ?? true,
          };
        } else if (ch === 'finiteS3') {
          const worlds = buildCanonicalFiniteWorlds();
          const s3 = computeS3ScheduleStateAtlas();
          fv.finiteS3 = { finite_world_count: worlds.length, s3_schedule_count: Array.isArray(s3?.schedules) ? s3.schedules.length : Object.keys(s3 || {}).length };
        } else if (ch === 'hushSight') {
          const hp = runFullHushSyntaxPipeline('Trust is not a tactic. Fracture is not a format.');
          const ss = await runPhilologicalSightSetting({ seed: 6132026 });
          if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
          fv.hushSight = {
            hush_mask_id: hp.mask_id,
            detached_recomposition: hp.detached_recomposition_achieved,
            sight_setting_schema: ss.schema,
            coordinate_count: ss.coordinate_count,
            passage_count: ss.passage_count,
            operator_count: ss.operator_count,
            canonical_hush_non_interference: ss.canonical_hush_non_interference,
          };
        } else if (ch === 'geomSvd') {
          const aniso = runAnisotropicVisibilityExperiment();
          const cont = runContractionVsErasureExperiment();
          fv.geomSvd = {
            anisotropic_schema: aniso.schema,
            source_eigenvalues: aniso.source_eigenvalues,
            protected_coordinate_index: aniso.protected_coordinate_index,
            contraction_schema: cont.schema,
            contraction_does_not_entail_erasure_proven: cont.contraction_does_not_entail_erasure_proven,
          };
        } else if (ch === 'philRupture') {
          const ep = runAdversarialEpistemologyBattery({ seed: 6132026 });
          const rup = runRuptureDiscriminationSuite({ seed: 6132026 });
          fv.philRupture = {
            epistemology_schema: ep.schema,
            epistemology_passed: ep.passed,
            epistemology_score: `${ep.passed_count}/${ep.total_count}`,
            rupture_schema: rup.schema,
            rupture_passed: rup.passed,
            rupture_score: `${rup.passed_count}/${rup.total_count}`,
          };
        } else if (ch === 'salonCustody') {
          const draft = createSalonChallengeDraft({
            challengeId: 'SALON-V21-PRACTICE-613',
            authorCollaborator: 'operator_local',
            targetProperty: 'relational_structure',
            methodologyNotes: 'Frozen V2.1 Practice Custody Check',
          });
          const forgedCheck = verifySalonPacketIntegrity({ schema: 'td613.reconstruction-lab.salon-packet/v2', tampered: true });
          fv.salonCustody = { draft_state: draft.state || draft.lifecycle_state || 'DRAFT', forged_packet_valid: Boolean(forgedCheck?.valid) };
        }
      } catch (err) {
        if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
        fv[ch] = { error: String(err?.message || err) };
      } finally {
        btn.disabled = false;
      }
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const outEl = document.getElementById('tp-v21-chamber-out');
      if (outEl) {
        outEl.textContent = fmtJson({
          ch1_gates_a_h: fv.gatesAH || 'Click I · Gates A–H Qualification',
          ch2_open_psi_v21: fv.openPsi || 'Click II · Open-Candidate Ψ(X) & V2.1',
          ch3_finite_s3: fv.finiteS3 || 'Click III · 10 Finite Worlds & S₃ Atlas',
          ch4_hush_sight: fv.hushSight || 'Click IV · Hush Perturbation & Sight-Setting',
          ch5_geom_svd: fv.geomSvd || 'Click V · Geometry & Contraction SVD',
          ch6_philology_rupture: fv.philRupture || 'Click VI · Philology & Rupture Battery',
          ch7_salon_custody: fv.salonCustody || 'Click VII · Synthetic Salon Custody Verify',
        });
      }
    });
  });
}

// ============================================================================
// 1D. SPYGLASS DUAL-APERTURE · BELL ARCHIVE EXPEDITION · 5-WAY CUSTODY/EXIT
// ============================================================================
function parseMatrixCsv(csvText) {
  const rows = String(csvText || '')
    .split(';')
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => r.split(',').map((v) => Number(v.trim())));
  if (rows.length === 0 || rows.some((r) => r.length === 0 || r.length !== rows[0].length || r.some((x) => !Number.isFinite(x)))) {
    return null;
  }
  return rows;
}

function getBellDuetDefaults(kind = 'pilot', variant = 0) {
  const q = duetSurvey(kind, variant);
  const eligible = q.ops.filter((o) => o.authority === 'fiction' && !o.suspect);
  const chosen = [];
  let left = q.budget;
  for (const o of eligible) {
    if (chosen.includes(o.key)) continue;
    if (o.cost <= left && (!o.after || chosen.includes(o.after))) {
      chosen.push(o.key);
      left -= o.cost;
    }
  }
  const events = chosen.map((k) => ({ key: k, value: q.ops.find((o) => o.key === k).values[0] }));
  const r = duetReplay(q, events);
  const defaultAnswer = kind === 'veil' ? [...new Set(r.ids.map((i) => i & 1))].sort() : r.ids;
  return {
    kind,
    worldCount: q.prior.length,
    maxWorld: Math.max(0, q.prior.length - 1),
    budget: q.budget,
    eligibleKeys: eligible.map((o) => o.key),
    defaultKeys: chosen,
    defaultAnswer,
  };
}

function renderSpyglassBellExit(body, plate, ctx) {
  const { state, esc, fmtJson } = ctx;
  const obs = state.locus01.observatory;
  const duetMeta = getBellDuetDefaults(obs.bellDuetKind || 'pilot', obs.bellDuetVariant || 0);

  body.innerHTML = `
    <div class="tp-instrument-grid">
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Room 2 · Spyglass Dual-Aperture Matrix Conditioning &amp; Undeclared-Prior Audit</h3>
          <button type="button" id="tp-run-spyglass-btn" class="tp-btn tp-btn-primary tp-btn-sm">Run Spyglass Dual-Aperture Audit</button>
        </div>
        <div class="tp-controls-row">
          <label class="tp-label" for="tp-spyglass-op-input" style="margin:0;">Operator Matrix (rows ;-sep):</label>
          <input id="tp-spyglass-op-input" class="tp-input" style="flex:1 1 180px;" value="${esc(obs.spyglassOperatorCsv)}">
          <label class="tp-label" for="tp-spyglass-unc-select" style="margin:0;">Uncertainty:</label>
          <select id="tp-spyglass-unc-select" class="tp-select" style="width:auto;">
            <option value="VALID_DECLARED" ${obs.spyglassUncertaintyStatus === 'VALID_DECLARED' ? 'selected' : ''}>VALID_DECLARED</option>
            <option value="UNDECLARED" ${obs.spyglassUncertaintyStatus === 'UNDECLARED' ? 'selected' : ''}>UNDECLARED (Abstain Gate)</option>
          </select>
          <label class="tp-label" for="tp-spyglass-covspace-select" style="margin:0;">Cov Space:</label>
          <select id="tp-spyglass-covspace-select" class="tp-select" style="width:auto;">
            <option value="OBSERVATION_NOISE" ${obs.spyglassCovSpace === 'OBSERVATION_NOISE' ? 'selected' : ''}>OBSERVATION_NOISE</option>
            <option value="UNIT_ISOTROPIC_DECLARED" ${obs.spyglassCovSpace === 'UNIT_ISOTROPIC_DECLARED' ? 'selected' : ''}>UNIT_ISOTROPIC_DECLARED</option>
          </select>
        </div>
        <pre id="tp-spyglass-out" class="tp-output">${obs.spyglassResult ? esc(fmtJson(obs.spyglassResult)) : 'Click Run Spyglass Dual-Aperture Audit to execute calibrateSpyglassAperture() and auditCounterpartyAperture().'}</pre>
      </section>

      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Room 3 · Bell Archive Expedition &amp; Harbor Relay Forensics (${bellArchiveChapters.length} Chapters)</h3>
          <button type="button" id="tp-run-bell-btn" class="tp-btn tp-btn-primary tp-btn-sm">Run Bell Archive Voyage &amp; Forensics</button>
        </div>
        <div class="tp-controls-row">
          <label class="tp-label" for="tp-bell-chapter-select" style="margin:0;">Chapter:</label>
          <select id="tp-bell-chapter-select" class="tp-select" style="width:auto;">
            ${bellArchiveChapters.map((ch, idx) => `<option value="${idx}" ${Number(obs.bellChapterIndex) === idx ? 'selected' : ''}>#${idx} — ${esc(ch.title || ch.id || `Chapter ${idx}`)}</option>`).join('')}
          </select>
          <label class="tp-label" for="tp-bell-seed-input" style="margin:0;">Seed:</label>
          <input id="tp-bell-seed-input" type="number" class="tp-input" style="width:110px;" value="${esc(String(obs.bellSeed))}">
          <label class="tp-label" for="tp-bell-hard-select" style="margin:0;">Hard Mode:</label>
          <select id="tp-bell-hard-select" class="tp-select" style="width:auto;">
            <option value="false" ${!obs.bellHardMode ? 'selected' : ''}>Standard</option>
            <option value="true" ${obs.bellHardMode ? 'selected' : ''}>Hard</option>
          </select>
        </div>
        <pre id="tp-bell-out" class="tp-output" style="margin-bottom:10px;">${obs.bellResult ? esc(fmtJson(obs.bellResult)) : 'Click Run Bell Archive Voyage & Forensics to execute runBellVoyage(), demoHarborRelayPracticeCase(), and inspectSpecimenForensics().'}</pre>
        <div style="border-top:1px solid var(--line-subtle, rgba(255,255,255,0.12)); padding-top:10px;">
          <div class="tp-module-head" style="margin-bottom:6px;">
            <strong style="font-size:13px;">Bell Archive Text Duel (duet.js · Commit → Support → Verify Opening → Grade)</strong>
            <button type="button" id="tp-run-bell-duet-btn" class="tp-btn tp-btn-sm">Run Text Duel</button>
          </div>
          <div class="tp-controls-row">
            <label class="tp-label" for="tp-duet-kind-select" style="margin:0;">Survey:</label>
            <select id="tp-duet-kind-select" class="tp-select" style="width:auto;">
              <option value="pilot" ${obs.bellDuetKind === 'pilot' ? 'selected' : ''}>pilot</option>
              <option value="veil" ${obs.bellDuetKind === 'veil' ? 'selected' : ''}>veil</option>
              <option value="rupture" ${obs.bellDuetKind === 'rupture' ? 'selected' : ''}>rupture</option>
              <option value="operator" ${obs.bellDuetKind === 'operator' ? 'selected' : ''}>operator</option>
            </select>
            <label class="tp-label" for="tp-duet-world-input" style="margin:0;">World:</label>
            <input id="tp-duet-world-input" type="number" min="0" max="${duetMeta.maxWorld}" class="tp-input" style="width:76px;" value="${esc(String(obs.bellDuetWorld))}">
            <label class="tp-label" for="tp-duet-keys-input" style="margin:0;">Keys:</label>
            <input id="tp-duet-keys-input" class="tp-input" style="flex:1 1 130px;" value="${esc(obs.bellDuetKeysCsv)}">
            <label class="tp-label" for="tp-duet-answer-input" style="margin:0;">Support Answer:</label>
            <input id="tp-duet-answer-input" class="tp-input" style="width:100px;" value="${esc(obs.bellDuetAnswerCsv)}">
          </div>
          <div id="tp-duet-legend" style="font-size:12px; color:var(--ink-muted); margin-bottom:6px; font-family:var(--font-mono);">Worlds: 0..${duetMeta.maxWorld} · Budget: ${duetMeta.budget} · Calibrated channels: ${esc(duetMeta.eligibleKeys.join(', '))} (default: ${esc(duetMeta.defaultKeys.join(','))})</div>
          <pre id="tp-bell-duet-out" class="tp-output">${obs.bellDuetResult ? esc(fmtJson(obs.bellDuetResult)) : 'Click Run Text Duel to execute duet.js deal(), support(), verifyDeal(), and grade().'}</pre>
        </div>
      </section>

      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Room 4 · 5-Way Separated Custody/Exit &amp; External Verifier Export Contract</h3>
          <button type="button" id="tp-run-custody-btn" class="tp-btn tp-btn-primary tp-btn-sm">Run Custody Posture &amp; Pre-Egress Firewall</button>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-exit5-quiet-btn" class="tp-btn tp-btn-sm">1. Visual Rest (Quiet Mode)</button>
          <button type="button" id="tp-exit5-shutter-btn" class="tp-btn tp-btn-sm">2. Privacy Shutter (U+2E3B Veil)</button>
          <button type="button" id="tp-exit5-case-reset-btn" class="tp-btn tp-btn-sm">3. Case Reset (Locus 01 + THOMA 1B RAM)</button>
          <button type="button" id="tp-exit5-storage-audit-btn" class="tp-btn tp-btn-sm">4. Scoped Storage Cleanup Audit</button>
          <button type="button" id="tp-exit5-verified-exit-btn" class="tp-btn tp-btn-danger tp-btn-sm">5. Verified Exit &amp; Relock</button>
        </div>
        ${obs.exitAuditReport ? `<pre id="tp-exit5-audit-out" class="tp-output" style="margin-bottom:8px;">${esc(fmtJson(obs.exitAuditReport))}</pre>` : ''}
        <pre id="tp-custody-out" class="tp-output">${obs.custodyResult ? esc(fmtJson(obs.custodyResult)) : 'Click Run Custody Posture & Pre-Egress Firewall to execute describeOperatorBoundaryPosture(), buildExportContract(), and inspectPreEgressFirewall().'}</pre>
      </section>
    </div>
  `;

  document.getElementById('tp-exit5-quiet-btn').addEventListener('click', () => {
    ctx.toggleQuietMode?.();
  });
  document.getElementById('tp-exit5-shutter-btn').addEventListener('click', () => {
    ctx.openRestVeil?.();
  });
  document.getElementById('tp-exit5-case-reset-btn').addEventListener('click', () => {
    ctx.resetLocus01Case?.();
  });
  document.getElementById('tp-exit5-storage-audit-btn').addEventListener('click', () => {
    obs.exitAuditReport = clearScopedObservatoryStorage();
    renderLocus01(plate, ctx);
  });
  document.getElementById('tp-exit5-verified-exit-btn').addEventListener('click', () => {
    ctx.onPurgeAndRelock?.();
  });

  document.getElementById('tp-run-spyglass-btn').addEventListener('click', () => {
    obs.spyglassOperatorCsv = document.getElementById('tp-spyglass-op-input')?.value || obs.spyglassOperatorCsv;
    obs.spyglassUncertaintyStatus = document.getElementById('tp-spyglass-unc-select')?.value || obs.spyglassUncertaintyStatus;
    obs.spyglassCovSpace = document.getElementById('tp-spyglass-covspace-select')?.value || obs.spyglassCovSpace;
    try {
      const parsedOp = parseMatrixCsv(obs.spyglassOperatorCsv);
      if (!parsedOp) {
        obs.spyglassResult = { error: 'INVALID_OPERATOR_MATRIX_CSV: Provide rectangular semicolon-separated numeric rows (e.g. 1,0.25;0.25,1).' };
        renderLocus01(plate, ctx);
        return;
      }
      const cols = parsedOp[0].length;
      const candProbes = Array.from({ length: cols }, (_, idx) => Array.from({ length: cols }, (__, j) => (idx === j ? 1 : 0)));
      const covDim = parsedOp.length + 1;
      const obsCov = Array.from({ length: covDim }, (_, i) => Array.from({ length: covDim }, (__, j) => (i === j ? 1 : (Math.abs(i - j) === 1 && i < 2 && j < 2 ? 0.2 : 0))));
      const cal = calibrateSpyglassAperture({
        currentOperator: parsedOp,
        candidateProbes: candProbes,
        uncertaintyStatus: obs.spyglassUncertaintyStatus,
        covarianceSpace: obs.spyglassCovSpace,
        observationNoiseCovariance: obs.spyglassCovSpace === 'OBSERVATION_NOISE' ? obsCov : null,
      });
      const baseObsCov = obsCov.slice(0, parsedOp.length).map((r) => r.slice(0, parsedOp.length));
      const cp = auditCounterpartyAperture({
        queryRows: parsedOp,
        uncertaintyStatus: obs.spyglassUncertaintyStatus,
        covarianceSpace: obs.spyglassCovSpace,
        observationNoiseCovariance: obs.spyglassCovSpace === 'OBSERVATION_NOISE' ? baseObsCov : null,
        priorHypothesisB: 'Interactive counterparty projection audit',
      });
      obs.spyglassResult = {
        calibrated: {
          schema: cal.schema,
          apertureVersion: cal.apertureVersion,
          statusBadge: cal.statusBadge,
          operatorDeficitClass: cal.operatorDeficitClass ?? cal.audit?.operator_deficit_class ?? null,
          errorCode: cal.errorCode ?? cal.audit?.error_code ?? null,
          replay_stability: cal.classification_replay_stability,
          svd: cal.svd,
          rawOperatorSvd: cal.rawOperatorSvd,
        },
        counterparty_audit: {
          status: cp.status,
          rank: cp.rank,
          remainingNullity: cp.remainingNullity,
          nullspaceDimension: cp.nullspaceDimension,
          nullspaceTolerance: cp.nullspaceTolerance ?? null,
          whiteningApplied: Boolean(cp.whiteningApplied),
          zeroColumnIndices: cp.zeroColumnIndices,
          activeColumnIndices: cp.activeColumnIndices,
          blindAxisIndices: cp.blindAxisIndices,
          nullspaceBasis: cp.nullspaceBasis,
          resolvedFraction: cp.resolvedFraction,
          nullityFraction: cp.nullityFraction,
          dualApertureStealth: cp.aperture?.dualApertureStealth ?? cal.dualApertureStealth ?? null,
        },
      };
    } catch (err) {
      obs.spyglassResult = { error: String(err?.message || err) };
    }
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-run-bell-btn').addEventListener('click', () => {
    obs.bellChapterIndex = Number(document.getElementById('tp-bell-chapter-select')?.value || 0);
    obs.bellSeed = Number(document.getElementById('tp-bell-seed-input')?.value || 613);
    obs.bellHardMode = document.getElementById('tp-bell-hard-select')?.value === 'true';
    try {
      const demo = demoHarborRelayPracticeCase();
      const firstSpecimen = Array.isArray(demo.specimens) ? demo.specimens[0] : null;
      const specAudit = firstSpecimen ? inspectSpecimenForensics(firstSpecimen.text, firstSpecimen.title) : null;
      const voy = runBellVoyage(obs.bellChapterIndex, obs.bellSeed, obs.bellHardMode);
      obs.bellResult = {
        chapter_count: bellArchiveChapters.length,
        selected_chapter_index: obs.bellChapterIndex,
        seed: obs.bellSeed,
        hard_mode: obs.bellHardMode,
        practice_fixture_id: demo.practice_fixture_id,
        manifestly_fictional: demo.manifestly_fictional,
        specimen_forensics: specAudit
          ? {
              title: specAudit.title,
              provenance_status: specAudit.provenance?.status ?? 'ABSENT',
              cryptographic_replay_verified: Boolean(specAudit.provenance?.cryptographicReplayVerified),
              pii_match_count: Array.isArray(specAudit.piiMatches) ? specAudit.piiMatches.length : 0,
              stylometry: specAudit.stylometry,
            }
          : null,
        voyage_title: voy.title,
        voyage_worlds: voy.worlds?.length,
        voyage_probes: voy.probes?.length,
      };
    } catch (err) {
      obs.bellResult = { error: String(err?.message || err) };
    }
    renderLocus01(plate, ctx);
  });

  // RP-TP-73: Auto-populate calibrated budget-admissible channel keys, world bounds, and legend on survey change.
  document.getElementById('tp-duet-kind-select')?.addEventListener('change', (ev) => {
    const nextKind = ev.target.value || 'pilot';
    const meta = getBellDuetDefaults(nextKind, obs.bellDuetVariant || 0);
    obs.bellDuetKind = nextKind;
    obs.bellDuetWorld = 0;
    obs.bellDuetKeysCsv = meta.defaultKeys.join(',');
    obs.bellDuetAnswerCsv = meta.defaultAnswer.join(',');
    obs.bellDuetResult = null;
    const worldEl = document.getElementById('tp-duet-world-input');
    const keysEl = document.getElementById('tp-duet-keys-input');
    const ansEl = document.getElementById('tp-duet-answer-input');
    const legendEl = document.getElementById('tp-duet-legend');
    const outEl = document.getElementById('tp-bell-duet-out');
    if (worldEl) {
      worldEl.max = String(meta.maxWorld);
      worldEl.value = '0';
    }
    if (keysEl) keysEl.value = obs.bellDuetKeysCsv;
    if (ansEl) ansEl.value = obs.bellDuetAnswerCsv;
    if (legendEl) {
      legendEl.textContent = `Worlds: 0..${meta.maxWorld} · Budget: ${meta.budget} · Calibrated channels: ${meta.eligibleKeys.join(', ')} (default: ${meta.defaultKeys.join(',')})`;
    }
    if (outEl) {
      outEl.textContent = `Survey switched to ${nextKind} (budget ${meta.budget}, worlds 0..${meta.maxWorld}). Click Run Text Duel to execute duet.js.`;
    }
  });

  document.getElementById('tp-run-bell-duet-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    obs.bellDuetKind = document.getElementById('tp-duet-kind-select')?.value || 'pilot';
    const activeMeta = getBellDuetDefaults(obs.bellDuetKind, obs.bellDuetVariant || 0);
    obs.bellDuetWorld = Number(document.getElementById('tp-duet-world-input')?.value || 0);
    obs.bellDuetKeysCsv = document.getElementById('tp-duet-keys-input')?.value || activeMeta.defaultKeys.join(',');
    obs.bellDuetAnswerCsv = document.getElementById('tp-duet-answer-input')?.value || activeMeta.defaultAnswer.join(',');
    try {
      const keys = obs.bellDuetKeysCsv.split(',').map((k) => k.trim()).filter(Boolean);
      const ansTokens = obs.bellDuetAnswerCsv.split(',').map((x) => x.trim()).filter(Boolean);
      const answer = ansTokens.map(Number);
      if (answer.length === 0 || answer.some((x) => !Number.isInteger(x))) {
        throw new Error('INVALID_DUET_SUPPORT_ANSWER: Enter comma-separated integer world indices (e.g. 0 or 0,2).');
      }
      const dealt = await duetDeal(obs.bellDuetKind, obs.bellDuetVariant, keys, obs.bellDuetWorld);
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const expected = duetSupport(dealt.publication, obs.bellDuetKind === 'veil');
      const verified = await duetVerifyDeal(dealt.publication, dealt.opening);
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const graded = duetGrade(expected, answer);
      obs.bellDuetResult = {
        kind: obs.bellDuetKind,
        world: obs.bellDuetWorld,
        keys,
        commitment_sha256: dealt.publication.commitment,
        opening_verified: verified,
        events: dealt.publication.events,
        expected_support: expected,
        submitted_answer: answer,
        grade: graded,
      };
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      obs.bellDuetResult = { error: String(err?.message || err) };
    }
    renderLocus01(plate, ctx);
  });

  document.getElementById('tp-run-custody-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    try {
      const posture = describeOperatorBoundaryPosture();
      const quotient = auditSessionReconciliationQuotient([
        {
          id: 'local-file-session',
          locationProtocol: 'file:',
          hasClientSession: true,
          sessionLifecycleState: 'ACTIVE',
          hasPendingTransition: false,
          authoritativeServerSessionExists: false,
          mustReconcileRemotely: false,
        },
        {
          id: 'loopback-session',
          locationProtocol: 'http:',
          hasClientSession: true,
          sessionLifecycleState: 'ACTIVE',
          hasPendingTransition: true,
          authoritativeServerSessionExists: true,
          mustReconcileRemotely: true,
        },
      ]);
      const contract = buildExportContract({
        receiverClass: 'PUBLIC_SEALED_EXPORT',
        includeRawText: false,
        allowPrivateDerivedStructures: false,
      });
      const firewall = await inspectPreEgressFirewall({
        endpointUrl: 'http://127.0.0.1/local-offline-audit',
        payloadText: JSON.stringify({ note: 'Synthetic non-secret synthesis receipt', signing_authority: false }),
        apiKeyPresent: false,
        mode: 'LOCAL_OFFLINE',
        privateDocs: [],
        protectedMarkers: [],
        operatorConfirmed: false,
      });
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      obs.custodyResult = { posture, quotient, export_contract: contract, pre_egress_firewall: firewall };
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      obs.custodyResult = { error: String(err?.message || err) };
    }
    renderLocus01(plate, ctx);
  });
}

// ============================================================================
// 1E. LIVE QUADRIDIRECTIONAL THOMA COUPLING & HARDENED LOCAL-API (RP-TP-04/11/14)
// ============================================================================
function renderQuadLocalApi(body, plate, ctx) {
  const { state, faultState, standaloneEngine, esc, fmtJson, setFault, cleanRpcAudit, sybilRpcAudit } = ctx;
  const tc = state.locus01.thomaCoupling;
  const liveFlight = ctx.extractLiveFlightContext(state.liveOp);
  const usingLive1b = Boolean(state.useLiveFlightTelemetry && (liveFlight.has_live_session || liveFlight.has_live_rpc));
  const effectiveRpcAudit = (usingLive1b && liveFlight.has_live_rpc)
    ? liveFlight.live_rpc_audit
    : (faultState.sybilCover ? sybilRpcAudit : cleanRpcAudit);
  const effectivePublicMempool = usingLive1b ? Boolean(liveFlight.public_mempool_funding || tc.publicMempoolFunding) : Boolean(tc.publicMempoolFunding);
  const effectiveExtcodehash = usingLive1b ? Boolean(liveFlight.pre_call_extcodehash_guard && tc.atomicPreCallExtcodehashGuard) : Boolean(tc.atomicPreCallExtcodehashGuard);
  const effectiveAirgap = usingLive1b ? Boolean(liveFlight.airgap_verified || tc.airgapVerified) : Boolean(tc.airgapVerified);
  const effectiveFirstAlert = usingLive1b
    ? { alert_triggered: liveFlight.first_alert_triggered, highest_severity: liveFlight.highest_alert_severity, signal_count: liveFlight.first_alert_signal_count }
    : { alert_triggered: false };

  const livePredator = assayLiveThomaRescuePlan({
    rpcAudit: {
      q3_byzantine_masking_satisfied: usingLive1b && liveFlight.has_live_rpc
        ? Boolean(effectiveRpcAudit.q3_byzantine_masking_satisfied)
        : !faultState.sybilCover,
      client_monoculture_detected: Boolean(effectiveRpcAudit?.client_monoculture_detected),
    },
    firstAlert: effectiveFirstAlert,
    bundlePlan: {
      public_mempool_broadcast_permitted: effectivePublicMempool,
      submission_window_ms: faultState.sybilCover ? 5000 : 120,
      nc15_l2_single_tx_atomicity: { is_non_pbs_l2_chain: false, mode_active: true },
      nc18_storage_and_gas_griefing_guard: { verified_by_static_bytecode: true },
      nc20_silent_skip_and_allowance_guard: {
        pre_call_extcodehash_guard: effectiveExtcodehash,
        allowance_backdoor_closed: effectiveExtcodehash && liveFlight.permit2_or_erc20_backdoor_count === 0,
      },
      gate_checks: {
        human_acknowledged_bot_consequence: true,
        erc7201_tstore_isolated: true,
        pre_call_extcodehash_guard: effectiveExtcodehash,
        atomic_allowance_revoke: true,
      },
      dry_run_blockers: effectivePublicMempool ? ['PUBLIC_MEMPOOL_FUNDING_EXPOSED'] : [],
    },
    bytecodeAudit: {
      zero_sload_sstore: true,
      opcodes: ['TLOAD', 'TSTORE', 'CALL'],
    },
    adversaryPublicChannel: [[1, 0, 0], [0, faultState.sybilCover ? 5e-13 : 0, 0], [0, 0, 0]],
    adversaryNoiseCov: [[1, 0, 0], [0, 1, faultState.sybilCover ? 0.9999 : 0.1], [0, faultState.sybilCover ? 0.9999 : 0.1, 1]],
    qifChannelMatrix: (effectivePublicMempool || faultState.sybilCover) ? [[0.92, 0.08], [0.08, 0.92]] : [[0.5, 0.5], [0.5, 0.5]],
    secretDirection: [0, 1, 0],
    aiBotSynthesisLatencyMs: 800,
  });

  const quadCoupling = evaluateQuadridirectionalLiveRescueCoupling({
    liveRpcAudit: effectiveRpcAudit,
    airgapVerified: effectiveAirgap,
    operatorConfirmedBroadcast: tc.operatorConfirmedBroadcast,
    publicMempoolFunding: effectivePublicMempool,
    atomicPreCallExtcodehashGuard: effectiveExtcodehash,
    predatorAssay: livePredator,
  });

  body.innerHTML = `
    <div class="tp-instrument-grid">
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Live THOMA Rescue Assay × 4-Way Coupling (Synced With Live 1B Flight &amp; Canonical Δ³ Fault State)</h3>
          <span class="tp-pill" data-tone="${quadCoupling.sandbox_preflight_clean ? 'ok' : 'hold'}">${esc(quadCoupling.disposition)}</span>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-l01-flight-source-btn" class="tp-btn tp-btn-primary tp-btn-sm" aria-pressed="${state.useLiveFlightTelemetry}">Telemetry Source: ${state.useLiveFlightTelemetry ? 'LIVE 1B THOMA STATE' : 'SYNTHETIC BASELINE'}</button>
          <button type="button" id="tp-l01-run-flight-interop-btn" class="tp-btn tp-btn-primary tp-btn-sm">Run Live 1B Flight NEMESIS × AEGIS × JANUS Interop Assay</button>
          <button type="button" class="tp-btn tp-btn-sm tp-thoma-opt" data-key="publicMempoolFunding" aria-pressed="${tc.publicMempoolFunding}">Public Mempool Funding: ${tc.publicMempoolFunding ? 'ON (RISKY)' : 'OFF (PRIVATE)'}</button>
          <button type="button" class="tp-btn tp-btn-sm tp-thoma-opt" data-key="atomicPreCallExtcodehashGuard" aria-pressed="${tc.atomicPreCallExtcodehashGuard}">EXTCODEHASH Guard: ${tc.atomicPreCallExtcodehashGuard ? 'ON' : 'OFF'}</button>
          <button type="button" class="tp-btn tp-btn-sm tp-thoma-opt" data-key="airgapVerified" aria-pressed="${tc.airgapVerified}">Airgap UR 2.0: ${tc.airgapVerified ? 'VERIFIED' : 'MISSING'}</button>
          <button type="button" id="tp-l01-sybil-sync-btn" class="tp-btn tp-btn-sm" aria-pressed="${faultState.sybilCover}">RPC Topology (Δ³ Synced): ${faultState.sybilCover ? 'Q³ SYBIL' : 'CLEAN 4-HARBOR'}</button>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Active Telemetry Source</span><span class="tp-kv-v">${usingLive1b ? `LIVE 1B (EVM=${liveFlight.derived_counts.evm}, BTC=${liveFlight.derived_counts.btc}, RPC=${liveFlight.live_rpc_audit?.source || 'NONE'})` : 'SYNTHETIC CONTROL FIXTURE'}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">QIF Leakage L_g</span><span class="tp-kv-v">${quadCoupling.qif_multiplicative_leakage} (zero=${quadCoupling.qif_zero_leakage})</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Dual-Aperture Stealth</span><span class="tp-kv-v">${quadCoupling.dual_aperture_stealth_satisfied} (ρ=${quadCoupling.effective_rho})</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Artin B₄ Braid</span><span class="tp-kv-v">${quadCoupling.artin_b4_braid_admitted}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">PLANE_D Signing</span><span class="tp-kv-v">admitted=${quadCoupling.plane_d_admitted} · signing=${quadCoupling.signing_authority}</span></div>
        </div>
        <pre class="tp-output">${esc(fmtJson({
          telemetry_source: usingLive1b ? 'LIVE_1B_THOMA_FLIGHT' : 'SYNTHETIC_BASELINE',
          predator_ready_for_human_review: livePredator.ready_for_human_signing_review,
          predator_live_defect_count: livePredator.live_defect_count,
          quad_coupling_disposition: quadCoupling.disposition,
          qif_dynamically_tightened_by_q3: quadCoupling.qif_dynamically_tightened_by_q3,
          blockers: quadCoupling.blockers,
        }))}</pre>
        ${tc.flightInteropReport ? `<pre id="tp-arch01-interop-out" class="tp-output" style="margin-top:8px;">${esc(fmtJson(tc.flightInteropReport))}</pre>` : '<pre id="tp-arch01-interop-out" class="tp-output" style="margin-top:8px;">Click Run Live 1B Flight NEMESIS × AEGIS × JANUS Interop Assay above to cross-audit active 1B flight telemetry.</pre>'}
      </section>

      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Editable Standalone Local-API Probes (RP-TP-04 Fixed code_hex · Non-Overwriting Panels)</h3>
          <span class="tp-pill">standalone-engine.js</span>
        </div>
        <div class="tp-two-pane">
          <div>
            <label class="tp-label" for="tp-l01-target-eoa">Target EOA Address</label>
            <input id="tp-l01-target-eoa" class="tp-input" value="${esc(tc.targetEoa)}">
          </div>
          <div>
            <label class="tp-label" for="tp-l01-code-hex">Observed Bytecode (code_hex · EIP-7702 0xef0100...)</label>
            <input id="tp-l01-code-hex" class="tp-input" value="${esc(tc.delegateCodeHex)}">
          </div>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-btn-airgap-check" class="tp-btn tp-btn-primary tp-btn-sm">Run /local-api/airgap/self-check</button>
          <button type="button" id="tp-btn-eip7702-packet" class="tp-btn tp-btn-sm">Compile EIP-7702 Atomic Packet</button>
          <button type="button" id="tp-btn-first-alert" class="tp-btn tp-btn-sm">Run Bot First-Alert Detector (code_hex)</button>
        </div>

        <div class="tp-instrument-grid">
          <div>
            <span class="tp-label">1. Airgap UR 2.0 + BIP-340 Output</span>
            <pre id="tp-arch01-airgap-out" class="tp-output">${tc.airgapSelfCheck ? esc(fmtJson(tc.airgapSelfCheck)) : 'Click Run /local-api/airgap/self-check above.'}</pre>
          </div>
          <div>
            <span class="tp-label">2. EIP-7702 Atomic Packet Output</span>
            <pre id="tp-arch01-eip7702-out" class="tp-output">${tc.atomicPacket ? esc(fmtJson(tc.atomicPacket)) : 'Click Compile EIP-7702 Atomic Packet above.'}</pre>
          </div>
          <div>
            <span class="tp-label">3. Bot-Monitoring First-Alert Output</span>
            <pre id="tp-arch01-firstalert-out" class="tp-output">${tc.firstAlert ? esc(fmtJson({
              alert_triggered: tc.firstAlert.alert_triggered,
              highest_severity: tc.firstAlert.highest_severity,
              signal_count: tc.firstAlert.signal_count,
              observed_eip7702_delegates: tc.firstAlert.pre_signal_study_dossier?.observed_eip7702_delegates,
              signals: tc.firstAlert.signals,
            })) : 'Click Run Bot First-Alert Detector above.'}</pre>
          </div>
        </div>
      </section>
    </div>
  `;

  body.querySelectorAll('.tp-thoma-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.key;
      tc[k] = !tc[k];
      renderLocus01(plate, ctx);
    });
  });

  document.getElementById('tp-l01-flight-source-btn').addEventListener('click', () => {
    ctx.setUseLiveFlightTelemetry(!state.useLiveFlightTelemetry);
  });

  document.getElementById('tp-l01-run-flight-interop-btn').addEventListener('click', async (ev) => {
    const gen = ctx.getSessionGeneration?.();
    const btn = ev.currentTarget;
    if (btn) btn.disabled = true;
    try {
      const [nemesisReport, aegisReport, janusReport] = await Promise.all([
        ctx.runLiveFlightNemesisRedTeam(state.liveOp),
        ctx.runLiveFlightAegisShield(state.liveOp, { mode: 'all' }),
        ctx.runLiveFlightJanusCoevolution(state.liveOp),
      ]);
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      tc.flightInteropReport = {
        schema: 'td613.locus01.1e.live-flight-unified-interop/v1',
        signing_authority: false,
        nemesis_redteam: nemesisReport,
        aegis_shield: aegisReport,
        janus_coevolution: janusReport,
      };
      const outEl = document.getElementById('tp-arch01-interop-out');
      if (outEl) outEl.textContent = fmtJson(tc.flightInteropReport);
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const outEl = document.getElementById('tp-arch01-interop-out');
      if (outEl) outEl.textContent = fmtJson({ error: String(err?.message || err) });
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  document.getElementById('tp-l01-sybil-sync-btn').addEventListener('click', () => {
    setFault('sybilCover', !faultState.sybilCover);
  });

  const syncApiInputs = () => {
    tc.targetEoa = document.getElementById('tp-l01-target-eoa')?.value?.trim() || tc.targetEoa;
    tc.delegateCodeHex = document.getElementById('tp-l01-code-hex')?.value?.trim() || tc.delegateCodeHex;
  };

  document.getElementById('tp-btn-airgap-check').addEventListener('click', async (ev) => {
    const gen = ctx.getSessionGeneration?.();
    const btn = ev.currentTarget;
    if (btn) btn.disabled = true;
    try {
      const res = await standaloneEngine.handle('POST', '/local-api/airgap/self-check', {});
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      tc.airgapSelfCheck = res.json.data;
      const outEl = document.getElementById('tp-arch01-airgap-out');
      if (outEl) outEl.textContent = fmtJson(tc.airgapSelfCheck);
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const outEl = document.getElementById('tp-arch01-airgap-out');
      if (outEl) outEl.textContent = fmtJson({ error: String(err?.message || err) });
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  document.getElementById('tp-btn-eip7702-packet').addEventListener('click', async (ev) => {
    const gen = ctx.getSessionGeneration?.();
    const btn = ev.currentTarget;
    if (btn) btn.disabled = true;
    try {
      syncApiInputs();
      const res = await standaloneEngine.handle('POST', '/local-api/evm/compile-td613-atomic-packet', {
        chain_id: tc.chainId,
        target_eoa: tc.targetEoa,
        sponsor_address: tc.sponsorAddress,
        safe_sink_address: tc.safeSinkAddress,
        target_code_hex: tc.delegateCodeHex,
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
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      tc.atomicPacket = res.json.data;
      const outEl = document.getElementById('tp-arch01-eip7702-out');
      if (outEl) outEl.textContent = fmtJson(tc.atomicPacket);
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const outEl = document.getElementById('tp-arch01-eip7702-out');
      if (outEl) outEl.textContent = fmtJson({ error: String(err?.message || err) });
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  document.getElementById('tp-btn-first-alert').addEventListener('click', async (ev) => {
    const gen = ctx.getSessionGeneration?.();
    const btn = ev.currentTarget;
    if (btn) btn.disabled = true;
    try {
      syncApiInputs();
      const res = await standaloneEngine.handle('POST', '/local-api/security/bot-monitoring-first-alert', {
        evm_rows: [
          {
            address: tc.targetEoa,
            chain_id: tc.chainId,
            tx_count: tc.txCount,
            balance_wei: '0',
            code_hex: tc.delegateCodeHex,
          },
        ],
      });
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      tc.firstAlert = res.json.data;
      const outEl = document.getElementById('tp-arch01-firstalert-out');
      if (outEl) {
        outEl.textContent = fmtJson({
          alert_triggered: tc.firstAlert.alert_triggered,
          highest_severity: tc.firstAlert.highest_severity,
          signal_count: tc.firstAlert.signal_count,
          observed_eip7702_delegates: tc.firstAlert.pre_signal_study_dossier?.observed_eip7702_delegates,
          signals: tc.firstAlert.signals,
        });
      }
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const outEl = document.getElementById('tp-arch01-firstalert-out');
      if (outEl) outEl.textContent = fmtJson({ error: String(err?.message || err) });
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}
