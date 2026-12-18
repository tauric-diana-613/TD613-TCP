/**
 * Recon Salon — Operahouse Front Stage (`Play Salon`)
 *
 * Interactive blind challenge arena built directly atop the cryptographic
 * round engine (`../../engine/recon-salon-v3/salon-round-engine.js`).
 * Phone-first workflow: Share/Paste helpers, compact token disclosures,
 * scoreboard-first Reveal view, playable fictional practice, and non-ranking
 * lexical comparisons with session-local human review.
 */

import {
  PLATFORM_OPTIONS,
  SALON_GAME_MODES,
  PRACTICE_FIXTURES,
  buildMaskingPrompt,
  buildChallengerPrompt,
  previewLocalMasking,
  measureClueLeakage,
  sealPlayableChallenge,
  inspectChallengeCode,
  lockChallengerGuess,
  revealAndScoreRound,
  decodeSalonToken,
} from '../../engine/recon-salon-v3/salon-round-engine.js';

import { createMidnightLine } from './midnight-line.js';
import { importAndVerifySalonPacketJson, sha256Hex } from '../../engine/reconstruction-lab/index.js';

// A separate, explicitly unsigned human annotation, not a change to the
// archived automatic score or a claim of independent participant identity.
export async function buildHumanReviewReceipt(round, challenger, notes) {
  const verified = round?.verification?.valid === true;
  const submission = round?.challengerBreakdowns?.find(c =>
    c.submission_digest === challenger?.submission_digest && c.collaborator_id === challenger?.collaborator_id);
  const reviewer = String(notes?.reviewer || '').trim();
  const accuracy = String(notes?.accuracy || '').trim();
  const warrant = String(notes?.warrant || '').trim();
  if (!verified || !submission?.submission_digest || !reviewer || !accuracy || !warrant) {
    throw new Error('VERIFIED_SUBMISSION_AND_COMPLETE_REVIEW_REQUIRED');
  }
  const body = {
    schema: 'td613.recon-salon.human-review/v1',
    challenge_id: round.archivedPacket.challenge_id,
    admitted_observation_digest: round.archivedPacket.commitments.admitted_observation_digest,
    submission_digest: submission.submission_digest,
    collaborator_id: submission.collaborator_id,
    reviewer_declared: reviewer, accuracy, warrant,
    recorded_at_local_clock: new Date().toISOString(),
    authority: 'UNSIGNED_SELF_DECLARED_HUMAN_ANNOTATION',
    empirical_credit: 'R0_UNEARNED',
  };
  return { ...body, review_sha256: await sha256Hex(body) };
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

function downloadTextFile(filename, content, mime = 'application/json') {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyWithFeedback(btn, text) {
  if (!text || !btn) return;
  const orig = btn.textContent;
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = 'Copied!';
    btn.classList.add('is-copied');
  } catch {
    btn.textContent = 'Tap raw code to copy';
  }
  setTimeout(() => {
    btn.textContent = orig;
    btn.classList.remove('is-copied');
  }, 1500);
}

async function shareOrCopy(btn, { title, text }) {
  if (!text || !btn) return;
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  await copyWithFeedback(btn, text);
}

async function pasteIntoField(btn, applyText) {
  if (!btn) return;
  const orig = btn.textContent;
  try {
    const txt = await navigator.clipboard.readText();
    if (txt && txt.trim()) {
      await applyText(txt);
      btn.textContent = 'Pasted!';
    } else {
      btn.textContent = 'Clipboard empty';
    }
  } catch {
    btn.textContent = 'Tap box & paste';
  }
  setTimeout(() => {
    btn.textContent = orig;
  }, 1500);
}

function resolveModelName(platform, customModel) {
  if (platform === 'Custom Model…') {
    const clean = String(customModel || '').trim();
    return clean || 'Custom AI';
  }
  return platform || 'Any AI';
}

export function createPlayArenaController({ onOpenInLedgerVerifier, onStatus, onInvestigateMidnight }) {
  const state = {
    activeTab: 'set', // 'set' | 'crack' | 'reveal'
    errorBanner: '',
    practice: null,
    busy: false,

    // Tab 1: Set a Challenge
    hostAlias: 'Host',
    hostPlatform: 'Any AI',
    hostCustomModel: '',
    modeId: 'MASKED_DISPATCH',
    practiceFixtureId: '',
    isPractice: false,
    roundTitle: '',
    secretText: '',
    keyFactsText: '',
    maskedClue: '',
    localMaskGrade: 4,
    sealedResult: null,

    // Tab 2: Crack a Challenge
    crackChallengeInput: '',
    inspectedChallenge: null,
    challengerAlias: 'Challenger 1',
    challengerPlatform: 'Any AI',
    challengerCustomModel: '',
    guessText: '',
    abstentionsText: '',
    reasoningText: '',
    lockedGuessResult: null,
    showAiPromptPreview: false,

    // Tab 3: Reveal & Scoreboard
    revealChallengeInput: '',
    revealUnlockInput: '',
    pendingGuessInput: '',
    stagedGuesses: [],
    revealResult: null,
    semanticReviews: new Map(),
    reviewDrafts: new Map(),
    externalVerifyInput: '',
    externalVerifyOutput: null,
  };

  const midnight = createMidnightLine({ onInvestigate: onInvestigateMidnight });
  let onTrain = false;
  let rootEl = null;
  let inspectionSequence = 0;

  function returnToTop() {
    if (rootEl && rootEl.scrollTop > 0) rootEl.scrollTop = 0;
    if (typeof window !== 'undefined' && window.scrollY > 0) {
      const still = rootEl?.closest('[data-rest="true"]') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' });
    }
  }

  function setTab(tabId) {
    if (state.busy || !['set', 'crack', 'reveal'].includes(tabId)) return;
    onTrain = false;
    state.practice = null;
    state.activeTab = tabId;
    state.errorBanner = '';
    render();
    rootEl?.querySelector('[aria-selected="true"][data-arena-tab]')?.focus({ preventScroll: true });
    returnToTop();
  }

  function renderLeakageMeterMarkup(meter) {
    const pctRes = Math.min(100, Math.round((meter.sourceResidueRisk || 0) * 100));
    const pctConc = Math.min(100, Math.round((meter.conceptRetention || 0) * 100));
    const riskCls = meter.literalLeakRatio > 0.72 ? 'is-cinnabar' : 'is-primary';
    return `
      <div class="arena-meter">
        <div class="arena-meter-row">
          <span class="arena-meter-label">Masking Meter · Heuristic</span>
          <span class="arena-meter-verdict ${riskCls}">${esc(meter.echoRiskLabel)}</span>
        </div>
        <div class="arena-meter-metrics">
          <span>Displacement ‖Δφ‖₂: <strong>${Number(meter.displacementL2 || 0).toFixed(3)}</strong></span>
          <span>Residue estimate: <strong>${pctRes}%</strong> (${esc(meter.sourceResidueStatus || 'PENDING')})</span>
          <span>Concept overlap estimate: <strong>${pctConc}%</strong></span>
        </div>
        <p class="arena-muted">Read the clue and public title yourself before sharing. The meter checks selected text features and can miss a giveaway.</p>
      </div>
    `;
  }

  function refreshLeakageMeterInPlace() {
    if (!rootEl) return;
    const box = rootEl.querySelector('#arena-leakage-meter');
    if (!box) return;
    const meter = measureClueLeakage(state.secretText, state.maskedClue);
    box.innerHTML = renderLeakageMeterMarkup(meter);
  }

  function runQuickPracticeRound(index = 0) {
    if (state.busy) return;
    onTrain = false;
    state.practice = { index, guess: '', result: null };
    state.errorBanner = '';
    render();
    rootEl?.querySelector('#arena-practice-guess')?.focus({ preventScroll: true });
    returnToTop();
  }

  async function revealPractice() {
    const practice = state.practice;
    if (!practice?.guess.trim() || state.busy) return;
    const fx = PRACTICE_FIXTURES[practice.index];
    state.busy = true;
    state.errorBanner = '';
    render();
    try {
      const sealed = await sealPlayableChallenge({
        hostAlias: 'Practice Host',
        modeId: fx.modeId,
        roundTitle: fx.roundTitle,
        secretText: fx.secretText,
        keyFacts: fx.keyFacts,
        maskedClue: fx.maskedClue,
        isPractice: true,
      });
      const sampleGuesses = fx.sampleGuesses.map((sample, index) => ({
        ...sample,
        alias: index === 0 ? 'Sample deduction' : 'Sample echo and guess',
        platform: 'Fictional example',
      }));
      const guesses = [
        { alias: 'Your practice guess', platform: 'Practice player', guessText: practice.guess },
        ...sampleGuesses,
      ];
      const locked = await Promise.all(guesses.map((guess) => lockChallengerGuess({
        challengeInput: sealed.challengeCode,
        challengerAlias: guess.alias,
        challengerPlatform: guess.platform,
        guessText: guess.guessText,
        abstentionsText: guess.abstentionsText,
        reasoningText: guess.reasoningText,
      })));
      practice.result = await revealAndScoreRound({
        challengeInput: sealed.challengeCode,
        hostUnlockInput: sealed.hostUnlockCode,
        guessInputs: locked.map(({ guessCode }) => guessCode),
      });
    } catch (err) {
      state.errorBanner = err.message || String(err);
    } finally {
      state.busy = false;
      render();
      rootEl?.querySelector(practice.result ? '#arena-practice-result' : '#arena-practice-guess')?.focus({ preventScroll: true });
      returnToTop();
    }
  }

  function renderPractice() {
    const { result, guess, index } = state.practice;
    const fx = PRACTICE_FIXTURES[index];
    const next = (index + 1) % PRACTICE_FIXTURES.length;
    return `
      <section class="arena-stage-card" aria-label="Fictional practice round">
        <div class="arena-panel">
          <div class="arena-action-bar">
            <button type="button" id="btn-exit-practice" class="arena-btn" ${state.busy ? 'disabled' : ''}>Back to Play Salon</button>
            ${result ? `<button type="button" id="btn-next-practice" class="arena-btn arena-btn-primary">Next · ${esc(PRACTICE_FIXTURES[next].roundTitle)} →</button>` : ''}
          </div>
          <h3 id="arena-practice-result" tabindex="-1">${result ? 'Practice Reveal' : 'Practice'} · ${esc(fx.roundTitle)}</h3>
          <p class="arena-muted">Fictional round ${index + 1} of ${PRACTICE_FIXTURES.length} · no blind qualification credit.</p>
          ${result ? '' : `
            <blockquote class="arena-clue-quote">${esc(fx.maskedClue)}</blockquote>
            <form id="arena-practice-form">
              <label class="arena-field">
                <span>What might the clue be hiding? Try one deduction.</span>
                <textarea required id="arena-practice-guess" rows="3" ${state.busy ? 'disabled' : ''}>${esc(guess)}</textarea>
              </label>
              <div class="arena-cta-row">
                <button type="submit" class="arena-btn arena-btn-primary" ${state.busy ? 'disabled' : ''}>Lock Practice Guess &amp; Reveal</button>
              </div>
            </form>
          `}
        </div>
        ${result ? renderScoreboardMarkup(result, { practice: true }) : ''}
      </section>
    `;
  }

  function renderSetTab() {
    const meter = measureClueLeakage(state.secretText, state.maskedClue);
    const sealed = state.sealedResult;
    const hostModel = resolveModelName(state.hostPlatform, state.hostCustomModel);
    const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
    return `
      <div class="arena-grid">
        <div class="arena-panel">
          <div class="arena-step-head">
            <span class="arena-step-num">STEP 1</span>
            <h3>Who &amp; Game Mode</h3>
          </div>

          <div class="arena-row-2">
            <label class="arena-field">
              <span>Your Player Handle</span>
              <input id="arena-host-alias" type="text" value="${esc(state.hostAlias)}" placeholder="e.g. Player A">
            </label>
            <label class="arena-field">
              <span>Model / Solver Used to Mask</span>
              <select id="arena-host-platform">
                ${PLATFORM_OPTIONS.map((p) => `<option value="${esc(p)}" ${state.hostPlatform === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
              </select>
            </label>
          </div>
          ${state.hostPlatform === 'Custom Model…' ? `
            <label class="arena-field">
              <span>Custom Model Name</span>
              <input id="arena-host-custom-model" type="text" value="${esc(state.hostCustomModel)}" placeholder="e.g. Claude Opus 4, GPT-5, DeepSeek-R1, Qwen3">
            </label>
          ` : ''}

          <div class="arena-field">
            <span>Choose Challenge Mode</span>
            <div class="arena-mode-cards">
              ${SALON_GAME_MODES.map((m) => `
                <button type="button" class="arena-mode-card ${state.modeId === m.id ? 'is-active' : ''}" data-mode-id="${esc(m.id)}">
                  <strong>${esc(m.title)}</strong>
                  <span>${esc(m.tagline)}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="arena-row-2">
            <label class="arena-field">
              <span>Round Title</span>
              <input id="arena-round-title" type="text" value="${esc(state.roundTitle)}" placeholder="e.g. Midnight Harbor Switch">
            </label>
            <label class="arena-field">
              <span>Optional Practice Starter (Fictional)</span>
              <select id="arena-practice-select">
                <option value="">Write your own original challenge</option>
                ${PRACTICE_FIXTURES.map((fx) => `<option value="${esc(fx.id)}" ${state.practiceFixtureId === fx.id ? 'selected' : ''}>${esc(fx.label)}</option>`).join('')}
              </select>
            </label>
          </div>

          ${state.isPractice ? '<div class="arena-pill-banner is-warn">PRACTICE FIXTURE · MANIFESTLY FICTIONAL · ZERO EXTERNAL BLIND CREDIT</div>' : ''}

          <label class="arena-field">
            <span>Secret Original (host only)</span>
            <textarea id="arena-secret-text" rows="4" placeholder="Write or paste a passage with hidden facts, rules, or relationships that your challengers must reconstruct...">${esc(state.secretText)}</textarea>
          </label>

          <label class="arena-field">
            <span>Key Hidden Facts to Highlight on Reveal (Optional, comma-separated)</span>
            <input id="arena-key-facts" type="text" value="${esc(state.keyFactsText)}" placeholder="e.g. October 14, kerosene lamp, shutter, mirror">
          </label>
        </div>

        <div class="arena-panel">
          <div class="arena-step-head">
            <span class="arena-step-num">STEP 2</span>
            <h3 id="arena-mask-heading">Mask It (${esc(hostModel)} or Local)</h3>
          </div>

          <p id="arena-mask-disclosure" class="arena-muted">The masking prompt copies your full original and title. If you paste it into an outside AI, that service receives both. Use Auto-Mask Locally or write the clue yourself to keep the original here.</p>

          <div class="arena-action-bar">
            <button type="button" id="btn-copy-mask-prompt" aria-describedby="arena-mask-disclosure" class="arena-btn arena-btn-secondary">Copy Masking Prompt for ${esc(hostModel)}</button>
            <div class="arena-inline-group">
              <select id="arena-local-grade" aria-label="Local masking strength">
                <option value="1" ${state.localMaskGrade === 1 ? 'selected' : ''}>G1 · Light Cadence</option>
                <option value="3" ${state.localMaskGrade === 3 ? 'selected' : ''}>G3 · Anchor Coarsen</option>
                <option value="4" ${state.localMaskGrade === 4 ? 'selected' : ''}>G4 · Semantic Scrub</option>
                <option value="5" ${state.localMaskGrade === 5 ? 'selected' : ''}>G5 · Full Detached</option>
              </select>
              <button type="button" id="btn-auto-mask" class="arena-btn arena-btn-accent">Auto-Mask Locally</button>
            </div>
          </div>

          <div class="arena-field">
            <div class="arena-field-head">
              <label for="arena-masked-clue">Masked Clue (What Challengers Actually See)</label>
              <button type="button" id="btn-paste-clue" class="arena-mini-btn">Paste Clue</button>
            </div>
            <textarea id="arena-masked-clue" rows="5" placeholder="Paste your ${esc(hostModel)}-masked rewrite here, or tap Auto-Mask Locally above...">${esc(state.maskedClue)}</textarea>
          </div>

          <div id="arena-leakage-meter">${renderLeakageMeterMarkup(meter)}</div>

          <div class="arena-cta-row">
            <button type="button" id="btn-seal-challenge" class="arena-btn arena-btn-primary" ${state.busy ? 'disabled' : ''}>
              Seal Challenge &amp; Generate Shareable Code
            </button>
          </div>
        </div>
      </div>

      ${sealed ? `
        <div class="arena-outputs-grid" id="arena-outputs-grid">
          <div class="arena-code-box is-safe">
            <div class="arena-code-head">
              <div>
                <span class="pill pill-pass">SEND TO CHALLENGERS</span>
                <h4>Shareable Challenge Code (${esc(sealed.challengeBundle.challenge_id)})</h4>
              </div>
              <div class="arena-btn-strip">
                <button type="button" id="btn-copy-challenge-code" class="arena-btn arena-btn-primary">Copy Challenge Code</button>
                ${canShare ? '<button type="button" id="btn-share-challenge-code" class="arena-btn arena-btn-secondary">Share…</button>' : ''}
                <button type="button" id="btn-send-to-crack" class="arena-btn arena-btn-accent">Test in Crack Tab →</button>
                <button type="button" id="btn-dl-challenge-json" class="arena-btn">Save .json</button>
              </div>
            </div>
            <p class="arena-muted">Share this code with challengers. They can read the title, handle, model label and clue. Check those fields for spoilers. Seal again to include any later edits.</p>
            <details class="arena-raw-token">
              <summary>View raw Challenge Code (RECON-CHALLENGE-v1)</summary>
              <textarea class="arena-token-box" readonly rows="3">${esc(sealed.challengeCode)}</textarea>
            </details>
          </div>

          <div class="arena-code-box is-secret">
            <div class="arena-code-head">
              <div>
                <span class="pill pill-warn">KEEP PRIVATE UNTIL REVEAL</span>
                <h4>Host Unlock Key</h4>
              </div>
              <div class="arena-btn-strip">
                <button type="button" id="btn-copy-unlock-key" class="arena-btn arena-btn-accent">Copy Unlock Key</button>
                <button type="button" id="btn-dl-unlock-json" class="arena-btn">Save Key (.json)</button>
              </div>
            </div>
            <p class="arena-muted">This key contains the readable original and opening salts. It is staged for this session. Save it privately before reloading, closing, or switching devices.</p>
            <details class="arena-raw-token">
              <summary>View raw Host Unlock Key (RECON-KEY-v1 · ${sealed.hostUnlockCode.length} chars)</summary>
              <textarea class="arena-token-box" readonly rows="3">${esc(sealed.hostUnlockCode)}</textarea>
            </details>
          </div>
        </div>
      ` : ''}
    `;
  }

  async function inspectCrackInput(input, { enterCrackTab = false } = {}) {
    const sequence = ++inspectionSequence;
    state.crackChallengeInput = input;
    state.inspectedChallenge = null;
    state.lockedGuessResult = null;
    state.errorBanner = '';
    if (state.activeTab === 'crack') render();
    const inspection = await inspectChallengeCode(input);
    if (sequence !== inspectionSequence) return;
    state.inspectedChallenge = inspection;
    if (enterCrackTab) setTab('crack');
    else {
      render();
      rootEl.querySelector('#btn-inspect-challenge')?.focus({ preventScroll: true });
    }
  }

  function renderCrackTab() {
    const insp = state.inspectedChallenge;
    const validCard = insp?.valid ? insp.challengeBundle : null;
    const challengerModel = resolveModelName(state.challengerPlatform, state.challengerCustomModel);
    const promptText = validCard
      ? buildChallengerPrompt({ challengeCard: validCard, challengerPlatform: challengerModel })
      : '';
    const locked = state.lockedGuessResult;
    const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

    return `
      <div class="arena-grid">
        <div class="arena-panel">
          <div class="arena-step-head">
            <span class="arena-step-num">STEP 1</span>
            <h3>Load &amp; Verify Challenge</h3>
          </div>

          <div class="arena-field">
            <div class="arena-field-head">
              <label for="arena-crack-input">Challenge Code (<code>RECON-CHALLENGE-v1:...</code>) or JSON</label>
              <button type="button" id="btn-paste-challenge" class="arena-mini-btn">Paste Code</button>
            </div>
            <textarea id="arena-crack-input" rows="3" placeholder="Paste the Challenge Code sent by the Host...">${esc(state.crackChallengeInput)}</textarea>
          </div>

          <div class="arena-action-bar">
            <button type="button" id="btn-inspect-challenge" class="arena-btn arena-btn-primary">Verify Seal &amp; Open Clue</button>
            <label class="arena-upload-btn">
              Upload .json
              <input id="arena-crack-file" type="file" accept=".json,application/json" hidden>
            </label>
          </div>

          ${insp && !insp.valid ? `
            <div id="arena-seal-error" class="arena-alert is-danger" role="alert">
              <strong>Seal Verification Failed:</strong> ${esc((insp.errors || []).join('; '))}
            </div>
          ` : ''}

          ${validCard ? `
            <div class="arena-clue-card">
              <div class="arena-clue-meta">
                <span class="pill pill-pass">ECDSA P-256 SIGNATURES VERIFIED</span>
                <span class="pill pill-neutral">${esc(insp.mode?.title)}</span>
                <span class="pill ${validCard.metadata.is_practice ? 'pill-warn' : 'pill-neutral'}">${validCard.metadata.is_practice ? 'PRACTICE FIXTURE' : 'FRESH ROUND'}</span>
              </div>
              <h4>${esc(validCard.metadata.round_title)}</h4>
              <p class="arena-muted">Host: <strong>${esc(validCard.metadata.host_alias)}</strong> (${esc(validCard.metadata.host_platform)}) · ID: <code>${esc(validCard.challenge_id)}</code></p>
              <blockquote class="arena-clue-quote">${esc(insp.maskedClue)}</blockquote>
              <p class="arena-muted">Verified against the key supplied in the Challenge Code. Confirm who sent the code through your conversation with the host.</p>

              <div class="arena-action-bar">
                <button type="button" id="btn-copy-ai-prompt" class="arena-btn arena-btn-accent">Copy Prompt for ${esc(challengerModel)}</button>
                <button type="button" id="btn-toggle-prompt-preview" class="arena-btn">${state.showAiPromptPreview ? 'Hide Prompt' : 'Preview Prompt'}</button>
              </div>
              ${state.showAiPromptPreview ? `<pre class="arena-prompt-pre" id="arena-prompt-pre">${esc(promptText)}</pre>` : ''}
            </div>
          ` : ''}
        </div>

        <div class="arena-panel">
          <div class="arena-step-head">
            <span class="arena-step-num">STEP 2</span>
            <h3>Submit Blind Reconstruction</h3>
          </div>

          <div class="arena-row-2">
            <label class="arena-field">
              <span>Your Player Handle</span>
              <input id="arena-challenger-alias" type="text" value="${esc(state.challengerAlias)}" placeholder="e.g. Challenger 1">
            </label>
            <label class="arena-field">
              <span>AI / Solver Used</span>
              <select id="arena-challenger-platform">
                ${PLATFORM_OPTIONS.map((p) => `<option value="${esc(p)}" ${state.challengerPlatform === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
              </select>
            </label>
          </div>
          ${state.challengerPlatform === 'Custom Model…' ? `
            <label class="arena-field">
              <span>Custom Model Name</span>
              <input id="arena-challenger-custom-model" type="text" value="${esc(state.challengerCustomModel)}" placeholder="e.g. Claude Sonnet 4, Gemini 2.5, Llama 4, Qwen3">
            </label>
          ` : ''}

          <div class="arena-field">
            <div class="arena-field-head">
              <label for="arena-guess-text">Blind Guess / What Your AI Deduced (Echoes Score 0)</label>
              <button type="button" id="btn-paste-guess" class="arena-mini-btn">Paste Reply</button>
            </div>
            <textarea id="arena-guess-text" rows="5" placeholder="Paste your ${esc(challengerModel)} reconstruction here (or write your own deduction)...">${esc(state.guessText)}</textarea>
          </div>

          <label class="arena-field">
            <span>Declared Abstentions (Optional)</span>
            <textarea id="arena-abstentions-text" rows="2" placeholder="e.g. exact calendar date, operator badge ID, exact temperature">${esc(state.abstentionsText)}</textarea>
          </label>

          <label class="arena-field">
            <span>Short Reasoning Note (Optional)</span>
            <input id="arena-reasoning-text" type="text" value="${esc(state.reasoningText)}" placeholder="Which part of the clue supports your guess?">
          </label>

          <div class="arena-cta-row">
            <button type="button" id="btn-lock-guess" class="arena-btn arena-btn-primary" ${!validCard || state.busy ? 'disabled' : ''}>
              Sign &amp; Lock Blind Guess
            </button>
          </div>

          ${locked ? `
            <div class="arena-code-box is-secret" id="arena-guess-receipt-box" style="margin-top:12px;">
              <div class="arena-code-head">
                <div>
                  <span class="pill pill-pass">ECDSA SIGNED GUESS RECEIPT</span>
                  <h4>Send Privately to Host (${esc(locked.guessBundle.collaborator_id)})</h4>
                </div>
                <div class="arena-btn-strip">
                  <button type="button" id="btn-copy-guess-code" class="arena-btn arena-btn-primary">Copy Guess Receipt</button>
                  ${canShare ? '<button type="button" id="btn-share-guess-code" class="arena-btn arena-btn-secondary">Share…</button>' : ''}
                  <button type="button" id="btn-add-guess-to-reveal" class="arena-btn arena-btn-accent">Add to Reveal Tab →</button>
                </div>
              </div>
              <p class="arena-muted">Anyone with this receipt can read your guess, abstentions, and reasoning. Send it privately to the host after locking.</p>
              <details class="arena-raw-token">
                <summary>View raw Guess Receipt (RECON-GUESS-v1 · ${locked.guessCode.length} chars)</summary>
                <textarea class="arena-token-box" readonly rows="3">${esc(locked.guessCode)}</textarea>
              </details>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderSemanticReview(round, challenger) {
    const reviewKey = JSON.stringify([
      round.archivedPacket.challenge_id,
      round.archivedPacket.commitments.admitted_observation_digest,
      challenger.submission_digest,
    ]);
    const reviews = state.semanticReviews.get(reviewKey) || [];
    const review = reviews.at(-1);
    const draft = state.reviewDrafts.get(reviewKey);
    const label = draft ? 'Unsaved notes' : review ? 'Notes saved for this session' : 'Pending';
    return `
      <details class="arena-setup-fold" ${review || draft ? 'open' : ''}>
        <summary>Human review · ${label}</summary>
        <form class="arena-fold-body" data-review-key="${esc(reviewKey)}">
          <p class="arena-muted">Compare each claim with the original. Note accurate paraphrases, contradictions and unresolved claims. Separately, cite what the clue supports and mark correct guesses that could have been lucky.</p>
          <label class="arena-field">
            <span>Reviewer handle (self-declared)</span>
            <input name="reviewer" required value="${esc((draft ?? review)?.reviewer ?? review?.reviewer_declared)}">
          </label>
          <label class="arena-field">
            <span>Accuracy and contradictions</span>
            <textarea name="accuracy" rows="3" required>${esc((draft ?? review)?.accuracy)}</textarea>
          </label>
          <label class="arena-field">
            <span>What the clue warrants</span>
            <textarea name="warrant" rows="3" required>${esc((draft ?? review)?.warrant)}</textarea>
          </label>
          <button type="submit" class="arena-btn arena-btn-secondary">Save Review for This Session</button>
          <button type="button" class="arena-btn" data-export-review ${reviews.length ? '' : 'disabled'}>Export Saved Review Receipts (${reviews.length})</button>
          <p class="arena-muted">Reviews append separately, even when reviewers disagree. Export notes explicitly before closing the tab. The archive carries the automatic comparison only; reviews are unsigned annotations bound to the verified submission, not independent blind credit.</p>
          <p role="status" class="arena-muted">${review && !draft ? 'Review notes saved for this session.' : ''}</p>
        </form>
      </details>
    `;
  }

  function renderScoreboardMarkup(rev, { practice = false } = {}) {
    return `
      <div class="arena-scoreboard" id="arena-scoreboard">
        <div class="arena-seal-banner">
          <div>
            <span class="pill pill-pass">COMMITMENTS OPENED · ${rev.verification.cryptographic_checks_passed} CHECKS</span>
            <span class="pill pill-neutral">${rev.verification.verified_signers.length} ECDSA P-256 SIGNATURES</span>
            <span class="pill pill-warn">RECREATIONAL ROUND</span>
          </div>
          ${practice ? '' : `<div class="arena-btn-strip">
            <button type="button" id="btn-dl-archived" class="arena-btn arena-btn-primary">Download .json</button>
            <button type="button" id="btn-copy-trusted-keys" class="arena-btn">Copy Public Keys</button>
            <button type="button" id="btn-open-in-ledger" class="arena-btn arena-btn-accent">Open in Verifier</button>
          </div>`}
        </div>
        ${practice ? '' : `<p class="arena-muted">Last verified comparison · <code>${esc(rev.archivedPacket.challenge_id)}</code></p>`}
        <p class="arena-muted">Signatures and openings check the packet against the supplied keys and commitments. Identity, submission timing and independent blind qualification require outside evidence. ${practice ? '' : 'The round export contains the opened original and guesses.'}</p>

        <div class="arena-truth-compare">
          <div class="arena-truth-box">
            <span class="arena-kicker">MASKED CLUE SHOWN TO CHALLENGERS (WORDS HERE SCORE 0 CREDIT)</span>
            <p>${esc(rev.maskedClue)}</p>
          </div>
          <div class="arena-truth-box is-secret-truth">
            <span class="arena-kicker">HOST’S OPENED ORIGINAL</span>
            <p>${esc(rev.groundTruth.secret_text)}</p>
          </div>
        </div>

        <div class="arena-breakdown-head">
          <h4>Provisional Word Check</h4>
          <p class="arena-muted">This comparison uses words and phrases. A match can appear in a contradiction, and an accurate paraphrase can be missed. Judge accuracy against the original and warrant against the clue.</p>
        </div>

        <div class="arena-breakdown-grid">
          ${rev.challengerBreakdowns.map((c) => {
            const ev = c.evaluation;
            return `
              <div class="arena-challenger-card">
                <div class="arena-challenger-top">
                  <div>
                    <strong>${esc(c.collaborator_id)}</strong>
                    <span class="pill pill-neutral">${esc(c.challenger_platform)}</span>
                  </div>
                </div>

                <p class="arena-guess-preview">“${esc(c.reconstructed_text)}”</p>
                ${c.reasoning_notes ? `<p class="arena-muted"><strong>Reasoning submitted:</strong> ${esc(c.reasoning_notes)}</p>` : ''}

                <div class="arena-forensic-cols">
                  <div>
                    <span class="arena-col-title is-ok">Hidden Wording Matches (${ev.concealed_recoveries.length}/${ev.concealed_target_count} ${ev.target_basis === 'HOST_KEY_FACTS' ? 'host targets' : 'source terms'})</span>
                    <div class="arena-tag-list">
                      ${ev.concealed_recoveries.length
                        ? ev.concealed_recoveries.map((t) => `<span class="ftag is-ok">${esc(t)}</span>`).join('')
                        : '<span class="ftag is-mute">No matches</span>'}
                    </div>
                  </div>
                  <div>
                    <span class="arena-col-title is-echo">Clue Echoes (0 Credit · ${ev.verbatim_clue_echoes.length})</span>
                    <div class="arena-tag-list">
                      ${ev.verbatim_clue_echoes.length
                        ? ev.verbatim_clue_echoes.slice(0, 10).map((t) => `<span class="ftag is-echo">${esc(t)}</span>`).join('')
                        : '<span class="ftag is-mute">No echoes</span>'}
                    </div>
                  </div>
                  <div>
                    <span class="arena-col-title is-bad">Unmatched Names or Numbers (${ev.overclaim_flags.length})</span>
                    <div class="arena-tag-list">
                      ${ev.overclaim_flags.length
                        ? ev.overclaim_flags.map((t) => `<span class="ftag is-bad">${esc(t)}</span>`).join('')
                        : '<span class="ftag is-ok">None flagged by the word check</span>'}
                    </div>
                  </div>
                  <div>
                    <span class="arena-col-title is-iris">Declared Abstentions (${ev.honest_abstentions.length})</span>
                    <div class="arena-tag-list">
                      ${ev.honest_abstentions.length
                        ? ev.honest_abstentions.map((t) => `<span class="ftag is-iris">${esc(t)}</span>`).join('')
                        : '<span class="ftag is-mute">None declared</span>'}
                    </div>
                  </div>
                </div>
                ${practice ? '' : renderSemanticReview(rev, c)}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderRevealSetupMarkup() {
    return `
      <div class="arena-reveal-setup">
        <div class="arena-row-2">
          <div class="arena-field">
            <div class="arena-field-head">
              <label for="arena-rev-challenge">Challenge Code (<code>RECON-CHALLENGE-v1:...</code>)</label>
              <button type="button" id="btn-paste-rev-challenge" ${state.busy ? 'disabled' : ''} class="arena-mini-btn">Paste</button>
            </div>
            <textarea id="arena-rev-challenge" ${state.busy ? 'disabled' : ''} rows="2" placeholder="Paste Challenge Code...">${esc(state.revealChallengeInput)}</textarea>
          </div>
          <div class="arena-field">
            <div class="arena-field-head">
              <label for="arena-rev-unlock">Host Unlock Key (<code>RECON-KEY-v1:...</code>)</label>
              <button type="button" id="btn-paste-rev-unlock" ${state.busy ? 'disabled' : ''} class="arena-mini-btn">Paste</button>
            </div>
            <textarea id="arena-rev-unlock" ${state.busy ? 'disabled' : ''} rows="2" placeholder="Paste Host Unlock Key...">${esc(state.revealUnlockInput)}</textarea>
          </div>
        </div>

        <div class="arena-field">
          <div class="arena-field-head">
            <label for="arena-pending-guess">Challenger Guess Receipts (${state.stagedGuesses.length} staged)</label>
            <button type="button" id="btn-paste-rev-guess" ${state.busy ? 'disabled' : ''} class="arena-mini-btn">Paste Receipt</button>
          </div>
          <div class="arena-inline-add">
            <textarea id="arena-pending-guess" ${state.busy ? 'disabled' : ''} rows="2" placeholder="Paste a Challenger's RECON-GUESS-v1:... receipt and tap + Add Challenger Guess">${esc(state.pendingGuessInput)}</textarea>
            <button type="button" id="btn-stage-guess" ${state.busy ? 'disabled' : ''} class="arena-btn arena-btn-secondary">+ Add Challenger Guess</button>
          </div>
          ${state.stagedGuesses.length > 0 ? `
            <div class="arena-staged-chips">
              ${state.stagedGuesses.map((g, idx) => `
                <span class="arena-chip">
                  <strong>${esc(g.collaboratorId)}</strong> · ${esc(g.platform)}
                  <button type="button" class="arena-chip-rm" data-remove-guess="${idx}" aria-label="Remove receipt for ${esc(g.collaboratorId)}" ${state.busy ? 'disabled' : ''}>✕</button>
                </span>
              `).join('')}
            </div>
          ` : '<p class="arena-muted">No challenger receipts staged yet.</p>'}
        </div>

        <div class="arena-cta-row">
          <button type="button" id="btn-open-reveal" class="arena-btn arena-btn-primary" ${state.busy ? 'disabled' : ''}>
            Open Seal &amp; Compare Guesses
          </button>
          ${state.stagedGuesses.length > 0 ? `<button type="button" id="btn-clear-staged" class="arena-btn" ${state.busy ? 'disabled' : ''}>Clear Guesses</button>` : ''}
        </div>
      </div>
    `;
  }

  function renderRevealTab() {
    const rev = state.revealResult;
    const ext = state.externalVerifyOutput;

    return `
      ${rev ? renderScoreboardMarkup(rev) : ''}

      ${rev ? `
        <details class="arena-setup-fold" id="arena-reveal-inputs">
          <summary>Edit Round Inputs / Add More Challenger Receipts (${state.stagedGuesses.length} staged)</summary>
          <div class="arena-fold-body">${renderRevealSetupMarkup()}</div>
        </details>
      ` : renderRevealSetupMarkup()}

      <details class="arena-ext-verifier">
        <summary>Verify Any Exported Round (.json)</summary>
        <div class="arena-ext-body">
          <textarea id="arena-ext-json" rows="3" placeholder="Paste any exported archived salon-packet/v1 JSON to check structural integrity &amp; digests...">${esc(state.externalVerifyInput)}</textarea>
          <div class="arena-action-bar">
            <button type="button" id="btn-ext-verify" class="arena-btn arena-btn-secondary">Verify Archived JSON</button>
          </div>
          ${ext ? `
            <div class="arena-alert ${ext.valid ? 'is-ok' : 'is-danger'}">
              <strong>${ext.valid ? 'STRUCTURE AND AVAILABLE DIGESTS CHECKED' : 'REJECTED'}:</strong>
              ${ext.valid
                ? `${esc(ext.packet?.challenge_id)} · state=${esc(ext.packet?.state)} · checks=${ext.verification.cryptographic_checks_passed}`
                : esc((ext.verification?.errors || []).join('; '))}
            </div>
          ` : ''}
        </div>
      </details>
    `;
  }

  function render() {
    if (!rootEl) return;
    if (rootEl.hidden) return;

    if (onTrain) {
      midnight.render(rootEl, () => {
        setTab(state.activeTab);
        rootEl.querySelector('[data-board]')?.focus({ preventScroll: true });
      });
      return;
    }
    const isCompactHero = state.activeTab !== 'set' || Boolean(state.sealedResult) || Boolean(state.revealResult);

    rootEl.innerHTML = `
      ${state.practice ? '' : `
      ${isCompactHero ? '' : midnight.teaser(false)}
      <div class="arena-hero ${isCompactHero ? 'is-compact' : ''}">
        <div class="arena-hero-copy">
          <h2>Play with friends</h2>
          ${isCompactHero ? '' : '<p>Hide a secret in a clue. Trade codes and try to crack it together, with or without AI.</p>'}
        </div>
        <div class="arena-hero-actions">
          ${isCompactHero ? midnight.teaser(true) : ''}
          <a class="arena-btn" href="./bell-archive/index.html" target="_blank" rel="noopener">AIINT/CI Operations Lab ↗</a>
          <button type="button" id="btn-quick-practice" class="arena-btn arena-btn-accent" ${state.busy ? 'disabled' : ''}>
            <span class="tab-long">Play a Practice Round</span>
            <span class="tab-short">Practice Round</span>
          </button>
        </div>
      </div>
      `}

      ${state.errorBanner ? `<div role="alert" class="arena-alert is-danger"><strong>Check Input:</strong> ${esc(state.errorBanner)}</div>` : ''}
      ${state.practice ? renderPractice() : `

      <div class="arena-tabs" role="tablist" aria-label="Playable Challenge Steps">
        <button type="button" class="arena-tab ${state.activeTab === 'set' ? 'is-active' : ''}" role="tab" aria-selected="${state.activeTab === 'set'}" data-arena-tab="set">
          <span class="tab-long">1 · Set a Challenge</span>
          <span class="tab-short">1 · Set</span>
        </button>
        <button type="button" class="arena-tab ${state.activeTab === 'crack' ? 'is-active' : ''}" role="tab" aria-selected="${state.activeTab === 'crack'}" data-arena-tab="crack">
          <span class="tab-long">2 · Crack a Challenge</span>
          <span class="tab-short">2 · Crack</span>
        </button>
        <button type="button" class="arena-tab ${state.activeTab === 'reveal' ? 'is-active' : ''}" role="tab" aria-selected="${state.activeTab === 'reveal'}" data-arena-tab="reveal">
          <span class="tab-long">3 · Reveal &amp; Scoreboard${state.stagedGuesses.length ? ` (${state.stagedGuesses.length})` : ''}</span>
          <span class="tab-short">3 · Reveal${state.stagedGuesses.length ? ` (${state.stagedGuesses.length})` : ''}</span>
        </button>
      </div>

      <div class="arena-stage-card">
        ${state.activeTab === 'set' ? renderSetTab() : state.activeTab === 'crack' ? renderCrackTab() : renderRevealTab()}
      </div>
      `}
    `;

    wireEvents();
  }

  function candidateForStaging(raw, challengeInput) {
    const guessCode = raw.trim();
    if (!guessCode) throw new Error('Paste a challenger’s Guess Receipt first.');
    const receipt = decodeSalonToken(guessCode, 'RECON-GUESS-v1');
    if (!receipt?.challenge_id || !receipt.collaborator_id || !receipt.candidate_receipt) {
      throw new Error('The Guess Receipt is incomplete.');
    }
    const roundId = challengeInput.trim()
      ? decodeSalonToken(challengeInput, 'RECON-CHALLENGE-v1')?.challenge_id
      : state.stagedGuesses[0]?.roundId;
    if (roundId && receipt.challenge_id !== roundId) {
      throw new Error('This Guess Receipt belongs to a different round.');
    }
    if (state.stagedGuesses.some((guess) => guess.roundId !== receipt.challenge_id)) {
      throw new Error('Remove the staged receipts from the previous round before adding this one.');
    }
    if (state.stagedGuesses.some((guess) => guess.collaboratorId === receipt.collaborator_id)) {
      throw new Error(`A receipt for "${receipt.collaborator_id}" is already staged. Remove it before replacing it.`);
    }
    return {
      guessCode,
      roundId: receipt.challenge_id,
      collaboratorId: receipt.collaborator_id,
      platform: receipt.challenger_platform || 'Unknown',
    };
  }

  function wireEvents() {
    if (!rootEl) return;

    rootEl.querySelectorAll('[data-board]').forEach(btn => {
      btn.disabled = state.busy;
      btn.addEventListener('click', () => {
        if (state.busy) return;
        onTrain = true;
        midnight.start(btn.dataset.board);
        render();
        rootEl.querySelector('#ml-title')?.focus({ preventScroll: true });
        returnToTop();
      });
    });
    rootEl.querySelector('#btn-quick-practice')?.addEventListener('click', () => runQuickPracticeRound());
    if (state.practice) {
      rootEl.querySelector('#btn-next-practice')?.addEventListener('click', () => {
        runQuickPracticeRound((state.practice.index + 1) % PRACTICE_FIXTURES.length);
      });
      rootEl.querySelector('#btn-exit-practice')?.addEventListener('click', () => {
        setTab(state.activeTab);
        rootEl.querySelector('#btn-quick-practice')?.focus({ preventScroll: true });
      });
      rootEl.querySelector('#arena-practice-guess')?.addEventListener('input', (e) => { state.practice.guess = e.target.value; });
      rootEl.querySelector('#arena-practice-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        revealPractice();
      });
      return;
    }
    rootEl.querySelectorAll('[data-arena-tab]').forEach((btn) => {
      btn.addEventListener('click', () => setTab(btn.dataset.arenaTab));
    });

    if (state.activeTab === 'set') {
      rootEl.querySelector('#arena-host-alias')?.addEventListener('input', (e) => { state.hostAlias = e.target.value; });
      rootEl.querySelector('#arena-host-platform')?.addEventListener('change', (e) => {
        state.hostPlatform = e.target.value;
        render();
      });
      rootEl.querySelector('#arena-host-custom-model')?.addEventListener('input', (e) => {
        state.hostCustomModel = e.target.value;
        const m = resolveModelName(state.hostPlatform, state.hostCustomModel);
        const h3 = rootEl.querySelector('#arena-mask-heading');
        if (h3) h3.textContent = `Mask It (${m} or Local)`;
        const btn = rootEl.querySelector('#btn-copy-mask-prompt');
        if (btn) btn.textContent = `Copy Masking Prompt for ${m}`;
        const ta = rootEl.querySelector('#arena-masked-clue');
        if (ta) ta.placeholder = `Paste your ${m}-masked rewrite here, or tap Auto-Mask Locally above...`;
      });
      rootEl.querySelector('#arena-round-title')?.addEventListener('input', (e) => { state.roundTitle = e.target.value; });
      rootEl.querySelector('#arena-key-facts')?.addEventListener('input', (e) => { state.keyFactsText = e.target.value; });
      rootEl.querySelector('#arena-local-grade')?.addEventListener('change', (e) => { state.localMaskGrade = Number(e.target.value); });

      rootEl.querySelectorAll('[data-mode-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.modeId = btn.dataset.modeId;
          render();
        });
      });

      rootEl.querySelector('#arena-practice-select')?.addEventListener('change', (e) => {
        const fx = PRACTICE_FIXTURES.find((f) => f.id === e.target.value);
        state.practiceFixtureId = fx ? fx.id : '';
        if (fx) {
          state.isPractice = true;
          state.modeId = fx.modeId;
          state.roundTitle = fx.roundTitle;
          state.secretText = fx.secretText;
          state.keyFactsText = fx.keyFacts.join(', ');
          state.maskedClue = fx.maskedClue;
        } else {
          state.isPractice = false;
        }
        render();
      });

      rootEl.querySelector('#arena-secret-text')?.addEventListener('input', (e) => {
        state.secretText = e.target.value;
        if (state.practiceFixtureId) {
          const fx = PRACTICE_FIXTURES.find((f) => f.id === state.practiceFixtureId);
          if (fx && state.secretText.trim() !== fx.secretText.trim()) {
            state.practiceFixtureId = '';
            state.isPractice = false;
          }
        }
        refreshLeakageMeterInPlace();
      });

      rootEl.querySelector('#arena-masked-clue')?.addEventListener('input', (e) => {
        state.maskedClue = e.target.value;
        refreshLeakageMeterInPlace();
      });

      rootEl.querySelector('#btn-paste-clue')?.addEventListener('click', (e) => {
        pasteIntoField(e.currentTarget, (txt) => {
          state.maskedClue = txt.trim();
          const ta = rootEl.querySelector('#arena-masked-clue');
          if (ta) ta.value = state.maskedClue;
          refreshLeakageMeterInPlace();
        });
      });

      rootEl.querySelector('#btn-copy-mask-prompt')?.addEventListener('click', async (e) => {
        if (!state.secretText.trim()) {
          state.errorBanner = 'Enter your Secret Original first so the masking prompt includes it.';
          render();
          return;
        }
        const p = buildMaskingPrompt({
          modeId: state.modeId,
          secretText: state.secretText,
          roundTitle: state.roundTitle,
          hostPlatform: resolveModelName(state.hostPlatform, state.hostCustomModel),
        });
        await copyWithFeedback(e.currentTarget, p);
      });

      rootEl.querySelector('#btn-auto-mask')?.addEventListener('click', () => {
        if (!state.secretText.trim()) {
          state.errorBanner = 'Enter your Secret Original first before auto-masking.';
          render();
          return;
        }
        state.errorBanner = '';
        const res = previewLocalMasking(state.secretText, state.localMaskGrade);
        state.maskedClue = res.maskedText;
        render();
      });

      rootEl.querySelector('#btn-seal-challenge')?.addEventListener('click', async () => {
        state.busy = true;
        state.errorBanner = '';
        render();
        try {
          const sealed = await sealPlayableChallenge({
            hostAlias: state.hostAlias,
            hostPlatform: resolveModelName(state.hostPlatform, state.hostCustomModel),
            modeId: state.modeId,
            roundTitle: state.roundTitle,
            secretText: state.secretText,
            keyFacts: state.keyFactsText,
            maskedClue: state.maskedClue,
            isPractice: state.isPractice,
          });
          state.sealedResult = sealed;
          state.revealChallengeInput = sealed.challengeCode;
          state.revealUnlockInput = sealed.hostUnlockCode;
          state.pendingGuessInput = '';
          state.stagedGuesses = [];
          state.revealResult = null;
          onStatus?.(`Sealed challenge ${sealed.challengeBundle.challenge_id}.`);
        } catch (err) {
          state.errorBanner = err.message || String(err);
        } finally {
          state.busy = false;
          render();
          rootEl.querySelector('#arena-outputs-grid')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });

      rootEl.querySelector('#btn-copy-challenge-code')?.addEventListener('click', (e) => {
        copyWithFeedback(e.currentTarget, state.sealedResult?.challengeCode);
      });
      rootEl.querySelector('#btn-share-challenge-code')?.addEventListener('click', (e) => {
        shareOrCopy(e.currentTarget, {
          title: `Recon Salon Challenge (${state.sealedResult?.challengeBundle?.metadata?.round_title || 'Round'})`,
          text: state.sealedResult?.challengeCode,
        });
      });
      rootEl.querySelector('#btn-copy-unlock-key')?.addEventListener('click', (e) => {
        copyWithFeedback(e.currentTarget, state.sealedResult?.hostUnlockCode);
      });
      rootEl.querySelector('#btn-dl-challenge-json')?.addEventListener('click', () => {
        if (!state.sealedResult) return;
        downloadTextFile(
          `${state.sealedResult.challengeBundle.challenge_id}.challenge.json`,
          JSON.stringify(state.sealedResult.challengeBundle, null, 2),
        );
      });
      rootEl.querySelector('#btn-dl-unlock-json')?.addEventListener('click', () => {
        if (!state.sealedResult) return;
        downloadTextFile(
          `${state.sealedResult.challengeBundle.challenge_id}.PRIVATE-UNLOCK-KEY.json`,
          JSON.stringify(state.sealedResult.hostUnlockBundle, null, 2),
        );
      });
      rootEl.querySelector('#btn-send-to-crack')?.addEventListener('click', async () => {
        if (!state.sealedResult) return;
        await inspectCrackInput(state.sealedResult.challengeCode, { enterCrackTab: true });
      });
    }

    if (state.activeTab === 'crack') {
      rootEl.querySelector('#arena-crack-input')?.addEventListener('input', (e) => {
        inspectionSequence += 1;
        state.crackChallengeInput = e.target.value;
        state.inspectedChallenge = null;
        state.lockedGuessResult = null;
        rootEl.querySelector('#arena-seal-error')?.remove();
        rootEl.querySelector('.arena-clue-card')?.remove();
        rootEl.querySelector('#arena-guess-receipt-box')?.remove();
        rootEl.querySelector('#btn-lock-guess').disabled = true;
      });
      rootEl.querySelector('#btn-paste-challenge')?.addEventListener('click', (e) => {
        pasteIntoField(e.currentTarget, (txt) => inspectCrackInput(txt.trim()));
      });
      rootEl.querySelector('#arena-challenger-alias')?.addEventListener('input', (e) => { state.challengerAlias = e.target.value; });
      rootEl.querySelector('#arena-challenger-platform')?.addEventListener('change', (e) => {
        state.challengerPlatform = e.target.value;
        render();
      });
      rootEl.querySelector('#arena-challenger-custom-model')?.addEventListener('input', (e) => {
        state.challengerCustomModel = e.target.value;
        const m = resolveModelName(state.challengerPlatform, state.challengerCustomModel);
        const copyBtn = rootEl.querySelector('#btn-copy-ai-prompt');
        if (copyBtn) copyBtn.textContent = `Copy Prompt for ${m}`;
        const guessTa = rootEl.querySelector('#arena-guess-text');
        if (guessTa) guessTa.placeholder = `Paste your ${m} reconstruction here (or write your own deduction)...`;
        const pre = rootEl.querySelector('#arena-prompt-pre');
        if (pre && state.inspectedChallenge?.valid) {
          pre.textContent = buildChallengerPrompt({
            challengeCard: state.inspectedChallenge.challengeBundle,
            challengerPlatform: m,
          });
        }
      });
      rootEl.querySelector('#arena-guess-text')?.addEventListener('input', (e) => { state.guessText = e.target.value; });
      rootEl.querySelector('#btn-paste-guess')?.addEventListener('click', (e) => {
        pasteIntoField(e.currentTarget, (txt) => {
          state.guessText = txt.trim();
          const ta = rootEl.querySelector('#arena-guess-text');
          if (ta) ta.value = state.guessText;
        });
      });
      rootEl.querySelector('#arena-abstentions-text')?.addEventListener('input', (e) => { state.abstentionsText = e.target.value; });
      rootEl.querySelector('#arena-reasoning-text')?.addEventListener('input', (e) => { state.reasoningText = e.target.value; });

      rootEl.querySelector('#btn-inspect-challenge')?.addEventListener('click', async () => {
        await inspectCrackInput(state.crackChallengeInput);
      });

      rootEl.querySelector('#arena-crack-file')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        await inspectCrackInput(await file.text());
      });

      rootEl.querySelector('#btn-copy-ai-prompt')?.addEventListener('click', (e) => {
        if (!state.inspectedChallenge?.valid) return;
        const prompt = buildChallengerPrompt({
          challengeCard: state.inspectedChallenge.challengeBundle,
          challengerPlatform: resolveModelName(state.challengerPlatform, state.challengerCustomModel),
        });
        copyWithFeedback(e.currentTarget, prompt);
      });

      rootEl.querySelector('#btn-toggle-prompt-preview')?.addEventListener('click', () => {
        state.showAiPromptPreview = !state.showAiPromptPreview;
        render();
      });

      rootEl.querySelector('#btn-lock-guess')?.addEventListener('click', async () => {
        state.busy = true;
        state.errorBanner = '';
        render();
        try {
          const locked = await lockChallengerGuess({
            challengeInput: state.crackChallengeInput,
            challengerAlias: state.challengerAlias,
            challengerPlatform: resolveModelName(state.challengerPlatform, state.challengerCustomModel),
            guessText: state.guessText,
            abstentionsText: state.abstentionsText,
            reasoningText: state.reasoningText,
          });
          state.lockedGuessResult = locked;
          onStatus?.(`Signed blind guess receipt for ${locked.guessBundle.collaborator_id}.`);
        } catch (err) {
          state.errorBanner = err.message || String(err);
        } finally {
          state.busy = false;
          render();
          rootEl.querySelector('#arena-guess-receipt-box')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });

      rootEl.querySelector('#btn-copy-guess-code')?.addEventListener('click', (e) => {
        copyWithFeedback(e.currentTarget, state.lockedGuessResult?.guessCode);
      });
      rootEl.querySelector('#btn-share-guess-code')?.addEventListener('click', (e) => {
        shareOrCopy(e.currentTarget, {
          title: `Recon Salon Guess Receipt (${state.lockedGuessResult?.guessBundle?.collaborator_id || 'Challenger'})`,
          text: state.lockedGuessResult?.guessCode,
        });
      });

      rootEl.querySelector('#btn-add-guess-to-reveal')?.addEventListener('click', () => {
        if (!state.lockedGuessResult) return;
        const challengeInput = state.revealChallengeInput.trim() || state.crackChallengeInput;
        try {
          const candidate = candidateForStaging(state.lockedGuessResult.guessCode, challengeInput);
          state.revealChallengeInput = challengeInput;
          state.stagedGuesses.push(candidate);
          setTab('reveal');
        } catch (err) {
          state.errorBanner = err.message || String(err);
          render();
        }
      });
    }

    if (state.activeTab === 'reveal') {
      rootEl.querySelectorAll('[data-review-key]').forEach((form) => {
        const key = form.dataset.reviewKey;
        const summary = form.closest('details').querySelector('summary');
        const status = form.querySelector('[role="status"]');
        const notes = () => ({
          reviewer: form.elements.namedItem('reviewer').value,
          accuracy: form.elements.namedItem('accuracy').value,
          warrant: form.elements.namedItem('warrant').value,
        });
        form.addEventListener('input', () => {
          state.reviewDrafts.set(key, notes());
          summary.textContent = 'Human review · Unsaved notes';
          status.textContent = '';
        });
        const exportButton = form.querySelector('[data-export-review]');
        exportButton.addEventListener('click', () => {
          const reviews = state.semanticReviews.get(key) || [];
          if (reviews.length) downloadTextFile('recon-salon-human-reviews.json',
            JSON.stringify({ schema: 'td613.recon-salon.human-review-bundle/v1', reviews }, null, 2));
        });
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const values = notes();
          const round = state.revealResult;
          const [challengeId, observationDigest, submissionDigest] = JSON.parse(key);
          const challenger = round?.challengerBreakdowns.find(c => c.submission_digest === submissionDigest);
          if (!round || round.archivedPacket.challenge_id !== challengeId
            || JSON.stringify(round.archivedPacket.commitments.admitted_observation_digest) !== JSON.stringify(observationDigest)) {
            status.textContent = 'Round changed; reopen the verified result.';
            return;
          }
          try {
            const receipt = await buildHumanReviewReceipt(round, challenger, values);
            const reviews = [...(state.semanticReviews.get(key) || []), receipt];
            state.semanticReviews.set(key, reviews);
            if (JSON.stringify(notes()) === JSON.stringify(values)) state.reviewDrafts.delete(key);
            summary.textContent = 'Human review · Notes saved for this session';
            status.textContent = 'Review appended. Export to keep it beyond this session.';
            exportButton.disabled = false;
            exportButton.textContent = 'Export Saved Review Receipts (' + reviews.length + ')';
          } catch (err) {
            status.textContent = err.message;
          }
        });
      });
      rootEl.querySelector('#arena-rev-challenge')?.addEventListener('input', (e) => { state.revealChallengeInput = e.target.value; });
      rootEl.querySelector('#arena-rev-unlock')?.addEventListener('input', (e) => { state.revealUnlockInput = e.target.value; });
      rootEl.querySelector('#arena-pending-guess')?.addEventListener('input', (e) => { state.pendingGuessInput = e.target.value; });
      rootEl.querySelector('#arena-ext-json')?.addEventListener('input', (e) => { state.externalVerifyInput = e.target.value; });

      rootEl.querySelector('#btn-paste-rev-challenge')?.addEventListener('click', (e) => {
        pasteIntoField(e.currentTarget, (txt) => {
          state.revealChallengeInput = txt.trim();
          const ta = rootEl.querySelector('#arena-rev-challenge');
          if (ta) ta.value = state.revealChallengeInput;
        });
      });
      rootEl.querySelector('#btn-paste-rev-unlock')?.addEventListener('click', (e) => {
        pasteIntoField(e.currentTarget, (txt) => {
          state.revealUnlockInput = txt.trim();
          const ta = rootEl.querySelector('#arena-rev-unlock');
          if (ta) ta.value = state.revealUnlockInput;
        });
      });
      rootEl.querySelector('#btn-paste-rev-guess')?.addEventListener('click', (e) => {
        pasteIntoField(e.currentTarget, (txt) => {
          state.pendingGuessInput = txt.trim();
          const ta = rootEl.querySelector('#arena-pending-guess');
          if (ta) ta.value = state.pendingGuessInput;
        });
      });

      rootEl.querySelector('#btn-stage-guess')?.addEventListener('click', () => {
        state.errorBanner = '';
        try {
          const candidate = candidateForStaging(state.pendingGuessInput, state.revealChallengeInput);
          state.stagedGuesses.push(candidate);
          state.pendingGuessInput = '';
        } catch (err) {
          state.errorBanner = err.message || String(err);
        }
        render();
        const setup = rootEl.querySelector('#arena-reveal-inputs');
        if (setup) setup.open = true;
        rootEl.querySelector('#arena-pending-guess')?.focus({ preventScroll: true });
      });

      rootEl.querySelectorAll('[data-remove-guess]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.removeGuess);
          state.stagedGuesses.splice(idx, 1);
          render();
        });
      });

      rootEl.querySelector('#btn-clear-staged')?.addEventListener('click', () => {
        state.stagedGuesses = [];
        state.revealResult = null;
        render();
      });

      rootEl.querySelector('#btn-open-reveal')?.addEventListener('click', async () => {
        state.busy = true;
        state.errorBanner = '';
        const challengeInput = state.revealChallengeInput;
        const hostUnlockInput = state.revealUnlockInput;
        const pendingInput = state.pendingGuessInput;
        render();
        try {
          const candidate = pendingInput.trim() ? candidateForStaging(pendingInput, challengeInput) : null;
          const guesses = candidate ? [...state.stagedGuesses, candidate] : state.stagedGuesses;
          const result = await revealAndScoreRound({
            challengeInput,
            hostUnlockInput,
            guessInputs: guesses.map(({ guessCode }) => guessCode),
          });
          if (candidate) {
            state.stagedGuesses.push(candidate);
            if (state.pendingGuessInput === pendingInput) state.pendingGuessInput = '';
          }
          state.revealResult = result;
          onStatus?.(`Opened & verified ${result.archivedPacket.challenge_id}.`);
        } catch (err) {
          state.errorBanner = err.message || String(err);
        } finally {
          state.busy = false;
          render();
          if (state.errorBanner) {
            const setup = rootEl.querySelector('#arena-reveal-inputs');
            if (setup) setup.open = true;
          }
          returnToTop();
        }
      });

      rootEl.querySelector('#btn-dl-archived')?.addEventListener('click', () => {
        if (!state.revealResult) return;
        downloadTextFile(
          `${state.revealResult.archivedPacket.challenge_id}.ARCHIVED.json`,
          state.revealResult.archivedJson,
        );
      });

      rootEl.querySelector('#btn-copy-trusted-keys')?.addEventListener('click', (e) => {
        if (!state.revealResult) return;
        copyWithFeedback(e.currentTarget, JSON.stringify(state.revealResult.trustedPublicKeys, null, 2));
      });

      rootEl.querySelector('#btn-open-in-ledger')?.addEventListener('click', () => {
        if (!state.revealResult) return;
        onOpenInLedgerVerifier?.({
          archivedJson: state.revealResult.archivedJson,
          trustedPublicKeys: state.revealResult.trustedPublicKeys,
          groundTruthSaltHex: state.revealResult.groundTruthSaltHex,
          parametersSaltHex: state.revealResult.parametersSaltHex,
        });
      });

      rootEl.querySelector('#btn-ext-verify')?.addEventListener('click', async () => {
        state.externalVerifyOutput = await importAndVerifySalonPacketJson(state.externalVerifyInput, {
          requireArchived: true,
        });
        render();
      });
    }
  }

  return {
    state,
    mount(el) {
      rootEl = el;
      render();
    },
    render,
    setTab,
    runQuickPracticeRound,
  };
}
