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
  const roots = [
    doc.getElementById('opsec-modal'),
    doc.getElementById('operator-ingress-modal'),
    doc.getElementById('obs-main-stage'),
  ].filter(Boolean);
  for (const root of roots) {
    const controls = root.querySelectorAll('textarea, input[type="file"], input[type="text"], input[type="url"], input[type="password"], input[type="number"], input:not([type])');
    for (const el of controls) {
      if ('value' in el && el.value !== '') {
        el.value = '';
        if (el.id) clearedIds.push(el.id);
      }
    }
  }
  return { available: true, clearedIds };
}

export const SESSION_LIFECYCLE_STATES = Object.freeze({
  OFFLINE_STANDALONE: 'OFFLINE_STANDALONE',
  HOSTED_STATUS_UNRESOLVED: 'HOSTED_STATUS_UNRESOLVED',
  CONFIRMED_ANONYMOUS: 'CONFIRMED_ANONYMOUS',
  SESSION_TRANSITION_PENDING: 'SESSION_TRANSITION_PENDING',
  AUTHENTICATED: 'AUTHENTICATED',
  REVOCATION_PENDING: 'REVOCATION_PENDING',
  REVOCATION_ACKNOWLEDGED: 'REVOCATION_ACKNOWLEDGED',
  REVOCATION_UNRESOLVED: 'REVOCATION_UNRESOLVED',
});

export function initialSessionLifecycleState({
  locationProtocol = typeof window !== 'undefined' ? window.location?.protocol : 'http:',
} = {}) {
  if (locationProtocol === 'file:') return SESSION_LIFECYCLE_STATES.OFFLINE_STANDALONE;
  return SESSION_LIFECYCLE_STATES.HOSTED_STATUS_UNRESOLVED;
}

