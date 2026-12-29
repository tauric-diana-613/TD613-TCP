import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import khonapolitHandler from '../api/khonapolit.js';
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
  createDurableNeonRevocationStore,
  reconSalonDatabaseConfiguration,
  reconSalonOperatorGateReadiness,
} from '../server/recon-salon/durability.js';
import {
  auditServerSessionReceiptQuotient,
  enforceServerSessionReceiptBoundary,
} from '../server/recon-salon/receipts.js';
import { reconSalonSessionHandler } from '../server/recon-salon/handler.js';
import { reconSalonDepublishedHandler } from '../server/recon-salon/depublished.js';
import {
  LOCAL_GATE_VERIFIER_SCHEMA,
  parseLocalGateSecretText,
  derivePbkdf2Sha256Hex,
  verifyLocalGateSecret,
  createLocalGateRateLimiter,
} from '../app/engine/recon-salon-v3/observatory/local-gate-verifier.js';
import {
  SESSION_LIFECYCLE_STATES,
  initialSessionLifecycleState,
  describeOperatorBoundaryPosture,
  auditSessionReconciliationQuotient,
  auditResidualCustody,
  invalidateOperatorSessionOnExit,
  resolveClientExecutionBoundary,
} from '../app/engine/recon-salon-v3/observatory/custody-exit.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const INDEPENDENT_ENV = {
  TD613_RECON_SALON_ACCESS_SECRET: 'rs-operator-access-secret-2026-min24-ok',
  TD613_RECON_SALON_SIGNING_SECRET: 'rs-operator-signing-secret-2026-32plus-chars-ok',
  TD613_RECON_SALON_OWNER_SECRET: 'rs-operator-owner-secret-2026-32plus-chars-ok',
  TD613_GIVING_ACCESS_SECRET: 'giving-completely-distinct-access-secret-2026',
  TD613_GIVING_SESSION_SECRET: 'giving-completely-distinct-signing-secret-2026-32plus',
  TD613_GIVING_OWNER_SECRET: 'giving-completely-distinct-owner-secret-2026-32plus',
};

const NEON_RECON_URL = 'postgresql://rs_user:rs_pass_secret_123@ep-recon-salon-isolated.us-east-2.aws.neon.tech/recon_salon_custody';
const NEON_GIVING_URL = 'postgresql://giving_user:giving_pass@ep-giving-separate.us-east-2.aws.neon.tech/giving_custody';

