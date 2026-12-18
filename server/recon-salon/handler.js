import {
  ALLOWED_OPERATIONS,
  BASE_SECURITY_HEADERS,
  EXECUTION_BOUNDARIES,
  MUTATION_OPERATIONS,
  OPERATOR_OPERATIONS,
  RECON_SALON_MAX_REQUEST_BYTES,
  RECON_SALON_RECEIPT_SCHEMA,
  RECON_SALON_REQUEST_SCHEMA,
  SESSION_ROLES,
} from './constants.js';
import {
  ReconSalonSessionError,
  assertIndependentCredentials,
  assertOwnerSecret,
  assertSameOrigin,
  clearReconSalonSessionCookie,
  containsProhibitedWalletCredential,
  createInMemoryRevocationStore,
  createReconSalonSession,
  decodeAndVerifyReconSalonSession,
  expectedOrigin,
  headerValue,
  publicSessionSummary,
  requireIntentNonce,
  rotateSessionIntent,
  sha256Hex,
} from './session-gate.js';

const DEFAULT_REVOCATION_STORE = createInMemoryRevocationStore();

function corsHeaders(req) {
  const origin = expectedOrigin(req);
  const supplied = headerValue(req, 'origin');
  return origin && supplied === origin ? {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Credentials': 'true',
    Vary: 'Origin',
  } : {};
}

function sendJson(res, status, payload, extraHeaders = {}) {
  for (const [k, v] of Object.entries({ ...BASE_SECURITY_HEADERS, ...extraHeaders })) {
    res.setHeader(k, v);
  }
  res.statusCode = status;
  res.end(JSON.stringify(payload));
}

async function readEnvelopeBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body) > RECON_SALON_MAX_REQUEST_BYTES) {
      throw new ReconSalonSessionError('request-too-large', 'Request exceeded maximum allowed byte budget.', 413);
    }
    return JSON.parse(req.body);
  }
  if (typeof req?.[Symbol.asyncIterator] === 'function') {
    const chunks = [];
    let total = 0;
    for await (const chunk of req) {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.byteLength;
      if (total > RECON_SALON_MAX_REQUEST_BYTES) {
        throw new ReconSalonSessionError('request-too-large', 'Request exceeded maximum allowed byte budget.', 413);
      }
      chunks.push(buf);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  }
  throw new ReconSalonSessionError('invalid-json', 'Expected a JSON request envelope.', 400);
}

function validateEnvelope(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ReconSalonSessionError('invalid-envelope', 'Request body must be a JSON object.', 400);
  }
  if (body.schema !== RECON_SALON_REQUEST_SCHEMA) {
    throw new ReconSalonSessionError('invalid-schema', 'Unsupported Recon Salon session request schema.', 400);
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9_.:-]{7,127}$/.test(String(body.request_id || ''))) {
    throw new ReconSalonSessionError('invalid-request-id', 'request_id must be a bounded opaque identifier.', 400);
  }
  if (!ALLOWED_OPERATIONS.has(body.operation)) {
    throw new ReconSalonSessionError('operation-withheld', 'Requested Recon Salon operation is not admitted.', 400);
  }
  if (body.execution_boundary === EXECUTION_BOUNDARIES.OFFLINE_STANDALONE) {
    throw new ReconSalonSessionError(
      'offline-boundary-prohibited-on-server',
      'OFFLINE_STANDALONE execution executes locally without server session endpoints.',
      403,
      EXECUTION_BOUNDARIES.OFFLINE_STANDALONE,
    );
  }
  // Enforce external wallet prohibition across payload strings
  const rawSerialized = JSON.stringify(body.payload || {});
  if (containsProhibitedWalletCredential(rawSerialized)) {
    throw new ReconSalonSessionError(
      'wallet-credential-prohibited',
      'External wallet credentials are strictly prohibited.',
      400,
    );
  }
}

function buildSessionReceipt(body, session, boundary, outcome = 'COMPLETED', extra = {}) {
  return {
    schema: RECON_SALON_RECEIPT_SCHEMA,
    request_id: body?.request_id || null,
    operation: body?.operation || null,
    execution_boundary: boundary,
    session_id_digest: session?.sid ? sha256Hex(session.sid) : null,
    empirical_replication_count: 0,
    release_authority: false,
    classification_replay_stability: 'HELD_NOT_YET_WITNESSED',
    reserved_successor_modality: 'The House of Many Addresses (RESERVED_NOT_AUTHORIZED_OR_IMPLEMENTED)',
    outcome,
    completed_at_utc: new Date().toISOString(),
    ...extra,
  };
}

/**
 * Proposed Separately Reviewable Recon Salon Operator-Session Server Dispatcher.
 * Enforces independent TD613_RECON_SALON_* credentials, strict public/operator/offline boundaries,
 * HMAC-SHA256 origin-bound sessions, single-use intent nonces, and Verified Exit invalidation.
 */
