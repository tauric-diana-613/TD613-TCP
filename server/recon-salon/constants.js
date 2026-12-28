// Independent Server-Side Operator Session Architecture for Recon Salon Observatory
// Adapted from TD613 Giving custody & session isolation without sharing Giving secrets.

export const RECON_SALON_API_VERSION = 'td613.recon-salon.session-api/v1';
export const RECON_SALON_REQUEST_SCHEMA = 'td613.recon-salon.session-request/v1';
export const RECON_SALON_RECEIPT_SCHEMA = 'td613.recon-salon.session-receipt/v1';

export const RECON_SALON_SESSION_COOKIE = '__Host-td613-recon-salon';
export const RECON_SALON_SESSION_TTL_SECONDS = 20 * 60;
export const RECON_SALON_MAX_REQUEST_BYTES = 1_000_000;

export const EXECUTION_BOUNDARIES = Object.freeze({
  PUBLIC_UNAUTHENTICATED: 'PUBLIC_UNAUTHENTICATED',
  OPERATOR_AUTHENTICATED: 'OPERATOR_AUTHENTICATED',
  OFFLINE_STANDALONE: 'OFFLINE_STANDALONE',
});

export const SESSION_ROLES = Object.freeze({
  OWNER: 'OWNER',
  OPERATOR: 'OPERATOR',
});

export const PUBLIC_OPERATIONS = new Set([
  'session.status',
  'public.practice-summary',
  'public.verify-www',
]);

export const OPERATOR_OPERATIONS = new Set([
  'session.create',
  'session.close',
  'session.verified-exit',
  'session.shared-access.status',
  'session.shared-access.revoke',
  'session.shared-access.enable',
  'operator.vault-export',
  'operator.dispatch-authorize',
  'owner.revoke-all',
]);

export const MUTATION_OPERATIONS = new Set([
  'session.close',
  'session.verified-exit',
  'session.shared-access.revoke',
  'session.shared-access.enable',
  'operator.vault-export',
  'operator.dispatch-authorize',
  'owner.revoke-all',
]);

export const ALLOWED_OPERATIONS = new Set([
  ...PUBLIC_OPERATIONS,
  ...OPERATOR_OPERATIONS,
]);

export const BASE_SECURITY_HEADERS = Object.freeze({
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
});

export const RECON_SALON_ENVIRONMENT = Object.freeze({
  TD613_RECON_SALON_ACCESS_SECRET: 'required for hosted operator session login, 24+ chars; strictly independent from TD613_GIVING_* secrets',
  TD613_RECON_SALON_SIGNING_SECRET: 'required for hosted operator session HMAC signing, 32+ chars; strictly independent from access/owner and Giving secrets',
  TD613_RECON_SALON_OWNER_SECRET: 'optional distinct owner revocation secret, 32+ chars; required for owner.revoke-all',
  TD613_RECON_SALON_NEON_DATABASE_URL: 'required in hosted Vercel environments for durable atomic revocation and single-use nonce tracking; strictly independent from TD613_GIVING_NEON_DATABASE_URL',
  TD613_RECON_SALON_REVOCATION_STORE_FILE: 'optional non-Vercel local file path for atomic cross-process revocation testing outside production',
});
