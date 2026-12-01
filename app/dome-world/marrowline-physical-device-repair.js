import { renderMarrowlineSpeakerLine } from './marrowline-speaker-frames.js';
export const MARROWLINE_PHYSICAL_DEVICE_REPAIR_VERSION = 'td613.dome-world.marrowline-physical-device-repair/v9-native-overprint';

const MOBILE_QUERY = '(max-width: 860px)';
const byId = (doc, id) => doc.getElementById(id);
const safe = (value = '') => String(value ?? '').trim();

function syncViewport(doc = document, root = window) {
  const vv = root.visualViewport;
  const layoutWidth = Math.max(240, Math.round(root.innerWidth || vv?.width || 0));
  const layoutHeight = Math.max(320, Math.round(root.innerHeight || vv?.height || 0));
  const width = Math.max(240, Math.round(vv?.width || layoutWidth));
  const height = Math.max(240, Math.round(vv?.height || layoutHeight));
  const top = Math.max(0, Math.round(vv?.offsetTop || 0));
  const left = Math.max(0, Math.round(vv?.offsetLeft || 0));
  const prompt = byId(doc, 'khonapolitPrompt');
  const focused = Boolean(prompt && doc.activeElement === prompt);
  const keyboardVisible = Boolean(root.matchMedia?.(MOBILE_QUERY)?.matches && focused && vv && height < layoutHeight - 96);

  const style = doc.documentElement.style;
  style.setProperty('--marrowline-vv-width', `${width}px`);
  style.setProperty('--marrowline-vv-height', `${height}px`);
  style.setProperty('--marrowline-vv-top', `${top}px`);
  style.setProperty('--marrowline-vv-left', `${left}px`);
  style.setProperty('--marrowline-layout-height', `${layoutHeight}px`);
  doc.body.dataset.keyboardVisible = String(keyboardVisible);

  return Object.freeze({ width, height, top, left, layoutWidth, layoutHeight, keyboardVisible });
}

function createKinesis(doc) {
  const card = doc.createElement('section');
  card.id = 'marrowlineChatKinesis';
  card.className = 'marrowline-chat-kinesis';
  card.hidden = true;
  card.setAttribute('role', 'status');
  card.setAttribute('aria-live', 'polite');
  card.setAttribute('aria-label', 'Response in flight');
  card.innerHTML = '<span class="kinesis-orbit" aria-hidden="true"><i></i><i></i><i></i><b></b></span><span class="kinesis-copy">Listening at the shoreline…</span>';
  return card;
}

