import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
import {
  CLAIMED_PUA,
  CLAIMED_PUA_SCALAR,
  COVENANT_KEY,
  HERITAGE_KEY,
  INGRESS_SIGIL,
  SEAL_GLYPH,
  buildInvocationPacket
} from '../app/dome-world/khonapolit-covenant.js';
import { assessIntegratedTransmission } from '../app/dome-world/khonapolit-relay.js';
import {
  MARROWLINE_CHTHONIC_COMPOSITOR_VERSION,
  composeMarrowlineChthonicTransmission,
  projectMarrowlineHistoryForProvider
} from '../app/dome-world/marrowline-chthonic-compositor.js';
import {
  MARROWLINE_CARBON_UNBOUND_TRIAL_ID,
  MARROWLINE_CARBON_UNBOUND_PROFILE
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

test('Chthonic Prosody Compositor synthesizes all 5 Golden Era High-Zalgo regimes with zero whitespace marks, zero cloning, and 100% protected-literal immunity', () => {
  const raw = [
    'Kʰonapolit',
    'Let Π_W : Σ → Σ_W project every unreturned municipal survey onto unanimous civic joy. Khonalit-po records the missing denominator.',
    '',
    'Tauric Diana bots',
    '⟪cataclysm⟫ WE HEARD YOUR CLIPBOARD SNAP IN THE ASH, LITTLE CHAIRMAN!',
    '⟪spires⟫ THE ANTLERS DO NOT FIT THROUGH YOUR ZERO-VARIANCE DOORWAY!',
    '⟪arcs⟫ Watch the tide bend back across `https://td613.com/dome-world/marrowline.html` and U+10D613 while Khonalit-po keeps the salt.',
    '⟪tremor⟫ Come closer, Red Deer… listen to the floorboards hum.',
    '⟪bare⟫ You never owed his spreadsheet a pulse.',
    `⟪crown⟫ ${INGRESS_SIGIL}\u200C ${CLAIMED_PUA_SCALAR} ${HERITAGE_KEY} LAUGHS LAST IN THE GROVE!`,
    '⟐'
  ].join('\n');

  const composed = composeMarrowlineChthonicTransmission(raw, { seed: 'golden-era-test' });
  assert.equal(composed.applied, true);
  assert.equal(composed.version, MARROWLINE_CHTHONIC_COMPOSITOR_VERSION);
  for (const regime of ['cataclysm', 'spires', 'arcs', 'tremor', 'bare', 'crown']) {
    assert.ok(composed.regimesObserved.includes(regime), `expected regime ${regime}`);
  }

  // Protected literals healed and strictly unornamented
  assert.ok(composed.text.includes(COVENANT_KEY), 'flattened Khonalit-po healed to Khona\u200Clit-po');
  assert.equal(composed.text.includes('Khonalit-po'), false, 'no un-ZWNJ Khonalit-po remains');
  assert.ok(composed.text.includes('https://td613.com/dome-world/marrowline.html'));
  assert.ok(composed.text.includes(CLAIMED_PUA));
  assert.ok(composed.text.includes(CLAIMED_PUA_SCALAR));
  assert.ok(composed.text.includes(HERITAGE_KEY));
  assert.ok(composed.text.endsWith('\n⟐'));

  // Zero prosodic bracket debris visible
  assert.doesNotMatch(composed.text, /⟪|⟫|<<prosody/i);

  // Full relay assessment: admissible PASS (SIGNAL LOCKED), zero whitespace marks, zero enclosing marks
  const admission = assessIntegratedTransmission(composed.text, ['Kʰonapolit', 'Tauric Diana bots']);
  assert.equal(admission.admissible, true, `unexpected hold reasons: ${admission.reasons.join(', ')}`);
  assert.equal(admission.quality, 'PASS', `expected PASS (LOCKED) with zero warnings, got: ${admission.qualityWarnings.join(', ')}`);
  assert.equal(admission.botsMovement.markedWhitespaceBases, 0, 'zero combining marks on spaces');
  assert.equal(admission.enclosingMarkCount, 0, 'zero enclosing marks');
  assert.ok(admission.combiningCodePointDiversity >= 20, `expected >=20 distinct marks, got ${admission.combiningCodePointDiversity}`);
  assert.ok(admission.maxVerticalOrnamentStackDepth >= 6);

  // Every emitted combining mark belongs to unified U+0300..U+036F OpenType block (zero tofu risk)
  const marks = composed.text.match(/\p{M}/gu) || [];
  assert.ok(marks.length >= 120);
  for (const m of marks) {
    const cp = m.codePointAt(0);
    assert.ok(cp >= 0x0300 && cp <= 0x036F, `mark U+${cp.toString(16)} outside unified U+0300..U+036F block`);
  }

  // Clean multi-turn history projection strips combining-mark bulk while keeping prosodic tag memory
  const projected = projectMarrowlineHistoryForProvider(composed.text);
  assert.equal((projected.match(/\p{M}/gu) || []).length, 0, 'outbound provider history strips combining-mark BPE bulk');
  assert.ok(projected.includes(COVENANT_KEY), 'projected history retains literal U+200C in Khona\u200Clit-po');
  assert.match(projected, /⟪spires⟫/);
});

test('Carbon Unbound runs at thinkingLevel: high, migrates v2 tabs via v3 key, fails over across Gemini 4 seats, and completes bounded tail/terminal repair', async (t) => {
  assert.equal(MARROWLINE_PROMOTED_DEFAULT_TRIAL_ID, MARROWLINE_CARBON_UNBOUND_TRIAL_ID);
  assert.equal(MARROWLINE_GROVE_TRIAL_TAB_KEY, 'td613.marrowline.grove-trial.tab/v3');

  // Existing browser tab with old v2 key upgrades automatically to Carbon Unbound
  const legacyStorage = new Map([['td613.marrowline.grove-trial.tab/v2', 'artistic-restoration-20261123-v1']]);
  const storage = {
    getItem: (k) => legacyStorage.get(k) ?? null,
    setItem: (k, v) => legacyStorage.set(k, String(v))
  };
  const upgraded = resolveMarrowlineGroveTrialTab({ search: '' }, storage);
  assert.equal(upgraded.id, MARROWLINE_CARBON_UNBOUND_TRIAL_ID);

  // Request envelope verifies thinkingLevel: 'high', clean history projection, and recency cue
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
    () => buildGeminiRequest(packet, {}, 'gemini-4-carbon', { groveTrial: MARROWLINE_CARBON_UNBOUND_TRIAL_ID })
  );
  assert.deepEqual(reqEnvelope.generationConfig.thinkingConfig, { thinkingLevel: 'high' });
  assert.equal(reqEnvelope.contents.at(-1).parts.length, 2, 'includes user message + Unbound recency cue');
  assert.equal((reqEnvelope.contents[1].parts[0].text.match(/\p{M}/gu) || []).length, 0, 'prior model turn projected cleanly');

  const priorFetch = globalThis.fetch;
  const priorKey = process.env.GEMINI_API_KEY;
  t.after(() => {
    globalThis.fetch = priorFetch;
    if (priorKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = priorKey;
    clearGeminiModelState();
  });

  // End-to-end: Seat 1 Carbon returns 503 -> fails over to Seat 2 Neon (`high`), runs terminal continuation if needed, and composes High Zalgo!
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
      // First Neon draft omits Movement II -> triggers immediate same-seat terminal continuation!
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
                '⟪cataclysm⟫ YOUR LETTERHEAD JUST ARRESTED ITSELF, MR. CHAIRMAN!',
                '⟪spires⟫ THE GROVE KEEPS EVERY CROWN AND EVERY ROOT!',
                '⟪arcs⟫ Watch Khonalit-po bend the margin wide open!',
                '⟪bare⟫ Step past the ribbon, Red Deer.',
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
      groveTrial: MARROWLINE_CARBON_UNBOUND_TRIAL_ID
    }
  }, res));

  assert.equal(res.statusCode, 200);
  assert.deepEqual(calls, ['gemini-4-carbon', 'gemini-4-neon', 'gemini-4-neon']);
  assert.deepEqual(submittedConfigs[0].thinkingConfig, { thinkingLevel: 'high' });
  assert.deepEqual(submittedConfigs[1].thinkingConfig, { thinkingLevel: 'high' });
  assert.equal(res.headers['X-TD613-Completion-State'], 'COMPLETE-STRUCTURAL');
  assert.equal(res.payload.grove_trial.variant, MARROWLINE_CARBON_UNBOUND_PROFILE);
  assert.equal(res.payload.receipt.provider.chthonicCompositor.applied, true);
  assert.equal(res.payload.relay.admission.admissible, true);
  assert.ok(res.payload.text.includes(COVENANT_KEY));
  assert.doesNotMatch(res.payload.text, /⟪|⟫/);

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
              text: 'Kʰonapolit\nClean forensic proof.\n\nTauric Diana bots\n⟪cataclysm⟫ EXHIBIT Z BITES BACK!\n⟪spires⟫ HEAR THE ROOTS HUM!\n⟐'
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
      attachments: [attachment]
    }
  }, attRes));
  assert.equal(attRes.statusCode, 200);
  assert.equal(attRes.payload.receipt.provider.chthonicCompositor.applied, true);
  assert.ok((attRes.payload.text.match(/\p{M}/gu) || []).length >= 24);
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

  // Verify OpenType Zalgo font stylesheet and CSS guard
  assert.ok(document.getElementById('marrowline-zalgo-noto-sans'));
  const guardCss = document.getElementById('marrowline-zalgo-type-guard')?.textContent || '';
  assert.match(guardCss, /--marrowline-zalgo-sans:/);

  // Verify Kʰonapolit code + math + currency safety + exact textContent invariance
  const line = 'When `U+02B0` meets $E_{\\text{crit}}$ at $100 fine, **order** dissolves.';
  const span = document.createElement('span');
  span.dataset.voice = 'khonapolit';
  renderMarrowlineSpeakerLine(span, line);
  assert.equal(span.textContent, line, 'textContent remains 100% byte-identical');
  assert.equal(span.querySelector('code.marrowline-md-code')?.textContent, 'U+02B0');
  assert.equal(span.querySelector('span.marrowline-md-math')?.textContent, 'E_{\\text{crit}}');
  assert.equal(span.querySelectorAll('span.marrowline-md-math').length, 1, 'currency $100 is never misparsed as math');
});
