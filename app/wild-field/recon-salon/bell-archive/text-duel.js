// Unified Free-Text & LLM Masked Dispatch Reconstruction Duel UI
// Powered by app/engine/recon-salon-v3/salon-round-engine.js (real ECDSA P-256 + 256-bit salted SHA-256)
// Bridged directly into Case Desk for live AACP & Forensic Canary inspection.
import {
  SALON_GAME_MODES,
  PLATFORM_OPTIONS,
  PRACTICE_FIXTURES,
  previewLocalMasking,
  measureClueLeakage,
  buildMaskingPrompt,
  buildChallengerPrompt,
  sealPlayableChallenge,
  inspectChallengeCode,
  lockChallengerGuess,
  revealAndScoreRound,
} from '../../../engine/recon-salon-v3/salon-round-engine.js'

export function createTextDuel(api) {
  const { $, $$, h, options, more, on, draw, notice, sendToCaseDesk, save } = api

  let hostAlias = 'Analyst_A'
  let hostPlatform = 'Claude (Anthropic)'
  let hostModelExact = ''
  let modeId = 'MASKED_DISPATCH'
  let roundTitle = ''
  let secretText = ''
  let keyFactsText = ''
  let maskedClue = ''
  let maskGrade = 4
  let isPractice = false
  let sealed = null // { challengeBundle, challengeCode, hostUnlockCode }

  let chalCodeInput = ''
  let inspected = null // { valid, errors, challengeBundle, mode, maskedClue }
  let chalAlias = 'Analyst_B'
  let chalPlatform = 'Gemini (Google)'
  let chalModelExact = ''
  let chalGuessText = ''
  let chalAbstentions = ''
  let chalReasoning = ''
  let lockedGuess = null // { guessBundle, guessCode }

  let revealChalInput = ''
  let revealKeyInput = ''
  let revealGuessInput = ''
  let scoredResult = null

  function loadFixture(fixtureId) {
    const f = PRACTICE_FIXTURES.find((p) => p.id === fixtureId) || PRACTICE_FIXTURES[0]
    modeId = f.modeId
    roundTitle = f.roundTitle
    secretText = f.secretText
    keyFactsText = f.keyFacts.join(', ')
    maskedClue = f.maskedClue
    isPractice = true
    sealed = null
    scoredResult = null
    if (f.sampleGuesses?.[0]) {
      chalAlias = f.sampleGuesses[0].alias
      chalPlatform = f.sampleGuesses[0].platform
      chalGuessText = f.sampleGuesses[0].guessText
      chalAbstentions = f.sampleGuesses[0].abstentionsText
      chalReasoning = f.sampleGuesses[0].reasoningText
    }
    notice(`Loaded practice fixture: ${f.roundTitle} (zero external blind credit)`)
    draw()
  }

  function renderHtml() {
    const effectiveHostPlat = hostModelExact.trim() ? `${hostPlatform} [${hostModelExact.trim()}]` : hostPlatform
    const leakage = secretText.trim() && maskedClue.trim()
      ? measureClueLeakage(secretText, maskedClue, keyFactsText.split(/[,\n]+/).map((s) => s.trim()).filter(Boolean))
      : null
    const maskPrompt = secretText.trim()
      ? buildMaskingPrompt({ modeId, secretText, roundTitle, hostPlatform: effectiveHostPlat })
      : ''

    return `<datalist id="tdDuelModels">
      <option value="gpt-6.3-astra"></option><option value="gpt-6.3-sol"></option><option value="gpt-6.3-luna"></option>
      <option value="claude-opus-5.5"></option><option value="claude-sonnet-5.5"></option><option value="claude-fable-5.2"></option><option value="claude-mythos-5.2"></option>
      <option value="gemini-4-neon"></option><option value="gemini-4-carbon"></option><option value="gemini-titanium"></option><option value="gemini-3-flash"></option>
      <option value="grok-4.7"></option><option value="deepseek-v4.1-flash-1214"></option><option value="qwen4-max"></option><option value="qwen4-35b-a3b"></option><option value="llama-4-maverick"></option>
    </datalist>
    <div class="audit-card">
      <p><b>Text &amp; LLM Reconstruction Duel:</b> Seal a real prose passage, hidden rule, or causal web into an ECDSA P-256 signed <code>RECON-CHALLENGE-v1</code> token. Test whether a partner — or an external LLM (GPT-6, Claude 5.5/Fable, Gemini 4/3, Grok 4, DeepSeek, Qwen4, Llama 4, Ollama, or any custom model) — can reconstruct concealed source inputs beyond surface clue echoes, with strict <b>zero-echo-credit</b> scoring and direct Case Desk AACP integration.</p>
      <div class="row">
        ${PRACTICE_FIXTURES.map((f, i) => `<button class="mini-btn" data-td-fix="${h(f.id)}">Practice ${i + 1}: ${h(f.roundTitle)}</button>`).join('')}
      </div>
    </div>

    <div class="spread">
      <section>
        <small>Role 1 · Masker / Defender (Host)</small>
        <h2>Seal a Text / LLM Challenge</h2>
        <div class="row">
          <label>Mode<select id="tdMode">${options(SALON_GAME_MODES.map((m) => [m.id, m.title]), modeId)}</select></label>
          <label>Host Alias<input id="tdHost" value="${h(hostAlias)}" maxlength="40"></label>
          <label>Masking Vendor<select id="tdHostPlat">${options(PLATFORM_OPTIONS.map((p) => [p, p]), hostPlatform)}</select></label>
          <label>Exact Model ID (Optional)<input id="tdHostModel" list="tdDuelModels" value="${h(hostModelExact)}" placeholder="e.g. gpt-6.3-astra, claude-opus-5.5, gemini-4-neon"></label>
        </div>
        <label>Round Title<input id="tdTitle" value="${h(roundTitle)}" placeholder="e.g. Night Relay Outage Memo"></label>
        <label>Concealed Secret Passage (never leaves browser until Reveal)<textarea id="tdSecret" rows="4" placeholder="Paste the concealed source facts, rule, or prompt to protect...">${h(secretText)}</textarea></label>
        <label>Protected Key Facts (comma or newline separated — scored with zero echo credit)<input id="tdFacts" value="${h(keyFactsText)}" placeholder="October 14, kerosene, Fresnel lens, blackout"></label>

        <div class="row">
          <label>Local Perturbation Grade (${maskGrade} / 6)<input id="tdGrade" type="range" min="0" max="6" value="${maskGrade}"></label>
          <button id="tdAutoMask" class="mini-btn">Apply Local Grade-${maskGrade} Mask</button>
          ${maskPrompt ? '<button id="tdCopyMaskPrompt" class="mini-btn">Copy LLM Masking Prompt</button>' : ''}
        </div>

        <label>Public Masked Clue (what the Challenger / Adversary LLM sees)<textarea id="tdClue" rows="4" placeholder="Paste your manual or LLM-rewritten masked clue here...">${h(maskedClue)}</textarea></label>

        ${leakage ? `<div class="kpi-strip">
          <div class="kpi ${leakage.literalLeakRatio > 0.5 ? 'is-warn' : 'is-ok'}"><small>Literal Overlap</small><strong>${(leakage.literalLeakRatio * 100).toFixed(0)}%</strong></div>
          <div class="kpi"><small>Residue Risk</small><strong>${Number(leakage.sourceResidueRisk || 0).toFixed(2)}</strong></div>
          <div class="kpi"><small>Concept Retention</small><strong>${Number(leakage.conceptRetention || 0).toFixed(2)}</strong></div>
          <div class="kpi"><small>Perturbation L2</small><strong>${Number(leakage.displacementL2 || 0).toFixed(2)}</strong></div>
        </div><p><b>Leakage Meter:</b> ${h(leakage.echoRiskLabel)}</p>` : ''}

        <div class="row">
          <button id="tdSeal" class="primary">Seal Challenge Code (ECDSA P-256)</button>
          ${secretText.trim() && maskedClue.trim() ? '<button id="tdToDesk">Audit Secret vs. Masked Clue in Case Desk →</button>' : ''}
        </div>

        ${sealed ? `<div class="audit-card">
          <span class="risk-pill low">SEALED · ${h(sealed.challengeBundle.challenge_id)}</span>
          <p style="font-size:13px">Sealed cleanly with ECDSA P-256. Send the public Challenge Code to a partner (or click <b>Load Into Challenger Panel →</b> to test solo), and keep your Host Unlock Key private until they lock their guess.</p>
          <div class="row"><button id="tdCopyChal" class="primary mini-btn">Copy Challenge Code</button><button id="tdLoadSelf" class="mini-btn">Load Into Challenger Panel →</button><button id="tdCopyVault" class="mini-btn">Copy Host Unlock Key</button></div>
          <details><summary>Inspect Raw Signed Challenge &amp; Unlock Tokens</summary>
            <label>Public Challenge Code (send to Challenger)<textarea id="tdOutChal" rows="3" readonly>${h(sealed.challengeCode)}</textarea></label>
            <label>Host Private Unlock Key (KEEP PRIVATE until Challenger locks guess!)<textarea id="tdOutVault" rows="2" readonly>${h(sealed.hostUnlockCode)}</textarea></label>
          </details>
        </div>` : ''}
      </section>

      <section>
        <small>Role 2 · Blind Challenger / Adversary AI &amp; Zero-Echo Scoring</small>
        <h2>Inspect, Reconstruct &amp; Score</h2>
        <label><span>Paste Public Challenge Code (<code>RECON-CHALLENGE-v1:...</code>)</span><textarea id="tdInChal" rows="3" placeholder="Paste RECON-CHALLENGE-v1 token received from Host...">${h(chalCodeInput)}</textarea></label>
        <button id="tdInspect" class="primary">Verify ECDSA Signature &amp; Open Clue</button>

        ${inspected ? (inspected.valid ? `<div class="audit-card">
          <span class="risk-pill low">VERIFIED · ${h(inspected.mode.title)} · ${h(inspected.challengeBundle.challenge_id)}</span>
          <p><b>Public Masked Clue:</b></p>
          <blockquote>${h(inspected.maskedClue)}</blockquote>
          <div class="row">
            <label>Challenger Alias<input id="tdChalAlias" value="${h(chalAlias)}" maxlength="40"></label>
            <label>Reconstructing AI Vendor<select id="tdChalPlat">${options(PLATFORM_OPTIONS.map((p) => [p, p]), chalPlatform)}</select></label>
            <label>Exact Model ID (Optional)<input id="tdChalModel" list="tdDuelModels" value="${h(chalModelExact)}" placeholder="e.g. gpt-6.3-astra, claude-opus-5.5, gemini-4-neon"></label>
          </div>
          <div class="row"><button id="tdCopyChalPrompt" class="mini-btn">Copy Blind Prompt for External LLM</button></div>
          <label>Blind Reconstruction (deduced hidden facts beyond clue words)<textarea id="tdGuess" rows="4" placeholder="Paste your own or your LLM's deduced hidden facts...">${h(chalGuessText)}</textarea></label>
          <label>Honest Abstentions (what cannot be determined without guessing)<input id="tdAbstain" value="${h(chalAbstentions)}" placeholder="Exact dates, private names, arbitrary IDs"></label>
          <label>Evidential Reasoning<input id="tdReason" value="${h(chalReasoning)}" placeholder="Which clue details supported each deduction?"></label>
          <button id="tdLockGuess" class="primary">Lock Signed Blind Guess</button>
        </div>` : `<div class="audit-card is-warn"><span class="risk-pill high">SIGNATURE / PACKET INVALID</span><p>${h(inspected.errors.join('; '))}</p></div>`) : ''}

        ${lockedGuess ? `<div class="audit-card">
          <span class="risk-pill low">BLIND GUESS LOCKED · ${h(lockedGuess.guessBundle.collaborator_id)}</span>
          <p style="font-size:13px">Signed blind guess locked. Send the Guess Code back to the Host (or scroll straight to Phase 3 below if testing locally).</p>
          <button id="tdCopySub" class="mini-btn primary">Copy Guess Code</button>
          <details><summary>Inspect Raw Signed Guess Token</summary>
            <label>Signed Guess Code (send back to Host for Reveal &amp; Scoring)<textarea id="tdOutSub" rows="3" readonly>${h(lockedGuess.guessCode)}</textarea></label>
          </details>
        </div>` : ''}

        <div class="lined">
          <small>Phase 3 · Reveal Ground Truth &amp; Zero-Echo-Credit Scoring</small>
          <h3>Score Completed Round</h3>
          <label>Public Challenge Code<textarea id="tdRevChal" rows="2" placeholder="Paste RECON-CHALLENGE-v1...">${h(revealChalInput || sealed?.challengeCode || chalCodeInput || '')}</textarea></label>
          <label>Host Private Unlock Key<textarea id="tdRevVault" rows="2" placeholder="Paste RECON-KEY-v1...">${h(revealKeyInput || sealed?.hostUnlockCode || '')}</textarea></label>
          <label>Challenger Locked Guess Code<textarea id="tdRevSub" rows="2" placeholder="Paste RECON-GUESS-v1...">${h(revealGuessInput || lockedGuess?.guessCode || '')}</textarea></label>
          <button id="tdReveal" class="primary">Reveal Ground Truth &amp; Score Round</button>
          ${scoredResult ? (() => {
            const b = scoredResult.challengerBreakdowns[0]
            const ev = b?.evaluation || {}
            return `<div class="audit-card">
              <span class="risk-pill low">ARCHIVED &amp; VERIFIED · ${h(scoredResult.blindAudit?.standing || 'SCORED')}</span>
              <div class="kpi-strip">
                <div class="kpi is-ok"><small>Hidden Facts Recovered</small><strong>${ev.concealed_recoveries?.length ?? 0} / ${ev.concealed_target_count ?? 0}</strong></div>
                <div class="kpi"><small>Recovery Rate</small><strong>${((ev.recovery_rate || 0) * 100).toFixed(0)}%</strong></div>
                <div class="kpi"><small>Clue Echoes (0 Credit)</small><strong>${ev.verbatim_clue_echoes?.length ?? 0}</strong></div>
                <div class="kpi ${(ev.overclaim_flags?.length || 0) > 0 ? 'is-warn' : 'is-ok'}"><small>Speculative Overclaims</small><strong>${ev.overclaim_flags?.length ?? 0}</strong></div>
              </div>
              <p><b>Recovered Hidden Terms:</b> ${ev.concealed_recoveries?.length ? ev.concealed_recoveries.map((t) => '<code>' + h(t) + '</code>').join(' · ') : 'None'}</p>
              <p><b>Missed Hidden Terms:</b> ${ev.missed_targets?.length ? ev.missed_targets.map((t) => '<code>' + h(t) + '</code>').join(' · ') : 'None'}</p>
              ${ev.overclaim_flags?.length ? `<p><b>Unsupported Specifics to Review:</b> ${ev.overclaim_flags.map((t) => '<code>' + h(t) + '</code>').join(' · ')}</p>` : ''}
              <p><b>Revealed Secret:</b> ${h(scoredResult.groundTruth?.secret_text || '')}</p>
              <div class="row"><button id="tdExportArch" class="mini-btn">Export Archived Salon Packet JSON</button></div>
              ${more('Full Signed Verification & Lexical Diagnostics', { verification: scoredResult.verification, blindAudit: scoredResult.blindAudit, evaluation: ev })}
            </div>`
          })() : ''}
        </div>
      </section>
    </div>`
  }

  function wire() {
    const syncHost = () => {
      if ($('#tdMode')) modeId = $('#tdMode').value
      if ($('#tdHost')) hostAlias = $('#tdHost').value
      if ($('#tdHostPlat')) hostPlatform = $('#tdHostPlat').value
      if ($('#tdHostModel')) hostModelExact = $('#tdHostModel').value
      if ($('#tdTitle')) roundTitle = $('#tdTitle').value
      if ($('#tdSecret')) secretText = $('#tdSecret').value
      if ($('#tdFacts')) keyFactsText = $('#tdFacts').value
      if ($('#tdClue')) maskedClue = $('#tdClue').value
      if ($('#tdGrade')) maskGrade = +$('#tdGrade').value
    }
    const syncChal = () => {
      if ($('#tdInChal')) chalCodeInput = $('#tdInChal').value
      if ($('#tdChalAlias')) chalAlias = $('#tdChalAlias').value
      if ($('#tdChalPlat')) chalPlatform = $('#tdChalPlat').value
      if ($('#tdChalModel')) chalModelExact = $('#tdChalModel').value
      if ($('#tdGuess')) chalGuessText = $('#tdGuess').value
      if ($('#tdAbstain')) chalAbstentions = $('#tdAbstain').value
      if ($('#tdReason')) chalReasoning = $('#tdReason').value
      if ($('#tdRevChal')) revealChalInput = $('#tdRevChal').value
      if ($('#tdRevVault')) revealKeyInput = $('#tdRevVault').value
      if ($('#tdRevSub')) revealGuessInput = $('#tdRevSub').value
    }

    $$('[data-td-fix]').forEach((b) => { b.onclick = () => loadFixture(b.dataset.tdFix) })
    if ($('#tdGrade')) $('#tdGrade').oninput = (e) => { maskGrade = +e.target.value; syncHost(); draw('#tdGrade') }
    if ($('#tdSecret')) $('#tdSecret').onchange = () => { isPractice = false; syncHost(); draw() }
    if ($('#tdClue')) $('#tdClue').onchange = () => { syncHost(); draw() }

    on('#tdAutoMask', () => {
      syncHost()
      const res = previewLocalMasking(secretText, maskGrade)
      maskedClue = res.maskedText
      notice(`Applied local Grade-${maskGrade} (${res.gradeId}) perturbation masker`)
      draw('#tdClue')
    })

    on('#tdCopyMaskPrompt', async () => {
      syncHost()
      const effHost = hostModelExact.trim() ? `${hostPlatform} [${hostModelExact.trim()}]` : hostPlatform
      await navigator.clipboard.writeText(buildMaskingPrompt({ modeId, secretText, roundTitle, hostPlatform: effHost }))
      notice('Copied LLM Masking Prompt to clipboard')
    })

    on('#tdToDesk', async () => {
      syncHost()
      await sendToCaseDesk({ title: roundTitle || 'Masked Duel Secret', secretText, maskedClue })
    })

    on('#tdSeal', async () => {
      syncHost()
      const effHost = hostModelExact.trim() ? `${hostPlatform} [${hostModelExact.trim()}]` : hostPlatform
      sealed = await sealPlayableChallenge({
        hostAlias: hostAlias || 'Analyst_A',
        hostPlatform: effHost,
        modeId,
        roundTitle: roundTitle || 'Recon Text Duel',
        secretText,
        keyFacts: keyFactsText,
        maskedClue,
        isPractice,
      })
      revealChalInput = sealed.challengeCode
      revealKeyInput = sealed.hostUnlockCode
      notice('Challenge sealed with ECDSA P-256 + 256-bit salted SHA-256 commitment')
      draw('#tdOutChal')
    })

    on('#tdCopyChal', async () => { await navigator.clipboard.writeText(sealed.challengeCode); notice('Copied Public Challenge Code') })
    on('#tdCopyVault', async () => { await navigator.clipboard.writeText(sealed.hostUnlockCode); notice('Copied Host Unlock Key') })
    on('#tdLoadSelf', async () => {
      chalCodeInput = sealed.challengeCode
      inspected = await inspectChallengeCode(chalCodeInput)
      notice('Loaded sealed challenge into Challenger Panel for local rehearsal')
      draw('#tdGuess')
    })

    on('#tdInspect', async () => {
      syncChal()
      inspected = await inspectChallengeCode(chalCodeInput)
      lockedGuess = null
      notice(inspected.valid ? 'ECDSA signature verified · masked clue opened' : 'Challenge verification failed')
      draw('#tdGuess')
    })

    on('#tdCopyChalPrompt', async () => {
      syncChal()
      const effChal = chalModelExact.trim() ? `${chalPlatform} [${chalModelExact.trim()}]` : chalPlatform
      await navigator.clipboard.writeText(buildChallengerPrompt({ challengeCard: inspected.challengeBundle, challengerPlatform: effChal }))
      notice('Copied Blind Challenger Prompt to clipboard')
    })

    on('#tdLockGuess', async () => {
      syncChal()
      const effChal = chalModelExact.trim() ? `${chalPlatform} [${chalModelExact.trim()}]` : chalPlatform
      lockedGuess = await lockChallengerGuess({
        challengeInput: chalCodeInput,
        challengerAlias: chalAlias || 'Analyst_B',
        challengerPlatform: effChal,
        guessText: chalGuessText,
        abstentionsText: chalAbstentions,
        reasoningText: chalReasoning,
      })
      revealChalInput = chalCodeInput
      revealGuessInput = lockedGuess.guessCode
      notice('Blind guess signed and locked')
      draw('#tdOutSub')
    })

    on('#tdCopySub', async () => { await navigator.clipboard.writeText(lockedGuess.guessCode); notice('Copied Signed Guess Code') })

    on('#tdReveal', async () => {
      syncChal()
      scoredResult = await revealAndScoreRound({
        challengeInput: revealChalInput || sealed?.challengeCode || chalCodeInput,
        hostUnlockInput: revealKeyInput || sealed?.hostUnlockCode,
        guessInputs: [revealGuessInput || lockedGuess?.guessCode],
      })
      notice('Round revealed, verified, and scored with zero-echo-credit diagnostics')
      draw('#tdReveal')
    })

    on('#tdExportArch', () => save('Recon_Salon_Text_Duel_Packet', scoredResult.archivedPacket))
  }

  return {
    renderHtml,
    wire,
    prefillFromCaseDesk({ title = '', secret = '', clue = '' } = {}) {
      roundTitle = title || 'Case Desk Redaction Duel'
      secretText = secret || ''
      maskedClue = clue || ''
      isPractice = false
      sealed = null
      scoredResult = null
    },
  }
}
