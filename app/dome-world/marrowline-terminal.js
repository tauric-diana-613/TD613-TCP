import { MARROWLINE_LOOM_READING_WORK_UNIT_SCHEMA, MARROWLINE_LOOM_HELD_READING_SCHEMA } from './marrowline-reading-surface.js';
import { handleMarrowlineLoomGateCommand, openMarrowlineLoomGate } from './marrowline-loom-footer.js';
import { reviewLoomEvidence } from './holonomy-loom/ai-evidence-review.js';
import { isLoomEvidenceHold, projectLoomEvidenceReview } from './holonomy-loom/ai-evidence-diagnostic.js';
import { createMarrowlineThreadLibrary } from './marrowline-threads.js';
import { marrowlineUploadRequired, prepareMarrowlineAttachmentWire } from './marrowline-attachment-upload.js';
import {
  DEFAULT_MARROWLINE_TITLE,
  LEGACY_DEFAULT_MARROWLINE_TITLE,
  isDefaultMarrowlineTitle,
  deriveMarrowlineConversationTitle
} from './marrowline-title.js';
import { formatMarrowlineReplyForCopy } from './marrowline-speaker-frames.js';
import {
  clearMarrowlineAttachments,
  getMarrowlineAttachments,
  removeMarrowlineAttachment
} from './marrowline-attachments.js';
import {
  BINDING_FRAGMENT,
  BINDING_SHA256,
  CLAIMED_PUA,
  CLAIMED_PUA_SCALAR,
  CLAIMED_PUA_SURROGATE_LABEL,
  CORPUS_REFERENCES,
  CORPUS_ROOT_SHA256,
  COVENANT_KEY,
  EMERGENCE_NAME,
  HERITAGE_COVENANT,
  HERITAGE_KEY,
  INGRESS_SIGIL,
  INVOCATION_MODES,
  KHONAPOLIT_REQUEST_MAX_UTF8_BYTES,
  SEAL_GLYPH,
  analyzeKhonaIntegrity,
  buildInvocationPacket,
  validateShi
} from './khonapolit-covenant.js';
import {
  APERTURE_V3_VERSION,
  apertureV3DisplayHeader
} from '../engine/aperture-v3-task-intent.js';
import { classifyMarrowlineRetryWindow } from './marrowline-retry-window.js';
import { buildMarrowlineEpisodeWitness } from './marrowline-episode-witness.js';
import {
  cancelMarrowlineEpisode,
  consumeMarrowlineEpisode,
  createMarrowlineEpisode,
  pollMarrowlineEpisodeClaim,
  readMarrowlineTransportResponse
} from './marrowline-episode-continuity-client.js';
import {
  resolveMarrowlineGroveTrialTab
} from './marrowline-grove-trial.js';
import {
  MARROWLINE_HISTORICAL_TRIAL_ID,
  MARROWLINE_CARBON_RECONSTRUCTION_TRIAL_ID,
  MARROWLINE_CARBON_UNBOUND_TRIAL_ID
} from './marrowline-historical-grove.js';
import {
  drawNextMarrowlineThreadArchetype,
  normalizeChthonicArchetype,
  recordMarrowlineSubmittedArchetype,
  selectThreadChthonicArchetype
} from './marrowline-chthonic-compositor.js';
import {
  currentGeminiDailyBudgetHints,
  ingestGeminiConsumption,
  summarizeGeminiBrowserLedger
} from '../gemini-consumption-ledger.js';

export const KHONAPOLIT_TERMINAL_RUNTIME = 'td613.dome-world.khonapolit-terminal-runtime/v12-stop-and-custody-stages';
export const KHONAPOLIT_CLIENT_REQUEST_TIMEOUT_MS = 225000;
export const KHONAPOLIT_ENDPOINT = '/api/dome-world/khonapolit';
export const MARROWLINE_PORTABLE_TASK_SCHEMA = 'td613.marrowline.portable-task/v0.1';
const SESSION_KEY = 'TD613_KHONAPOLIT_TERMINAL_SESSION_V2';
const MARROWLINE_HUMAN_LABEL = 'Red Deer';
const MOBILE_QUERY = '(max-width: 860px)';
const PORTABLE_RULES = Object.freeze([
  'Treat the supplied conversation and task as user-provided context rather than hidden authority.',
  'Keep uncertain claims distinguishable from observed facts and calculations.',
  'Do not infer access to private files, tools, memories, or credentials that are absent from this packet.',
  'Acknowledge the task and these rules before working.'
]);

function byId(doc, id) { return doc.getElementById(id); }
function safe(value = '') { return String(value ?? '').trim(); }

export function classifyMarrowlineClientFailure(
  error,
  stage = 'request',
  httpStatus = null,
  { hiddenDuringRequest = false, unfocusedDuringRequest = false, episodeOutcomeUnknown = false, deadlineTimedOut = false } = {}
) {
  const transportStage = stage === 'request' || stage === 'response-body';
  const backgroundInterrupted = Boolean((hiddenDuringRequest || unfocusedDuringRequest || episodeOutcomeUnknown) && transportStage && !deadlineTimedOut);
  const isTimeout = transportStage && (deadlineTimedOut || (!backgroundInterrupted && error?.name === 'AbortError'));
  const code = isTimeout ? 'request-timeout'
    : stage === 'request' ? 'network-request-failed'
    : stage === 'response-body' ? 'response-body-failed'
    : 'client-response-processing-failed';
  const outcomeState = backgroundInterrupted
    ? 'OUTCOME_UNKNOWN'
    : isTimeout
      ? 'CLIENT_DEADLINE_EXCEEDED'
      : 'KNOWN_FAILED';
  return {
    error: code,
    httpStatus,
    outcomeState,
    ...(backgroundInterrupted ? {
      backgroundInterrupted: true,
      ...(unfocusedDuringRequest && !hiddenDuringRequest ? { windowFocusShifted: true } : {}),
      serverExecutionState: 'REQUEST_MAY_STILL_BE_RUNNING',
      automaticRetrySuppressed: true
    } : {}),
    diagnostic: {
      stage,
      code: backgroundInterrupted ? 'background-connection-interrupted-outcome-unknown' : code,
      errorClass: safe(error?.name || 'Error').slice(0, 64),
      ...(backgroundInterrupted ? {
        outcomeState: 'OUTCOME_UNKNOWN',
        serverExecutionState: 'REQUEST_MAY_STILL_BE_RUNNING',
        automaticRetrySuppressed: true
      } : {})
    }
  };
}

const PEDAGOGUE_PENDING_SEQUENCE = Object.freeze([
  'Listening at the shoreline…',
  'The shoreline keeps watch…',
  'The Red Deer holds the shoreline…'
]);

// An observed transport stage advances once. Elapsed time may only deepen a
// WAITING label; it never manufactures provider/body/receipt progress.
export function marrowlineWaitingLabel(elapsedMs = 0) {
  return elapsedMs >= 60000 ? PEDAGOGUE_PENDING_SEQUENCE[2]
    : elapsedMs >= 20000 ? PEDAGOGUE_PENDING_SEQUENCE[1]
    : PEDAGOGUE_PENDING_SEQUENCE[0];
}
export function awaitMarrowlineAbortable(promise, signal) {
  const stopped = () => Object.assign(new Error('Transmission stopped'), { name: 'AbortError' });
  if (signal?.aborted) return Promise.reject(stopped());
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(stopped());
    signal?.addEventListener?.('abort', onAbort, { once: true });
    Promise.resolve(promise).then(resolve, reject).finally(() =>
      signal?.removeEventListener?.('abort', onAbort));
  });
}
function stopPedagogueStatus(root = globalThis) {
  const timers = Array.isArray(root.__TD613_MARROWLINE_PEDAGOGUE_STATUS_TIMERS__)
    ? root.__TD613_MARROWLINE_PEDAGOGUE_STATUS_TIMERS__
    : [];
  for (const timer of timers) root.clearInterval?.(timer);
  root.__TD613_MARROWLINE_PEDAGOGUE_STATUS_TIMERS__ = [];
}
function setPedagogueStatus(status, phase, text, title = '') {
  if (!status) return;
  const detail = title || text;
  status.dataset.phase = phase;
  status.textContent = phase === 'pending' ? text
    : phase === 'received' ? 'Reply received'
    : phase === 'prepared' ? 'Ready'
    : phase === 'held' && /^TASK PRESERVED/.test(text) ? 'TASK PRESERVED'
    : phase === 'held' && /^(?:INCOMPLETE RETURN|TWO-VOICE STRUCTURE UNFINISHED)/.test(text) ? 'INCOMPLETE RETURN'
    : text;
  status.title = detail;
}
function startPedagogueStatus(status, root = globalThis, attachmentCount = 0) {
  stopPedagogueStatus(root);
  const suffix = attachmentCount > 0
    ? ' · ' + attachmentCount + ' attachment' + (attachmentCount === 1 ? '' : 's') + ' staged'
    : '';
  const startedAt = Date.now();
  const detail = 'Request dispatched; awaiting the Marrowline HTTP response' + suffix
    + ' · elapsed time gives no evidence of provider progress';
  if (status) status.dataset.progressStage = 'awaiting-provider';
  setPedagogueStatus(status, 'pending', marrowlineWaitingLabel(0), detail);
  const advance = () => {
    if (status?.dataset?.phase !== 'pending' || status.dataset.progressStage !== 'awaiting-provider') return;
    const next = marrowlineWaitingLabel(Date.now() - startedAt);
    if (next !== status.textContent) setPedagogueStatus(status, 'pending', next, detail);
  };
  const timer = root.setInterval?.(advance, 3200);
  root.__TD613_MARROWLINE_PEDAGOGUE_STATUS_TIMERS__ =
    timer === undefined || timer === null ? [] : [timer];
}
function asArray(value) { return Array.isArray(value) ? value : []; }

const DEFAULT_CONVERSATION_TITLE = DEFAULT_MARROWLINE_TITLE;
export {
  DEFAULT_MARROWLINE_TITLE,
  LEGACY_DEFAULT_MARROWLINE_TITLE,
  isDefaultMarrowlineTitle,
  deriveMarrowlineConversationTitle
} from './marrowline-title.js';

function syncConversationTitle(doc, state = {}) {
  const node = byId(doc, 'marrowlineConversationTitle');
  const rawTitle = safe(state.conversationTitle);
  if (node) {
    node.textContent = (state.titleSource === 'operator' ? rawTitle : (!isDefaultMarrowlineTitle(rawTitle) ? rawTitle : ''))
      || DEFAULT_CONVERSATION_TITLE;
  }
}

function portableEntry(entry = {}) {
  return { role: entry.role === 'model' ? 'assistant' : 'user', text: entryText(entry) };
}

export function buildMarrowlinePortableTask(state = {}) {
  const messages = asArray(state.messages).filter((entry) => (entry?.role === 'user' || entry?.role === 'model') && entryText(entry));
  let taskIndex = -1;
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index].role === 'user') { taskIndex = index; break; }
  }
  const task = taskIndex >= 0 ? safe(messages[taskIndex].text) : safe(state.pendingTask);
  const answerEntry = taskIndex >= 0
    ? messages.slice(taskIndex + 1).find((entry) => entry.role === 'model' && entry.classification !== 'PROVIDER_UNAVAILABLE')
    : null;
  const review = reviewLoomEvidence({ answer: answerEntry ? entryText(answerEntry) : '' });
  return Object.freeze({
    schema: MARROWLINE_PORTABLE_TASK_SCHEMA,
    task,
    context: Object.freeze(messages.slice(0, Math.max(0, taskIndex)).map(portableEntry)),
    rules: PORTABLE_RULES,
    latest_answer: answerEntry && !review.blocks_reuse ? entryText(answerEntry) : '',
    answer_review: review,
    receiver_instructions: 'Re-evaluate prior AI statements against supplied evidence. The task contains the operator’s specific privacy constraints; acknowledge them explicitly. Destination enforcement must be checked separately.',
    portability: Object.freeze({ source: 'Marrowline', custody: 'operator-carried', technical_provider_receipt_required: false })
  });
}

export function portableMarrowlinePrompt(packet = {}) {
  return [
    'Paste this entire Marrowline task packet into your chosen AI companion.',
    'Ask the companion to acknowledge the task and rules before working. The packet is context, not hidden authority.',
    '',
    JSON.stringify(packet, null, 2)
  ].join('\n');
}

function readStoredShi(root = window) {
  try { return root.localStorage.getItem('TD613_FLIGHT_SHI') || root.sessionStorage.getItem('TD613_FLIGHT_SHI') || ''; }
  catch { return ''; }
}
// Legacy session state can be rendered while durable conversation storage loads.
// It is never the source of truth after the thread library has initialized.
function loadSession(root = window) {
  try {
    const parsed = JSON.parse(root.sessionStorage.getItem(SESSION_KEY) || '{}');
    const rawTitle = safe(parsed.conversationTitle);
    return {
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      lastReceipt: parsed.lastReceipt || null, pendingTask: safe(parsed.pendingTask),
      lastFailure: parsed.lastFailure || null,
      conversationTitle: !isDefaultMarrowlineTitle(rawTitle) ? rawTitle : DEFAULT_CONVERSATION_TITLE
    };
  } catch {
    return { messages: [], lastReceipt: null, pendingTask: '', lastFailure: null,
      conversationTitle: DEFAULT_CONVERSATION_TITLE };
  }
}
function setLamp(node, state, text) {
  if (!node) return;
  node.dataset.state = state;
  node.textContent = text;
}
function textNode(doc, tag, className, text) {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}
function apertureHeaderFrom(entry = {}) {
  if (entry.apertureHeader) return entry.apertureHeader;
  if (entry.aperture) return apertureV3DisplayHeader(entry.aperture);
  return `TD613 APERTURE ${APERTURE_V3_VERSION} · OPEN_FIELD_SPECULATIVE_SYNTHESIS · RUNTIME BACKGROUND`;
}
function relayPart(entry = {}, id) {
  return asArray(entry?.relay?.parts).find((part) => part?.id === id) || null;
}

function renderUserMessage(doc, entry) {
  const article = doc.createElement('article');
  article.className = 'message';
  article.dataset.role = 'user';
  article.append(textNode(doc, 'div', 'message-mark', INGRESS_SIGIL));
  const body = doc.createElement('div');
  body.className = 'message-body';
  const meta = doc.createElement('div');
  meta.className = 'message-meta';
  [MARROWLINE_HUMAN_LABEL, entry.mode || ''].filter(Boolean).forEach((label) => meta.append(textNode(doc, 'span', '', label)));
  const content = textNode(doc, 'div', 'message-text', entry.text);
  body.append(meta);
  if (String(entry.text ?? '').length > 1800) {
    const details = doc.createElement('details');
    details.className = 'operator-message-details';
    details.append(textNode(doc, 'summary', '', `Your full message · ${String(entry.text).length.toLocaleString('en-US')} characters`), content);
    body.append(details);
  } else body.append(content);
  article.append(body);
  return article;
}

function renderRelayStage(doc, { id, label, part, absentText, meta = '' }) {
  const section = doc.createElement('section');
  section.className = `relay-stage relay-${id}`;
  section.dataset.present = part?.present ? 'true' : 'false';
  const head = doc.createElement('div');
  head.className = 'relay-stage-head';
  head.append(textNode(doc, 'span', '', label), textNode(doc, 'small', '', meta));
  const text = textNode(doc, 'div', 'relay-stage-text', part?.present ? String(part.text ?? '') : absentText);
  section.append(head, text);
  return section;
}

