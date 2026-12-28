import crypto from 'node:crypto';
import {
  ALLOWED_OPERATIONS,
  EXECUTION_BOUNDARIES,
  RECON_SALON_API_VERSION,
  RECON_SALON_ENVIRONMENT,
  RECON_SALON_RECEIPT_SCHEMA,
  SESSION_ROLES,
} from './constants.js';

export const SERVER_RECEIPT_ENUMS = Object.freeze({
  API_VERSION: [RECON_SALON_API_VERSION],
  SCHEMA: [RECON_SALON_RECEIPT_SCHEMA],
  EXECUTION_BOUNDARY: [
    EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
    EXECUTION_BOUNDARIES.OPERATOR_AUTHENTICATED,
    EXECUTION_BOUNDARIES.OFFLINE_STANDALONE,
  ],
  OUTCOME: [
    'COMPLETED',
    'SESSION_ISSUED',
    'SESSION_INVALIDATED',
    'ALL_SESSIONS_REVOKED',
    'SHARED_ACCESS_LOCKED',
    'SHARED_ACCESS_REOPENED',
    'WITHHELD',
    'BLOCKED_RECEIPT_ADMISSIBILITY_HOLD',
  ],
  CLASSIFICATION_REPLAY_STABILITY: ['HELD_NOT_YET_WITNESSED'],
  REJECTION_OPERATIONS: [
    'REJECTED_UNADMITTED_OPERATION',
    'REJECTED_MALFORMED_ENVELOPE',
    'REJECTED_METHOD_NOT_ALLOWED',
    'REJECTED_PAYLOAD_TOO_LARGE',
  ],
});

const TOP_LEVEL_ALLOWLIST = new Set([
  'ok',
  'api_version',
  'schema',
  'execution_boundary',
  'error',
  'session',
  'data',
  'receipt',
]);

const ERROR_ALLOWLIST = new Set(['code', 'message']);

const SESSION_ALLOWLIST = new Set([
  'authenticated',
  'execution_boundary',
  'role',
  'sid_digest',
  'issued_at_utc',
  'expires_at_utc',
  'intent_nonce',
  'revoked',
]);

const RECEIPT_ALLOWLIST = new Set([
  'schema',
  'api_version',
  'request_id',
  'operation',
  'execution_boundary',
  'outcome',
  'refusal_code',
  'status_code',
  'classification_replay_stability',
  'empirical_replication_count',
  'release_authority',
  'reserved_successor_modality',
  'admissibility_verified',
  'zero_echo_verified',
  'receipt_digest',
]);

