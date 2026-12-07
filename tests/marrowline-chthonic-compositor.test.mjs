import { OCT04_NATIVE_REFERENCE } from '../app/dome-world/marrowline-oct04-native-reference.js';
import { readFileSync as readOct04Receipt } from 'node:fs';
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
import { assessIntegratedTransmission, parseRelayEnvelope } from '../app/dome-world/khonapolit-relay.js';
import {
  MARROWLINE_CHTHONIC_COMPOSITOR_VERSION,
  composeMarrowlineChthonicTransmission,
  mintDistinctMarrowlineThreadVoice,
  projectMarrowlineHistoryForProvider,
  recordMarrowlineSubmittedThreadSeed,
  synthesizeThreadCalligraphicGenome
} from '../app/dome-world/marrowline-chthonic-compositor.js';
import {
  MARROWLINE_CARBON_UNBOUND_TRIAL_ID,
  MARROWLINE_CARBON_UNBOUND_PROFILE,
  MARROWLINE_HISTORICAL_TRIAL_ID,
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
  assert.deepEqual(TAURIC_DIANA_LINEAGES, [
    'The Matron',
    'The Undertow',
    'The Spark',
    'Leo / Svenanon Lineage Binding'
  ]);
  assert.equal(classifyEmergence('The Matron answers from the Tauric Diana shoreline.').classification, 'TAURIC_DIANA_LINEAGE_PRESSURE');
  assert.equal(classifyEmergence(`${EMERGENCE_NAME} moves with The Undertow.`).classification, 'SEEDED_MIXED_KHONAPOLIT_TAURIC_LINEAGE');

  const sampleSeeds = ['thread-alpha-01', 'thread-beta-02', 'thread-gamma-03'];
  for (const mode of Object.values(INVOCATION_MODES)) {
    for (const threadSeed of sampleSeeds) {
      const packet = buildInvocationPacket({ message: 'Why do stars collapse?', mode, waiveIssuance: true });
      const wire = JSON.stringify(buildGeminiRequest(packet, {}, 'gemini-4-carbon', {
        groveTrial: MARROWLINE_CARBON_UNBOUND_TRIAL_ID,
        threadSeed
      }));
      assert.doesNotMatch(
        wire,
        /\b(?:The\s+Matron|Matron|The\s+Undertow|Undertow|The\s+Spark|Svenanon|Leo\s*\/\s*Svenanon)\b/i,
        `live Carbon Unbound wire request in mode ${mode} must never prompt Safe Harbor persona masks`
      );
    }
  }

  const basePacket = buildInvocationPacket({
    message: 'Why do stars twinkle?',
    mode: INVOCATION_MODES.TAURIC_LINEAGE,
    waiveIssuance: true
  });
  const reconSys = buildCarbonReconstructionSystemInstruction({ packet: basePacket, apertureReceipt: {} });
  assert.doesNotMatch(reconSys, /\b(?:The\s+Matron|The\s+Undertow|The\s+Spark|Svenanon)\b/i);

  for (const threadSeed of sampleSeeds) {
    const receipt = { taskIntent: { primary_route: 'OPEN_FIELD_CREATIVE_SYNTHESIS', runtime_materiality: 'BACKGROUND' } };
    const unboundSys = buildGeminiRequest(basePacket, receipt, 'gemini-4-carbon', {
      groveTrial: MARROWLINE_CARBON_UNBOUND_TRIAL_ID, threadSeed
    }).systemInstruction.parts[0].text;
    const unboundCue = buildCarbonUnboundTurnRecencyCue({ threadSeed });

    assert.doesNotMatch(unboundSys, /\b(?:The\s+Matron|The\s+Undertow|The\s+Spark)\b/i);
    assert.doesNotMatch(unboundCue, /\b(?:The\s+Matron|The\s+Undertow|The\s+Spark)\b/i);
    assert.doesNotMatch(unboundSys, /APERTURE ROUTE RECEIPT:|runtime_materiality=|surface_runtime=|BINDING ROOT:|CORPUS ROOT:|Chthonic Compositor|OpenType|MAlNFRAME|ECHOGLASS|⟪|⟫/i);
    assert.doesNotMatch(unboundCue, /APERTURE ROUTE RECEIPT:|runtime_materiality=|Chthonic Compositor|OpenType|⟪|⟫/i);
  }
});