export async function reconSalonSessionHandler(
  req,
  res,
  {
    env = process.env,
    revocationStore = DEFAULT_REVOCATION_STORE,
    nowMs = Date.now(),
  } = {},
) {
  const method = String(req?.method || 'POST').toUpperCase();
  if (method !== 'POST') {
    return sendJson(res, 405, {
      ok: false,
      error: { code: 'method-not-allowed', message: 'Use POST with td613.recon-salon.session-request/v1.' },
      receipt: buildSessionReceipt(null, null, EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED, 'WITHHELD'),
    });
  }

  let body = null;
  let session = null;

  try {
    body = await readEnvelopeBody(req);
    validateEnvelope(body);
    assertSameOrigin(req);
    const cors = corsHeaders(req);
    const op = body.operation;

    // Boundary 1: session.status safely inspects cookie state without requiring login
    if (op === 'session.status') {
      try {
        session = decodeAndVerifyReconSalonSession(req, { env, revocationStore, nowMs });
        return sendJson(res, 200, {
          ok: true,
          execution_boundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
          session: publicSessionSummary(session, { revocationStore }),
          receipt: buildSessionReceipt(body, session, EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED, 'COMPLETED'),
        }, cors);
      } catch {
        return sendJson(res, 200, {
          ok: true,
          execution_boundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
          session: publicSessionSummary(null, { revocationStore }),
          receipt: buildSessionReceipt(body, null, EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED, 'COMPLETED'),
        }, cors);
      }
    }

    // Public unauthenticated operations: strictly read-only WWW/practice surfaces only
    if (op === 'public.practice-summary' || op === 'public.verify-www') {
      if (body.execution_boundary === EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED) {
        session = decodeAndVerifyReconSalonSession(req, { env, revocationStore, nowMs });
      }
      const boundary = session
        ? EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED
        : EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED;
      return sendJson(res, 200, {
        ok: true,
        execution_boundary: boundary,
        data: {
          mode: op,
          rawPrivateExportAllowed: false,
          vaultAccessGranted: false,
        },
        session: publicSessionSummary(session, { revocationStore }),
        receipt: buildSessionReceipt(body, session, boundary, 'COMPLETED'),
      }, cors);
    }

    // Login: session.create (mints new origin-bound operator session using independent secrets)
    if (op === 'session.create') {
      assertIndependentCredentials(env);
      const origin = expectedOrigin(req);
      const created = createReconSalonSession(body.payload?.access_secret, {
        audience: origin,
        env,
        nowMs,
      });
      return sendJson(res, 200, {
        ok: true,
        execution_boundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
        session: publicSessionSummary(created.payload, { revocationStore }),
        receipt: buildSessionReceipt(body, created.payload, EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED, 'SESSION_ISSUED'),
      }, { ...cors, 'Set-Cookie': created.cookie });
    }

    // Every remaining operator/owner operation REQUIRES valid unexpired non-revoked session
    session = decodeAndVerifyReconSalonSession(req, { env, revocationStore, nowMs });

    if (OPERATOR_OPERATIONS.has(op) && MUTATION_OPERATIONS.has(op)) {
      requireIntentNonce(body, session);
    }

    if (op === 'owner.revoke-all') {
      if (session.role !== SESSION_ROLES.OWNER) {
        throw new ReconSalonSessionError(
          'owner-role-required',
          'Global operator session revocation requires OWNER role.',
          403,
          EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
        );
      }
      assertOwnerSecret(body.payload?.owner_secret, env);
    }

    if (OPERATOR_OPERATIONS.has(op) && MUTATION_OPERATIONS.has(op) && revocationStore) {
      if (!revocationStore.spendNonce(session.sid, session.nonce)) {
        throw new ReconSalonSessionError('replayed-intent-nonce', 'Operator intent nonce already spent.', 403, EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED);
      }
    }

    if (op === 'session.close' || op === 'session.verified-exit') {
      const reason = op === 'session.verified-exit' ? 'VERIFIED_EXIT' : 'SESSION_CLOSED';
      revocationStore.revokeSid(session.sid, reason, nowMs);
      return sendJson(res, 200, {
        ok: true,
        execution_boundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
        data: {
          sessionRevoked: true,
          revocationReason: reason,
        },
        session: publicSessionSummary(null, { revocationStore }),
        receipt: buildSessionReceipt(body, session, EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED, 'SESSION_INVALIDATED', {
          revoked_by: reason,
        }),
      }, { ...cors, 'Set-Cookie': clearReconSalonSessionCookie() });
    }

    if (op === 'owner.revoke-all') {
      const revRes = revocationStore.revokeAllBefore(nowMs, 'OWNER_REVOKE_ALL');
      revocationStore.revokeSid(session.sid, 'OWNER_REVOKE_ALL_ROTATE', nowMs);
      return sendJson(res, 200, {
        ok: true,
        execution_boundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
        data: {
          allSessionsRevokedBeforeMs: revRes.revokedBeforeMs,
        },
        session: publicSessionSummary(null, { revocationStore }),
        receipt: buildSessionReceipt(body, session, EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED, 'ALL_SESSIONS_REVOKED'),
      }, { ...cors, 'Set-Cookie': clearReconSalonSessionCookie() });
    }

    // Authenticated single-use intent rotation on operator.vault-export / operator.dispatch-authorize
    const rotated = rotateSessionIntent(session, { env, nowMs, revocationStore });
    return sendJson(res, 200, {
      ok: true,
      execution_boundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
      data: {
        authorizedOperation: op,
        receiverClassPermitted: op === 'operator.vault-export' ? 'OPERATOR_PRIVATE_VAULT' : 'CONFIRMED_SINGLE_DISPATCH',
      },
      session: publicSessionSummary(rotated.payload, { revocationStore }),
      receipt: buildSessionReceipt(body, rotated.payload, EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED, 'COMPLETED'),
    }, { ...cors, 'Set-Cookie': rotated.cookie });
  } catch (err) {
    const known = err instanceof ReconSalonSessionError;
    const status = known ? err.status : 500;
    const boundary = known ? err.boundary : EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED;
    return sendJson(res, status, {
      ok: false,
      execution_boundary: boundary,
      data: null,
      error: {
        code: known ? err.code : 'internal-session-error',
        message: known ? err.message : 'Recon Salon session operation did not complete.',
      },
      receipt: buildSessionReceipt(body, session, boundary, 'WITHHELD', {
        refusal_code: known ? err.code : 'internal-session-error',
      }),
    }, corsHeaders(req));
  }
}

export default reconSalonSessionHandler;
