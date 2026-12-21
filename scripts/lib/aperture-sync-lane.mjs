import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';
import {
  APERTURE_PEDAGOGUE_PACKAGE,
  composeShareableApertureHtml,
  stripShareableApertureWrappers
} from './aperture-pedagogue-package.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const REPO_ROOT = path.resolve(__dirname, '..', '..');
export const APERTURE_DIR = path.join(REPO_ROOT, 'app', 'aperture');
export const APERTURE_TOOL_PATH = path.join(APERTURE_DIR, 'tool.html');
export const APERTURE_INDEX_PATH = path.join(APERTURE_DIR, 'index.html');
export const ASSET_VERSIONS_PATH = path.join(REPO_ROOT, 'app', 'asset-versions.js');
export const APERTURE_ENGINE_PATH = path.join(REPO_ROOT, 'app', 'engine', 'td613-aperture.js');
export const APERTURE_RELEASE_PATH = path.join(APERTURE_DIR, 'release.json');
export const STAGING_DIR = path.join(REPO_ROOT, '.aperture-staging');
export const STAGED_HTML_PATH = path.join(STAGING_DIR, 'candidate.html');
export const STAGED_MANIFEST_PATH = path.join(STAGING_DIR, 'manifest.json');
export const STAGED_REPORT_PATH = path.join(STAGING_DIR, 'report.md');

export const DOWNLOADS_APERTURE_FILENAME_RE =
  /^Aperture(?:_v\d+(?:[._]\d+){1,3}(?:-[A-Za-z0-9._-]+)?)?\.html$/i;

const SITEWIDE_PREFLIGHT_TAG =
  '<script id="td613-sitewide-reset-preflight" src="/site-epoch-preflight.js?v=20260927-v1"></script>';

export function resolveLanePaths(repoRoot = REPO_ROOT) {
  const root = path.resolve(repoRoot);
  const apertureDir = path.join(root, 'app', 'aperture');
  const stagingDir = path.join(root, '.aperture-staging');
  return Object.freeze({
    repoRoot: root,
    apertureDir,
    toolPath: path.join(apertureDir, 'tool.html'),
    indexPath: path.join(apertureDir, 'index.html'),
    pedagogueSurfacePath: path.join(apertureDir, 'pedagogue-surface.js'),
    counterToolDiscoveryPath: path.join(apertureDir, 'counter-tool-discovery.json'),
    assetVersionsPath: path.join(root, 'app', 'asset-versions.js'),
    enginePath: path.join(root, 'app', 'engine', 'td613-aperture.js'),
    releasePath: path.join(apertureDir, 'release.json'),
    stagingDir,
    stagedHtmlPath: path.join(stagingDir, 'candidate.html'),
    stagedManifestPath: path.join(stagingDir, 'manifest.json'),
    stagedReportPath: path.join(stagingDir, 'report.md')
  });
}

export function normalizeCliPath(value = '') {
  return String(value).trim().replace(/^"(.*)"$/, '$1');
}

export async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function readText(filePath) {
  return fs.readFile(filePath, 'utf8');
}

export async function writeText(filePath, value) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, value, 'utf8');
}

export async function readHtmlArtifact(filePath) {
  const absolutePath = path.resolve(filePath);
  const buffer = await fs.readFile(absolutePath);
  const html = buffer.toString('utf8');
  return {
    path: absolutePath,
    html,
    bytes: buffer.length,
    lines: html.split(/\r\n|\r|\n/).length,
    sha256: sha256(buffer),
    metadata: extractApertureMetadata(html, absolutePath)
  };
}

export function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function currentCacheToken(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    pad(date.getHours()),
    pad(date.getMinutes())
  ].join('');
}

export function detectExperimentalLineage(html = '', filePath = '') {
  const filename = path.basename(String(filePath || ''));
  const rehabMeta = firstMeta(html, 'aperture-rehab-version');
  const fileMatch = filename.match(/(?:-(exp[-A-Za-z0-9_.]+|rehab[-A-Za-z0-9_.]+|wip[-A-Za-z0-9_.]*|draft[-A-Za-z0-9_.]*|backup[-A-Za-z0-9_.]*)|_(TO-BE-EDITED[-A-Za-z0-9_.]*)|\.(pre-[-A-Za-z0-9_.]+))(?=\.html$)/i);
  const marker = rehabMeta || (fileMatch ? (fileMatch[1] || fileMatch[2] || fileMatch[3]) : null);
  const experimental = Boolean(marker);
  return {
    experimental,
    experimentalMarker: marker
  };
}