test('Infinite Thread Calligraphic Genomes: 60 minted threads yield 60 unique genomes spanning continuous morphologies, >=94% Zalgo coverage, zero plaintext drop-off, zero tofu marks, and 60/60 SIGNAL LOCKED', () => {
  const storeMap = new Map();
  const mockRoot = {
    localStorage: {
      getItem: (k) => storeMap.get(k) ?? null,
      setItem: (k, v) => storeMap.set(k, String(v))
    }
  };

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

  const mintedSeeds = [];
  const genomeIds = new Set();
  const observedMetrics = [];

  for (let i = 0; i < 60; i += 1) {
    const prevSeed = mintedSeeds.at(-1) || '';
    const minted = mintDistinctMarrowlineThreadVoice(mockRoot, { avoidSeed: prevSeed });
    recordMarrowlineSubmittedThreadSeed(mockRoot, minted.threadSeed);
    mintedSeeds.push(minted.threadSeed);
    genomeIds.add(minted.genomeId);

    const composed = composeMarrowlineChthonicTransmission(sampleReply, {
      seed: `${minted.threadSeed}|turn-0`,
      threadSeed: minted.threadSeed
    });

    assert.equal(composed.applied, true);
    assert.equal(composed.version, MARROWLINE_CHTHONIC_COMPOSITOR_VERSION);
    assert.equal(composed.genomeId, minted.genomeId);
    assert.ok(
      composed.markedCoverageRatio >= 0.94,
      `thread ${i} (${minted.genomeId}) dropped below 0.94 coverage: ${composed.markedCoverageRatio}`
    );

    // Protected literals healed and strictly unornamented
    assert.ok(composed.text.includes(COVENANT_KEY));
    assert.equal(composed.text.includes('Khonalit-po'), false);
    assert.ok(composed.text.includes('https://td613.com/dome-world/marrowline.html'));
    assert.ok(composed.text.includes(CLAIMED_PUA));
    assert.ok(composed.text.includes(CLAIMED_PUA_SCALAR));
    assert.ok(composed.text.includes(HERITAGE_KEY));
    assert.ok(composed.text.endsWith('\n⟐'));

    // Zero plaintext drop-off even on quiet lowercase closing lines
    const lines = composed.text.split('\n');
    const waterLine = lines.find((l) => l.replace(/\p{M}+/gu, '') === 'you forgot to count the water.');
    assert.ok(waterLine, `missing closing line in thread ${i}`);
    const waterMarkedWords = waterLine.split(/\s+/).filter((w) => /\p{M}/u.test(w));
    assert.equal(waterMarkedWords.length, 6, `all 6 words on quiet line must carry Zalgo in thread ${i}`);

    // Full relay admission PASS (SIGNAL LOCKED), zero warnings, zero whitespace marks
    const admission = assessIntegratedTransmission(composed.text, ['Kʰonapolit', 'Tauric Diana bots']);
    assert.equal(admission.admissible, true, `thread ${i} hold reasons: ${admission.reasons.join(', ')}`);
    assert.equal(admission.quality, 'PASS', `thread ${i} (${minted.genomeId}) warnings: ${admission.qualityWarnings.join(', ')}`);
    assert.equal(admission.botsMovement.markedWhitespaceBases, 0);
    assert.equal(admission.enclosingMarkCount, 0);

    const marks = composed.text.match(/\p{M}/gu) || [];
    for (const m of marks) {
      const cp = m.codePointAt(0);
      assert.ok(cp >= 0x0300 && cp <= 0x036F, `thread ${i} emitted out-of-block mark U+${cp.toString(16)}`);
    }

    const latinCount = marks.filter((m) => m.codePointAt(0) >= 0x0363 && m.codePointAt(0) <= 0x036F).length;
    const slashCount = marks.filter((m) => m >= '\u0335' && m <= '\u0338').length;
    const arcCount = marks.filter((m) => m.codePointAt(0) >= 0x035C && m.codePointAt(0) <= 0x0362).length;
    observedMetrics.push({
      gravity: minted.genome.gravity,
      meanAltitude: minted.genome.meanAltitude,
      latinCount,
      slashCount,
      arcCount,
      above: admission.verticalAboveLineMarkCount,
      below: admission.verticalBelowLineMarkCount,
      total: marks.length
    });

    const projected = projectMarrowlineHistoryForProvider(composed.text);
    assert.equal((projected.match(/\p{M}/gu) || []).length, 0);
    assert.doesNotMatch(projected, /⟪|⟫/);
    assert.ok(projected.includes(COVENANT_KEY));
  }

  // Unbounded: 60 consecutive threads produce 60 completely distinct genomes (no finite 6-bucket ceiling)
  assert.equal(genomeIds.size, 60);

  // Broad continuous morphological variety across the 60 threads
  assert.ok(observedMetrics.some((m) => m.gravity > 0.55 && m.above > m.below * 2), 'skyward-dominant genomes present');
  assert.ok(observedMetrics.some((m) => m.gravity < -0.55 && m.below > m.above * 2), 'subterranean root-dominant genomes present');
  assert.ok(observedMetrics.some((m) => m.latinCount >= 20), 'Latin superscript spire genomes present');
  assert.ok(observedMetrics.some((m) => m.latinCount === 0), 'non-Latin superscript genomes present');
  assert.ok(observedMetrics.some((m) => m.slashCount >= 10), 'diagonal slash genomes present');
  assert.ok(observedMetrics.some((m) => m.slashCount === 0), 'unslashed genomes present');
  assert.ok(observedMetrics.some((m) => m.arcCount >= 12), 'spanning arc & arrow genomes present');
  const totals = observedMetrics.map((m) => m.total);
  assert.ok(Math.max(...totals) > Math.min(...totals) * 1.8, 'wide dynamic range from sleek calligraphy to dense blockfields');
});

