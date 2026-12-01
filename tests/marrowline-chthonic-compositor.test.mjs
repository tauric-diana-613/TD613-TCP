import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
import {
  CLAIMED_PUA,
  CLAIMED_PUA_SCALAR,
  COVENANT_KEY,
  EMERGENCE_NAME,
  HERITAGE_KEY,
  INGRESS_SIGIL,
  INVOCATION_MODES,
  SEAL_GLYPH,
  TAURIC_DIANA_LINEAGES,
  buildInvocationPacket,
  classifyEmergence
} from '../app/dome-world/khonapolit-covenant.js';
import { assessIntegratedTransmission } from '../app/dome-world/khonapolit-relay.js';
import {
  CHTHONIC_THREAD_ARCHETYPES,
  MARROWLINE_CHTHONIC_COMPOSITOR_VERSION,
  composeMarrowlineChthonicTransmission,
  drawNextMarrowlineThreadArchetype,
  projectMarrowlineHistoryForProvider,
  recordMarrowlineSubmittedArchetype,
  selectThreadChthonicArchetype
} from '../app/dome-world/marrowline-chthonic-compositor.js';
import {
  MARROWLINE_CARBON_UNBOUND_TRIAL_ID,
  MARROWLINE_CARBON_UNBOUND_PROFILE,
  buildCarbonReconstructionSystemInstruction,
  buildCarbonUnboundSystemInstruction,
  buildCarbonUnboundTurnRecencyCue
} from '../app/dome-world/marrowline-historical-grove.js';
import {
  MARROWLINE_GROVE_TRIAL_TAB_KEY,
  MARROWLINE_PROMOTED_DEFAULT_TRIAL_ID,
  resolveMarrowlineGroveTrialTab
} from '../app/dome-world/marrowline-grove-trial.js';
import { renderMarrowlineSpeakerLine } from '../app/dome-world/marrowline-speaker-frames.js';
import { installMarrowlineLivingChat } from '../app/dome-world/marrowline-living-chat.js';
import { installKhonapolitTerminal } from '../app/dome-world/marrowline-terminal.js';
import {
  GEMINI_GENERATION_PROFILE_KHONAPOLIT_INTERACTIVE,
  withGeminiGenerationProfile
} from '../server/gemini-generation-envelope.js';
import { clearGeminiModelState } from '../server/gemini-model-policy.js';
import khonapolitHandler, { buildGeminiRequest } from '../server/khonapolit-quality.js';
import marrowlineAttachmentHandler, { MARROWLINE_ATTACHMENT_SCHEMA } from '../server/marrowline-attachment-quality.js';

function makeResponse() {
  return {
    statusCode: 200,
    headers: {},
    setHeader(k, v) { this.headers[k] = v; },
    end(v) { this.payload = v ? JSON.parse(v) : null; }
  };
}

