import test from 'node:test';
import assert from 'node:assert/strict';
import reconSalonSessionHandler from '../server/recon-salon/handler.js';
import {
  EXECUTION_BOUNDARIES,
  RECON_SALON_REQUEST_SCHEMA,
  RECON_SALON_SESSION_COOKIE,
  SESSION_ROLES,
} from '../server/recon-salon/constants.js';
import {
  assertIndependentCredentials,
  createInMemoryRevocationStore,
} from '../server/recon-salon/session-gate.js';
import {
  auditResidualCustody,
  invalidateOperatorSessionOnExit,
  resolveClientExecutionBoundary,
} from '../app/engine/recon-salon-v3/observatory/custody-exit.js';

const INDEPENDENT_ENV = {
  TD613_RECON_SALON_ACCESS_SECRET: 'recon-salon-op-secret-isolated-2026',
  TD613_RECON_SALON_SIGNING_SECRET: 'recon-salon-hmac-signing-secret-isolated-v1-2026',
  TD613_RECON_SALON_OWNER_SECRET: 'recon-salon-owner-revocation-secret-isolated-2026',
  TD613_GIVING_ACCESS_SECRET: 'giving-access-secret-must-remain-separate-24ch',
  TD613_GIVING_SESSION_SECRET: 'giving-session-signing-secret-separate-32chars',
  TD613_GIVING_OWNER_SECRET: 'giving-owner-revocation-secret-separate-32chars',
};

function makeReq(operation, payload = {}, {
  cookie = '',
  nonce = null,
  origin = 'https://td613.com',
  host = 'td613.com',
  executionBoundary = undefined,
} = {}) {
  return {
    method: 'POST',
    url: '/api/recon-salon-session',
    headers: {
      host,
      origin,
      'content-type': 'application/json',
      ...(cookie ? { cookie } : {}),
    },
    body: {
      schema: RECON_SALON_REQUEST_SCHEMA,
      request_id: `rs-sess-${operation.replaceAll('.', '-')}-${Math.random().toString(16).slice(2, 10)}`,
      operation,
      ...(executionBoundary ? { execution_boundary: executionBoundary } : {}),
      intent: {
        purpose: 'operator-session-boundary-test',
        ...(nonce ? { nonce } : {}),
      },
      payload,
    },
  };
}

function makeRes() {
  return {
    statusCode: null,
    headers: {},
    body: '',
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
    end(val = '') { this.body = val; },
  };
}

async function invoke(req, opts = {}) {
  const res = makeRes();
  await reconSalonSessionHandler(req, res, { env: INDEPENDENT_ENV, ...opts });
  return {
    status: res.statusCode,
    headers: res.headers,
    body: res.body ? JSON.parse(res.body) : null,
  };
}

function extractCookieValue(setCookieHeader) {
  return String(setCookieHeader || '').split(';')[0] || '';
}

