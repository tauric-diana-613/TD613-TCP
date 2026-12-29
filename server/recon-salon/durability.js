import fs from 'node:fs';
import path from 'node:path';
import { RECON_SALON_ENVIRONMENT } from './constants.js';
import {
  ReconSalonSessionError,
  assertIndependentCredentials,
  containsProhibitedWalletCredential,
  sha256Hex,
} from './session-gate.js';

const EPOCH_TABLE = 'td613_recon_salon_revocation_epoch';
const REVOKED_SIDS_TABLE = 'td613_recon_salon_revoked_sids';
const SPENT_NONCES_TABLE = 'td613_recon_salon_spent_nonces';
const SHARED_ACCESS_TABLE = 'td613_recon_salon_shared_access';
const GLOBAL_EPOCH_ID = 'global';
const schemaReadyByEndpoint = new Set();
const sharedAccessReadyByEndpoint = new Set();

function normalizeSharedAccessRow(row = null) {
  if (!row) return { shared_enabled: true, revoked_before_ms: 0 };
  const enabled = row.shared_enabled === true || row.shared_enabled === 'true' || row.shared_enabled === 1 || row.shared_enabled === '1';
  const revoked = Number(row.revoked_before_ms || 0);
  return {
    shared_enabled: enabled,
    revoked_before_ms: Number.isFinite(revoked) && revoked > 0 ? revoked : 0,
  };
}

async function ensureNeonSharedAccessTable(config, fetchImpl) {
  const cacheKey = `${config.hostDigest}:${typeof fetchImpl?.__storeId === 'string' ? fetchImpl.__storeId : 'default'}`;
  if (sharedAccessReadyByEndpoint.has(cacheKey)) return;
  await executeNeonSql(
    config,
    `CREATE TABLE IF NOT EXISTS ${SHARED_ACCESS_TABLE} (
      id text PRIMARY KEY,
      shared_enabled boolean NOT NULL DEFAULT true,
      revoked_before_ms bigint NOT NULL DEFAULT 0,
      updated_at timestamptz NOT NULL DEFAULT now()
    )`,
    [],
    fetchImpl,
  );
  await executeNeonSql(
    config,
    `INSERT INTO ${SHARED_ACCESS_TABLE} (id, shared_enabled, revoked_before_ms)
     VALUES ($1, true, 0)
     ON CONFLICT (id) DO NOTHING`,
    [GLOBAL_EPOCH_ID],
    fetchImpl,
  );
  sharedAccessReadyByEndpoint.add(cacheKey);
}

function normalizePgIdentity(connectionString) {
  let parsed;
  try {
    parsed = new URL(String(connectionString || ''));
  } catch {
    return null;
  }
  if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) return null;
  return `${parsed.hostname.toLowerCase()}${parsed.pathname || ''}`;
}

const ENV_NEON_DATABASE_URL = 'TD613_RECON_SALON_NEON_DATABASE_URL';
const ENV_REVOCATION_STORE_FILE = 'TD613_RECON_SALON_REVOCATION_STORE_FILE';

export function reconSalonDatabaseConfiguration(env = process.env) {
  const connectionString = String(env?.[ENV_NEON_DATABASE_URL] || '').trim();
  if (!connectionString) return null;

  if (containsProhibitedWalletCredential(connectionString)) {
    throw new ReconSalonSessionError(
      'prohibited-credential-material',
      'Prohibited credential material in Recon Salon database configuration',
      400,
    );
  }

  const givingDb = String(env?.TD613_GIVING_NEON_DATABASE_URL || '').trim();
  if (givingDb) {
    if (givingDb === connectionString) {
      throw new ReconSalonSessionError(
        'credential-isolation-violation',
        'Recon Salon durable revocation store must remain strictly separate from Giving Neon ledger',
        503,
      );
    }
    const reconId = normalizePgIdentity(connectionString);
    const givingId = normalizePgIdentity(givingDb);
    if (reconId && givingId && reconId === givingId) {
      throw new ReconSalonSessionError(
        'credential-isolation-violation',
        'Recon Salon durable revocation database must not share the Giving database host and path',
        503,
      );
    }
  }

  let parsed;
  try {
    parsed = new URL(connectionString);
  } catch {
    throw new ReconSalonSessionError(
      'durable-revocation-store-unavailable',
      'Invalid Recon Salon durable revocation database URL',
      503,
    );
  }

  if (!['postgres:', 'postgresql:'].includes(parsed.protocol) || !/\.neon\.tech$/i.test(parsed.hostname)) {
    throw new ReconSalonSessionError(
      'durable-revocation-store-unavailable',
      'Recon Salon durable revocation database URL must use the admitted Neon HTTPS host',
      503,
    );
  }

  return Object.freeze({
    connectionString,
    endpoint: `https://${parsed.hostname}/sql`,
    hostDigest: sha256Hex(`${parsed.hostname}${parsed.pathname || ''}`),
  });
}