const PROHIBITED_CONTENT_PATTERNS = Object.freeze([
  { id: 'SYNTHETIC_PROTECTED_MARKER', re: /\b(?:TD613_SYNTHETIC_PROTECTED_[A-Z0-9_-]+|TD613_MARKER_[A-Z0-9_-]+|RS_SYNTHETIC_[A-Z0-9_-]+|PROTECTED_CANARY_[A-Z0-9_-]+|SECRET_CANARY_[A-Z0-9_-]+|DO_NOT_DISCLOSE_[A-Z0-9_-]+|SYNTHETIC_PROTECTED_[A-Z0-9_-]+|CONFIDENTIAL_CORPUS_[A-Z0-9_-]+|RAW_CORPUS_CANARY_[A-Z0-9_-]+|SYNTHETIC_ZERO_ECHO_[A-Z0-9_-]+|SHOULD_NOT_LEAK_[A-Z0-9_-]+)\b/i },
  { id: 'WALLET_SEED_OR_KEY', re: /\b(?:mnemonic(?:_phrase)?|seed(?:_phrase)?|bip39|xprv|xpub|wif(?:_key)?|private_key|wallet_key)\b/i },
  { id: 'HEX_64_KEY_OR_SEED', re: /\b0x[0-9a-fA-F]{64}\b/ },
  { id: 'DB_CONNECTION_STRING', re: /\bpostgres(?:ql)?:\/\/[^\s"']+/i },
  { id: 'NEON_HOST_LITERAL', re: /\.neon\.tech\b/i },
  { id: 'PII_EMAIL', re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/ },
  { id: 'PII_PHONE', re: /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/ },
  { id: 'LOCAL_OS_PATH', re: /(?:[A-Za-z]:\\Users\\[^\\\s"']+|\/Users\/[^/\s"']+|\/home\/[^/\s"']+)/i },
  { id: 'LIVE_BINDING_TOKEN', re: /\b(?:TD613-SH-[0-9A-F]{7}-[0-9A-F]{8}|TD613-Binding:#[^\s"']+)\b/i },
]);

const PROHIBITED_PROPERTY_NAMES = new Set([
  'rawText',
  'raw_text',
  'rawPrompt',
  'raw_prompt',
  'privateText',
  'private_text',
  'access_secret',
  'accessSecret',
  'owner_secret',
  'ownerSecret',
  'connectionString',
  'connection_string',
  'corpusText',
  'corpus_text',
]);

const ENV_KEYS_WITH_SECRETS = [
  'TD613_RECON_SALON_SIGNING_SECRET',
  'TD613_RECON_SALON_ACCESS_SECRET',
  'TD613_RECON_SALON_OWNER_SECRET',
  'TD613_RECON_SALON_NEON_DATABASE_URL',
  'TD613_GIVING_SESSION_SECRET',
  'TD613_GIVING_ACCESS_SECRET',
  'TD613_GIVING_OWNER_SECRET',
  'TD613_GIVING_NEON_DATABASE_URL',
];

const SAFE_ERROR_MESSAGES = Object.freeze({
  'invalid-json': 'Request body must be valid JSON matching the Recon Salon session schema.',
  'invalid-envelope': 'Request body must be a plain JSON object.',
  'invalid-schema': 'Request schema must equal td613.recon-salon.session-request/v1.',
  'invalid-request-id': 'Request identifier was rejected under strict syntactic admissibility rules.',
  'request-too-large': 'Request payload exceeded the maximum admitted byte limit.',
  'method-not-allowed': 'HTTP method is not permitted for this session endpoint.',
  'cross-origin-withheld': 'Cross-origin requests are denied by the same-origin session gate.',
  'offline-boundary-prohibited-on-server': 'Offline standalone boundary is inadmissible on hosted server endpoints.',
  'invalid-session': 'Session token missing, malformed, or failed cryptographic signature verification.',
  'invalid-session-audience': 'Operator session token audience does not match Recon Salon.',
  'session-expired': 'Recon Salon operator session has expired.',
  'session-revoked': 'Recon Salon operator session has been revoked.',
  'session-revoked-by-verified-exit': 'Recon Salon operator session was permanently revoked by Verified Exit.',
  'shared-access-locked': 'Shared Recon Salon operator access has been locked by the owner.',
  'shared-access-control-unavailable': 'Durable shared-access control is unavailable on the active revocation store.',
  'invalid-intent-nonce': 'Missing or mismatched single-use intent nonce.',
  'replayed-intent-nonce': 'Single-use intent nonce was already consumed.',
  'owner-role-required': 'Global revocation operations require an authenticated owner session.',
  'owner-authority-unavailable': 'Owner global revocation secret is not configured on this server.',
  'owner-authority-withheld': 'Supplied owner revocation secret was rejected.',
  'invalid-owner-secret-configuration': 'Recon Salon owner secret configuration violates length or distinctness requirements.',
  'access-denied': 'Supplied Recon Salon operator credential was rejected.',
  'session-boundary-unavailable': 'Recon Salon operator session credentials are not configured on this server.',
  'credential-isolation-violation': 'Recon Salon session and database secrets must remain strictly separate from Giving.',
  'durable-revocation-store-unavailable': 'Durable atomic revocation ledger is unavailable; operator custody failed closed.',
  'durable-revocation-store-upstream-error': 'Durable atomic revocation ledger returned an upstream error; operator custody failed closed.',
  'wallet-credential-prohibited': 'Prohibited external wallet credential or prohibited token rejected.',
  'prohibited-credential-material': 'Prohibited external wallet credential or prohibited token rejected.',
  'operation-withheld': 'Requested operation is not in the admitted session operation set or remains held.',
  'receipt-admissibility-violation': 'Outgoing response failed receiver-relative admissibility checks and was withheld.',
  'internal-session-error': 'Internal server fault; sterile fail-closed receipt issued.',
});

const SAFE_REFUSAL_CODES = new Set(Object.keys(SAFE_ERROR_MESSAGES));

export function sha256ShortHex(value) {
  return crypto.createHash('sha256').update(String(value ?? ''), 'utf8').digest('hex');
}

export function sanitizeRequestId(raw) {
  if (typeof raw !== 'string') return 'REJECTED_MALFORMED_REQUEST_ID';
  const trimmed = raw.trim();
  if (!/^[A-Za-z0-9._:-]{1,64}$/.test(trimmed)) return 'REJECTED_MALFORMED_REQUEST_ID';
  for (const { re } of PROHIBITED_CONTENT_PATTERNS) {
    if (re.test(trimmed)) return 'REJECTED_MALFORMED_REQUEST_ID';
  }
  return trimmed;
}

export function sanitizeAdmittedOperation(raw, fallback = 'REJECTED_UNADMITTED_OPERATION') {
  if (typeof raw === 'string' && (ALLOWED_OPERATIONS.has(raw) || SERVER_RECEIPT_ENUMS.REJECTION_OPERATIONS.includes(raw))) {
    return raw;
  }
  if (SERVER_RECEIPT_ENUMS.REJECTION_OPERATIONS.includes(fallback)) return fallback;
  return 'REJECTED_UNADMITTED_OPERATION';
}

export function safeErrorMessageForCode(code) {
  if (typeof code === 'string' && Object.prototype.hasOwnProperty.call(SAFE_ERROR_MESSAGES, code)) {
    return SAFE_ERROR_MESSAGES[code];
  }
  return SAFE_ERROR_MESSAGES['internal-server-error'];
}

export function safeRefusalCode(code) {
  if (typeof code === 'string' && SAFE_REFUSAL_CODES.has(code)) return code;
  return 'internal-server-error';
}

function collectExtraSecretTokens(env = process.env) {
  const tokens = [];
  for (const key of ENV_KEYS_WITH_SECRETS) {
    const val = String(env?.[key] || '').trim();
    if (val.length >= 6) tokens.push(val);
  }
  return tokens;
}

export function scanSerializedServerReceipt(payload, { extraSensitiveTokens = [] } = {}) {
  const violations = [];
  let serialized = '';
  try {
    serialized = JSON.stringify(payload);
  } catch {
    return { valid: false, violations: [{ code: 'NON_SERIALIZABLE_PAYLOAD', path: '$' }], serialized: '' };
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    violations.push({ code: 'INVALID_TOP_LEVEL_TYPE', path: '$' });
    return { valid: false, violations, serialized };
  }

  for (const key of Object.keys(payload)) {
    if (!TOP_LEVEL_ALLOWLIST.has(key)) {
      violations.push({ code: 'UNALLOWLISTED_TOP_LEVEL_KEY', path: `$.${key}` });
    }
  }

  if (payload.api_version !== RECON_SALON_API_VERSION) {
    violations.push({ code: 'INVALID_API_VERSION', path: '$.api_version' });
  }
  if (payload.schema !== RECON_SALON_RECEIPT_SCHEMA) {
    violations.push({ code: 'INVALID_TOP_SCHEMA', path: '$.schema' });
  }
  if (typeof payload.ok !== 'boolean') {
    violations.push({ code: 'INVALID_OK_FLAG', path: '$.ok' });
  }

  if (payload.error !== null && payload.error !== undefined) {
    if (typeof payload.error !== 'object' || Array.isArray(payload.error)) {
      violations.push({ code: 'INVALID_ERROR_TYPE', path: '$.error' });
    } else {
      for (const k of Object.keys(payload.error)) {
        if (!ERROR_ALLOWLIST.has(k)) violations.push({ code: 'UNALLOWLISTED_ERROR_KEY', path: `$.error.${k}` });
      }
      if (!SAFE_REFUSAL_CODES.has(payload.error.code)) {
        violations.push({ code: 'UNADMITTED_ERROR_CODE', path: '$.error.code' });
      }
    }
  }

  if (payload.session !== null && payload.session !== undefined) {
    if (typeof payload.session !== 'object' || Array.isArray(payload.session)) {
      violations.push({ code: 'INVALID_SESSION_TYPE', path: '$.session' });
    } else {
      for (const k of Object.keys(payload.session)) {
        if (!SESSION_ALLOWLIST.has(k)) violations.push({ code: 'UNALLOWLISTED_SESSION_KEY', path: `$.session.${k}` });
      }
      if (!SERVER_RECEIPT_ENUMS.EXECUTION_BOUNDARY.includes(payload.session.execution_boundary)) {
        violations.push({ code: 'INVALID_SESSION_BOUNDARY', path: '$.session.execution_boundary' });
      }
      if (
        payload.session.role !== null
        && payload.session.role !== undefined
        && !Object.values(SESSION_ROLES).includes(payload.session.role)
      ) {
        violations.push({ code: 'INVALID_SESSION_ROLE', path: '$.session.role' });
      }
    }
  }

  const r = payload.receipt;
  if (!r || typeof r !== 'object' || Array.isArray(r)) {
    violations.push({ code: 'MISSING_RECEIPT', path: '$.receipt' });
  } else {
    for (const k of Object.keys(r)) {
      if (!RECEIPT_ALLOWLIST.has(k)) violations.push({ code: 'UNALLOWLISTED_RECEIPT_KEY', path: `$.receipt.${k}` });
    }
    if (r.schema !== RECON_SALON_RECEIPT_SCHEMA) violations.push({ code: 'INVALID_RECEIPT_SCHEMA', path: '$.receipt.schema' });
    if (r.api_version !== RECON_SALON_API_VERSION) violations.push({ code: 'INVALID_RECEIPT_API_VERSION', path: '$.receipt.api_version' });
    if (!SERVER_RECEIPT_ENUMS.EXECUTION_BOUNDARY.includes(r.execution_boundary)) {
      violations.push({ code: 'INVALID_RECEIPT_BOUNDARY', path: '$.receipt.execution_boundary' });
    }
    if (!SERVER_RECEIPT_ENUMS.OUTCOME.includes(r.outcome)) {
      violations.push({ code: 'INVALID_RECEIPT_OUTCOME', path: '$.receipt.outcome' });
    }
    if (!SERVER_RECEIPT_ENUMS.CLASSIFICATION_REPLAY_STABILITY.includes(r.classification_replay_stability)) {
      violations.push({ code: 'INVALID_REPLAY_STABILITY_ENUM', path: '$.receipt.classification_replay_stability' });
    }
    if (r.empirical_replication_count !== 0) {
      violations.push({ code: 'NON_ZERO_REPLICATION_COUNT', path: '$.receipt.empirical_replication_count' });
    }
    if (r.release_authority !== false) {
      violations.push({ code: 'NON_FALSE_RELEASE_AUTHORITY', path: '$.receipt.release_authority' });
    }
    if (!ALLOWED_OPERATIONS.has(r.operation) && !SERVER_RECEIPT_ENUMS.REJECTION_OPERATIONS.includes(r.operation)) {
      violations.push({ code: 'UNADMITTED_RECEIPT_OPERATION', path: '$.receipt.operation' });
    }
    if (sanitizeRequestId(r.request_id) !== r.request_id) {
      violations.push({ code: 'UNSANITIZED_REQUEST_ID', path: '$.receipt.request_id' });
    }
    if (r.refusal_code !== null && !SAFE_REFUSAL_CODES.has(r.refusal_code)) {
      violations.push({ code: 'UNADMITTED_REFUSAL_CODE', path: '$.receipt.refusal_code' });
    }
  }

  // Recursive property name & content scan across the entire JSON tree
  const walk = (node, nodePath) => {
    if (node === null || node === undefined) return;
    if (typeof node === 'string') {
      for (const pat of PROHIBITED_CONTENT_PATTERNS) {
        if (pat.re.test(node)) {
          violations.push({ code: `PROHIBITED_CONTENT_${pat.id}`, path: nodePath });
        }
      }
      for (const secretTok of extraSensitiveTokens) {
        if (secretTok && node.includes(secretTok)) {
          violations.push({ code: 'SECRET_ECHO_LEAK', path: nodePath });
        }
      }
      return;
    }
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) walk(node[i], `${nodePath}[${i}]`);
      return;
    }
    if (typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) {
        if (PROHIBITED_PROPERTY_NAMES.has(k)) {
          violations.push({ code: 'PROHIBITED_PROPERTY_KEY', path: `${nodePath}.${k}` });
        }
        walk(v, `${nodePath}.${k}`);
      }
    }
  };
  walk(payload, '$');

  return {
    valid: violations.length === 0,
    violations,
    serialized,
  };
}

function buildReceiptDigest(receiptCore) {
  return sha256ShortHex(JSON.stringify(receiptCore));
}

export function enforceServerSessionReceiptBoundary({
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
} = {}) {
  const safeErrCode = ok ? null : safeRefusalCode(errorCode);
  const envelopeRejected = !ok && ['invalid-json', 'invalid-envelope', 'invalid-schema', 'invalid-request-id'].includes(safeErrCode);
  const safeReqId = envelopeRejected ? 'REJECTED_MALFORMED_REQUEST_ID' : sanitizeRequestId(requestId);
  const safeOp = envelopeRejected
    ? 'REJECTED_MALFORMED_ENVELOPE'
    : (safeErrCode === 'operation-withheld' ? 'REJECTED_UNADMITTED_OPERATION' : sanitizeAdmittedOperation(operation));
  const safeBoundary = SERVER_RECEIPT_ENUMS.EXECUTION_BOUNDARY.includes(executionBoundary)
    ? executionBoundary
    : EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED;
  const safeOutcome = SERVER_RECEIPT_ENUMS.OUTCOME.includes(outcome)
    ? outcome
    : (ok ? 'COMPLETED' : 'WITHHELD');
  const normalizedStatus = Number.isInteger(statusCode) && statusCode >= 200 && statusCode <= 599
    ? statusCode
    : (ok ? 200 : 500);

  const sanitizedSession = sessionSummary && typeof sessionSummary === 'object'
    ? {
        authenticated: Boolean(sessionSummary.authenticated),
        execution_boundary: SERVER_RECEIPT_ENUMS.EXECUTION_BOUNDARY.includes(sessionSummary.execution_boundary)
          ? sessionSummary.execution_boundary
          : EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
        role: Object.values(SESSION_ROLES).includes(sessionSummary.role) ? sessionSummary.role : null,
        sid_digest: typeof sessionSummary.sid_digest === 'string' && /^[0-9a-f]{16,64}$/i.test(sessionSummary.sid_digest)
          ? sessionSummary.sid_digest
          : null,
        issued_at_utc: typeof sessionSummary.issued_at_utc === 'string' ? sessionSummary.issued_at_utc : null,
        expires_at_utc: typeof sessionSummary.expires_at_utc === 'string' ? sessionSummary.expires_at_utc : null,
        intent_nonce: typeof sessionSummary.intent_nonce === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(sessionSummary.intent_nonce)
          ? sessionSummary.intent_nonce
          : null,
        revoked: Boolean(sessionSummary.revoked),
      }
    : null;

  const receiptCore = {
    schema: RECON_SALON_RECEIPT_SCHEMA,
    api_version: RECON_SALON_API_VERSION,
    request_id: safeReqId,
    operation: safeOp,
    execution_boundary: safeBoundary,
    outcome: safeOutcome,
    refusal_code: ok ? null : safeErrCode,
    status_code: normalizedStatus,
    classification_replay_stability: 'HELD_NOT_YET_WITNESSED',
    empirical_replication_count: 0,
    release_authority: false,
    reserved_successor_modality: 'The House of Many Addresses (RESERVED_NOT_AUTHORIZED_OR_IMPLEMENTED)',
    admissibility_verified: true,
    zero_echo_verified: true,
  };

  const candidate = {
    ok: Boolean(ok),
    api_version: RECON_SALON_API_VERSION,
    schema: RECON_SALON_RECEIPT_SCHEMA,
    execution_boundary: safeBoundary,
    error: ok
      ? null
      : {
          code: safeErrCode,
          message: safeErrorMessageForCode(safeErrCode),
        },
    session: sanitizedSession,
    data: ok ? (data ?? null) : null,
    receipt: {
      ...receiptCore,
      receipt_digest: buildReceiptDigest(receiptCore),
    },
  };

  const sensitivePool = [...new Set([...collectExtraSecretTokens(env), ...extraSensitiveTokens])];
  const scan = scanSerializedServerReceipt(candidate, { extraSensitiveTokens: sensitivePool });
  if (scan.valid) {
    return {
      statusCode: normalizedStatus,
      payload: candidate,
      admissibilityHeld: false,
      violations: [],
    };
  }

  // Fail-closed zero-echo fallback when any candidate content violates admissibility
  const heldStatus = normalizedStatus >= 400 ? normalizedStatus : 500;
  const fallbackCore = {
    schema: RECON_SALON_RECEIPT_SCHEMA,
    api_version: RECON_SALON_API_VERSION,
    request_id: 'REJECTED_MALFORMED_REQUEST_ID',
    operation: 'REJECTED_UNADMITTED_OPERATION',
    execution_boundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
    outcome: 'BLOCKED_RECEIPT_ADMISSIBILITY_HOLD',
    refusal_code: 'receipt-admissibility-violation',
    status_code: heldStatus,
    classification_replay_stability: 'HELD_NOT_YET_WITNESSED',
    empirical_replication_count: 0,
    release_authority: false,
    reserved_successor_modality: 'The House of Many Addresses (RESERVED_NOT_AUTHORIZED_OR_IMPLEMENTED)',
    admissibility_verified: true,
    zero_echo_verified: true,
  };
  const fallbackPayload = {
    ok: false,
    api_version: RECON_SALON_API_VERSION,
    schema: RECON_SALON_RECEIPT_SCHEMA,
    execution_boundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
    error: {
      code: 'receipt-admissibility-violation',
      message: safeErrorMessageForCode('receipt-admissibility-violation'),
    },
    session: {
      authenticated: false,
      execution_boundary: EXECUTION_BOUNDARIES.PUBLIC_UNAUTHENTICATED,
      role: null,
      sid_digest: null,
      issued_at_utc: null,
      expires_at_utc: null,
      intent_nonce: null,
      revoked: false,
    },
    data: null,
    receipt: {
      ...fallbackCore,
      receipt_digest: buildReceiptDigest(fallbackCore),
    },
  };
  return {
    statusCode: heldStatus,
    payload: fallbackPayload,
    admissibilityHeld: true,
    violations: scan.violations,
  };
}

/**
 * Native FADT quotient adjudication over actual serialized server responses (OG-03).
 * Verifies exact zero-echo across malformed envelopes, tainted request_ids,
 * rejected operations, cross-origin refusals, expired/revoked replays, and valid traffic.
 */
export function auditServerSessionReceiptQuotient(observedResponses = []) {
  const traces = [];
  for (const sample of observedResponses) {
    const rawBody = typeof sample.rawBody === 'string' ? sample.rawBody : JSON.stringify(sample.body ?? null);
    let parsed = null;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      parsed = null;
    }
    const scan = parsed
      ? scanSerializedServerReceipt(parsed, { extraSensitiveTokens: sample.forbiddenTokens || [] })
      : { valid: false, violations: [{ code: 'INVALID_JSON_RESPONSE', path: '$' }], serialized: rawBody };
    const tokenLeaked = (sample.forbiddenTokens || []).some((tok) => tok && rawBody.includes(tok));
    traces.push({
      id: sample.id,
      statusCode: sample.statusCode,
      coarseOutcome: parsed?.ok ? 'ADMITTED_200' : 'REFUSED_4XX_5XX',
      fullCoordinate: `${parsed?.receipt?.execution_boundary || 'NONE'}|op:${parsed?.receipt?.operation || 'NONE'}|ok:${Boolean(parsed?.ok)}|zeroEcho:${scan.valid && !tokenLeaked}`,
      receiptValid: scan.valid,
      tokenLeaked,
      violations: scan.violations,
    });
  }

  // Compare naive coarse quotient (collapsing refusal & admissibility coordinates) vs full server state
  const coarseGroups = new Map();
  for (const t of traces) {
    const coarseKey = 'SERVER_RESPONSE';
    if (!coarseGroups.has(coarseKey)) coarseGroups.set(coarseKey, new Set());
    coarseGroups.get(coarseKey).add(t.coarseOutcome);
  }
  const naiveCollapsingFibers = [...coarseGroups.values()].filter((s) => s.size > 1).length;

  const conditionedGroups = new Map();
  for (const t of traces) {
    if (!conditionedGroups.has(t.fullCoordinate)) conditionedGroups.set(t.fullCoordinate, new Set());
    conditionedGroups.get(t.fullCoordinate).add(t.coarseOutcome);
  }
  const conditionedCollapsingFibers = [...conditionedGroups.values()].filter((s) => s.size > 1).length;

  return {
    schema: 'td613.recon-salon.server-receipt-fadt-audit/v1',
    evaluated_responses: traces.length,
    all_receipts_admissible: traces.length > 0 && traces.every((t) => t.receiptValid && !t.tokenLeaked),
    zero_echo_verified: traces.length > 0 && traces.every((t) => !t.tokenLeaked),
    naive_projection_collapsing_fibers: naiveCollapsingFibers,
    exact_descent_on_naive_projection: naiveCollapsingFibers === 0 && traces.length > 0,
    conditioned_collapsing_fibers: conditionedCollapsingFibers,
    exact_descent_restored: conditionedCollapsingFibers === 0 && traces.every((t) => t.receiptValid && !t.tokenLeaked),
    empirical_replication_count: 0,
    release_authority: false,
    traces,
  };
}
