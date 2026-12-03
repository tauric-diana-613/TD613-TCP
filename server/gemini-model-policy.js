export const GEMINI_MODEL_POLICY_VERSION = 'td613.gemini-model-policy/v12-argon-listed-frontier';

import { MODEL_CATALOG, assessGeminiEligibility } from './gemini-model-registry.js';
import { listGeminiGenerateContentModels, verifyGeminiFrontierModels } from './gemini-model-discovery.js';

// General interactive generation prefers the current Flash frontier. Marrowline's
// Kʰonapolit additionally admits exact Gemini 4 Argon only after complete
// credential-scoped generateContent discovery; existing Gemini 3 fallbacks remain. Model identity is still not output-quality proof; hard dual-
// channel admission remains the final gate.
const QUALITY_ORDER = Object.freeze([
  'gemini-3.8-flash',
  'gemini-3.7-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3-flash-preview'
]);

const KHONAPOLIT_GEMINI_4_MODELS = new Set([
  'gemini-4-argon',
  'gemini-4-carbon',
  'gemini-4-neon',
  'gemini-4-hydrogen'
]);

const KHONAPOLIT_QUALITY_ORDER = Object.freeze([
  'gemini-4-argon',
  'gemini-3.8-flash',
  'gemini-3.7-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3-flash-preview'
]);

const KHONAPOLIT_CARBON_QUALITY_ORDER = Object.freeze([
  'gemini-4-carbon', 'gemini-4-neon', 'gemini-4-argon', 'gemini-4-hydrogen',
  ...KHONAPOLIT_QUALITY_ORDER.filter(model => !KHONAPOLIT_GEMINI_4_MODELS.has(model))
]);

const TASK_DEFAULTS = Object.freeze({
  'hush-transform': QUALITY_ORDER,
  'khonapolit-dialogue': KHONAPOLIT_QUALITY_ORDER,
  'general-text': QUALITY_ORDER,
  readiness: Object.freeze(['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'])
});

const MODEL_STATE = new Map();