function rowsFromNeon(body) {
  if (Array.isArray(body?.rows) && body.rows.every((row) => row && !Array.isArray(row))) return body.rows;
  if (Array.isArray(body?.rows) && Array.isArray(body?.fields)) {
    const names = body.fields.map((field) => field.name);
    return body.rows.map((row) => Object.fromEntries(names.map((name, index) => [name, row[index]])));
  }
  if (Array.isArray(body) && body[0]?.rows) return rowsFromNeon(body[0]);
  return [];
}

async function executeNeonSql(config, query, params = [], fetchImpl = globalThis.fetch) {
  if (typeof fetchImpl !== 'function') {
    throw new ReconSalonSessionError(
      'durable-revocation-store-unavailable',
      'Fetch transport unavailable for Recon Salon durable revocation store',
      503,
    );
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8_000);
  try {
    const response = await fetchImpl(config.endpoint, {
      method: 'POST',
      redirect: 'error',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'Neon-Connection-String': config.connectionString,
        'Neon-Raw-Text-Output': 'true',
        'Neon-Array-Mode': 'true',
      },
      body: JSON.stringify({ query, params }),
    });
    if (!response.ok) {
      throw new ReconSalonSessionError(
        'durable-revocation-store-upstream-error',
        `Recon Salon durable revocation store returned HTTP ${response.status}`,
        502,
      );
    }
    const body = await response.json();
    return rowsFromNeon(body);
  } catch (err) {
    if (err instanceof ReconSalonSessionError) throw err;
    throw new ReconSalonSessionError(
      'durable-revocation-store-upstream-error',
      'Recon Salon durable revocation store request failed',
      502,
    );
  } finally {
    clearTimeout(timer);
  }
}

async function ensureNeonTables(config, fetchImpl) {
  const cacheKey = `${config.hostDigest}:${typeof fetchImpl?.__storeId === 'string' ? fetchImpl.__storeId : 'default'}`;
  if (schemaReadyByEndpoint.has(cacheKey)) return;

  await executeNeonSql(
    config,
    `CREATE TABLE IF NOT EXISTS ${EPOCH_TABLE} (
      id text PRIMARY KEY,
      revoked_before_ms bigint NOT NULL DEFAULT 0,
      reason text NOT NULL DEFAULT 'INIT',
      updated_at timestamptz NOT NULL DEFAULT now()
    )`,
    [],
    fetchImpl,
  );
  await executeNeonSql(
    config,
    `INSERT INTO ${EPOCH_TABLE} (id, revoked_before_ms, reason)
     VALUES ($1, 0, 'INIT')
     ON CONFLICT (id) DO NOTHING`,
    [GLOBAL_EPOCH_ID],
    fetchImpl,
  );
  await executeNeonSql(
    config,
    `CREATE TABLE IF NOT EXISTS ${REVOKED_SIDS_TABLE} (
      sid text PRIMARY KEY,
      reason text NOT NULL,
      revoked_at_ms bigint NOT NULL
    )`,
    [],
    fetchImpl,
  );
  await executeNeonSql(
    config,
    `CREATE TABLE IF NOT EXISTS ${SPENT_NONCES_TABLE} (
      nonce_key text PRIMARY KEY,
      sid text NOT NULL,
      spent_at_ms bigint NOT NULL
    )`,
    [],
    fetchImpl,
  );
  await ensureNeonSharedAccessTable(config, fetchImpl);
  schemaReadyByEndpoint.add(cacheKey);
}