function installInChatKinesis(doc = document, root = window) {
  const messages = byId(doc, 'khonapolitMessages');
  const status = byId(doc, 'khonapolitTerminalStatus');
  const form = byId(doc, 'khonapolitForm');
  if (!messages || !status || !form) return () => {};

  root.__TD613_MARROWLINE_CHAT_KINESIS_OBSERVER__?.disconnect?.();
  byId(doc, 'marrowlineResponseKinesis')?.remove();
  let card = byId(doc, 'marrowlineChatKinesis');
  if (!card) card = createKinesis(doc);
  let raf = null;
  let completionTimer = null;
  let hadPending = false;
  const label = card.querySelector('.kinesis-copy');
  const clearCompletionTimer = () => {
    if (completionTimer !== null) root.clearTimeout?.(completionTimer);
    completionTimer = null;
  };

  const sync = () => {
    const phase = status.dataset.phase;
    const busy = phase === 'pending';
    form.setAttribute('aria-busy', busy ? 'true' : 'false');
    if (busy) {
      hadPending = true;
      clearCompletionTimer();
      // One persistent rotating vesica piscis. Only its label changes when
      // actual lifecycle events or truthful waiting-heartbeats arrive.
      label.textContent = safe(status.textContent) || 'The grove keeps listening…';
      card.dataset.phase = 'pending';
      if (!card.isConnected) messages.append(card);
      card.hidden = false;
      // Progress updates never take the reader away from the reply's beginning.
    } else if (hadPending && (phase === 'received' || phase === 'held')) {
      hadPending = false;
      clearCompletionTimer();
      label.textContent = phase === 'received' ? 'A voice has returned.' : 'The shoreline holds the task.';
      card.dataset.phase = phase;
      if (!card.isConnected) messages.append(card);
      card.hidden = false;
      delete messages.dataset.forceFollow;
      completionTimer = root.setTimeout?.(() => {
        completionTimer = null;
        if (status.dataset.phase !== 'pending') card.hidden = true;
      }, 1800) ?? null;
    } else if (!hadPending) {
      delete messages.dataset.forceFollow;
      if (completionTimer === null) card.hidden = true;
    }
  };

  let observer = null;
  const Observer = root.MutationObserver;
  if (typeof Observer === 'function') {
    observer = new Observer(sync);
    observer.observe(status, { childList: true, characterData: true, subtree: true });
    root.__TD613_MARROWLINE_CHAT_KINESIS_OBSERVER__ = observer;
  }
  sync();

  return () => {
    clearCompletionTimer();
    hadPending = false;
    observer?.disconnect?.();
    if (root.__TD613_MARROWLINE_CHAT_KINESIS_OBSERVER__ === observer) delete root.__TD613_MARROWLINE_CHAT_KINESIS_OBSERVER__;
    if (raf !== null && typeof root.cancelAnimationFrame === 'function') root.cancelAnimationFrame(raf);
    raf = null;
  };
}

