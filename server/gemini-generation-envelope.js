import { AsyncLocalStorage } from 'node:async_hooks';

export const GEMINI_GENERATION_ENVELOPE_VERSION = 'td613.gemini-generation-envelope/v0.6-argon-bounded-stream';
export const GEMINI_GENERATION_PROFILE_KHONAPOLIT_INTERACTIVE = 'khonapolit-interactive';
// Full native Unicode consumes the provider output budget, including every combining mark.
// Match the Marrowline route's declared ceiling instead of silently quartering it.
export const KHONAPOLIT_INTERACTIVE_MAX_OUTPUT_TOKENS = 65536;

const THINKING_LEVELS = new Set(['minimal', 'low', 'medium', 'high', 'xhigh']);
const GEMINI_4_TEXT_MODELS = new Set([
  'gemini-4-carbon',
  'gemini-4-neon',
  'gemini-4-argon',
  'gemini-4-hydrogen'
]);
const GEMINI_4_XHIGH_MODELS = new Set([
  'gemini-4-neon',
  'gemini-4-hydrogen'
]);
const GENERATION_PROFILE_STORAGE = new AsyncLocalStorage();

export function normalizeGeminiModel(model = '') {
  return String(model || '').replace(/^models\//, '');
}

export function geminiGeneration(model = '') {
  const normalized = normalizeGeminiModel(model);
  if (/^gemini-3(?:[.-]|$)/.test(normalized)) return '3';
  if (GEMINI_4_TEXT_MODELS.has(normalized)) return '4';
  return 'unknown';
}

export function currentGeminiGenerationProfile() {
  return GENERATION_PROFILE_STORAGE.getStore() || null;
}

export function withGeminiGenerationProfile(profile, callback) {
  if (typeof callback !== 'function') throw new TypeError('Gemini generation profile requires a callback');
  const normalized = String(profile || '').trim();
  return GENERATION_PROFILE_STORAGE.run(normalized || null, callback);
}

function khonapolitInteractiveProfile() {
  return currentGeminiGenerationProfile() === GEMINI_GENERATION_PROFILE_KHONAPOLIT_INTERACTIVE;
}

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export function geminiSamplingConfig(model = '', sampling = {}) {
  // Gemini 3.x is tuned for provider-default sampling. Google explicitly warns that
  // legacy temperature/topP/topK overrides can degrade reasoning quality. Preserve
  // caller controls only for unknown/synthetic fixtures. Active provider routes are Gemini 3.x.
  if (['3', '4'].includes(geminiGeneration(model))) return {};
  const config = {};
  if (finiteNumber(sampling.temperature)) config.temperature = sampling.temperature;
  if (finiteNumber(sampling.topP)) config.topP = sampling.topP;
  if (Number.isInteger(sampling.topK) && sampling.topK > 0) config.topK = sampling.topK;
  return config;
}

export function geminiThinkingConfig(model = '', {
  enabled = false,
  level = 'high',
  allowGeneration4High = false
} = {}) {
  if (!enabled) return null;
  const generation = geminiGeneration(model);
  if (generation === '3' || generation === '4') {
    const id = normalizeGeminiModel(model);
    let requestedLevel = THINKING_LEVELS.has(level) ? level : 'high';
    if (requestedLevel === 'xhigh' && !GEMINI_4_XHIGH_MODELS.has(id)) requestedLevel = 'high';
    // Marrowline is an interactive route with its own bounded wall-clock budget.
    // Keep 3.8 deliberate. The empirically designated continuity/fallback lanes
    // trade thinking latency for a chance to return inside the same human request;
    // the shared downstream dual-channel admission still applies uniformly. Keep
    // 3.5 and Preview on the same LOW tier so model-conditioned orthographic behavior is
    // not confounded by a MINIMAL-vs-LOW reasoning split.
    if (generation === '4' && requestedLevel === 'minimal') requestedLevel = 'low';
    if (
      khonapolitInteractiveProfile()
      && generation === '4'
      && !allowGeneration4High
      && (requestedLevel === 'high' || requestedLevel === 'xhigh')
    ) {
      requestedLevel = 'medium';
    }
    if (khonapolitInteractiveProfile() && generation === '3' && requestedLevel === 'high') {
      if (id === 'gemini-3.8-flash') requestedLevel = 'medium';
      else if (['gemini-3.5-flash', 'gemini-3.6-flash', 'gemini-3.7-flash', 'gemini-3-flash-preview'].includes(id)) requestedLevel = 'low';
      else requestedLevel = 'medium';
    }
    return { thinkingLevel: requestedLevel };
  }
  return null;
}

export function buildGeminiGenerationConfig({
  model = '',
  maxOutputTokens,
  responseMimeType,
  responseSchema,
  sampling = {},
  reasoning = null
} = {}) {
  const config = {};
  if (Number.isInteger(maxOutputTokens) && maxOutputTokens > 0) {
    config.maxOutputTokens = khonapolitInteractiveProfile()
      ? Math.min(maxOutputTokens, KHONAPOLIT_INTERACTIVE_MAX_OUTPUT_TOKENS)
      : maxOutputTokens;
  }
  Object.assign(config, geminiSamplingConfig(model, sampling));
  const thinkingConfig = reasoning
    ? geminiThinkingConfig(model, {
      enabled: true,
      level: reasoning.level,
      budget: reasoning.budget,
      allowGeneration4High: reasoning.allowGeneration4High === true
    })
    : null;
  if (thinkingConfig) config.thinkingConfig = thinkingConfig;
  if (typeof responseMimeType === 'string' && responseMimeType) config.responseMimeType = responseMimeType;
  if (responseSchema && typeof responseSchema === 'object' && !Array.isArray(responseSchema)) config.responseSchema = responseSchema;
  return config;
}

export function describeGeminiGenerationEnvelope(model = '', options = {}) {
  const generation = geminiGeneration(model);
  const thinkingConfig = options.reasoning
    ? geminiThinkingConfig(model, { enabled: true, level: options.reasoning.level, budget: options.reasoning.budget })
    : null;
  return Object.freeze({
    version: GEMINI_GENERATION_ENVELOPE_VERSION,
    model: normalizeGeminiModel(model),
    generation,
    sampling: ['3', '4'].includes(generation) ? 'provider-default' : 'caller-synthetic-compatible',
    thinking: thinkingConfig ? Object.freeze({ ...thinkingConfig }) : null,
    profile: currentGeminiGenerationProfile()
  });
}