export function describeOperatorBoundaryPosture({
  locationProtocol = typeof window !== 'undefined' ? window.location?.protocol : 'http:',
  sessionLifecycleState = initialSessionLifecycleState({ locationProtocol }),
  executionBoundary = resolveClientExecutionBoundary({ locationProtocol, operatorSession: null }),
  preEgressHook = null,
} = {}) {
  const isOffline = locationProtocol === 'file:';
  return {
    schema: 'td613.recon-salon.operator-boundary-posture/v1',
    integratedHostedSessionGate: {
      status: isOffline ? 'INAPPLICABLE_OFFLINE_STANDALONE' : 'ACTIVE_HOSTED_BOUNDARY',
      endpoint: '/api/khonapolit?operation=recon-salon-session',
      sessionLifecycleState,
      executionBoundary,
      governs: 'Hosted operator login, cookie custody, nonce rotation, durable revocation, and server-restricted operations',
    },
    stagedPreEgressRelayHook: {
      mode: preEgressHook?.mode || 'STAGED_POST_CI_NOT_ACTIVE',
      gateActive: Boolean(preEgressHook?.gateActive),
      governs: 'Client-side outbound network relay inspection (localhost/BYOK); remains advisory and non-dispatching independent of hosted session authentication',
    },
  };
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

async function postSessionJson(fetchImpl, sessionEndpoint, bodyPayload, timeoutMs) {
  let remoteDispatched = false;
  let httpStatus = null;
  let body = null;
  let ok = false;

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), Math.max(200, timeoutMs)) : null;

  try {
    const response = await fetchImpl(sessionEndpoint, {
      method: 'POST',
      credentials: 'same-origin',
      signal: controller ? controller.signal : undefined,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyPayload),
    });

    remoteDispatched = Boolean(response && typeof response.status === 'number');
    httpStatus = remoteDispatched ? response.status : null;
    ok = Boolean(response?.ok && response.status === 200);

    if (response && typeof response.json === 'function') {
      try {
        body = await response.json();
      } catch {
        body = null;
      }
    }
    return {
      transportFailed: !remoteDispatched,
      remoteDispatched,
      httpStatus,
      ok,
      body,
    };
  } catch {
    return {
      transportFailed: true,
      remoteDispatched: false,
      httpStatus: null,
      ok: false,
      body: null,
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function invalidateOperatorSessionOnExit({
  activeSession = null,
  sessionLifecycleState = undefined,
  hasPendingTransition = false,
  pendingTransitionsPromise = null,
  exitReason = 'VERIFIED_EXIT',
  sessionEndpoint = '/api/khonapolit?operation=recon-salon-session',
  fetchImpl = typeof fetch === 'function' ? fetch : null,
  locationProtocol = typeof window !== 'undefined' ? window.location?.protocol : 'file:',
  checkRemoteOnHosted = true,
  timeoutMs = 6_000,
} = {}) {
  const hadActiveSession = Boolean(activeSession && activeSession.authenticated);
  if (locationProtocol === 'file:') {
    return {
      schema: 'td613.recon-salon.operator-session-invalidation/v1',
      hadActiveSession,
      confirmedAnonymousBeforeExit: false,
      localCleanupComplete: true,
      localSessionCleared: true,
      remoteRevocationAttempted: false,
      remoteRevocationDispatched: false,
      remoteRevocationAcknowledged: false,
      remoteRevocationUnresolved: false,
      remoteStatus: 'NOT_APPLICABLE_OFFLINE',
      resultingLifecycleState: SESSION_LIFECYCLE_STATES.OFFLINE_STANDALONE,
      serverSessionRevoked: false,
      authoritativeServerSessionExisted: false,
      reconciledViaStatusProbe: false,
      serverReceiptDigest: null,
      serverErrorCode: null,
      httpStatus: null,
      nextBoundary: 'OFFLINE_STANDALONE',
    };
  }

  // OG-04.3: On hosted same-origin contexts, prior CONFIRMED_ANONYMOUS or REVOCATION_ACKNOWLEDGED
  // client states can be invalidated by another tab/window authenticating with the shared HttpOnly
  // cookie jar. Always reconcile against the authoritative server boundary unless an explicit
  // non-hosted caller opts out while genuinely holding no active session or pending transition.
  const normalizedPriorState = Object.values(SESSION_LIFECYCLE_STATES).includes(sessionLifecycleState)
    ? sessionLifecycleState
    : (hadActiveSession ? SESSION_LIFECYCLE_STATES.AUTHENTICATED : SESSION_LIFECYCLE_STATES.HOSTED_STATUS_UNRESOLVED);

  const canSkipHostedReconciliation = Boolean(
    checkRemoteOnHosted === false
    && !hadActiveSession
    && !hasPendingTransition
    && (normalizedPriorState === SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS
      || normalizedPriorState === SESSION_LIFECYCLE_STATES.REVOCATION_ACKNOWLEDGED),
  );

  if (canSkipHostedReconciliation) {
    return {
      schema: 'td613.recon-salon.operator-session-invalidation/v1',
      hadActiveSession: false,
      confirmedAnonymousBeforeExit: true,
      localCleanupComplete: true,
      localSessionCleared: true,
      remoteRevocationAttempted: false,
      remoteRevocationDispatched: false,
      remoteRevocationAcknowledged: false,
      remoteRevocationUnresolved: false,
      remoteStatus: 'NOT_APPLICABLE_CONFIRMED_ANONYMOUS',
      resultingLifecycleState: SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS,
      serverSessionRevoked: false,
      authoritativeServerSessionExisted: false,
      reconciledViaStatusProbe: false,
      serverReceiptDigest: null,
      serverErrorCode: null,
      httpStatus: null,
      nextBoundary: 'PUBLIC_UNAUTHENTICATED',
    };
  }

  if (pendingTransitionsPromise && typeof pendingTransitionsPromise.then === 'function') {
    const settleCapMs = Math.min(1_500, Math.max(100, timeoutMs));
    await Promise.race([
      Promise.resolve(pendingTransitionsPromise).catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, settleCapMs)),
    ]);
  }

  if (!sessionEndpoint || typeof fetchImpl !== 'function') {
    return {
      schema: 'td613.recon-salon.operator-session-invalidation/v1',
      hadActiveSession,
      confirmedAnonymousBeforeExit: false,
      localCleanupComplete: true,
      localSessionCleared: true,
      remoteRevocationAttempted: true,
      remoteRevocationDispatched: false,
      remoteRevocationAcknowledged: false,
      remoteRevocationUnresolved: true,
      remoteStatus: 'UNRESOLVED_TRANSPORT_UNAVAILABLE',
      resultingLifecycleState: SESSION_LIFECYCLE_STATES.REVOCATION_UNRESOLVED,
      serverSessionRevoked: false,
      authoritativeServerSessionExisted: hadActiveSession ? true : null,
      reconciledViaStatusProbe: false,
      serverReceiptDigest: null,
      serverErrorCode: null,
      httpStatus: null,
      nextBoundary: 'PUBLIC_UNAUTHENTICATED',
    };
  }

  // Fast path: known authenticated client session with an active intent nonce and no pending transition
  if (hadActiveSession && activeSession?.intent_nonce && !hasPendingTransition) {
    const directRes = await postSessionJson(fetchImpl, sessionEndpoint, {
      schema: 'td613.recon-salon.session-request/v1',
      request_id: `verified-exit-${Date.now()}`,
      operation: 'session.verified-exit',
      execution_boundary: 'OPERATOR_AUTHENTICATED',
      intent: { nonce: activeSession.intent_nonce },
      payload: { reason: exitReason },
    }, timeoutMs);

    if (directRes.transportFailed) {
      return {
        schema: 'td613.recon-salon.operator-session-invalidation/v1',
        hadActiveSession: true,
        confirmedAnonymousBeforeExit: false,
        localCleanupComplete: true,
        localSessionCleared: true,
        remoteRevocationAttempted: true,
        remoteRevocationDispatched: false,
        remoteRevocationAcknowledged: false,
        remoteRevocationUnresolved: true,
        remoteStatus: 'FAILED_TRANSPORT_UNRESOLVED',
        resultingLifecycleState: SESSION_LIFECYCLE_STATES.REVOCATION_UNRESOLVED,
        serverSessionRevoked: false,
        authoritativeServerSessionExisted: true,
        reconciledViaStatusProbe: false,
        serverReceiptDigest: null,
        serverErrorCode: null,
        httpStatus: null,
        nextBoundary: 'PUBLIC_UNAUTHENTICATED',
      };
    }

    if (directRes.ok && directRes.body?.ok === true && directRes.body?.data?.sessionRevoked === true) {
      return {
        schema: 'td613.recon-salon.operator-session-invalidation/v1',
        hadActiveSession: true,
        confirmedAnonymousBeforeExit: false,
        localCleanupComplete: true,
        localSessionCleared: true,
        remoteRevocationAttempted: true,
        remoteRevocationDispatched: true,
        remoteRevocationAcknowledged: true,
        remoteRevocationUnresolved: false,
        remoteStatus: 'ACKNOWLEDGED_SERVER_REVOKED',
        resultingLifecycleState: SESSION_LIFECYCLE_STATES.REVOCATION_ACKNOWLEDGED,
        serverSessionRevoked: true,
        authoritativeServerSessionExisted: true,
        reconciledViaStatusProbe: false,
        serverReceiptDigest: directRes.body?.receipt?.receipt_digest || null,
        serverErrorCode: null,
        httpStatus: directRes.httpStatus,
        nextBoundary: 'PUBLIC_UNAUTHENTICATED',
      };
    }

    const directErr = directRes.body?.error?.code || null;
    const shouldReconcileStatus = directRes.httpStatus === 401
      || (directRes.httpStatus === 403 && ['invalid-intent-nonce', 'replayed-intent-nonce'].includes(directErr));
    if (!shouldReconcileStatus) {
      return {
        schema: 'td613.recon-salon.operator-session-invalidation/v1',
        hadActiveSession: true,
        confirmedAnonymousBeforeExit: false,
        localCleanupComplete: true,
        localSessionCleared: true,
        remoteRevocationAttempted: true,
        remoteRevocationDispatched: true,
        remoteRevocationAcknowledged: false,
        remoteRevocationUnresolved: true,
        remoteStatus: 'UNRESOLVED_SERVER_ERROR_STATUS',
        resultingLifecycleState: SESSION_LIFECYCLE_STATES.REVOCATION_UNRESOLVED,
        serverSessionRevoked: false,
        authoritativeServerSessionExisted: true,
        reconciledViaStatusProbe: false,
        serverReceiptDigest: null,
        serverErrorCode: directErr,
        httpStatus: directRes.httpStatus,
        nextBoundary: 'PUBLIC_UNAUTHENTICATED',
      };
    }
    // Rotated or mismatched nonce 403 falls through to authoritative session.status reconciliation below.
  }

  // Authoritative reconciliation path (unresolved startup, pending transition, missing nonce, or rotated nonce)
  const statusRes = await postSessionJson(fetchImpl, sessionEndpoint, {
    schema: 'td613.recon-salon.session-request/v1',
    request_id: `reconcile-status-${Date.now()}`,
    operation: 'session.status',
    execution_boundary: 'PUBLIC_UNAUTHENTICATED',
    payload: {},
  }, timeoutMs);

  if (statusRes.transportFailed) {
    return {
      schema: 'td613.recon-salon.operator-session-invalidation/v1',
      hadActiveSession,
      confirmedAnonymousBeforeExit: false,
      localCleanupComplete: true,
      localSessionCleared: true,
      remoteRevocationAttempted: true,
      remoteRevocationDispatched: false,
      remoteRevocationAcknowledged: false,
      remoteRevocationUnresolved: true,
      remoteStatus: 'FAILED_TRANSPORT_UNRESOLVED',
      resultingLifecycleState: SESSION_LIFECYCLE_STATES.REVOCATION_UNRESOLVED,
      serverSessionRevoked: false,
      authoritativeServerSessionExisted: null,
      reconciledViaStatusProbe: true,
      serverReceiptDigest: null,
      serverErrorCode: null,
      httpStatus: null,
      nextBoundary: 'PUBLIC_UNAUTHENTICATED',
    };
  }

  if (!statusRes.ok || statusRes.body?.ok !== true || !statusRes.body?.session) {
    return {
      schema: 'td613.recon-salon.operator-session-invalidation/v1',
      hadActiveSession,
      confirmedAnonymousBeforeExit: false,
      localCleanupComplete: true,
      localSessionCleared: true,
      remoteRevocationAttempted: true,
      remoteRevocationDispatched: true,
      remoteRevocationAcknowledged: false,
      remoteRevocationUnresolved: true,
      remoteStatus: 'UNRESOLVED_SERVER_ERROR_STATUS',
      resultingLifecycleState: SESSION_LIFECYCLE_STATES.REVOCATION_UNRESOLVED,
      serverSessionRevoked: false,
      authoritativeServerSessionExisted: null,
      reconciledViaStatusProbe: true,
      serverReceiptDigest: null,
      serverErrorCode: statusRes.body?.error?.code || null,
      httpStatus: statusRes.httpStatus,
      nextBoundary: 'PUBLIC_UNAUTHENTICATED',
    };
  }

  if (statusRes.body.session.authenticated !== true) {
    return {
      schema: 'td613.recon-salon.operator-session-invalidation/v1',
      hadActiveSession: false,
      confirmedAnonymousBeforeExit: false,
      localCleanupComplete: true,
      localSessionCleared: true,
      remoteRevocationAttempted: true,
      remoteRevocationDispatched: true,
      remoteRevocationAcknowledged: true,
      remoteRevocationUnresolved: false,
      remoteStatus: 'CONFIRMED_NO_SERVER_SESSION_ON_RECONCILIATION',
      resultingLifecycleState: SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS,
      serverSessionRevoked: false,
      authoritativeServerSessionExisted: false,
      reconciledViaStatusProbe: true,
      serverReceiptDigest: statusRes.body?.receipt?.receipt_digest || null,
      serverErrorCode: null,
      httpStatus: statusRes.httpStatus,
      nextBoundary: 'PUBLIC_UNAUTHENTICATED',
    };
  }

  const exitRes = await postSessionJson(fetchImpl, sessionEndpoint, {
    schema: 'td613.recon-salon.session-request/v1',
    request_id: `reconcile-exit-${Date.now()}`,
    operation: 'session.verified-exit',
    execution_boundary: 'OPERATOR_AUTHENTICATED',
    intent: { nonce: statusRes.body.session.intent_nonce || null },
    payload: { reason: exitReason },
  }, timeoutMs);

  if (exitRes.transportFailed) {
    return {
      schema: 'td613.recon-salon.operator-session-invalidation/v1',
      hadActiveSession: true,
      confirmedAnonymousBeforeExit: false,
      localCleanupComplete: true,
      localSessionCleared: true,
      remoteRevocationAttempted: true,
      remoteRevocationDispatched: false,
      remoteRevocationAcknowledged: false,
      remoteRevocationUnresolved: true,
      remoteStatus: 'FAILED_TRANSPORT_UNRESOLVED',
      resultingLifecycleState: SESSION_LIFECYCLE_STATES.REVOCATION_UNRESOLVED,
      serverSessionRevoked: false,
      authoritativeServerSessionExisted: true,
      reconciledViaStatusProbe: true,
      serverReceiptDigest: null,
      serverErrorCode: null,
      httpStatus: null,
      nextBoundary: 'PUBLIC_UNAUTHENTICATED',
    };
  }

  if (exitRes.ok && exitRes.body?.ok === true && exitRes.body?.data?.sessionRevoked === true) {
    return {
      schema: 'td613.recon-salon.operator-session-invalidation/v1',
      hadActiveSession: true,
      confirmedAnonymousBeforeExit: false,
      localCleanupComplete: true,
      localSessionCleared: true,
      remoteRevocationAttempted: true,
      remoteRevocationDispatched: true,
      remoteRevocationAcknowledged: true,
      remoteRevocationUnresolved: false,
      remoteStatus: 'ACKNOWLEDGED_SERVER_REVOKED',
      resultingLifecycleState: SESSION_LIFECYCLE_STATES.REVOCATION_ACKNOWLEDGED,
      serverSessionRevoked: true,
      authoritativeServerSessionExisted: true,
      reconciledViaStatusProbe: true,
      serverReceiptDigest: exitRes.body?.receipt?.receipt_digest || null,
      serverErrorCode: null,
      httpStatus: exitRes.httpStatus,
      nextBoundary: 'PUBLIC_UNAUTHENTICATED',
    };
  }

  return {
    schema: 'td613.recon-salon.operator-session-invalidation/v1',
    hadActiveSession: true,
    confirmedAnonymousBeforeExit: false,
    localCleanupComplete: true,
    localSessionCleared: true,
    remoteRevocationAttempted: true,
    remoteRevocationDispatched: true,
    remoteRevocationAcknowledged: false,
    remoteRevocationUnresolved: true,
    remoteStatus: 'UNRESOLVED_SERVER_ERROR_STATUS',
    resultingLifecycleState: SESSION_LIFECYCLE_STATES.REVOCATION_UNRESOLVED,
    serverSessionRevoked: false,
    authoritativeServerSessionExisted: true,
    reconciledViaStatusProbe: true,
    serverReceiptDigest: null,
    serverErrorCode: exitRes.body?.error?.code || null,
    httpStatus: exitRes.httpStatus,
    nextBoundary: 'PUBLIC_UNAUTHENTICATED',
  };
}

