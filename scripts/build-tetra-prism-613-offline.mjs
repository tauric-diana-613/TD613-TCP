#!/usr/bin/env node
// Produce a genuinely self-contained standalone offline HTML bundle of TETRA-PRISM 613
// (Crownless 3-Simplex Quadridirectional Optical Table · 1 + 1 + 1 + 1 = 5)
// with all pure-ESM engines base64-bundled into an inline importmap, local OFL-1.1 WOFF2 fonts,
// verified read-only Frozen V2.1 (9d88e3c4) provenance, embedded companion Python local host
// (td613-local-server), embedded Genesis 0x00-A/B + Q01-Q87 + Pectra + Exp XV-XVI corpus pack,
// PBKDF2-HMAC-SHA256 front-door gate, and opt-in offline-only --include-offline-janus-branch mode.

import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync, realpathSync } from 'node:fs';
import { dirname, posix, resolve, relative, isAbsolute } from 'node:path';
import {
  LOCAL_GATE_VERIFIER_SCHEMA,
  LOCAL_GATE_DEFAULT_ITERATIONS,
  LOCAL_GATE_MIN_ITERATIONS,
  parseLocalGateSecretText,
  containsProhibitedWalletCredentialInput,
} from '../app/engine/recon-salon-v3/observatory/local-gate-verifier.js';

const SALON_DIR = 'app/wild-field/recon-salon';
const PRISM_DIR = `${SALON_DIR}/tetra-prism-613`;
const FROZEN_DOCS_DIR = 'docs/research/wild-field/reconstruction-lab';
const LOCAL_HOST_PY_PATH = 'native/house-secret-boundary/local-host-template.py';
const GENESIS_0X00_TXT_PATH = 'app/safe-harbor/corpus/eclipse_omega_broken_into_a_circle_genesis_0x00.txt';
const GENESIS_0X00B_A_PATH = 'app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_a_genesis_0x00b.jpg';
const GENESIS_0X00B_B_PATH = 'app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_b_genesis_0x00b.jpg';
const VERBATIM_Q01_Q87_PATH = 'docs/research/wild-field/unbraided-archive-613/VERBATIM_Q01_Q87_SOURCE_ARCHIVE.md';
const PECTRA_SOLC_RECEIPT_PATH = 'docs/research/wild-field/house-of-many-addresses/contracts/Td613RescueDelegateV1.solc-receipt.json';
const EXP15_VLM_RECEIPT_PATH = 'docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/exp15-live-vlm-empirical-contact-receipt.json';
const EXP16_VLM_RECEIPT_PATH = 'docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/exp16-red-scar-10-mechanistic-coupling-receipt.json';
const OFFLINE_JANUS_GIT_REF = 'wild-field/janus-613-aegis-nemesis-offline-archive';

const MATERIAL_NAMES = [
  'SALON_PARTICIPANT_SOP_V2_1.md',
  'EVIDENCE_CAPSULE_V2_1.md',
  'ADR_REGISTER_V2_1.md',
  'RECONCILED_DEFECT_REGISTER_V2_1.json',
];

const NODE_CRYPTO_SHIM_PATH = `${SALON_DIR}/standalone/node-crypto-shim.js`;
const BUFFER_SHIM_PATH = `${SALON_DIR}/standalone/buffer-shim.js`;
const DEFAULT_OUT_FILENAME = 'TETRA_PRISM_613_Standalone_Offline.html';

const norm = (p) => p.replaceAll('\\', '/');
const readText = (p) => readFileSync(p, 'utf8');
const sha256Buf = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const dataUri = (mime, buf) => `data:${mime};base64,${Buffer.from(buf).toString('base64')}`;

const localAcctSeg = (process.env.USERPROFILE || process.env.HOME || '')
  .split(/[\\/]/)
  .filter(Boolean)
  .pop() || process.env.USERNAME || process.env.USER || '';
