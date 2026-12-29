import {
  ALLOWED_OPERATIONS,
  BASE_SECURITY_HEADERS,
  EXECUTION_BOUNDARIES,
  MUTATION_OPERATIONS,
  RECON_SALON_MAX_REQUEST_BYTES,
  RECON_SALON_REQUEST_SCHEMA,
  RECON_SALON_SESSION_COOKIE,
  SESSION_ROLES,
} from './constants.js';
import { reconSalonOperatorGateReadiness, resolveProductionRevocationStore } from './durability.js';
import { enforceServerSessionReceiptBoundary } from './receipts.js';
import {
  ReconSalonSessionError,
  assertIndependentCredentials,
  assertOwnerSecret,
  assertSameOrigin,
  clearReconSalonSessionCookie,
  containsProhibitedWalletCredential,
  createReconSalonSession,
  decodeAndVerifyReconSalonSession,
  headerValue,
  publicSessionSummary,
  requireIntentNonce,
  rotateSessionIntent,
  sha256Hex,
} from './session-gate.js';

function applyBaseHeaders(res) {
  for (const [k, v] of Object.entries(BASE_SECURITY_HEADERS)) {
    res.setHeader(k, v);
  }
}

function sendGuardedJson(res, {
  statusCode = 200,
  ok = true,
  requestId = null,
  operation = 'REJECTED_UNADMITTED_OPERATION',
  executionBoundary = EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
  outcome = 'COMPLETED',
  errorCode = null,
  sessionSummary = null,
  data = null,
  env = process.env,
  extraSensitiveTokens = [],
}) {
  applyBaseHeaders(res);
  const guarded = enforceServerSessionReceiptBoundary({
    statusCode,
    ok,
    requestId,
    operation,
    executionBoundary,
    outcome,
    errorCode,
    sessionSummary,
    data,
    env,
    extraSensitiveTokens,
  });
  res.statusCode = guarded.statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(guarded.payload));
  return guarded.payload;
}

async function readJsonBody(req) {
  if (req?.body !== undefined) {
    if (typeof req.body === 'string' || Buffer.isBuffer(req.body)) {
      const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body, 'utf8');
      if (buf.byteLength > RECON_SALON_MAX_REQUEST_BYTES) {
        throw new ReconSalonSessionError('request-too-large', 'Request exceeded maximum allowed bytes.', 413);
      }
      return JSON.parse(buf.toString('utf8') || '{}');
    }
    if (typeof req.body === 'object' && req.body !== null) return req.body;
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8');
    size += buf.byteLength;
    if (size > RECON_SALON_MAX_REQUEST_BYTES) {
      throw new ReconSalonSessionError('request-too-large', 'Request exceeded maximum allowed bytes.', 413);
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) throw new ReconSalonSessionError('invalid-json', 'Expected a JSON request envelope.', 400);
  try {
    return JSON.parse(raw);
  } catch {
    throw new ReconSalonSessionError('invalid-json', 'Request body is not valid JSON.', 400);
  }
}

function collectRequestSecretsForZeroEcho(body) {
  const tokens = [];
  const candidates = [
    body?.payload?.access_secret,
    body?.payload?.owner_secret,
    body?.payload?.rawText,
    body?.payload?.raw_text,
    body?.payload?.rawPrompt,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim().length >= 6) tokens.push(c.trim());
  }
  return tokens;
}

function validateEnvelope(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ReconSalonSessionError('invalid-envelope', 'Request body must be a JSON object.', 400);
  }
  if (body.schema !== RECON_SALON_REQUEST_SCHEMA) {
    throw new ReconSalonSessionError('invalid-schema', `Unsupported Recon Salon session request schema: expected ${RECON_SALON_REQUEST_SCHEMA}.`, 400);
  }
  if (typeof body.request_id !== 'string' || !/^[A-Za-z0-9._:-]{1,64}$/.test(body.request_id)) {
    throw new ReconSalonSessionError('invalid-request-id', 'request_id must be a bounded alphanumeric identifier.', 400);
  }
  if (!ALLOWED_OPERATIONS.has(body.operation)) {
    throw new ReconSalonSessionError('operation-withheld', 'Requested Recon Salon operation is withheld or unrecognized.', 400);
  }
  if (body.execution_boundary === EXECUTION_BOUNDARIES.OFFLINE_STANDALONE) {
    throw new ReconSalonSessionError(
      'offline-boundary-prohibited-on-server',
      'OFFLINE_STANDALONE execution executes locally without server session endpoints.',
      403,
    );
  }
  const serialized = JSON.stringify(body);
  if (containsProhibitedWalletCredential(serialized)) {
    throw new ReconSalonSessionError(
      'wallet-credential-prohibited',
      'External wallet credentials are strictly prohibited.',
      400,
    );
  }
  return body;
}

