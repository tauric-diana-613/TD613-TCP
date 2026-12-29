#!/usr/bin/env node
// Produce a genuinely self-contained standalone offline HTML bundle of the complete
// Recon Salon Observatory (135+ ESM modules, OFL fonts, verified frozen participant
// materials, and preview-provenance.json) with zero external file dependencies
// and zero mutations to frozen 9d88e3c4 apparatus files.
import crypto from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync, realpathSync } from 'node:fs';
import { dirname, posix, resolve, relative, isAbsolute } from 'node:path';
import {
  RECON_SALON_PRESENTATION_VERSION,
  THOMA_RELEASE_VERSION,
  THOMA_STANDALONE_DEFAULT_FILENAME,
} from '../app/engine/recon-salon-v3/thoma-version.js';
import {
  LOCAL_GATE_VERIFIER_SCHEMA,
  LOCAL_GATE_DEFAULT_ITERATIONS,
  LOCAL_GATE_MIN_ITERATIONS,
  parseLocalGateSecretText,
  containsProhibitedWalletCredentialInput,
} from '../app/engine/recon-salon-v3/observatory/local-gate-verifier.js';

const SALON_DIR = 'app/wild-field/recon-salon';
const FROZEN_DOCS_DIR = 'docs/research/wild-field/reconstruction-lab';
const MATERIAL_NAMES = [
  'SALON_PARTICIPANT_SOP_V2_1.md',
  'EVIDENCE_CAPSULE_V2_1.md',
  'ADR_REGISTER_V2_1.md',
  'RECONCILED_DEFECT_REGISTER_V2_1.json',
];

const norm = (p) => p.replaceAll('\\', '/');
const readText = (p) => readFileSync(p, 'utf8');
const sha256Buf = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const dataUri = (mime, buf) => `data:${mime};base64,${Buffer.from(buf).toString('base64')}`;

const LOCAL_HOST_PY_PATH = 'native/house-secret-boundary/local-host-template.py';
const NODE_CRYPTO_SHIM_PATH = `${SALON_DIR}/standalone/node-crypto-shim.js`;
const imports = {};
let nodeCryptoShimKey = null;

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