const localAcctPathRe = (localAcctSeg && localAcctSeg.length >= 2 && localAcctSeg.toLowerCase() !== 'tawmi')
  ? new RegExp(`((?:Users|home)(?:[\\\\/]+|\\\\\\\\+))${localAcctSeg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'gi')
  : null;

function scrubLocalIdentity(text) {
  if (!localAcctPathRe) return text;
  return text.replace(localAcctPathRe, '$1tawmi');
}

const imports = {};
let nodeCryptoShimKey = null;
let bufferShimKey = null;

function gatherModule(filePath) {
  const clean = norm(posix.normalize(filePath));
  const key = `tetra-prism-613/${clean}`;
  if (Object.hasOwn(imports, key)) return key;
  imports[key] = '';
  let src = scrubLocalIdentity(readText(clean));

  if (!nodeCryptoShimKey && clean !== NODE_CRYPTO_SHIM_PATH) {
    nodeCryptoShimKey = gatherModule(NODE_CRYPTO_SHIM_PATH);
  }
  if (!bufferShimKey && clean !== BUFFER_SHIM_PATH) {
    bufferShimKey = gatherModule(BUFFER_SHIM_PATH);
  }

  // Rewrite node:crypto and buffer shims (static, side-effect, and dynamic)
  src = src.replace(/(\bfrom\s*)['"]node:crypto['"]/g, (_, prefix) => `${prefix}'${nodeCryptoShimKey}'`);
  src = src.replace(/(\bimport\s+)['"]node:crypto['"]/g, (_, prefix) => `${prefix}'${nodeCryptoShimKey}'`);
  src = src.replace(/(\bimport\s*\(\s*)['"]node:crypto['"](\s*\))/g, (_, prefix, suffix) => `${prefix}'${nodeCryptoShimKey}'${suffix}`);
  src = src.replace(/(\bfrom\s*)['"](?:node:)?buffer['"]/g, (_, prefix) => `${prefix}'${bufferShimKey}'`);
  src = src.replace(/(\bimport\s+)['"](?:node:)?buffer['"]/g, (_, prefix) => `${prefix}'${bufferShimKey}'`);
  src = src.replace(/(\bimport\s*\(\s*)['"](?:node:)?buffer['"](\s*\))/g, (_, prefix, suffix) => `${prefix}'${bufferShimKey}'${suffix}`);

  // Rewrite relative static, side-effect, and dynamic ESM imports (.js & .mjs)
  src = src.replace(/(\bfrom\s*)['"](\.[^'"]+\.(?:js|mjs))['"]/g, (_, prefix, rel) => {
    const resolved = posix.join(posix.dirname(clean), rel);
    return `${prefix}'${gatherModule(resolved)}'`;
  });
  src = src.replace(/(\bimport\s+)['"](\.[^'"]+\.(?:js|mjs))['"]/g, (_, prefix, rel) => {
    const resolved = posix.join(posix.dirname(clean), rel);
    return `${prefix}'${gatherModule(resolved)}'`;
  });
  src = src.replace(/(\bimport\s*\(\s*)['"](\.[^'"]+\.(?:js|mjs))['"](\s*\))/g, (_, prefix, rel, suffix) => {
    const resolved = posix.join(posix.dirname(clean), rel);
    return `${prefix}'${gatherModule(resolved)}'${suffix}`;
  });

  imports[key] = dataUri('text/javascript', src);
  return key;
}

function parseQuotesQ01ToQ87(markdownText) {
  const quotes = {};
  const re = /^### (Q\d{2})\r?\n[\s\S]*?````text\r?\n([\s\S]*?)\r?\n````/gm;
  let m;
  while ((m = re.exec(markdownText)) !== null) {
    quotes[m[1]] = m[2];
  }
  const count = Object.keys(quotes).length;
  if (count !== 87) {
    throw new Error(`Expected exactly 87 verbatim quotes in ${VERBATIM_Q01_Q87_PATH}, parsed ${count}.`);
  }
  return quotes;
}

function buildCompactVlmSummary() {
  const e15 = JSON.parse(readText(EXP15_VLM_RECEIPT_PATH));
  const e16 = JSON.parse(readText(EXP16_VLM_RECEIPT_PATH));
  return {
    exp15_live_vlm_contact: {
      schema: e15.schema,
      device: e15.device,
      dtype: e15.dtype,
      no_scalar_crown: e15.no_scalar_crown,
      human_closure_reserved: e15.human_closure_reserved,
      remote_api_vlm_weight_claim: e15.remote_api_vlm_weight_claim,
      checkpoints: Object.keys(e15.checkpoints_provenance || {}),
      preregistered_adjudication: e15.preregistered_adjudication,
    },
    exp16_red_scar_10_coupling: {
      schema: e16.schema,
      device: e16.device,
      dtype: e16.dtype,
      physical_substrate_equivalence_claimed: e16.physical_substrate_equivalence_claimed,
      bt601_orthonormal_basis_so3: e16.bt601_orthonormal_basis_so3,
      preregistered_adjudication: e16.preregistered_adjudication,
      falsified_hypotheses: e16.falsified_hypotheses,
      red_scar_11_accession_required: e16.red_scar_11_accession_required,
    },
  };
}

function readGitBlob(gitRef, repoRelPath) {
  return execFileSync('git', ['show', `${gitRef}:${repoRelPath}`], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
}

function bundleOfflineJanusBranchModules(gitRef) {
  const rootPrefix = ['research', 'offline-archives', 'janus-613-v2-hardened-estate'].join('/');
  const v1Prefix = `${rootPrefix}/preserve/janus-613-v1`;
  const aegisPath = `${v1Prefix}/preserve/lane-a-aegis613/aegis613_cli.mjs`;
  const nemesisPath = `${v1Prefix}/preserve/lane-b-nemesis613/nemesis613_adversarial_agency_engine.mjs`;
  const janusV1Path = `${v1Prefix}/janus613_coupled_coevolution_engine.mjs`;
  const janusV2Path = `${rootPrefix}/janus613_v2_hardened_coevolution_engine.mjs`;

  const receiptFiles = {
    'exp17-aegis613-gaboriau-saddle-receipt.json': scrubLocalIdentity(
      readGitBlob(gitRef, `${v1Prefix}/preserve/lane-a-aegis613/exp17-aegis613-gaboriau-saddle-receipt.json`),
    ),
    'nemesis613-adversarial-capability-receipt.json': scrubLocalIdentity(
      readGitBlob(gitRef, `${v1Prefix}/preserve/lane-b-nemesis613/nemesis613-adversarial-capability-receipt.json`),
    ),
    'janus613-coupled-interop-receipt.json': scrubLocalIdentity(
      readGitBlob(gitRef, `${v1Prefix}/janus613-coupled-interop-receipt.json`),
    ),
  };

  // Ensure shims exist in importmap
  if (!nodeCryptoShimKey) nodeCryptoShimKey = gatherModule(NODE_CRYPTO_SHIM_PATH);
  if (!bufferShimKey) bufferShimKey = gatherModule(BUFFER_SHIM_PATH);

  const fsShimKey = 'tetra-prism-613/offline-shims/node-fs.js';
  const pathShimKey = 'tetra-prism-613/offline-shims/node-path.js';
  const urlShimKey = 'tetra-prism-613/offline-shims/node-url.js';
  const assertShimKey = 'tetra-prism-613/offline-shims/node-assert-strict.js';

  const receiptMapLiteral = JSON.stringify(receiptFiles).replace(/</g, '\\u003c');
  imports[fsShimKey] = dataUri('text/javascript', [
    `const EMBEDDED_RECEIPTS = ${receiptMapLiteral};`,
    'export function readFileSync(p) {',
    '  const normP = String(p || "").replaceAll("\\\\", "/");',
    '  for (const [fname, body] of Object.entries(EMBEDDED_RECEIPTS)) {',
    '    if (normP === fname || normP.endsWith("/" + fname)) return body;',
    '  }',
    '  throw new Error("OFFLINE_BROWSER_FS_SHIM_ENOENT: " + normP);',
    '}',
    'export function existsSync(p) {',
    '  const normP = String(p || "").replaceAll("\\\\", "/");',
    '  return Object.keys(EMBEDDED_RECEIPTS).some((fname) => normP === fname || normP.endsWith("/" + fname));',
    '}',
    'export function realpathSync(p) { return String(p || ""); }',
    'export function writeFileSync() { throw new Error("OFFLINE_BROWSER_FS_SHIM_READONLY"); }',
    'export function mkdirSync() {}',
    'export default { readFileSync, existsSync, realpathSync, writeFileSync, mkdirSync };',
  ].join('\n'));

  imports[pathShimKey] = dataUri('text/javascript', [
    'export function dirname(p) {',
    '  const s = String(p || "").replaceAll("\\\\", "/");',
    '  const i = s.lastIndexOf("/");',
    '  return i <= 0 ? "." : s.slice(0, i);',
    '}',
    'export function join(...parts) {',
    '  return parts.map((x) => String(x || "").replaceAll("\\\\", "/")).filter(Boolean).join("/").replace(/\\/+/g, "/");',
    '}',
    'export function resolve(...parts) { return join(...parts); }',
    'export function basename(p) { const s = String(p || "").replaceAll("\\\\", "/"); return s.slice(s.lastIndexOf("/") + 1); }',
    'export default { dirname, join, resolve, basename };',
  ].join('\n'));

  imports[urlShimKey] = dataUri('text/javascript', [
    'export function fileURLToPath(u) {',
    '  const s = String(u || "");',
    '  if (s.startsWith("data:")) return "/offline-janus/module.mjs";',
    '  return s.replace(/^file:\\/\\//i, "");',
    '}',
    'export default { fileURLToPath };',
  ].join('\n'));

  imports[assertShimKey] = dataUri('text/javascript', [
    'function ok(v, msg) { if (!v) throw new Error(msg || "Assertion failed"); }',
    'function equal(a, b, msg) { if (!Object.is(a, b)) throw new Error(msg || `Expected ${a} === ${b}`); }',
    'function notEqual(a, b, msg) { if (Object.is(a, b)) throw new Error(msg || `Expected ${a} !== ${b}`); }',
    'function deepEqual(a, b, msg) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(msg || "Deep equality failed"); }',
    'function throws(fn, msg) { let threw = false; try { fn(); } catch { threw = true; } if (!threw) throw new Error(msg || "Expected function to throw"); }',
    'export { ok, equal, equal as strictEqual, notEqual, notEqual as notStrictEqual, deepEqual, deepEqual as deepStrictEqual, throws };',
    'export default { ok, equal, strictEqual: equal, notEqual, notStrictEqual: notEqual, deepEqual, deepStrictEqual: deepEqual, throws };',
  ].join('\n'));

  const aegisKey = 'tetra-prism-613/offline-janus/aegis613_cli.mjs';
  const nemesisKey = 'tetra-prism-613/offline-janus/nemesis613_adversarial_agency_engine.mjs';
  const janusV1Key = 'tetra-prism-613/offline-janus/janus613_coupled_coevolution_engine.mjs';
  const janusV2Key = 'tetra-prism-613/offline-janus/janus613_v2_hardened_coevolution_engine.mjs';

  function rewriteOfflineSource(rawSrc, relMap = {}) {
    let src = scrubLocalIdentity(rawSrc);
    const builtinMap = [
      ['node:crypto', nodeCryptoShimKey],
      ['node:fs', fsShimKey],
      ['node:path', pathShimKey],
      ['node:url', urlShimKey],
      ['node:assert/strict', assertShimKey],
    ];
    for (const [spec, targetKey] of builtinMap) {
      const escSpec = spec.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      src = src.replace(new RegExp(`(\\bfrom\\s*)['"]${escSpec}['"]`, 'g'), (_, p) => `${p}'${targetKey}'`);
      src = src.replace(new RegExp(`(\\bimport\\s+)['"]${escSpec}['"]`, 'g'), (_, p) => `${p}'${targetKey}'`);
      src = src.replace(new RegExp(`(\\bimport\\s*\\(\\s*)['"]${escSpec}['"](\\s*\\))`, 'g'), (_, p, s) => `${p}'${targetKey}'${s}`);
    }
    src = src.replace(/(\bfrom\s*)['"](?:node:)?buffer['"]/g, (_, p) => `${p}'${bufferShimKey}'`);
    src = src.replace(/(\bimport\s+)['"](?:node:)?buffer['"]/g, (_, p) => `${p}'${bufferShimKey}'`);
    src = src.replace(/(\bimport\s*\(\s*)['"](?:node:)?buffer['"](\s*\))/g, (_, p, s) => `${p}'${bufferShimKey}'${s}`);
    for (const [relSpec, targetKey] of Object.entries(relMap)) {
      const escSpec = relSpec.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      src = src.replace(new RegExp(`(\\bfrom\\s*)['"]${escSpec}['"]`, 'g'), (_, p) => `${p}'${targetKey}'`);
      src = src.replace(new RegExp(`(\\bimport\\s+)['"]${escSpec}['"]`, 'g'), (_, p) => `${p}'${targetKey}'`);
      src = src.replace(new RegExp(`(\\bimport\\s*\\(\\s*)['"]${escSpec}['"](\\s*\\))`, 'g'), (_, p, s) => `${p}'${targetKey}'${s}`);
    }
    return src;
  }

  let aegisSrc = rewriteOfflineSource(readGitBlob(gitRef, aegisPath));
  aegisSrc = aegisSrc.replace(
    /if\s*\(\s*process\.argv\[1\]\s*\)/g,
    'if (typeof process !== "undefined" && process && process.argv && process.argv[1])',
  );
  imports[aegisKey] = dataUri('text/javascript', aegisSrc);

  const nemesisSrc = rewriteOfflineSource(readGitBlob(gitRef, nemesisPath));
  imports[nemesisKey] = dataUri('text/javascript', nemesisSrc);

  const janusV1Src = rewriteOfflineSource(readGitBlob(gitRef, janusV1Path), {
    './preserve/lane-a-aegis613/aegis613_cli.mjs': aegisKey,
    './preserve/lane-b-nemesis613/nemesis613_adversarial_agency_engine.mjs': nemesisKey,
  });
  imports[janusV1Key] = dataUri('text/javascript', janusV1Src);

  const janusV2Src = rewriteOfflineSource(readGitBlob(gitRef, janusV2Path), {
    './preserve/janus-613-v1/preserve/lane-a-aegis613/aegis613_cli.mjs': aegisKey,
    './preserve/janus-613-v1/preserve/lane-b-nemesis613/nemesis613_adversarial_agency_engine.mjs': nemesisKey,
    './preserve/janus-613-v1/janus613_coupled_coevolution_engine.mjs': janusV1Key,
  });
  imports[janusV2Key] = dataUri('text/javascript', janusV2Src);

  return { aegisKey, nemesisKey, janusV1Key, janusV2Key };
}

function parseBuildArgs(argv) {
  const opts = {
    outPath: null,
    gateSecret: process.env.TD613_RECON_SALON_LOCAL_GATE_SECRET || '',
    gateSecretFile: process.env.TD613_RECON_SALON_LOCAL_GATE_SECRET_FILE || '',
    preserveVerifierFromHtml: '',
    generateKeyPath: '',
    gateIterations: Math.max(120_000, LOCAL_GATE_DEFAULT_ITERATIONS),
    gateSaltHex: process.env.TD613_RECON_SALON_LOCAL_GATE_SALT_HEX || '',
    includeOfflineJanusBranch: false,
    offlineJanusRef: OFFLINE_JANUS_GIT_REF,
  };
  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--out' && argv[i + 1]) {
      opts.outPath = argv[i + 1];
      i += 1;
    } else if (arg === '--gate-secret' && argv[i + 1]) {
      opts.gateSecret = argv[i + 1];
      i += 1;
    } else if (arg === '--gate-secret-file' && argv[i + 1]) {
      opts.gateSecretFile = argv[i + 1];
      i += 1;
    } else if (arg === '--preserve-verifier-from-html' && argv[i + 1]) {
      opts.preserveVerifierFromHtml = argv[i + 1];
      i += 1;
    } else if (arg === '--generate-local-gate-key' && argv[i + 1]) {
      opts.generateKeyPath = argv[i + 1];
      i += 1;
    } else if (arg === '--gate-iterations' && argv[i + 1]) {
      opts.gateIterations = Math.max(120_000, LOCAL_GATE_MIN_ITERATIONS, Number(argv[i + 1]) || LOCAL_GATE_DEFAULT_ITERATIONS);
      i += 1;
    } else if (arg === '--gate-salt-hex' && argv[i + 1]) {
      opts.gateSaltHex = argv[i + 1];
      i += 1;
    } else if (arg === '--include-offline-janus-branch') {
      opts.includeOfflineJanusBranch = true;
    } else if (arg === '--offline-janus-ref' && argv[i + 1]) {
      opts.offlineJanusRef = argv[i + 1];
      i += 1;
    } else if (!arg.startsWith('--') && !opts.outPath) {
      opts.outPath = arg;
    }
  }
  if (!opts.outPath) opts.outPath = DEFAULT_OUT_FILENAME;
  return opts;
}

function resolveRealDeepest(absTargetPath) {
  let cur = resolve(absTargetPath);
  const tail = [];
  while (!existsSync(cur)) {
    const parent = dirname(cur);
    if (parent === cur) break;
    tail.unshift(cur.slice(parent.length).replace(/^[\\/]+/, ''));
    cur = parent;
  }
  const baseReal = existsSync(cur) ? realpathSync(cur) : cur;
  return tail.length > 0 ? resolve(baseReal, ...tail) : baseReal;
}

function assertPathOutsideRepository(absTargetPath) {
  const repoRoot = realpathSync(resolve(process.cwd()));
  const realTarget = resolveRealDeepest(absTargetPath);
  const rel = relative(repoRoot, realTarget);
  const isOutside = rel === '..' || rel.startsWith('../') || rel.startsWith('..\\') || isAbsolute(rel);
  if (!isOutside) {
    throw new Error('REFUSED_KEY_WRITE_INSIDE_REPOSITORY: Local operator gate key files must live strictly outside the Git repository.');
  }
}

function extractPreservedVerifierFromHtml(htmlPath) {
  const absHtml = resolve(htmlPath);
  if (!existsSync(absHtml)) {
    throw new Error(`MISSING_PRESERVE_VERIFIER_HTML: ${absHtml}`);
  }
  const rawHtml = readText(absHtml);
  const m = rawHtml.match(/<script[^>]*id="td613-local-gate-verifier"[^>]*>([\s\S]*?)<\/script>/i);
  if (!m) {
    throw new Error(`NO_LOCAL_GATE_VERIFIER_TAG_IN_HTML: ${absHtml}`);
  }
  const parsed = JSON.parse(m[1].replace(/\\u003c/g, '<'));
  if (
    parsed.algorithm !== 'PBKDF2-HMAC-SHA256'
    || !Number.isInteger(parsed.iterations)
    || parsed.iterations < LOCAL_GATE_MIN_ITERATIONS
    || !/^[0-9a-f]{32,128}$/i.test(String(parsed.salt_hex || ''))
    || !/^[0-9a-f]{64}$/i.test(String(parsed.verifier_hex || ''))
  ) {
    throw new Error(`INVALID_PRESERVED_VERIFIER_IN_HTML: ${absHtml}`);
  }
  const verifierHex = String(parsed.verifier_hex).toLowerCase();
  const saltHex = String(parsed.salt_hex).toLowerCase();
  const keyFingerprint = sha256Buf(Buffer.from(verifierHex, 'hex')).slice(0, 12);
  return {
    schema: LOCAL_GATE_VERIFIER_SCHEMA,
    mode: 'PBKDF2_VERIFIER_LOCKED',
    algorithm: 'PBKDF2-HMAC-SHA256',
    iterations: parsed.iterations,
    salt_hex: saltHex,
    verifier_hex: verifierHex,
    key_fingerprint_sha256_prefix: keyFingerprint,
  };
}

function buildLocalGateVerifier(opts) {
  let secretPlain = '';
  let generatedKeyFile = null;

  if (opts.preserveVerifierFromHtml) {
    if (opts.generateKeyPath || opts.gateSecretFile || opts.gateSecret) {
      throw new Error('CONFLICTING_GATE_OPTIONS: --preserve-verifier-from-html cannot be combined with --gate-secret, --gate-secret-file, or --generate-local-gate-key.');
    }
    return {
      secretPlain: '',
      generatedKeyFile: null,
      verifier: extractPreservedVerifierFromHtml(opts.preserveVerifierFromHtml),
    };
  }

  if (opts.generateKeyPath) {
    const absKeyPath = resolve(opts.generateKeyPath);
    assertPathOutsideRepository(absKeyPath);
    mkdirSync(dirname(absKeyPath), { recursive: true });
    secretPlain = `td613_tp613_local_${crypto.randomBytes(24).toString('base64url')}`;
    const keyFileBody = [
      '# TD613 TETRA-PRISM 613 Local Operator Front-Door Gate Key',
      '# KEEP STRICTLY OFF-GITHUB AND OUTSIDE THE LOCAL REPOSITORY.',
      '# Drop this .txt file onto the front-door membrane or paste OPERATOR_GATE_SECRET.',
      `OPERATOR_GATE_SECRET=${secretPlain}`,
      '',
    ].join('\n');
    writeFileSync(absKeyPath, keyFileBody, { encoding: 'utf8', mode: 0o600 });
    generatedKeyFile = absKeyPath;
  } else if (opts.gateSecretFile) {
    const absKeyPath = resolve(opts.gateSecretFile);
    if (!existsSync(absKeyPath)) {
      throw new Error(`MISSING_LOCAL_GATE_SECRET_FILE: ${absKeyPath}`);
    }
    secretPlain = parseLocalGateSecretText(readText(absKeyPath));
  } else if (opts.gateSecret) {
    secretPlain = parseLocalGateSecretText(opts.gateSecret);
  }

  if (!secretPlain) {
    return {
      secretPlain: '',
      generatedKeyFile,
      verifier: {
        schema: LOCAL_GATE_VERIFIER_SCHEMA,
        mode: 'UNKEYED_FAIL_CLOSED',
      },
    };
  }

  if (secretPlain.length < 16) {
    throw new Error('LOCAL_GATE_SECRET_TOO_SHORT: Local operator gate secret must be at least 16 characters.');
  }
  if (containsProhibitedWalletCredentialInput(secretPlain)) {
    throw new Error('WALLET_CREDENTIAL_PROHIBITED: Never use a wallet seed phrase or private key as the front-door gate secret.');
  }

  const saltBuf = opts.gateSaltHex && /^[0-9a-f]{32,128}$/i.test(opts.gateSaltHex)
    ? Buffer.from(opts.gateSaltHex, 'hex')
    : crypto.randomBytes(16);
  const derived = crypto.pbkdf2Sync(secretPlain, saltBuf, opts.gateIterations, 32, 'sha256');
  const keyFingerprint = sha256Buf(derived).slice(0, 12);

  return {
    secretPlain,
    generatedKeyFile,
    verifier: {
      schema: LOCAL_GATE_VERIFIER_SCHEMA,
      mode: 'PBKDF2_VERIFIER_LOCKED',
      algorithm: 'PBKDF2-HMAC-SHA256',
      iterations: opts.gateIterations,
      salt_hex: saltBuf.toString('hex'),
      verifier_hex: derived.toString('hex'),
      key_fingerprint_sha256_prefix: keyFingerprint,
    },
  };
}

// Parse CLI options first
const buildOpts = parseBuildArgs(process.argv);

// 1. Gather all pure-ESM modules starting at tetra-prism-613-app.js
const appEntryId = gatherModule(`${PRISM_DIR}/tetra-prism-613-app.js`);

// 1b. Optional offline-only NEMESIS-613 + JANUS v1/v2 live engines (read directly from local Git ref; never committed)
let offlineJanusKeys = null;
if (buildOpts.includeOfflineJanusBranch) {
  offlineJanusKeys = bundleOfflineJanusBranchModules(buildOpts.offlineJanusRef);
}

// 2. Verify read-only Frozen V2.1 (9d88e3c4) materials byte-for-byte without mutating them
const verifiedMaterials = {};
for (const name of MATERIAL_NAMES) {
  const matBuf = readFileSync(posix.join(SALON_DIR, 'materials', name));
  const docBuf = readFileSync(posix.join(FROZEN_DOCS_DIR, name));
  if (!matBuf.equals(docBuf)) {
    throw new Error(`Frozen V2.1 material byte mismatch for ${name}; refusing to build offline archive.`);
  }
  verifiedMaterials[name] = {
    bytes: matBuf.length,
    sha256: sha256Buf(matBuf),
    base64: matBuf.toString('base64'),
  };
}

const provBuf = readFileSync(posix.join(SALON_DIR, 'preview-provenance.json'));
const v21ProvenanceObj = {
  schema: 'td613.tetra-prism-613.frozen-v21-provenance/v1',
  frozen_source_commit: '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0',
  frozen_file_count: 20,
  chambers: 7,
  read_only_verified: true,
  materials: verifiedMaterials,
};
const embeddedArchiveObj = {
  schema: 'td613.recon-salon.embedded-archive/v1',
  frozen_source_commit: '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0',
  self_contained: true,
  materials: verifiedMaterials,
  previewProvenance: JSON.parse(provBuf.toString('utf8')),
  previewProvenanceBase64: provBuf.toString('base64'),
  previewProvenanceSha256: sha256Buf(provBuf),
};
const safeV21Json = scrubLocalIdentity(JSON.stringify(v21ProvenanceObj)).replace(/</g, '\\u003c');
const safeEmbeddedArchiveJson = scrubLocalIdentity(JSON.stringify(embeddedArchiveObj)).replace(/</g, '\\u003c');

// 2c. Embed companion Python local host template (td613-local-server) for THOMA V4.1 RPB-B-0
const pyHostBuf = readFileSync(LOCAL_HOST_PY_PATH);
if (pyHostBuf.toString('utf8').toLowerCase().includes('</script>')) {
  throw new Error('local-host-template.py must not contain </script>.');
}
const pyB64 = pyHostBuf.toString('base64');
const pyHostSha256 = sha256Buf(pyHostBuf);

// 2b. Embed Genesis 0x00-A/B, Verbatim Q01-Q87, Pectra Hardfork.Prague 5/5 receipt, Exp XV-XVI VLM summaries, & Python host R07.2 digest
const embeddedPrismDataObj = {
  schema: 'td613.tetra-prism-613.embedded-prism-data/v1',
  offline_janus_included: Boolean(offlineJanusKeys),
  local_host_py_sha256: pyHostSha256,
  local_host_py_bytes: pyHostBuf.length,
  genesis_0x00_text: scrubLocalIdentity(readText(GENESIS_0X00_TXT_PATH)),
  genesis_0x00b_assay_a_uri: dataUri('image/jpeg', readFileSync(GENESIS_0X00B_A_PATH)),
  genesis_0x00b_assay_b_uri: dataUri('image/jpeg', readFileSync(GENESIS_0X00B_B_PATH)),
  quotes_q01_q87: parseQuotesQ01ToQ87(scrubLocalIdentity(readText(VERBATIM_Q01_Q87_PATH))),
  pectra_solc_receipt: JSON.parse(scrubLocalIdentity(readText(PECTRA_SOLC_RECEIPT_PATH))),
  exp_vlm_summary: buildCompactVlmSummary(),
};
const safePrismDataJson = scrubLocalIdentity(JSON.stringify(embeddedPrismDataObj)).replace(/</g, '\\u003c');

// 3. Inline CSS + base64 local OFL WOFF2 fonts
const rawCss = scrubLocalIdentity(readText(`${PRISM_DIR}/tetra-prism-613.css`)).replace(
  /url\(['"]?([^'")]+)['"]?\)/g,
  (_, rel) => {
    const fontPath = posix.normalize(posix.join(PRISM_DIR, norm(rel)));
    return `url(${dataUri('font/woff2', readFileSync(fontPath))})`;
  },
).replace(/<\/style/gi, '<\\/style');
const oflLicense = scrubLocalIdentity(readText(`${SALON_DIR}/fonts/OFL-1.1.txt`)).replaceAll('--', '—');

// 4. Build gate verifier & assemble self-contained HTML
const gateBundle = buildLocalGateVerifier(buildOpts);
const safeGateVerifierJson = JSON.stringify(gateBundle.verifier).replace(/</g, '\\u003c');
const safeImportMapJson = scrubLocalIdentity(JSON.stringify({ imports })).replace(/</g, '\\u003c');

const offlineLoaderLines = offlineJanusKeys
  ? [
      '  <script type="module">',
      `    import "${bufferShimKey}";`,
      '    let __cachedOfflineJanus = null;',
      '    globalThis.__TD613_OFFLINE_JANUS_LOADER__ = async () => {',
      '      if (__cachedOfflineJanus) return __cachedOfflineJanus;',
      `      const [aegis, nemesis, janusV1, janusV2] = await Promise.all([`,
      `        import("${offlineJanusKeys.aegisKey}"),`,
      `        import("${offlineJanusKeys.nemesisKey}"),`,
      `        import("${offlineJanusKeys.janusV1Key}"),`,
      `        import("${offlineJanusKeys.janusV2Key}"),`,
      '      ]);',
      '      __cachedOfflineJanus = { aegis, nemesis, janusV1, janusV2 };',
      '      return __cachedOfflineJanus;',
      '    };',
      '  </script>',
    ]
  : [];

let indexHtml = scrubLocalIdentity(readText(`${PRISM_DIR}/index.html`))
  .replace(/<script id="td613-sitewide-reset-preflight"[^>]*><\/script>\r?\n?/g, '')
  .replace(/<link rel="stylesheet" href="\.\/tetra-prism-613\.css">\r?\n?/g, '')
  .replace(/<script type="importmap">[\s\S]*?<\/script>\r?\n?/g, '')
  .replace(
    '</head>',
    () => `<style>\n${rawCss}\n</style>\n<!--\n${oflLicense}\n-->\n</head>`,
  )
  .replace(
    /<script type="module" src="\.\/tetra-prism-613-app\.js"><\/script>/,
    () => [
      `<script id="td613-embedded-archive" type="application/json">${safeEmbeddedArchiveJson}</script>`,
      `  <script id="td613-embedded-v21-provenance" type="application/json">${safeV21Json}</script>`,
      `  <script id="td613-embedded-prism-data" type="application/json">${safePrismDataJson}</script>`,
      `  <script id="td613-local-gate-verifier" type="application/json">${safeGateVerifierJson}</script>`,
      `  <script id="td613-local-server" type="text/plain" data-encoding="base64">${pyB64}</script>`,
      `  <script type="importmap">${safeImportMapJson}</script>`,
      ...offlineLoaderLines,
      '  <script type="module">',
      `    import "${appEntryId}";`,
      '  </script>',
    ].join('\n'),
  );

// 5. Post-build self-assertions (zero-echo, PBKDF2-derived fingerprint, exact HTML closing tags, Python host roundtrip, zero OS username leaks)
if (gateBundle.secretPlain && indexHtml.includes(gateBundle.secretPlain)) {
  throw new Error('ZERO_ECHO_VIOLATION: Plaintext local operator gate secret appeared in built standalone HTML.');
}
if (gateBundle.secretPlain) {
  const unsaltedPlainFp = sha256Buf(Buffer.from(gateBundle.secretPlain, 'utf8')).slice(0, 12);
  if (gateBundle.verifier.key_fingerprint_sha256_prefix === unsaltedPlainFp) {
    throw new Error('UNSALTED_FINGERPRINT_LEAK_VIOLATION: key_fingerprint_sha256_prefix must never equal SHA-256(secretPlain).');
  }
}
if (gateBundle.verifier.mode === 'PBKDF2_VERIFIER_LOCKED') {
  const expectedPbkdf2Fp = sha256Buf(Buffer.from(gateBundle.verifier.verifier_hex, 'hex')).slice(0, 12);
  if (gateBundle.verifier.key_fingerprint_sha256_prefix !== expectedPbkdf2Fp) {
    throw new Error('PBKDF2_FINGERPRINT_MISMATCH: key_fingerprint_sha256_prefix must equal SHA-256(verifier_hex_bytes).slice(0, 12).');
  }
}
const bodyCloseCount = (indexHtml.match(/<\/body>/gi) || []).length;
const htmlCloseCount = (indexHtml.match(/<\/html>/gi) || []).length;
if (bodyCloseCount !== 1 || htmlCloseCount !== 1) {
  throw new Error(`Invalid offline HTML structure: </body>=${bodyCloseCount}, </html>=${htmlCloseCount}`);
}
const embeddedPyMatch = indexHtml.match(/<script id="td613-local-server" type="text\/plain" data-encoding="base64">([^<]+)<\/script>/);
if (!embeddedPyMatch || !Buffer.from(embeddedPyMatch[1], 'base64').equals(pyHostBuf)) {
  throw new Error('Embedded Python local host base64 verification failed.');
}
if (localAcctPathRe) {
  for (const [modKey, uri] of Object.entries(imports)) {
    const raw = Buffer.from(uri.replace(/^data:text\/javascript;base64,/, ''), 'base64').toString('utf8');
    if (localAcctPathRe.test(raw)) {
      throw new Error(`Local OS account path leak detected in bundled module: ${modKey}`);
    }
  }
  if (localAcctPathRe.test(indexHtml)) {
    throw new Error('Local OS account path leak detected in bundled standalone HTML');
  }
}

const outPath = buildOpts.outPath;
const outDir = dirname(outPath);
if (outDir && outDir !== '.' && !existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}
writeFileSync(outPath, indexHtml, 'utf8');
console.log(`Built standalone TETRA-PRISM 613 -> ${outPath} (${Object.keys(imports).length} ESM modules + ${MATERIAL_NAMES.length} verified V2.1 manifests + 87 Q01-Q87 quotes + local Python host + OFL WOFF2 fonts + gate=${gateBundle.verifier.mode} + offline_janus=${Boolean(offlineJanusKeys)})`);