function makeReq(operation, payload = {}, {
  origin = 'https://td613.com',
  host = 'td613.com',
  cookie = null,
  nonce = null,
  executionBoundary = EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
  method = 'POST',
  requestId = `req-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
} = {}) {
  const headers = { host, origin };
  if (cookie) headers.cookie = cookie;
  const bodyObj = {
    schema: RECON_SALON_REQUEST_SCHEMA,
    request_id: requestId,
    operation,
    execution_boundary: executionBoundary,
    intent: nonce ? { nonce } : undefined,
    payload,
  };
  return {
    method,
    url: '/api/recon-salon-session',
    headers,
    body: JSON.stringify(bodyObj),
  };
}

function makeRawReq(rawBody, {
  origin = 'https://td613.com',
  host = 'td613.com',
  method = 'POST',
  url = '/api/recon-salon-session',
} = {}) {
  return {
    method,
    url,
    headers: { host, origin },
    body: rawBody,
  };
}

async function invoke(req, options = {}) {
  const headers = {};
  let rawBody = '';
  const res = {
    statusCode: 200,
    setHeader(k, v) { headers[k.toLowerCase()] = v; },
    end(chunk) { rawBody = String(chunk || ''); },
  };
  await reconSalonSessionHandler(req, res, {
    env: options.env || INDEPENDENT_ENV,
    revocationStore: 'revocationStore' in options ? options.revocationStore : createInMemoryRevocationStore(),
    fetchImpl: options.fetchImpl,
    nowMs: options.nowMs ?? Date.now(),
  });
  return {
    status: res.statusCode,
    headers,
    rawBody,
    body: rawBody ? JSON.parse(rawBody) : null,
  };
}

function extractCookieValue(setCookieHeader) {
  return String(setCookieHeader || '').split(';')[0] || '';
}

/**
 * In-process PostgreSQL-semantics SQL backend mock simulating Neon HTTP /sql
 * across completely independent server handler instances (zero shared JS heap in callers).
 */
function createSharedNeonSqlMockFetch({ failUpstream = false, storeId = 'mock-neon' } = {}) {
  const state = {
    epoch: new Map([['global', { id: 'global', revoked_before_ms: 0 }]]),
    sharedAccess: new Map([['global', { id: 'global', shared_enabled: true, revoked_before_ms: 0 }]]),
    revokedSids: new Map(),
    spentNonces: new Map(),
  };

  const fn = async (url, init) => {
    if (failUpstream) {
      return { ok: false, status: 503, async json() { return { error: 'simulated upstream outage' }; } };
    }
    assert.match(String(url), /^https:\/\/.*\.neon\.tech\/sql$/);
    const { query, params = [] } = JSON.parse(String(init?.body || '{}'));
    const q = query.replace(/\s+/g, ' ').trim();

    let rows = [];
    if (q.startsWith('CREATE TABLE IF NOT EXISTS')) {
      rows = [];
    } else if (q.startsWith('INSERT INTO td613_recon_salon_shared_access') && q.includes('ON CONFLICT (id) DO NOTHING')) {
      const id = String(params[0]);
      if (!state.sharedAccess.has(id)) state.sharedAccess.set(id, { id, shared_enabled: true, revoked_before_ms: 0 });
    } else if (q.startsWith('SELECT shared_enabled, revoked_before_ms FROM td613_recon_salon_shared_access')) {
      const row = state.sharedAccess.get(String(params[0]));
      rows = row ? [{ shared_enabled: row.shared_enabled, revoked_before_ms: String(row.revoked_before_ms) }] : [];
    } else if (q.startsWith('UPDATE td613_recon_salon_shared_access')) {
      const enabled = Boolean(params[0]);
      const atMs = Number(params[1]);
      const id = String(params[2]);
      const prev = state.sharedAccess.get(id) || { id, shared_enabled: true, revoked_before_ms: 0 };
      const next = {
        id,
        shared_enabled: enabled,
        revoked_before_ms: enabled ? prev.revoked_before_ms : Math.max(prev.revoked_before_ms, atMs),
      };
      state.sharedAccess.set(id, next);
      rows = [{ shared_enabled: next.shared_enabled, revoked_before_ms: String(next.revoked_before_ms) }];
    } else if (q.startsWith('INSERT INTO td613_recon_salon_revocation_epoch') && q.includes('ON CONFLICT (id) DO NOTHING')) {
      const id = String(params[0]);
      if (!state.epoch.has(id)) state.epoch.set(id, { id, revoked_before_ms: 0 });
    } else if (q.startsWith('INSERT INTO td613_recon_salon_revocation_epoch') && q.includes('ON CONFLICT (id) DO UPDATE')) {
      const id = String(params[0]);
      const nextMs = Number(params[1]);
      const prev = state.epoch.get(id)?.revoked_before_ms || 0;
      const merged = Math.max(prev, nextMs);
      state.epoch.set(id, { id, revoked_before_ms: merged });
      rows = [{ revoked_before_ms: String(merged) }];
    } else if (q.startsWith('SELECT revoked_before_ms FROM td613_recon_salon_revocation_epoch')) {
      const row = state.epoch.get(String(params[0]));
      rows = row ? [{ revoked_before_ms: String(row.revoked_before_ms) }] : [];
    } else if (q.startsWith('SELECT sid, reason, revoked_at_ms FROM td613_recon_salon_revoked_sids')) {
      const row = state.revokedSids.get(String(params[0]));
      rows = row ? [row] : [];
    } else if (q.startsWith('INSERT INTO td613_recon_salon_revoked_sids')) {
      const [sid, reason, atMs] = params;
      const prev = state.revokedSids.get(String(sid));
      const row = {
        sid: String(sid),
        reason: String(reason),
        revoked_at_ms: prev ? Math.min(prev.revoked_at_ms, Number(atMs)) : Number(atMs),
      };
      state.revokedSids.set(String(sid), row);
      rows = [row];
    } else if (q.startsWith('INSERT INTO td613_recon_salon_spent_nonces') && q.includes('ON CONFLICT (nonce_key) DO NOTHING')) {
      const [nonceKey, sid, atMs] = params;
      if (state.spentNonces.has(String(nonceKey))) {
        rows = [];
      } else {
        state.spentNonces.set(String(nonceKey), { nonce_key: String(nonceKey), sid: String(sid), spent_at_ms: Number(atMs) });
        rows = [{ nonce_key: String(nonceKey) }];
      }
    } else {
      throw new Error(`Unexpected SQL statement in Neon test mock: ${q}`);
    }

    return {
      ok: true,
      status: 200,
      async json() { return { rows }; },
    };
  };
  fn.__storeId = storeId;
  fn.inspectState = () => state;
  return fn;
}

test('Recon Salon Operator-Session Extension & OG-01..OG-04 core contracts', async () => {
  // 1. Credential & Neon DB isolation rejects Giving reuse and wallet credentials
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
  assert.throws(
    () => reconSalonDatabaseConfiguration({
      TD613_RECON_SALON_NEON_DATABASE_URL: NEON_GIVING_URL,
      TD613_GIVING_NEON_DATABASE_URL: NEON_GIVING_URL,
    }),
    /strictly separate from Giving Neon ledger/i,
  );

  const isolated = assertIndependentCredentials(INDEPENDENT_ENV);
  assert.equal(isolated.independent_of_giving, true);
  assert.equal(isolated.owner_ready, true);

  const store = createInMemoryRevocationStore();
  const t0 = 1_766_000_000_000;

  // 2. Unauthenticated PUBLIC boundary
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

  // 3. Explicit OFFLINE_STANDALONE boundary prohibited on hosted server
  const offlineBlocked = await invoke(
    makeReq('public.practice-summary', {}, { executionBoundary: EXECUTION_BOUNDARIES.OFFLINE_STANDALONE }),
    { revocationStore: store, nowMs: t0 },
  );
  assert.equal(offlineBlocked.status, 403);
  assert.equal(offlineBlocked.body.error.code, 'offline-boundary-prohibited-on-server');

  // 4. Rejects wrong secret & cross-origin login & Giving secret
  const badLogin = await invoke(makeReq('session.create', { access_secret: 'wrong-secret' }), { revocationStore: store, nowMs: t0 });
  assert.equal(badLogin.status, 401);
  assert.equal(JSON.stringify(badLogin).includes('wrong-secret'), false);

  const crossOrigin = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }, { origin: 'https://evil.example' }),
    { revocationStore: store, nowMs: t0 },
  );
  assert.equal(crossOrigin.status, 403);
  assert.equal(crossOrigin.body.error.code, 'cross-origin-withheld');

  const givingSecretLogin = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_GIVING_ACCESS_SECRET }),
    { revocationStore: store, nowMs: t0 },
  );
  assert.equal(givingSecretLogin.status, 401);

  // 5. Authenticated OPERATOR session creation, strict cookie flags, and single-use intent nonce rotation
  const opLogin = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }),
    { revocationStore: store, nowMs: t0 },
  );
  assert.equal(opLogin.status, 200);
  assert.equal(opLogin.body.execution_boundary, EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED);
  assert.equal(opLogin.body.session.role, SESSION_ROLES.OPERATOR);
  assert.match(opLogin.headers['set-cookie'], new RegExp(`^${RECON_SALON_SESSION_COOKIE}=`));
  assert.match(opLogin.headers['set-cookie'], /Secure;\s*HttpOnly;\s*SameSite=Strict/);
  const cookie1 = extractCookieValue(opLogin.headers['set-cookie']);
  const nonce1 = opLogin.body.session.intent_nonce;

  const missingNonce = await invoke(makeReq('operator.vault-export', {}, { cookie: cookie1 }), { revocationStore: store, nowMs: t0 + 1000 });
  assert.equal(missingNonce.status, 403);
  assert.equal(missingNonce.body.error.code, 'invalid-intent-nonce');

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

  const replayOld = await invoke(
    makeReq('operator.vault-export', {}, { cookie: cookie1, nonce: nonce1 }),
    { revocationStore: store, nowMs: t0 + 3000 },
  );
  assert.equal(replayOld.status, 403);
  assert.equal(replayOld.body.error.code, 'replayed-intent-nonce');

  // Non-owner OPERATOR cannot invoke owner.revoke-all
  const operatorRevokeAll = await invoke(
    makeReq('owner.revoke-all', { owner_secret: INDEPENDENT_ENV.TD613_RECON_SALON_OWNER_SECRET }, { cookie: cookie2, nonce: nonce2 }),
    { revocationStore: store, nowMs: t0 + 4000 },
  );
  assert.equal(operatorRevokeAll.status, 403);
  assert.equal(operatorRevokeAll.body.error.code, 'owner-role-required');

  // Expiry check
  const expiredCall = await invoke(
    makeReq('session.status', {}, { cookie: cookie2 }),
    { revocationStore: store, nowMs: t0 + 21 * 60 * 1000 },
  );
  assert.equal(expiredCall.status, 200);
  assert.equal(expiredCall.body.execution_boundary, EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED);
  assert.equal(expiredCall.body.session.authenticated, false);

  const expiredMutation = await invoke(
    makeReq('operator.dispatch-authorize', {}, { cookie: cookie2, nonce: nonce2 }),
    { revocationStore: store, nowMs: t0 + 21 * 60 * 1000 },
  );
  assert.equal(expiredMutation.status, 401);
  assert.equal(expiredMutation.body.error.code, 'session-expired');

  // Verified Exit immediately invalidates server session and blocks subsequent replay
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

  // Owner login & global revocation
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

test('OG-01: Production boundary removes test-state setters, preserves Giving vercel.json baseline, and routes recon-salon-session through khonapolit.js over HTTP', async () => {
  const obsApp = fs.readFileSync(path.join(repoRoot, 'app', 'wild-field', 'recon-salon', 'observatory-app.js'), 'utf8');
  assert.doesNotMatch(obsApp, /setOperatorSessionStateForTest/, 'Production bundle must not contain auth test-state setters');
  assert.match(obsApp, /\/api\/khonapolit\?operation=recon-salon-session/, 'Observatory client must invoke /api/khonapolit?operation=recon-salon-session');

  // Verify default api/khonapolit.js dispatches operation=recon-salon-session through handler with durable file/Neon config
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rs-khona-route-'));
  const storeFile = path.join(tmpDir, 'revocation-ledger.json');
  const prevEnv = { ...process.env };
  Object.assign(process.env, INDEPENDENT_ENV, { TD613_RECON_SALON_REVOCATION_STORE_FILE: storeFile });

  const srv = http.createServer((req, res) => khonapolitHandler(req, res));
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const { port } = srv.address();
  const origin = `http://127.0.0.1:${port}`;
  try {
    const statusRes = await fetch(`${origin}/api/khonapolit?operation=recon-salon-session`, {
      method: 'POST',
      headers: { Origin: origin, Host: `127.0.0.1:${port}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        schema: RECON_SALON_REQUEST_SCHEMA,
        request_id: 'khona-status-1',
        operation: 'session.status',
        execution_boundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
      }),
    });
    assert.equal(statusRes.status, 200);
    const body = await statusRes.json();
    assert.equal(body.receipt.operation, 'session.status');
    assert.equal(body.data.durableRevocationConfigured, true);
    assert.equal(body.data.revocationMode, 'FILE_LOCKED_DURABLE');
  } finally {
    process.env = prevEnv;
    await new Promise((r) => srv.close(r));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('OG-02: Durable atomic revocation enforces fail-closed missing ledger, cross-instance Neon atomicity, and real OS process-restart persistence', async () => {
  // 1. Fail-closed when hosted without durable revocation config
  const unconfiguredLogin = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }),
    { revocationStore: null, env: INDEPENDENT_ENV },
  );
  assert.equal(unconfiguredLogin.status, 503);
  assert.equal(unconfiguredLogin.body.error.code, 'durable-revocation-store-unavailable');

  // Even a signed session cookie is rejected 503 if durable revocation authority is missing
  const memStore = createInMemoryRevocationStore();
  const forgedEnvSession = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }),
    { revocationStore: memStore, env: INDEPENDENT_ENV },
  );
  const validCookieWithoutDurableStore = extractCookieValue(forgedEnvSession.headers['set-cookie']);
  const failClosedStatusWithCookie = await invoke(
    makeReq('session.status', {}, { cookie: validCookieWithoutDurableStore }),
    { revocationStore: null, env: INDEPENDENT_ENV },
  );
  assert.equal(failClosedStatusWithCookie.status, 503);
  assert.equal(failClosedStatusWithCookie.body.error.code, 'durable-revocation-store-unavailable');

  // 2. Two completely separate Neon store instances (simulating two isolated serverless instances) sharing one Neon DB
  const sharedNeonFetch = createSharedNeonSqlMockFetch({ storeId: 'shared-neon-1' });
  const neonEnv = {
    ...INDEPENDENT_ENV,
    TD613_RECON_SALON_NEON_DATABASE_URL: NEON_RECON_URL,
    TD613_GIVING_NEON_DATABASE_URL: NEON_GIVING_URL,
  };
  const instanceAStore = createDurableNeonRevocationStore({ env: neonEnv, fetchImpl: sharedNeonFetch });
  const instanceBStore = createDurableNeonRevocationStore({ env: neonEnv, fetchImpl: sharedNeonFetch });

  const tBase = 1_766_100_000_000;
  const loginOnA = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }),
    { env: neonEnv, revocationStore: instanceAStore, nowMs: tBase },
  );
  assert.equal(loginOnA.status, 200);
  assert.equal(loginOnA.body.data.durableRevocationMode, 'NEON_HTTP_DURABLE');
  const cookieA = extractCookieValue(loginOnA.headers['set-cookie']);
  const nonceA = loginOnA.body.session.intent_nonce;

  // Instance B recognizes session issued by Instance A
  const statusOnB = await invoke(
    makeReq('session.status', {}, { cookie: cookieA }),
    { env: neonEnv, revocationStore: instanceBStore, nowMs: tBase + 500 },
  );
  assert.equal(statusOnB.status, 200);
  assert.equal(statusOnB.body.session.authenticated, true);

  // Concurrent single-use intent race across Instance A and Instance B: ONLY ONE succeeds, the other gets 403 replayed-intent-nonce!
  const [raceA, raceB] = await Promise.all([
    invoke(makeReq('operator.vault-export', {}, { cookie: cookieA, nonce: nonceA }), { env: neonEnv, revocationStore: instanceAStore, nowMs: tBase + 1000 }),
    invoke(makeReq('operator.vault-export', {}, { cookie: cookieA, nonce: nonceA }), { env: neonEnv, revocationStore: instanceBStore, nowMs: tBase + 1001 }),
  ]);
  const statuses = [raceA.status, raceB.status].sort((a, b) => a - b);
  assert.deepEqual(statuses, [200, 403], 'Atomic SQL ON CONFLICT DO NOTHING must allow strictly one instance to consume nonce');
  const winner = raceA.status === 200 ? raceA : raceB;
  const loser = raceA.status === 200 ? raceB : raceA;
  assert.equal(loser.body.error.code, 'replayed-intent-nonce');

  // Instance B performs Verified Exit; Instance A must reject immediately
  const exitOnB = await invoke(
    makeReq('session.verified-exit', { reason: 'VERIFIED_EXIT' }, { cookie: extractCookieValue(winner.headers['set-cookie']), nonce: winner.body.session.intent_nonce }),
    { env: neonEnv, revocationStore: instanceBStore, nowMs: tBase + 2000 },
  );
  assert.equal(exitOnB.status, 200);
  assert.equal(exitOnB.body.data.sessionRevoked, true);

  const replayOnA = await invoke(
    makeReq('operator.dispatch-authorize', {}, { cookie: extractCookieValue(winner.headers['set-cookie']), nonce: 'any' }),
    { env: neonEnv, revocationStore: instanceAStore, nowMs: tBase + 3000 },
  );
  assert.equal(replayOnA.status, 401);
  assert.equal(replayOnA.body.error.code, 'session-revoked-by-verified-exit');

  // Upstream Neon outage fails closed 502 without leaking Neon connection string
  const failingNeonFetch = createSharedNeonSqlMockFetch({ failUpstream: true, storeId: 'failing-neon' });
  const failingStore = createDurableNeonRevocationStore({ env: neonEnv, fetchImpl: failingNeonFetch });
  const failOutage = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }),
    { env: neonEnv, revocationStore: failingStore, nowMs: tBase + 4000 },
  );
  assert.equal(failOutage.status, 502);
  assert.equal(failOutage.body.error.code, 'durable-revocation-store-upstream-error');
  assert.equal(failOutage.rawBody.includes('neon.tech'), false);
  assert.equal(failOutage.rawBody.includes('rs_pass_secret_123'), false);

  // 3. Genuine OS Process-Restart Persistence Test (spawn Process 1 -> spend nonce & exit -> kill Process 1 -> spawn Process 2 -> verify rejection)
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rs-proc-restart-'));
  const durableFile = path.join(tmpDir, 'durable-revocation.json');
  const childScript = `
    import http from 'node:http';
    import { reconSalonSessionHandler } from ${JSON.stringify(pathToFileURLSafe(path.join(repoRoot, 'server', 'recon-salon', 'handler.js')))};
    const srv = http.createServer((req, res) => reconSalonSessionHandler(req, res));
    srv.listen(0, '127.0.0.1', () => {
      process.stdout.write(JSON.stringify({ port: srv.address().port }) + '\\n');
    });
  `;
  const scriptPath = path.join(tmpDir, 'boot-child.mjs');
  fs.writeFileSync(scriptPath, childScript, 'utf8');

  const launchChildServer = async () => {
    const child = spawn(process.execPath, [scriptPath], {
      env: { ...process.env, ...INDEPENDENT_ENV, TD613_RECON_SALON_REVOCATION_STORE_FILE: durableFile },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const info = await new Promise((resolve, reject) => {
      let buf = '';
      child.stdout.on('data', (d) => {
        buf += d.toString();
        const line = buf.split('\n')[0];
        if (line && buf.includes('\n')) resolve(JSON.parse(line));
      });
      child.stderr.on('data', (d) => { buf += d.toString(); });
      child.on('exit', (code) => reject(new Error(`Child exited early (${code}): ${buf}`)));
    });
    return { child, origin: `http://127.0.0.1:${info.port}`, host: `127.0.0.1:${info.port}` };
  };

  try {
    const p1 = await launchChildServer();
    const postToChild = async (proc, operation, payload, { cookie = null, nonce = null } = {}) => {
      const headers = { 'Content-Type': 'application/json', Origin: proc.origin, Host: proc.host };
      if (cookie) headers.Cookie = cookie;
      const r = await fetch(`${proc.origin}/api/recon-salon-session`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          schema: RECON_SALON_REQUEST_SCHEMA,
          request_id: `proc-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
          operation,
          execution_boundary: cookie ? EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED : EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
          intent: nonce ? { nonce } : undefined,
          payload,
        }),
      });
      return { status: r.status, setCookie: r.headers.get('set-cookie'), body: await r.json() };
    };

    // Session A: use nonce once, verify rotation, then exit
    const loginA = await postToChild(p1, 'session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET });
    assert.equal(loginA.status, 200);
    const ckA1 = extractCookieValue(loginA.setCookie);
    const nnA1 = loginA.body.session.intent_nonce;

    const exitA = await postToChild(p1, 'session.verified-exit', { reason: 'VERIFIED_EXIT' }, { cookie: ckA1, nonce: nnA1 });
    assert.equal(exitA.status, 200);

    // Session B: consume nonce once BEFORE killing process 1
    const loginB = await postToChild(p1, 'session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET });
    assert.equal(loginB.status, 200);
    const ckB1 = extractCookieValue(loginB.setCookie);
    const nnB1 = loginB.body.session.intent_nonce;
    const spendB = await postToChild(p1, 'operator.vault-export', {}, { cookie: ckB1, nonce: nnB1 });
    assert.equal(spendB.status, 200);

    // Kill Child Process 1 completely
    p1.child.kill('SIGTERM');
    await new Promise((resolve) => p1.child.once('exit', resolve));

    // Boot fresh Child Process 2 against the SAME durable ledger
    const p2 = await launchChildServer();
    try {
      // Pre-exit Session A remains permanently rejected across process restart
      const postRestartRevoked = await postToChild(p2, 'operator.vault-export', {}, { cookie: ckA1, nonce: nnA1 });
      assert.equal(postRestartRevoked.status, 401);
      assert.equal(postRestartRevoked.body.error.code, 'session-revoked-by-verified-exit');

      // Already-consumed nonce nnB1 on Session B remains permanently rejected across process restart
      const postRestartNonceReplay = await postToChild(p2, 'operator.vault-export', {}, { cookie: ckB1, nonce: nnB1 });
      assert.equal(postRestartNonceReplay.status, 403);
      assert.equal(postRestartNonceReplay.body.error.code, 'replayed-intent-nonce');
    } finally {
      p2.child.kill('SIGTERM');
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

function pathToFileURLSafe(p) {
  return new URL(`file:///${p.replace(/\\/g, '/').replace(/^\/+/, '')}`).href;
}

test('OG-03: Server receipt admissibility enforces zero-echo across malformed JSON, rejected IDs/operations, secrets, and Native FADT quotient', async () => {
  const store = createInMemoryRevocationStore();
  const canaries = [
    'TD613_SYNTHETIC_PROTECTED_JSON_ALPHA',
    'TD613_SYNTHETIC_PROTECTED_REQ_BETA',
    'TD613_SYNTHETIC_PROTECTED_OP_GAMMA',
    'TD613_SYNTHETIC_PROTECTED_WALLET_DELTA',
    'RS_SYNTHETIC_SECRET_ECHO_OMEGA',
    'C:\\Users\\tawmi\\sensitive_local.txt',
    'canary.leak@example.com',
    INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET,
    NEON_RECON_URL,
  ];

  const observedResponses = [];
  const capture = async (id, req, forbiddenTokens = canaries) => {
    const out = await invoke(req, { revocationStore: store });
    for (const tok of forbiddenTokens) {
      assert.equal(out.rawBody.includes(tok), false, `[${id}] Leaked forbidden token: ${tok}`);
    }
    observedResponses.push({ id, statusCode: out.status, rawBody: out.rawBody, forbiddenTokens });
    return out;
  };

  // 1. Malformed JSON envelope containing synthetic protected marker
  const badJson = await capture('malformed-json', makeRawReq(`{ "broken": "TD613_SYNTHETIC_PROTECTED_JSON_ALPHA", "bad`));
  assert.equal(badJson.status, 400);
  assert.equal(badJson.body.receipt.operation, 'REJECTED_MALFORMED_ENVELOPE');
  assert.equal(badJson.body.receipt.request_id, 'REJECTED_MALFORMED_REQUEST_ID');

  // 2. Rejected request_id containing spaces/markers
  const badReqId = await capture('bad-req-id', makeReq('session.status', {}, { requestId: 'bad req TD613_SYNTHETIC_PROTECTED_REQ_BETA canary.leak@example.com' }));
  assert.equal(badReqId.status, 400);
  assert.equal(badReqId.body.receipt.request_id, 'REJECTED_MALFORMED_REQUEST_ID');

  // 3. Rejected unknown operation carrying marker
  const badOp = await capture('bad-op', makeReq('TD613_SYNTHETIC_PROTECTED_OP_GAMMA', {}));
  assert.equal(badOp.status, 400);
  assert.equal(badOp.body.receipt.operation, 'REJECTED_UNADMITTED_OPERATION');

  // 4. Prohibited wallet credential & local OS path in payload
  const badWallet = await capture('wallet-refusal', makeReq('session.create', {
    access_secret: 'RS_SYNTHETIC_SECRET_ECHO_OMEGA',
    wallet: 'bip39 seed phrase abandon ability able about',
    path: 'C:\\Users\\tawmi\\sensitive_local.txt',
  }));
  assert.equal(badWallet.status, 400);
  assert.equal(badWallet.body.error.code, 'wallet-credential-prohibited');

  // 5. Cross-origin login attempt with live access secret -> zero echo of live access secret
  await capture('cross-origin-secret', makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }, { origin: 'https://attacker.invalid' }));

  // 6. Method not allowed (GET)
  const getRefusal = await capture('method-get', makeRawReq('', { method: 'GET' }));
  assert.equal(getRefusal.status, 405);
  assert.equal(getRefusal.body.receipt.operation, 'REJECTED_METHOD_NOT_ALLOWED');

  // 7. Reserved House of Many Addresses operation withheld
  const reservedOp = await capture('reserved-house', makeReq('house-of-many-addresses', {}));
  assert.equal(reservedOp.status, 400);

  // 8. Valid authenticated traffic (positive witness for FADT quotient contrast)
  const okLogin = await capture('valid-login', makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }));
  assert.equal(okLogin.status, 200);
  const ck = extractCookieValue(okLogin.headers['set-cookie']);
  const okVault = await capture('valid-vault', makeReq('operator.vault-export', {}, { cookie: ck, nonce: okLogin.body.session.intent_nonce }));
  assert.equal(okVault.status, 200);

  // 9. Native FADT quotient adjudication over actual serialized HTTP JSON outputs
  const fadt = auditServerSessionReceiptQuotient(observedResponses);
  assert.equal(fadt.evaluated_responses, 9);
  assert.equal(fadt.all_receipts_admissible, true);
  assert.equal(fadt.zero_echo_verified, true);
  assert.equal(fadt.exact_descent_on_naive_projection, false);
  assert.ok(fadt.naive_projection_collapsing_fibers > 0);
  assert.equal(fadt.conditioned_collapsing_fibers, 0);
  assert.equal(fadt.exact_descent_restored, true);
  assert.equal(fadt.empirical_replication_count, 0);
  assert.equal(fadt.release_authority, false);

  // 10. Direct synthetic leak injection into boundary guard forces BLOCKED_RECEIPT_ADMISSIBILITY_HOLD
  const forcedHold = enforceServerSessionReceiptBoundary({
    statusCode: 200,
    ok: true,
    requestId: 'ok-id-1',
    operation: 'operator.vault-export',
    executionBoundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
    data: { rawText: 'TD613_SYNTHETIC_PROTECTED_FORCED_HOLD' },
  });
  assert.equal(forcedHold.admissibilityHeld, true);
  assert.equal(forcedHold.statusCode, 500);
  assert.equal(forcedHold.payload.receipt.outcome, 'BLOCKED_RECEIPT_ADMISSIBILITY_HOLD');
  assert.equal(JSON.stringify(forcedHold.payload).includes('TD613_SYNTHETIC_PROTECTED_FORCED_HOLD'), false);
});

test('OG-04: Acknowledged remote exit separates local cleanup, dispatch, ack, and unresolved transport errors', async () => {
  assert.equal(resolveClientExecutionBoundary({ locationProtocol: 'file:', operatorSession: { authenticated: true, boundary: 'OPERATOR_AUTHENTICATED' } }), 'OFFLINE_STANDALONE');
  assert.equal(resolveClientExecutionBoundary({ locationProtocol: 'https:', operatorSession: null }), 'PUBLIC_UNAUTHENTICATED');
  assert.equal(resolveClientExecutionBoundary({ locationProtocol: 'https:', operatorSession: { authenticated: true, boundary: 'OPERATOR_AUTHENTICATED' } }), 'OPERATOR_AUTHENTICATED');

  // 1. Offline file:// -> clean NOT_APPLICABLE_OFFLINE, zero remote calls
  const offlineExit = await invalidateOperatorSessionOnExit({
    activeSession: { authenticated: true, intent_nonce: 'nonce-123' },
    sessionEndpoint: '/api/recon-salon-session',
    locationProtocol: 'file:',
    fetchImpl: () => { throw new Error('Should not fetch on file://'); },
  });
  assert.equal(offlineExit.localCleanupComplete, true);
  assert.equal(offlineExit.remoteRevocationAttempted, false);
  assert.equal(offlineExit.remoteRevocationDispatched, false);
  assert.equal(offlineExit.remoteRevocationAcknowledged, false);
  assert.equal(offlineExit.remoteRevocationUnresolved, false);
  assert.equal(offlineExit.remoteStatus, 'NOT_APPLICABLE_OFFLINE');

  // 2. Hosted HTTP with acknowledged HTTP 200 sessionRevoked: true
  let calledUrl = null;
  const ackedExit = await invalidateOperatorSessionOnExit({
    activeSession: { authenticated: true, intent_nonce: 'nonce-ok' },
    sessionEndpoint: '/api/recon-salon-session',
    locationProtocol: 'https:',
    fetchImpl: async (url) => {
      calledUrl = url;
      return {
        ok: true,
        status: 200,
        async json() {
          return {
            ok: true,
            data: { sessionRevoked: true },
            receipt: { outcome: 'SESSION_INVALIDATED', receipt_digest: 'abcd1234' },
          };
        },
      };
    },
  });
  assert.equal(calledUrl, '/api/recon-salon-session');
  assert.equal(ackedExit.localCleanupComplete, true);
  assert.equal(ackedExit.remoteRevocationAttempted, true);
  assert.equal(ackedExit.remoteRevocationDispatched, true);
  assert.equal(ackedExit.remoteRevocationAcknowledged, true);
  assert.equal(ackedExit.remoteRevocationUnresolved, false);
  assert.equal(ackedExit.serverSessionRevoked, true);
  assert.equal(ackedExit.remoteStatus, 'ACKNOWLEDGED_SERVER_REVOKED');

  // 3. Hosted HTTP where server returns 503 durable outage -> MUST NOT claim acknowledged or revoked
  const httpErrExit = await invalidateOperatorSessionOnExit({
    activeSession: { authenticated: true, intent_nonce: 'nonce-503' },
    sessionEndpoint: '/api/recon-salon-session',
    locationProtocol: 'https:',
    fetchImpl: async () => ({
      ok: false,
      status: 503,
      async json() { return { ok: false, error: { code: 'durable-revocation-store-unavailable' } }; },
    }),
  });
  assert.equal(httpErrExit.localCleanupComplete, true);
  assert.equal(httpErrExit.remoteRevocationAttempted, true);
  assert.equal(httpErrExit.remoteRevocationDispatched, true);
  assert.equal(httpErrExit.remoteRevocationAcknowledged, false);
  assert.equal(httpErrExit.remoteRevocationUnresolved, true);
  assert.equal(httpErrExit.serverSessionRevoked, false);
  assert.equal(httpErrExit.remoteStatus, 'UNRESOLVED_SERVER_ERROR_STATUS');

  // 4. Hosted HTTP where transport rejects (network down) -> MUST NOT claim dispatched OR acknowledged OR revoked!
  const transportFailExit = await invalidateOperatorSessionOnExit({
    activeSession: { authenticated: true, intent_nonce: 'nonce-net-down' },
    sessionEndpoint: '/api/recon-salon-session',
    locationProtocol: 'https:',
    fetchImpl: async () => { throw new TypeError('Failed to fetch'); },
  });
  assert.equal(transportFailExit.localCleanupComplete, true);
  assert.equal(transportFailExit.remoteRevocationAttempted, true);
  assert.equal(transportFailExit.remoteRevocationDispatched, false);
  assert.equal(transportFailExit.remoteRevocationAcknowledged, false);
  assert.equal(transportFailExit.remoteRevocationUnresolved, true);
  assert.equal(transportFailExit.serverSessionRevoked, false);
  assert.equal(transportFailExit.remoteStatus, 'FAILED_TRANSPORT_UNRESOLVED');

  assert.equal(auditResidualCustody({ observatoryState: { operatorSession: { authenticated: true } } }).passed, false);
  assert.equal(auditResidualCustody({ observatoryState: { operatorSession: null } }).operatorSessionClean, true);
});

test('OG-04.2: Temporal session reconciliation across unresolved startup, delayed transitions, Case Reset, Native FADT, and zero-secret readiness', async () => {
  // 1. Distinct initial lifecycle states (never assumes CONFIRMED_ANONYMOUS on hosted HTTP startup)
  assert.equal(initialSessionLifecycleState({ locationProtocol: 'file:' }), SESSION_LIFECYCLE_STATES.OFFLINE_STANDALONE);
  assert.equal(initialSessionLifecycleState({ locationProtocol: 'https:' }), SESSION_LIFECYCLE_STATES.HOSTED_STATUS_UNRESOLVED);

  const postureHosted = describeOperatorBoundaryPosture({
    locationProtocol: 'https:',
    sessionLifecycleState: SESSION_LIFECYCLE_STATES.AUTHENTICATED,
    executionBoundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
    preEgressHook: { mode: 'STAGED_POST_CI_NOT_ACTIVE', gateActive: false },
  });
  assert.equal(postureHosted.integratedHostedSessionGate.status, 'ACTIVE_HOSTED_BOUNDARY');
  assert.equal(postureHosted.stagedPreEgressRelayHook.mode, 'STAGED_POST_CI_NOT_ACTIVE');
  assert.equal(postureHosted.stagedPreEgressRelayHook.gateActive, false);

  // 2. Hosted CONFIRMED_ANONYMOUS MUST still reconcile against authoritative server state (OG-04.3)
  let calledDuringConfirmedAnon = 0;
  const anonExit = await invalidateOperatorSessionOnExit({
    activeSession: null,
    sessionLifecycleState: SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS,
    hasPendingTransition: false,
    locationProtocol: 'https:',
    fetchImpl: async () => {
      calledDuringConfirmedAnon += 1;
      return {
        ok: true,
        status: 200,
        async json() {
          return {
            ok: true,
            session: { authenticated: false, execution_boundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED },
            receipt: { receipt_digest: 'anon-reconciled-digest' },
          };
        },
      };
    },
  });
  assert.equal(calledDuringConfirmedAnon, 1);
  assert.equal(anonExit.remoteRevocationAttempted, true);
  assert.equal(anonExit.remoteRevocationDispatched, true);
  assert.equal(anonExit.reconciledViaStatusProbe, true);
  assert.equal(anonExit.authoritativeServerSessionExisted, false);
  assert.equal(anonExit.remoteStatus, 'CONFIRMED_NO_SERVER_SESSION_ON_RECONCILIATION');
  assert.equal(anonExit.resultingLifecycleState, SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS);

  // 3. Reproducible counterexample check: live server session exists while startup session.status is still pending (HOSTED_STATUS_UNRESOLVED)
  const store = createInMemoryRevocationStore();
  const loginRes = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }),
    { revocationStore: store },
  );
  assert.equal(loginRes.status, 200);
  let activeCookie = extractCookieValue(loginRes.headers['set-cookie']);
  let liveSidNonce = loginRes.body.session.intent_nonce;

  // Fetch shim modeling browser SameSite/HttpOnly cookie jar against real reconSalonSessionHandler
  const jarFetch = async (url, init) => {
    const reqHeaders = { host: 'td613.com', origin: 'https://td613.com' };
    if (activeCookie) reqHeaders.cookie = activeCookie;
    const out = await invoke({ method: 'POST', url, headers: reqHeaders, body: init.body }, { revocationStore: store });
    if (out.headers['set-cookie']) {
      if (/Max-Age=0/.test(out.headers['set-cookie'])) activeCookie = null;
      else activeCookie = extractCookieValue(out.headers['set-cookie']);
    }
    return {
      ok: out.status >= 200 && out.status < 300,
      status: out.status,
      async json() { return out.body; },
    };
  };

  // Client unpopulated (activeSession: null) + HOSTED_STATUS_UNRESOLVED MUST probe & revoke authoritative server session!
  const reconciledUnresolved = await invalidateOperatorSessionOnExit({
    activeSession: null,
    sessionLifecycleState: SESSION_LIFECYCLE_STATES.HOSTED_STATUS_UNRESOLVED,
    hasPendingTransition: true,
    pendingTransitionsPromise: Promise.resolve(),
    exitReason: 'VERIFIED_EXIT',
    sessionEndpoint: '/api/khonapolit?operation=recon-salon-session',
    locationProtocol: 'https:',
    fetchImpl: jarFetch,
  });
  assert.equal(reconciledUnresolved.localCleanupComplete, true);
  assert.equal(reconciledUnresolved.remoteRevocationAttempted, true);
  assert.equal(reconciledUnresolved.remoteRevocationDispatched, true);
  assert.equal(reconciledUnresolved.remoteRevocationAcknowledged, true);
  assert.equal(reconciledUnresolved.remoteRevocationUnresolved, false);
  assert.equal(reconciledUnresolved.reconciledViaStatusProbe, true);
  assert.equal(reconciledUnresolved.authoritativeServerSessionExisted, true);
  assert.equal(reconciledUnresolved.serverSessionRevoked, true);
  assert.equal(reconciledUnresolved.remoteStatus, 'ACKNOWLEDGED_SERVER_REVOKED');
  assert.equal(reconciledUnresolved.resultingLifecycleState, SESSION_LIFECYCLE_STATES.REVOCATION_ACKNOWLEDGED);

  // Post-reconciliation independent server inspection MUST reject the prior cookie
  const postRecheck = await invoke(
    makeReq('operator.vault-export', {}, { cookie: extractCookieValue(loginRes.headers['set-cookie']), nonce: liveSidNonce }),
    { revocationStore: store },
  );
  assert.equal(postRecheck.status, 401);
  assert.equal(postRecheck.body.error.code, 'session-revoked-by-verified-exit');

  // 4. Case Reset when server truly has NO session during unresolved startup -> CONFIRMED_NO_SERVER_SESSION_ON_RECONCILIATION
  activeCookie = null;
  const resetNoServerSession = await invalidateOperatorSessionOnExit({
    activeSession: null,
    sessionLifecycleState: SESSION_LIFECYCLE_STATES.HOSTED_STATUS_UNRESOLVED,
    hasPendingTransition: true,
    exitReason: 'CASE_RESET',
    sessionEndpoint: '/api/khonapolit?operation=recon-salon-session',
    locationProtocol: 'https:',
    fetchImpl: jarFetch,
  });
  assert.equal(resetNoServerSession.reconciledViaStatusProbe, true);
  assert.equal(resetNoServerSession.authoritativeServerSessionExisted, false);
  assert.equal(resetNoServerSession.remoteStatus, 'CONFIRMED_NO_SERVER_SESSION_ON_RECONCILIATION');
  assert.equal(resetNoServerSession.resultingLifecycleState, SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS);

  // 5. Delayed login / rotated nonce 403 fallback recovery via authoritative session.status
  const loginRes2 = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }),
    { revocationStore: store },
  );
  activeCookie = extractCookieValue(loginRes2.headers['set-cookie']);
  const staleNonce = 'rs_nonce_stale_pre_rotation';
  const rotatedFallback = await invalidateOperatorSessionOnExit({
    activeSession: { authenticated: true, intent_nonce: staleNonce },
    sessionLifecycleState: SESSION_LIFECYCLE_STATES.AUTHENTICATED,
    hasPendingTransition: false,
    sessionEndpoint: '/api/khonapolit?operation=recon-salon-session',
    locationProtocol: 'https:',
    fetchImpl: jarFetch,
  });
  assert.equal(rotatedFallback.reconciledViaStatusProbe, true);
  assert.equal(rotatedFallback.serverSessionRevoked, true);
  assert.equal(rotatedFallback.remoteStatus, 'ACKNOWLEDGED_SERVER_REVOKED');

  // 6. Native FADT adjudication for REPORT_NO_SESSION proves naive projection erases target and conditioning resolves
  const fadtRecon = auditSessionReconciliationQuotient();
  assert.equal(fadtRecon.target_property, 'REPORT_NO_SESSION');
  assert.equal(fadtRecon.naive_status, 'PROJECTION_ERASES_TARGET');
  assert.equal(fadtRecon.condition_required, true);
  assert.ok(fadtRecon.naive_report_no_session_collapsing_fibers >= 1);
  assert.equal(fadtRecon.exact_descent_on_naive_projection, false);
  assert.equal(fadtRecon.restored_report_no_session_collapsing_fibers, 0);
  assert.equal(fadtRecon.exact_descent_restored, true);
  assert.equal(fadtRecon.resolved, true);
  assert.equal(fadtRecon.empirical_replication_count, 0);
  assert.equal(fadtRecon.release_authority, false);

  // 7. Zero-secret production configuration readiness across unconfigured, colliding, and valid Neon envs
  const unconfReady = reconSalonOperatorGateReadiness({});
  assert.equal(unconfReady.production_ready_when_env_provisioned, false);
  assert.equal(unconfReady.credentials_disclosed, false);

  const collidingReady = reconSalonOperatorGateReadiness({
    ...INDEPENDENT_ENV,
    TD613_RECON_SALON_NEON_DATABASE_URL: NEON_GIVING_URL,
    TD613_GIVING_NEON_DATABASE_URL: NEON_GIVING_URL,
  });
  assert.equal(collidingReady.giving_credentials_isolated, false);
  assert.equal(collidingReady.production_ready_when_env_provisioned, false);
  assert.equal(JSON.stringify(collidingReady).includes('giving_pass'), false);

  const fullReady = reconSalonOperatorGateReadiness({
    ...INDEPENDENT_ENV,
    TD613_RECON_SALON_NEON_DATABASE_URL: NEON_RECON_URL,
    TD613_GIVING_NEON_DATABASE_URL: NEON_GIVING_URL,
  });
  assert.equal(fullReady.access_secret_configured, true);
  assert.equal(fullReady.signing_secret_configured, true);
  assert.equal(fullReady.owner_secret_configured, true);
  assert.equal(fullReady.giving_credentials_isolated, true);
  assert.equal(fullReady.durable_neon_ledger_configured, true);
  assert.match(fullReady.neon_host_digest, /^[0-9a-f]{64}$/);
  assert.equal(fullReady.production_ready_when_env_provisioned, true);
  assert.equal(JSON.stringify(fullReady).includes('rs_pass_secret_123'), false);
  assert.equal(JSON.stringify(fullReady).includes('.neon.tech'), false);
});