function gatherModule(filePath) {
  const clean = norm(posix.normalize(filePath));
  const key = `recon-salon/${clean}`;
  if (Object.hasOwn(imports, key)) return key;
  imports[key] = '';
  let src = scrubLocalIdentity(readText(clean));
  if (!nodeCryptoShimKey && clean !== NODE_CRYPTO_SHIM_PATH) {
    nodeCryptoShimKey = gatherModule(NODE_CRYPTO_SHIM_PATH);
  }
  // Rewrite static ES module imports/re-exports (`.js` & `.mjs`), side-effect imports, dynamic imports, and `node:crypto`.
  src = src.replace(/(\bfrom\s*)['"]node:crypto['"]/g, (_, prefix) => `${prefix}'${nodeCryptoShimKey}'`);
  src = src.replace(/(\bimport\s+)['"]node:crypto['"]/g, (_, prefix) => `${prefix}'${nodeCryptoShimKey}'`);
  src = src.replace(/(\bimport\s*\(\s*)['"]node:crypto['"](\s*\))/g, (_, prefix, suffix) => `${prefix}'${nodeCryptoShimKey}'${suffix}`);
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

const labUiId = gatherModule('app/wild-field/reconstruction-lab/lab-ui.js');
const observatoryAppId = gatherModule(`${SALON_DIR}/observatory-app.js`);

// Verify and embed exact frozen V2.1 participant materials & preview-provenance.json
const embeddedMaterials = {};
for (const name of MATERIAL_NAMES) {
  const matBuf = readFileSync(posix.join(SALON_DIR, 'materials', name));
  const docBuf = readFileSync(posix.join(FROZEN_DOCS_DIR, name));
  if (!matBuf.equals(docBuf)) {
    throw new Error(`Frozen V2.1 material byte mismatch for ${name}; refusing to build offline archive.`);
  }
  embeddedMaterials[name] = {
    bytes: matBuf.length,
    sha256: sha256Buf(matBuf),
    base64: matBuf.toString('base64'),
  };
}

const provBuf = readFileSync(posix.join(SALON_DIR, 'preview-provenance.json'));
const embeddedArchive = {
  schema: 'td613.recon-salon.embedded-archive/v1',
  thoma_release_version: THOMA_RELEASE_VERSION,
  presentation_layer_version: RECON_SALON_PRESENTATION_VERSION,
  frozen_source_commit: '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0',
  self_contained: true,
  materials: embeddedMaterials,
  previewProvenance: JSON.parse(provBuf.toString('utf8')),
  previewProvenanceBase64: provBuf.toString('base64'),
  previewProvenanceSha256: sha256Buf(provBuf),
};
const safeEmbeddedJson = scrubLocalIdentity(JSON.stringify(embeddedArchive)).replace(/</g, '\\u003c');

const fontsCss = scrubLocalIdentity(readText(`${SALON_DIR}/fonts.css`)).replace(
  /url\('([^']+)'\)/g,
  (_, rel) => `url(${dataUri('font/woff2', readFileSync(posix.join(SALON_DIR, norm(rel))))})`,
).replace(/<\/style/gi, '<\\/style');
const observatoryCss = scrubLocalIdentity(readText(`${SALON_DIR}/observatory.css`))
  .replace(/@import\s+['"]\.\/fonts\.css['"];?\r?\n?/g, '')
  .replace(/<\/style/gi, '<\\/style');
const oflLicense = scrubLocalIdentity(readText(`${SALON_DIR}/fonts/OFL-1.1.txt`)).replaceAll('--', '—');
const preflightJs = scrubLocalIdentity(readText('app/site-epoch-preflight.js')).replace(/<\/script/gi, '<\\/script');
const safeImportMapJson = scrubLocalIdentity(JSON.stringify({ imports })).replace(/</g, '\\u003c');

let indexHtml = scrubLocalIdentity(readText(`${SALON_DIR}/index.html`))
  .replace(/<link rel="stylesheet" href="\.\/fonts\.css">\r?\n?/g, '')
  .replace(/<link rel="stylesheet" href="\.\/observatory\.css">\r?\n?/g, '')
  .replace(
    ' src="/site-epoch-preflight.js?v=20260927-v1"></script>',
    () => `>${preflightJs}</script>`,
  )
  .replace(
    '</head>',
    () => `<style>\n${fontsCss}\n${observatoryCss}\n</style>\n<!--\n${oflLicense}\n-->\n</head>`,
  )
  .replace(
    /<script type="module" src="\.\.\/reconstruction-lab\/lab-ui\.js"><\/script>\s*<script type="module" src="\.\/observatory-app\.js"><\/script>/,
    () => `<script id="td613-embedded-archive" type="application/json">${safeEmbeddedJson}</script>\n  <script type="importmap">${safeImportMapJson}</script>\n  <script type="module">\n    import "${labUiId}";\n    import "${observatoryAppId}";\n  </script>`,
  );

// Parse CLI options cleanly (backward-compatible with positional `<outPath>`)
function parseBuildArgs(argv) {
  const opts = {
    outPath: null,
    gateSecret: process.env.TD613_RECON_SALON_LOCAL_GATE_SECRET || '',
    gateSecretFile: process.env.TD613_RECON_SALON_LOCAL_GATE_SECRET_FILE || '',
    preserveVerifierFromHtml: '',
    generateKeyPath: '',
    gateIterations: LOCAL_GATE_DEFAULT_ITERATIONS,
    gateSaltHex: process.env.TD613_RECON_SALON_LOCAL_GATE_SALT_HEX || '',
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
      opts.gateIterations = Math.max(LOCAL_GATE_MIN_ITERATIONS, Number(argv[i + 1]) || LOCAL_GATE_DEFAULT_ITERATIONS);
      i += 1;
    } else if (arg === '--gate-salt-hex' && argv[i + 1]) {
      opts.gateSaltHex = argv[i + 1];
      i += 1;
    } else if (!arg.startsWith('--') && !opts.outPath) {
      opts.outPath = arg;
    }
  }
  if (!opts.outPath) opts.outPath = THOMA_STANDALONE_DEFAULT_FILENAME;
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
    secretPlain = `td613_rs_local_${crypto.randomBytes(24).toString('base64url')}`;
    const keyFileBody = [
      '# TD613 Recon Salon / THOMA Local Operator Front-Door Gate Key',
      '# KEEP STRICTLY OFF-GITHUB AND OUTSIDE THE LOCAL REPOSITORY.',
      '# Drop this .txt file onto the Recon Salon front-door membrane or paste the secret below.',
      '# Compatible with BOTH Recon_Salon_Standalone_Local_V4.1.html (file://) and Recon_Salon_Local_Host.py (--secret-file).',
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
        mode: 'UNKEYED_DEV_BUILD',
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

const buildOpts = parseBuildArgs(process.argv);
const gateBundle = buildLocalGateVerifier(buildOpts);
const safeGateVerifierJson = JSON.stringify(gateBundle.verifier).replace(/</g, '\\u003c');

// Embed base64-encoded companion Python local host template + salted PBKDF2 local gate verifier cleanly before </body>.
const pyHostBuf = readFileSync(LOCAL_HOST_PY_PATH);
if (pyHostBuf.toString('utf8').toLowerCase().includes('</script>')) {
  throw new Error('local-host-template.py must not contain </script>.');
}
const pyB64 = pyHostBuf.toString('base64');
const localServerTag = `\n  <script id="td613-local-gate-verifier" type="application/json">${safeGateVerifierJson}</script>\n  <script id="td613-local-server" type="text/plain" data-encoding="base64">${pyB64}</script>\n`;
const bodyCloseIdx = indexHtml.toLowerCase().lastIndexOf('</body>');
if (bodyCloseIdx === -1) {
  throw new Error('Offline build template is missing closing </body> tag.');
}
indexHtml = `${indexHtml.slice(0, bodyCloseIdx)}${localServerTag}${indexHtml.slice(bodyCloseIdx)}`;

// Post-build structural, zero-echo secret, PBKDF2-derived fingerprint, & hygiene self-assertions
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
const embeddedMatch = indexHtml.match(/<script id="td613-local-server" type="text\/plain" data-encoding="base64">([^<]+)<\/script>/);
if (!embeddedMatch || !Buffer.from(embeddedMatch[1], 'base64').equals(pyHostBuf)) {
  throw new Error('Embedded Python local host base64 verification failed.');
}
if (!indexHtml.includes(`content="${RECON_SALON_PRESENTATION_VERSION}"`)) {
  throw new Error(`index.html presentation meta version drift: expected ${RECON_SALON_PRESENTATION_VERSION}. Run npm run sync:thoma-version.`);
}
const pyHostText = pyHostBuf.toString('utf8');
if (!pyHostText.includes(`THOMA_RELEASE_VERSION = "${THOMA_RELEASE_VERSION}"`) || !pyHostText.includes(`DEFAULT_STANDALONE_HTML = "${THOMA_STANDALONE_DEFAULT_FILENAME}"`)) {
  throw new Error(`local-host-template.py version drift: expected ${THOMA_RELEASE_VERSION} / ${THOMA_STANDALONE_DEFAULT_FILENAME}. Run npm run sync:thoma-version.`);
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
console.log(`Built standalone Recon Salon Observatory (${THOMA_RELEASE_VERSION}) -> ${outPath} (${Object.keys(imports).length} ESM modules + ${MATERIAL_NAMES.length} verified materials + provenance + base64 Python host + gate=${gateBundle.verifier.mode})`);