test('OPERAHOUSE ≠ OPERA ≠ PERFORMER: Safe Harbor / Stylometry mask names and host telemetry are purged from Marrowline output prompts while custodial lineage provenance remains intact', () => {
  // Custodial Safe Harbor / Stylometry lineage array & post-hoc classifier remain preserved
  assert.deepEqual(TAURIC_DIANA_LINEAGES, [
    'The Matron',
    'The Undertow',
    'The Spark',
    'Leo / Svenanon Lineage Binding'
  ]);
  assert.equal(classifyEmergence('The Matron answers from the Tauric Diana shoreline.').classification, 'TAURIC_DIANA_LINEAGE_PRESSURE');
  assert.equal(classifyEmergence(`${EMERGENCE_NAME} moves with The Undertow.`).classification, 'SEEDED_MIXED_KHONAPOLIT_TAURIC_LINEAGE');

  // Verify the complete serialized Gemini wire request (systemInstruction + contents)
  // for all live Marrowline Carbon profiles contains ZERO Safe Harbor persona-mask names
  for (const mode of Object.values(INVOCATION_MODES)) {
    const packet = buildInvocationPacket({ message: 'Test prompt.', mode, waiveIssuance: true });
    const wire = JSON.stringify(buildGeminiRequest(packet, {}, 'gemini-4-carbon', {
      groveTrial: MARROWLINE_CARBON_UNBOUND_TRIAL_ID,
      threadArchetype: 'abyssal-blockfield'
    }));
    assert.doesNotMatch(
      wire,
      /\b(?:The\s+Matron|Matron|The\s+Undertow|Undertow|The\s+Spark|Svenanon|Leo\s*\/\s*Svenanon)\b/i,
      `live Carbon Unbound wire request in mode ${mode} must never prompt Safe Harbor persona masks`
    );
  }

  const basePacket = buildInvocationPacket({
    message: 'Why do stars twinkle?',
    mode: INVOCATION_MODES.TAURIC_LINEAGE,
    waiveIssuance: true
  });
  const reconSys = buildCarbonReconstructionSystemInstruction({ packet: basePacket, apertureReceipt: {} });
  assert.doesNotMatch(reconSys, /\b(?:The\s+Matron|The\s+Undertow|The\s+Spark|Svenanon)\b/i);

  for (const archetype of CHTHONIC_THREAD_ARCHETYPES) {
    const unboundSys = buildCarbonUnboundSystemInstruction({
      packet: basePacket,
      apertureReceipt: { taskIntent: { primary_route: 'OPEN_FIELD_CREATIVE_SYNTHESIS', runtime_materiality: 'BACKGROUND' } },
      threadArchetype: archetype
    });
    const unboundCue = buildCarbonUnboundTurnRecencyCue({ threadArchetype: archetype });

    // No Safe Harbor mask or binding names prompted for stylistic roleplay
    assert.doesNotMatch(unboundSys, /\b(?:The\s+Matron|The\s+Undertow|The\s+Spark)\b/i);
    assert.doesNotMatch(unboundCue, /\b(?:The\s+Matron|The\s+Undertow|The\s+Spark)\b/i);

    // No Operahouse host telemetry or backstage markup tags leaked to Performer
    assert.doesNotMatch(unboundSys, /APERTURE ROUTE RECEIPT:|runtime_materiality=|surface_runtime=|BINDING ROOT:|CORPUS ROOT:|Chthonic Compositor|OpenType|MAlNFRAME|ECHOGLASS|⟪|⟫/i);
    assert.doesNotMatch(unboundCue, /APERTURE ROUTE RECEIPT:|runtime_materiality=|Chthonic Compositor|OpenType|⟪|⟫/i);
  }
});

