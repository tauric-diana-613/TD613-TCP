import crypto from 'node:crypto';
import {
  EXECUTION_BOUNDARIES,
  RECON_SALON_SESSION_COOKIE,
  RECON_SALON_SESSION_TTL_SECONDS,
  SESSION_ROLES,
} from './constants.js';

export class ReconSalonSessionError extends Error {
  constructor(code, message, status = 400, boundary = EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED) {
    super(message);
    this.name = 'ReconSalonSessionError';
    this.code = code;
    this.status = status;
    this.boundary = boundary;
  }
}

// Reject any external cryptocurrency / mnemonic wallet credentials from entering configs or payloads
const PROHIBITED_WALLET_PATTERN = /\b(?:xprv|tprv|zprv)[1-9A-HJ-NP-Za-km-z]{20,}|^(?:0x)?[0-9a-f]{64}$/i;

export function containsProhibitedWalletCredential(value = '') {
  const s = String(value || '').trim();
  if (!s) return false;
  if (PROHIBITED_WALLET_PATTERN.test(s)) return true;
  if (/\b(?:seed\s+phrase|mnemonic|recovery\s+phrase|bip39)\b/i.test(s) && s.split(/\s+/).length >= 12) return true;
  return false;
}

export function constantTimeEqual(left, right) {
  const a = Buffer.from(String(left || ''));
  const b = Buffer.from(String(right || ''));
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function sha256Hex(value) {
  const input = typeof value === 'string' ? value : JSON.stringify(value ?? null);
  return crypto.createHash('sha256').update(input).digest('hex');
}

export function hmacSha256(secret, value) {
  return crypto.createHmac('sha256', secret).update(String(value || '')).digest('base64url');
}

export function randomOpaqueId(prefix = 'rs') {
  return `${prefix}_${crypto.randomBytes(18).toString('base64url')}`;
}

export function headerValue(req, name) {
  const raw = req?.headers?.[name] ?? req?.headers?.[String(name).toLowerCase()];
  if (Array.isArray(raw)) return String(raw[0] || '').trim();
  return String(raw || '').trim();
}

export function assertIndependentCredentials(env = process.env) {
  const access = String(env.TD613_RECON_SALON_ACCESS_SECRET || '');
  const signing = String(env.TD613_RECON_SALON_SIGNING_SECRET || '');
  const owner = String(env.TD613_RECON_SALON_OWNER_SECRET || '');

  const accessReady = access.length >= 24;
  const signingReady = signing.length >= 32;
  const ownerConfigured = owner.length > 0;
  const ownerReady = owner.length >= 32;

  if (!accessReady || !signingReady || constantTimeEqual(access, signing)) {
    throw new ReconSalonSessionError(
      'session-boundary-unavailable',
      'Recon Salon operator session boundary is not configured with distinct access and signing secrets.',
      503,
    );
  }
  if (ownerConfigured && (!ownerReady || constantTimeEqual(owner, access) || constantTimeEqual(owner, signing))) {
    throw new ReconSalonSessionError(
      'invalid-owner-secret-configuration',
      'Recon Salon owner secret must be >= 32 characters and distinct from access/signing secrets.',
      503,
    );
  }

  // Strictly forbid reusing Giving credentials
  const givingSecrets = [
    env.TD613_GIVING_ACCESS_SECRET,
    env.TD613_GIVING_SESSION_SECRET,
    env.TD613_GIVING_OWNER_SECRET,
  ].filter((v) => typeof v === 'string' && v.length > 0);

  for (const rsSecret of [access, signing, owner].filter(Boolean)) {
    if (containsProhibitedWalletCredential(rsSecret)) {
      throw new ReconSalonSessionError(
        'wallet-credential-prohibited',
        'External wallet credentials are strictly prohibited inside operator session configuration.',
        503,
      );
    }
    for (const gs of givingSecrets) {
      if (constantTimeEqual(rsSecret, gs)) {
        throw new ReconSalonSessionError(
          'credential-isolation-violation',
          'Recon Salon operator session must not reuse Giving credentials.',
          503,
        );
      }
    }
  }

  return {
    access,
    signing,
    owner,
    owner_ready: ownerReady,
    independent_of_giving: true,
  };
}

export function classifyOperatorSecret(accessSecret, env = process.env) {
  const secrets = assertIndependentCredentials(env);
  const supplied = String(accessSecret || '');
  if (containsProhibitedWalletCredential(supplied)) {
    throw new ReconSalonSessionError('wallet-credential-prohibited', 'External wallet credentials are prohibited.', 400);
  }
  if (secrets.owner_ready && constantTimeEqual(supplied, secrets.owner)) {
    return SESSION_ROLES.OWNER;
  }
  if (constantTimeEqual(supplied, secrets.access)) {
    return SESSION_ROLES.OPERATOR;
  }
  throw new ReconSalonSessionError('access-denied', 'Recon Salon operator credential was not accepted.', 401);
}

export function assertOwnerSecret(ownerSecret, env = process.env) {
  const secrets = assertIndependentCredentials(env);
  if (!secrets.owner_ready) {
    throw new ReconSalonSessionError('owner-authority-unavailable', 'Owner revocation authority is not configured.', 503);
  }
  if (!constantTimeEqual(String(ownerSecret || ''), secrets.owner)) {
    throw new ReconSalonSessionError('owner-authority-withheld', 'Recon Salon owner authority was not accepted.', 403);
  }
  return true;
}

export function expectedOrigin(req) {
  const host = headerValue(req, 'x-forwarded-host') || headerValue(req, 'host');
  const forwarded = headerValue(req, 'x-forwarded-proto').split(',')[0].trim();
  let protocol = forwarded || 'https';
  if (!forwarded && /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host)) {
    try {
      const supplied = new URL(headerValue(req, 'origin'));
      if (supplied.host === host && supplied.protocol === 'http:') protocol = 'http';
    } catch {
      // handled cleanly by assertSameOrigin
    }
  }
  if (!host || !['https', 'http'].includes(protocol)) return null;
  return `${protocol}://${host.split(',')[0].trim()}`;
}

