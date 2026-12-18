// Scoped Human Exit, Visual Rest, Privacy Shutter, Case Reset,
// and 7-Chamber V2.1 Residual Custody Audit (RS-1861-R06).
// Never wipes unrelated TD613 application state (e.g. Loom, Giving, Safe Harbor, Flight).

export const OBSERVATORY_STORAGE_PREFIX = 'td613.recon_salon.';

const OWNED_STORAGE_KEY_RE = /^(?:td613\.recon[-_]?salon\.|recon[-_]?salon[._:-]|wild[-_]?field\.recon[-_]?salon\.|observatory\.recon[-_]?salon\.|bell[-_]?archive\.)/i;

const V21_INPUT_IDS = Object.freeze([
  'hush-source-input',
  'salon-packet-input',
  'salon-gt-salt',
  'salon-params-salt',
  'salon-trusted-keys',
  'salon-file-input',
]);

const V21_OUTPUT_IDS = Object.freeze([
  'gates-grid',
  'counterexamples-list',
  'open-v21-output',
  'inquiry-reserve-ledger-output',
  'finite-output',
  'hush-output',
  'geometry-output',
  'adversarial-output',
  'salon-output',
  'salon-verify-output',
]);

export function isOwnedReconSalonStorageKey(key = '') {
  return OWNED_STORAGE_KEY_RE.test(String(key || ''));
}

function listStorageKeys(store) {
  if (!store) return [];
  const keys = [];
  if (typeof store.length === 'number' && typeof store.key === 'function') {
    for (let i = 0; i < store.length; i += 1) {
      const k = store.key(i);
      if (typeof k === 'string') keys.push(k);
    }
    return keys;
  }
  return Object.keys(store);
}

function removeKey(store, key) {
  if (!store) return;
  if (typeof store.removeItem === 'function') store.removeItem(key);
  else delete store[key];
}

export function clearScopedObservatoryStorage({
  localStore = typeof localStorage !== 'undefined' ? localStorage : null,
  sessionStore = typeof sessionStorage !== 'undefined' ? sessionStorage : null,
} = {}) {
  const removedSessionKeys = [];
  const removedLocalKeys = [];
  let preservedUnrelatedSessionCount = 0;
  let preservedUnrelatedLocalCount = 0;

  for (const k of listStorageKeys(sessionStore)) {
    if (isOwnedReconSalonStorageKey(k)) {
      removeKey(sessionStore, k);
      removedSessionKeys.push(k);
    } else {
      preservedUnrelatedSessionCount += 1;
    }
  }

  for (const k of listStorageKeys(localStore)) {
    if (isOwnedReconSalonStorageKey(k)) {
      removeKey(localStore, k);
      removedLocalKeys.push(k);
    } else {
      preservedUnrelatedLocalCount += 1;
    }
  }

  return {
    schema: 'td613.recon-salon.scoped-storage-cleanup/v1',
    scopedOnly: true,
    fullSessionClearCalled: false,
    removedSessionKeys,
    removedLocalKeys,
    preservedUnrelatedSessionCount,
    preservedUnrelatedLocalCount,
  };
}

export function scrubV21ChamberDom(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || typeof doc.getElementById !== 'function') {
    return { available: false, clearedInputs: [], clearedOutputs: [] };
  }
  const clearedInputs = [];
  const clearedOutputs = [];

  for (const id of V21_INPUT_IDS) {
    const el = doc.getElementById(id);
    if (!el) continue;
    if ('value' in el && el.value !== '') {
      el.value = '';
      clearedInputs.push(id);
    }
  }
  const reqArchived = doc.getElementById('salon-require-archived');
  if (reqArchived && 'checked' in reqArchived) reqArchived.checked = true;

  for (const id of V21_OUTPUT_IDS) {
    const el = doc.getElementById(id);
    if (!el) continue;
    if (el.innerHTML && el.innerHTML.trim() !== '') {
      clearedOutputs.push(id);
    }
    el.innerHTML = '';
  }

  const banner = doc.getElementById('gates-status-banner');
  if (banner) banner.textContent = 'Ready.';
  const ceBox = doc.getElementById('counterexamples-box');
  if (ceBox) ceBox.hidden = true;

  const v21Host = doc.getElementById('v21-frozen-host');
  const v21Dock = doc.getElementById('v21-hidden-dock');
  if (v21Host) {
    v21Host.hidden = true;
    if (v21Dock && v21Host.parentNode !== v21Dock && typeof v21Dock.appendChild === 'function') {
      v21Dock.appendChild(v21Host);
    }
  }

  return {
    available: true,
    clearedInputs,
    clearedOutputs,
  };
}