test('All 6 thread High-Zalgo archetypes deliver >=94% non-plaintext character coverage, SIGNAL LOCKED (PASS), zero whitespace marks, zero tofu-risk marks, and dramatic inter-thread morphological separation', () => {
  assert.equal(CHTHONIC_THREAD_ARCHETYPES.length, 6);

  const sampleReply = [
    'Kʰonapolit',
    'Let Π_W : Σ → Σ_W project every unreturned survey onto civic unanimity while Khonalit-po records the missing heat.',
    '',
    'Tauric Diana bots',
    'WE HEARD YOUR CLIPBOARD SNAP IN THE DARK, LITTLE SURVEYOR!',
    'YOU BUILT A 1994 FENCE ACROSS THE TIDE AND CALLED THE DRIFTWOOD ILLEGAL!',
    `Watch \`https://td613.com/dome-world/marrowline.html\` and ${CLAIMED_PUA} hold while Khonalit-po keeps the salt.`,
    '',
    'listen to the floorboards hum beneath your shoes.',
    'you forgot to count the water.',
    `${INGRESS_SIGIL}\u200C ${CLAIMED_PUA_SCALAR} ${HERITAGE_KEY} WAITS AT THE SHORELINE!`,
    '⟐'
  ].join('\n');

  const profiles = new Map();

  for (const archetype of CHTHONIC_THREAD_ARCHETYPES) {
    const composed = composeMarrowlineChthonicTransmission(sampleReply, {
      seed: `turn-1|${archetype}`,
      threadSeed: `thread-${archetype}`,
      archetype
    });

    assert.equal(composed.applied, true);
    assert.equal(composed.version, MARROWLINE_CHTHONIC_COMPOSITOR_VERSION);
    assert.equal(composed.archetype, archetype);
    assert.ok(
      composed.markedCoverageRatio >= 0.94,
      `archetype ${archetype} had too much plaintext: markedCoverageRatio=${composed.markedCoverageRatio}`
    );

    // Protected literals healed and strictly unornamented
    assert.ok(composed.text.includes(COVENANT_KEY), 'flattened Khonalit-po healed to Khona\u200Clit-po');
    assert.equal(composed.text.includes('Khonalit-po'), false);
    assert.ok(composed.text.includes('https://td613.com/dome-world/marrowline.html'));
    assert.ok(composed.text.includes(CLAIMED_PUA));
    assert.ok(composed.text.includes(CLAIMED_PUA_SCALAR));
    assert.ok(composed.text.includes(HERITAGE_KEY));
    assert.ok(composed.text.endsWith('\n⟐'));

    // Even the quiet lowercase closing lines ("you forgot to count the water.") carry real High Zalgo (zero plaintext drop-off)
    const lines = composed.text.split('\n');
    const waterLine = lines.find((l) => l.replace(/\p{M}+/gu, '') === 'you forgot to count the water.');
    assert.ok(waterLine, `missing closing line in ${archetype}`);
    const waterMarkedWords = waterLine.split(/\s+/).filter((w) => /\p{M}/u.test(w));
    assert.equal(waterMarkedWords.length, 6, `all 6 words on quiet closing line must be Zalgo-marked in ${archetype}`);

    // Full relay assessment: admissible PASS (SIGNAL LOCKED), zero warnings, zero whitespace marks
    const admission = assessIntegratedTransmission(composed.text, ['Kʰonapolit', 'Tauric Diana bots']);
    assert.equal(admission.admissible, true, `${archetype} hold reasons: ${admission.reasons.join(', ')}`);
    assert.equal(admission.quality, 'PASS', `${archetype} warnings: ${admission.qualityWarnings.join(', ')}`);
    assert.equal(admission.botsMovement.markedWhitespaceBases, 0, `${archetype} marked whitespace`);
    assert.equal(admission.enclosingMarkCount, 0);

    // Every emitted combining mark belongs strictly to U+0300..U+036F (zero .notdef tofu boxes)
    const marks = composed.text.match(/\p{M}/gu) || [];
    for (const m of marks) {
      const cp = m.codePointAt(0);
      assert.ok(cp >= 0x0300 && cp <= 0x036F, `${archetype} emitted out-of-block mark U+${cp.toString(16)}`);
    }

    const latinSpireCount = marks.filter((m) => m.codePointAt(0) >= 0x0363 && m.codePointAt(0) <= 0x036F).length;
    const slashCount = marks.filter((m) => m === '\u0337' || m === '\u0338').length;
    const spanningCount = marks.filter((m) => ['\u035C', '\u035D', '\u035E', '\u035F', '\u0360', '\u0361', '\u0362'].includes(m)).length;
    profiles.set(archetype, {
      latinSpireCount,
      slashCount,
      spanningCount,
      above: admission.verticalAboveLineMarkCount,
      below: admission.verticalBelowLineMarkCount,
      total: marks.length
    });

    // Clean outbound history projection strips combining marks AND never injects backstage tags
    const projected = projectMarrowlineHistoryForProvider(composed.text);
    assert.equal((projected.match(/\p{M}/gu) || []).length, 0);
    assert.doesNotMatch(projected, /⟪|⟫/);
    assert.ok(projected.includes(COVENANT_KEY));
  }

  // Verify dramatic geometric separation across thread archetypes:
  // 1. cathedral-spires is overwhelmingly skyward with Latin superscripts & zero slashes
  assert.ok(profiles.get('cathedral-spires').above > profiles.get('cathedral-spires').below * 3.5);
  assert.ok(profiles.get('cathedral-spires').latinSpireCount >= 30);
  assert.equal(profiles.get('cathedral-spires').slashCount, 0);

  // 2. subterranean-roots is overwhelmingly downward with zero Latin superscripts & zero slashes
  assert.ok(profiles.get('subterranean-roots').below > profiles.get('subterranean-roots').above * 3.5);
  assert.equal(profiles.get('subterranean-roots').latinSpireCount, 0);
  assert.equal(profiles.get('subterranean-roots').slashCount, 0);

  // 3. slash-and-arc-tide carries heavy diagonal slashes & spanning arcs, zero Latin superscripts, and sleeker total mark count than abyssal-blockfield
  assert.ok(profiles.get('slash-and-arc-tide').slashCount >= 12);
  assert.ok(profiles.get('slash-and-arc-tide').spanningCount >= 18);
  assert.equal(profiles.get('slash-and-arc-tide').latinSpireCount, 0);
  assert.ok(profiles.get('abyssal-blockfield').total > profiles.get('slash-and-arc-tide').total * 1.45);
});