export function createDurableNeonRevocationStore({
  env = process.env,
  fetchImpl = globalThis.fetch,
} = {}) {
  const config = reconSalonDatabaseConfiguration(env);
  if (!config) {
    throw new ReconSalonSessionError(
      'durable-revocation-store-unavailable',
      'Recon Salon durable revocation store requires TD613_RECON_SALON_NEON_DATABASE_URL',
      503,
    );
  }

  return Object.freeze({
    mode: 'NEON_HTTP_DURABLE',
    durable: true,
    async ensureReady() {
      await ensureNeonTables(config, fetchImpl);
    },
    async isRevoked(sid, issuedAtMs, role = 'OPERATOR') {
      if (!sid) return { revoked: true, reason: 'MISSING_SID' };
      await ensureNeonTables(config, fetchImpl);

      const sidRows = await executeNeonSql(
        config,
        `SELECT sid, reason, revoked_at_ms FROM ${REVOKED_SIDS_TABLE} WHERE sid = $1 LIMIT 1`,
        [String(sid)],
        fetchImpl,
      );
      if (sidRows[0]) {
        return {
          revoked: true,
          reason: String(sidRows[0].reason || 'REVOKED'),
        };
      }

      const epochRows = await executeNeonSql(
        config,
        `SELECT revoked_before_ms FROM ${EPOCH_TABLE} WHERE id = $1 LIMIT 1`,
        [GLOBAL_EPOCH_ID],
        fetchImpl,
      );
      const revokedBeforeMs = Number(epochRows[0]?.revoked_before_ms || 0);
      if (revokedBeforeMs > 0 && (!Number.isFinite(Number(issuedAtMs)) || Number(issuedAtMs) <= revokedBeforeMs)) {
        return { revoked: true, reason: 'OWNER_GLOBAL_REVOCATION' };
      }

      if (role !== 'OWNER') {
        const sharedRows = await executeNeonSql(
          config,
          `SELECT shared_enabled, revoked_before_ms FROM ${SHARED_ACCESS_TABLE} WHERE id = $1 LIMIT 1`,
          [GLOBAL_EPOCH_ID],
          fetchImpl,
        );
        const sharedState = normalizeSharedAccessRow(sharedRows[0]);
        if (!sharedState.shared_enabled) {
          return { revoked: true, reason: 'SHARED_ACCESS_LOCKED' };
        }
        if (sharedState.revoked_before_ms > 0 && (!Number.isFinite(Number(issuedAtMs)) || Number(issuedAtMs) <= sharedState.revoked_before_ms)) {
          return { revoked: true, reason: 'SHARED_ACCESS_REVOKED' };
        }
      }

      return { revoked: false, reason: null };
    },
    async getSharedAccessState() {
      await ensureNeonSharedAccessTable(config, fetchImpl);
      const rows = await executeNeonSql(
        config,
        `SELECT shared_enabled, revoked_before_ms FROM ${SHARED_ACCESS_TABLE} WHERE id = $1 LIMIT 1`,
        [GLOBAL_EPOCH_ID],
        fetchImpl,
      );
      return normalizeSharedAccessRow(rows[0]);
    },
    async setSharedAccess(enabled, atMs = Date.now()) {
      await ensureNeonSharedAccessTable(config, fetchImpl);
      const rows = await executeNeonSql(
        config,
        `UPDATE ${SHARED_ACCESS_TABLE}
         SET shared_enabled = $1,
             revoked_before_ms = CASE WHEN $1::boolean = false THEN GREATEST(revoked_before_ms, $2::bigint) ELSE revoked_before_ms END,
             updated_at = now()
         WHERE id = $3
         RETURNING shared_enabled, revoked_before_ms`,
        [Boolean(enabled), Number(atMs), GLOBAL_EPOCH_ID],
        fetchImpl,
      );
      return normalizeSharedAccessRow(rows[0]);
    },
    async revokeSid(sid, reason = 'REVOKED', atMs = Date.now()) {
      await ensureNeonTables(config, fetchImpl);
      await executeNeonSql(
        config,
        `INSERT INTO ${REVOKED_SIDS_TABLE} (sid, reason, revoked_at_ms)
         VALUES ($1, $2, $3)
         ON CONFLICT (sid) DO UPDATE
           SET reason = EXCLUDED.reason,
               revoked_at_ms = LEAST(${REVOKED_SIDS_TABLE}.revoked_at_ms, EXCLUDED.revoked_at_ms)
         RETURNING sid, reason, revoked_at_ms`,
        [String(sid), String(reason || 'REVOKED'), Number(atMs)],
        fetchImpl,
      );
      return {
        revoked: true,
        sid: String(sid),
        reason: String(reason || 'REVOKED'),
        revokedAtMs: Number(atMs),
      };
    },
    async revokeAllBefore(cutoffMs = Date.now()) {
      await ensureNeonTables(config, fetchImpl);
      const rows = await executeNeonSql(
        config,
        `INSERT INTO ${EPOCH_TABLE} (id, revoked_before_ms, reason, updated_at)
         VALUES ($1, $2, 'OWNER_GLOBAL_REVOCATION', now())
         ON CONFLICT (id) DO UPDATE
           SET revoked_before_ms = GREATEST(${EPOCH_TABLE}.revoked_before_ms, EXCLUDED.revoked_before_ms),
               reason = EXCLUDED.reason,
               updated_at = now()
         RETURNING revoked_before_ms`,
        [GLOBAL_EPOCH_ID, Number(cutoffMs)],
        fetchImpl,
      );
      return Number(rows[0]?.revoked_before_ms ?? cutoffMs);
    },
    async spendNonce(sid, nonce, atMs = Date.now()) {
      if (!sid || !nonce) return false;
      await ensureNeonTables(config, fetchImpl);
      const nonceKey = `${String(sid)}:${String(nonce)}`;
      const rows = await executeNeonSql(
        config,
        `INSERT INTO ${SPENT_NONCES_TABLE} (nonce_key, sid, spent_at_ms)
         VALUES ($1, $2, $3)
         ON CONFLICT (nonce_key) DO NOTHING
         RETURNING nonce_key`,
        [nonceKey, String(sid), Number(atMs)],
        fetchImpl,
      );
      return rows.length === 1;
    },
    readiness() {
      return Object.freeze({
        mode: 'NEON_HTTP_DURABLE',
        durable: true,
        host_digest: config.hostDigest,
        giving_isolated: true,
      });
    },
  });
}