export function scrubTransientObservatoryInputs(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || typeof doc.querySelectorAll !== 'function') {
    return { available: false, clearedIds: [] };
  }
  const clearedIds = [];
  const roots = [doc.getElementById('opsec-modal'), doc.getElementById('obs-main-stage')].filter(Boolean);
  for (const root of roots) {
    const controls = root.querySelectorAll('textarea, input[type="file"], input[type="text"], input[type="url"]');
    for (const el of controls) {
      if ('value' in el && el.value !== '') {
        el.value = '';
        if (el.id) clearedIds.push(el.id);
      }
    }
  }
  return { available: true, clearedIds };
}

export function auditResidualCustody({
  doc = typeof document !== 'undefined' ? document : null,
  localStore = typeof localStorage !== 'undefined' ? localStorage : null,
  sessionStore = typeof sessionStorage !== 'undefined' ? sessionStorage : null,
  observatoryState = null,
} = {}) {
  const remainingOwnedSessionKeys = listStorageKeys(sessionStore).filter(isOwnedReconSalonStorageKey);
  const remainingOwnedLocalKeys = listStorageKeys(localStore).filter(isOwnedReconSalonStorageKey);
  const preservedUnrelatedSessionKeys = listStorageKeys(sessionStore).filter((k) => !isOwnedReconSalonStorageKey(k));
  const preservedUnrelatedLocalKeys = listStorageKeys(localStore).filter((k) => !isOwnedReconSalonStorageKey(k));

  const residualV21Inputs = [];
  const residualV21Outputs = [];
  if (doc && typeof doc.getElementById === 'function') {
    for (const id of V21_INPUT_IDS) {
      const el = doc.getElementById(id);
      if (el && 'value' in el && String(el.value || '').trim().length > 0) {
        residualV21Inputs.push(id);
      }
    }
    for (const id of V21_OUTPUT_IDS) {
      const el = doc.getElementById(id);
      if (el && String(el.innerHTML || '').trim().length > 0) {
        residualV21Outputs.push(id);
      }
    }
  }

  const stateClean = observatoryState
    ? (!observatoryState.custodyLockResult &&
       !observatoryState.custodyRevealResult &&
       !observatoryState.missionPacketResult &&
       !observatoryState.sealedExportJson &&
       !observatoryState.opsecResult &&
       !observatoryState.opsecModalOpen &&
       !observatoryState.bridgeOpen)
    : true;

  const passed = remainingOwnedSessionKeys.length === 0 &&
    remainingOwnedLocalKeys.length === 0 &&
    residualV21Inputs.length === 0 &&
    residualV21Outputs.length === 0 &&
    stateClean;

  return {
    schema: 'td613.recon-salon.residual-custody-audit/v1',
    passed,
    storage: {
      remainingOwnedSessionKeys,
      remainingOwnedLocalKeys,
      preservedUnrelatedSessionCount: preservedUnrelatedSessionKeys.length,
      preservedUnrelatedLocalCount: preservedUnrelatedLocalKeys.length,
    },
    sevenChamberDom: {
      residualV21Inputs,
      residualV21Outputs,
      clean: residualV21Inputs.length === 0 && residualV21Outputs.length === 0,
    },
    observatoryStateClean: stateClean,
  };
}
