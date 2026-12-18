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
    const controls = root.querySelectorAll('textarea, input[type="file"], input[type="text"], input[type="url"], input[type="password"]');
    for (const el of controls) {
      if ('value' in el && el.value !== '') {
        el.value = '';
        if (el.id) clearedIds.push(el.id);
      }
    }
  }
  return { available: true, clearedIds };
}

export function resolveClientExecutionBoundary({
  locationProtocol = typeof window !== 'undefined' ? window.location?.protocol : 'http:',
  operatorSession = null,
} = {}) {
  if (locationProtocol === 'file:') return 'OFFLINE_STANDALONE';
  if (operatorSession && operatorSession.authenticated && operatorSession.boundary === 'OPERATOR_AUTHENTICATED') {
    return 'OPERATOR_AUTHENTICATED';
  }
  return 'PUBLIC_UNAUTHENTICATED';
}

export async function invalidateOperatorSessionOnExit({
  activeSession = null,
  sessionEndpoint = '/api/khonapolit?operation=recon-salon-session',
  fetchImpl = typeof fetch === 'function' ? fetch : null,
  locationProtocol = typeof window !== 'undefined' ? window.location?.protocol : 'file:',
  checkRemoteOnHosted = false,
  timeoutMs = 6_000,
} = {}) {
  const hadActiveSession = Boolean(activeSession && activeSession.authenticated);
  if (locationProtocol === 'file:') {
    return {
      schema: 'td613.recon-salon.operator-session-invalidation/v1',
      hadActiveSession,
      localCleanupComplete: true,
      localSessionCleared: true,
      remoteRevocationAttempted: false,
      remoteRevocationDispatched: false,
      remoteRevocationAcknowledged: false,
      remoteRevocationUnresolved: false,
      remoteStatus: 'NOT_APPLICABLE_OFFLINE',
      serverSessionRevoked: false,
      serverReceiptDigest: null,
      httpStatus: null,
      nextBoundary: 'OFFLINE_STANDALONE',
    };
  }

  const shouldNotifyServer = Boolean(hadActiveSession || checkRemoteOnHosted);
  if (!shouldNotifyServer) {
    return {
      schema: 'td613.recon-salon.operator-session-invalidation/v1',
      hadActiveSession: false,
      localCleanupComplete: true,
      localSessionCleared: true,
      remoteRevocationAttempted: false,
      remoteRevocationDispatched: false,
      remoteRevocationAcknowledged: false,
      remoteRevocationUnresolved: false,
      remoteStatus: 'NOT_APPLICABLE_NO_SESSION',
      serverSessionRevoked: false,
      serverReceiptDigest: null,
      httpStatus: null,
      nextBoundary: 'PUBLIC_UNAUTHENTICATED',
    };
  }

  if (!sessionEndpoint || typeof fetchImpl !== 'function') {
    return {
      schema: 'td613.recon-salon.operator-session-invalidation/v1',
      hadActiveSession,
      localCleanupComplete: true,
      localSessionCleared: true,
      remoteRevocationAttempted: true,
      remoteRevocationDispatched: false,
      remoteRevocationAcknowledged: false,
      remoteRevocationUnresolved: true,
      remoteStatus: 'UNRESOLVED_TRANSPORT_UNAVAILABLE',
      serverSessionRevoked: false,
      serverReceiptDigest: null,
      httpStatus: null,
      nextBoundary: 'PUBLIC_UNAUTHENTICATED',
    };
  }

  let remoteDispatched = false;
  let remoteAcknowledged = false;
  let remoteUnresolved = true;
  let remoteStatus = 'FAILED_TRANSPORT_UNRESOLVED';
  let serverSessionRevoked = false;
  let serverReceiptDigest = null;
  let httpStatus = null;
  let serverErrorCode = null;

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), Math.max(200, timeoutMs)) : null;

  try {
    const response = await fetchImpl(sessionEndpoint, {
      method: 'POST',
      credentials: 'same-origin',
      signal: controller ? controller.signal : undefined,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        schema: 'td613.recon-salon.session-request/v1',
        request_id: `verified-exit-${Date.now()}`,
        operation: 'session.verified-exit',
        execution_boundary: 'OPERATOR_AUTHENTICATED',
        intent: { nonce: activeSession?.intent_nonce || null },
        payload: { reason: 'VERIFIED_EXIT' },
      }),
    });

    remoteDispatched = Boolean(response && typeof response.status === 'number');
    httpStatus = remoteDispatched ? response.status : null;

    let body = null;
    if (response && typeof response.json === 'function') {
      try {
        body = await response.json();
      } catch {
        body = null;
      }
    }

    if (response?.ok && response.status === 200 && body?.ok === true && body?.data?.sessionRevoked === true) {
      remoteAcknowledged = true;
      remoteUnresolved = false;
      remoteStatus = 'ACKNOWLEDGED_SERVER_REVOKED';
      serverSessionRevoked = true;
      serverReceiptDigest = body?.receipt?.receipt_digest || null;
    } else {
      remoteAcknowledged = false;
      remoteUnresolved = true;
      serverErrorCode = body?.error?.code || null;
      remoteStatus = remoteDispatched ? 'UNRESOLVED_SERVER_ERROR_STATUS' : 'FAILED_TRANSPORT_UNRESOLVED';
      serverSessionRevoked = false;
    }
  } catch {
    // Transport rejection/timeout must never be reported as dispatched or revoked.
    remoteDispatched = false;
    remoteAcknowledged = false;
    remoteUnresolved = true;
    remoteStatus = 'FAILED_TRANSPORT_UNRESOLVED';
    serverSessionRevoked = false;
  } finally {
    if (timer) clearTimeout(timer);
  }

  return {
    schema: 'td613.recon-salon.operator-session-invalidation/v1',
    hadActiveSession,
    localCleanupComplete: true,
    localSessionCleared: true,
    remoteRevocationAttempted: true,
    remoteRevocationDispatched: remoteDispatched,
    remoteRevocationAcknowledged: remoteAcknowledged,
    remoteRevocationUnresolved: remoteUnresolved,
    remoteStatus,
    serverSessionRevoked,
    serverReceiptDigest,
    serverErrorCode,
    httpStatus,
    nextBoundary: 'PUBLIC_UNAUTHENTICATED',
  };
}