test('Recon Salon Operator-Session Extension: independent credentials, public/operator/offline boundaries, nonce rotation, expiry, and Verified Exit invalidation', async () => {
  // 1. Credential isolation rejects Giving credential reuse and external wallet credentials
  assert.throws(
    () => assertIndependentCredentials({
      TD613_RECON_SALON_ACCESS_SECRET: INDEPENDENT_ENV.TD613_GIVING_ACCESS_SECRET,
      TD613_RECON_SALON_SIGNING_SECRET: INDEPENDENT_ENV.TD613_RECON_SALON_SIGNING_SECRET,
      TD613_GIVING_ACCESS_SECRET: INDEPENDENT_ENV.TD613_GIVING_ACCESS_SECRET,
    }),
    /must not reuse Giving credentials/,
  );
  assert.throws(
    () => assertIndependentCredentials({
      TD613_RECON_SALON_ACCESS_SECRET: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET,
      TD613_RECON_SALON_SIGNING_SECRET: '0x0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    }),
    /wallet credentials/i,
  );
  const isolated = assertIndependentCredentials(INDEPENDENT_ENV);
  assert.equal(isolated.independent_of_giving, true);
  assert.equal(isolated.owner_ready, true);

  const store = createInMemoryRevocationStore();
  const t0 = 1_766_000_000_000;

  // 2. Unauthenticated PUBLIC boundary: allows only read-only practice/WWW and refuses operator actions
  const pubStatus = await invoke(makeReq('session.status'), { revocationStore: store, nowMs: t0 });
  assert.equal(pubStatus.status, 200);
  assert.equal(pubStatus.body.execution_boundary, EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED);
  assert.equal(pubStatus.body.session.authenticated, false);

  const pubPractice = await invoke(makeReq('public.practice-summary'), { revocationStore: store, nowMs: t0 });
  assert.equal(pubPractice.status, 200);
  assert.equal(pubPractice.body.data.vaultAccessGranted, false);

  const unauthVault = await invoke(makeReq('operator.vault-export'), { revocationStore: store, nowMs: t0 });
  assert.equal(unauthVault.status, 401);
  assert.equal(unauthVault.body.ok, false);
  assert.equal(unauthVault.body.receipt.outcome, 'WITHHELD');

  const unauthDispatch = await invoke(makeReq('operator.dispatch-authorize'), { revocationStore: store, nowMs: t0 });
  assert.equal(unauthDispatch.status, 401);

  // 3. Explicit OFFLINE_STANDALONE boundary prohibited from calling hosted server session handler
  const offlineBlocked = await invoke(
    makeReq('public.practice-summary', {}, { executionBoundary: EXECUTION_BOUNDARIES.OFFLINE_STANDALONE }),
    { revocationStore: store, nowMs: t0 },
  );
  assert.equal(offlineBlocked.status, 403);
  assert.equal(offlineBlocked.body.error.code, 'offline-boundary-prohibited-on-server');

  // 4. Rejects wrong secret & rejects cross-origin login
  const badLogin = await invoke(makeReq('session.create', { access_secret: 'wrong-secret' }), { revocationStore: store, nowMs: t0 });
  assert.equal(badLogin.status, 401);
  assert.equal(JSON.stringify(badLogin).includes('wrong-secret'), false);

  const crossOrigin = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }, { origin: 'https://evil.example' }),
    { revocationStore: store, nowMs: t0 },
  );
  assert.equal(crossOrigin.status, 403);
  assert.equal(crossOrigin.body.error.code, 'cross-origin-withheld');

  // 5. Rejects Giving access secret even though valid for Giving
  const givingSecretLogin = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_GIVING_ACCESS_SECRET }),
    { revocationStore: store, nowMs: t0 },
  );
  assert.equal(givingSecretLogin.status, 401);

  // 6. Authenticated OPERATOR session creation, strict cookie flags, and single-use intent nonce rotation
  const opLogin = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }),
    { revocationStore: store, nowMs: t0 },
  );
  assert.equal(opLogin.status, 200);
  assert.equal(opLogin.body.execution_boundary, EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED);
  assert.equal(opLogin.body.session.role, SESSION_ROLES.OPERATOR);
  assert.match(opLogin.headers['set-cookie'], new RegExp(`^${RECON_SALON_SESSION_COOKIE}=`));
  assert.match(opLogin.headers['set-cookie'], /HttpOnly;\s*SameSite=Strict/);
  const cookie1 = extractCookieValue(opLogin.headers['set-cookie']);
  const nonce1 = opLogin.body.session.intent_nonce;
  assert.ok(cookie1 && nonce1);

  // Mutation without nonce is refused (403)
  const missingNonce = await invoke(makeReq('operator.vault-export', {}, { cookie: cookie1 }), { revocationStore: store, nowMs: t0 + 1000 });
  assert.equal(missingNonce.status, 403);
  assert.equal(missingNonce.body.error.code, 'invalid-intent-nonce');

  // Valid authenticated operator mutation succeeds and rotates nonce & cookie
  const opVault = await invoke(
    makeReq('operator.vault-export', {}, { cookie: cookie1, nonce: nonce1 }),
    { revocationStore: store, nowMs: t0 + 2000 },
  );
  assert.equal(opVault.status, 200);
  assert.equal(opVault.body.execution_boundary, EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED);
  assert.equal(opVault.body.data.receiverClassPermitted, 'OPERATOR_PRIVATE_VAULT');
  const cookie2 = extractCookieValue(opVault.headers['set-cookie']);
  const nonce2 = opVault.body.session.intent_nonce;
  assert.notEqual(nonce2, nonce1);

  // Replaying pre-rotation cookie1 + nonce1 is rejected fail-closed!
  const replayOld = await invoke(
    makeReq('operator.vault-export', {}, { cookie: cookie1, nonce: nonce1 }),
    { revocationStore: store, nowMs: t0 + 3000 },
  );
  assert.equal(replayOld.status, 403);
  assert.equal(replayOld.body.error.code, 'replayed-intent-nonce');

  // Non-owner OPERATOR cannot invoke owner.revoke-all (403)
  const operatorRevokeAll = await invoke(
    makeReq('owner.revoke-all', { owner_secret: INDEPENDENT_ENV.TD613_RECON_SALON_OWNER_SECRET }, { cookie: cookie2, nonce: nonce2 }),
    { revocationStore: store, nowMs: t0 + 4000 },
  );
  assert.equal(operatorRevokeAll.status, 403);
  assert.equal(operatorRevokeAll.body.error.code, 'owner-role-required');

  // 7. Expiry check (20 min TTL + 1 sec -> 401 session-expired)
  const expiredCall = await invoke(
    makeReq('session.status', {}, { cookie: cookie2 }),
    { revocationStore: store, nowMs: t0 + 21 * 60 * 1000 },
  );
  assert.equal(expiredCall.status, 200); // session.status downgrades gracefully to PUBLIC_UNAUTHENTICATED
  assert.equal(expiredCall.body.execution_boundary, EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED);
  assert.equal(expiredCall.body.session.authenticated, false);

  const expiredMutation = await invoke(
    makeReq('operator.dispatch-authorize', {}, { cookie: cookie2, nonce: nonce2 }),
    { revocationStore: store, nowMs: t0 + 21 * 60 * 1000 },
  );
  assert.equal(expiredMutation.status, 401);
  assert.equal(expiredMutation.body.error.code, 'session-expired');

  // 8. Verified Exit immediately invalidates server session and blocks subsequent replay
  const exited = await invoke(
    makeReq('session.verified-exit', { reason: 'VERIFIED_EXIT' }, { cookie: cookie2, nonce: nonce2 }),
    { revocationStore: store, nowMs: t0 + 5000 },
  );
  assert.equal(exited.status, 200);
  assert.equal(exited.body.execution_boundary, EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED);
  assert.equal(exited.body.data.sessionRevoked, true);
  assert.match(exited.headers['set-cookie'], /Max-Age=0/);

  const replayAfterVerifiedExit = await invoke(
    makeReq('operator.dispatch-authorize', {}, { cookie: cookie2, nonce: nonce2 }),
    { revocationStore: store, nowMs: t0 + 6000 },
  );
  assert.equal(replayAfterVerifiedExit.status, 401);
  assert.equal(replayAfterVerifiedExit.body.error.code, 'session-revoked-by-verified-exit');

  // 9. Client Verified Exit invalidation helper & auditResidualCustody
  assert.equal(resolveClientExecutionBoundary({ locationProtocol: 'file:', operatorSession: { authenticated: true, boundary: 'OPERATOR_AUTHENTICATED' } }), 'OFFLINE_STANDALONE');
  assert.equal(resolveClientExecutionBoundary({ locationProtocol: 'https:', operatorSession: null }), 'PUBLIC_UNAUTHENTICATED');
  assert.equal(resolveClientExecutionBoundary({ locationProtocol: 'https:', operatorSession: { authenticated: true, boundary: 'OPERATOR_AUTHENTICATED' } }), 'OPERATOR_AUTHENTICATED');

  let calledEndpoint = null;
  const invReport = invalidateOperatorSessionOnExit({
    activeSession: { authenticated: true, intent_nonce: 'nonce-123' },
    sessionEndpoint: '/api/recon-salon-session',
    locationProtocol: 'https:',
    fetchImpl: async (url) => { calledEndpoint = url; return { ok: true }; },
  });
  assert.equal(invReport.localSessionCleared, true);
  assert.equal(invReport.remoteRevocationDispatched, true);
  assert.equal(calledEndpoint, '/api/recon-salon-session');
  assert.equal(auditResidualCustody({ observatoryState: { operatorSession: { authenticated: true } } }).passed, false);
  assert.equal(auditResidualCustody({ observatoryState: { operatorSession: null } }).operatorSessionClean, true);

  // 10. Owner login & global revocation
  const ownerLogin = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_OWNER_SECRET }),
    { revocationStore: store, nowMs: t0 + 7000 },
  );
  assert.equal(ownerLogin.status, 200);
  assert.equal(ownerLogin.body.session.role, SESSION_ROLES.OWNER);
  const ownerCookie = extractCookieValue(ownerLogin.headers['set-cookie']);
  const ownerRevoke = await invoke(
    makeReq('owner.revoke-all', { owner_secret: INDEPENDENT_ENV.TD613_RECON_SALON_OWNER_SECRET }, { cookie: ownerCookie, nonce: ownerLogin.body.session.intent_nonce }),
    { revocationStore: store, nowMs: t0 + 8000 },
  );
  assert.equal(ownerRevoke.status, 200);
  assert.equal(ownerRevoke.body.receipt.outcome, 'ALL_SESSIONS_REVOKED');
  assert.equal(ownerRevoke.body.receipt.reserved_successor_modality, 'The House of Many Addresses (RESERVED_NOT_AUTHORIZED_OR_IMPLEMENTED)');
});