/**
 * Native FADT quotient adjudication for OG-04.2 REPORT_NO_SESSION vs authoritative custody reconciliation.
 * Evaluates naive (locationProtocol, hasClientSession) projection against conditioned (locationProtocol,
 * sessionLifecycleState, hasPendingTransition) custody coordinates across synthetic negative and positive witnesses.
 */
export function auditSessionReconciliationQuotient(observedCases = null) {
  const cases = Array.isArray(observedCases) && observedCases.length > 0
    ? observedCases
    : [
        {
          id: 'offline-file',
          locationProtocol: 'file:',
          hasClientSession: false,
          sessionLifecycleState: SESSION_LIFECYCLE_STATES.OFFLINE_STANDALONE,
          hasPendingTransition: false,
          authoritativeServerSessionExists: false,
          mustReconcileRemotely: false,
        },
        {
          id: 'confirmed-anonymous-shared-origin-exit',
          locationProtocol: 'https:',
          hasClientSession: false,
          sessionLifecycleState: SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS,
          hasPendingTransition: false,
          authoritativeServerSessionExists: true,
          mustReconcileRemotely: true,
        },
        {
          id: 'prior-revocation-shared-origin-exit',
          locationProtocol: 'https:',
          hasClientSession: false,
          sessionLifecycleState: SESSION_LIFECYCLE_STATES.REVOCATION_ACKNOWLEDGED,
          hasPendingTransition: false,
          authoritativeServerSessionExists: true,
          mustReconcileRemotely: true,
        },
        {
          id: 'unresolved-startup-anonymous-server',
          locationProtocol: 'https:',
          hasClientSession: false,
          sessionLifecycleState: SESSION_LIFECYCLE_STATES.HOSTED_STATUS_UNRESOLVED,
          hasPendingTransition: true,
          authoritativeServerSessionExists: false,
          mustReconcileRemotely: true,
        },
        {
          id: 'unresolved-startup-live-server-session',
          locationProtocol: 'https:',
          hasClientSession: false,
          sessionLifecycleState: SESSION_LIFECYCLE_STATES.HOSTED_STATUS_UNRESOLVED,
          hasPendingTransition: true,
          authoritativeServerSessionExists: true,
          mustReconcileRemotely: true,
        },
        {
          id: 'delayed-login-pending-exit',
          locationProtocol: 'https:',
          hasClientSession: false,
          sessionLifecycleState: SESSION_LIFECYCLE_STATES.SESSION_TRANSITION_PENDING,
          hasPendingTransition: true,
          authoritativeServerSessionExists: true,
          mustReconcileRemotely: true,
        },
        {
          id: 'authenticated-ordinary-exit',
          locationProtocol: 'https:',
          hasClientSession: true,
          sessionLifecycleState: SESSION_LIFECYCLE_STATES.AUTHENTICATED,
          hasPendingTransition: false,
          authoritativeServerSessionExists: true,
          mustReconcileRemotely: true,
        },
      ];

  const naiveFibers = new Map();
  const restoredFibers = new Map();
  for (const c of cases) {
    const naiveKey = `clientSession:${Boolean(c.hasClientSession)}`;
    if (!naiveFibers.has(naiveKey)) naiveFibers.set(naiveKey, new Set());
    naiveFibers.get(naiveKey).add(c.mustReconcileRemotely);

    const restoredKey = `${c.locationProtocol}|state:${c.sessionLifecycleState}|pending:${Boolean(c.hasPendingTransition)}`;
    if (!restoredFibers.has(restoredKey)) restoredFibers.set(restoredKey, new Set());
    restoredFibers.get(restoredKey).add(c.mustReconcileRemotely);
  }

  const naiveCollapsing = [...naiveFibers.entries()]
    .filter(([, outcomes]) => outcomes.size > 1)
    .map(([fiber]) => fiber);
  const restoredCollapsing = [...restoredFibers.entries()]
    .filter(([, outcomes]) => outcomes.size > 1)
    .map(([fiber]) => fiber);

  return {
    schema: 'td613.recon-salon.session-reconciliation-fadt-audit/v1',
    target_property: 'REPORT_NO_SESSION',
    evaluated_cases: cases.length,
    naive_status: naiveCollapsing.length > 0 ? 'PROJECTION_ERASES_TARGET' : 'EXACT',
    condition_required: naiveCollapsing.length > 0,
    naive_report_no_session_collapsing_fibers: naiveCollapsing.length,
    naive_collapsing_keys: naiveCollapsing,
    exact_descent_on_naive_projection: naiveCollapsing.length === 0 && cases.length > 0,
    restored_report_no_session_collapsing_fibers: restoredCollapsing.length,
    exact_descent_restored: restoredCollapsing.length === 0 && cases.length > 0,
    resolved: naiveCollapsing.length > 0 && restoredCollapsing.length === 0,
    empirical_replication_count: 0,
    release_authority: false,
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
  const activeLocalBoundaries = new Set();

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
    registerLocalBoundary(boundaryHandle) {
      if (!boundaryHandle || typeof boundaryHandle !== 'object') return null;
      activeLocalBoundaries.add(boundaryHandle);
      return boundaryHandle;
    },
    async terminateLocalBoundaries(reason = 'VERIFIED_EXIT') {
      const handles = [...activeLocalBoundaries];
      if (handles.length === 0) {
        return {
          attempted: false,
          terminatedCount: 0,
          unresolvedCount: 0,
          status: 'NONE_ACTIVE',
        };
      }
      let terminatedCount = 0;
      let unresolvedCount = 0;
      for (const h of handles) {
        activeLocalBoundaries.delete(h);
        try {
          if (typeof h.stop === 'function') {
            const result = await h.stop(reason);
            if (result?.terminated === false || result?.remote_acknowledged === false) throw new Error('TERMINATION_UNCONFIRMED');
          } else if (typeof h.close === 'function') {
            const result = await h.close(reason);
            if (result?.terminated === false || result?.remote_acknowledged === false) throw new Error('TERMINATION_UNCONFIRMED');
          } else if (typeof h.terminate === 'function') {
            const result = await h.terminate(reason);
            if (result?.terminated === false || result?.remote_acknowledged === false) throw new Error('TERMINATION_UNCONFIRMED');
          } else throw new Error('TERMINATION_UNSUPPORTED');
          terminatedCount += 1;
        } catch {
          unresolvedCount += 1;
        }
      }
      return {
        attempted: true,
        terminatedCount,
        unresolvedCount,
        status: unresolvedCount > 0 ? 'TERMINATION_UNRESOLVED' : 'TERMINATED_CLEANLY',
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
      activeLocalBoundaryCount: activeLocalBoundaries.size,
      lateCompletionDropCount,
    }),
  };
}