export function extractApertureMetadata(html, filePath = '') {
  const apertureVersionMeta = firstMeta(html, 'aperture-version');
  const version =
    firstMatch(html, /TD613 APERTURE\s+(v\d+(?:\.\d+){2,3})\s+SOURCE DECLARATION/i) ||
    firstMatch(html, /TD613 APERTURE\s+(v\d+(?:\.\d+){1,3}(?:-[A-Za-z0-9_.]+)?)\s+SOURCE DECLARATION/i) ||
    firstMeta(html, 'aperture-roots-version') ||
    apertureVersionMeta ||
    firstMatch(html, /SOURCE_DECLARATION\s*=\s*Object\.freeze\(\s*\{[\s\S]{0,240}?version:\s*["'](v\d+(?:\.\d+){2,3})["']/i) ||
    firstMatch(html, /SOURCE_DECLARATION\s*=\s*Object\.freeze\(\s*\{[\s\S]{0,240}?version:\s*["'](v\d+(?:\.\d+){1,3}(?:-[A-Za-z0-9_.]+)?)["']/i) ||
    firstMatch(html, /\bVERSION:\s*["'](v\d+(?:\.\d+){2,3})["']/) ||
    firstMatch(html, /\bVERSION:\s*["'](v\d+(?:\.\d+){1,3}(?:-[A-Za-z0-9_.]+)?)["']/) ||
    firstMatch(html, /\bconst\s+VERSION\s*=\s*["'](v\d+(?:\.\d+){2,3})["']/) ||
    firstMatch(html, /\bconst\s+VERSION\s*=\s*["'](v\d+(?:\.\d+){1,3}(?:-[A-Za-z0-9_.]+)?)["']/) ||
    firstMatch(html, /<title>TD613 Aperture\s*-\s*(v\d+(?:\.\d+){2,3})<\/title>/i) ||
    firstMatch(html, /<title>TD613 Aperture\s*-\s*(v\d+(?:\.\d+){1,3}(?:-[A-Za-z0-9_.]+)?)<\/title>/i) ||
    firstVersion(html);

  const schema =
    firstMatch(html, new RegExp(`td613-aperture\\/${escapeRegex(version || '')}(?![-\\w])`)) ||
    (version ? `td613-aperture/${version}` : null) ||
    firstMatch(html, /td613-aperture\/v\d+(?:\.\d+){1,3}(?:-[A-Za-z0-9_.]+)?(?![-\w])/);

  const featureVersion =
    firstMeta(html, 'aperture-feature-version') ||
    (apertureVersionMeta && apertureVersionMeta !== version ? apertureVersionMeta : null) ||
    firstMatch(html, /\bTD613_APERTURE_FEATURE_VERSION\s*=\s*["']([^"']+)["']/) ||
    firstMatch(html, /\bAPERTURE_VERSION\s*=\s*["']([^"']+)["']/);

  const releaseDescriptor =
    firstMeta(html, 'aperture-release-descriptor') ||
    null;

  const { experimental, experimentalMarker } = detectExperimentalLineage(html, filePath);
  const token = firstMatch(html, /tool\.html\?v=([0-9A-Za-z._-]+)/);
  const duplicateIds = findDuplicateDomIds(html);
  const versionCounts = countBy([...html.matchAll(/\bv\d+(?:\.\d+){1,3}(?:[-A-Za-z0-9_.]+)?/g)].map((match) => match[0]));

  return {
    filePath,
    version: version || null,
    schema: schema || (version ? `td613-aperture/${version}` : null),
    featureVersion: featureVersion || version || null,
    releaseDescriptor,
    experimental,
    experimentalMarker,
    doctrineKernelSchema: firstMeta(html, 'aperture-doctrine-kernel') ||
      firstMatch(html, /"schema"\s*:\s*"([^"]*doctrine-kernel[^"]*)"/),
    cacheToken: token || null,
    title: firstMatch(html, /<title>([^<]+)<\/title>/i) || null,
    wrappers: {
      hasCounterToolDiscovery: hasId(html, 'apertureCounterToolDiscovery'),
      hasInlinePedagogueSurface: hasId(html, 'td613AperturePedagogueSurfaceInline'),
      hasSitewideResetPreflight: hasId(html, 'td613-sitewide-reset-preflight')
    },
    blocks: {
      doctrineKernel: hasId(html, 'apertureDoctrineKernel'),
      canonicalGovernanceStack: hasId(html, 'apertureCanonicalGovernanceStack'),
      spineTransition: hasId(html, 'apertureSpineTransition'),
      lineageLedger: hasId(html, 'apertureLineageLedger'),
      adapterPolicy: hasId(html, 'apertureAdapterPolicy')
    },
    globals: {
      doctrineKernel: /APERTURE_DOCTRINE_KERNEL/.test(html),
      modelReaderAudit: /APERTURE_MODEL_READER_AUDIT/.test(html),
      zfpCertification: /APERTURE_ZFP_CERTIFICATION/.test(html),
      moireStratigraphy: /APERTURE_MOIRE_STRATIGRAPHY/.test(html),
      gatewayEmbed: /APERTURE_GATEWAY_EMBED/.test(html)
    },
    duplicateIds,
    versionCounts,
    mojibakeSignals: countMatches(html, /\uFFFD|Ã|Â|â[^\s"'<]{0,3}|Î|Ï|ð[^\s"'<]{0,3}/gu)
  };
}

export function compareVersions(a, b) {
  const aa = parseVersion(a);
  const bb = parseVersion(b);
  if (!aa || !bb) return null;
  const max = Math.max(aa.length, bb.length);
  for (let i = 0; i < max; i += 1) {
    const left = aa[i] || 0;
    const right = bb[i] || 0;
    if (left > right) return 1;
    if (left < right) return -1;
  }
  return 0;
}

export function summarizeComparison(candidate, repo) {
  const versionOrder = compareVersions(candidate.metadata.version, repo.metadata.version);
  const hashEqual = candidate.sha256 === repo.sha256;
  const candidateExperimental = Boolean(candidate.metadata.experimental);
  const repoExperimental = Boolean(repo.metadata.experimental);
  let status = 'same-version-different-content';
  if (hashEqual) status = 'byte-identical';
  else if (candidateExperimental && !repoExperimental && versionOrder === 0) {
    status = 'same-version-experimental-successor';
  } else if (versionOrder === 1) status = 'candidate-newer';
  else if (versionOrder === -1) status = 'repo-newer';
  else if (versionOrder === null) status = 'unknown-version-order';

  return {
    status,
    versionOrder,
    hashEqual,
    candidateExperimental,
    candidate: summarizeArtifact(candidate),
    repo: summarizeArtifact(repo),
    recommendation: comparisonRecommendation(status)
  };
}

export function normalizeApertureForRepo(html, metadata, options = {}) {
  return normalizeApertureForRepoWithProvenance(html, metadata, options).html;
}

export function normalizeApertureForRepoWithProvenance(html, metadata, options = {}) {
  const version = metadata.version;
  const schema = metadata.schema || (version ? `td613-aperture/${version}` : null);
  const featureVersion = metadata.featureVersion || version;
  const stripStandaloneWrappers = Boolean(options.stripStandaloneWrappers);
  const ensureSitewidePreflight = Boolean(options.ensureSitewidePreflight);
  if (!version) throw new Error('Cannot normalize Aperture HTML without a detected version.');

  const inputSha256 = sha256(html);
  const appliedTransforms = [];
  let next = html;

  if (stripStandaloneWrappers) {
    const beforeStrip = next;
    next = stripShareableApertureWrappers(next);
    if (next !== beforeStrip) appliedTransforms.push('stripped_standalone_inline_pedagogue_and_discovery_wrappers');
  }

  if (ensureSitewidePreflight && /<head\b[^>]*>/i.test(next) && !hasId(next, 'td613-sitewide-reset-preflight')) {
    next = next.replace(/(<head\b[^>]*>\r?\n?)/i, `$1${SITEWIDE_PREFLIGHT_TAG}\n`);
    appliedTransforms.push('restored_repo_sitewide_reset_preflight');
  }

  next = setMetaContent(next, 'aperture-roots-version', version);
  next = setMetaContent(next, 'aperture-compat-version', version);
  next = setMetaContent(next, 'hcc-version', version);
  next = setMetaContent(next, 'vector-substrate-intake-version', version);
  next = setMetaContent(next, 'aperture-version', version);
  next = setMetaContent(next, 'aperture-feature-version', featureVersion);
  next = setMetaContent(next, 'spine-forward-version', `${version}-hidden-governance-skeleton`);
  next = setMetaContent(next, 'typed-epistemic-deficit-version', version);
  const beforeRehabStrip = next;
  next = next.replace(/<meta\b[^>]*\bname=["']aperture-rehab-version["'][^>]*>\s*/gi, '');
  if (next !== beforeRehabStrip) appliedTransforms.push('stripped_experimental_rehab_meta');

  next = next.replace(/\bdata-hcc-version=["'][^"']+["']/g, `data-hcc-version="${version}"`);
  next = next.replace(/\bdata-aperture-version=["'][^"']+["']/g, `data-aperture-version="${version}"`);
  next = next.replace(/document\.body\.dataset\.apertureVersion\s*=\s*['"]v2\.9\.4['"]/g, `document.body.dataset.apertureVersion = '${version}'`);
  next = next.replace(
    /featureVersion:\s*['"]v2\.9\.4-sigma-dynamical-instrument['"]/g,
    `featureVersion: '${featureVersion}',\n      sigmaLineage: 'v2.9.4-sigma-dynamical-instrument'`
  );

  // Known active patch layers used stale constants in several historical donor files.
  // Normalize schema roots while preserving any local suffixes, e.g. /witness-lab.
  next = next.replace(/td613-aperture\/v2\.7\.2/g, schema);
  next = next.replace(/td613-aperture\/v2\.9\.4/g, schema);
  next = next.replace(/\bv2\.7\.2\b/g, version);

  // Normalize active identity writers without rewriting lineage or deployed
  // receipt contracts that intentionally retain their original schema version.
  next = next.replace(/TD613 APERTURE v3\.[012]-alpha SOURCE DECLARATION/g, `TD613 APERTURE ${version} SOURCE DECLARATION`);
  next = next.replace(/TD613 Aperture v3\.[012]-alpha(?:\s*\(exp-rehab-r\d+\))?/g, `TD613 Aperture ${version}`);
  next = next.replace(/<title>TD613 Aperture[^<]*<\/title>/i, `<title>TD613 Aperture ${version}</title>`);
  next = next.replace(
    /((?:document\.title|(?:title|t|titles\[0\])\.textContent|document\.getElementsByTagName\(['"]title['"]\)\[0\]\.textContent)\s*=\s*['"]TD613 Aperture )v3\.[012]-alpha(['"])/g,
    `$1${version}$2`
  );
  next = next.replace(
    /(const\s+FIRMWARE\s*=\s*\{[\s\S]{0,180}?\bVERSION:\s*)["'][^"']+["']([\s\S]{0,120}?\bSCHEMA_VERSION:\s*)["'][^"']+["']/,
    `$1"${version}"$2"${schema}"`
  );
  next = next.replace(
    /(const\s+SOURCE_DECLARATION\s*=\s*Object\.freeze\(\s*\{[\s\S]{0,180}?\bversion:\s*)["'][^"']+["']([\s\S]{0,120}?\bschema:\s*)["'][^"']+["']/,
    `$1"${version}"$2"${schema}"`
  );

  next = next.split(/(\r?\n)/).map((line) => {
    const activeIdentityWriter = /(document\.title|mFirmwareVer|firmwareSpineVersion|(?:firmwareEl|firmwareVer|fw)\.textContent|schemaVersionReadout|(?:schemaEl|schemaRead|schema)\.textContent|dataset\.aperture(?:Version|Schema)|data-aperture-version|APERTURE_VERSION|APERTURE_SCHEMA_VERSION|FIRMWARE\.VERSION|FIRMWARE\.SCHEMA_VERSION|const\s+TITLE\s*=|--aperture-current-(?:version|schema)|(?:setMeta|ensureMeta)\(['"]aperture-(?:version|roots-version|compat-version|feature-version)|setText\(\s*['"](?:mFirmwareVer|schemaVersionReadout)['"])/.test(line);
    if (!activeIdentityWriter) return line;
    // Preserve frozen EORFD historical lineage constants verbatim.
    if (/const\s+APERTURE_(?:VERSION|SCHEMA)\s*=\s*['"](?:v2\.9\.4-eorfd-deep-static-audit|td613-aperture\/v3\.0-alpha)['"]/.test(line)) {
      return line;
    }
    let normalizedLine = line
      .replace(/v3\.0-alpha-anti-epistemicide-research-runtime/g, featureVersion)
      .replace(/v3\.2-alpha-typed-epistemic-deficit-and-stability-aware-widening-runtime/g, featureVersion)
      .replace(/td613-aperture\/v3\.[012]-alpha/g, schema)
      .replace(/v3\.2-alpha/g, version)
      .replace(/v3\.1-alpha/g, version)
      .replace(/v3\.0-alpha/g, version)
      .replace(/dataset\.apertureVersion\s*=\s*(?:VERSION|V\d+\.VERSION|CANONICAL\.apertureVersion)/g, `dataset.apertureVersion='${version}'`)
      .replace(/dataset\.apertureSchema\s*=\s*(?:SCHEMA|V\d+\.SCHEMA|CANONICAL\.apertureSchema)/g, `dataset.apertureSchema='${schema}'`);
    normalizedLine = normalizedLine.replace(
      /((?:setMeta|ensureMeta)\(['"]aperture-(version|roots-version|compat-version|feature-version)['"]\s*,\s*)[^)]+(\))/g,
      (_match, prefix, name, suffix) => `${prefix}'${name === 'feature-version' ? featureVersion : version}'${suffix}`
    );
    return normalizedLine;
  }).join('');

  // Repair EORFD T0 current-firmware ownership while preserving frozen historical
  // EORFD lineage constants (v2.9.4-eorfd-deep-static-audit / td613-aperture/v3.0-alpha).
  const beforeT0 = next;
  next = next.replace(
    /(<script id=["']apertureV2831EorfdDeepStaticAudit["'][^>]*>)([\s\S]*?)(<\/script>)/,
    (_m, open, body, close) => {
      const fixedBody = body
        .replace(/\bFIRMWARE\.VERSION\s*=\s*(?:APERTURE_VERSION|['"]v3\.[012]-alpha['"])\s*;/g, `FIRMWARE.VERSION = '${version}';`)
        .replace(/\bFIRMWARE\.SCHEMA_VERSION\s*=\s*(?:APERTURE_SCHEMA|['"]td613-aperture\/v3\.[012]-alpha['"])\s*;/g, `FIRMWARE.SCHEMA_VERSION = '${schema}';`);
      return `${open}${fixedBody}${close}`;
    }
  );
  if (next !== beforeT0) appliedTransforms.push('repaired_eorfd_t0_current_firmware_ownership');

  // The final stability guard owns current identity. Its constants are not
  // receipt-contract versions, so update them without touching frozen Phase
  // IV/V v3.0 receipt schemas elsewhere in the document.
  next = next.replace(
    /(<script id=["']apertureV3IdentityAndDrawerStabilityGuard["'][^>]*>[\s\S]*?\bconst VERSION\s*=\s*)["'][^"']+["']([\s\S]*?\bconst SCHEMA\s*=\s*)["'][^"']+["']/,
    `$1'${version}'$2'${schema}'`
  );
  next = next.replace(
    /\[0,\s*220,\s*900,\s*1800\]\.forEach\(delay\s*=>\s*setTimeout\(applyIdentity,\s*delay\)\);/,
    `requestAnimationFrame(applyIdentity);`
  );

  appliedTransforms.push(`normalized_active_identity_writers_to_${version}`);
  const outputSha256 = sha256(next);
  return {
    html: next,
    provenance: {
      schema: 'td613.aperture.sync-lane.normalization-provenance/v1',
      targetVersion: version,
      targetSchema: schema,
      targetFeatureVersion: featureVersion,
      inputSha256,
      outputSha256,
      byteIdentical: inputSha256 === outputSha256,
      stripStandaloneWrappers,
      ensureSitewidePreflight,
      appliedTransforms
    }
  };
}

export function updateApertureIndexHtml(html, metadata, token) {
  const version = metadata.version;
  let next = setMetaContent(html, 'aperture-version', version);
  next = next.replace(
    /(<iframe\b[^>]*\bid=["']td613ApertureTool["'][^>]*\bsrc=["']\.\/tool\.html\?v=)[^"']+(["'][^>]*>)/i,
    `$1${token}$2`
  );
  return next;
}

export function updateAssetVersionsJs(js, token) {
  return js.replace(/(\baperture:\s*['"])[^'"]+(['"])/, `$1${token}$2`);
}

export function updateApertureEngineJs(js, metadata) {
  const version = metadata.version;
  const schema = metadata.schema || `td613-aperture/${version}`;
  const featureVersion = metadata.featureVersion || version;
  return js
    .replace(/(TD613_APERTURE_VERSION\s*=\s*['"])[^'"]+(['"])/, `$1${version}$2`)
    .replace(/(TD613_APERTURE_SCHEMA\s*=\s*['"])[^'"]+(['"])/, `$1${schema}$2`)
    .replace(/(TD613_APERTURE_FEATURE_VERSION\s*=\s*['"])[^'"]+(['"])/, `$1${featureVersion}$2`);
}

export function releaseManifestFromMetadata(metadata, currentRelease = {}) {
  const version = metadata.version;
  const apertureSchema = metadata.schema || `td613-aperture/${version}`;
  const isV3Producer = /^v3\./.test(version);
  const inheritsV31Observatory = /^v3\.(?:[1-9]\d*)(?:-|$)/.test(version);
  const isV33OrNewer = /^v3\.(?:[3-9]|\d{2,})(?:-|$)/.test(version);
  const compatibilityReceiptVersion = isV3Producer ? 'v3.0-alpha' : version;
  const experimentDesignNext = isV33OrNewer ? {
    ...(currentRelease.experimentDesign || {}),
    status: currentRelease.experimentDesign?.status || 'IMPLEMENTED_VALIDATION_GATED',
    productionStatus: currentRelease.experimentDesign?.productionStatus || 'PRODUCTION_GATED',
    contractSchema: currentRelease.experimentDesign?.contractSchema || 'td613.aperture.v32-typed-epistemic-deficit/v0.1',
    receiptSchema: currentRelease.experimentDesign?.receiptSchema || 'td613.aperture.v32-typed-epistemic-deficit-receipt/v0.1',
    probeEvaluationSchema: 'td613.aperture.candidate-probe-evaluation/v0.2',
    deficitClasses: [
      'UNDECLARED_OPERATOR_GEOMETRY',
      'STRUCTURAL_RANK_DEFICIT',
      'NUMERICAL_STABILITY_DEFICIT',
      'NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT',
      'NOISE_GEOMETRY_INCOMPLETE',
      'INVALID_NOISE_GEOMETRY'
    ],
    dispositions: ['PROPOSE', 'ABSTAIN', 'REJECT', 'ASK_NOTHING'],
    covarianceSpaces: ['NONE', 'OBSERVATION_NOISE', 'LATENT_METRIC'],
    matrixRuntimeParity: true,
    explicitUncertaintyRequired: true,
    exploratoryResearchIncluded: false,
    classificationReplayStability: 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED',
    v32BaselineReplayStability: 'HELD_NOT_YET_WITNESSED',
    replayEnvelopeSchema: 'td613.aperture.replay-envelope-qualification/v0.1',
    diagnosticStabilityEqualsSelectionStability: false,
    scalarScore: false,
    automaticObservation: false,
    automaticExperimentExecution: false,
    promotionAuthority: false
  } : currentRelease.experimentDesign;

  return {
    ...currentRelease,
    schema: 'td613.aperture.release/v1',
    version,
    ...(isV33OrNewer ? {
      releaseDescriptor: metadata.releaseDescriptor || 'Aperture v3.3-alpha — Sequential Observation & Stability-Aware Reconstruction'
    } : {}),
    apertureSchema,
    featureVersion: metadata.featureVersion || version,
    doctrineKernelSchema: metadata.doctrineKernelSchema || `td613.aperture.doctrine-kernel/${version}`,
    domeBridgeSchema: `td613.aperture.reciprocal-receipt-bridge/${version}`,
    phase4BridgeContract: currentRelease.phase4BridgeContract || 'td613.phase4.reciprocal-bridge/v0.1',
    phase4ReadinessStatus: currentRelease.phase4ReadinessStatus || 'phase-4-active',
    phase4ProductionStatus: currentRelease.phase4ProductionStatus || 'IMPLEMENTED_PRODUCTION_DEMONSTRATED',
    domeDiagnosticReceiptSchema: `td613.aperture.diagnostic-receipt/${compatibilityReceiptVersion}`,
    flowCoreContextReceiptSchema: 'td613.flowcore.context-receipt/v0.1',
    legacyFlowCoreContextReceiptSchema: 'td613.flowcore.context-receipt/vNext',
    returnedContextAuditSchema: currentRelease.returnedContextAuditSchema || 'td613.aperture.returned-context-audit/v0.1',
    roundTripReceiptSchema: `td613.aperture.round-trip-receipt/${compatibilityReceiptVersion}`,
    bridgePosture: 'reciprocal_receipts_without_reciprocal_authority',
    ...(experimentDesignNext ? { experimentDesign: experimentDesignNext } : {}),
    compatibility: {
      ...(currentRelease.compatibility || {}),
      phase4ReceiptSchemaVersion: compatibilityReceiptVersion,
      v3ProducerMayEmitV30BridgeReceipts: isV3Producer,
      phase5RelationEnvelopeUnchanged: true
    },
    observatory: inheritsV31Observatory ? {
      status: currentRelease.observatory?.status || 'IMPLEMENTED_VALIDATION_GATED',
      productionStatus: currentRelease.observatory?.productionStatus || 'PRODUCTION_GATED',
      capabilityProfile: ['reciprocal-bridge', 'admissibility-tomography'],
      domeExperimentSchema: currentRelease.observatory?.domeExperimentSchema || 'td613.dome-world.experiment-run/v0.2',
      flowCoreContextSeriesSchema: currentRelease.observatory?.flowCoreContextSeriesSchema || 'td613.flowcore.context-series/v0.2',
      instrumentAdapterReceiptSchema: currentRelease.observatory?.instrumentAdapterReceiptSchema || 'td613.aperture.instrument-adapter-receipt/v0.2',
      tomographyReceiptSchema: currentRelease.observatory?.tomographyReceiptSchema || 'td613.aperture.admissibility-tomography-receipt/v0.2',
      tomographyReplaySchema: currentRelease.observatory?.tomographyReplaySchema || 'td613.aperture.tomography-replay/v0.2',
      evidenceRecord: {
        fields: ['source_status', 'evidence_basis', 'observations', 'missingness', 'alternatives', 'open_questions', 'operator_notes', 'closure'],
        researchNotes: {
          default: 'OFF',
          humanOperated: true,
          modelContextInjection: false
        },
        legacyLimitingVocabularyCurrent: false
      }
    } : currentRelease.observatory,
    ash: inheritsV31Observatory ? {
      version: currentRelease.ash?.version || 'v1.0-alpha',
      phase: currentRelease.ash?.phase || 'ASH_KEEP_CASE_MAP_RUNTIME',
      status: currentRelease.ash?.status || 'IMPLEMENTED_VALIDATION_GATED',
      productionStatus: currentRelease.ash?.productionStatus || 'PRODUCTION_GATED',
      experimentCustodySchema: currentRelease.ash?.experimentCustodySchema || 'td613.ash.experiment-custody-manifest/v0.2',
      snapshotBatchSchema: currentRelease.ash?.snapshotBatchSchema || 'td613.ash.snapshot-batch-receipt/v0.2',
      tomographyResultCustodySchema: currentRelease.ash?.tomographyResultCustodySchema || 'td613.ash.tomography-result-custody/v0.2',
      derivativeEligibilitySchema: currentRelease.ash?.derivativeEligibilitySchema || 'td613.ash.derivative-eligibility-receipt/v0.2',
      automaticCinder: false,
      transport: false
    } : currentRelease.ash,
    domeWorld: {
      ...(currentRelease.domeWorld || {}),
      version: inheritsV31Observatory ? (currentRelease.domeWorld?.version || 'v0.7.0-alpha') : (currentRelease.domeWorld?.version || 'v0.5.0'),
      schema: inheritsV31Observatory ? (currentRelease.domeWorld?.schema || 'td613.dome-world/v0.7.0-alpha') : (currentRelease.domeWorld?.schema || 'td613.dome-world/v0.5.0'),
      exactReceiptSchema: currentRelease.domeWorld?.exactReceiptSchema || 'td613.dome-world.exact-receipt/v0.4.3'
    },
    observedRegime: 'PRCS-A',
    eorfd: {
      operationalState: 'interface_context',
      claimAuthority: 'design_signal',
      targetOperationalState: 'verified_runtime_installation'
    }
  };
}

export async function writeStage(candidatePath, options = {}) {
  const lane = resolveLanePaths(options.repoRoot || REPO_ROOT);
  const candidate = await readHtmlArtifact(candidatePath);
  const repo = await readHtmlArtifact(lane.toolPath);
  const comparison = summarizeComparison(candidate, repo);
  const now = new Date().toISOString();
  const manifest = {
    schema: 'td613.aperture.sync-lane.stage/v2',
    stagedAt: now,
    mutatesLiveRepo: false,
    originalPath: candidate.path,
    stagedPath: lane.stagedHtmlPath,
    binding: {
      candidateSha256: candidate.sha256,
      repoBaselineSha256: repo.sha256,
      repoBaselineVersion: repo.metadata.version,
      candidateVersion: candidate.metadata.version,
      candidateExperimental: Boolean(candidate.metadata.experimental)
    },
    candidate: summarizeArtifact(candidate),
    repo: summarizeArtifact(repo),
    comparison
  };

  await fs.mkdir(lane.stagingDir, { recursive: true });
  await fs.copyFile(candidate.path, lane.stagedHtmlPath);
  await writeJson(lane.stagedManifestPath, manifest);
  await writeText(lane.stagedReportPath, formatMarkdownReport('Aperture Stage Report', manifest));
  return manifest;
}

export async function readStageManifest(options = {}) {
  const lane = resolveLanePaths(options.repoRoot || REPO_ROOT);
  if (!(await fileExists(lane.stagedManifestPath)) || !(await fileExists(lane.stagedHtmlPath))) {
    throw new Error('No staged Aperture candidate found. Run: npm run aperture:stage -- "<path-to-Aperture_vX_Y-alpha.html>"');
  }
  return JSON.parse(await readText(lane.stagedManifestPath));
}

export async function promoteStagedCandidate(options = {}) {
  const lane = resolveLanePaths(options.repoRoot || REPO_ROOT);
  const manifest = await readStageManifest({ repoRoot: lane.repoRoot });
  const manifestText = await readText(lane.stagedManifestPath);
  const manifestSha256 = sha256(manifestText);
  const candidate = await readHtmlArtifact(lane.stagedHtmlPath);
  const repoBefore = await readHtmlArtifact(lane.toolPath);

  const expectedStagedSha = manifest?.binding?.candidateSha256 || manifest?.candidate?.sha256;
  const expectedRepoBaselineSha = manifest?.binding?.repoBaselineSha256 || manifest?.repo?.sha256;
  if (!expectedStagedSha || !expectedRepoBaselineSha || !manifest?.stagedAt) {
    const err = new Error('STAGED_MANIFEST_INVALID: staged manifest is missing required digest bindings; re-stage before promotion.');
    err.code = 'STAGED_MANIFEST_INVALID';
    throw err;
  }
  if (candidate.sha256 !== expectedStagedSha) {
    const err = new Error(`STAGED_CANDIDATE_DIGEST_MISMATCH: .aperture-staging/candidate.html (${candidate.sha256}) no longer matches staged manifest (${expectedStagedSha}). Re-stage and review before promotion.`);
    err.code = 'STAGED_CANDIDATE_DIGEST_MISMATCH';
    throw err;
  }
  if (options.expectedCandidateSha256 && candidate.sha256 !== options.expectedCandidateSha256) {
    const err = new Error(`EXPECTED_CANDIDATE_SHA_MISMATCH: staged candidate (${candidate.sha256}) does not match explicit expectedCandidateSha256 (${options.expectedCandidateSha256}).`);
    err.code = 'EXPECTED_CANDIDATE_SHA_MISMATCH';
    throw err;
  }
  if (repoBefore.sha256 !== expectedRepoBaselineSha) {
    const err = new Error(`INTERVENING_REPO_BASELINE_DRIFT: app/aperture/tool.html (${repoBefore.sha256}) changed after staging baseline (${expectedRepoBaselineSha}). Re-stage against current repo baseline before promotion.`);
    err.code = 'INTERVENING_REPO_BASELINE_DRIFT';
    throw err;
  }
  if (options.expectedRepoSha256 && repoBefore.sha256 !== options.expectedRepoSha256) {
    const err = new Error(`EXPECTED_REPO_SHA_MISMATCH: repo baseline (${repoBefore.sha256}) does not match explicit expectedRepoSha256 (${options.expectedRepoSha256}).`);
    err.code = 'EXPECTED_REPO_SHA_MISMATCH';
    throw err;
  }
  if (candidate.metadata.experimental && !options.allowExperimentalPromotion) {
    const err = new Error(`EXPERIMENTAL_CANDIDATE_REQUIRES_CANONICAL_PACKAGING: staged candidate carries experimental marker "${candidate.metadata.experimentalMarker}". Package a canonical release candidate before promoting into app/aperture/tool.html.`);
    err.code = 'EXPERIMENTAL_CANDIDATE_REQUIRES_CANONICAL_PACKAGING';
    throw err;
  }

  const token = options.cacheToken || currentCacheToken();
  const repoHadPreflight = repoBefore.metadata.wrappers?.hasSitewideResetPreflight === true;
  const normalized = normalizeApertureForRepoWithProvenance(candidate.html, candidate.metadata, {
    stripStandaloneWrappers: options.stripStandaloneWrappers !== false,
    ensureSitewidePreflight: options.ensureSitewidePreflight !== undefined
      ? Boolean(options.ensureSitewidePreflight)
      : repoHadPreflight
  });
  const normalizedHtml = normalized.html;
  const normalizedMetadata = extractApertureMetadata(normalizedHtml, lane.toolPath);

  await fs.mkdir(lane.stagingDir, { recursive: true });
  await writeText(path.join(lane.stagingDir, 'tool.before-promote.html'), repoBefore.html);
  await writeText(lane.toolPath, normalizedHtml);
  await writeText(lane.indexPath, updateApertureIndexHtml(await readText(lane.indexPath), normalizedMetadata, token));
  await writeText(lane.assetVersionsPath, updateAssetVersionsJs(await readText(lane.assetVersionsPath), token));
  await writeText(lane.enginePath, updateApertureEngineJs(await readText(lane.enginePath), normalizedMetadata));
  const currentRelease = await fileExists(lane.releasePath)
    ? JSON.parse(await readText(lane.releasePath))
    : {};
  await writeJson(lane.releasePath, releaseManifestFromMetadata(normalizedMetadata, currentRelease));

  const promoted = await readHtmlArtifact(lane.toolPath);
  const promotion = {
    ...manifest,
    schema: 'td613.aperture.sync-lane.promotion/v2',
    promotedAt: new Date().toISOString(),
    cacheToken: token,
    verifiedBindings: {
      stagedManifestSha256: manifestSha256,
      candidateSha256Verified: candidate.sha256,
      repoBaselineSha256Verified: repoBefore.sha256,
      promotedToolSha256: promoted.sha256
    },
    normalizationProvenance: normalized.provenance,
    repoBefore: summarizeArtifact(repoBefore),
    repoAfter: summarizeArtifact(promoted),
    normalizedMetadata
  };
  await writeJson(path.join(lane.stagingDir, 'promotion.json'), promotion);
  await writeText(path.join(lane.stagingDir, 'promotion.md'), formatMarkdownReport('Aperture Promotion Report', promotion));
  return promotion;
}

/**
 * Canonical repository-to-standalone composition and Downloads export pathway
 * shared by scripts/aperture-export-downloads.mjs and programmatic callers.
 */
export async function exportRepoApertureToDownloads(outputDirOrOptions = defaultDownloadsDir()) {
  const opts = typeof outputDirOrOptions === 'string'
    ? { outputDir: outputDirOrOptions }
    : (outputDirOrOptions || {});
  const outputDir = opts.outputDir || defaultDownloadsDir();
  const lane = resolveLanePaths(opts.repoRoot || REPO_ROOT);
  const writeCanonicalAlias = opts.writeCanonicalAlias !== false;
  const overwriteVersioned = Boolean(opts.overwriteVersioned);
  const stripSitewidePreflight = opts.stripSitewidePreflight !== false;

  const repo = await readHtmlArtifact(lane.toolPath);
  const surfaceModuleSource = await readText(lane.pedagogueSurfacePath);
  const discovery = JSON.parse(await readText(lane.counterToolDiscoveryPath));
  const packagedHtml = composeShareableApertureHtml({
    coreHtml: repo.html,
    surfaceModuleSource,
    discovery,
    stripSitewidePreflight
  });
  const packagedSha256 = sha256(packagedHtml);

  const version = repo.metadata.version || 'unversioned';
  const safeVersion = version.replace(/\./g, '_');
  const versionedPath = path.join(outputDir, `Aperture_${safeVersion}.html`);
  const canonicalPath = path.join(outputDir, 'Aperture.html');
  const manifestPath = path.join(outputDir, `Aperture_${safeVersion}.manifest.json`);

  await fs.mkdir(outputDir, { recursive: true });

  if (await fileExists(versionedPath)) {
    const existingSha = sha256(await fs.readFile(versionedPath));
    if (existingSha !== packagedSha256 && !overwriteVersioned) {
      const err = new Error(
        `EXISTING_VERSIONED_ARTIFACT_PROTECTED: ${path.basename(versionedPath)} already exists with different digest (${existingSha}). Pass overwriteVersioned: true or use a new output directory to preserve immutable Downloads artifacts.`
      );
      err.code = 'EXISTING_VERSIONED_ARTIFACT_PROTECTED';
      throw err;
    }
  }

  const outputs = [versionedPath];
  await writeText(versionedPath, packagedHtml);
  if (writeCanonicalAlias) {
    await writeText(canonicalPath, packagedHtml);
    outputs.unshift(canonicalPath);
  }

  const manifest = {
    schema: 'td613.aperture.sync-lane.export/v2',
    exportedAt: new Date().toISOString(),
    source: lane.toolPath,
    outputs,
    artifact: summarizeArtifact(repo),
    packaged: {
      bytes: Buffer.byteLength(packagedHtml),
      sha256: packagedSha256,
      sourceRepoSha256: repo.sha256,
      pedagogueSurface: APERTURE_PEDAGOGUE_PACKAGE.schema,
      counterToolDiscovery: discovery.schema,
      stripSitewidePreflight,
      singleFile: true,
      externalRuntimeDependency: false
    }
  };

  await writeJson(manifestPath, manifest);
  return manifest;
}

/**
 * Audits the complete Aperture synchronization footprint across core promotion targets,
 * derived release synchronization outputs, composition manifests, and browser diagnostics.
 * Detects partially completed promotions or interrupted synchronization runs fail-closed.
 */
export async function auditApertureReleaseSynchronization({
  repoRoot = REPO_ROOT,
  requireOptionalArtifacts = true
} = {}) {
  const lane = resolveLanePaths(repoRoot);
  const tool = await readHtmlArtifact(lane.toolPath);
  const expectedVersion = tool.metadata.version;
  const expectedSchema = tool.metadata.schema;
  const expectedFeature = tool.metadata.featureVersion;
  const findings = [];
  const checked = [];

  const recordFinding = (code, relativePath, detail, recovery) => {
    findings.push({ code, path: relativePath, detail, recovery });
  };

  if (!expectedVersion) {
    recordFinding('TOOL_VERSION_MISSING', 'app/aperture/tool.html', 'Could not extract Aperture version.', 'Inspect app/aperture/tool.html metadata.');
  }

  // 1. Core 5 promotion targets
  const index = await readHtmlArtifact(lane.indexPath);
  checked.push('app/aperture/index.html');
  if (index.metadata.version !== expectedVersion) {
    recordFinding('PARTIAL_PROMOTION_INDEX_VERSION_DRIFT', 'app/aperture/index.html', `Expected ${expectedVersion}, found ${index.metadata.version}.`, 'Re-run aperture:promote-staged or restore from .aperture-staging/tool.before-promote.html.');
  }
  const assetVersions = await readText(lane.assetVersionsPath);
  checked.push('app/asset-versions.js');
  const assetToken = assetVersions.match(/\baperture:\s*['"]([^'"]+)['"]/)?.[1] || null;
  if (!index.metadata.cacheToken || assetToken !== index.metadata.cacheToken) {
    recordFinding('PARTIAL_PROMOTION_CACHE_TOKEN_DRIFT', 'app/asset-versions.js', `index token ${index.metadata.cacheToken} !== asset-versions token ${assetToken}.`, 'Align app/aperture/index.html and app/asset-versions.js tokens.');
  }
  const release = JSON.parse(await readText(lane.releasePath));
  checked.push('app/aperture/release.json');
  if (release.version !== expectedVersion || release.apertureSchema !== expectedSchema || release.featureVersion !== expectedFeature) {
    recordFinding('PARTIAL_PROMOTION_RELEASE_JSON_DRIFT', 'app/aperture/release.json', `release.json (${release.version}) !== tool.html (${expectedVersion}).`, 'Complete promotion and run npm run sync:aperture-release.');
  }
  const engineJs = await readText(lane.enginePath);
  checked.push('app/engine/td613-aperture.js');
  const engineVersion = engineJs.match(/TD613_APERTURE_VERSION\s*=\s*['"]([^'"]+)['"]/)?.[1] || null;
  const engineSchema = engineJs.match(/TD613_APERTURE_SCHEMA\s*=\s*['"]([^'"]+)['"]/)?.[1] || null;
  const engineFeature = engineJs.match(/TD613_APERTURE_FEATURE_VERSION\s*=\s*['"]([^'"]+)['"]/)?.[1] || null;
  if (engineVersion !== expectedVersion || engineSchema !== expectedSchema || engineFeature !== expectedFeature) {
    recordFinding('PARTIAL_PROMOTION_ENGINE_DRIFT', 'app/engine/td613-aperture.js', `td613-aperture.js (${engineVersion}) !== tool.html (${expectedVersion}).`, 'Run npm run sync:aperture-release.');
  }

  // 2. Derived sync:aperture-release targets
  const derivedChecks = [
    {
      rel: 'app/aperture/release.js',
      code: 'INCOMPLETE_RELEASE_SYNC_RELEASE_JS',
      recovery: 'Run npm run sync:aperture-release.',
      verify: (text) => text.includes(`"version": "${expectedVersion}"`) && text.includes(`"apertureSchema": "${expectedSchema}"`)
    },
    {
      rel: 'packages/dome_world_exact/release.py',
      code: 'INCOMPLETE_RELEASE_SYNC_RELEASE_PY',
      recovery: 'Run npm run sync:aperture-release.',
      verify: (text) => text.includes(`APERTURE_VERSION = "${expectedVersion}"`) && text.includes(`APERTURE_SCHEMA = "${expectedSchema}"`)
    },
    {
      rel: 'tests/fixtures/aperture-release.json',
      code: 'INCOMPLETE_RELEASE_SYNC_FIXTURE',
      recovery: 'Run npm run sync:aperture-release.',
      verify: (text) => {
        const parsed = JSON.parse(text);
        return parsed.version === expectedVersion && parsed.apertureSchema === expectedSchema && parsed.featureVersion === expectedFeature;
      }
    },
    {
      rel: 'app/browser-engine.js',
      code: 'INCOMPLETE_RELEASE_SYNC_BROWSER_ENGINE',
      recovery: 'Run npm run sync:aperture-release (or npm run sync:browser-engine).',
      verify: (text) => text.includes(`TD613_APERTURE_VERSION = '${expectedVersion}'`) && text.includes(`TD613_APERTURE_SCHEMA = '${expectedSchema}'`)
    },
    // 3. Composition surface targets
    {
      rel: 'app/aperture/composition.json',
      code: 'INCOMPLETE_COMPOSITION_JSON_MIGRATION',
      recovery: 'Update app/aperture/composition.json to match promoted Aperture version/schema.',
      verify: (text) => {
        const parsed = JSON.parse(text);
        return parsed.aperture_version === expectedVersion && parsed.aperture_schema === expectedSchema;
      }
    },
    {
      rel: 'app/aperture/composition.schema.json',
      code: 'INCOMPLETE_COMPOSITION_SCHEMA_MIGRATION',
      recovery: 'Update app/aperture/composition.schema.json version/schema consts.',
      verify: (text) => {
        const parsed = JSON.parse(text);
        return parsed?.properties?.aperture_version?.const === expectedVersion && parsed?.properties?.aperture_schema?.const === expectedSchema;
      }
    },
    {
      rel: 'app/engine/aperture-composition.js',
      code: 'INCOMPLETE_COMPOSITION_ENGINE_MIGRATION',
      recovery: 'Update app/engine/aperture-composition.js version/schema checks.',
      verify: (text) => text.includes(`aperture_version: '${expectedVersion}'`) && text.includes(`aperture_schema: '${expectedSchema}'`)
    },
    // 4. Browser diagnostics targets
    {
      rel: 'scripts/lib/annex-diagnostics.mjs',
      code: 'INCOMPLETE_DIAGNOSTICS_SPEC_MIGRATION',
      recovery: 'Update scripts/lib/annex-diagnostics.mjs and run npm run sync:browser-diagnostics.',
      verify: (text) => text.includes(`expectedVersion: '${expectedVersion}'`)
    },
    {
      rel: 'app/browser-diagnostics.js',
      code: 'INCOMPLETE_BROWSER_DIAGNOSTICS_SYNC',
      recovery: 'Run npm run sync:browser-diagnostics.',
      verify: (text) => text.includes(`"expected": "${expectedVersion}"`) && text.includes(`"expected": "TD613 Aperture + ${expectedVersion}"`)
    }
  ];

  for (const item of derivedChecks) {
    const abs = path.join(lane.repoRoot, item.rel);
    const exists = await fileExists(abs);
    if (!exists) {
      if (requireOptionalArtifacts) {
        recordFinding(item.code, item.rel, `Required synchronized artifact missing: ${item.rel}`, item.recovery);
      }
      continue;
    }
    checked.push(item.rel);
    const content = await readText(abs);
    let ok = false;
    try {
      ok = Boolean(item.verify(content));
    } catch {
      ok = false;
    }
    if (!ok) {
      recordFinding(item.code, item.rel, `${item.rel} is out of sync with promoted app/aperture/tool.html (${expectedVersion}).`, item.recovery);
    }
  }

  return {
    schema: 'td613.aperture.sync-lane.completeness-audit/v1',
    status: findings.length === 0 ? 'COMPLETE_SYNCHRONIZED' : 'PARTIAL_OR_INTERRUPTED_SYNCHRONIZATION',
    ok: findings.length === 0,
    expected: {
      version: expectedVersion,
      schema: expectedSchema,
      featureVersion: expectedFeature,
      toolSha256: tool.sha256
    },
    checkedCount: checked.length,
    checkedPaths: checked,
    findings
  };
}

/**
 * Governed discovery of Aperture standalone HTML files in Downloads (or any target dir).
 * Preserves version identity, experimental lineage, digest, canonical status, and mtime separately.
 * Never lets filesystem modification time alone confer canonical authority.
 */
export async function discoverDownloadsApertures(dir = defaultDownloadsDir()) {
  if (!(await fileExists(dir))) return [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const discovered = [];
  for (const entry of entries) {
    if (!entry.isFile() || !DOWNLOADS_APERTURE_FILENAME_RE.test(entry.name)) continue;
    const filePath = path.join(dir, entry.name);
    const stat = await fs.stat(filePath);
    const artifact = await readHtmlArtifact(filePath);
    const isCanonicalAlias = /^Aperture\.html$/i.test(entry.name);
    const experimental = Boolean(artifact.metadata.experimental);
    discovered.push({
      filePath,
      filename: entry.name,
      bytes: artifact.bytes,
      sha256: artifact.sha256,
      mtimeMs: stat.mtimeMs,
      mtimeIso: new Date(stat.mtimeMs).toISOString(),
      version: artifact.metadata.version,
      schema: artifact.metadata.schema,
      featureVersion: artifact.metadata.featureVersion,
      experimental,
      experimentalMarker: artifact.metadata.experimentalMarker,
      isCanonicalAlias,
      canonicalCandidate: !experimental && !isCanonicalAlias && Boolean(artifact.metadata.version)
    });
  }
  discovered.sort((a, b) => {
    // 1. Canonical non-experimental releases before experimental editions
    if (a.experimental !== b.experimental) return a.experimental ? 1 : -1;
    // 2. Semantic version descending
    const vOrd = compareVersions(b.version, a.version);
    if (vOrd !== null && vOrd !== 0) return vOrd;
    // 3. Explicit versioned filename before generic Aperture.html alias
    if (a.isCanonicalAlias !== b.isCanonicalAlias) return a.isCanonicalAlias ? 1 : -1;
    // 4. Deterministic filename tiebreak (mtime reported for inspection, never authoritative!)
    return a.filename.localeCompare(b.filename);
  });
  return discovered;
}

export async function selectDownloadsAperture({
  dir = defaultDownloadsDir(),
  explicitPath = '',
  includeExperimental = false
} = {}) {
  const normalizedExplicit = normalizeCliPath(explicitPath || '');
  if (normalizedExplicit) {
    const artifact = await readHtmlArtifact(normalizedExplicit);
    return {
      mode: 'EXPLICIT_PATH',
      selectedPath: artifact.path,
      ambiguous: false,
      selected: summarizeArtifact(artifact),
      candidates: []
    };
  }
  const all = await discoverDownloadsApertures(dir);
  const eligible = includeExperimental ? all : all.filter((item) => !item.experimental);
  if (eligible.length === 0) {
    return {
      mode: 'GOVERNED_DISCOVERY_EMPTY',
      selectedPath: null,
      ambiguous: false,
      selected: null,
      candidates: all
    };
  }
  const top = eligible[0];
  const distinctTopDigests = new Set(
    eligible
      .filter((item) => item.version === top.version && item.experimental === top.experimental)
      .map((item) => item.sha256)
  );
  const ambiguous = distinctTopDigests.size > 1;
  return {
    mode: ambiguous ? 'GOVERNED_DISCOVERY_AMBIGUOUS' : 'GOVERNED_DISCOVERY_SELECTED',
    selectedPath: ambiguous ? null : top.filePath,
    ambiguous,
    selected: ambiguous ? null : top,
    candidates: all
  };
}

export async function findDefaultDownloadsAperture(options = {}) {
  const dir = typeof options === 'string' ? options : (options.dir || defaultDownloadsDir());
  const includeExperimental = typeof options === 'object' ? Boolean(options.includeExperimental) : false;
  const selection = await selectDownloadsAperture({ dir, includeExperimental });
  return selection.selectedPath;
}

export function defaultDownloadsDir() {
  return path.join(os.homedir(), 'Downloads');
}

export function formatMarkdownReport(title, data) {
  return [
    `# ${title}`,
    '',
    `Generated: ${new Date().toISOString()}`,
    '',
    '```json',
    JSON.stringify(data, null, 2),
    '```',
    ''
  ].join('\n');
}

export async function writeJson(filePath, value) {
  await writeText(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

export function summarizeArtifact(artifact) {
  return {
    path: artifact.path,
    bytes: artifact.bytes,
    lines: artifact.lines,
    sha256: artifact.sha256,
    version: artifact.metadata.version,
    schema: artifact.metadata.schema,
    featureVersion: artifact.metadata.featureVersion,
    releaseDescriptor: artifact.metadata.releaseDescriptor || null,
    experimental: Boolean(artifact.metadata.experimental),
    experimentalMarker: artifact.metadata.experimentalMarker || null,
    doctrineKernelSchema: artifact.metadata.doctrineKernelSchema,
    wrappers: artifact.metadata.wrappers || null,
    mojibakeSignals: artifact.metadata.mojibakeSignals,
    duplicateIdCount: artifact.metadata.duplicateIds.length,
    blocks: artifact.metadata.blocks,
    globals: artifact.metadata.globals
  };
}

function comparisonRecommendation(status) {
  if (status === 'candidate-newer') return 'Stage and qualify the candidate before promoting it into the repo.';
  if (status === 'same-version-experimental-successor') return 'Experimental rehabilitation build on the installed version; inspect diff and package a canonical release candidate before promoting.';
  if (status === 'repo-newer') return 'Export the repo-approved Aperture to Downloads if the local operator copy is stale.';
  if (status === 'byte-identical') return 'No import or export is needed.';
  if (status === 'same-version-different-content') return 'Inspect the diff; same-version drift should be staged or exported deliberately.';
  return 'Inspect metadata before choosing import or export.';
}

function parseVersion(version) {
  const match = String(version || '').match(/^v(\d+(?:\.\d+){1,3})/);
  return match ? match[1].split('.').map((part) => Number(part)) : null;
}

function firstVersion(html) {
  return firstMatch(html, /\bv\d+(?:\.\d+){1,3}(?:-[A-Za-z0-9_.]+)?\b/);
}

function firstMeta(html, name) {
  const tags = [...html.matchAll(/<meta\b[^>]*>/gi)].map((match) => match[0]);
  for (const tag of tags) {
    const metaName = firstMatch(tag, /\bname=["']([^"']+)["']/i);
    if (metaName !== name) continue;
    const raw = firstMatch(tag, /\bcontent=["']([^"']*)["']/i);
    return raw == null ? null : raw.replaceAll('&amp;', '&');
  }
  return null;
}

function firstMatch(html, pattern) {
  const match = html.match(pattern);
  return match ? match[1] || match[0] : null;
}

function hasId(html, id) {
  return new RegExp(`\\bid=["']${escapeRegex(id)}["']`).test(html);
}

function setMetaContent(html, name, content) {
  if (!content) return html;
  const tagPattern = /<meta\b[^>]*>/gi;
  return html.replace(tagPattern, (tag) => {
    const metaName = firstMatch(tag, /\bname=["']([^"']+)["']/i);
    if (metaName !== name) return tag;
    if (/\bcontent=["'][^"']*["']/i.test(tag)) {
      return tag.replace(/(\bcontent=["'])[^"']*(["'])/i, `$1${content}$2`);
    }
    return tag.replace(/\/?>$/, (ending) => ` content="${content}"${ending}`);
  });
}

function countMatches(text, pattern) {
  return [...text.matchAll(pattern)].length;
}

function countBy(values) {
  return values.reduce((acc, value) => {
    acc[value] = (acc[value] || 0) + 1;
    return acc;
  }, {});
}

function findDuplicateDomIds(html) {
  const ids = [];
  const stack = [parse(html)];
  while (stack.length) {
    const node = stack.pop();
    const id = node?.attrs?.find((attribute) => attribute.name === 'id')?.value;
    if (id) ids.push(id);
    if (Array.isArray(node?.childNodes)) stack.push(...node.childNodes);
    if (node?.content) stack.push(node.content);
  }
  return Object.entries(countBy(ids))
    .filter(([, count]) => count > 1)
    .map(([id, count]) => ({ id, count }));
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