test('OG-04.3: Shared-cookie reconciliation across Tab A cached CONFIRMED_ANONYMOUS / REVOCATION_ACKNOWLEDGED and Tab B authentication', async () => {
  const store = createInMemoryRevocationStore();
  let sharedCookie = null;

  const sharedJarFetch = async (url, init) => {
    const reqHeaders = { host: 'td613.com', origin: 'https://td613.com' };
    if (sharedCookie) reqHeaders.cookie = sharedCookie;
    const out = await invoke({ method: 'POST', url, headers: reqHeaders, body: init.body }, { revocationStore: store });
    if (out.headers['set-cookie']) {
      if (/Max-Age=0/.test(out.headers['set-cookie'])) sharedCookie = null;
      else sharedCookie = extractCookieValue(out.headers['set-cookie']);
    }
    return {
      ok: out.status >= 200 && out.status < 300,
      status: out.status,
      async json() { return out.body; },
    };
  };

  for (const cachedPriorState of [SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS, SESSION_LIFECYCLE_STATES.REVOCATION_ACKNOWLEDGED]) {
    for (const exitReason of ['VERIFIED_EXIT', 'CASE_RESET']) {
      sharedCookie = null;
      // Tab B signs in on the shared same-origin cookie jar AFTER Tab A cached prior state
      const tabBLogin = await invoke(
        makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }),
        { revocationStore: store },
      );
      assert.equal(tabBLogin.status, 200);
      sharedCookie = extractCookieValue(tabBLogin.headers['set-cookie']);
      const capturedTabBCookie = sharedCookie;
      const tabBNonce = tabBLogin.body.session.intent_nonce;

      // Tab A executes Verified Exit / Case Reset while holding cached state & activeSession: null
      const tabAExit = await invalidateOperatorSessionOnExit({
        activeSession: null,
        sessionLifecycleState: cachedPriorState,
        hasPendingTransition: false,
        exitReason,
        sessionEndpoint: '/api/khonapolit?operation=recon-salon-session',
        locationProtocol: 'https:',
        fetchImpl: sharedJarFetch,
      });

      assert.equal(tabAExit.localCleanupComplete, true);
      assert.equal(tabAExit.remoteRevocationAttempted, true);
      assert.equal(tabAExit.remoteRevocationDispatched, true);
      assert.equal(tabAExit.remoteRevocationAcknowledged, true);
      assert.equal(tabAExit.remoteRevocationUnresolved, false);
      assert.equal(tabAExit.reconciledViaStatusProbe, true);
      assert.equal(tabAExit.authoritativeServerSessionExisted, true);
      assert.equal(tabAExit.serverSessionRevoked, true);
      assert.equal(tabAExit.remoteStatus, 'ACKNOWLEDGED_SERVER_REVOKED');
      assert.equal(tabAExit.resultingLifecycleState, SESSION_LIFECYCLE_STATES.REVOCATION_ACKNOWLEDGED);

      // Verify independent server rejection of Tab B's pre-exit cookie
      const tabBPostCheck = await invoke(
        makeReq('operator.vault-export', {}, { cookie: capturedTabBCookie, nonce: tabBNonce }),
        { revocationStore: store },
      );
      assert.equal(tabBPostCheck.status, 401);
      assert.equal(tabBPostCheck.body.error.code, 'session-revoked-by-verified-exit');
    }
  }

  // Transport failure during cached CONFIRMED_ANONYMOUS or REVOCATION_ACKNOWLEDGED MUST fail unresolved (never affirmative anonymous/revoked)
  for (const cachedPriorState of [SESSION_LIFECYCLE_STATES.CONFIRMED_ANONYMOUS, SESSION_LIFECYCLE_STATES.REVOCATION_ACKNOWLEDGED]) {
    const netFailRes = await invalidateOperatorSessionOnExit({
      activeSession: null,
      sessionLifecycleState: cachedPriorState,
      hasPendingTransition: false,
      locationProtocol: 'https:',
      fetchImpl: async () => { throw new TypeError('Failed to fetch'); },
    });
    assert.equal(netFailRes.remoteRevocationAttempted, true);
    assert.equal(netFailRes.remoteRevocationDispatched, false);
    assert.equal(netFailRes.remoteRevocationAcknowledged, false);
    assert.equal(netFailRes.remoteRevocationUnresolved, true);
    assert.equal(netFailRes.remoteStatus, 'FAILED_TRANSPORT_UNRESOLVED');
    assert.equal(netFailRes.resultingLifecycleState, SESSION_LIFECYCLE_STATES.REVOCATION_UNRESOLVED);
  }
});

