import crypto from 'node:crypto';
import {
  EXECUTION_BOUNDARIES,
  RECON_SALON_SESSION_COOKIE,
  RECON_SALON_SESSION_TTL_SECONDS,
  SESSION_ROLES,
} from './constants.js';

export class ReconSalonSessionError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = 'ReconSalonSessionError';
    this.code = code;
    this.status = status;
  }
}

const WALLET_CREDENTIAL_PATTERNS = [
  /\b(?:mnemonic|mnemonic_phrase|seed_phrase|bip39|xprv|xpub|wif_key|wallet_key|private_key)\b/i,
  /\b0x[0-9a-fA-F]{64}\b/,
  /^(?:[a-z]{3,10}\s+){11,23}[a-z]{3,10}$/,
];

export function containsProhibitedWalletCredential(value = '') {
  const s = String(value ?? '').trim();
  if (!s) return false;
  return WALLET_CREDENTIAL_PATTERNS.some((re) => re.test(s));
}

export function constantTimeEqual(left, right) {
  const a = Buffer.from(String(left ?? ''), 'utf8');
  const b = Buffer.from(String(right ?? ''), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function sha256Hex(value) {
  return crypto.createHash('sha256').update(String(value ?? ''), 'utf8').digest('hex');
}

export function hmacSha256(secret, value) {
  return crypto.createHmac('sha256', String(secret ?? '')).update(String(value ?? ''), 'utf8').digest('base64url');
}

export function randomOpaqueId(prefix = 'rs') {
  return `${prefix}_${crypto.randomBytes(16).toString('base64url')}`;
}

export function headerValue(req, name) {
  const raw = req?.headers?.[name] ?? req?.headers?.[name.toLowerCase()];
  if (Array.isArray(raw)) return String(raw[0] ?? '').trim();
  return String(raw ?? '').trim();
}

export function assertIndependentCredentials(env = process.env) {
  const access = String(env?.TD613_RECON_SALON_ACCESS_SECRET || '').trim();
  const signing = String(env?.TD613_RECON_SALON_SIGNING_SECRET || '').trim();
  const owner = String(env?.TD613_RECON_SALON_OWNER_SECRET || '').trim();
  const reconNeon = String(env?.TD613_RECON_SALON_NEON_DATABASE_URL || '').trim();

  const accessReady = access.length >= 24;
  const signingReady = signing.length >= 32;
  const distinctCore = accessReady && signingReady && !constantTimeEqual(access, signing);
  if (!distinctCore) {
    throw new ReconSalonSessionError(
      'session-boundary-unavailable',
      'Recon Salon operator session boundary is not configured with distinct access and signing secrets.',
      503,
    );
  }

  if (owner && (owner.length < 32 || constantTimeEqual(owner, access) || constantTimeEqual(owner, signing))) {
    throw new ReconSalonSessionError(
      'invalid-owner-secret-configuration',
      'Recon Salon owner secret must be >= 32 characters and distinct from access/signing secrets.',
      503,
    );
  }

  const givingAccess = String(env?.TD613_GIVING_ACCESS_SECRET || '').trim();
  const givingSigning = String(env?.TD613_GIVING_SESSION_SECRET || '').trim();
  const givingOwner = String(env?.TD613_GIVING_OWNER_SECRET || '').trim();
  const givingNeon = String(env?.TD613_GIVING_NEON_DATABASE_URL || '').trim();

  for (const val of [access, signing, owner, reconNeon]) {
    if (containsProhibitedWalletCredential(val)) {
      throw new ReconSalonSessionError(
        'wallet-credential-prohibited',
        'External wallet credentials are strictly prohibited inside operator session configuration.',
        400,
      );
    }
  }

  const reconAuthSecrets = [access, signing, owner].filter(Boolean);
  const givingAuthSecrets = [givingAccess, givingSigning, givingOwner].filter(Boolean);
  for (const rSec of reconAuthSecrets) {
    for (const gSec of givingAuthSecrets) {
      if (constantTimeEqual(rSec, gSec)) {
        throw new ReconSalonSessionError(
          'credential-isolation-violation',
          'Recon Salon operator session must not reuse Giving credentials.',
          503,
        );
      }
    }
  }

  if (reconNeon && givingNeon && constantTimeEqual(reconNeon, givingNeon)) {
    throw new ReconSalonSessionError(
      'credential-isolation-violation',
      'Recon Salon durable revocation store must not reuse Giving Neon database credentials.',
      503,
    );
  }

  return {
    access,
    signing,
    owner,
    ownerReady: owner.length >= 32,
    owner_ready: owner.length >= 32,
    independent_of_giving: true,
  };
}

export function classifyOperatorSecret(accessSecret, env = process.env) {
  const secrets = assertIndependentCredentials(env);
  const supplied = String(accessSecret || '');
  if (containsProhibitedWalletCredential(supplied)) {
    throw new ReconSalonSessionError('wallet-credential-prohibited', 'External wallet credentials are strictly prohibited.', 400);
  }
  if (secrets.ownerReady && constantTimeEqual(supplied, secrets.owner)) {
    return SESSION_ROLES.OWNER;
  }
  if (constantTimeEqual(supplied, secrets.access)) {
    return SESSION_ROLES.OPERATOR;
  }
  throw new ReconSalonSessionError('access-denied', 'Recon Salon operator credential was rejected.', 401);
}

export function assertOwnerSecret(ownerSecret, env = process.env) {
  const secrets = assertIndependentCredentials(env);
  if (!secrets.ownerReady) {
    throw new ReconSalonSessionError('owner-authority-unavailable', 'Owner revocation authority is not configured.', 503);
  }
  if (!constantTimeEqual(String(ownerSecret || ''), secrets.owner)) {
    throw new ReconSalonSessionError('owner-authority-withheld', 'Recon Salon owner authority was rejected.', 403);
  }
  return true;
}

export function expectedOrigin(req) {
  const host = headerValue(req, 'x-forwarded-host') || headerValue(req, 'host');
  const forwarded = headerValue(req, 'x-forwarded-proto').split(',')[0].trim().toLowerCase();
  let protocol = forwarded || 'https';
  if (!forwarded && /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host)) {
    try {
      const supplied = new URL(headerValue(req, 'origin'));
      if (supplied.host === host && supplied.protocol === 'http:') protocol = 'http';
    } catch {
      // Fall back safely; same-origin check requires exact Origin match.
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
  return Object.fromEntries(
    headerValue(req, 'cookie')
      .split(';')
      .map((part) => {
        const idx = part.indexOf('=');
        if (idx < 0) return ['', ''];
        return [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
      })
      .filter(([k]) => k),
  );
}

function signClaims(claims, signingSecret) {
  const encoded = Buffer.from(JSON.stringify(claims), 'utf8').toString('base64url');
  return `${encoded}.${hmacSha256(signingSecret, encoded)}`;
}

function buildCookieString(token, maxAgeSeconds) {
  return `${RECON_SALON_SESSION_COOKIE}=${token}; Path=/; Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}; Secure; HttpOnly; SameSite=Strict`;
}

export function clearReconSalonSessionCookie() {
  return `${RECON_SALON_SESSION_COOKIE}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Strict`;
}

/**
 * In-memory revocation store reserved exclusively for isolated unit-test injection.
 * Hosted server routes fail closed without an independent durable revocation store.
 */
export function createInMemoryRevocationStore() {
  const revokedSids = new Map();
  const spentNonces = new Set();
  let revokedBeforeMs = 0;
  let sharedEnabled = true;
  let sharedRevokedBeforeMs = 0;

  return {
    mode: 'IN_MEMORY_UNIT_TEST_ONLY',
    durable: false,
    revokeSid(sid, reason = 'REVOKED', atMs = Date.now()) {
      revokedSids.set(String(sid), { reason: String(reason), atMs: Number(atMs) });
      return { revoked: true, sid: String(sid), reason: String(reason) };
    },
    revokeAllBefore(cutoffMs = Date.now()) {
      revokedBeforeMs = Math.max(revokedBeforeMs, Number(cutoffMs));
      return revokedBeforeMs;
    },
    getSharedAccessState() {
      return {
        shared_enabled: sharedEnabled,
        revoked_before_ms: sharedRevokedBeforeMs,
      };
    },
    setSharedAccess(enabled, atMs = Date.now()) {
      sharedEnabled = Boolean(enabled);
      if (!sharedEnabled) {
        sharedRevokedBeforeMs = Math.max(sharedRevokedBeforeMs, Number(atMs));
      }
      return {
        shared_enabled: sharedEnabled,
        revoked_before_ms: sharedRevokedBeforeMs,
      };
    },
    spendNonce(sid, nonce) {
      const key = `${sid}:${nonce}`;
      if (spentNonces.has(key)) return false;
      spentNonces.add(key);
      return true;
    },
    isRevoked(sid, issuedAtMs, role = SESSION_ROLES.OPERATOR) {
      if (revokedSids.has(String(sid))) {
        return { revoked: true, reason: revokedSids.get(String(sid)).reason };
      }
      if (revokedBeforeMs > 0 && (!Number.isFinite(issuedAtMs) || issuedAtMs <= revokedBeforeMs)) {
        return { revoked: true, reason: 'OWNER_GLOBAL_REVOCATION' };
      }
      if (role !== SESSION_ROLES.OWNER) {
        if (!sharedEnabled) {
          return { revoked: true, reason: 'SHARED_ACCESS_LOCKED' };
        }
        if (sharedRevokedBeforeMs > 0 && (!Number.isFinite(issuedAtMs) || issuedAtMs <= sharedRevokedBeforeMs)) {
          return { revoked: true, reason: 'SHARED_ACCESS_REVOKED' };
        }
      }
      return { revoked: false, reason: null };
    },
    readiness() {
      return { mode: 'IN_MEMORY_UNIT_TEST_ONLY', durable: false, giving_isolated: true };
    },
  };
}

export function createReconSalonSession({
  accessSecret,
  audience = null,
  env = process.env,
  nowMs = Date.now(),
} = {}) {
  const secrets = assertIndependentCredentials(env);
  const role = classifyOperatorSecret(accessSecret, env);
  const nowSec = Math.floor(nowMs / 1000);
  const claims = {
    v: 1,
    aud: 'td613-recon-salon',
    sid: randomOpaqueId('rs_sid'),
    nonce: randomOpaqueId('rs_nonce'),
    origin_digest: audience ? sha256Hex(audience) : null,
    role,
    iat: nowSec,
    iat_ms: nowMs,
    exp: nowSec + RECON_SALON_SESSION_TTL_SECONDS,
  };
  const token = signClaims(claims, secrets.signing);
  return {
    claims,
    token,
    cookie: buildCookieString(token, RECON_SALON_SESSION_TTL_SECONDS),
  };
}

export async function decodeAndVerifyReconSalonSession(
  req,
  {
    env = process.env,
    revocationStore = null,
    nowMs = Date.now(),
  } = {},
) {
  const secrets = assertIndependentCredentials(env);
  const cookieJar = parseCookies(req);
  const rawToken = cookieJar[RECON_SALON_SESSION_COOKIE];
  if (!rawToken) {
    throw new ReconSalonSessionError('invalid-session', 'Operator session token is missing.', 401);
  }
  const parts = String(rawToken).split('.');
  if (parts.length !== 2 || !constantTimeEqual(parts[1], hmacSha256(secrets.signing, parts[0]))) {
    throw new ReconSalonSessionError('invalid-session', 'Operator session signature failed verification.', 401);
  }
  let claims;
  try {
    claims = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
  } catch {
    throw new ReconSalonSessionError('invalid-session', 'Operator session payload is malformed.', 401);
  }
  const nowSec = Math.floor(nowMs / 1000);
  if (
    claims?.v !== 1
    || !claims?.sid
    || !claims?.nonce
    || !Number.isFinite(claims?.exp)
    || !Object.values(SESSION_ROLES).includes(claims?.role)
  ) {
    throw new ReconSalonSessionError('invalid-session', 'Operator session claims are invalid.', 401);
  }
  if (claims.exp <= nowSec) {
    throw new ReconSalonSessionError('session-expired', 'Operator session has expired.', 401);
  }
  if (claims.aud !== 'td613-recon-salon') {
    throw new ReconSalonSessionError('invalid-session-audience', 'Operator session does not belong to Recon Salon.', 401);
  }
  if (!revocationStore || typeof revocationStore.isRevoked !== 'function') {
    throw new ReconSalonSessionError(
      'durable-revocation-store-unavailable',
      'Durable atomic revocation authority is required to verify operator sessions.',
      503,
    );
  }
  const rev = await revocationStore.isRevoked(claims.sid, claims.iat_ms, claims.role);
  if (rev?.revoked) {
    const code = rev.reason === 'VERIFIED_EXIT'
      ? 'session-revoked-by-verified-exit'
      : rev.reason === 'SHARED_ACCESS_LOCKED'
        ? 'shared-access-locked'
        : 'session-revoked';
    throw new ReconSalonSessionError(
      code,
      rev.reason === 'SHARED_ACCESS_LOCKED'
        ? 'Shared Recon Salon operator access has been locked by the owner.'
        : 'Operator session has been invalidated and may not be replayed.',
      401,
    );
  }
  return claims;
}

export function requireIntentNonce(envelope, session) {
  const supplied = String(envelope?.intent?.nonce || '');
  if (!supplied || !session?.nonce || !constantTimeEqual(supplied, session.nonce)) {
    throw new ReconSalonSessionError('invalid-intent-nonce', 'Single-use operator intent nonce missing or mismatched.', 403);
  }
  return true;
}

export async function rotateSessionIntent(
  session,
  { env = process.env, nowMs = Date.now(), revocationStore = null } = {},
) {
  const secrets = assertIndependentCredentials(env);
  const nowSec = Math.floor(nowMs / 1000);
  if (!session?.sid || !Number.isFinite(session?.exp) || session.exp <= nowSec) {
    throw new ReconSalonSessionError('invalid-session', 'Operator session cannot rotate intent nonce.', 401);
  }
  if (!revocationStore || typeof revocationStore.isRevoked !== 'function') {
    throw new ReconSalonSessionError(
      'durable-revocation-store-unavailable',
      'Durable atomic revocation authority is required to rotate session intent.',
      503,
    );
  }
  const rev = await revocationStore.isRevoked(session.sid, session.iat_ms, session.role);
  if (rev?.revoked) {
    throw new ReconSalonSessionError(
      rev.reason === 'VERIFIED_EXIT' ? 'session-revoked-by-verified-exit' : 'session-revoked',
      'Revoked operator session cannot rotate nonce.',
      401,
    );
  }
  const nextClaims = {
    ...session,
    nonce: randomOpaqueId('rs_nonce'),
  };
  const token = signClaims(nextClaims, secrets.signing);
  return {
    claims: nextClaims,
    token,
    cookie: buildCookieString(token, nextClaims.exp - nowSec),
  };
}

export function publicSessionSummary(session, { revoked = false } = {}) {
  if (!session || revoked) {
    return {
      authenticated: false,
      execution_boundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
      role: null,
      sid_digest: null,
      issued_at_utc: null,
      expires_at_utc: null,
      intent_nonce: null,
      revoked: Boolean(revoked),
    };
  }
  return {
    authenticated: true,
    execution_boundary: EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
    role: session.role,
    sid_digest: sha256Hex(session.sid).slice(0, 16),
    issued_at_utc: new Date(session.iat_ms || session.iat * 1000).toISOString(),
    expires_at_utc: new Date(session.exp * 1000).toISOString(),
    intent_nonce: session.nonce,
    revoked: false,
  };
}