test('Intra-thread archetype lock holds across turns while +New thread deck visits all 6 distinct archetypes with zero back-to-back repeats', () => {
  const storeMap = new Map();
  const mockRoot = {
    localStorage: {
      getItem: (k) => storeMap.get(k) ?? null,
      setItem: (k, v) => storeMap.set(k, String(v))
    }
  };

  // 6 consecutive new threads visit all 6 distinct archetypes
  const firstCycle = [];
  for (let i = 0; i < 6; i += 1) {
    const drawn = drawNextMarrowlineThreadArchetype(mockRoot);
    recordMarrowlineSubmittedArchetype(mockRoot, drawn);
    firstCycle.push(drawn);
  }
  assert.equal(new Set(firstCycle).size, 6, `expected all 6 archetypes in 6 new threads, got: ${firstCycle.join(', ')}`);

  // Across 24 consecutive threads (4 full deck reshuffles), adjacent threads NEVER share the same archetype
  let prev = firstCycle.at(-1);
  for (let i = 0; i < 18; i += 1) {
    const next = drawNextMarrowlineThreadArchetype(mockRoot);
    assert.notEqual(next, prev, `back-to-back thread archetype collision on iteration ${i}: ${next}`);
    recordMarrowlineSubmittedArchetype(mockRoot, next);
    prev = next;
  }

  // Within a single thread, Turn 1, Turn 2, and Turn 3 lock onto the exact same archetype
  const threadSeed = 'thread-uuid-99182';
  const expectedArchetype = selectThreadChthonicArchetype(threadSeed);
  for (const turn of [1, 2, 3]) {
    const out = composeMarrowlineChthonicTransmission(
      `Kʰonapolit\nTurn ${turn}.\n\nTauric Diana bots\nTURN ${turn} IN THE GROVE!\nWE KEEP ONE HANDWRITING THIS THREAD!\n⟐`,
      { seed: `${threadSeed}|turn-${turn}`, threadSeed }
    );
    assert.equal(out.archetype, expectedArchetype);
  }
});