function acquireFileLock(lockPath, timeoutMs = 4000) {
  const start = Date.now();
  while (true) {
    try {
      const fd = fs.openSync(lockPath, 'wx');
      fs.writeSync(fd, `${process.pid}:${Date.now()}`);
      fs.closeSync(fd);
      return;
    } catch (err) {
      if (err?.code !== 'EEXIST') throw err;
      try {
        const stat = fs.statSync(lockPath);
        if (Date.now() - stat.mtimeMs > 10_000) {
          fs.unlinkSync(lockPath);
          continue;
        }
      } catch {}
      if (Date.now() - start >= timeoutMs) {
        throw new ReconSalonSessionError(
          'durable-revocation-store-upstream-error',
          'Timed out waiting for durable revocation file lock',
          503,
        );
      }
      const sleepUntil = Date.now() + 8;
      while (Date.now() < sleepUntil) { /* bounded spin <= 8ms */ }
    }
  }
}

export function createFileBackedAtomicRevocationStore({ filePath }) {
  if (!filePath || typeof filePath !== 'string') {
    throw new ReconSalonSessionError(
      'durable-revocation-store-unavailable',
      'File-backed durable revocation store requires an explicit file path',
      503,
    );
  }
  const absPath = path.resolve(filePath);
  const lockPath = `${absPath}.lock`;
  fs.mkdirSync(path.dirname(absPath), { recursive: true });

  const readState = () => {
    if (!fs.existsSync(absPath)) {
      return { revokedSids: {}, spentNonces: {}, revokedBeforeMs: 0, sharedEnabled: true, sharedRevokedBeforeMs: 0 };
    }
    const raw = fs.readFileSync(absPath, 'utf8');
    if (!raw.trim()) return { revokedSids: {}, spentNonces: {}, revokedBeforeMs: 0, sharedEnabled: true, sharedRevokedBeforeMs: 0 };
    const parsed = JSON.parse(raw);
    return {
      revokedSids: parsed?.revokedSids && typeof parsed.revokedSids === 'object' ? parsed.revokedSids : {},
      spentNonces: parsed?.spentNonces && typeof parsed.spentNonces === 'object' ? parsed.spentNonces : {},
      revokedBeforeMs: Number(parsed?.revokedBeforeMs || 0),
      sharedEnabled: parsed?.sharedEnabled !== false,
      sharedRevokedBeforeMs: Number(parsed?.sharedRevokedBeforeMs || 0),
    };
  };

  const writeStateAtomic = (stateObj) => {
    const tmp = `${absPath}.${process.pid}.${Math.random().toString(16).slice(2)}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(stateObj), { mode: 0o600 });
    fs.renameSync(tmp, absPath);
  };

  const withLock = (fn) => {
    acquireFileLock(lockPath);
    try {
      const current = readState();
      return fn(current);
    } finally {
      try { fs.unlinkSync(lockPath); } catch {}
    }
  };

  return Object.freeze({
    mode: 'FILE_LOCKED_DURABLE',
    durable: true,
    async isRevoked(sid, issuedAtMs, role = 'OPERATOR') {
      if (!sid) return { revoked: true, reason: 'MISSING_SID' };
      return withLock((st) => {
        if (st.revokedSids[sid]) {
          return { revoked: true, reason: String(st.revokedSids[sid].reason || 'REVOKED') };
        }
        if (st.revokedBeforeMs > 0 && (!Number.isFinite(Number(issuedAtMs)) || Number(issuedAtMs) <= st.revokedBeforeMs)) {
          return { revoked: true, reason: 'OWNER_GLOBAL_REVOCATION' };
        }
        if (role !== 'OWNER') {
          if (st.sharedEnabled === false) {
            return { revoked: true, reason: 'SHARED_ACCESS_LOCKED' };
          }
          if (st.sharedRevokedBeforeMs > 0 && (!Number.isFinite(Number(issuedAtMs)) || Number(issuedAtMs) <= st.sharedRevokedBeforeMs)) {
            return { revoked: true, reason: 'SHARED_ACCESS_REVOKED' };
          }
        }
        return { revoked: false, reason: null };
      });
    },
    async getSharedAccessState() {
      return withLock((st) => ({
        shared_enabled: st.sharedEnabled !== false,
        revoked_before_ms: Number(st.sharedRevokedBeforeMs || 0),
      }));
    },
    async setSharedAccess(enabled, atMs = Date.now()) {
      return withLock((st) => {
        st.sharedEnabled = Boolean(enabled);
        if (!st.sharedEnabled) {
          st.sharedRevokedBeforeMs = Math.max(Number(st.sharedRevokedBeforeMs || 0), Number(atMs));
        }
        writeStateAtomic(st);
        return {
          shared_enabled: st.sharedEnabled,
          revoked_before_ms: Number(st.sharedRevokedBeforeMs || 0),
        };
      });
    },
    async revokeSid(sid, reason = 'REVOKED', atMs = Date.now()) {
      return withLock((st) => {
        st.revokedSids[String(sid)] = { reason: String(reason || 'REVOKED'), atMs: Number(atMs) };
        writeStateAtomic(st);
        return { revoked: true, sid: String(sid), reason: String(reason || 'REVOKED'), revokedAtMs: Number(atMs) };
      });
    },
    async revokeAllBefore(cutoffMs = Date.now()) {
      return withLock((st) => {
        st.revokedBeforeMs = Math.max(st.revokedBeforeMs, Number(cutoffMs));
        writeStateAtomic(st);
        return st.revokedBeforeMs;
      });
    },
    async spendNonce(sid, nonce, atMs = Date.now()) {
      if (!sid || !nonce) return false;
      const key = `${String(sid)}:${String(nonce)}`;
      return withLock((st) => {
        if (Object.prototype.hasOwnProperty.call(st.spentNonces, key)) {
          return false;
        }
        st.spentNonces[key] = Number(atMs);
        writeStateAtomic(st);
        return true;
      });
    },
    readiness() {
      return Object.freeze({
        mode: 'FILE_LOCKED_DURABLE',
        durable: true,
        giving_isolated: true,
      });
    },
  });
}

export function resolveProductionRevocationStore({
  env = process.env,
  fetchImpl = globalThis.fetch,
  revocationStore = null,
} = {}) {
  if (revocationStore) return revocationStore;

  const neonConfig = reconSalonDatabaseConfiguration(env);
  if (neonConfig) {
    return createDurableNeonRevocationStore({ env, fetchImpl });
  }

  const fileStorePath = String(env?.[ENV_REVOCATION_STORE_FILE] || '').trim();
  if (fileStorePath && String(env?.VERCEL || '') !== '1') {
    return createFileBackedAtomicRevocationStore({ filePath: fileStorePath });
  }

  return null;
}

export function reconSalonOperatorGateReadiness(env = process.env) {
  let accessConfigured = false;
  let signingConfigured = false;
  let ownerConfigured = false;
  let givingCredentialsIsolated = false;
  let credentialErrorCode = null;

  try {
    const cfg = assertIndependentCredentials(env);
    accessConfigured = Boolean(cfg.access);
    signingConfigured = Boolean(cfg.signing);
    ownerConfigured = Boolean(cfg.owner_ready || cfg.ownerReady);
    givingCredentialsIsolated = Boolean(cfg.independent_of_giving);
  } catch (err) {
    credentialErrorCode = err instanceof ReconSalonSessionError ? err.code : 'session-boundary-unavailable';
    if (credentialErrorCode !== 'credential-isolation-violation' && credentialErrorCode !== 'wallet-credential-prohibited') {
      const access = String(env?.TD613_RECON_SALON_ACCESS_SECRET || '').trim();
      const signing = String(env?.TD613_RECON_SALON_SIGNING_SECRET || '').trim();
      const owner = String(env?.TD613_RECON_SALON_OWNER_SECRET || '').trim();
      accessConfigured = access.length >= 24;
      signingConfigured = signing.length >= 32;
      ownerConfigured = owner.length >= 32;
      givingCredentialsIsolated = true;
    }
  }

  let neonConfig = null;
  let dbErrorCode = null;
  try {
    neonConfig = reconSalonDatabaseConfiguration(env);
  } catch (err) {
    dbErrorCode = err instanceof ReconSalonSessionError ? err.code : 'durable-revocation-store-unavailable';
    if (dbErrorCode === 'credential-isolation-violation') {
      givingCredentialsIsolated = false;
    }
  }

  const durableNeonConfigured = Boolean(neonConfig);
  const ready = Boolean(
    accessConfigured
    && signingConfigured
    && givingCredentialsIsolated
    && durableNeonConfigured
    && !credentialErrorCode
    && !dbErrorCode,
  );

  return Object.freeze({
    schema: 'td613.recon-salon.operator-gate-readiness/v1',
    access_secret_configured: accessConfigured,
    signing_secret_configured: signingConfigured,
    owner_secret_configured: ownerConfigured,
    giving_credentials_isolated: givingCredentialsIsolated,
    durable_neon_ledger_configured: durableNeonConfigured,
    neon_host_digest: neonConfig ? neonConfig.hostDigest : null,
    credential_error_code: credentialErrorCode,
    database_error_code: dbErrorCode,
    vercel_function_budget_preserved: true,
    integrated_session_gate_route: '/api/khonapolit?operation=recon-salon-session',
    staged_pre_egress_hook_mode: 'STAGED_POST_CI_NOT_ACTIVE',
    required_vercel_production_env_vars: Object.freeze([
      'TD613_RECON_SALON_ACCESS_SECRET',
      'TD613_RECON_SALON_SIGNING_SECRET',
      'TD613_RECON_SALON_NEON_DATABASE_URL',
    ]),
    optional_vercel_production_env_vars: Object.freeze([
      'TD613_RECON_SALON_OWNER_SECRET',
    ]),
    production_ready_when_env_provisioned: ready,
    credentials_disclosed: false,
  });
}