/**
 * Temporal custody lifecycle controller (RS-1861-R06 / R06.2):
 * Monotonic generation counter + tracked blob registry + AbortController cancellation.
 * Verified Exit / Case Reset advances generation so any pre-exit in-flight async work
 * is structurally unable to repopulate state, DOM, storage, or blob handles upon settling.
 */
export function createCustodyLifecycle({
  urlApi = typeof URL !== 'undefined' ? URL : null,
} = {}) {
  let generation = 1;
  let lastInvalidatedGeneration = 0;
  let lateCompletionDropCount = 0;
  const activeBlobs = new Set();
  const activeControllers = new Set();

  const revokeSingleBlob = (url) => {
    if (!url) return false;
    activeBlobs.delete(url);
    if (urlApi && typeof urlApi.revokeObjectURL === 'function') {
      try { urlApi.revokeObjectURL(url); } catch {}
    }
    return true;
  };

  return {
    getGeneration: () => generation,
    isCurrent: (gen) => Number(gen) === generation,
    registerBlobUrl(url, capturedGeneration = generation) {
      if (!url) return null;
      if (Number(capturedGeneration) !== generation) {
        if (urlApi && typeof urlApi.revokeObjectURL === 'function') {
          try { urlApi.revokeObjectURL(url); } catch {}
        }
        lateCompletionDropCount += 1;
        return null;
      }
      activeBlobs.add(url);
      return url;
    },
    revokeBlobUrl: revokeSingleBlob,
    revokeAllBlobs() {
      const urls = [...activeBlobs];
      for (const u of urls) revokeSingleBlob(u);
      return urls.length;
    },
    createAbortSignal() {
      if (typeof AbortController === 'undefined') return { controller: null, signal: undefined };
      const controller = new AbortController();
      activeControllers.add(controller);
      return {
        controller,
        signal: controller.signal,
        release: () => activeControllers.delete(controller),
      };
    },
    recordStaleDrop() {
      lateCompletionDropCount += 1;
      return lateCompletionDropCount;
    },
    advanceGeneration(reason = 'VERIFIED_EXIT') {
      lastInvalidatedGeneration = generation;
      generation += 1;
      const abortedPendingCount = activeControllers.size;
      for (const ctrl of [...activeControllers]) {
        try { ctrl.abort(reason); } catch {}
        activeControllers.delete(ctrl);
      }
      const revokedBlobCount = this.revokeAllBlobs();
      return {
        reason,
        previousGeneration: lastInvalidatedGeneration,
        currentGeneration: generation,
        abortedPendingCount,
        revokedBlobCount,
      };
    },
    async guardedAsync(taskFn, onCommit) {
      const captured = generation;
      try {
        const result = await taskFn();
        if (captured !== generation) {
          lateCompletionDropCount += 1;
          return { committed: false, stale: true, capturedGeneration: captured, currentGeneration: generation, result: null };
        }
        if (typeof onCommit === 'function') {
          await onCommit(result, captured);
        }
        return { committed: true, stale: false, capturedGeneration: captured, currentGeneration: generation, result };
      } catch (err) {
        if (captured !== generation) {
          lateCompletionDropCount += 1;
          return { committed: false, stale: true, capturedGeneration: captured, currentGeneration: generation, error: 'CANCELLED_STALE_EXIT' };
        }
        throw err;
      }
    },
    getStats: () => ({
      currentGeneration: generation,
      lastInvalidatedGeneration,
      activeBlobCount: activeBlobs.size,
      activeAbortControllerCount: activeControllers.size,
      lateCompletionDropCount,
    }),
  };
}

export function auditResidualCustody({
  doc = typeof document !== 'undefined' ? document : null,
  localStore = typeof localStorage !== 'undefined' ? localStorage : null,
  sessionStore = typeof sessionStorage !== 'undefined' ? sessionStorage : null,
  observatoryState = null,
  lifecycle = null,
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

  const lifecycleStats = lifecycle ? lifecycle.getStats() : null;
  const residualBlobCount = (lifecycleStats?.activeBlobCount ?? 0) + (observatoryState?.activeMaterialBlobUrl ? 1 : 0);

  const stateClean = observatoryState
    ? (!observatoryState.custodyLockResult &&
       !observatoryState.custodyRevealResult &&
       !observatoryState.missionPacketResult &&
       !observatoryState.sealedExportJson &&
       !observatoryState.opsecResult &&
       !observatoryState.opsecModalOpen &&
       !observatoryState.bridgeOpen &&
       !observatoryState.activeMaterialBlobUrl &&
       !observatoryState.operatorSession)
    : true;

  const passed = remainingOwnedSessionKeys.length === 0 &&
    remainingOwnedLocalKeys.length === 0 &&
    residualV21Inputs.length === 0 &&
    residualV21Outputs.length === 0 &&
    residualBlobCount === 0 &&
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
    blobHandles: {
      residualBlobCount,
      clean: residualBlobCount === 0,
    },
    operatorSessionClean: observatoryState ? !observatoryState.operatorSession : true,
    lifecycleAudit: lifecycleStats,
    observatoryStateClean: stateClean,
  };
}