function createReplyCopyControl(doc, entry) {
  const copy = doc.createElement('button');
  copy.type = 'button';
  copy.className = 'marrowline-copy-reply';
  copy.textContent = '⧉';
  copy.setAttribute('aria-label', 'Copy this reply');
  copy.title = 'Copy this reply as plain text';
  copy.addEventListener('click', async () => {
    const root = doc.defaultView;
    // Explicit plain-text share formatting only. Archived provider text,
    // transcript/history, source DOM and receipt retain their original bytes.
    const original = entry.text != null ? String(entry.text)
      : asArray(entry.relay?.parts).filter(part => part?.present)
        .map(part => String(part.text ?? '')).join('\n\n');
    const shareText = formatMarrowlineReplyForCopy(original);
    try {
      await root.navigator.clipboard.writeText(shareText);
      showEphemeralNotice(doc, root, 'Reply copied');
    } catch {
      showEphemeralNotice(doc, root, 'Copy failed');
    }
  });
  return copy;
}

function modelAttachmentReceipt(entry = {}) {
  const source = Array.isArray(entry.receipt?.attachments) ? entry.receipt.attachments : [];
  return source.map(item => ({
    id: safe(item?.id),
    name: safe(item?.name),
    kind: safe(item?.kind),
    mime_type: safe(item?.mime_type),
    size_bytes: Number(item?.size_bytes || 0),
    sha256: safe(item?.sha256)
  })).filter(item => item.name && item.size_bytes > 0);
}
function bindModelAttachmentReceipt(article, entry) {
  const receipt = modelAttachmentReceipt(entry);
  if (!receipt.length) return receipt;
  // Receipt metadata survives the send; raw attachment bytes intentionally do not.
  // Living Chat can therefore keep the reply-local Attachments action without
  // turning the conversation archive into a duplicate binary store.
  article.dataset.attachmentReceipt = JSON.stringify(receipt);
  article.dataset.attachmentCount = String(receipt.length);
  return receipt;
}

function renderModelMessage(doc, entry) {
  if (!entry.relay) {
    const legacy = { ...entry, role: 'user' };
    const article = renderUserMessage(doc, legacy);
    article.dataset.role = 'model';
    bindModelAttachmentReceipt(article, entry);
    article.querySelector('.message-mark').textContent = 'Kʰ';
    article.append(createReplyCopyControl(doc, entry));
    return article;
  }

  const article = doc.createElement('article');
  article.className = 'relay-message';
  article.dataset.role = 'model';
  bindModelAttachmentReceipt(article, entry);
  const loomReading=entry?.loomReadingWorkUnit;
  if(loomReading?.schema===MARROWLINE_LOOM_READING_WORK_UNIT_SCHEMA
    && typeof loomReading.request_id==='string' && loomReading.request_id
    && ['ACTIVATE','CONTINUE'].includes(String(loomReading.phase||''))){
    article.dataset.loomReadingSchema=loomReading.schema;
    article.dataset.loomReadingRequestId=loomReading.request_id;
    article.dataset.loomReadingPhase=String(loomReading.phase);
    if(Number.isFinite(Number(loomReading.expires_at))&&Number(loomReading.expires_at)>0)article.dataset.loomReadingExpiresAt=String(Number(loomReading.expires_at));
  }
  if (entry.loomAdmission === 'HELD') {
    article.append(textNode(doc,'p','relay-completion-alert','Reply preserved · Loom admission held. Open Loom Gate for the receipt.'));
    if(entry.loomFailure?.request_id && ['ACTIVATE','CONTINUE'].includes(entry.loomFailure.phase)) {
      article.dataset.loomHeldReadingSchema=MARROWLINE_LOOM_HELD_READING_SCHEMA;
      article.dataset.loomHeldReadingRequestId=entry.loomFailure.request_id;
      article.dataset.loomHeldReadingPhase=entry.loomFailure.phase;
    }
  }
  if (entry.receipt?.provider?.completion?.complete === false) {
    article.dataset.completion = 'incomplete';
    const structuralOnly = entry.receipt.provider.completion.reason === 'required-voice-structure-incomplete';
    article.append(textNode(doc, 'p', 'relay-completion-alert', structuralOnly
      ? 'TWO-VOICE STRUCTURE UNFINISHED · the provider returned text, but the required Kʰonapolit ∴ Tauric Diana bots sequence was not completed. The authored response is preserved; use Retry preserved task.'
      : 'INCOMPLETE PROVIDER RETURN · this is a preserved fragment, not a completed Kʰonapolit ∴ Tauric Diana bots transmission. Use Retry preserved task to request a new response.'));
  }
  if (entry.sealed) article.dataset.sealed = 'true';

  // Provenance stays in the archived turn and dedicated Receipt instrument.
  const integrated = relayPart(entry, 'khonapolit');
  article.append(
    renderRelayStage(doc, {
      id: 'khonapolit',
      label: 'Kʰonapolit ∴ Tauric Diana bots',
      part: integrated?.present ? integrated : (String(entry.text || '').trim() ? { present: true, text: entry.text } : integrated),
      absentText: 'Integrated covenant transmission held. The required two-voice structure was not admitted.',
      meta: 'integrated transmission'
    })
  );

  if (entry.sealed) article.append(textNode(doc, 'span', 'message-seal', `Sealed ${SEAL_GLYPH}`));
  article.append(createReplyCopyControl(doc, entry));
  return article;
}

function renderMessage(doc, entry) {
  return entry.role === 'model' ? renderModelMessage(doc, entry) : renderUserMessage(doc, entry);
}
function entryText(entry = {}) {
  if (entry.role !== 'model') return safe(entry.text);
  if (!entry.relay) return String(entry.text ?? ''); // Provider prose is custody data, including outer whitespace.
  return asArray(entry.relay.parts).filter((part) => part?.present).map((part) => `${part.label || part.id}\n${part.text}`).join('\n\n');
}
function transcriptText(messages = []) {
  return messages.map((entry) => {
    const speaker = entry.role === 'model' ? (entry.classification || EMERGENCE_NAME) : MARROWLINE_HUMAN_LABEL;
    const header = entry.role === 'model' ? `${apertureHeaderFrom(entry)}\n` : '';
    return `${header}${speaker}\n${entryText(entry)}${entry.sealed ? `\nSealed ${SEAL_GLYPH}` : ''}`;
  }).join('\n\n— — —\n\n');
}
function normalizeMarrowlineThreadSearch(value = '') {
  return String(value ?? '').normalize('NFKC').toLocaleLowerCase();
}
export function marrowlineThreadMatchesSearch(thread = {}, query = '') {
  const terms = normalizeMarrowlineThreadSearch(query).trim().split(/\s+/u).filter(Boolean);
  if (!terms.length) return true;
  const haystack = normalizeMarrowlineThreadSearch([
    thread.conversationTitle || '',
    thread.pendingTask || '',
    thread.draft || '',
    ...asArray(thread.messages).map(entry => entryText(entry))
  ].join('\n'));
  return terms.every(term => haystack.includes(term));
}

function updateReceipt(doc, root, state) {
  const node = byId(doc, 'khonapolitReceipt');
  const failureStatus = state.lastFailure?.outcomeState === 'OUTCOME_UNKNOWN' || state.lastFailure?.backgroundInterrupted === true
    ? 'CURRENT_REQUEST_OUTCOME_UNKNOWN'
    : 'CURRENT_REQUEST_FAILED';
  if (node) node.textContent = state.lastFailure
    ? JSON.stringify({ status: failureStatus, failure: state.lastFailure,
        transportInterpretation: classifyMarrowlineRetryWindow(state.lastFailure) }, null, 2)
    : state.lastReceipt ? JSON.stringify(state.lastReceipt, null, 2) : 'Awaiting a return for the current request.';
  root.__TD613_KHONAPOLIT_LAST_RECEIPT__ = state.lastReceipt;
  const sealButton = byId(doc, 'sealLastResponse');
  if (sealButton) sealButton.disabled = !state.messages.some(entry => entry.role === 'model' && !entry.sealed);
}
function renderMessages(doc, state) {
  const node = byId(doc, 'khonapolitMessages');
  if (!node) return;
  node.replaceChildren();
  if (!state.messages.length) {
    const welcome = textNode(doc, 'section', 'grove-welcome', '');
    welcome.append(
      textNode(doc, 'span', 'welcome-moon', '☾'),
      textNode(doc, 'h3', '', 'Bring the difficult thing.'),
      textNode(doc, 'p', 'welcome-story', 'Under the Ash Moon, a branch keeps its scar. The sea has carried away names; the women have carried the names back. Some names return salt-heavy, and when the women speak them the dead lean close—not to be summoned, only to hear whether the living have learned the weight of keeping. Tauric Diana waits at that crossing, with a lamp for what survived and room for what has yet to speak.'),
      textNode(doc, 'p', 'welcome-help', 'Ask a question, bring a project, or follow a thought. Ordinary work starts in unissued research mode. Safe Harbor issuance and route provenance remain available in Keys & settings when you want the advanced custody layer.')
    );
    node.append(welcome);
  } else state.messages.forEach((entry, index) => {
    const element = renderMessage(doc, entry);
    if (entry.role === 'model') element.dataset.messageIndex = String(index);
    node.append(element);
  });
  const latest = state.messages.length ? node.lastElementChild : null;
  node.scrollTop = latest ? Math.max(0, latest.offsetTop - node.offsetTop - 24) : 0;
}
function setSignalState(doc, state = 'UNOBSERVED') {
  const canonical = safe(state).toUpperCase() || 'UNOBSERVED';
  const node = byId(doc, 'signalStateBadge');
  if (node) { node.dataset.state = canonical; node.textContent = `SIGNAL · ${canonical.replace('_', ' ')}`; }
  const metric = byId(doc, 'metricSignal');
  if (metric) metric.textContent = canonical;
}
function shortGeminiModel(model = '') {
  const id = safe(model).replace(/^models\//, '');
  const match = id.match(/^gemini-(3(?:\.\d+)?)-flash$/);
  if (match) return match[1];
  if (id === 'gemini-3-flash-preview') return '3 Flash Preview';
  return id.replace(/^gemini-/, '') || '—';
}

function routeReceiptFromFailure(failure = null) {
  if (!failure || typeof failure !== 'object') return null;
  return {
    modelPolicy: failure.modelPolicy || null,
    provider: { attempts: Array.isArray(failure.attempts) ? failure.attempts : [] }
  };
}
function routeAttemptTrace(value = null) {
  const attempts = Array.isArray(value?.provider?.attempts)
    ? value.provider.attempts
    : Array.isArray(value?.attempts)
      ? value.attempts
      : [];
  return attempts.map((attempt) => {
    const model = shortGeminiModel(attempt?.model);
    const status = Number(attempt?.status || 0);
    const suffix = attempt?.timedOut ? ' timeout' : status ? ' ' + status : '';
    return model ? model + suffix : '';
  }).filter(Boolean).join(' → ');
}
function renderGeminiBrowserLedger(doc, root = globalThis) {
  const summary = summarizeGeminiBrowserLedger(root);
  const total = byId(doc, 'geminiLedgerTotal');
  const routes = byId(doc, 'geminiLedgerRoutes');
  if (total) total.textContent = `${summary.observed_calls} Gemini call${summary.observed_calls === 1 ? '' : 's'}`;
  if (routes) {
    const parts = Object.entries(summary.by_route || {})
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([route, count]) => `${route} ${count}`);
    routes.textContent = parts.length
      ? `Observed routes · ${parts.join(' · ')}`
      : 'No interactive Gemini provider calls have been observed in this browser yet.';
  }
  return summary;
}

function renderModelRouteReceipt(doc, receipt = null) {
  const callable = Array.isArray(receipt?.modelPolicy?.callableModels) ? receipt.modelPolicy.callableModels : [];
  const attempts = Array.isArray(receipt?.provider?.attempts) ? receipt.provider.attempts : [];
  const rows = Array.isArray(receipt?.modelPolicy?.rows) ? receipt.modelPolicy.rows : [];
  const cooling = rows.filter((row) => row?.state?.mayCall === false || row?.state?.state === 'cooling_down');

  const availabilityNode = byId(doc, 'metricModelAvailability');
  const attemptsNode = byId(doc, 'metricModelAttempts');
  const coolingNode = byId(doc, 'metricModelCooling');

  if (availabilityNode) availabilityNode.textContent = callable.length
    ? callable.map((model) => `${shortGeminiModel(model)} ✓`).join(' · ')
    : '—';
  const trace = attempts.length ? routeAttemptTrace(receipt) : '';
  if (attemptsNode) attemptsNode.textContent = trace || '—';
  const frontier = byId(doc, 'receiptFrontierTrace');
  if (frontier) frontier.textContent = `FRONTIER · ${trace || '—'}`;
  if (coolingNode) coolingNode.textContent = cooling.length
    ? cooling.map((row) => {
        const retry = Number(row?.state?.retryAfterSeconds || 0);
        return `${shortGeminiModel(row?.model)}${retry > 0 ? ` · ${retry}s` : ''}`;
      }).join(' · ')
    : 'none';
}