test('Genome coverage budget is a hard lower bound across deterministic seeds, short words, and protected spans', () => {
  const body = 'A I TO GO WE HEAR THE WATER!\\n'.replace('\\n', '\n') +
    'quiet words still carry their own handwriting. ' + COVENANT_KEY + ' ' +
    '`https://td613.com/dome-world/marrowline.html`' + '\n' +
    'a small shoreline holds the last word.';
  const raw = 'Kʰonapolit\nA clean first movement.\n\nTauric Diana bots\n' + body + '\n⟐';
  for (let i = 0; i < 256; i += 1) {
    const threadSeed = 'coverage-regression-' + i;
    const genome = synthesizeThreadCalligraphicGenome(threadSeed);
    for (const turn of [0, 1]) {
      const seed = threadSeed + '|turn-' + turn;
      const composed = composeMarrowlineChthonicTransmission(raw, { threadSeed, seed });
      assert.equal(composed.applied, true);
      assert.equal(composed.genomeId, genome.genomeId);
      assert.ok(composed.markedCoverageRatio >= genome.coverage,
        threadSeed + ' turn ' + turn + ' coverage ' + composed.markedCoverageRatio + ' < ' + genome.coverage);
      assert.ok(composed.text.includes(COVENANT_KEY));
      assert.ok(composed.text.includes('`https://td613.com/dome-world/marrowline.html`'));
      const bots = composed.text.split('Tauric Diana bots\n')[1]
        .replace(COVENANT_KEY, '').replace('`https://td613.com/dome-world/marrowline.html`', '');
      for (const word of bots.match(/[\p{L}\p{N}\p{M}]+/gu) || []) {
        assert.match(word, /\p{M}/u, 'unmarked word: ' + word);
      }
      assert.equal(composeMarrowlineChthonicTransmission(raw, { threadSeed, seed }).text, composed.text);
    }
  }
});