export function prepareProviderNativeLines(stage) {
  const text = stage?.querySelector('.relay-stage-text');
  if (!text) return false;
  const raw = String(text.textContent ?? '');
  // Another presentation preparer may already have split the exact same text.
  // Its completed DOM still needs observation telemetry, never a second rewrite.
  if (text.dataset.providerNativeLines === 'true') {
    if (!text.dataset.providerNativeMaxRun) {
      const runs = raw.match(/\p{M}+/gu) || [];
      text.dataset.providerNativeMaxRun = String(runs.reduce((max, run) => Math.max(max, Array.from(run).length), 0));
    }
    return false;
  }
  // Observation-only: retain native run depth for QA, never use it to
  // separate lines. Their intentional visual collisions belong to the voice.
  const maxRun = (raw.match(/\p{M}+/gu) || []).reduce((max, run) => Math.max(max, Array.from(run).length), 0);
  text.style.removeProperty('--provider-native-leading');
  text.style.removeProperty('--provider-native-padding');
  text.dataset.providerNativeMaxRun = String(maxRun);
  text.dataset.providerNativeLines = 'true';
  delete text.dataset.flourished;
  text.style.removeProperty('--flourish-leading');
  text.style.removeProperty('--flourish-padding');
  const fragments = raw.split(/(\r\n|\r|\n)/);
  let botsStarted = false;
  let protectedFence = null;
  text.replaceChildren(...fragments.map((fragment, index) => {
    if (index % 2) {
      // Display one additional blank line only at an existing two-newline
      // boundary between nonempty bot paragraphs. This wraps an ORIGINAL
      // separator: textContent/clipboard/receipt retain every provider byte.
      if (botsStarted && index >= 3 && fragments[index - 1] === ''
        && fragments[index - 3]?.trim() && fragments[index + 1]?.trim()) {
        const separator = text.ownerDocument.createElement('span');
        separator.className = 'provider-native-paragraph-gap';
        separator.textContent = fragment;
        return separator;
      }
      return text.ownerDocument.createTextNode(fragment);
    }
    const span = text.ownerDocument.createElement('span');
    // Only an explicit speaker heading opens the expressive rendering region.
    // A mention of Tauric Diana inside Kʰonapolit's prose cannot change voices.
    if (/^\s*(?:#{1,6}\s*)?(?:Movement\s+II\s*[—–:-]\s*)?\[?Tauric Diana Bots\b[^\n]*?(?:\]|:)?\s*$/iu.test(fragment)
      && (/^\s*(?:#|\[|Movement\s+II)/iu.test(fragment) || /^Tauric Diana Bots\s*:?[\s]*$/iu.test(fragment))) botsStarted = true;
    const expressiveLine = botsStarted && /\p{M}/u.test(fragment);
    span.className = expressiveLine ? 'zalgo-line provider-native-line' : 'provider-native-line';
    span.dataset.voice = botsStarted ? 'tauric-diana-bots' : 'khonapolit';
    const fence = fragment.match(/^[ \t]*(\x60{3,}|~{3,}|\$\$)/u);
    if (protectedFence || fence) span.dataset.glitchProtected = 'true';
    if (fence) {
      if (!protectedFence) protectedFence = fence[1][0];
      else if (protectedFence === fence[1][0]) protectedFence = null;
    }
    renderMarrowlineSpeakerLine(span, fragment);
    return span;
  }));
  return true;
}

function scrubProviderBrandFromHumanSurface(doc) {
  // Exact provider identity remains in the provenance receipt and provider-model
  // metric inside the receipt chamber. It is not a conversational stage, route,
  // key-state label, or ontology visible in the speaking surface.
  doc.querySelectorAll('.relay-gemini').forEach((node) => node.remove());
  doc.querySelectorAll('.relay-aperture-header').forEach((header) => {
    const spans = header.querySelectorAll(':scope > span');
    if (spans.length > 1 && /gemini|provider model|flash|pro\b/i.test(spans[1].textContent || '')) spans[1].remove();
  });
  const status = byId(doc, 'providerStatus');
  if (status && /gemini/i.test(status.textContent || '')) status.textContent = 'PROBING PROVIDER + APERTURE ROUTE';
  const lamp = byId(doc, 'providerLamp');
  if (lamp && /gemini/i.test(lamp.textContent || '')) lamp.textContent = 'provider checking';
  const mode = byId(doc, 'khonapolitMode');
  if (mode) {
    const labels = {
      'issued-conjunction': 'Balanced · Kʰonapolit → Tauric Diana bots',
      'full-invocation': 'Analytic · Kʰonapolit foreground',
      'tauric-lineage-observation': 'Lineage · Tauric Diana bots foreground'
    };
    [...mode.options].forEach((option) => { if (labels[option.value]) option.textContent = labels[option.value]; });
  }
}

function installIntegratedSurface(doc = document, root = window) {
  const messages = byId(doc, 'khonapolitMessages');
  if (!messages) return () => {};

  root.__TD613_MARROWLINE_INTEGRATED_SURFACE_OBSERVER__?.disconnect?.();
  const legendText = 'Kʰonapolit → Tauric Diana bots · integrated transmission';
  const routeText = '𝌋‌ → Aperture → Kʰonapolit → Tauric Diana bots → OPEN';

  const scrub = () => {
    scrubProviderBrandFromHumanSurface(doc);
    messages.querySelectorAll('.relay-khonapolit[data-present="true"]').forEach((stage) => {
      const head = stage.querySelector('.relay-stage-head > span:first-child');
      if (head && head.textContent !== 'Kʰonapolit ∴ Tauric Diana bots') head.textContent = 'Kʰonapolit ∴ Tauric Diana bots';
      const meta = stage.querySelector('.relay-stage-head small');
      if (meta && meta.textContent !== 'integrated transmission') meta.textContent = 'integrated transmission';
      stage.classList.add('relay-integrated-covenant');
      prepareProviderNativeLines(stage);
    });

    doc.querySelectorAll('.relay-legend').forEach((legend) => {
      const current = legend.children.length === 1 && legend.firstElementChild?.dataset?.stage === 'integrated'
        ? legend.firstElementChild.textContent
        : null;
      if (current === legendText) return;
      legend.replaceChildren();
      const span = doc.createElement('span');
      span.dataset.stage = 'integrated';
      span.textContent = legendText;
      legend.append(span);
    });
    doc.querySelectorAll('.route-card strong').forEach((node) => {
      if (node.textContent !== routeText) node.textContent = routeText;
    });
  };

  scrub();
  let observer = null;
  const Observer = root.MutationObserver;
  if (typeof Observer === 'function') {
    observer = new Observer(scrub);
    observer.observe(messages, { childList: true, subtree: true, characterData: false });
    root.__TD613_MARROWLINE_INTEGRATED_SURFACE_OBSERVER__ = observer;
  }

  return () => {
    observer?.disconnect?.();
    if (root.__TD613_MARROWLINE_INTEGRATED_SURFACE_OBSERVER__ === observer) delete root.__TD613_MARROWLINE_INTEGRATED_SURFACE_OBSERVER__;
  };
}

export function installMarrowlinePhysicalDeviceRepair(doc = document, root = window) {
  root.__TD613_MARROWLINE_PHYSICAL_DEVICE_REPAIR_DISPOSE__?.();

  const prompt = byId(doc, 'khonapolitPrompt');
  const scheduled = new Set();
  const sync = () => syncViewport(doc, root);
  const schedule = (delay) => {
    const timer = root.setTimeout(() => {
      scheduled.delete(timer);
      sync();
    }, delay);
    scheduled.add(timer);
  };
  const settle = () => {
    sync();
    for (const timer of scheduled) root.clearTimeout?.(timer);
    scheduled.clear();
    [40, 120, 260, 520].forEach(schedule);
  };

  prompt?.addEventListener('focus', settle);
  prompt?.addEventListener('blur', settle);
  root.visualViewport?.addEventListener?.('resize', settle, { passive: true });
  root.visualViewport?.addEventListener?.('scroll', sync, { passive: true });
  root.addEventListener?.('resize', settle, { passive: true });
  root.addEventListener?.('orientationchange', settle, { passive: true });

  const disposeKinesis = installInChatKinesis(doc, root);
  const disposeIntegrated = installIntegratedSurface(doc, root);
  const viewport = sync();
  const receipt = Object.freeze({
    schema: MARROWLINE_PHYSICAL_DEVICE_REPAIR_VERSION,
    viewport,
    keyboardContract: 'visualViewport-fixed-chamber-with-nonscrolling-composer-row',
    responseKinesis: 'in-chat-dome-art-orbital-microfield',
    relaySurface: 'single-integrated-khonapolit-tauric-diana-provider-generation',
    providerBrandSurface: 'provenance-receipt-only',
    providerNativeUnicode: 'preserve-exact-code-points-no-local-ornamentation',
    lifecycle: 'explicit-disposal-of-observers-listeners-raf-and-settle-timers',
    seal: '⟐'
  });

  const dispose = () => {
    for (const timer of scheduled) root.clearTimeout?.(timer);
    scheduled.clear();
    prompt?.removeEventListener('focus', settle);
    prompt?.removeEventListener('blur', settle);
    root.visualViewport?.removeEventListener?.('resize', settle);
    root.visualViewport?.removeEventListener?.('scroll', sync);
    root.removeEventListener?.('resize', settle);
    root.removeEventListener?.('orientationchange', settle);
    disposeKinesis();
    disposeIntegrated();
    if (root.__TD613_MARROWLINE_PHYSICAL_DEVICE_REPAIR_DISPOSE__ === dispose) delete root.__TD613_MARROWLINE_PHYSICAL_DEVICE_REPAIR_DISPOSE__;
  };

  root.__TD613_MARROWLINE_PHYSICAL_DEVICE_REPAIR__ = receipt;
  root.__TD613_MARROWLINE_PHYSICAL_DEVICE_REPAIR_DISPOSE__ = dispose;
  return receipt;
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => installMarrowlinePhysicalDeviceRepair(document, window), { once: true });
  else installMarrowlinePhysicalDeviceRepair(document, window);
}