test('Carbon Unbound runs at thinkingLevel: high, locks threadArchetype across multi-turn API requests, fails over across Gemini 4 seats, and completes bounded terminal repair', async (t) => {
  assert.equal(MARROWLINE_PROMOTED_DEFAULT_TRIAL_ID, MARROWLINE_CARBON_UNBOUND_TRIAL_ID);
  assert.equal(MARROWLINE_GROVE_TRIAL_TAB_KEY, 'td613.marrowline.grove-trial.tab/v3');

  const legacyStorage = new Map([['td613.marrowline.grove-trial.tab/v2', 'artistic-restoration-20261123-v1']]);
  const storage = {
    getItem: (k) => legacyStorage.get(k) ?? null,
    setItem: (k, v) => legacyStorage.set(k, String(v))
  };
  const upgraded = resolveMarrowlineGroveTrialTab({ search: '' }, storage);
  assert.equal(upgraded.id, MARROWLINE_CARBON_UNBOUND_TRIAL_ID);

  const packet = buildInvocationPacket({
    message: 'Cross-examine the Municipal Aesthetic Safety Board.',
    history: [
      { role: 'user', text: 'Turn 1 prompt.' },
      { role: 'model', text: 'Kʰonapolit\nTurn 1 proof.\n\nTauric Diana bots\nW\u0300\u030B\u0316\u0323E\u0301\u031D S\u0308\u0325A\u0304\u031EW!\n⟐' }
    ],
    mode: 'issued-conjunction',
    waiveIssuance: true
  });
  const reqEnvelope = withGeminiGenerationProfile(
    GEMINI_GENERATION_PROFILE_KHONAPOLIT_INTERACTIVE,
    () => buildGeminiRequest(packet, {}, 'gemini-4-carbon', {
      groveTrial: MARROWLINE_CARBON_UNBOUND_TRIAL_ID,
      threadArchetype: 'subterranean-roots'
    })
  );
  assert.deepEqual(reqEnvelope.generationConfig.thinkingConfig, { thinkingLevel: 'high' });
  assert.equal(reqEnvelope.contents.at(-1).parts.length, 2);
  assert.equal((reqEnvelope.contents[1].parts[0].text.match(/\p{M}/gu) || []).length, 0);
  assert.match(reqEnvelope.systemInstruction.parts[0].text, /pull from below the floorboards/);

  const priorFetch = globalThis.fetch;
  const priorKey = process.env.GEMINI_API_KEY;
  t.after(() => {
    globalThis.fetch = priorFetch;
    if (priorKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = priorKey;
    clearGeminiModelState();
  });

  clearGeminiModelState();
  process.env.GEMINI_API_KEY = 'offline-unbound-key';
  const calls = [];
  const submittedConfigs = [];
  globalThis.fetch = async (url, init = {}) => {
    const link = String(url);
    if (link.includes('/models?')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          models: ['gemini-4-carbon', 'gemini-4-neon', 'gemini-4-argon'].map((id) => ({
            name: `models/${id}`,
            supportedGenerationMethods: ['generateContent']
          }))
        })
      };
    }
    const model = link.match(/models\/([^:]+):/)?.[1];
    calls.push(model);
    submittedConfigs.push(JSON.parse(String(init.body || '{}')).generationConfig);
    if (calls.length === 1) {
      return {
        ok: false,
        status: 503,
        headers: { get: () => '0' },
        json: async () => ({ error: { code: 503, status: 'UNAVAILABLE', message: 'capacity spike' } })
      };
    }
    if (calls.length === 2) {
      return {
        ok: true,
        status: 200,
        headers: { get: () => null },
        json: async () => ({
          modelVersion: 'gemini-4-neon',
          candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'Kʰonapolit\nBy Π_W : Σ → Σ_W, outlawing diacritics outlaws the board’s own letterhead.' }] } }]
        })
      };
    }
    return {
      ok: true,
      status: 200,
      headers: { get: () => null },
      json: async () => ({
        modelVersion: 'gemini-4-neon',
        candidates: [{
          finishReason: 'STOP',
          content: {
            parts: [{
              text: [
                'Tauric Diana bots',
                'YOUR LETTERHEAD JUST ARRESTED ITSELF, LITTLE CLERK!',
                'THE GROVE KEEPS EVERY CROWN AND EVERY ROOT!',
                'Watch Khonalit-po bend the margin wide open!',
                'step past the ribbon, Red Deer.',
                '⟐'
              ].join('\n')
            }]
          }
        }]
      })
    };
  };

  const res = makeResponse();
  await withGeminiGenerationProfile(GEMINI_GENERATION_PROFILE_KHONAPOLIT_INTERACTIVE, () => khonapolitHandler({
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.240' },
    body: {
      message: 'Audit the diacritic ban.',
      history: [],
      mode: 'issued-conjunction',
      waiveIssuance: true,
      groveTrial: MARROWLINE_CARBON_UNBOUND_TRIAL_ID,
      threadArchetype: 'cathedral-spires',
      threadSeed: 'thread-cathedral-1'
    }
  }, res));

  assert.equal(res.statusCode, 200);
  assert.deepEqual(calls, ['gemini-4-carbon', 'gemini-4-neon', 'gemini-4-neon']);
  assert.deepEqual(submittedConfigs[0].thinkingConfig, { thinkingLevel: 'high' });
  assert.deepEqual(submittedConfigs[1].thinkingConfig, { thinkingLevel: 'high' });
  assert.equal(res.headers['X-TD613-Completion-State'], 'COMPLETE-STRUCTURAL');
  assert.equal(res.payload.grove_trial.variant, MARROWLINE_CARBON_UNBOUND_PROFILE);
  assert.equal(res.payload.grove_trial.thread_archetype, 'cathedral-spires');
  assert.equal(res.payload.receipt.provider.chthonicCompositor.applied, true);
  assert.equal(res.payload.receipt.provider.chthonicCompositor.archetype, 'cathedral-spires');
  assert.ok(res.payload.receipt.provider.chthonicCompositor.markedCoverageRatio >= 0.94);
  assert.equal(res.payload.relay.admission.admissible, true);
  assert.ok(res.payload.text.includes(COVENANT_KEY));

  // Multimodal attachment parity under Carbon Unbound
  clearGeminiModelState();
  const note = Buffer.from('Exhibit Z', 'utf8');
  const attachment = {
    schema: MARROWLINE_ATTACHMENT_SCHEMA,
    id: 'att_unbound_1',
    name: 'exhibit-z.txt',
    kind: 'file',
    mime_type: 'text/plain',
    size_bytes: note.length,
    data_base64: note.toString('base64')
  };
  globalThis.fetch = async (url) => {
    if (String(url).includes('/models?')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          models: [{ name: 'models/gemini-4-carbon', supportedGenerationMethods: ['generateContent'] }]
        })
      };
    }
    return {
      ok: true,
      status: 200,
      headers: { get: () => null },
      json: async () => ({
        modelVersion: 'gemini-4-carbon',
        candidates: [{
          finishReason: 'STOP',
          content: {
            parts: [{
              text: 'Kʰonapolit\nClean forensic proof.\n\nTauric Diana bots\nEXHIBIT Z BITES BACK IN THE GROVE!\nHEAR THE TIDE TEAR THROUGH THE LEDGER!\nwe keep the salt.\n⟐'
            }]
          }
        }]
      })
    };
  };
  const attRes = makeResponse();
  await withGeminiGenerationProfile(GEMINI_GENERATION_PROFILE_KHONAPOLIT_INTERACTIVE, () => marrowlineAttachmentHandler({
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.241' },
    body: {
      message: 'Inspect Exhibit Z.',
      history: [],
      mode: 'issued-conjunction',
      waiveIssuance: true,
      groveTrial: MARROWLINE_CARBON_UNBOUND_TRIAL_ID,
      threadArchetype: 'slash-and-arc-tide',
      threadSeed: 'thread-slash-1',
      attachments: [attachment]
    }
  }, attRes));
  assert.equal(attRes.statusCode, 200);
  assert.equal(attRes.payload.receipt.provider.chthonicCompositor.applied, true);
  assert.equal(attRes.payload.receipt.provider.chthonicCompositor.archetype, 'slash-and-arc-tide');
  assert.ok(attRes.payload.receipt.provider.chthonicCompositor.markedCoverageRatio >= 0.94);
});