function credentialsReadySafe(env) {
  try {
    const cfg = assertIndependentCredentials(env);
    return { ready: true, ownerReady: cfg.ownerReady, errorCode: null };
  } catch (err) {
    return {
      ready: false,
      ownerReady: false,
      errorCode: err instanceof ReconSalonSessionError ? err.code : 'session-boundary-unavailable',
    };
  }
}

function requestHasSessionCookie(req) {
  const raw = headerValue(req, 'cookie');
  if (!raw) return false;
  return raw.split(';').some((part) => part.trim().startsWith(`${RECON_SALON_SESSION_COOKIE}=`));
}

export async function reconSalonSessionHandler(
  req,
  res,
  {
    env = process.env,
    revocationStore = null,
    fetchImpl = globalThis.fetch,
    nowMs = Date.now(),
    now = null,
  } = {},
) {
  const effectiveNowMs = typeof now === 'function' ? Number(now()) : Number(nowMs);
  let rawReqId = null;
  let rawOp = null;
  let extraSensitiveTokens = [];

  if (String(req?.method || '').toUpperCase() !== 'POST') {
    return sendGuardedJson(res, {
      statusCode: 405,
      ok: false,
      requestId: null,
      operation: 'REJECTED_METHOD_NOT_ALLOWED',
      executionBoundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
      outcome: 'WITHHELD',
      errorCode: 'method-not-allowed',
      sessionSummary: publicSessionSummary(null),
      env,
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
    rawReqId = typeof body?.request_id === 'string' ? body.request_id : null;
    rawOp = typeof body?.operation === 'string' ? body.operation : null;
    extraSensitiveTokens = collectRequestSecretsForZeroEcho(body);
    validateEnvelope(body);
  } catch (err) {
    const known = err instanceof ReconSalonSessionError;
    return sendGuardedJson(res, {
      statusCode: known ? err.status : 400,
      ok: false,
      requestId: rawReqId,
      operation: rawOp || 'REJECTED_MALFORMED_ENVELOPE',
      executionBoundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
      outcome: 'WITHHELD',
      errorCode: known ? err.code : 'invalid-json',
      sessionSummary: publicSessionSummary(null),
      env,
      extraSensitiveTokens,
    });
  }

  try {
    const store = resolveProductionRevocationStore({ env, fetchImpl, revocationStore });
    const credStatus = credentialsReadySafe(env);

    // Public boundaries (no session cookie required; never trust cookies without durable store)
    if (body.operation === 'public.practice-summary' || body.operation === 'public.replay-gate') {
      const origin = assertSameOrigin(req);
      return sendGuardedJson(res, {
        statusCode: 200,
        ok: true,
        requestId: body.request_id,
        operation: body.operation,
        executionBoundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
        outcome: 'COMPLETED',
        sessionSummary: publicSessionSummary(null),
        data: {
          boundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
          origin,
          vaultAccessGranted: false,
          operatorCredentialsConfigured: credStatus.ready,
          durableRevocationConfigured: Boolean(store),
          revocationMode: store?.mode || 'UNCONFIGURED_FAIL_CLOSED',
          empirical_replication_count: 0,
          classification_replay_stability: 'HELD_NOT_YET_WITNESSED',
        },
        env,
        extraSensitiveTokens,
      });
    }

    if (body.operation === 'session.status') {
      const origin = assertSameOrigin(req);
      const hasCookie = requestHasSessionCookie(req);
      if (!hasCookie) {
        return sendGuardedJson(res, {
          statusCode: 200,
          ok: true,
          requestId: body.request_id,
          operation: body.operation,
          executionBoundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
          outcome: 'COMPLETED',
          sessionSummary: publicSessionSummary(null),
          data: {
            origin,
            authenticated: false,
            operatorCredentialsConfigured: credStatus.ready,
            ownerRevocationConfigured: credStatus.ownerReady,
            durableRevocationConfigured: Boolean(store),
            revocationMode: store?.mode || 'UNCONFIGURED_FAIL_CLOSED',
            revocationStoreReadiness: store && typeof store.readiness === 'function' ? store.readiness() : null,
            operatorGateReadiness: reconSalonOperatorGateReadiness(env),
          },
          env,
          extraSensitiveTokens,
        });
      }

      if (!store) {
        throw new ReconSalonSessionError(
          'durable-revocation-store-unavailable',
          'Durable atomic revocation authority is required to inspect an operator session.',
          503,
        );
      }
      try {
        const verified = await decodeAndVerifyReconSalonSession(req, {
          env,
          revocationStore: store,
          nowMs: effectiveNowMs,
        });
        return sendGuardedJson(res, {
          statusCode: 200,
          ok: true,
          requestId: body.request_id,
          operation: body.operation,
          executionBoundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
          outcome: 'COMPLETED',
          sessionSummary: publicSessionSummary(verified),
          data: {
            origin,
            authenticated: true,
            role: verified.role,
            operatorCredentialsConfigured: credStatus.ready,
            ownerRevocationConfigured: credStatus.ownerReady,
            durableRevocationConfigured: true,
            revocationMode: store.mode,
            revocationStoreReadiness: typeof store.readiness === 'function' ? store.readiness() : null,
            operatorGateReadiness: reconSalonOperatorGateReadiness(env),
          },
          env,
          extraSensitiveTokens,
        });
      } catch (err) {
        if (err instanceof ReconSalonSessionError && err.status === 401) {
          res.setHeader('Set-Cookie', clearReconSalonSessionCookie());
          return sendGuardedJson(res, {
            statusCode: 200,
            ok: true,
            requestId: body.request_id,
            operation: body.operation,
            executionBoundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
            outcome: 'COMPLETED',
            sessionSummary: publicSessionSummary(null, { revoked: err.code.includes('revoked') }),
            data: {
              origin,
              authenticated: false,
              downgradeReason: err.code,
              operatorCredentialsConfigured: credStatus.ready,
              ownerRevocationConfigured: credStatus.ownerReady,
              durableRevocationConfigured: true,
              revocationMode: store.mode,
              operatorGateReadiness: reconSalonOperatorGateReadiness(env),
            },
            env,
            extraSensitiveTokens,
          });
        }
        throw err;
      }
    }

    if (body.operation === 'session.create') {
      const origin = assertSameOrigin(req);
      if (!store) {
        throw new ReconSalonSessionError(
          'durable-revocation-store-unavailable',
          'Operator login failed closed: durable revocation store is not configured.',
          503,
        );
      }
      const created = createReconSalonSession({
        accessSecret: body?.payload?.access_secret,
        audience: origin,
        env,
        nowMs: effectiveNowMs,
      });
      if (created.claims.role !== SESSION_ROLES.OWNER && typeof store.getSharedAccessState === 'function') {
        const sharedState = await store.getSharedAccessState();
        if (sharedState && sharedState.shared_enabled === false) {
          throw new ReconSalonSessionError(
            'shared-access-locked',
            'Shared Recon Salon operator access has been locked by the owner.',
            401,
          );
        }
      }
      const initialRevCheck = await store.isRevoked(created.claims.sid, created.claims.iat_ms, created.claims.role);
      if (initialRevCheck?.revoked) {
        throw new ReconSalonSessionError(
          initialRevCheck.reason === 'SHARED_ACCESS_LOCKED' ? 'shared-access-locked' : 'session-revoked',
          'Session rejected by revocation boundary.',
          401,
        );
      }
      res.setHeader('Set-Cookie', created.cookie);
      return sendGuardedJson(res, {
        statusCode: 200,
        ok: true,
        requestId: body.request_id,
        operation: body.operation,
        executionBoundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
        outcome: 'SESSION_ISSUED',
        sessionSummary: publicSessionSummary(created.claims),
        data: {
          authenticated: true,
          role: created.claims.role,
          durableRevocationMode: store.mode,
          sessionExpiresAtUtc: new Date(created.claims.exp * 1000).toISOString(),
        },
        env,
        extraSensitiveTokens,
      });
    }

    // All remaining operations require origin + durable revocation store + verified active session
    assertSameOrigin(req);
    if (!store) {
      throw new ReconSalonSessionError(
        'durable-revocation-store-unavailable',
        'Operator request failed closed: durable revocation store is unavailable.',
        503,
      );
    }

    const session = await decodeAndVerifyReconSalonSession(req, {
      env,
      revocationStore: store,
      nowMs: effectiveNowMs,
    });

    if (body.operation === 'session.close' || body.operation === 'session.verified-exit') {
      requireIntentNonce(body, session);
      const spent = await store.spendNonce(session.sid, session.nonce, effectiveNowMs);
      if (!spent) {
        throw new ReconSalonSessionError('replayed-intent-nonce', 'Operator intent nonce was already consumed.', 403);
      }
      const reason = body.operation === 'session.verified-exit' ? 'VERIFIED_EXIT' : 'SESSION_CLOSED';
      await store.revokeSid(session.sid, reason, effectiveNowMs);
      res.setHeader('Set-Cookie', clearReconSalonSessionCookie());
      return sendGuardedJson(res, {
        statusCode: 200,
        ok: true,
        requestId: body.request_id,
        operation: body.operation,
        executionBoundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
        outcome: 'SESSION_INVALIDATED',
        sessionSummary: publicSessionSummary(null, { revoked: true }),
        data: {
          sessionRevoked: true,
          reason,
          sidDigest: sha256Hex(session.sid).slice(0, 16),
          durableRevocationMode: store.mode,
        },
        env,
        extraSensitiveTokens,
      });
    }

    if (
      body.operation === 'owner.revoke-all'
      || body.operation === 'owner.rotation-status'
      || body.operation === 'session.shared-access.revoke'
      || body.operation === 'session.shared-access.enable'
    ) {
      if (session.role !== SESSION_ROLES.OWNER) {
        throw new ReconSalonSessionError(
          'owner-role-required',
          'Owner access control requires OWNER role.',
          403,
        );
      }
    }

    let activeSession = session;
    if (MUTATION_OPERATIONS.has(body.operation)) {
      requireIntentNonce(body, session);
      const spent = await store.spendNonce(session.sid, session.nonce, effectiveNowMs);
      if (!spent) {
        throw new ReconSalonSessionError('replayed-intent-nonce', 'Operator intent nonce was already consumed.', 403);
      }
      if (body.operation !== 'owner.revoke-all') {
        const rotated = await rotateSessionIntent(session, {
          env,
          nowMs: effectiveNowMs,
          revocationStore: store,
        });
        activeSession = rotated.claims;
        res.setHeader('Set-Cookie', rotated.cookie);
      }
    }

    if (body.operation === 'session.shared-access.status') {
      const configured = Boolean(credStatus.ownerReady && typeof store.getSharedAccessState === 'function');
      const sharedState = configured ? await store.getSharedAccessState() : { shared_enabled: true, revoked_before_ms: 0 };
      return sendGuardedJson(res, {
        statusCode: 200,
        ok: true,
        requestId: body.request_id,
        operation: body.operation,
        executionBoundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
        outcome: 'COMPLETED',
        sessionSummary: publicSessionSummary(activeSession),
        data: {
          schema: 'td613.recon-salon.shared-access-state/v1',
          configured,
          role: activeSession.role,
          owner_session: activeSession.role === SESSION_ROLES.OWNER,
          shared_access: configured ? (sharedState.shared_enabled ? 'OPEN' : 'LOCKED') : 'UNMANAGED',
          sessions_issued_before_last_lock_rejected: Boolean(sharedState.revoked_before_ms > 0),
          durableRevocationMode: store.mode,
        },
        env,
        extraSensitiveTokens,
      });
    }

    if (body.operation === 'session.shared-access.revoke' || body.operation === 'session.shared-access.enable') {
      assertOwnerSecret(body?.payload?.owner_secret, env);
      if (typeof store.setSharedAccess !== 'function') {
        throw new ReconSalonSessionError(
          'shared-access-control-unavailable',
          'Durable shared-access control is unavailable on the active revocation store.',
          503,
        );
      }
      const nextEnabled = body.operation === 'session.shared-access.enable';
      const updated = await store.setSharedAccess(nextEnabled, effectiveNowMs);
      return sendGuardedJson(res, {
        statusCode: 200,
        ok: true,
        requestId: body.request_id,
        operation: body.operation,
        executionBoundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
        outcome: nextEnabled ? 'SHARED_ACCESS_REOPENED' : 'SHARED_ACCESS_LOCKED',
        sessionSummary: publicSessionSummary(activeSession),
        data: {
          schema: 'td613.recon-salon.shared-access-state/v1',
          configured: true,
          role: activeSession.role,
          owner_session: true,
          shared_access: updated.shared_enabled ? 'OPEN' : 'LOCKED',
          sessions_issued_before_last_lock_rejected: Boolean(updated.revoked_before_ms > 0),
          owner_session_required_to_reopen: true,
          shared_secret_changed: false,
          durableRevocationMode: store.mode,
        },
        env,
        extraSensitiveTokens,
      });
    }

    if (body.operation === 'owner.revoke-all') {
      assertOwnerSecret(body?.payload?.owner_secret, env);
      const cutoff = await store.revokeAllBefore(effectiveNowMs);
      res.setHeader('Set-Cookie', clearReconSalonSessionCookie());
      return sendGuardedJson(res, {
        statusCode: 200,
        ok: true,
        requestId: body.request_id,
        operation: body.operation,
        executionBoundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
        outcome: 'ALL_SESSIONS_REVOKED',
        sessionSummary: publicSessionSummary(null, { revoked: true }),
        data: {
          allSessionsRevokedBeforeMs: cutoff,
          durableRevocationMode: store.mode,
        },
        env,
        extraSensitiveTokens,
      });
    }

    if (body.operation === 'owner.rotation-status') {
      return sendGuardedJson(res, {
        statusCode: 200,
        ok: true,
        requestId: body.request_id,
        operation: body.operation,
        executionBoundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
        outcome: 'COMPLETED',
        sessionSummary: publicSessionSummary(activeSession),
        data: {
          ownerAuthorityReady: credStatus.ownerReady,
          durableRevocationMode: store.mode,
          readiness: typeof store.readiness === 'function' ? store.readiness() : null,
          operatorGateReadiness: reconSalonOperatorGateReadiness(env),
        },
        env,
        extraSensitiveTokens,
      });
    }

    if (body.operation === 'operator.custody-status') {
      return sendGuardedJson(res, {
        statusCode: 200,
        ok: true,
        requestId: body.request_id,
        operation: body.operation,
        executionBoundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
        outcome: 'COMPLETED',
        sessionSummary: publicSessionSummary(activeSession),
        data: {
          custodyStatus: 'AUTHENTICATED_OPERATOR_ACTIVE',
          role: activeSession.role,
          durableRevocationMode: store.mode,
          reservedSuccessorModality: 'HOUSE_OF_MANY_ADDRESSES_RESERVED_UNIMPLEMENTED',
        },
        env,
        extraSensitiveTokens,
      });
    }

    if (body.operation === 'operator.vault-export') {
      const digest = String(body?.payload?.case_digest || '').trim();
      const safeDigest = /^[0-9a-f]{64}$/i.test(digest) ? digest.toLowerCase() : null;
      return sendGuardedJson(res, {
        statusCode: 200,
        ok: true,
        requestId: body.request_id,
        operation: body.operation,
        executionBoundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
        outcome: 'COMPLETED',
        sessionSummary: publicSessionSummary(activeSession),
        data: {
          authorizedVaultExport: true,
          receiverClass: 'OPERATOR_AUTHENTICATED',
          receiverClassPermitted: 'OPERATOR_PRIVATE_VAULT',
          rawTextExported: false,
          caseDigest: safeDigest,
          durableRevocationMode: store.mode,
        },
        env,
        extraSensitiveTokens,
      });
    }

    if (body.operation === 'operator.dispatch-authorize') {
      const targetUrl = String(body?.payload?.endpoint_url || '').trim();
      let safeHost = null;
      try {
        const u = new URL(targetUrl);
        if (u.protocol === 'https:' || (u.protocol === 'http:' && /^(localhost|127\.0\.0\.1)$/i.test(u.hostname))) {
          safeHost = `${u.protocol}//${u.host}`;
        }
      } catch {
        safeHost = null;
      }
      return sendGuardedJson(res, {
        statusCode: 200,
        ok: true,
        requestId: body.request_id,
        operation: body.operation,
        executionBoundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
        outcome: 'COMPLETED',
        sessionSummary: publicSessionSummary(activeSession),
        data: {
          dispatchAuthorized: Boolean(safeHost),
          admittedTargetOrigin: safeHost,
          singleUseNonceRotated: true,
          durableRevocationMode: store.mode,
        },
        env,
        extraSensitiveTokens,
      });
    }

    throw new ReconSalonSessionError('operation-withheld', 'Requested operation was withheld.', 400);
  } catch (err) {
    const known = err instanceof ReconSalonSessionError;
    if (known && (err.code === 'session-revoked' || err.code === 'session-revoked-by-verified-exit' || err.code === 'session-expired')) {
      res.setHeader('Set-Cookie', clearReconSalonSessionCookie());
    }
    return sendGuardedJson(res, {
      statusCode: known ? err.status : 500,
      ok: false,
      requestId: body?.request_id || rawReqId,
      operation: body?.operation || rawOp || 'REJECTED_UNADMITTED_OPERATION',
      executionBoundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
      outcome: 'WITHHELD',
      errorCode: known ? err.code : 'internal-session-error',
      sessionSummary: publicSessionSummary(null),
      env,
      extraSensitiveTokens,
    });
  }
}

export default reconSalonSessionHandler;