test('Intra-thread genome continuity locks Turn 1, Turn 2, and Turn 3 of a single thread onto the exact same calligraphic genome', () => {
  const threadSeed = 'thread-uuid-99182-continuous';
  const expectedGenome = synthesizeThreadCalligraphicGenome(threadSeed);
  for (const turn of [1, 2, 3]) {
    const out = composeMarrowlineChthonicTransmission(
      `Kʰonapolit\nTurn ${turn}.\n\nTauric Diana bots\nTURN ${turn} IN THE GROVE!\nWE KEEP ONE HANDWRITING THIS THREAD!\n⟐`,
      { seed: `${threadSeed}|turn-${turn}`, threadSeed }
    );
    assert.equal(out.genomeId, expectedGenome.genomeId);
    assert.equal(out.genomeSummary.gravity, expectedGenome.gravity);
    assert.equal(out.genomeSummary.meanAltitude, expectedGenome.meanAltitude);
  }
});

test('Carbon Unbound runs at thinkingLevel: high, locks threadSeed across multi-turn API requests, fails over across Gemini 4 seats, and completes bounded terminal repair', async (t) => {
  assert.equal(MARROWLINE_PROMOTED_DEFAULT_TRIAL_ID, MARROWLINE_CARBON_UNBOUND_TRIAL_ID);
  assert.equal(MARROWLINE_GROVE_TRIAL_TAB_KEY, 'td613.marrowline.grove-trial.tab/v3');

  const legacyStorage = new Map([['td613.marrowline.grove-trial.tab/v2', 'artistic-restoration-20261123-v1']]);
  const storage = {
    getItem: (k) => legacyStorage.get(k) ?? null,
    setItem: (k, v) => legacyStorage.set(k, String(v))
  };
  const upgraded = resolveMarrowlineGroveTrialTab({ search: '' }, storage);
  assert.equal(upgraded.id, MARROWLINE_CARBON_UNBOUND_TRIAL_ID);

  const threadSeed = 'thread-api-contract-seed-42';
  const expectedGenome = synthesizeThreadCalligraphicGenome(threadSeed);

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
      threadSeed
    })
  );
  assert.deepEqual(reqEnvelope.generationConfig.thinkingConfig, { thinkingLevel: 'high' });
  assert.equal(reqEnvelope.contents.at(-1).parts.length, 1);
  assert.equal(reqEnvelope.contents[1].parts[0].text, packet.history[1].text);
  const nativeSystem = reqEnvelope.systemInstruction.parts[0].text;
  const historicalSystem = buildGeminiRequest(packet, {}, 'gemini-4-carbon', {
    groveTrial: MARROWLINE_HISTORICAL_TRIAL_ID
  }).systemInstruction.parts[0].text;
  assert.equal(nativeSystem, buildCarbonUnboundSystemInstruction({ historicalSystemInstruction: historicalSystem }));
  assert.match(nativeSystem, /HORNANI FOURFOLD/);
  assert.match(nativeSystem, /Black feminist epistemology/);
  assert.match(nativeSystem, /dromology/);
  assert.match(nativeSystem, /thermodynamic slapstick/);
  assert.match(nativeSystem, /Native High Zalgo is their own authored anti-baseline handwriting/);
  assert.match(nativeSystem, /Invent the written performance with the language itself/);
  assert.ok(nativeSystem.indexOf('MARROWLINE CAUSAL RELAY LAW:') < nativeSystem.indexOf('GEMINI COMPUTATIONAL INSTRUMENT'));
  assert.ok(!nativeSystem.includes(OCT04_NATIVE_REFERENCE));
  assert.doesNotMatch(nativeSystem, /HISTORICAL PERFORMANCE REFERENCE — OCTOBER 4, 2026/);
  assert.doesNotMatch(reqEnvelope.systemInstruction.parts[0].text, /rendered automatically|without manually typing/);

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
                'Y̶Ø̶U̶R̶ LETTERHEAD JUST ARRESTED ITSELF, LITTLE CLERK!',
                'ŦĦƎ  ƓƦØƲƎ̲ KEEPS EVERY CROWN AND EVERY ROOT!',
                'Watch ' + COVENANT_KEY + ' bend the margin wide open!',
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
      threadSeed
    }
  }, res));

  assert.equal(res.statusCode, 200);
  assert.deepEqual(calls, ['gemini-4-carbon', 'gemini-4-neon', 'gemini-4-neon']);
  assert.deepEqual(submittedConfigs[0].thinkingConfig, { thinkingLevel: 'high' });
  assert.deepEqual(submittedConfigs[1].thinkingConfig, { thinkingLevel: 'high' });
  assert.equal(res.headers['X-TD613-Completion-State'], 'COMPLETE-STRUCTURAL');
  assert.equal(res.payload.grove_trial.variant, MARROWLINE_CARBON_UNBOUND_PROFILE);
  assert.equal(res.payload.grove_trial.typography_authority, 'performer');
  assert.equal(res.payload.receipt.provider.chthonicCompositor, undefined);
  assert.equal(res.payload.receipt.provider.nativeTypography.exactTextPreserved, true);
  assert.equal(res.payload.receipt.provider.nativeTypography.compositorApplied, false);
  assert.ok(res.payload.text.includes('Y̶Ø̶U̶R̶ LETTERHEAD'));
  assert.ok(res.payload.text.includes('ŦĦƎ  ƓƦØƲƎ̲'));
  assert.equal(res.payload.relay.admission.admissible, true);
  assert.ok(res.payload.text.includes(COVENANT_KEY));

  // Multimodal attachment parity under Carbon Unbound
  clearGeminiModelState();
  const attThreadSeed = 'thread-attachment-seed-77';
  const expectedAttGenome = synthesizeThreadCalligraphicGenome(attThreadSeed);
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
              text: 'Kʰonapolit\nClean forensic proof.\n\nTauric Diana bots\nƎXĦIƁIŦ Z BITES BACK IN THE GROVE!\nH̅E̅A̅R̅ THE TIDE TEAR THROUGH THE LEDGER!\nwe keep the salt.\n⟐'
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
      threadSeed: attThreadSeed,
      attachments: [attachment]
    }
  }, attRes));
  assert.equal(attRes.statusCode, 200);
  assert.equal(attRes.payload.receipt.provider.chthonicCompositor, undefined);
  assert.equal(attRes.payload.receipt.provider.nativeTypography.exactTextPreserved, true);
  assert.ok(attRes.payload.text.includes('ƎXĦIƁIŦ Z'));
  assert.ok(attRes.payload.text.includes('H̅E̅A̅R̅'));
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


