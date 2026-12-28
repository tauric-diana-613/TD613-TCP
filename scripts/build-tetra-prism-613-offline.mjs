#!/usr/bin/env node
// Produce a genuinely self-contained standalone offline HTML bundle of TETRA-PRISM 613
// (Crownless 3-Simplex Quadridirectional Optical Table · 1 + 1 + 1 + 1 = 5)
// with all pure-ESM engines base64-bundled into an inline importmap, local OFL-1.1 WOFF2 fonts,
// verified read-only Frozen V2.1 (9d88e3c4) provenance, and PBKDF2-HMAC-SHA256 front-door gate.

import crypto from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, posix, resolve, relative } from 'node:path';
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
  ? new RegExp(`((?:Users|home)[\\\\/])${localAcctSeg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'gi')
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

  // Rewrite node:crypto and buffer shims
  src = src.replace(/(\bfrom\s*)['"]node:crypto['"]/g, (_, prefix) => `${prefix}'${nodeCryptoShimKey}'`);
  src = src.replace(/(\bimport\s*\(\s*)['"]node:crypto['"](\s*\))/g, (_, prefix, suffix) => `${prefix}'${nodeCryptoShimKey}'${suffix}`);
  src = src.replace(/(\bfrom\s*)['"](?:node:)?buffer['"]/g, (_, prefix) => `${prefix}'${bufferShimKey}'`);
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

function parseBuildArgs(argv) {
  const opts = {
    outPath: null,
    gateSecret: process.env.TD613_RECON_SALON_LOCAL_GATE_SECRET || '',
    gateSecretFile: process.env.TD613_RECON_SALON_LOCAL_GATE_SECRET_FILE || '',
    generateKeyPath: '',
    gateIterations: Math.max(120_000, LOCAL_GATE_DEFAULT_ITERATIONS),
    gateSaltHex: process.env.TD613_RECON_SALON_LOCAL_GATE_SALT_HEX || '',
  };
  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--gate-secret' && argv[i + 1]) {
      opts.gateSecret = argv[i + 1];
      i += 1;
    } else if (arg === '--gate-secret-file' && argv[i + 1]) {
      opts.gateSecretFile = argv[i + 1];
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
    } else if (!arg.startsWith('--') && !opts.outPath) {
      opts.outPath = arg;
    }
  }
  if (!opts.outPath) opts.outPath = DEFAULT_OUT_FILENAME;
  return opts;
}

function assertPathOutsideRepository(absTargetPath) {
  const repoRoot = resolve(process.cwd());
  const rel = relative(repoRoot, absTargetPath);
  if (rel === '' || (!rel.startsWith('..') && !/^[a-zA-Z]:/.test(rel))) {
    throw new Error('REFUSED_KEY_WRITE_INSIDE_REPOSITORY: Local operator gate key files must live strictly outside the Git repository.');
  }
}

function buildLocalGateVerifier(opts) {
  let secretPlain = '';
  let generatedKeyFile = null;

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
  const keyFingerprint = sha256Buf(Buffer.from(secretPlain, 'utf8')).slice(0, 12);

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

// 1. Gather all pure-ESM modules starting at tetra-prism-613-app.js
const appEntryId = gatherModule(`${PRISM_DIR}/tetra-prism-613-app.js`);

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
  };
}

const v21ProvenanceObj = {
  schema: 'td613.tetra-prism-613.frozen-v21-provenance/v1',
  frozen_source_commit: '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0',
  frozen_file_count: 20,
  chambers: 7,
  read_only_verified: true,
  materials: verifiedMaterials,
};
const safeV21Json = scrubLocalIdentity(JSON.stringify(v21ProvenanceObj)).replace(/</g, '\\u003c');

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
const buildOpts = parseBuildArgs(process.argv);
const gateBundle = buildLocalGateVerifier(buildOpts);
const safeGateVerifierJson = JSON.stringify(gateBundle.verifier).replace(/</g, '\\u003c');
const safeImportMapJson = scrubLocalIdentity(JSON.stringify({ imports })).replace(/</g, '\\u003c');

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
      `<script id="td613-embedded-v21-provenance" type="application/json">${safeV21Json}</script>`,
      `  <script id="td613-local-gate-verifier" type="application/json">${safeGateVerifierJson}</script>`,
      `  <script type="importmap">${safeImportMapJson}</script>`,
      '  <script type="module">',
      `    import "${appEntryId}";`,
      '  </script>',
    ].join('\n'),
  );

// 5. Post-build self-assertions (zero-echo, exact HTML closing tags, zero OS username leaks)
if (gateBundle.secretPlain && indexHtml.includes(gateBundle.secretPlain)) {
  throw new Error('ZERO_ECHO_VIOLATION: Plaintext local operator gate secret appeared in built standalone HTML.');
}
const bodyCloseCount = (indexHtml.match(/<\/body>/gi) || []).length;
const htmlCloseCount = (indexHtml.match(/<\/html>/gi) || []).length;
if (bodyCloseCount !== 1 || htmlCloseCount !== 1) {
  throw new Error(`Invalid offline HTML structure: </body>=${bodyCloseCount}, </html>=${htmlCloseCount}`);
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
console.log(`Built standalone TETRA-PRISM 613 -> ${outPath} (${Object.keys(imports).length} ESM modules + ${MATERIAL_NAMES.length} verified V2.1 manifests + OFL WOFF2 fonts + gate=${gateBundle.verifier.mode})`);