const safe = (value = '') => String(value ?? '').trim();
const normModel = (value = '') => safe(value).replace(/^models\//, '');
const uniq = (values = []) => [...new Set(values.map(normModel).filter(Boolean))];
const splitModels = (value = '') => safe(value).split(',').map(normModel).filter(Boolean);

function routeEnvNames(task = 'general-text') {
  if (task === 'hush-transform') return { preferred: 'HUSH_GEMINI_MODEL', fallbacks: 'HUSH_GEMINI_FALLBACKS' };
  if (task === 'khonapolit-dialogue') return { preferred: 'KHONAPOLIT_GEMINI_MODEL', fallbacks: 'KHONAPOLIT_GEMINI_FALLBACKS' };
  return { preferred: '', fallbacks: '' };
}

function disabledModels(env = process.env) {
  return new Set(splitModels(env.GEMINI_DISABLED_MODELS));
}

function routeSpecificModels(task = 'general-text', env = process.env) {
  const names = routeEnvNames(task);
  return uniq([
    ...(names.preferred ? splitModels(env[names.preferred]) : []),
    ...(names.fallbacks ? splitModels(env[names.fallbacks]) : [])
  ]);
}

function legacyGlobalModels(env = process.env) {
  return uniq([...splitModels(env.GEMINI_MODEL), ...splitModels(env.GEMINI_MODEL_FALLBACKS)]);
}

function routingMode(env = process.env) {
  if (/^(?:1|true|yes)$/i.test(safe(env.GEMINI_MODEL_OVERRIDE))) return 'operator-order';
  const mode = safe(env.GEMINI_ROUTING_MODE || 'quality-first').toLowerCase();
  return mode === 'operator-order' ? 'operator-order' : 'quality-first';
}

function requestRejected(status = 0, healthBearing) {
  if (healthBearing === false) return true;
  return status >= 400 && status < 500 && ![404, 408, 429].includes(status);
}

function cooldownFor(status = 0, timedOut = false, retryAfterSeconds = 0, strike = 1) {
  if (status === 429) return retryAfterSeconds > 0
    ? Math.max(1, Math.min(1800, retryAfterSeconds))
    : Math.min(1800, 120 * (2 ** Math.max(0, strike - 1)));
  if (status === 404) return 60 * 60;
  if (timedOut || status === 408 || status === 504) return Math.min(300, 30 * Math.max(1, strike));
  if (status >= 500 || status === 599) return Math.min(180, 20 * Math.max(1, strike));
  return 0;
}

function khonapolitQualityEligible(model = '', order = KHONAPOLIT_QUALITY_ORDER) {
  const id = normModel(model);
  return order.includes(id) && !/-lite(?:-|$)/i.test(id);
}

export function clearGeminiModelState() {
  MODEL_STATE.clear();
}

export function recordGeminiModelOutcome(model, outcome = {}, at = Date.now()) {
  const id = normModel(model);
  if (!id) return null;
  const status = Number(outcome.status || 0);
  const previous = MODEL_STATE.get(id) || {};
  if (requestRejected(status, outcome.healthBearing)) {
    const state = readGeminiModelState(id, at);
    return Object.freeze({
      ...state,
      lastRequestStatus: status,
      requestRejected: true,
      healthBearing: false,
      reason: safe(outcome.reason || outcome.error || 'request_rejected')
    });
  }
  if (outcome.ok === true && Number(outcome.status || 200) < 400) {
    const next = Object.freeze({ model: id, state: 'available', strikeCount: 0, cooldownUntil: 0, lastSuccessAt: at, lastStatus: Number(outcome.status || 200) });
    MODEL_STATE.set(id, next);
    return next;
  }
  const recent = Number(previous.writtenAt || 0) + 10 * 60 * 1000 > at;
  const strikeCount = Math.min(6, (recent ? Number(previous.strikeCount || 0) : 0) + 1);
  const seconds = cooldownFor(status, Boolean(outcome.timedOut), Number(outcome.retryAfterSeconds || 0), strikeCount);
  const next = Object.freeze({
    model: id,
    state: seconds ? 'cooling_down' : 'available',
    strikeCount,
    cooldownUntil: seconds ? at + seconds * 1000 : 0,
    retryAfterSeconds: seconds,
    writtenAt: at,
    lastStatus: status,
    reason: safe(outcome.reason || outcome.error || (outcome.timedOut ? 'provider_timeout' : 'provider_failure'))
  });
  MODEL_STATE.set(id, next);
  return next;
}

export function readGeminiModelState(model, at = Date.now()) {
  const id = normModel(model);
  const state = MODEL_STATE.get(id);
  if (!state) return Object.freeze({ model: id, state: 'available', mayCall: true, retryAfterSeconds: 0, strikeCount: 0 });
  if (state.cooldownUntil && state.cooldownUntil > at) return Object.freeze({ ...state, mayCall: false, retryAfterSeconds: Math.max(1, Math.ceil((state.cooldownUntil - at) / 1000)) });
  if (state.cooldownUntil && state.cooldownUntil <= at) {
    const next = Object.freeze({ ...state, state: 'available', mayCall: true, cooldownUntil: 0, retryAfterSeconds: 0 });
    MODEL_STATE.set(id, next);
    return next;
  }
  return Object.freeze({ ...state, mayCall: true, retryAfterSeconds: 0 });
}

export function resolveGeminiModelPlan({ task = 'general-text', env = process.env, at = Date.now(), maxModels, providerListing, carbonReconstruction = false, frontierVerification = false, individualObservations = [] } = {}) {
  const carbon = task === 'khonapolit-dialogue' && carbonReconstruction === true;
  const khonapolitOrder = carbon ? KHONAPOLIT_CARBON_QUALITY_ORDER : KHONAPOLIT_QUALITY_ORDER;
  maxModels = maxModels ?? (carbon ? 10 : 8);
  const defaults = task === 'khonapolit-dialogue' ? khonapolitOrder : (TASK_DEFAULTS[task] || TASK_DEFAULTS['general-text']);
  const disabled = disabledModels(env);
  const routeSpecific = routeSpecificModels(task, env);
  const legacyGlobal = legacyGlobalModels(env);
  const explicit = uniq([...routeSpecific, ...legacyGlobal]);
  const mode = routingMode(env);
  const requestedRaw = uniq(mode === 'operator-order'
    ? [...routeSpecific, ...legacyGlobal, ...defaults]
    : [...defaults, ...routeSpecific, ...legacyGlobal]
  ).filter((model) => !disabled.has(model));
  const preThreeConfigured = requestedRaw.filter((model) => {
    const match = model.match(/^gemini-(\d+(?:\.\d+)?)/);
    return Boolean(match && Number(match[1]) < 3);
  });
  const requestedPreFloor = requestedRaw.filter((model) => !preThreeConfigured.includes(model));
  const operatorOverrideActive = mode === 'operator-order';
  const floorRejected = task === 'khonapolit-dialogue'
    ? requestedPreFloor.filter((model) => !(operatorOverrideActive && explicit.includes(model)) && !khonapolitQualityEligible(model, khonapolitOrder))
    : [];
  const requested = task === 'khonapolit-dialogue'
    ? requestedPreFloor.filter((model) => (operatorOverrideActive && explicit.includes(model)) || khonapolitQualityEligible(model, khonapolitOrder))
    : requestedPreFloor;
  const rows = requested.map((model, index) => {
    const state = readGeminiModelState(model, at);
    const metadata = MODEL_CATALOG[model] || Object.freeze({ tier: 'operator-supplied', stability: 'unknown', quality: 0, role: 'operator-supplied' });
    const eligibility = assessGeminiEligibility(model, { explicit: explicit.includes(model), listing: providerListing, at,
      individualObservation: carbon && frontierVerification && KHONAPOLIT_GEMINI_4_MODELS.has(model)
        ? individualObservations.find(observation => observation.model === model) : undefined });
    return Object.freeze({ eligibility, model, index, explicit: explicit.includes(model), routeSpecific: routeSpecific.includes(model), legacyGlobal: legacyGlobal.includes(model), metadata, state });
  });
  const available = rows.filter((row) => row.state.mayCall);
  const eligible = available.filter((row) => row.eligibility.eligible);
  const cooling = rows.filter((row) => !row.state.mayCall);
  const held = available.filter((row) => !row.eligibility.eligible);
  const ordered = [...eligible, ...held, ...cooling].slice(0, Math.max(1, maxModels));
  const warnings = [];
  if (requestedPreFloor.some((model) => /-latest$/.test(model))) warnings.push('moving-latest-alias-explicitly-configured');
  if (explicit.some((model) => !MODEL_CATALOG[model])) warnings.push('operator-supplied-model-outside-pinned-catalog');
  if (mode === 'quality-first' && routeSpecific.length) warnings.push('route-specific-models-demoted-under-quality-first');
  if (mode === 'quality-first' && legacyGlobal.length) warnings.push('legacy-global-models-demoted-under-quality-first');
  if (cooling.length) warnings.push('cooling-models-demoted');
  if (preThreeConfigured.length) warnings.push('pre-gemini-3-config-ignored');
  if (floorRejected.length) warnings.push('khonapolit-frontier-only-rejected-unapproved-or-lite-models');
  return Object.freeze({
    version: GEMINI_MODEL_POLICY_VERSION,
    task,
    mode,
    models: Object.freeze(ordered.map((row) => row.model)),
    callableModels: Object.freeze(eligible.slice(0, Math.max(1, maxModels)).map((row) => row.model)),
    excludedModels: Object.freeze([
      ...rows.filter((row) => !row.eligibility.eligible).map((row) => ({ model: row.model, reasons: row.eligibility.reasons })),
      ...floorRejected.map((model) => ({ model, reasons: Object.freeze(['khonapolit-frontier-only']) }))
    ]),
    rows: Object.freeze(ordered),
    explicitModels: Object.freeze(explicit),
    routeSpecificModels: Object.freeze(routeSpecific),
    legacyGlobalModels: Object.freeze(legacyGlobal),
    disabledModels: Object.freeze([...disabled]),
    warnings: Object.freeze(warnings),
    stickySuccessPromotion: false,
    latestAliasDefaulted: false,
    claimCeiling: task === 'khonapolit-dialogue'
      ? 'frontier-only-routing-plus-hard-dual-channel-admission-not-provider-output-quality-proof'
      : 'quality-prioritized-routing-not-provider-availability-quota-or-output-quality-proof'
  });
}

export { listGeminiGenerateContentModels };

export async function resolveGeminiProviderPlan(options = {}) {
  const env = options.env || process.env;
  const task = options.task || 'general-text';
  const listModels = typeof options.listModels === 'function'
    ? options.listModels
    : listGeminiGenerateContentModels;
  const planOptions = { ...options };
  delete planOptions.listModels;
  delete planOptions.verifyModels;
  delete planOptions.individualObservations;

  const listing = await listModels(env.GEMINI_API_KEY);
  const discoveryReceipt = (initial, refreshed = null) => Object.freeze({
    initial: Object.freeze({ ok: initial?.ok === true && initial?.complete === true,
      status: Number(initial?.status || 0), error: safe(initial?.error) || null }),
    refreshed: refreshed ? Object.freeze({ ok: refreshed?.ok === true && refreshed?.complete === true,
      status: Number(refreshed?.status || 0), error: safe(refreshed?.error) || null }) : null,
    scope: 'current-credential-model-list-only-not-generation-availability'
  });
  const withDiscovery = (resolved, initial, refreshed = null, individual = null) => task === 'khonapolit-dialogue'
    ? Object.freeze({ ...resolved, providerDiscovery: Object.freeze({
      ...discoveryReceipt(initial, refreshed),
      ...(individual ? { individual, recoveryScope: 'exact-credential-model-metadata-not-complete-catalog' } : {})
    }) })
    : resolved;
  let plan = resolveGeminiModelPlan({ ...planOptions, env, at: Date.now(), providerListing: listing });
  const khonapolitOrder = options.carbonReconstruction === true ? KHONAPOLIT_CARBON_QUALITY_ORDER : KHONAPOLIT_QUALITY_ORDER;
  const khonapolitFrontierPartiallyObserved = task === 'khonapolit-dialogue'
    && plan.rows.some((row) => (
      !KHONAPOLIT_GEMINI_4_MODELS.has(row.model)
      && khonapolitOrder.includes(row.model)
      && row?.metadata?.lifecycle === 'current'
      && Array.isArray(row?.eligibility?.reasons)
      && row.eligibility.reasons.includes('provider-absent')
    ));
  // A newly released flagship can be absent from a valid but cached model
  // listing even while every older Flash seat is visible. Reobserve only when
  // that snapshot is at least five minutes old; the new snapshot's timestamp
  // restarts the interval. An actual fresh credential listing still governs
  // eligibility. Never fabricate Gemini 4 presence or issue a paid generation
  // call on the strength of published availability alone.
  const argonMissingInAgedCache = task === 'khonapolit-dialogue'
    && listing?.ok === true && listing?.complete === true
    && listing?.cached === true && Number.isFinite(listing?.observedAt)
    && Date.now() - listing.observedAt >= 5 * 60 * 1000
    && plan.rows.some((row) => KHONAPOLIT_GEMINI_4_MODELS.has(row.model)
      && row.eligibility?.reasons?.includes('provider-absent'));
  if (plan.callableModels.length && !khonapolitFrontierPartiallyObserved
      && !argonMissingInAgedCache) return withDiscovery(plan, listing);

  // A serverless isolate may retain a fresh-but-narrow provider listing while its
  // only visible model is locally cooling, or a credential-scoped observation may
  // temporarily expose only part of the approved Marrowline frontier. Hush taught
  // us not to promote one model's local condition into provider-wide exhaustion.
  // Marrowline therefore earns exactly one forced complete re-observation when
  // either no callable seat exists OR a current approved seat is missing from an
  // otherwise successful discovery snapshot. The refreshed observation remains
  // evidence, not global ontology: downstream frontier custody may still keep a
  // current configured seat as a bounded last-resort probe.
  const refreshedListing = await listModels(env.GEMINI_API_KEY, { force: true });
  // A failed refresh cannot retroactively erase a still-fresh complete first
  // observation. Keep the first listing with both observations in its receipt.
  if (listing?.ok === true && listing?.complete === true
    && refreshedListing?.ok !== true
    && Number.isFinite(listing.expiresAt) && listing.expiresAt > Date.now()) {
    return withDiscovery(plan, listing, refreshedListing);
  }
  plan = resolveGeminiModelPlan({ ...planOptions, env, at: Date.now(), providerListing: refreshedListing });
  if (task === 'khonapolit-dialogue' && options.carbonReconstruction === true
      && options.frontierVerification === true && refreshedListing?.ok !== true) {
    const verify = typeof options.verifyModels === 'function' ? options.verifyModels : verifyGeminiFrontierModels;
    const individual = await verify(env.GEMINI_API_KEY);
    plan = resolveGeminiModelPlan({ ...planOptions, env, at: Date.now(),
      providerListing: refreshedListing, individualObservations: individual });
    return withDiscovery(plan, listing, refreshedListing, individual);
  }
  return withDiscovery(plan, listing, refreshedListing);
}

export function geminiModelCatalog() {
  return MODEL_CATALOG;
}

export { MODEL_CATALOG, QUALITY_ORDER, KHONAPOLIT_QUALITY_ORDER, TASK_DEFAULTS, normModel };