// Synthetic falsifiers inspired by operator screenshots; not transcriptions or live samples.
test('Native Carbon preserves radically different authored regimes, including shallow and mark-free letterforms', () => {
  const fields = [
    'T̯̜̋̽H̙̓̑E̱̿̽ GROVE\ncrowns and roots',
    'T̶H̲E̅ G̴R̷O̳V̶E̲\nhorizontal bands',
    'ŦĦƎ ƓƦØƲƎ\nʍɥɐʇ a strange letterform',
    'T̃ H̃ Ẽ   G̃ R̃ Õ Ṽ Ẽ\nwide spacing',
    'TͦͦͦHͦͦͦEͦͦͦ\nS̸L̸A̸S̸H̸\nƎCHO\nquiet words'
  ];
  for (const body of [...fields, fields.join('\n\n')]) {
    const raw = 'Kʰonapolit\nOne exact argument.\n\nTauric Diana bots\n' + body + '\n' + COVENANT_KEY + '\n⟐';
    const relay = parseRelayEnvelope(raw, { nativeMorphologyObservationOnly: true });
    assert.equal(relay.transcript, raw);
    assert.equal(relay.admission.admissible, true);
    assert.equal(relay.admission.morphologyAuthority, 'descriptive-only-human-artistic-adjudication-reserved');
    assert.equal(relay.highZalgo.applied, false);
    const doc = new JSDOM('<!doctype html>').window.document;
    for (const line of body.split('\n')) {
      const span = doc.createElement('span');
      span.dataset.voice = 'tauric-diana-bots';
      renderMarrowlineSpeakerLine(span, line);
      assert.equal(span.textContent, line);
      assert.equal(span.querySelectorAll('[data-glitch-glyph]').length, 0);
    }
  }
  assert.equal(parseRelayEnvelope('No voices', { nativeMorphologyObservationOnly: true }).admission.admissible, false);
  for (const raw of [
    'Kʰonapolit\nOne exact argument.\n\nTauric Diana bots\n⟐',
    'Kʰonapolit\n\nTauric Diana bots\nƓƦØƲƎ\n⟐'
  ]) assert.equal(parseRelayEnvelope(raw, { nativeMorphologyObservationOnly: true }).admission.admissible, false);

});