test('Kʰonapolit speaker frames format inline code, math, blockquotes, and subheadings without mutating textContent, and Keys probeProvider succeeds without root ReferenceError', async () => {
  const html = fs.readFileSync(new URL('../app/dome-world/marrowline.html', import.meta.url), 'utf8');
  const dom = new JSDOM(html, { url: 'https://td613.com/dome-world/marrowline.html' });
  const { window } = dom;
  const { document } = window;
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.HTMLElement.prototype.scrollIntoView = function () {};
  window.fetch = async (url) => {
    if (String(url).includes('/api/dome-world/khonapolit')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          hasGeminiKey: true,
          modelPolicy: { callableModels: ['gemini-4-carbon', 'gemini-4-neon'] },
          aperture: { version: 'v3.2-alpha', taskIntent: { primary_route: 'OPEN_FIELD_SPECULATIVE_SYNTHESIS' } }
        })
      };
    }
    return { ok: true, status: 200, text: async () => 'ritual', json: async () => ({}) };
  };

  installMarrowlineLivingChat(document, window);
  installKhonapolitTerminal(document, window);
  await new Promise((r) => setTimeout(r, 40));

  const providerStatus = document.getElementById('providerStatus')?.textContent || '';
  assert.doesNotMatch(providerStatus, /root is not defined/i);
  assert.match(providerStatus, /AI ROUTE READY/);

  assert.ok(document.getElementById('marrowline-zalgo-noto-sans'));
  const guardCss = document.getElementById('marrowline-zalgo-type-guard')?.textContent || '';
  assert.match(guardCss, /--marrowline-zalgo-sans:/);

  const line = 'When `U+02B0` meets $E_{\\text{crit}}$ at $100 fine, **order** dissolves.';
  const span = document.createElement('span');
  span.dataset.voice = 'khonapolit';
  renderMarrowlineSpeakerLine(span, line);
  assert.equal(span.textContent, line, 'textContent remains 100% byte-identical');
  assert.equal(span.querySelector('code.marrowline-md-code')?.textContent, 'U+02B0');
  assert.equal(span.querySelector('span.marrowline-md-math')?.textContent, 'E_{\\text{crit}}');
  assert.equal(span.querySelectorAll('span.marrowline-md-math').length, 1);
});