export function assertSameOrigin(req) {
  const supplied = headerValue(req, 'origin');
  const expected = expectedOrigin(req);
  if (!supplied || !expected || supplied !== expected) {
    throw new ReconSalonSessionError(
      'cross-origin-withheld',
      'Recon Salon accepts same-origin authenticated requests only.',
      403,
    );
  }
  return expected;
}

function parseCookies(req) {
  return Object.fromEntries(headerValue(req, 'cookie').split(';').map((part) => {
    const idx = part.indexOf('=');
    if (idx < 0) return ['', ''];
    return [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
  }).filter(([k]) => k));
}

function encodeSessionToken(payload, signingSecret) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${encoded}.${hmacSha256(signingSecret, encoded)}`;
}

function buildCookieString(token, maxAgeSeconds) {
  return `${RECON_SALON_SESSION_COOKIE}=${token}; Path=/; Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}; Secure; HttpOnly; SameSite=Strict`;
}

export function clearReconSalonSessionCookie() {
  return buildCookieString('', 0);
}

export function createInMemoryRevocationStore() {
  const revokedSids = new Map();
  const spentNonces = new Set();
  let revokedBeforeMs = 0;

  return {
    revokeSid(sid, reason = 'SESSION_CLOSED', atMs = Date.now()) {
      if (sid) revokedSids.set(String(sid), { reason: String(reason), atMs: Number(atMs) });
    },
    revokeAllBefore(atMs = Date.now(), reason = 'OWNER_REVOKE_ALL') {
      revokedBeforeMs = Math.max(revokedBeforeMs, Number(atMs));
      return { revokedBeforeMs, reason };
    },
    spendNonce(sid, nonce) {
      if (!sid || !nonce) return false;
      const key = `${String(sid)}:${String(nonce)}`;
      if (spentNonces.has(key)) return false;
      spentNonces.add(key);
      return true;
    },
    isRevoked(sid, iatMs) {
      if (sid && revokedSids.has(String(sid))) {
        return { revoked: true, reason: revokedSids.get(String(sid)).reason };
      }
      if (Number.isFinite(iatMs) && iatMs <= revokedBeforeMs) {
        return { revoked: true, reason: 'REVOKED_PRIOR_TO_EPOCH' };
      }
      return { revoked: false, reason: null };
    },
    getSummary: () => ({
      revokedSidCount: revokedSids.size,
      spentNonceCount: spentNonces.size,
      revokedBeforeMs,
    }),
  };
}

export function createReconSalonSession(
  accessSecret,
  {
    audience = null,
    env = process.env,
    nowMs = Date.now(),
    ttlSeconds = RECON_SALON_SESSION_TTL_SECONDS,
  } = {},
) {
  const secrets = assertIndependentCredentials(env);
  const role = classifyOperatorSecret(accessSecret, env);
  const nowSec = Math.floor(nowMs / 1000);
  const ttl = Math.max(1, Number(ttlSeconds) || RECON_SALON_SESSION_TTL_SECONDS);
  const payload = {
    v: 1,
    sid: randomOpaqueId('rs_sid'),
    nonce: randomOpaqueId('rs_nonce'),
    aud: audience ? sha256Hex(String(audience)) : null,
    role,
    iat: nowSec,
    iat_ms: nowMs,
    exp: nowSec + ttl,
  };
  const token = encodeSessionToken(payload, secrets.signing);
  return {
    payload,
    token,
    cookie: buildCookieString(token, ttl),
  };
}

export function decodeAndVerifyReconSalonSession(
  req,
  {
    env = process.env,
    revocationStore = null,
    nowMs = Date.now(),
  } = {},
) {
  const secrets = assertIndependentCredentials(env);
  const token = parseCookies(req)[RECON_SALON_SESSION_COOKIE];
  const [encoded, sig, extra] = String(token || '').split('.');
  if (!encoded || !sig || extra || !constantTimeEqual(sig, hmacSha256(secrets.signing, encoded))) {
    throw new ReconSalonSessionError('invalid-session', 'Operator session token is missing or invalid.', 401);
  }
  let payload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    throw new ReconSalonSessionError('invalid-session', 'Operator session payload is malformed.', 401);
  }
  const nowSec = Math.floor(nowMs / 1000);
  if (
    payload?.v !== 1
    || !payload?.sid
    || !payload?.nonce
    || !Number.isFinite(payload?.exp)
    || !Object.values(SESSION_ROLES).includes(payload?.role)
  ) {
    throw new ReconSalonSessionError('invalid-session', 'Operator session claims are invalid.', 401);
  }
  if (payload.exp <= nowSec) {
    throw new ReconSalonSessionError('session-expired', 'Operator session has expired.', 401);
  }
  const expectedAud = expectedOrigin(req);
  if (!expectedAud || !payload.aud || !constantTimeEqual(payload.aud, sha256Hex(expectedAud))) {
    throw new ReconSalonSessionError('invalid-session-audience', 'Operator session does not match request origin.', 401);
  }
  if (revocationStore) {
    const rev = revocationStore.isRevoked(payload.sid, payload.iat_ms);
    if (rev.revoked) {
      throw new ReconSalonSessionError(
        rev.reason === 'VERIFIED_EXIT' ? 'session-revoked-by-verified-exit' : 'session-revoked',
        'Operator session has been invalidated and may not be replayed.',
        401,
      );
    }
  }
  return payload;
}

export function requireIntentNonce(envelope, session) {
  const supplied = envelope?.intent?.nonce;
  if (!supplied || !session?.nonce || !constantTimeEqual(supplied, session.nonce)) {
    throw new ReconSalonSessionError('invalid-intent-nonce', 'Single-use operator intent nonce missing or mismatched.', 403);
  }
  return supplied;
}

export function rotateSessionIntent(session, { env = process.env, nowMs = Date.now(), revocationStore = null } = {}) {
  const secrets = assertIndependentCredentials(env);
  const nowSec = Math.floor(nowMs / 1000);
  if (!session?.sid || !session?.aud || !Number.isFinite(session?.exp) || session.exp <= nowSec) {
    throw new ReconSalonSessionError('invalid-session', 'Operator session cannot rotate intent.', 401);
  }
  // Single-use nonce enforcement: revoke prior nonce window indirectly via rotated nonce; also keep sid valid
  if (revocationStore) {
    const rev = revocationStore.isRevoked(session.sid, session.iat_ms);
    if (rev.revoked) {
      throw new ReconSalonSessionError('session-revoked', 'Revoked operator session cannot rotate intent.', 401);
    }
  }
  const payload = {
    ...session,
    nonce: randomOpaqueId('rs_nonce'),
  };
  const token = encodeSessionToken(payload, secrets.signing);
  return {
    payload,
    token,
    cookie: buildCookieString(token, Math.max(1, payload.exp - nowSec)),
  };
}

export function publicSessionSummary(session, { revocationStore = null } = {}) {
  if (!session) {
    return {
      authenticated: false,
      boundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
      role: null,
      exp: null,
      revocationStats: revocationStore ? revocationStore.getSummary() : null,
    };
  }
  return {
    authenticated: true,
    boundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
    role: session.role,
    session_id_digest: sha256Hex(session.sid),
    intent_nonce: session.nonce,
    iat: session.iat,
    exp: session.exp,
    revocationStats: revocationStore ? revocationStore.getSummary() : null,
  };
}