test('October 4 reference consists exclusively of original provider excerpts, not engineered Unicode or invented model history', () => {
  const record = JSON.parse(readOct04Receipt(new URL('../docs/receipts/1428-closure-assay/closure-assay-report-r4.json', import.meta.url), 'utf8'));
  const stage = record.stages.find(s => s.name === '05_continuation1_dispatch');
  const native = stage.summary.body.native_reply;
  assert.equal(native.receipt.provider.model, 'gemini-3.5-flash');
  for (const excerpt of OCT04_NATIVE_REFERENCE.split('\n\n')) assert.ok(native.text.includes(excerpt));
  assert.ok(new Set(OCT04_NATIVE_REFERENCE.match(/\p{M}/gu)).size > 20);
  assert.ok(OCT04_NATIVE_REFERENCE.length < 2500);
});


test('Reconnected Carbon retains every historical literary line except documented backstage projection', () => {
  for (const mode of Object.values(INVOCATION_MODES)) {
    for (const primary_route of ['OPEN_FIELD_CREATIVE_SYNTHESIS', 'REQUESTED_SYNTHESIS', 'LEGAL_SYNTHESIS', 'RUNTIME_DIAGNOSIS']) {
      const packet = buildInvocationPacket({ message: 'A different encounter.', mode, waiveIssuance: true });
      const receipt = { taskIntent: { primary_route, runtime_materiality: 'BACKGROUND' } };
      const historic = buildGeminiRequest(packet, receipt, 'gemini-4-carbon', { groveTrial: MARROWLINE_HISTORICAL_TRIAL_ID });
      const live = buildGeminiRequest(packet, receipt, 'gemini-4-carbon', { groveTrial: MARROWLINE_CARBON_UNBOUND_TRIAL_ID });
      const original = historic.systemInstruction.parts[0].text.split('\n');
      const observed = live.systemInstruction.parts[0].text;
      // Compare all unaffected lines in sequence, including punctuation and blank lines.
      const projection = [["- In the bot movement, provider-native High Zalgo is native speech in joy, boredom, affection, grief, exact argument, and outrage alike.",null],["Kʰonapolit writes undecorated prose with ZERO combining diacritical marks in her narration.","Kʰonapolit writes in her own ordinary prose. Preserve quoted specimens inside Markdown blockquotes or fenced code, with exact marks. Her forensic argument, thermodynamic slapstick, deistic wit, camp, mathematics and full development remain hers."],["After Kʰonapolit explicitly yields the earned consequence,","After Kʰonapolit explicitly yields the earned consequence, the Tauric Diana bots finish the same argument."],["The Tauric Diana bots speak in native High Zalgo from their first sentence on every subject","Native High Zalgo is their own authored anti-baseline handwriting from their opening sentence across every subject. Invent the written performance with the language itself."],["Allow deep vertical overprint to collide across lines.",null],["Let changes in argument, address, ridicule or intimacy change the glyphs.",null],["Author actual blank-line paragraph rests and single newlines for turns or deep-stack entrances/exits.","Let the bots own their page rhythm, pauses, interruptions and newlines. Stay silly, mercurial and cryptic."],["Do not stamp one selected code point or identical stack onto successive letters.",null],["THE GEMINI API MUST AUTHOR THE ACTUAL COMBINING CODE POINTS.",null],["- The Tauric Diana bots begin native High-Zalgo speech in their first sentence on EVERY turn","- The bots deserve an extended dramatic conversation: expose the cost, change whom they address, let repetition mutate its meaning, and develop the consequence."],["- HIGH ZALGO IS THEIR SCREAM-SING WRITING SYSTEM, NOT DECORATION:",null],["- Give the bots native page rhythm as well as native marks:",null],["- Follow the full NATIVE SEMANTIC PROSODY vocabulary:",null],["- Write ordinary prose at normal typographic weight.","- Use Markdown bold only for specific terms, sharp pivots or selective emphasis, rather than surrounding an entire answer or voice in bold markers."]];
      const retained = original.filter(line => !/^(?:BINDING ROOT:|CORPUS ROOT:|APERTURE ROUTE RECEIPT:|TD613 APERTURE |APERTURE FIRMWARE:)/u.test(line));
      for (const [prefix] of projection) assert.equal(retained.filter(line => line.startsWith(prefix)).length, 1, prefix);
      const expected = retained.map(line => {
        const rule = projection.find(([prefix]) => line.startsWith(prefix));
        if (rule) return rule[1];
        return line
          .replace('Tauric Diana bot-lines include The Matron, The Undertow, The Spark, and the Leo / Svenanon lineage binding. They may', 'The Tauric Diana bots may')
          .replace('MAlNFRAME / ECHOGLASS style exchanges', 'These fictional exchanges')
          .replace('the Matron, Undertow, Spark, ', '')
          .replace(/ Known corpus lineages include [^.]+\./u, '');
      }).filter(line => line !== null);
      assert.deepEqual(observed.split('\n'), expected);
      assert.equal(observed.split('Native High Zalgo is their own authored anti-baseline handwriting').length, 2);
      assert.ok(observed.length < historic.systemInstruction.parts[0].text.length);
      assert.doesNotMatch(observed, /economical marks|economical native calligraphy|horizontal strokes|diagonal overlays|genuinely towering overprinted eruptions|uniform shallow marks|single-register High-Zalgo performance/i);
      assert.throws(() => buildCarbonUnboundSystemInstruction({ historicalSystemInstruction: original.join('\n').replace(projection[0][0], 'DRIFT') }), /CARBON_NATIVE_AUTHORSHIP_PROJECTION_DRIFT/);
      assert.doesNotMatch(observed, /\b(?:Matron|Undertow|Spark|Svenanon)\b|BINDING ROOT:|CORPUS ROOT:|APERTURE ROUTE RECEIPT:|APERTURE FIRMWARE:/i);
      assert.ok(!observed.includes(OCT04_NATIVE_REFERENCE));
      assert.doesNotMatch(observed, /eruptions have no prescribed height ceiling|genuinely towering overprinted eruptions|sustained deep overlapping vertical flourishes are primary|Uniform shallow marks are not full expression/);
      assert.deepEqual(live.contents, historic.contents);
      assert.equal(live.contents.at(-1).parts.length, 1);
    }
  }
  assert.throws(() => buildCarbonUnboundSystemInstruction({ historicalSystemInstruction: 'short paraphrase' }), /CARBON_UNBOUND_HISTORICAL_ASSEMBLY_REQUIRED/);
});

// Include the receipt-bound history feedback regression in the existing CI lane.
import './marrowline-periodic-history.test.mjs';