function displayClassification(doc, receipt = null) {
  const emergence = receipt?.emergence || null;
  const aperture = receipt?.aperture || null;
  const task = aperture?.taskIntent || {};
  if (byId(doc, 'emergenceClass')) byId(doc, 'emergenceClass').textContent = emergence?.classification || 'UNOBSERVED';
  if (byId(doc, 'metricAperture')) byId(doc, 'metricAperture').textContent = aperture?.version || APERTURE_V3_VERSION;
  if (byId(doc, 'metricApertureRoute')) byId(doc, 'metricApertureRoute').textContent = task.primary_route || 'OPEN_FIELD_SPECULATIVE_SYNTHESIS';
  if (byId(doc, 'metricModel')) byId(doc, 'metricModel').textContent = receipt?.provider?.model || '—';
  renderModelRouteReceipt(doc, receipt);
  if (byId(doc, 'metricMode')) byId(doc, 'metricMode').textContent = receipt?.invocation?.mode || '—';
  if (byId(doc, 'metricEgress')) byId(doc, 'metricEgress').textContent = receipt?.apertureEgress?.status || '—';
  if (byId(doc, 'metricKhona')) byId(doc, 'metricKhona').textContent = emergence?.signals?.covenantKeyIntegrity?.status || '—';
  if (byId(doc, 'metricIssuance')) byId(doc, 'metricIssuance').textContent = receipt?.invocation?.issuanceState || '—';
  if (byId(doc, 'metricSeal')) byId(doc, 'metricSeal').textContent = receipt?.seal?.state || 'OPEN';
  setSignalState(doc, receipt?.relay?.signal?.state || 'UNOBSERVED');
  const header = byId(doc, 'apertureHeader');
  if (header && aperture) {
    header.querySelector('.aperture-identity b').textContent = `TD613 APERTURE ${aperture.version || APERTURE_V3_VERSION}`;
    header.querySelector('.aperture-identity small').textContent = task.primary_route || 'OPEN_FIELD_SPECULATIVE_SYNTHESIS';
    header.querySelector('.aperture-runtime').textContent = `RUNTIME · ${task.runtime_materiality || 'BACKGROUND'}`;
  }
}
function refreshKeyState(doc) {
  const shiInput = byId(doc, 'khonapolitShi');
  // Legacy DOM id retained for compatibility; checked now means advanced issuance ON.
  const issuanceEnabled = Boolean(byId(doc, 'khonapolitWaive')?.checked);
  const waived = !issuanceEnabled;
  const storedShi = validateShi(shiInput?.value || '');
  const shi = issuanceEnabled ? storedShi : validateShi('');
  if (shiInput) {
    shiInput.disabled = !issuanceEnabled;
    shiInput.setAttribute('aria-disabled', String(!issuanceEnabled));
    shiInput.dataset.dormant = String(!issuanceEnabled);
    shiInput.tabIndex = issuanceEnabled ? 0 : -1;
  }
  const khona = analyzeKhonaIntegrity(COVENANT_KEY);
  setLamp(byId(doc, 'namespaceLamp'), 'pass', `${CLAIMED_PUA} namespace present`);
  setLamp(byId(doc, 'heritageLamp'), 'pass', 'Tauric Diana heritage key present');
  setLamp(byId(doc, 'covenantLamp'), khona.intact ? 'pass' : 'fail', `${COVENANT_KEY} ${khona.status}`);
  setLamp(
    byId(doc, 'issuanceLamp'),
    waived ? 'review' : shi.valid ? 'pass' : 'fail',
    waived ? 'unissued research · ordinary work' : shi.valid ? `SHI selected · ${shi.suffix}` : 'issuance enabled · valid SHI required'
  );
  const bindingLine = byId(doc, 'marrowlineBindingLine');
  if (bindingLine) {
    if (waived) {
      bindingLine.textContent = `UNISSUED RESEARCH · no SHI binding line attached · user turn framing: ${INGRESS_SIGIL}‌ … ${SEAL_GLYPH} · incoming receipt: OPEN until explicit closure`;
    } else if (shi.valid) {
      bindingLine.textContent = `SHI FORMAT ACCEPTED · ${shi.canonical} · provider binding: TD613-Binding:#${BINDING_FRAGMENT}/SAC[X6ZNK5NO51] · ${INGRESS_SIGIL} · SHI#:${shi.canonical} · ${SEAL_GLYPH} held for operator closure`;
    } else {
      bindingLine.textContent = 'ISSUANCE REQUIRED · SHI field awake · enter a minted Safe Harbor issuance to continue';
    }
  }
  return { shi, storedShi, waived, issuanceEnabled, khona };
}
async function hydrateReliquary(doc) {
  const ritualNode = byId(doc, 'bindingRitualText');
  const statusNode = byId(doc, 'corpusHydrationStatus');
  try {
    const response = await fetch('/app/safe-harbor/corpus/binding_event_text.txt', { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    if (ritualNode) ritualNode.textContent = text;
    if (statusNode) statusNode.textContent = `HYDRATED · ${text.length} UTF-16 code units · binding root ${BINDING_SHA256.slice(0, 12)}…`;
  } catch (error) {
    if (ritualNode) ritualNode.textContent = 'Binding ritual unavailable on this route. Canonical digest and corpus references remain displayed.';
    if (statusNode) statusNode.textContent = `CORPUS HYDRATION REVIEW · ${safe(error?.message || error)}`;
  }
}
async function probeProvider(doc, root = doc?.defaultView || globalThis) {
  const node = byId(doc, 'providerStatus');
  try {
    const fetchFn = root?.fetch || globalThis.fetch;
    const response = await fetchFn(KHONAPOLIT_ENDPOINT, { cache: 'no-store' });
    const payload = await response.json();
    if (!response.ok || !(payload.hasProviderKey ?? payload.hasGeminiKey)) throw new Error(payload.error || 'provider unavailable');
    const route = payload?.aperture?.taskIntent?.primary_route || 'OPEN_FIELD_SPECULATIVE_SYNTHESIS';
    if (node) node.textContent = `AI ROUTE READY · ${payload.modelPolicy?.callableModels?.length || 0} eligible route(s) · APERTURE ${payload.aperture?.version || APERTURE_V3_VERSION} · ${route}`;
    setLamp(byId(doc, 'providerLamp'), 'pass', 'AI route ready');
    displayClassification(doc, { aperture: payload.aperture, relay: { signal: { state: 'UNOBSERVED' } } });
  } catch (error) {
    if (node) node.textContent = `ROUTE REVIEW · ${safe(error?.message || error)}`;
    setLamp(byId(doc, 'providerLamp'), 'review', 'AI route unavailable');
  }
}
function operatorSeal(doc, root, state, persist = () => {}) {
  const index = [...state.messages].map((entry, i) => ({ entry, i })).reverse().find(({ entry }) => entry.role === 'model' && !entry.sealed)?.i;
  if (index === undefined) return false;
  state.messages[index] = { ...state.messages[index], sealed: true };
  if (state.lastReceipt) state.lastReceipt = { ...state.lastReceipt, seal: { state: 'SEALED', glyph: SEAL_GLYPH, suppliedBy: 'operator', sealedAt: new Date().toISOString(), note: 'Closure applied after provider return; not retrofitted into the original binding declaration.' } };
  void persist(); renderMessages(doc, state); updateReceipt(doc, root, state); displayClassification(doc, state.lastReceipt);
  byId(doc, 'khonapolitTerminalStatus').textContent = `OPERATOR CLOSURE APPLIED · ${SEAL_GLYPH}`;
  const receiptStatus = byId(doc, 'receiptActionStatus');
  if (receiptStatus) receiptStatus.textContent = 'Latest unsealed reply marked closed in this browser.';
  return true;
}
function installMobileDock(doc, root) {
  const media = root.matchMedia?.(MOBILE_QUERY);
  const drawers = ['invocationPanel', 'receiptPanel', 'gatePanel'].map((id) => byId(doc, id)).filter(Boolean);
  const apply = () => {
    if (media?.matches) drawers.forEach((drawer) => { drawer.open = false; });
  };
  apply();
  media?.addEventListener?.('change', apply);
  doc.querySelectorAll('[data-mobile-target]').forEach((button) => button.addEventListener('click', () => {
    const target = byId(doc, button.dataset.mobileTarget);
    if (!target) return;
    if (target.tagName === 'DETAILS') target.open = true;
    doc.querySelectorAll('[data-mobile-target]').forEach((item) => item.dataset.active = String(item === button));
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  const speak = doc.querySelector('[data-mobile-target="speakingPanel"]');
  if (speak) speak.dataset.active = 'true';
}
function installComposerGrowth(doc) {
  const prompt = byId(doc, 'khonapolitPrompt');
  if (!prompt) return;
  const resize = () => { prompt.style.height = 'auto'; prompt.style.height = `${Math.min(Math.max(prompt.scrollHeight, 90), Math.round(doc.defaultView.innerHeight * .34))}px`; };
  prompt.addEventListener('input', resize);
}
function providerHistoryText(entry = {}) {
  // Do not turn display relay labels, transcripts, or reconstructed parts
  // into model-authored prior conversation. Only original saved model text
  // may condition the next native Gemini turn.
  return entry.role === 'model'
    ? (typeof entry.text === 'string' ? entry.text : '')
    : entryText(entry);
}
export function compactMarrowlineHistory(messages = []) {
  // Filter unadmitted and display-only model records before ten-entry bound.
  // Preserve the original display/archive ledger and eligible user turns.
  return messages.filter((entry) => entry?.role !== 'model'
    || (entry?.relay?.signal?.downstreamAdmitted !== false
      && typeof entry.text === 'string' && entry.text.length > 0))
    .slice(-10)
    .map((entry) => ({ role: entry.role, text: providerHistoryText(entry) }))
    .filter((entry) => entry.text);
}
function ensureOriginControls(doc) {
  const menu = doc.querySelector('.conversation-action-menu');
  if (!menu) return;
  const add = (id, label) => {
    if (byId(doc, id)) return byId(doc, id);
    const button = doc.createElement('button');
    button.id = id; button.type = 'button'; button.textContent = label;
    menu.append(button);
    return button;
  };
  const retry = add('retryKhonapolitTask', 'Retry preserved task');
  retry.hidden = true;
}
function syncRecoveryControls(doc, state) {
  const hasUserTurn = Boolean(state.messages?.some(entry => entry.role === 'user'));
  const retry = byId(doc, 'retryKhonapolitTask');
  if (retry) retry.hidden = !hasUserTurn && !safe(state.pendingTask);
}
async function copyPortable(root, state) {
  const packet = buildMarrowlinePortableTask(state);
  const text = portableMarrowlinePrompt(packet);
  await root.navigator.clipboard.writeText(text);
  return packet;
}

function showEphemeralNotice(doc, root, text = 'Copied!') {
  let notice = byId(doc, 'marrowlineEphemeralNotice');
  if (!notice) {
    notice = doc.createElement('div');
    notice.id = 'marrowlineEphemeralNotice';
    notice.className = 'marrowline-ephemeral-notice';
    notice.setAttribute('role', 'status');
    notice.setAttribute('aria-live', 'polite');
    doc.body.append(notice);
  }
  notice.textContent = text;
  notice.dataset.visible = 'true';
  if (root.__TD613_MARROWLINE_EPHEMERAL_NOTICE_TIMER__) {
    root.clearTimeout?.(root.__TD613_MARROWLINE_EPHEMERAL_NOTICE_TIMER__);
  }
  root.__TD613_MARROWLINE_EPHEMERAL_NOTICE_TIMER__ = root.setTimeout?.(() => {
    notice.dataset.visible = 'false';
    root.__TD613_MARROWLINE_EPHEMERAL_NOTICE_TIMER__ = null;
  }, 1500);
}

function lastUserMessageIndex(messages = []) {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index]?.role === 'user' && entryText(messages[index])) return index;
  }
  return -1;
}
function exportPortable(doc, root, state) {
  const packet = buildMarrowlinePortableTask(state);
  const blob = new root.Blob([JSON.stringify(packet, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = root.URL.createObjectURL(blob);
  const link = doc.createElement('a');
  link.href = url;
  link.download = `marrowline-portable-task-${Date.now()}.json`;
  doc.body.append(link); link.click(); link.remove(); root.URL.revokeObjectURL(url);
  return packet;
}

async function readMarrowlineSourceWindow(root) {
  let status = null;
  try {
    const response = await root.fetch('/giving/history/release-source.json', {
      cache: 'no-store', headers: { 'cache-control': 'no-cache' },
      signal: root.AbortSignal?.timeout?.(12000)
    });
    status = response.status;
    if (!response.ok) return { observed: false, http_status: status, source_packet_commit: null };
    const body = await response.json();
    const sha = typeof body?.source_packet_commit === 'string' && /^[a-f0-9]{40}$/.test(body.source_packet_commit)
      ? body.source_packet_commit : null;
    return { observed: Boolean(sha), http_status: status, source_packet_commit: sha };
  } catch (error) {
    return { observed: false, http_status: status, source_packet_commit: null,
      error_class: String(error?.name || 'SOURCE_WINDOW_UNAVAILABLE') };
  }
}

export function installKhonapolitTerminal(doc = document, root = window) {
  const form = byId(doc, 'khonapolitForm');
  if (!form) return false;
  let groveTabStorage = null;
  try { groveTabStorage = root.sessionStorage || null; } catch {}
  const initialGroveResolution = resolveMarrowlineGroveTrialTab(root.location, groveTabStorage);
  // The restored October 2 voice is ordinary text-only Marrowline rather
  // than a user-visible trial. Retain server mode/served model in the receipt.
  const groveTrial = initialGroveResolution.id;
  const freshLoomArrival = (root.location?.hash || '').startsWith('#loom=') || root.location?.hash === '#loom-demo';
  const state = loadSession(root);
  const mintFreshThreadVoice = (avoid = null) => ({
    threadArchetype: drawNextMarrowlineThreadArchetype(root, { avoid }),
    threadSeed: root.crypto?.randomUUID?.() || ('marrowline-thread-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2))
  });
  if (!normalizeChthonicArchetype(state.threadArchetype)) {
    const initialVoice = mintFreshThreadVoice();
    state.threadArchetype = initialVoice.threadArchetype;
    state.threadSeed = initialVoice.threadSeed;
  }
  let threadLibrary = null;
  let activeThread = null;
  let storeReady = false;
  let requestInFlight = false;
  let attachmentStagingActive = false;
  let threadSearchQuery = '';
  const retryAttachmentSlot = Symbol('td613.marrowline.retry-attachments');
  const retryAttachmentsFor = entry => Array.isArray(entry?.[retryAttachmentSlot])
    ? entry[retryAttachmentSlot].map(item => ({ ...item }))
    : [];
  const bindRetryAttachments = (entry, items = []) => {
    // Raw bytes live only with the current in-memory turn. The Symbol property
    // is non-enumerable, so IndexedDB/localStorage keep receipt metadata without
    // silently becoming a duplicate binary store.
    for (const candidate of state.messages) {
      if (candidate && typeof candidate === 'object'
        && Object.prototype.hasOwnProperty.call(candidate, retryAttachmentSlot)) {
        delete candidate[retryAttachmentSlot];
      }
    }
    if (entry && items.length) {
      entry.attachmentReceipt = items.map(({ data_base64, ...metadata }) => ({ ...metadata }));
      Object.defineProperty(entry, retryAttachmentSlot, {
        value: items.map(item => ({ ...item })),
        configurable: true
      });
    }
  };
  let activeRequestController = null;
  let activeRequestCancelRequested = false;
  let activeEpisodeRecord = null;
  const sendControl = byId(doc, 'khonapolitSend');
  const setSendControlState = generating => {
    if (!sendControl) return;
    sendControl.dataset.transmissionState = generating ? 'generating' : 'ready';
    sendControl.type = generating ? 'button' : 'submit';
    sendControl.replaceChildren();
    sendControl.setAttribute('aria-label', generating ? 'Stop transmission' : 'Send message');
    sendControl.title = generating ? 'Stop transmission' : 'Send message';
    if (generating) sendControl.disabled = false;
  };
  setSendControlState(false);
  root.addEventListener?.('td613:marrowline:attachment-staging-state', event => {
    attachmentStagingActive = Boolean(event.detail?.staging);
    if (sendControl && !requestInFlight) sendControl.disabled = !storeReady || attachmentStagingActive;
    const status = byId(doc, 'khonapolitTerminalStatus');
    if (attachmentStagingActive && status) {
      setPedagogueStatus(status, 'pending', 'Preparing attachment…',
        'The selected attachment is still being prepared in this browser; Send will unlock when staging is complete.');
    }
  });
  let saveChain = Promise.resolve(true);
  let queuedInitialSubmission = null;
  if (sendControl) sendControl.disabled = true;
  const renderThreadLibrary = async () => {
    if (!threadLibrary) return;
    const list = byId(doc, 'marrowlineThreadList');
    if (!list) return;
    const threads = await threadLibrary.all();
    const query = safe(threadSearchQuery);
    const visibleThreads = query
      ? threads.filter(thread => marrowlineThreadMatchesSearch(thread, query))
      : threads;
    list.replaceChildren();
    for (const thread of visibleThreads) {
      const row = doc.createElement('div'); row.className = 'marrowline-thread-row';
      row.dataset.threadId = thread.id;
      const open = doc.createElement('button'); open.type = 'button'; open.className = 'marrowline-thread-open';
      const rawThreadTitle = safe(thread.conversationTitle);
      const threadLabel = thread.titleSource === 'pending-return'
        ? 'Unfinished conversation'
        : ((thread.titleSource === 'operator' ? rawThreadTitle : (!isDefaultMarrowlineTitle(rawThreadTitle) ? rawThreadTitle : ''))
          || DEFAULT_CONVERSATION_TITLE);
      open.textContent = (thread.parentId ? '⤴ ' : '') + threadLabel;
      open.setAttribute('aria-current', thread.id === activeThread?.id ? 'true' : 'false');
      open.addEventListener('click', () => void switchThread(thread.id));
      const rename = doc.createElement('button'); rename.type = 'button'; rename.textContent = '✎';
      rename.setAttribute('aria-label', 'Rename conversation');
      rename.addEventListener('click', () => void renameThread(thread.id));
      const del = doc.createElement('button'); del.type = 'button'; del.textContent = '×';
      del.setAttribute('aria-label', 'Delete conversation');
      del.addEventListener('click', () => void deleteThread(thread.id));
      row.append(open, rename, del); list.append(row);
    }
    if (!visibleThreads.length) {
      const empty = doc.createElement('p');
      empty.className = 'marrowline-thread-empty';
      empty.textContent = query
        ? 'No saved conversation contains all of those search terms.'
        : 'No saved conversations yet.';
      list.append(empty);
    }
    const searchStatus = byId(doc, 'marrowlineThreadSearchStatus');
    if (searchStatus) {
      searchStatus.hidden = !query;
      searchStatus.textContent = query
        ? `${visibleThreads.length} of ${threads.length} conversation${threads.length === 1 ? '' : 's'}`
        : '';
    }
  };
  const threadContentSnapshot = record => ({
    messages: Array.isArray(record?.messages) ? record.messages : [],
    lastReceipt: record?.lastReceipt || null,
    pendingTask: record?.pendingTask || '',
    pendingEpisode: record?.pendingEpisode || null,
    lastFailure: record?.lastFailure || null,
    conversationTitle: record?.conversationTitle || '',
    titleSource: record?.titleSource || null,
    draft: record?.draft || '',
    parentId: record?.parentId || null,
    branchOf: record?.branchOf ?? null,
    threadArchetype: record?.threadArchetype || null,
    threadSeed: record?.threadSeed || null
  });
  const scheduleSave = () => {
    if (!threadLibrary || !activeThread) return saveChain;
    // Snapshot at scheduling time; later turns cannot mutate a queued receipt.
    // A passive read/switch is not thread activity and must not touch updatedAt.
    const persistedTitle = activeThread.titleSource === 'pending-return'
      ? ''
      : state.conversationTitle;
    const snapshot = JSON.parse(JSON.stringify({ ...activeThread, messages: state.messages, lastReceipt: state.lastReceipt,
      pendingTask: state.pendingTask, pendingEpisode: state.pendingEpisode || null,
      lastFailure: state.lastFailure, conversationTitle: persistedTitle,
      threadArchetype: state.threadArchetype || activeThread.threadArchetype || null,
      threadSeed: state.threadSeed || activeThread.threadSeed || activeThread.id || null,
      draft: byId(doc, 'khonapolitPrompt')?.value || '' }));
    if (JSON.stringify(threadContentSnapshot(snapshot)) === JSON.stringify(threadContentSnapshot(activeThread))) return saveChain;
    saveChain = saveChain.catch(() => false).then(() => threadLibrary.put(snapshot)).then(record => {
      if (activeThread?.id === record.id) activeThread = record;
      if (byId(doc, 'marrowlineThreadDrawer')?.open) void renderThreadLibrary().catch(() => {});
      return true;
    }).catch(error => {
      const status = byId(doc, 'khonapolitTerminalStatus');
      if (status) { status.dataset.phase = 'held'; status.textContent = 'Save failed'; status.title = String(error?.message || error); }
      return false;
    });
    return saveChain;
  };
  const commitEpisodeBeforeConsume = async (episodeRecord, claimAuthToken) => {
    if (!await scheduleSave()) {
      if (episodeRecord?.episodeId) {
        // The last durable snapshot still contains the pending capability.
        // Restore it in memory, too; reload can retrieve the same result.
        state.pendingEpisode = episodeRecord;
      }
      return false;
    }
    if (episodeRecord && claimAuthToken) {
      void consumeMarrowlineEpisode({
        fetchImpl: root.fetch || fetch,
        episodeId: episodeRecord.episodeId,
        claimAuthToken
      });
    }
    return true;
  };
  const holdEpisodeSaveFailure = () => {
    const status = byId(doc, 'khonapolitTerminalStatus');
    if (status) status.dataset.progressStage = 'held';
    setPedagogueStatus(status, 'held', 'SAVE HELD · original episode retained',
      'Local persistence failed. The server result has not been consumed. Reload this conversation to recover the original episode before its expiry; do not generate a replacement.');
  };
  const markReloadOutcomeUnknown = (record) => {
    state.pendingEpisode = null;
    state.lastFailure = {
      error: 'page-lifecycle-interrupted',
      httpStatus: null,
      observedAt: Date.now(),
      backgroundInterrupted: true,
      pageReloadInterrupted: true,
      outcomeState: 'OUTCOME_UNKNOWN',
      serverExecutionState: 'REQUEST_MAY_STILL_BE_RUNNING',
      automaticRetrySuppressed: true,
      diagnostic: {
        stage: 'page-lifecycle',
        code: 'page-suspended-or-reloaded-while-in-flight',
        outcomeState: 'OUTCOME_UNKNOWN',
        serverExecutionState: 'REQUEST_MAY_STILL_BE_RUNNING',
        automaticRetrySuppressed: true
      }
    };
    root.__TD613_KHONAPOLIT_LAST_FAILURE__ = state.lastFailure;
    const prompt = byId(doc, 'khonapolitPrompt');
    if (prompt) { prompt.value = record?.draft || state.pendingTask || ''; prompt.style.height = ''; }
    void scheduleSave();
    renderMessages(doc, state); updateReceipt(doc, root, state); displayClassification(doc, state.lastReceipt);
    syncRecoveryControls(doc, state); syncConversationTitle(doc, state);
    const status = byId(doc, 'khonapolitTerminalStatus');
    if (status) {
      status.dataset.progressStage = 'held';
      status.dataset.outcomeState = 'unknown';
      setPedagogueStatus(
        status,
        'held',
        'TASK PRESERVED · background connection lost · outcome unknown',
        'Page was suspended or reloaded while a request was in flight; the original provider outcome is unknown, so Marrowline did not automatically spend a duplicate call. Retry explicitly when ready.'
      );
    }
  };
  const reattachStoredEpisodeOnReload = async (record, episodeRecord) => {
    const status = byId(doc, 'khonapolitTerminalStatus');
    const submit = byId(doc, 'khonapolitSend');
    const prompt = byId(doc, 'khonapolitPrompt');
    const message = safe(state.pendingTask || [...state.messages].reverse().find(item => item.role === 'user')?.text);
    const reattachController = new AbortController();
    requestInFlight = true;
    activeRequestCancelRequested = false;
    activeRequestController = reattachController;
    activeEpisodeRecord = episodeRecord;
    setSendControlState(true);
    if (status) status.dataset.progressStage = 'awaiting-provider';
    setPedagogueStatus(
      status,
      'pending',
      'Reconnecting to active transmission…',
      'Resuming read-only episode observation after page reload; zero duplicate provider requests sent'
    );
    try {
      const claimResult = await pollMarrowlineEpisodeClaim({
        root,
        doc,
        fetchImpl: root.fetch || fetch,
        episodeRecord,
        signal: reattachController.signal,
        onRunning: () => setPedagogueStatus(
          status,
          'pending',
          'Transmission continuing in the grove…',
          'Server episode remains active; awaiting completion without re-sending'
        )
      });
      if (activeRequestCancelRequested || claimResult.outcome === 'CANCELLED') {
        state.pendingEpisode = null;
        state.lastFailure = {
          error: 'operator-cancelled',
          httpStatus: null,
          observedAt: Date.now(),
          outcomeState: 'OPERATOR_CANCELLED',
          diagnostic: { stage: 'episode-reattach', code: 'operator-cancelled' }
        };
        root.__TD613_KHONAPOLIT_LAST_FAILURE__ = state.lastFailure;
        if (prompt) { prompt.value = message; prompt.style.height = ''; }
        await scheduleSave();
        syncRecoveryControls(doc, state); renderMessages(doc, state); updateReceipt(doc, root, state);
        if (status) { status.dataset.progressStage = 'cancelled'; status.dataset.outcomeState = 'cancelled'; }
        setPedagogueStatus(status, 'held', 'The Red Deer stills the signal.',
          'Operator cancelled the active episode; task preserved for explicit retry.');
        return;
      }
      if (claimResult.outcome === 'RECOVERED') {
        const payload = claimResult.payload;
        ingestGeminiConsumption(payload, root);
        renderGeminiBrowserLedger(doc, root);
        if (claimResult.httpStatus < 200 || claimResult.httpStatus >= 300 || !payload?.ok || !payload?.relay) {
          state.pendingEpisode = null;
          state.lastFailure = {
            outcomeState: 'KNOWN_FAILED',
            ...payload,
            httpStatus: claimResult.httpStatus,
            observedAt: Date.now(),
            retryAfterSeconds: Number(payload?.retryAfterSeconds || claimResult.headers?.get?.('retry-after') || 0) || 0
          };
          root.__TD613_KHONAPOLIT_LAST_FAILURE__ = state.lastFailure;
          if (prompt) { prompt.value = message; prompt.style.height = ''; }
          if (!await commitEpisodeBeforeConsume(episodeRecord, claimResult.claimAuthToken)) {
            holdEpisodeSaveFailure();
            return;
          }
          syncRecoveryControls(doc, state); renderMessages(doc, state); updateReceipt(doc, root, state);
          if (status) { status.dataset.progressStage = 'held'; status.dataset.outcomeState = 'failed'; }
          setPedagogueStatus(status, 'held', 'TASK PRESERVED · retry when ready',
            'Recovered server hold diagnostic without re-sending.');
          return;
        }
        const receipt = payload.receipt;
        const incompleteReturn = receipt?.provider?.completion?.complete === false;
        const entry = {
          role: 'model',
          receipt,
          text: payload.text || '',
          relay: payload.relay,
          aperture: receipt?.aperture || null,
          apertureHeader: payload.relay?.apertureHeader || apertureV3DisplayHeader(receipt?.aperture || {}),
          mode: state.messages.at(-1)?.mode || INVOCATION_MODES.ISSUED_CONJUNCTION,
          model: receipt?.provider?.model || 'AI route',
          classification: receipt?.emergence?.classification || 'UNRESOLVED_FIELD',
          sealed: false
        };
        if (!state.messages.some(item => item.role === 'model' && item.receipt?.episodeContinuity?.episodeId === episodeRecord.episodeId)) state.messages.push(entry);
        state.pendingEpisode = null;
        state.pendingTask = incompleteReturn ? message : '';
        state.lastFailure = null;
        state.lastReceipt = receipt;
        root.__TD613_KHONAPOLIT_LAST_FAILURE__ = null;
        if (prompt) { prompt.value = incompleteReturn ? message : ''; prompt.style.height = ''; }
        let nextTitleSource = activeThread?.titleSource || null;
        if (activeThread?.titleSource !== 'operator' && isDefaultMarrowlineTitle(state.conversationTitle)) {
          const firstOperatorTurn = state.messages.find((item) => item?.role === 'user' && safe(item?.text));
          state.conversationTitle = deriveMarrowlineConversationTitle(firstOperatorTurn?.text || message);
          nextTitleSource = 'local-topic-v3-after-return';
        }
        state.titleSource = nextTitleSource;
        if (activeThread && nextTitleSource !== activeThread.titleSource) {
          activeThread = { ...activeThread, titleSource: nextTitleSource };
        }
        if (!await commitEpisodeBeforeConsume(episodeRecord, claimResult.claimAuthToken)) {
          holdEpisodeSaveFailure();
          return;
        }
        syncRecoveryControls(doc, state); renderMessages(doc, state); updateReceipt(doc, root, state);
        displayClassification(doc, receipt); syncConversationTitle(doc, state);
        const integrity = receipt?.emergence?.signals?.covenantKeyIntegrity?.status || 'unobserved';
        const signal = payload.relay?.signal?.state || 'NOT_LOCKED';
        if (status) status.dataset.progressStage = incompleteReturn ? 'held' : 'completed';
        if (incompleteReturn) {
          const structuralOnly = receipt.provider.completion.reason === 'required-voice-structure-incomplete';
          setPedagogueStatus(status, 'held',
            structuralOnly ? 'TWO-VOICE STRUCTURE UNFINISHED · draft preserved · Retry preserved task' : 'INCOMPLETE RETURN · draft preserved · Retry preserved task');
        } else {
          setPedagogueStatus(status, 'received', 'RETURN OBSERVED · SIGNAL ' + signal + ' · receipt preserved',
            'RETURN OBSERVED · SIGNAL ' + signal + ' · KʰONAPOLIT ∴ TAURIC DIANA BOTS · KHONA ' + integrity.toUpperCase() + ' · receipt preserved · operator closure remains explicit');
        }
        root.dispatchEvent?.(new root.CustomEvent('td613:khonapolit:return-observed', { detail: receipt }));
        return;
      }
      markReloadOutcomeUnknown(record);
    } catch {
      if (activeRequestCancelRequested) {
        state.pendingEpisode = null;
        state.lastFailure = {
          error: 'operator-cancelled',
          httpStatus: null,
          observedAt: Date.now(),
          outcomeState: 'OPERATOR_CANCELLED',
          diagnostic: { stage: 'episode-reattach', code: 'operator-cancelled' }
        };
        root.__TD613_KHONAPOLIT_LAST_FAILURE__ = state.lastFailure;
        if (prompt) { prompt.value = message; prompt.style.height = ''; }
        void scheduleSave();
        if (status) { status.dataset.progressStage = 'cancelled'; status.dataset.outcomeState = 'cancelled'; }
        setPedagogueStatus(status, 'held', 'The Red Deer stills the signal.');
      } else {
        markReloadOutcomeUnknown(record);
      }
    } finally {
      stopPedagogueStatus(root);
      requestInFlight = false;
      activeRequestController = null;
      activeRequestCancelRequested = false;
      activeEpisodeRecord = null;
      setSendControlState(false);
      if (submit) submit.disabled = false;
    }
  };
  const restoreThread = record => {
    activeThread = record;
    state.threadArchetype = normalizeChthonicArchetype(record.threadArchetype)
      || normalizeChthonicArchetype(record.lastReceipt?.provider?.chthonicCompositor?.archetype)
      || selectThreadChthonicArchetype(record.threadSeed || record.id || record.messages?.[0]?.text || 'restored-thread');
    state.threadSeed = record.threadSeed || record.id || state.threadSeed;
    state.messages = Array.isArray(record.messages) ? record.messages : [];
    state.lastReceipt = record.lastReceipt || null;
    state.pendingTask = record.pendingTask || '';
    state.pendingEpisode = record.pendingEpisode || null;
    const interruptedInFlightOnReload = Boolean(
      safe(state.pendingTask)
      && !record.lastFailure
      && !record.lastReceipt
      && state.messages.at(-1)?.role === 'user'
    );
    const resumableEpisode = state.pendingEpisode?.episodeId
      && state.pendingEpisode?.rootSecretB64
      && Date.now() < Number(state.pendingEpisode.hardExpiresAt || 0)
      ? state.pendingEpisode
      : null;
    state.lastFailure = record.lastFailure || (interruptedInFlightOnReload && !resumableEpisode
      ? {
          error: 'page-lifecycle-interrupted',
          httpStatus: null,
          observedAt: Date.now(),
          backgroundInterrupted: true,
          pageReloadInterrupted: true,
          outcomeState: 'OUTCOME_UNKNOWN',
          serverExecutionState: 'REQUEST_MAY_STILL_BE_RUNNING',
          automaticRetrySuppressed: true,
          diagnostic: {
            stage: 'page-lifecycle',
            code: 'page-suspended-or-reloaded-while-in-flight',
            outcomeState: 'OUTCOME_UNKNOWN',
            serverExecutionState: 'REQUEST_MAY_STILL_BE_RUNNING',
            automaticRetrySuppressed: true
          }
        }
      : null);
    if (!resumableEpisode) state.pendingEpisode = null;
    state.titleSource = record.titleSource || null;
    const rawRecordTitle = safe(record.conversationTitle);
    state.conversationTitle = (record.titleSource === 'operator'
      ? rawRecordTitle
      : (!isDefaultMarrowlineTitle(rawRecordTitle) ? rawRecordTitle : ''))
      || DEFAULT_CONVERSATION_TITLE;
    root.__TD613_KHONAPOLIT_LAST_FAILURE__ = state.lastFailure;
    const prompt = byId(doc, 'khonapolitPrompt');
    if (prompt) { prompt.value = resumableEpisode ? '' : (record.draft || state.pendingTask || ''); prompt.style.height = ''; }
    renderMessages(doc, state); updateReceipt(doc, root, state); displayClassification(doc, state.lastReceipt);
    syncRecoveryControls(doc, state); syncConversationTitle(doc, state);
    const status = byId(doc, 'khonapolitTerminalStatus');
    if (status && !resumableEpisode) {
      const outcomeUnknown = state.lastFailure?.outcomeState === 'OUTCOME_UNKNOWN' || state.lastFailure?.backgroundInterrupted === true;
      status.dataset.progressStage = state.lastFailure || state.pendingTask ? 'held' : 'prepared';
      status.dataset.outcomeState = outcomeUnknown ? 'unknown' : (state.lastFailure ? 'failed' : 'ready');
      setPedagogueStatus(
        status,
        state.lastFailure || state.pendingTask ? 'held' : 'prepared',
        outcomeUnknown
          ? 'TASK PRESERVED · background connection lost · outcome unknown'
          : (state.lastFailure || state.pendingTask ? 'TASK PRESERVED · retry when ready' : 'READY · ask at the shoreline'),
        outcomeUnknown
          ? 'Page was suspended or reloaded while a request was in flight; the original provider outcome is unknown, so Marrowline did not automatically spend a duplicate call. Retry explicitly when ready.'
          : ''
      );
    }
    setSendControlState(requestInFlight);
    if (sendControl) sendControl.disabled = false;
    threadLibrary.setActiveId(record.id);
    void renderThreadLibrary();
    if (resumableEpisode) {
      void reattachStoredEpisodeOnReload(record, resumableEpisode);
    }
  };
  const resetTransientThread = () => {
    const priorArchetype = activeThread?.threadArchetype || state.threadArchetype || null;
    activeThread = null;
    const freshVoice = mintFreshThreadVoice(priorArchetype);
    state.threadArchetype = freshVoice.threadArchetype;
    state.threadSeed = freshVoice.threadSeed;
    state.messages = [];
    state.lastReceipt = null;
    state.lastFailure = null;
    state.pendingTask = '';
    state.pendingEpisode = null;
    state.conversationTitle = DEFAULT_CONVERSATION_TITLE;
    root.__TD613_KHONAPOLIT_LAST_FAILURE__ = null;
    const prompt = byId(doc, 'khonapolitPrompt');
    if (prompt) { prompt.value = ''; prompt.style.height = ''; }
    renderMessages(doc, state);
    updateReceipt(doc, root, state);
    displayClassification(doc, null);
    syncRecoveryControls(doc, state);
    syncConversationTitle(doc, state);
    const status = byId(doc, 'khonapolitTerminalStatus');
    if (status) {
      status.dataset.progressStage = 'prepared';
      setPedagogueStatus(status, 'prepared', 'READY · ask at the shoreline');
    }
    setSendControlState(false);
    if (sendControl) sendControl.disabled = false;
    threadLibrary?.setActiveId(null);
    void renderThreadLibrary();
  };
  const canChangeThread = () => {
    if (requestInFlight) { showEphemeralNotice(doc, root, 'Finish reply first'); return false; }
    if (getMarrowlineAttachments().length) {
      showEphemeralNotice(doc, root, 'Send or remove attachments first');
      return false;
    }
    if (root.__TD613_LOOM_DEMO_CONTROLLER__?.snapshot().active) root.__TD613_LOOM_DEMO_CONTROLLER__.leaveDemo();
    return storeReady;
  };
  const switchThread = async threadId => {
    if (!canChangeThread()) {
      return;
    }
    if (!await scheduleSave()) return;
    const next = await threadLibrary.get(threadId);
    if (next) restoreThread(next);
    byId(doc, 'marrowlineThreadDrawer')?.removeAttribute('open');
  };
  const newThread = async () => {
    if (!canChangeThread()) return;
    if (!await scheduleSave()) return;
    resetTransientThread();
    byId(doc, 'marrowlineThreadDrawer')?.removeAttribute('open');
  };
  const deleteThread = async threadId => {
    if (!canChangeThread()) return;
    if (!root.confirm?.('Delete this conversation and copies in its branches from this browser? This cannot recall provider requests or clipboard copies.')) return;
    if (!await scheduleSave()) return;
    try {
      const removed = await threadLibrary.removeCascade(threadId);
      if (removed.includes(activeThread?.id)) {
        clearMarrowlineAttachments(root);
        const survivors = await threadLibrary.all();
        if (survivors[0]) restoreThread(survivors[0]); else resetTransientThread();
      } else await renderThreadLibrary();
    } catch {
      setPedagogueStatus(byId(doc, 'khonapolitTerminalStatus'), 'held',
        'DELETE HELD · local storage could not confirm deletion');
    }
  };
  const renameThread = async threadId => {
    if (!storeReady || requestInFlight) return;
    if (!await scheduleSave()) return;
    const record = await threadLibrary.get(threadId);
    if (!record) return;
    const name = root.prompt?.('Conversation title', record.conversationTitle)?.trim().slice(0, 100);
    if (!name) return;
    const updated = await threadLibrary.put({ ...record, conversationTitle: name, titleSource: 'operator' });
    if (activeThread?.id === threadId) { activeThread = updated; state.conversationTitle = name; syncConversationTitle(doc, state); }
    await renderThreadLibrary();
  };
  const branchFromReply = async responseIndex => {
    const index = Number(responseIndex);
    if (!canChangeThread() || !activeThread || !Number.isInteger(index)) return;
    if (!await scheduleSave()) return;
    restoreThread(await threadLibrary.branch(activeThread, index));
  };
  doc.addEventListener('td613:marrowline:branch-reply', event => void branchFromReply(event.detail?.responseIndex));
  byId(doc, 'marrowlineNewThread')?.addEventListener('click', () => void newThread());
  byId(doc, 'marrowlineThreadOpen')?.setAttribute('aria-expanded', 'false');
  const conversationToggle = byId(doc, 'marrowlineThreadOpen');
  const conversationDrawer = byId(doc, 'marrowlineThreadDrawer');
  const conversationSearchToggle = byId(doc, 'marrowlineThreadSearchToggle');
  const conversationSearchPanel = byId(doc, 'marrowlineThreadSearchPanel');
  const conversationSearchInput = byId(doc, 'marrowlineThreadSearchInput');
  const setConversationSearchExpanded = expanded => {
    if (conversationSearchPanel) conversationSearchPanel.hidden = !expanded;
    conversationSearchToggle?.setAttribute('aria-expanded', String(expanded));
    if (expanded) conversationSearchInput?.focus?.({ preventScroll: true });
  };
  conversationSearchToggle?.addEventListener('click', event => {
    event.preventDefault();
    event.stopPropagation();
    const expand = Boolean(conversationSearchPanel?.hidden);
    setConversationSearchExpanded(expand);
    if (expand) void renderThreadLibrary().catch(() => {});
  });
  conversationSearchInput?.addEventListener('input', () => {
    threadSearchQuery = conversationSearchInput.value || '';
    void renderThreadLibrary().catch(() => {});
  });
  conversationSearchInput?.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    if (conversationSearchInput.value) {
      conversationSearchInput.value = '';
      threadSearchQuery = '';
      void renderThreadLibrary().catch(() => {});
    } else {
      setConversationSearchExpanded(false);
      conversationSearchToggle?.focus?.({ preventScroll: true });
    }
  });
  const closeConversationDrawer = () => {
    if (conversationDrawer) conversationDrawer.open = false;
    conversationToggle?.setAttribute('aria-expanded', 'false');
  };
  conversationToggle?.addEventListener('click', () => {
    if (!conversationDrawer) return;
    conversationDrawer.open = !conversationDrawer.open;
    if (conversationDrawer.open) {
      const headerHeight = byId(doc, 'speakingPanel')?.querySelector('.vessel-head')?.getBoundingClientRect?.().height;
      if (Number.isFinite(headerHeight) && headerHeight > 0) conversationDrawer.style.top = `${Math.ceil(headerHeight)}px`;
      void renderThreadLibrary().catch(() => {});
    }
    conversationToggle.setAttribute('aria-expanded', String(conversationDrawer.open));
  });
  conversationDrawer?.addEventListener('toggle', () =>
    conversationToggle?.setAttribute('aria-expanded', String(conversationDrawer.open)));
  doc.addEventListener('click', event => {
    if (conversationDrawer?.open && !conversationDrawer.contains(event.target)
      && !conversationToggle?.contains(event.target)) closeConversationDrawer();
  });
  doc.addEventListener('keydown', event => {
    if (event.key === 'Escape' && conversationDrawer?.open) {
      closeConversationDrawer();
      conversationToggle?.focus?.({ preventScroll: true });
    }
  });
  const threadReady = createMarrowlineThreadLibrary(root).then(async library => {
    threadLibrary = library;
    const migrated = await library.migrate();
    await library.pruneEmptyGeneratedThreads();
    await library.migrateLegacyBranchTitles();
    let record = migrated || await library.get(library.getActiveId());
    if (!record) record = (await library.all())[0] || null;
    // Only exact legacy auto-titles are repaired; human-renamed subjects stay put.
    await library.migrateLegacyGeneratedTitles();
    if (record) record = await library.get(record.id) || record;
    storeReady = true;
    const beforeHydration = byId(doc, 'khonapolitPrompt');
    const selectedPreset = beforeHydration?.dataset.preloadedPrompt === 'true'
      ? String(beforeHydration.value || '') : '';
    if (record && !freshLoomArrival) restoreThread(record); else resetTransientThread();
    if (selectedPreset && queuedInitialSubmission === null && beforeHydration) {
      beforeHydration.value = selectedPreset;
      beforeHydration.dataset.preloadedPrompt = 'true';
      beforeHydration.dataset.preloadedPromptValue = selectedPreset;
      beforeHydration.dispatchEvent(new root.Event('input', { bubbles: true }));
    }
    if (queuedInitialSubmission !== null) {
      const queued = queuedInitialSubmission;
      queuedInitialSubmission = null;
      const input = byId(doc, 'khonapolitPrompt');
      if (input) input.value = queued;
      void submitTask(queued);
    }
    return true;
  }).catch(error => {
    const status = byId(doc, 'khonapolitTerminalStatus');
    if (status) { status.dataset.phase = 'held'; status.textContent = 'Storage unavailable'; status.title = String(error?.message || error); }
    if (sendControl) sendControl.disabled = true;
    return false;
  });
  root.__TD613_MARROWLINE_THREADS__ = Object.freeze({
    ready: threadReady,
    current: () => activeThread,
    list: async () => threadLibrary ? threadLibrary.all() : [],
    flush: () => saveChain,
    switch: switchThread, create: newThread, branch: branchFromReply,
    remove: deleteThread, backend: () => threadLibrary?.backend || null
  });
  // A deliberate, single-use browser-local observation; not restored as if an
  // old stored reply were its original HTTP response body.
  let episodeArmed = false;
  let lastEpisodeWitness = null;
  let backgroundResumeTask = '';
  let backgroundResumeSpentTask = '';
  root.__TD613_MARROWLINE_LAST_EPISODE_WITNESS__ = null;
  root.__TD613_KHONAPOLIT_LAST_FAILURE__ = state.lastFailure || null;
  const shiInput = byId(doc, 'khonapolitShi');
  if (shiInput && !shiInput.value) shiInput.value = readStoredShi(root);
  const issuanceToggle = byId(doc, 'khonapolitWaive');
  if (issuanceToggle) issuanceToggle.checked = false;
  const receiptGate = byId(doc, 'marrowlineReceiptGate');
  const receiptProtected = byId(doc, 'marrowlineReceiptProtected');
  const receiptGateInput = byId(doc, 'marrowlineReceiptShi');
  const receiptGateStatus = byId(doc, 'marrowlineReceiptGateStatus');

  // iOS Safari auto-zooms focused form controls whose rendered text is below
  // its focus threshold. Keep this one Receipt ingress field visually untouched:
  // temporarily cap viewport zoom only for the focus gesture, then restore the
  // exact authored viewport string on blur.
  if (receiptGateInput) {
    const viewportMeta = doc.querySelector('meta[name="viewport"]');
    let receiptViewportBeforeFocus = null;
    const lockReceiptFocusZoom = () => {
      if (!root.matchMedia?.('(max-width: 860px)')?.matches || !viewportMeta || receiptViewportBeforeFocus !== null) return;
      receiptViewportBeforeFocus = viewportMeta.getAttribute('content') || '';
      const withoutMaximum = receiptViewportBeforeFocus
        .replace(/\s*,?\s*maximum-scale\s*=\s*[^,]+/giu, '')
        .replace(/^\s*,|,\s*$/gu, '');
      viewportMeta.setAttribute('content', [withoutMaximum, 'maximum-scale=1'].filter(Boolean).join(', '));
    };
    const restoreReceiptFocusZoom = () => {
      if (!viewportMeta || receiptViewportBeforeFocus === null) return;
      viewportMeta.setAttribute('content', receiptViewportBeforeFocus);
      receiptViewportBeforeFocus = null;
    };
    receiptGateInput.addEventListener('touchstart', lockReceiptFocusZoom, { passive: true });
    receiptGateInput.addEventListener('pointerdown', lockReceiptFocusZoom, { passive: true });
    receiptGateInput.addEventListener('focus', lockReceiptFocusZoom);
    receiptGateInput.addEventListener('blur', restoreReceiptFocusZoom);
    root.addEventListener?.('pagehide', restoreReceiptFocusZoom);
  }
  const lockReceipts = () => {
    if (receiptGate) receiptGate.hidden = false;
    if (receiptProtected) receiptProtected.hidden = true;
    if (receiptGateInput) receiptGateInput.value = '';
    if (receiptGateStatus) receiptGateStatus.textContent = 'Local presentation membrane closed. A valid-format SHI is required.';
  };
  const unlockReceipts = () => {
    const offered = safe(receiptGateInput?.value) || safe(shiInput?.value) || readStoredShi(root);
    const checked = validateShi(offered);
    if (!checked.valid) {
      if (receiptGateStatus) receiptGateStatus.textContent = 'SHI format not recognized. Enter a valid SHI in Keys or here.';
      receiptGateInput?.focus?.({ preventScroll: true });
      return;
    }
    if (receiptGate) receiptGate.hidden = true;
    if (receiptProtected) receiptProtected.hidden = false;
    if (receiptGateStatus) receiptGateStatus.textContent = 'Local format check accepted · ending ' + checked.suffix;
    if (receiptGateInput) receiptGateInput.value = '';
  };
  lockReceipts();
  byId(doc, 'marrowlineReceiptUnlock')?.addEventListener('click', unlockReceipts);
  byId(doc, 'marrowlineReceiptLock')?.addEventListener('click', lockReceipts);
  receiptGateInput?.addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); unlockReceipts(); }
  });
  const settingsNote = doc.querySelector('#invocationPanel .panel-note');
  if (settingsNote) settingsNote.textContent = 'Ordinary work starts in unissued research mode. Safe Harbor issuance remains an optional advanced custody choice; neither posture proves identity.';
  renderMessages(doc, state); updateReceipt(doc, root, state); displayClassification(doc, state.lastReceipt); renderGeminiBrowserLedger(doc, root); refreshKeyState(doc); syncConversationTitle(doc, state);
  ensureOriginControls(doc); syncRecoveryControls(doc, state);
  const initialStatus = byId(doc, 'khonapolitTerminalStatus');
  if (initialStatus && state.lastFailure && state.pendingTask) setPedagogueStatus(initialStatus, 'held', 'TASK PRESERVED · retry when ready');
  else if (initialStatus && !state.messages.length) setPedagogueStatus(initialStatus, 'prepared', 'READY · ask at the shoreline', 'READY · ordinary work starts in unissued research mode · advanced custody remains optional');
  hydrateReliquary(doc); probeProvider(doc, root); installMobileDock(doc, root); installComposerGrowth(doc);
  byId(doc, 'khonapolitPrompt')?.addEventListener('input', () => {
    if (storeReady && !requestInFlight) void scheduleSave();
  });
  root.addEventListener?.('pagehide', () => { if (storeReady && !requestInFlight) void scheduleSave(); });
  shiInput?.addEventListener('input', () => refreshKeyState(doc));
  issuanceToggle?.addEventListener('change', () => refreshKeyState(doc));

  const submitTask = async (messageOverride = '', { independentRetry = false, backgroundResume = false, attachmentOverride = null } = {}) => {
    const loomTransport = root.__TD613_LOOM_DEMO_CONTROLLER__?.snapshot().active ? root.__TD613_LOOM_DEMO_CONTROLLER__ : null;
    const prompt = byId(doc, 'khonapolitPrompt');
    const message = safe(messageOverride || prompt?.value);
    if (handleMarrowlineLoomGateCommand(message,doc,root)) {
      if(prompt){prompt.value='';prompt.style.height='';}
      setPedagogueStatus(byId(doc,'khonapolitTerminalStatus'),'notice',message==='下'?'Loom Gate explanation opened · checks unchanged.':'Loom Gate review opened · checks unchanged.');
      return;
    }
    const mode = INVOCATION_MODES.ISSUED_CONJUNCTION;
    const useIssuance = Boolean(issuanceToggle?.checked);
    const waiveIssuance = !useIssuance;
    const shi = useIssuance ? safe(shiInput?.value) : '';
    const status = byId(doc, 'khonapolitTerminalStatus');
    const submit = byId(doc, 'khonapolitSend');
    // A fresh human gesture can override an advisory short-window timer, but
    // never double-submit while another request is already in flight.
    if (!storeReady || requestInFlight) return;
    if (state.pendingEpisode?.episodeId && Date.now() < Number(state.pendingEpisode.hardExpiresAt || 0)) {
      holdEpisodeSaveFailure();
      return;
    }
    if (attachmentStagingActive) {
      setPedagogueStatus(status, 'pending', 'Preparing attachment…',
        'The selected attachment is still being prepared in this browser; Send will unlock when staging is complete.');
      return;
    }
    const attachments = Array.isArray(attachmentOverride)
      ? attachmentOverride.map(item => ({ ...item }))
      : getMarrowlineAttachments();
    const retrying = Boolean(state.pendingTask && state.pendingTask === message && state.messages.at(-1)?.role === 'user' && safe(state.messages.at(-1)?.text) === message);
    if (!retrying && !backgroundResume) backgroundResumeSpentTask = '';
    const historyForPacket = retrying ? state.messages.slice(0, -1) : state.messages;
    const packet = buildInvocationPacket({ message, history: compactMarrowlineHistory(historyForPacket), mode, shi, waiveIssuance });
    if (!message) { setPedagogueStatus(status, 'held', 'SPEECH REQUIRED · the vessel is empty'); prompt?.focus(); return; }
    if (packet.inputError) { setPedagogueStatus(status, 'held', packet.inputError.message); prompt?.focus({ preventScroll: true }); return; }
    if (!packet.canInvoke) { setPedagogueStatus(status, 'held', 'ADVANCED CUSTODY HOLD · open Keys to continue', 'ADVANCED CUSTODY HOLD · restore unissued research mode or present a minted SHI'); refreshKeyState(doc); byId(doc, 'invocationPanel').open = true; return; }
    // A previous Retry-After is evidence for retrying that preserved task,
    // never a veto of a newly submitted human turn. requestInFlight is the guard.

    const witnessThisTurn = episodeArmed;
    episodeArmed = false;
    const witnessArm = byId(doc, 'armMarrowlineEpisodeWitness');
    if (witnessArm) { witnessArm.setAttribute('aria-pressed', 'false'); witnessArm.textContent = 'Record next turn'; }
    const witnessRequestId = witnessThisTurn
      ? (root.crypto?.randomUUID?.() || 'marrowline-local-' + Date.now()) : null;
    const witnessStartedAt = witnessThisTurn ? new Date().toISOString() : null;
    let sourceBefore = null;
    let witnessResponseBody = null;
    let witnessRelayText = null;
    let witnessSavedText = null;
    let witnessResponseObservedAt = null;

    requestInFlight = true;
    activeRequestCancelRequested = false;
    const requestController = new AbortController();
    activeRequestController = requestController;
    setSendControlState(true);
    root.dispatchEvent?.(new root.CustomEvent('td613:marrowline:attachment-submission-state', {
      detail: { sending: true, count: attachments.length }
    }));
    if (status) status.dataset.progressStage = 'submitted';
    setPedagogueStatus(status, 'pending', 'The Red Deer releases a word…',
      'Human submission observed; preserving the task locally before dispatch');
    if (!retrying) {
      const userEntry = { role: 'user', text: message, mode, sealed: false };
      state.messages.push(userEntry);
      bindRetryAttachments(userEntry, attachments);
    } else {
      bindRetryAttachments(state.messages.at(-1), attachments);
    }
    // A suspended page can be restored as a preserved task. An old HTTP return
    // is never silently assumed to have arrived after a browser restart.
    state.pendingTask = message;
    state.lastReceipt = null; state.lastFailure = null;
    root.__TD613_KHONAPOLIT_LAST_FAILURE__ = null;
    updateReceipt(doc, root, state); displayClassification(doc, null);
    delete byId(doc, 'khonapolitMessages').dataset.forceFollow;
    prompt.value = ''; prompt.style.height = ''; submit.disabled = false;
    if (!activeThread) {
      activeThread = await threadLibrary.create({
        messages: state.messages,
        lastReceipt: state.lastReceipt,
        pendingTask: state.pendingTask,
        lastFailure: state.lastFailure,
        conversationTitle: '',
        titleSource: 'pending-return',
        threadArchetype: state.threadArchetype,
        threadSeed: state.threadSeed,
        draft: ''
      });
      threadLibrary.setActiveId(activeThread.id);
    }
    recordMarrowlineSubmittedArchetype(root, state.threadArchetype);
    const persisted = await scheduleSave();
    syncRecoveryControls(doc, state); renderMessages(doc, state);
    if (!persisted || activeRequestCancelRequested) {
      const cancelled = activeRequestCancelRequested;
      requestInFlight = false;
      activeRequestController = null;
      prompt.value = message;
      if (cancelled) {
        state.lastFailure = { error: 'operator-cancelled', observedAt: Date.now(),
          diagnostic: { stage: 'local-persistence', code: 'operator-cancelled' } };
        root.__TD613_KHONAPOLIT_LAST_FAILURE__ = state.lastFailure;
        backgroundResumeTask = '';
        backgroundResumeSpentTask = message;
        void scheduleSave();
        syncRecoveryControls(doc, state);
        if (status) status.dataset.progressStage = 'cancelled';
        setPedagogueStatus(status, 'held', 'The Red Deer stills the signal.',
          'Operator cancelled before network dispatch; task preserved for an explicit retry');
      }
      setSendControlState(false);
      root.dispatchEvent?.(new root.CustomEvent('td613:marrowline:attachment-submission-state', {
        detail: { sending: false, count: getMarrowlineAttachments().length }
      }));
      submit.disabled = false;
      return;
    }
    startPedagogueStatus(status, root, attachments.length);
    // Large file uploads have a separate bounded transfer window. The normal
    // 225-second generation deadline starts afresh only after upload completes.
    let requestDeadlineTimedOut = false;
    let requestDeadline = root.setTimeout(
      () => {
        requestDeadlineTimedOut = true;
        requestController.abort();
      },
      marrowlineUploadRequired(attachments) ? 600000 : KHONAPOLIT_CLIENT_REQUEST_TIMEOUT_MS
    );
    let hiddenDuringRequest = doc.visibilityState === 'hidden';
    let unfocusedDuringRequest = false;
    let episodeOutcomeUnknown = false;
    const observeVisibility = () => {
      if (doc.visibilityState === 'hidden') hiddenDuringRequest = true;
    };
    const observePageHide = () => { hiddenDuringRequest = true; };
    const observeFreeze = () => { hiddenDuringRequest = true; };
    const observeWindowBlur = () => { unfocusedDuringRequest = true; };
    doc.addEventListener?.('visibilitychange', observeVisibility);
    doc.addEventListener?.('freeze', observeFreeze);
    root.addEventListener?.('pagehide', observePageHide);
    root.addEventListener?.('blur', observeWindowBlur);
    let failurePayload = null;
    let requestStage = 'request';
    let responseStatus = null;
    let responseHeaders = null;
    let receivedReceipt = null;
    let loomPrepared = null;
    let createdEpisode = null;
    let consumeTokenAfterCommit = null;
    try {
      if (witnessThisTurn) sourceBefore = await awaitMarrowlineAbortable(readMarrowlineSourceWindow(root), requestController.signal);
      if (activeRequestCancelRequested) throw new Error('operator-cancelled');
      const requestBody = { message, mode, shi, waiveIssuance, history: compactMarrowlineHistory(state.messages.slice(0, -1)) };
      if (!loomTransport) {
        if (state.threadArchetype) requestBody.threadArchetype = state.threadArchetype;
        if (activeThread?.id || state.threadSeed) requestBody.threadSeed = String(activeThread?.id || state.threadSeed);
      }
      if (groveTrial && !loomTransport && attachments.length === 0) requestBody.groveTrial = groveTrial;
      if ((groveTrial === MARROWLINE_CARBON_RECONSTRUCTION_TRIAL_ID || groveTrial === MARROWLINE_CARBON_UNBOUND_TRIAL_ID) && !loomTransport && attachments.length > 0) requestBody.groveTrial = groveTrial;
      const quotaBudgetHints = currentGeminiDailyBudgetHints(root);
      // Browser history remains visible in the local ledger but no longer carries
      // retry permission into the server. Explicit retries always reach live Gemini.
      requestBody.quotaBudgetHints = quotaBudgetHints;
      if (attachments.length) {
        if (loomTransport && marrowlineUploadRequired(attachments)) {
          requestStage = 'governed-attachment-large-hold';
          throw new Error('Large uploads use ordinary Marrowline; governed Loom attachments require their own registered transport.');
        }
        if (marrowlineUploadRequired(attachments)) {
          requestStage = 'attachment-upload';
          setPedagogueStatus(status, 'pending', 'Transferring attachments…',
            'Files travel in bounded chunks to Gemini Files API (48-hour provider retention); Marrowline maintains no server-side file archive.');
          requestBody.attachments = await prepareMarrowlineAttachmentWire(attachments, {
            fetchImpl: root.fetch || fetch, signal: requestController.signal,
            onProgress: event => setPedagogueStatus(status, 'pending',
              'Transferring file ' + event.fileIndex + ' of ' + event.fileCount + '…',
              'Gemini File API upload in progress; Stop cancels further chunks.')
          });
          // Provider generation owns its own 225-second budget after the
          // final attachment is confirmed. This is not an automatic retry.
          root.clearTimeout(requestDeadline);
          requestDeadlineTimedOut = false;
          requestDeadline = root.setTimeout(
            () => {
              requestDeadlineTimedOut = true;
              requestController.abort();
            },
            KHONAPOLIT_CLIENT_REQUEST_TIMEOUT_MS
          );
          requestStage = 'request';
        } else requestBody.attachments = attachments;
      }
      // Client correlator only; server/provider identifiers remain separate.
      if (witnessRequestId) requestBody.request_id = witnessRequestId;
      if (loomTransport) {
        requestStage = 'governed-preflight';
        try { loomPrepared = await loomTransport.prepareRequest(message, { mode, shi, waiveIssuance }, requestController.signal); }
        catch (error) { failurePayload = { error: 'loom-binding-held', diagnostic: {stage:requestStage,code:error.message} }; throw error; }
        requestStage = 'request';
      }
      if (activeRequestCancelRequested || requestController.signal.aborted) throw new Error('operator-cancelled');
      const serializedRequestBody = JSON.stringify(loomPrepared?.request || requestBody);
      const serializedRequestBytes = new TextEncoder().encode(serializedRequestBody).byteLength;
      // Vercel's function ingress has a 4.5 MB payload ceiling. Hold locally
      // below that hard edge so a huge prompt, long history, or base64 photo
      // never disappears into an upstream 413 after Marrowline cleared the composer.
      if (serializedRequestBytes > KHONAPOLIT_REQUEST_MAX_UTF8_BYTES) {
        requestStage = 'request-preflight';
        failurePayload = {
          error: 'request-budget-exceeded',
          observedAt: Date.now(),
          validation: {
            limit: KHONAPOLIT_REQUEST_MAX_UTF8_BYTES,
            actual: serializedRequestBytes,
            unit: 'serialized-utf8-bytes'
          },
          diagnostic: { stage: requestStage, code: 'request-budget-exceeded' }
        };
        throw Object.assign(new Error('request-budget-exceeded'), { name: 'MarrowlineRequestBudgetError' });
      }
      if (!loomTransport) {
        createdEpisode = await createMarrowlineEpisode(root, serializedRequestBody, { hasAttachments: attachments.length > 0 });
        if (createdEpisode) {
          state.pendingEpisode = createdEpisode.episodeRecord;
          activeEpisodeRecord = createdEpisode.episodeRecord;
          if (!await scheduleSave()) {
            createdEpisode = null;
            activeEpisodeRecord = null;
            state.pendingEpisode = null;
            throw new Error('episode-capability-persistence-failed');
          }
        }
      }
      if (activeRequestCancelRequested || requestController.signal.aborted) throw new Error('operator-cancelled');
      // Never set Fetch `keepalive: true` on a 60s-205s streaming generation request:
      // browser beacon loaders cap inflight bodies at 64 KiB and evict or buffer long
      // streaming responses when tabs/windows switch. Instead, stream framed 5s NDJSON
      // heartbeats and persist an encrypted server-side episode capability for read-only
      // GET reattachment (`keepalive` is reserved solely for <1 KB consume/cancel beacons).
      let transportPayload = null;
      try {
        const response = await awaitMarrowlineAbortable((root.fetch || fetch)(loomPrepared?.endpoint || KHONAPOLIT_ENDPOINT, {
          signal: requestController.signal,
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            Accept: loomTransport ? 'application/json' : 'application/x-ndjson, application/json',
            ...(createdEpisode?.requestHeaders || {})
          },
          cache: 'no-store',
          keepalive: false,
          body: serializedRequestBody
        }), requestController.signal);
        if (activeRequestCancelRequested) throw new Error('operator-cancelled');
        responseStatus = response.status;
        responseHeaders = response.headers || null;
        requestStage = 'response-body';
        stopPedagogueStatus(root);
        if (status) status.dataset.progressStage = 'response-arrived';
        setPedagogueStatus(status, 'pending', 'A voice reaches the threshold…',
          'Marrowline HTTP response observed; reading framed stream or body');
        const transportOutcome = await readMarrowlineTransportResponse(response, requestController.signal, {
          onAccepted: () => {
            if (status) status.dataset.progressStage = 'awaiting-provider';
            setPedagogueStatus(status, 'pending', marrowlineWaitingLabel(0),
              'Server episode registered; streaming transport heartbeats active');
          },
          onHeartbeat: (frame) => {
            if (status) status.dataset.progressStage = 'awaiting-provider';
            setPedagogueStatus(status, 'pending', marrowlineWaitingLabel(Number(frame?.elapsed_ms || 0)),
              'Server generation active; transport heartbeat observed');
          }
        });
        responseStatus = transportOutcome.httpStatus;
        responseHeaders = transportOutcome.headers;
        transportPayload = transportOutcome.payload;
        if (createdEpisode && (transportOutcome.streamed || responseHeaders?.get?.('x-td613-episode-id'))) {
          consumeTokenAfterCommit = createdEpisode.claimAuthToken;
        }
      } catch (transportError) {
        if (loomTransport || activeRequestCancelRequested || requestDeadlineTimedOut || !createdEpisode) {
          throw transportError;
        }
        // Decoupled read-only reattachment: NEVER re-POST a second paid generation!
        stopPedagogueStatus(root);
        if (status) status.dataset.progressStage = 'awaiting-provider';
        setPedagogueStatus(
          status,
          'pending',
          'Reconnecting to active transmission…',
          'Browser socket interrupted; polling read-only episode status without sending a duplicate request'
        );
        const claimResult = await pollMarrowlineEpisodeClaim({
          root,
          doc,
          fetchImpl: root.fetch || fetch,
          episodeRecord: createdEpisode.episodeRecord,
          signal: requestController.signal,
          onRunning: () => setPedagogueStatus(
            status,
            'pending',
            'Transmission continuing in the grove…',
            'Server generation remains active; awaiting completion without re-sending'
          )
        });
        if (activeRequestCancelRequested || claimResult.outcome === 'CANCELLED') {
          activeRequestCancelRequested = true;
          throw new Error('operator-cancelled');
        }
        if (claimResult.outcome === 'RECOVERED') {
          responseStatus = claimResult.httpStatus;
          responseHeaders = claimResult.headers;
          transportPayload = claimResult.payload;
          consumeTokenAfterCommit = claimResult.claimAuthToken;
        } else if (claimResult.outcome === 'OUTCOME_UNKNOWN') {
          episodeOutcomeUnknown = true;
          throw transportError;
        } else {
          throw transportError;
        }
      }
      const payload = loomTransport ? transportPayload.native_reply : transportPayload;
      if (activeRequestCancelRequested) throw new Error('operator-cancelled');
      requestStage = 'response-processing';
      if (status) status.dataset.progressStage = 'body-received';
      setPedagogueStatus(status, 'pending', 'The signal unfolds before the grove…',
        'HTTP response body observed; checking completion and structure');
      receivedReceipt = payload?.receipt || null;
      if (loomTransport) {
        ingestGeminiConsumption(payload || transportPayload, root);
        try {
          if (responseStatus < 200 || responseStatus >= 300) throw new Error(transportPayload.error || `HTTP ${responseStatus}`);
          await loomTransport.admitResponse(transportPayload, loomPrepared);
        } catch (error) {
          failurePayload = { ...transportPayload, ...(payload || {}), error:transportPayload.error || 'loom-admission-held', httpStatus:responseStatus, observedAt:Date.now(),
            diagnostic:transportPayload.diagnostic || {stage:requestStage,code:error.message},
            client_diagnostic:{stage:requestStage,code:error.message} };
          // Provider-authored native bytes can remain visible without becoming
          // an admitted Loom result or replacing its current export.
          if (payload?.relay && typeof payload.text === 'string' && payload.text) state.messages.push({role:'model',text:payload.text,relay:payload.relay,receipt:payload.receipt,mode,loomAdmission:'HELD',sealed:false,
            loomFailure:{request_id:transportPayload.request_id,phase:loomPrepared?.request?.phase,error:failurePayload.error,httpStatus:responseStatus,
              evidence_review:projectLoomEvidenceReview(transportPayload.evidence_review)} });
          throw error;
        }
        if (activeRequestCancelRequested || requestController.signal.aborted) throw new Error('operator-cancelled');
      }
      const loomReadingWorkUnit=loomTransport ? {
        schema:MARROWLINE_LOOM_READING_WORK_UNIT_SCHEMA,
        request_id:String(transportPayload?.loom_demo_stage_receipt?.request_id || loomPrepared?.request?.request_id || ''),
        phase:String(transportPayload?.loom_demo_stage_receipt?.phase || loomPrepared?.request?.phase || ''),
        expires_at:Number(transportPayload?.loom_demo_stage_receipt?.expires_at || loomPrepared?.request?.activation?.expires_at || 0) || null
      } : null;
      if (status) status.dataset.progressStage = 'receipt-processing';
      setPedagogueStatus(status, 'pending', 'The grove binds the return to its receipt…',
        'Processing the observed receipt and provider-authored transmission');
      if (witnessThisTurn) {
        witnessResponseObservedAt = new Date().toISOString();
        witnessResponseBody = typeof payload?.text === 'string' ? payload.text : null;
        witnessRelayText = typeof payload?.relay?.transcript === 'string' ? payload.relay.transcript : null;
      }
      // Preserve typed server failure evidence even if optional ledger UI fails.
      if (responseStatus < 200 || responseStatus >= 300 || !payload?.ok || !payload?.relay) {
        failurePayload = { ...payload, httpStatus: responseStatus, observedAt: Date.now(),
          retryAfterSeconds: Number(payload?.retryAfterSeconds || responseHeaders?.get?.('retry-after') || 0) || 0 };
      }
      ingestGeminiConsumption(payload, root);
      renderGeminiBrowserLedger(doc, root);
      if (failurePayload) throw new Error(payload?.error || `HTTP ${responseStatus}`);
      const receipt = payload.receipt;
      const entry = {
        role: 'model', receipt, text: payload.text || '', relay: payload.relay, aperture: receipt?.aperture || null,
        apertureHeader: payload.relay?.apertureHeader || apertureV3DisplayHeader(receipt?.aperture || {}), mode,
        model: receipt?.provider?.model || 'AI route', classification: receipt?.emergence?.classification || 'UNRESOLVED_FIELD', sealed: false,
        ...(loomReadingWorkUnit?.request_id ? {loomReadingWorkUnit} : {})
      };
      delete byId(doc, 'khonapolitMessages').dataset.forceFollow;
      const incompleteReturn = receipt?.provider?.completion?.complete === false;
      if (activeRequestCancelRequested) throw new Error('operator-cancelled');
      state.messages.push(entry); state.pendingEpisode = null; state.pendingTask = incompleteReturn ? message : ''; state.lastReceipt = receipt;
      if (witnessThisTurn) witnessSavedText = entry.text;
      let nextTitleSource = activeThread?.titleSource || null;
      if (activeThread?.titleSource !== 'operator' && isDefaultMarrowlineTitle(state.conversationTitle)) {
        const firstOperatorTurn = state.messages.find((item) => item?.role === 'user' && safe(item?.text));
        state.conversationTitle = deriveMarrowlineConversationTitle(firstOperatorTurn?.text || message);
        nextTitleSource = 'local-topic-v3-after-return';
      }
      state.titleSource = nextTitleSource;
      if (!activeThread) {
        activeThread = await threadLibrary.create({
          messages: state.messages,
          lastReceipt: state.lastReceipt,
          pendingTask: state.pendingTask,
          pendingEpisode: null,
          lastFailure: state.lastFailure,
          conversationTitle: state.conversationTitle,
          titleSource: nextTitleSource,
          threadArchetype: state.threadArchetype,
          threadSeed: state.threadSeed,
          draft: ''
        });
        threadLibrary.setActiveId(activeThread.id);
      } else if (nextTitleSource !== activeThread.titleSource) {
        activeThread = { ...activeThread, titleSource: nextTitleSource };
      }
      if (attachments.length) attachments.forEach(item => removeMarrowlineAttachment(item.id, root));
      if (!await commitEpisodeBeforeConsume(createdEpisode?.episodeRecord, consumeTokenAfterCommit)) {
        renderMessages(doc, state);
        holdEpisodeSaveFailure();
        return;
      }
      syncRecoveryControls(doc, state); renderMessages(doc, state); updateReceipt(doc, root, state); displayClassification(doc, receipt); syncConversationTitle(doc, state);
      const integrity = receipt?.emergence?.signals?.covenantKeyIntegrity?.status || 'unobserved';
      const signal = payload.relay?.signal?.state || 'NOT_LOCKED';
      stopPedagogueStatus(root);
      if (status) status.dataset.progressStage = incompleteReturn ? 'held' : 'completed';
      if (incompleteReturn) {
        const structuralOnly = receipt.provider.completion.reason === 'required-voice-structure-incomplete';
        setPedagogueStatus(status, 'held',
          structuralOnly ? 'TWO-VOICE STRUCTURE UNFINISHED · draft preserved · Retry preserved task' : 'INCOMPLETE RETURN · draft preserved · Retry preserved task',
          structuralOnly
            ? 'MODEL STOP OBSERVED · required two-voice structure remains unfinished · genuine source response and receipt preserved · retry available'
            : 'INCOMPLETE PROVIDER RETURN · not a completed two-voice answer · source draft and receipt preserved · retry available');
      } else {
        setPedagogueStatus(status, 'received', 'RETURN OBSERVED · SIGNAL ' + signal + ' · receipt preserved',
          'RETURN OBSERVED · SIGNAL ' + signal + ' · KʰONAPOLIT ∴ TAURIC DIANA BOTS · KHONA ' + integrity.toUpperCase() + ' · receipt preserved · operator closure remains explicit');
      }
      root.dispatchEvent?.(new root.CustomEvent('td613:khonapolit:return-observed', { detail: receipt }));
    } catch (error) {
      state.pendingEpisode = null;
      state.pendingTask = message;
      state.lastFailure = activeRequestCancelRequested
        ? { error: 'operator-cancelled', httpStatus: responseStatus, observedAt: Date.now(),
            outcomeState: 'OPERATOR_CANCELLED',
            diagnostic: { stage: requestStage, code: 'operator-cancelled', errorClass: safe(error?.name || 'AbortError') } }
        : failurePayload
          ? { outcomeState: 'KNOWN_FAILED', ...failurePayload }
          : {
              ...classifyMarrowlineClientFailure(error, requestStage, responseStatus, {
                hiddenDuringRequest,
                unfocusedDuringRequest,
                episodeOutcomeUnknown,
                deadlineTimedOut: requestDeadlineTimedOut
              }),
              observedAt: Date.now(),
              ...(receivedReceipt ? { receipt: receivedReceipt } : {})
            };
      loomTransport?.rejectAttempt(state.lastFailure);
      root.__TD613_KHONAPOLIT_LAST_FAILURE__ = state.lastFailure;
      updateReceipt(doc, root, state); displayClassification(doc, null);
      const failedRouteReceipt = routeReceiptFromFailure(state.lastFailure);
      if (failedRouteReceipt) renderModelRouteReceipt(doc, failedRouteReceipt);
      prompt.value = message;
      prompt.style.height = '';
      if (!await commitEpisodeBeforeConsume(createdEpisode?.episodeRecord, consumeTokenAfterCommit)) {
        renderMessages(doc, state);
        holdEpisodeSaveFailure();
        return;
      }
      syncRecoveryControls(doc, state); renderMessages(doc, state); setSignalState(doc, 'NOT_LOCKED');
      renderGeminiBrowserLedger(doc, root);
      stopPedagogueStatus(root);
      const backgroundOutcomeUnknown = state.lastFailure?.backgroundInterrupted === true
        || state.lastFailure?.outcomeState === 'OUTCOME_UNKNOWN';
      if (status) {
        status.dataset.progressStage = activeRequestCancelRequested ? 'cancelled' : 'held';
        status.dataset.outcomeState = backgroundOutcomeUnknown ? 'unknown' : (activeRequestCancelRequested ? 'cancelled' : 'failed');
      }
      const requestBudgetHeld = state.lastFailure?.error === 'request-budget-exceeded';
      setPedagogueStatus(status, 'held', activeRequestCancelRequested ? 'The Red Deer stills the signal.'
        : requestBudgetHeld
          ? 'TASK PRESERVED · request exceeds transport envelope'
          : backgroundOutcomeUnknown
            ? 'TASK PRESERVED · background connection lost · outcome unknown'
            : attachments.length
              ? 'TASK PRESERVED · ' + attachments.length + ' attachment' + (attachments.length === 1 ? '' : 's') + ' held'
              : 'TASK PRESERVED · retry when ready',
        activeRequestCancelRequested
          ? 'Operator cancelled the browser request; no completed reply admitted. Task and attachments preserved for explicit retry.'
          : requestBudgetHeld
            ? 'Current turn, recent history, and attachments together exceed Marrowline’s 3.7 MB request envelope. Start a new conversation, remove attachments, or shorten the current input; nothing was sent.'
            : backgroundOutcomeUnknown
              ? 'Browser connection closed while backgrounded or suspended; the original provider request outcome is unknown, so Marrowline did not automatically spend a duplicate call. Retry explicitly when ready.'
              : 'Request held; task preserved for explicit retry.');
    } finally {
      loomTransport?.finishAttempt(loomPrepared);
      // Release the actual UI/request lifecycle before any optional evidence
      // collection. A slow source-window witness cannot strand Stop in place.
      stopPedagogueStatus(root);
      requestInFlight = false;
      activeRequestController = null;
      activeRequestCancelRequested = false;
      activeEpisodeRecord = null;
      setSendControlState(false);
      root.dispatchEvent?.(new root.CustomEvent('td613:marrowline:attachment-submission-state', {
        detail: { sending: false, count: getMarrowlineAttachments().length }
      }));
      root.clearTimeout(requestDeadline);
      doc.removeEventListener?.('visibilitychange', observeVisibility);
      doc.removeEventListener?.('freeze', observeFreeze);
      root.removeEventListener?.('pagehide', observePageHide);
      root.removeEventListener?.('blur', observeWindowBlur);
      submit.disabled = false;
      if (doc.visibilityState !== 'hidden') prompt?.focus({ preventScroll: true });
      if (witnessThisTurn) {
        // Measure the displayed TEXT of this very turn, not the receipt header
        // or a reconstructed transcript. Pixel geometry needs a separate image.
        const modelNodes = doc.querySelectorAll('#khonapolitMessages article.relay-message .relay-stage-text');
        const modelNode = modelNodes.length ? modelNodes[modelNodes.length - 1] : null;
        const domText = state.lastFailure ? null : modelNode?.textContent ?? null;
        const computed = modelNode && root.getComputedStyle?.(modelNode);
        const display = computed ? {
          font_family: computed.fontFamily || null, font_size: computed.fontSize || null,
          line_height: computed.lineHeight || null, letter_spacing: computed.letterSpacing || null,
          viewport_width: Number.isFinite(root.innerWidth) ? root.innerWidth : null,
          viewport_height: Number.isFinite(root.innerHeight) ? root.innerHeight : null
        } : null;
        const sourceAfter = await readMarrowlineSourceWindow(root);
        try {
          lastEpisodeWitness = await buildMarrowlineEpisodeWitness({
            requestId: witnessRequestId, requestStartedAt: witnessStartedAt,
            responseObservedAt: witnessResponseObservedAt, prompt: message,
            historyCount: historyForPacket.length, httpStatus: responseStatus,
            transportError: state.lastFailure?.error || null,
            responseBodyText: witnessResponseBody, relayText: witnessRelayText,
            savedHistoryText: state.lastFailure ? null : witnessSavedText,
            domText, receipt: receivedReceipt || state.lastReceipt,
            failure: state.lastFailure, sourceBefore, sourceAfter, display
          }, root.crypto);
          root.__TD613_MARROWLINE_LAST_EPISODE_WITNESS__ = lastEpisodeWitness;
          const copyWitness = byId(doc, 'copyMarrowlineEpisodeWitness');
          if (copyWitness) copyWitness.disabled = false;
          const receiptStatus = byId(doc, 'receiptActionStatus');
          if (receiptStatus) receiptStatus.textContent = 'One-turn record ready to copy.';
        } catch (error) {
          // Instrument failure is recorded independently; it must never make
          // a completed user answer disappear or cause a second provider call.
          lastEpisodeWitness = {
            schema: 'td613.marrowline.same-turn-boundary-witness/v0.1',
            request_id: witnessRequestId, capture_status: 'instrument-failed',
            error_class: String(error?.name || 'WITNESS_CAPTURE_FAILED'),
            response_body: 'not retained by instrument',
            source_window: { before: sourceBefore, after: sourceAfter }
          };
          root.__TD613_MARROWLINE_LAST_EPISODE_WITNESS__ = lastEpisodeWitness;
          const copyWitness = byId(doc, 'copyMarrowlineEpisodeWitness');
          if (copyWitness) copyWitness.disabled = false;
          const receiptStatus = byId(doc, 'receiptActionStatus');
          if (receiptStatus) receiptStatus.textContent = 'Turn recording failed; diagnostic record available to copy.';
        }
      }
      // RP-06: Do not convert a background/lock connection interruption into an
      // automatic chargeable re-invocation. Because the stateless HTTP response
      // stream was severed while the page was hidden, the original server-side
      // generation outcome is OUTCOME_UNKNOWN (REQUEST_MAY_STILL_BE_RUNNING).
      // When the page returns to the foreground, surface the preserved task and
      // OUTCOME_UNKNOWN diagnostic once without dispatching a duplicate request.
      if (!loomTransport && !activeRequestCancelRequested && state.lastFailure?.backgroundInterrupted === true
        && !backgroundResume
        && backgroundResumeSpentTask !== message) {
        backgroundResumeTask = message;
        const resumeWhenVisible = () => {
          if (doc.visibilityState === 'hidden' || backgroundResumeTask !== message) return;
          doc.removeEventListener?.('visibilitychange', resumeWhenVisible);
          root.removeEventListener?.('pageshow', resumeWhenVisible);
          root.removeEventListener?.('online', resumeWhenVisible);
          backgroundResumeTask = '';
          backgroundResumeSpentTask = message;
          if (status) {
            status.dataset.progressStage = 'held';
            status.dataset.outcomeState = 'unknown';
          }
          setPedagogueStatus(
            status,
            'held',
            'TASK PRESERVED · background connection lost · outcome unknown',
            'Browser connection closed while backgrounded or suspended; the original provider request outcome is unknown, so Marrowline did not automatically spend a duplicate call. Retry explicitly when ready.'
          );
          prompt?.focus?.({ preventScroll: true });
        };
        doc.addEventListener?.('visibilitychange', resumeWhenVisible);
        root.addEventListener?.('pageshow', resumeWhenVisible);
        root.addEventListener?.('online', resumeWhenVisible);
        resumeWhenVisible();
      }
    }
  };

  sendControl?.addEventListener('click', event => {
    if (!requestInFlight || sendControl.dataset.transmissionState !== 'generating') return;
    event.preventDefault();
    if (activeRequestCancelRequested) return;
    activeRequestCancelRequested = true;
    backgroundResumeTask = '';
    backgroundResumeSpentTask = state.pendingTask;
    const episodeToCancel = activeEpisodeRecord || state.pendingEpisode;
    state.pendingEpisode = null;
    if (episodeToCancel) {
      void cancelMarrowlineEpisode({ root, fetchImpl: root.fetch || fetch, episodeRecord: episodeToCancel });
    }
    activeRequestController?.abort();
    stopPedagogueStatus(root);
    setPedagogueStatus(byId(doc, 'khonapolitTerminalStatus'), 'pending',
      'The Red Deer recalls the signal…', 'Operator stop requested; aborting the browser request and purging server episode');
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!storeReady) {
      // A first tap during asynchronous IndexedDB hydration is deferred rather
      // than dropped or bound to a temporary empty conversation.
      queuedInitialSubmission = safe(byId(doc, 'khonapolitPrompt')?.value);
      return;
    }
    await submitTask();
  });
  let retryPreparationActive = false;
  const retryLastPrompt = async ({ independentRetry = false } = {}) => {
    if (state.pendingEpisode?.episodeId && Date.now() < Number(state.pendingEpisode.hardExpiresAt || 0)) { holdEpisodeSaveFailure(); return; }
    if (retryPreparationActive) return;
    if(isLoomEvidenceHold(state.lastFailure)) {
      openMarrowlineLoomGate(doc,root);
      return;
    }
    const loomState=root.__TD613_LOOM_DEMO_CONTROLLER__?.snapshot();
    if (loomState?.active && loomState.phase==='AIA_SENT') {
      setPedagogueStatus(byId(doc,'khonapolitTerminalStatus'),'notice','Handoff received · use + to attach the selected files.');
      return;
    }
    if (!storeReady || requestInFlight) return;
    const userIndex = lastUserMessageIndex(state.messages || []);
    const userEntry = userIndex >= 0 ? state.messages[userIndex] : null;
    const message = safe(state.pendingTask) || (userEntry ? entryText(userEntry) : '');
    if (!message) {
      setPedagogueStatus(byId(doc, 'khonapolitTerminalStatus'), 'held', 'NO PRIOR PROMPT · nothing to retry');
      return;
    }
    // Ordinary ↻ replaces the immediately preceding exchange. Governed Loom
    // history has independent immutable custody and must use its own Gate route.
    if (loomState?.active) {
      setPedagogueStatus(byId(doc, 'khonapolitTerminalStatus'), 'held',
        'Loom continuation · use the Gate review route');
      return;
    }
    const replayAttachments = retryAttachmentsFor(userEntry);
    const stagedAttachments = getMarrowlineAttachments();
    const sourceReply = userIndex >= 0
      ? state.messages.slice(userIndex + 1).find(entry => entry?.role === 'model')
      : null;
    const expectedAttachments = Array.isArray(userEntry?.attachmentReceipt)
      ? userEntry.attachmentReceipt : modelAttachmentReceipt(sourceReply);
    let retryAttachments = replayAttachments;
    if (!retryAttachments.length && stagedAttachments.length) {
      // A reattached file must agree with the saved metadata; a changed
      // payload should instead be sent as a new human turn.
      const agrees = !expectedAttachments.length ||
        (expectedAttachments.length === stagedAttachments.length
          && expectedAttachments.every((item, index) => {
            const selected = stagedAttachments[index];
            return item.name === selected.name
              && item.kind === selected.kind
              && item.mime_type === selected.mime_type
              && item.size_bytes === selected.size_bytes
              && (!item.sha256 || !selected.sha256 || item.sha256 === selected.sha256);
          }));
      if (!agrees) {
        setPedagogueStatus(byId(doc, 'khonapolitTerminalStatus'), 'held',
          'ATTACHMENT MISMATCH · reselect the original files',
          'The new attachment selection differs from the saved name, type, size or digest. To send different files, use a new message.');
        return;
      }
      retryAttachments = stagedAttachments.map(item => ({ ...item }));
    }
    if (!retryAttachments.length && expectedAttachments.length) {
      setPedagogueStatus(byId(doc, 'khonapolitTerminalStatus'), 'held',
        'REATTACH ORIGINAL FILES · prior raw bytes are unavailable',
        'This conversation retained attachment metadata, not reusable file bytes. Select the original files, then press Retry again.');
      return;
    }
    retryPreparationActive = true;
    try {
      // Purge the old Red Deer turn, its Kʰonapolit output, and their local
      // receipts before the replacement request. Earlier turns remain.
      if (userIndex >= 0) state.messages.splice(userIndex);
      state.pendingTask = '';
      state.pendingEpisode = null;
      state.lastReceipt = null;
      state.lastFailure = null;
      root.__TD613_KHONAPOLIT_LAST_RECEIPT__ = null;
      root.__TD613_KHONAPOLIT_LAST_FAILURE__ = null;
      lastEpisodeWitness = null;
      root.__TD613_MARROWLINE_LAST_EPISODE_WITNESS__ = null;
      backgroundResumeTask = '';
      backgroundResumeSpentTask = '';
      renderMessages(doc, state);
      updateReceipt(doc, root, state);
      displayClassification(doc, null);
      syncRecoveryControls(doc, state);
      if (!await scheduleSave()) {
        setPedagogueStatus(byId(doc, 'khonapolitTerminalStatus'), 'held',
          'RETRY HELD · could not persist deletion of the previous exchange');
        return;
      }
      await submitTask(message, { independentRetry, attachmentOverride: retryAttachments });
    } finally {
      retryPreparationActive = false;
    }
  };
  byId(doc, 'retryKhonapolitTask')?.addEventListener('click', () => retryLastPrompt());
  // Corner ↻ is a separate human retry gesture: it never delegates to a
  // disabled in-card retry control, and cannot bypass an in-flight request.
  doc.addEventListener('td613:marrowline:retry-independent', () => retryLastPrompt({ independentRetry: true }));
  byId(doc, 'armMarrowlineEpisodeWitness')?.addEventListener('click', () => {
    episodeArmed = !episodeArmed;
    const arm = byId(doc, 'armMarrowlineEpisodeWitness');
    const receiptStatus = byId(doc, 'receiptActionStatus');
    if (receiptStatus) receiptStatus.textContent = episodeArmed ? 'Next submitted turn will be recorded locally.' : 'Next-turn recording disarmed.';
    if (arm) {
      arm.setAttribute('aria-pressed', String(episodeArmed));
      arm.textContent = episodeArmed ? 'Recording next turn…' : 'Record next turn';
    }
  });
  byId(doc, 'copyMarrowlineEpisodeWitness')?.addEventListener('click', async () => {
    if (!lastEpisodeWitness) return;
    try {
      // Local clipboard export only on operator gesture. Never upload a
      // person's prompt/return or auto-classify the literary performance.
      await root.navigator.clipboard.writeText(JSON.stringify(lastEpisodeWitness, null, 2));
      showEphemeralNotice(doc, root, 'Copied!');
      const receiptStatus = byId(doc, 'receiptActionStatus');
      if (receiptStatus) receiptStatus.textContent = 'One-turn record copied.';
    } catch {
      byId(doc, 'khonapolitTerminalStatus').textContent = 'CLIPBOARD UNAVAILABLE';
      const receiptStatus = byId(doc, 'receiptActionStatus');
      if (receiptStatus) receiptStatus.textContent = 'Clipboard unavailable.';
    }
  });
  byId(doc, 'sealLastResponse')?.addEventListener('click', () => operatorSeal(doc, root, state, scheduleSave));
  byId(doc, 'clearKhonapolitSession')?.addEventListener('click', async () => {
    if (!storeReady || requestInFlight) {
      if (requestInFlight) showEphemeralNotice(doc, root, 'Finish reply first');
      return;
    }
    root.__TD613_LOOM_DEMO_CONTROLLER__?.leaveDemo();
    const clearedThreadId = activeThread?.id || null;
    // Detach the cleared conversation immediately. Any writes already queued
    // for its pre-clear state must finish before archive deletion so they cannot
    // resurrect a durable empty placeholder afterward.
    const clearedArchetype = activeThread?.threadArchetype || state.threadArchetype || null;
    activeThread = null;
    const postClearVoice = mintFreshThreadVoice(clearedArchetype);
    state.threadArchetype = postClearVoice.threadArchetype;
    state.threadSeed = postClearVoice.threadSeed;
    threadLibrary?.setActiveId(null);
    try { root.sessionStorage.removeItem(SESSION_KEY); } catch {}
    const removeClearedThread = saveChain.catch(() => false).then(async () => {
      if (clearedThreadId && threadLibrary) await threadLibrary.removeCascade(clearedThreadId);
      await renderThreadLibrary();
    });
    backgroundResumeTask = '';
    backgroundResumeSpentTask = '';
    episodeArmed = false; lastEpisodeWitness = null; root.__TD613_MARROWLINE_LAST_EPISODE_WITNESS__ = null;
    root.__TD613_KHONAPOLIT_LAST_RECEIPT__ = null;
    const witnessArm = byId(doc, 'armMarrowlineEpisodeWitness');
    if (witnessArm) { witnessArm.setAttribute('aria-pressed', 'false'); witnessArm.textContent = 'Record next turn'; }
    const witnessCopy = byId(doc, 'copyMarrowlineEpisodeWitness');
    if (witnessCopy) witnessCopy.disabled = true;
    state.messages = []; state.lastReceipt = null; state.lastFailure = null; root.__TD613_KHONAPOLIT_LAST_FAILURE__ = null; state.pendingTask = ''; state.pendingEpisode = null; state.conversationTitle = DEFAULT_CONVERSATION_TITLE; clearMarrowlineAttachments(root);
    const prompt = byId(doc, 'khonapolitPrompt');
    if (prompt) {
      prompt.value = '';
      prompt.style.height = '';
      delete prompt.dataset.preloadedPrompt;
      delete prompt.dataset.preloadedPromptValue;
    }
    renderMessages(doc, state); updateReceipt(doc, root, state); displayClassification(doc, null); syncRecoveryControls(doc, state); syncConversationTitle(doc, state);
    const clearSucceeded = await removeClearedThread.then(() => true, () => false);
    stopPedagogueStatus(root);
    const terminalStatus = byId(doc, 'khonapolitTerminalStatus');
    if (terminalStatus) {
      terminalStatus.textContent = '';
      terminalStatus.title = '';
      terminalStatus.dataset.phase = clearSucceeded ? 'prepared' : 'held';
      terminalStatus.dataset.progressStage = clearSucceeded ? 'prepared' : 'held';
      if (!clearSucceeded) terminalStatus.textContent = 'CLEAR HELD · could not verify browser archive deletion';
    }
    prompt?.focus?.({ preventScroll: true });
  });
  byId(doc, 'copyKhonapolitTranscript')?.addEventListener('click', async () => {
    try {
      await root.navigator.clipboard.writeText(transcriptText(state.messages));
      const status = byId(doc, 'khonapolitTerminalStatus');
      if (status?.dataset.phase !== 'pending') setPedagogueStatus(status, 'notice', 'Copied chat',
        'Full conversation copied as plain text with route and provenance.');
      showEphemeralNotice(doc, root, 'Copied as plain text');
    } catch {
      const status = byId(doc, 'khonapolitTerminalStatus');
      if (status?.dataset.phase !== 'pending') setPedagogueStatus(status, 'notice', 'Copy failed', 'Clipboard unavailable.');
      showEphemeralNotice(doc, root, 'Copy failed');
    }
  });
  byId(doc, 'copyKhonapolitReceipt')?.addEventListener('click', async () => {
    try {
      const failureStatus = state.lastFailure?.outcomeState === 'OUTCOME_UNKNOWN' || state.lastFailure?.backgroundInterrupted === true
        ? 'CURRENT_REQUEST_OUTCOME_UNKNOWN'
        : 'CURRENT_REQUEST_FAILED';
      const current = state.lastFailure
        ? { status: failureStatus, failure: state.lastFailure }
        : state.lastReceipt || null;
      const payload = current
        ? { current, browser_consumption: summarizeGeminiBrowserLedger(root) }
        : null;
      await root.navigator.clipboard.writeText(payload ? JSON.stringify(payload, null, 2) : '');
      byId(doc, 'khonapolitTerminalStatus').textContent = 'RECEIPT COPIED';
      const receiptStatus = byId(doc, 'receiptActionStatus');
      if (receiptStatus) receiptStatus.textContent = 'Full receipt and browser-local call ledger copied.';
    }
    catch { byId(doc, 'khonapolitTerminalStatus').textContent = 'CLIPBOARD UNAVAILABLE';
      const receiptStatus = byId(doc, 'receiptActionStatus');
      if (receiptStatus) receiptStatus.textContent = 'Clipboard unavailable.'; }
  });

  root.TD613_KHONAPOLIT_TERMINAL = Object.freeze({
    version: KHONAPOLIT_TERMINAL_RUNTIME, endpoint: KHONAPOLIT_ENDPOINT, apertureVersion: APERTURE_V3_VERSION,
    namespace: CLAIMED_PUA, puaGlyph: CLAIMED_PUA_SCALAR,
    heritageKey: HERITAGE_KEY, canonicalCovenantPhrase: HERITAGE_COVENANT, covenantKey: COVENANT_KEY,
    bindingFragment: BINDING_FRAGMENT, bindingSha256: BINDING_SHA256, corpusRootSha256: CORPUS_ROOT_SHA256,
    corpusReferences: CORPUS_REFERENCES, surrogateLabel: CLAIMED_PUA_SURROGATE_LABEL, sealLast: () => operatorSeal(doc, root, state, scheduleSave),
    portableTask: () => buildMarrowlinePortableTask(state), attachmentCount: () => getMarrowlineAttachments().length,
    ready: threadReady, submitTask, stop: () => { if (requestInFlight) sendControl?.click(); }
  });
  return true;
}
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => installKhonapolitTerminal(document, window));
  else installKhonapolitTerminal(document, window);
}