/**
 * Unified Four-Way Return & Custody Exit (V1 + V2):
 * Keeps four distinct operational outcomes strictly separated:
 *  1) localCleanup (generation advancement, storage/DOM/blob revocation)
 *  2) privateProcessTermination (isolated local secret-boundary process shutdown & zeroization attempt)
 *  3) hostedSessionReconciliation (OG-04.3 authoritative remote session reconciliation)
 *  4) residualExternalNotice (honest non-claim that externally disclosed data cannot be clawed back)
 */
export async function executeFourWayCustodyExit({
  lifecycle = null,
  activeSession = null,
  sessionLifecycleState = undefined,
  hasPendingTransition = false,
  pendingTransitionsPromise = null,
  exitReason = 'VERIFIED_EXIT',
  sessionEndpoint = '/api/khonapolit?operation=recon-salon-session',
  fetchImpl = typeof fetch === 'function' ? fetch : null,
  locationProtocol = typeof window !== 'undefined' ? window.location?.protocol : 'file:',
  doc = typeof document !== 'undefined' ? document : null,
  localStore = typeof localStorage !== 'undefined' ? localStorage : null,
  sessionStore = typeof sessionStorage !== 'undefined' ? sessionStorage : null,
  observatoryState = null,
  externalReceiversPreviouslyNotified = [],
} = {}) {
  const genTransition = lifecycle
    ? lifecycle.advanceGeneration(exitReason)
    : { reason: exitReason, previousGeneration: 0, currentGeneration: 1, abortedPendingCount: 0, revokedBlobCount: 0 };

  const storageCleanup = clearScopedObservatoryStorage({ localStore, sessionStore });
  const domCleanup = scrubV21ChamberDom(doc);
  const transientCleanup = scrubTransientObservatoryInputs(doc);
  const privateProcessTermination = lifecycle
    ? await lifecycle.terminateLocalBoundaries(exitReason)
    : { attempted: false, terminatedCount: 0, unresolvedCount: 0, status: 'NONE_ACTIVE' };

  const hostedSessionReconciliation = await invalidateOperatorSessionOnExit({
    activeSession,
    sessionLifecycleState,
    hasPendingTransition,
    pendingTransitionsPromise,
    exitReason,
    sessionEndpoint,
    fetchImpl,
    locationProtocol,
  });

  const externalList = Array.isArray(externalReceiversPreviouslyNotified)
    ? [...new Set(externalReceiversPreviouslyNotified.map(String).filter(Boolean))]
    : [];

  return {
    schema: 'td613.recon-salon.four-way-custody-exit/v1',
    exitReason,
    postconditions: {
      localCleanup: {
        complete: Boolean(storageCleanup.scopedOnly),
        generationTransition: genTransition,
        storageCleanup,
        domCleanup,
        transientCleanup,
      },
      privateProcessTermination,
      hostedSessionReconciliation,
      residualExternalNotice: {
        externalReceiversNotifiedCount: externalList.length,
        externalReceiversNotified: externalList,
        universalPhysicalErasureClaimed: false,
        note: externalList.length > 0
          ? 'External providers or collaborators already contacted retain whatever observations left this device; local exit stops future disclosure only.'
          : 'No external transmitters logged in current run; browser memory/swap remains subject to OS/browser lifecycle limits.',
      },
    },
    residualAudit: auditResidualCustody({
      doc,
      localStore,
      sessionStore,
      observatoryState,
      lifecycle,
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

  const liveOp = observatoryState?.liveOp || null;
  const liveOpClean = !liveOp || (
    !liveOp.vaultSessionActive
    && !liveOp.hasMnemonic
    && !liveOp.hasWif
    && !liveOp.hasRawKey
    && !liveOp.encryptedVaultText
    && !liveOp.decryptedVaultStatus
    && !liveOp.sessionLabel
    && !liveOp.lastVaultDownloadStatus
    && !liveOp.cluesNote
    && !liveOp.signerCart?.address
    && !liveOp.matrixResult
    && !liveOp.harvestResult
    && !liveOp.signedResult
    && !liveOp.solSignedResult
    && !liveOp.broadcastResult
    && !liveOp.approvalExecutionResult
    && !liveOp.interactiveLabResult
    && !liveOp.searchResume
    && !liveOp.searchProgress
    && (!Array.isArray(liveOp.searchCompleted) || liveOp.searchCompleted.length === 0)
    && (!Array.isArray(liveOp.receiptHistory) || liveOp.receiptHistory.length === 0)
    && (!Array.isArray(liveOp.foundApprovals) || liveOp.foundApprovals.length === 0)
    && !liveOp.exportPreviewPayload
    && (!liveOp.csrfToken || liveOp.bridgeKind === 'STANDALONE_FILE')
    && !liveOp.simResult
    && !liveOp.solSimResult
    && !liveOp.solSimTxBase64
    && !liveOp.contractAuditResult
    && !liveOp.ensAuditResult
    && !liveOp.cryptanalyticResearch
    && !liveOp.approvalOwnerAddress
    && !liveOp.expectedFromAddress
    && !liveOp.solExpectedSigner
    && !liveOp.contractAddressInput
    && !liveOp.ensNameInput
    && !liveOp.bytecodeHexInput
    && !liveOp.customPathsText
    && !liveOp.customChainRpcUrl
  );
  const hmaState = observatoryState?.hma || null;
  const hmaClean = !hmaState || (
    !hmaState.localApprovalChain
    && !hmaState.localApprovalResult
    && !hmaState.foundryHandle
    && !hmaState.hmaPublicExportResult
    && !hmaState.oracleStatementText
    && (!Array.isArray(hmaState.pipedContextNotes) || hmaState.pipedContextNotes.length === 0)
  );
  const stateClean = observatoryState
    ? (!observatoryState.custodyLockResult &&
       !observatoryState.custodyRevealResult &&
       !observatoryState.missionPacketResult &&
       !observatoryState.sealedExportJson &&
       !observatoryState.opsecResult &&
       !observatoryState.opsecHasKey &&
       !observatoryState.opsecModalOpen &&
       !observatoryState.bridgeOpen &&
       !observatoryState.activeMaterialBlobUrl &&
       !observatoryState.operatorSession &&
       !observatoryState.operatorSessionResult &&
       !observatoryState.operatorActionResult &&
       !observatoryState.arenaHostResult &&
       !observatoryState.lane1Result &&
       !observatoryState.lane2Result &&
       !observatoryState.cadenceProfile &&
       !observatoryState.forensicsResult &&
       !observatoryState.bariumMeals?.length &&
       !observatoryState.bariumTraceResult &&
       !observatoryState.returnAuditResult &&
       hmaClean &&
       liveOpClean)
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