test('Giving-parity shared-access Neon kill-switch, HTTP 410 de-publication handler, and PBKDF2 local archive gate verifier', async () => {
  // 1. Cold-start cross-instance Neon shared-access lock evicts OPERATOR while preserving OWNER
  const neonMock = createSharedNeonSqlMockFetch({ storeId: 'shared-access-neon-test' });
  const envWithNeon = { ...INDEPENDENT_ENV, TD613_RECON_SALON_NEON_DATABASE_URL: NEON_RECON_URL };
  const t0 = 1_767_000_000_000;

  const opLogin = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }),
    { env: envWithNeon, revocationStore: null, fetchImpl: neonMock, nowMs: t0 },
  );
  assert.equal(opLogin.status, 200);
  const opCookie = extractCookieValue(opLogin.headers['set-cookie']);
  const opNonce = opLogin.body.session.intent_nonce;

  const ownerLogin = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_OWNER_SECRET }),
    { env: envWithNeon, revocationStore: null, fetchImpl: neonMock, nowMs: t0 + 100 },
  );
  assert.equal(ownerLogin.status, 200);
  assert.equal(ownerLogin.body.session.role, SESSION_ROLES.OWNER);
  let ownerCookie = extractCookieValue(ownerLogin.headers['set-cookie']);
  let ownerNonce = ownerLogin.body.session.intent_nonce;

  // Non-owner cannot revoke shared access
  const opTryLock = await invoke(
    makeReq('session.shared-access.revoke', { owner_secret: INDEPENDENT_ENV.TD613_RECON_SALON_OWNER_SECRET }, { cookie: opCookie, nonce: opNonce }),
    { env: envWithNeon, revocationStore: null, fetchImpl: neonMock, nowMs: t0 + 200 },
  );
  assert.equal(opTryLock.status, 403);

  // Owner locks shared access via Neon
  const lockRes = await invoke(
    makeReq('session.shared-access.revoke', { owner_secret: INDEPENDENT_ENV.TD613_RECON_SALON_OWNER_SECRET }, { cookie: ownerCookie, nonce: ownerNonce }),
    { env: envWithNeon, revocationStore: null, fetchImpl: neonMock, nowMs: t0 + 500 },
  );
  assert.equal(lockRes.status, 200);
  assert.equal(lockRes.body.data.shared_access, 'LOCKED');
  ownerCookie = extractCookieValue(lockRes.headers['set-cookie']);
  ownerNonce = lockRes.body.session.intent_nonce;

  // Existing OPERATOR session evicted immediately; new OPERATOR login blocked; OWNER still active
  const opEvicted = await invoke(
    makeReq('operator.vault-export', {}, { cookie: opCookie, nonce: opNonce }),
    { env: envWithNeon, revocationStore: null, fetchImpl: neonMock, nowMs: t0 + 600 },
  );
  assert.equal(opEvicted.status, 401);
  assert.equal(opEvicted.body.error.code, 'shared-access-locked');

  const opBlockedLogin = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }),
    { env: envWithNeon, revocationStore: null, fetchImpl: neonMock, nowMs: t0 + 700 },
  );
  assert.equal(opBlockedLogin.status, 401);
  assert.equal(opBlockedLogin.body.error.code, 'shared-access-locked');

  const ownerStatusWhileLocked = await invoke(
    makeReq('session.shared-access.status', {}, { cookie: ownerCookie }),
    { env: envWithNeon, revocationStore: null, fetchImpl: neonMock, nowMs: t0 + 800 },
  );
  assert.equal(ownerStatusWhileLocked.status, 200);
  assert.equal(ownerStatusWhileLocked.body.data.shared_access, 'LOCKED');

  // Owner reopens shared access; old OPERATOR session remains revoked while fresh login succeeds
  const reopenRes = await invoke(
    makeReq('session.shared-access.enable', { owner_secret: INDEPENDENT_ENV.TD613_RECON_SALON_OWNER_SECRET }, { cookie: ownerCookie, nonce: ownerNonce }),
    { env: envWithNeon, revocationStore: null, fetchImpl: neonMock, nowMs: t0 + 1000 },
  );
  assert.equal(reopenRes.status, 200);
  assert.equal(reopenRes.body.data.shared_access, 'OPEN');

  const staleOpStillRejected = await invoke(
    makeReq('operator.vault-export', {}, { cookie: opCookie, nonce: opNonce }),
    { env: envWithNeon, revocationStore: null, fetchImpl: neonMock, nowMs: t0 + 1100 },
  );
  assert.equal(staleOpStillRejected.status, 401);

  const freshOpLogin = await invoke(
    makeReq('session.create', { access_secret: INDEPENDENT_ENV.TD613_RECON_SALON_ACCESS_SECRET }),
    { env: envWithNeon, revocationStore: null, fetchImpl: neonMock, nowMs: t0 + 1200 },
  );
  assert.equal(freshOpLogin.status, 200);

  // 2. Public de-publication handler returns HTTP 410 Gone with no-store + noindex (HTML & JSON)
  const runDepub = (accept) => {
    const hdrs = {};
    let body = '';
    const res = { statusCode: 200, setHeader(k, v) { hdrs[k.toLowerCase()] = v; }, end(c) { body = String(c || ''); } };
    khonapolitHandler({ method: 'GET', url: '/api/khonapolit?operation=recon-salon-depublished', headers: { accept } }, res);
    return { status: res.statusCode, headers: hdrs, body };
  };
  const depubHtml = runDepub('text/html');
  assert.equal(depubHtml.status, 410);
  assert.match(depubHtml.headers['cache-control'], /no-store/);
  assert.match(depubHtml.headers['x-robots-tag'], /noindex/);
  assert.match(depubHtml.body, /Recon Salon is not publicly deployed/);

  const depubJson = runDepub('application/json');
  assert.equal(depubJson.status, 410);
  assert.equal(JSON.parse(depubJson.body).error.code, 'recon-salon-depublished');
  assert.equal(JSON.parse(depubJson.body).public_deployment_active, false);

  // 3. Offline PBKDF2-HMAC-SHA256 local archive gate verifier
  const parsedKey = parseLocalGateSecretText('# comment\nOPERATOR_GATE_SECRET=td613_rs_local_test_secret_9876543210\n');
  assert.equal(parsedKey, 'td613_rs_local_test_secret_9876543210');
  const saltHex = '00112233445566778899aabbccddeeff';
  const derivedHex = await derivePbkdf2Sha256Hex(parsedKey, saltHex, 100_000);
  const verifier = {
    schema: LOCAL_GATE_VERIFIER_SCHEMA,
    mode: 'PBKDF2_VERIFIER_LOCKED',
    algorithm: 'PBKDF2-HMAC-SHA256',
    iterations: 100_000,
    salt_hex: saltHex,
    verifier_hex: derivedHex,
    key_fingerprint_sha256_prefix: 'aabbccddeeff',
  };
  assert.equal((await verifyLocalGateSecret(parsedKey, verifier)).ok, true);
  assert.equal((await verifyLocalGateSecret('wrong-operator-secret-value-1234', verifier)).ok, false);
  const walletAttempt = await verifyLocalGateSecret('abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about', verifier);
  assert.equal(walletAttempt.ok, false);
  assert.equal(walletAttempt.code, 'WALLET_CREDENTIAL_PROHIBITED_AT_FRONT_DOOR');

  const limiter = createLocalGateRateLimiter({ maxAttempts: 2, windowMs: 60_000 });
  assert.equal(limiter.check(1000).allowed, true);
  limiter.recordFailure(1000);
  limiter.recordFailure(1001);
  assert.equal(limiter.check(1002).allowed, false);
  assert.equal(limiter.check(62_000).allowed, true);
});
