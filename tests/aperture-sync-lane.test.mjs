import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  auditApertureReleaseSynchronization,
  compareVersions,
  discoverDownloadsApertures,
  exportRepoApertureToDownloads,
  extractApertureMetadata,
  normalizeApertureForRepo,
  normalizeApertureForRepoWithProvenance,
  promoteStagedCandidate,
  releaseManifestFromMetadata,
  selectDownloadsAperture,
  updateApertureIndexHtml,
  writeStage
} from '../scripts/lib/aperture-sync-lane.mjs';

const candidateHtml = `<!DOCTYPE html>
<html>
<head>
<meta name="aperture-version" content="v2.9.3-claim-ceiling">
<meta name="aperture-roots-version" content="v2.9.3">
<meta name="hcc-version" content="v2.7.2">
<meta name="aperture-compat-version" content="v2.8.6">
<meta name="aperture-doctrine-kernel" content="td613.aperture.doctrine-kernel/v2.9.3">
<title>TD613 Aperture - v2.9.3</title>
<script type="application/json" id="apertureDoctrineKernel">{}</script>
<script type="application/json" id="apertureSpineTransition">{}</script>
</head>
<body data-hcc-version="v2.7.2" data-aperture-version="v2.9.3-claim-ceiling">
<script>
const SOURCE_DECLARATION = Object.freeze({ version: "v2.9.3", schema: "td613-aperture/v2.9.3" });
window.APERTURE_GATEWAY_EMBED = {};
</script>
</body>
</html>`;

const metadata = extractApertureMetadata(candidateHtml, 'candidate.html');
assert.equal(metadata.version, 'v2.9.3');
assert.equal(metadata.schema, 'td613-aperture/v2.9.3');
assert.equal(metadata.featureVersion, 'v2.9.3-claim-ceiling');
assert.equal(metadata.blocks.doctrineKernel, true);
assert.equal(metadata.blocks.spineTransition, true);
assert.equal(metadata.globals.gatewayEmbed, true);

assert.equal(compareVersions('v2.9.3', 'v2.9.2'), 1);
assert.equal(compareVersions('v2.9.2', 'v2.9.2'), 0);
assert.equal(compareVersions('v2.9.2', 'v2.9.3'), -1);
assert.equal(compareVersions('v3.1-alpha', 'v3.0-alpha'), 1);

const normalized = normalizeApertureForRepo(candidateHtml, metadata);
assert.match(normalized, /name="hcc-version" content="v2\.9\.3"/);
assert.match(normalized, /name="aperture-compat-version" content="v2\.9\.3"/);
assert.match(normalized, /data-hcc-version="v2\.9\.3"/);
assert.doesNotMatch(normalized, /v2\.7\.2/);

const indexHtml = '<meta name="aperture-version" content="v2.9.2"><iframe id="td613ApertureTool" src="./tool.html?v=202606211930" title="TD613 Aperture"></iframe>';
const nextIndex = updateApertureIndexHtml(indexHtml, metadata, '202606221111');
assert.match(nextIndex, /content="v2\.9\.3"/);
assert.match(nextIndex, /tool\.html\?v=202606221111/);

const release = releaseManifestFromMetadata(metadata);
assert.equal(release.domeBridgeSchema, 'td613.aperture.reciprocal-receipt-bridge/v2.9.3');
assert.equal(release.domeDiagnosticReceiptSchema, 'td613.aperture.diagnostic-receipt/v2.9.3');
assert.equal(release.flowCoreContextReceiptSchema, 'td613.flowcore.context-receipt/v0.1');
assert.equal(release.legacyFlowCoreContextReceiptSchema, 'td613.flowcore.context-receipt/vNext');
assert.equal(release.roundTripReceiptSchema, 'td613.aperture.round-trip-receipt/v2.9.3');
assert.equal(release.bridgePosture, 'reciprocal_receipts_without_reciprocal_authority');

const v31Release = releaseManifestFromMetadata({
  version: 'v3.1-alpha',
  schema: 'td613-aperture/v3.1-alpha',
  featureVersion: 'v3.1-alpha-admissibility-tomography-registry-dynamics-runtime',
  doctrineKernelSchema: 'td613.aperture.doctrine-kernel/v2.9.4'
}, {
  phase5Status: 'IMPLEMENTED_PRODUCTION_DEMONSTRATED',
  phase5ProductionStatus: 'PRODUCTION_DEMONSTRATED'
});
assert.equal(v31Release.domeDiagnosticReceiptSchema, 'td613.aperture.diagnostic-receipt/v3.0-alpha');
assert.equal(v31Release.roundTripReceiptSchema, 'td613.aperture.round-trip-receipt/v3.0-alpha');
assert.equal(v31Release.phase5Status, 'IMPLEMENTED_PRODUCTION_DEMONSTRATED');
assert.equal(v31Release.observatory.tomographyReceiptSchema, 'td613.aperture.admissibility-tomography-receipt/v0.2');
assert.deepEqual(v31Release.observatory.evidenceRecord.fields, ['source_status', 'evidence_basis', 'observations', 'missingness', 'alternatives', 'open_questions', 'operator_notes', 'closure']);
assert.deepEqual(v31Release.observatory.evidenceRecord.researchNotes, { default: 'OFF', humanOperated: true, modelContextInjection: false });
assert.equal(Object.hasOwn(v31Release.observatory, 'scopeBoundary'), false);
assert.equal(v31Release.ash.phase, 'ASH_KEEP_CASE_MAP_RUNTIME');

const staleWriterFixture = `<html><head>
<meta name="aperture-version" content="v3.1-alpha">
<meta name="aperture-feature-version" content="v3.1-alpha-admissibility-tomography-registry-dynamics-runtime">
<title>TD613 Aperture v3.1-alpha</title></head><body data-aperture-version="v3.1-alpha"><script>
const FROZEN_RECEIPT = 'td613.aperture.diagnostic-receipt/v3.0-alpha';
function setVersion(){
  document.body.setAttribute('data-aperture-version', 'v3.0-alpha');
  document.documentElement.dataset.apertureSchema = V26.SCHEMA;
  ensureMeta('aperture-version', 'v3.0-alpha');
  setMeta('aperture-feature-version', 'v3.0-alpha-anti-epistemicide-research-runtime');
}
</script><script id="apertureV3IdentityAndDrawerStabilityGuard">
const VERSION = 'v3.0-alpha';
const SCHEMA = 'td613-aperture/v3.0-alpha';
const TITLE = 'TD613 Aperture v3.0-alpha';
[0, 220, 900, 1800].forEach(delay => setTimeout(applyIdentity, delay));
</script></body></html>`;
const normalizedWriters = normalizeApertureForRepo(staleWriterFixture, {
  version: 'v3.1-alpha',
  schema: 'td613-aperture/v3.1-alpha',
  featureVersion: 'v3.1-alpha-admissibility-tomography-registry-dynamics-runtime'
});
assert.doesNotMatch(normalizedWriters, /data-aperture-version[^\n]*v3\.0-alpha/);
assert.doesNotMatch(normalizedWriters, /dataset\.apertureSchema\s*=\s*V26\.SCHEMA/);
assert.doesNotMatch(normalizedWriters, /(?:setMeta|ensureMeta)\(['"]aperture-(?:version|feature-version)[^\n]*v3\.0-alpha/);
assert.doesNotMatch(normalizedWriters, /\[0,\s*220,\s*900,\s*1800\]/);
assert.match(normalizedWriters, /requestAnimationFrame\(applyIdentity\)/);
assert.match(normalizedWriters, /td613\.aperture\.diagnostic-receipt\/v3\.0-alpha/);

// --- Rehabilitated v3.3-alpha bidirectional sync-lane qualification ---
// 1. v3.2-alpha -> v3.3-alpha active writer normalization + EORFD T0 repair + frozen schema preservation
const v32ToV33Fixture = `<!DOCTYPE html><html><head>
<meta name="aperture-version" content="v3.2-alpha">
<meta name="aperture-feature-version" content="v3.2-alpha-typed-epistemic-deficit-and-stability-aware-widening-runtime">
<meta name="aperture-rehab-version" content="v3.2-alpha-exp-rehab-r3">
<meta name="typed-epistemic-deficit-version" content="v3.2-alpha">
<title>TD613 Aperture v3.2-alpha</title>
<script id="apertureCounterToolDiscovery" type="application/json">{"schema":"td613.aperture.counter-tool-route-guide/v1"}</script>
</head><body data-aperture-version="v3.2-alpha"><script>
const FROZEN_DIAG = 'td613.aperture.diagnostic-receipt/v3.0-alpha';
const FROZEN_TOMO = 'td613.aperture.admissibility-tomography-receipt/v0.2';
setText('mFirmwareVer', 'v3.2-alpha');
setText('schemaVersionReadout', 'td613-aperture/v3.2-alpha');
</script><script id="apertureV2831EorfdDeepStaticAudit">
const APERTURE_VERSION = 'v2.9.4-eorfd-deep-static-audit';
const APERTURE_SCHEMA = 'td613-aperture/v3.0-alpha';
FIRMWARE.VERSION = APERTURE_VERSION;
FIRMWARE.SCHEMA_VERSION = APERTURE_SCHEMA;
</script><script id="td613AperturePedagogueSurfaceInline" type="module">export const x=1;</script></body></html>`;

const v33Norm = normalizeApertureForRepoWithProvenance(v32ToV33Fixture, {
  version: 'v3.3-alpha',
  schema: 'td613-aperture/v3.3-alpha',
  featureVersion: 'v3.3-alpha-sequential-observation-and-stability-aware-reconstruction-runtime'
}, { stripStandaloneWrappers: true, ensureSitewidePreflight: true });
assert.match(v33Norm.html, /name="aperture-version" content="v3\.3-alpha"/);
assert.match(v33Norm.html, /name="typed-epistemic-deficit-version" content="v3\.3-alpha"/);
assert.doesNotMatch(v33Norm.html, /aperture-rehab-version/);
assert.doesNotMatch(v33Norm.html, /apertureCounterToolDiscovery/);
assert.doesNotMatch(v33Norm.html, /td613AperturePedagogueSurfaceInline/);
assert.match(v33Norm.html, /id="td613-sitewide-reset-preflight"/);
assert.match(v33Norm.html, /setText\('mFirmwareVer', 'v3\.3-alpha'\)/);
assert.match(v33Norm.html, /setText\('schemaVersionReadout', 'td613-aperture\/v3\.3-alpha'\)/);
assert.match(v33Norm.html, /FIRMWARE\.VERSION = 'v3\.3-alpha';/);
assert.match(v33Norm.html, /FIRMWARE\.SCHEMA_VERSION = 'td613-aperture\/v3\.3-alpha';/);
assert.match(v33Norm.html, /const APERTURE_VERSION = 'v2\.9\.4-eorfd-deep-static-audit';/);
assert.match(v33Norm.html, /const APERTURE_SCHEMA = 'td613-aperture\/v3\.0-alpha';/);
assert.match(v33Norm.html, /td613\.aperture\.diagnostic-receipt\/v3\.0-alpha/);
assert.match(v33Norm.html, /td613\.aperture\.admissibility-tomography-receipt\/v0\.2/);

const v33Release = releaseManifestFromMetadata({
  version: 'v3.3-alpha',
  schema: 'td613-aperture/v3.3-alpha',
  featureVersion: 'v3.3-alpha-sequential-observation-and-stability-aware-reconstruction-runtime',
  doctrineKernelSchema: 'td613.aperture.doctrine-kernel/v2.9.4'
}, {});
assert.equal(v33Release.version, 'v3.3-alpha');
assert.equal(v33Release.releaseDescriptor, 'Aperture v3.3-alpha — Sequential Observation & Stability-Aware Reconstruction');
assert.equal(v33Release.domeDiagnosticReceiptSchema, 'td613.aperture.diagnostic-receipt/v3.0-alpha');
assert.equal(v33Release.roundTripReceiptSchema, 'td613.aperture.round-trip-receipt/v3.0-alpha');
assert.equal(v33Release.experimentDesign.classificationReplayStability, 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED');
assert.equal(v33Release.experimentDesign.exploratoryResearchIncluded, false);
assert.ok(v33Release.experimentDesign.deficitClasses.includes('UNDECLARED_OPERATOR_GEOMETRY'));

// 2. Governed Downloads discovery: includes alpha & experimental filenames; mtime never overrides canonical selection
const tmpBase = await fs.mkdtemp(path.join(os.tmpdir(), 'td613-sync-lane-'));
try {
  const dlDir = path.join(tmpBase, 'downloads');
  await fs.mkdir(dlDir, { recursive: true });
  const makeHtml = (ver, extra = '') => `<!DOCTYPE html><html><head><meta name="aperture-version" content="${ver}">${extra}<title>TD613 Aperture ${ver}</title></head><body data-aperture-version="${ver}"><script>window.APERTURE_GATEWAY_EMBED={};</script></body></html>`;
  const v32File = path.join(dlDir, 'Aperture_v3_2-alpha.html');
  const r3File = path.join(dlDir, 'Aperture_v3_2-alpha-exp-rehab-r3.html');
  const v33File = path.join(dlDir, 'Aperture_v3_3-alpha.html');
  await fs.writeFile(v33File, makeHtml('v3.3-alpha'), 'utf8');
  await fs.writeFile(v32File, makeHtml('v3.2-alpha'), 'utf8');
  await fs.writeFile(r3File, makeHtml('v3.2-alpha', '<meta name="aperture-rehab-version" content="v3.2-alpha-exp-rehab-r3">'), 'utf8');
  // Make experimental R3 artificially newer by mtime; canonical v3.3-alpha must still be selected!
  const future = new Date(Date.now() + 60_000);
  await fs.utimes(r3File, future, future);

  const discovered = await discoverDownloadsApertures(dlDir);
  assert.equal(discovered.length, 3);
  assert.equal(discovered.some((d) => d.filename === 'Aperture_v3_2-alpha-exp-rehab-r3.html' && d.experimental === true), true);
  assert.equal(discovered.some((d) => d.filename === 'Aperture_v3_3-alpha.html' && d.experimental === false), true);
  const selCanonical = await selectDownloadsAperture({ dir: dlDir });
  assert.equal(selCanonical.selectedPath, v33File);
  assert.equal(selCanonical.ambiguous, false);

  // 3. Disposable-fixture promotion bindings: tamper detection, repo drift detection, experimental block, and protected export
  const dispRepo = path.join(tmpBase, 'disp-repo');
  await fs.mkdir(path.join(dispRepo, 'app/aperture'), { recursive: true });
  await fs.mkdir(path.join(dispRepo, 'app/engine'), { recursive: true });
  await fs.writeFile(path.join(dispRepo, 'app/aperture/tool.html'), makeHtml('v3.2-alpha', '<script id="td613-sitewide-reset-preflight" src="/site-epoch-preflight.js?v=20260927-v1"></script>'), 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/aperture/index.html'), '<meta name="aperture-version" content="v3.2-alpha"><iframe id="td613ApertureTool" src="./tool.html?v=202601010000"></iframe>', 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/aperture/release.json'), JSON.stringify({ version: 'v3.2-alpha', apertureSchema: 'td613-aperture/v3.2-alpha' }), 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/aperture/pedagogue-surface.js'), 'export function installAperturePedagogueSurface(){}\n', 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/aperture/counter-tool-discovery.json'), JSON.stringify({ schema: 'td613.aperture.counter-tool-route-guide/v1' }), 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/asset-versions.js'), "export const ASSET_VERSIONS = { aperture: '202601010000' };\n", 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/engine/td613-aperture.js'), "export const TD613_APERTURE_VERSION = 'v3.2-alpha';\nexport const TD613_APERTURE_SCHEMA = 'td613-aperture/v3.2-alpha';\nexport const TD613_APERTURE_FEATURE_VERSION = 'v3.2-alpha';\n", 'utf8');

  // Experimental staging refuses canonical promotion by default
  await writeStage(r3File, { repoRoot: dispRepo });
  await assert.rejects(() => promoteStagedCandidate({ repoRoot: dispRepo }), /EXPERIMENTAL_CANDIDATE_REQUIRES_CANONICAL_PACKAGING/);

  // Stage canonical v3.3-alpha, tamper candidate -> must reject
  const stageMan = await writeStage(v33File, { repoRoot: dispRepo });
  await fs.appendFile(path.join(dispRepo, '.aperture-staging/candidate.html'), '\n<!-- tampered -->');
  await assert.rejects(() => promoteStagedCandidate({ repoRoot: dispRepo }), /STAGED_CANDIDATE_DIGEST_MISMATCH/);

  // Re-stage cleanly, mutate repo tool.html -> intervening drift must reject
  await writeStage(v33File, { repoRoot: dispRepo });
  await fs.appendFile(path.join(dispRepo, 'app/aperture/tool.html'), '\n<!-- intervening commit -->');
  await assert.rejects(() => promoteStagedCandidate({ repoRoot: dispRepo }), /INTERVENING_REPO_BASELINE_DRIFT/);

  // Re-stage cleanly and promote inside disposable fixture
  const freshStage = await writeStage(v33File, { repoRoot: dispRepo });
  const promoted = await promoteStagedCandidate({
    repoRoot: dispRepo,
    expectedCandidateSha256: freshStage.candidate.sha256,
    expectedRepoSha256: freshStage.repo.sha256
  });
  assert.equal(promoted.repoAfter.version, 'v3.3-alpha');
  assert.equal(promoted.repoAfter.wrappers.hasSitewideResetPreflight, true);
  assert.equal(promoted.repoAfter.wrappers.hasInlinePedagogueSurface, false);

  // Unified export composes Pedagogue + discovery and protects existing differing files
  const outDir = path.join(tmpBase, 'export-out');
  const exp1 = await exportRepoApertureToDownloads({ outputDir: outDir, repoRoot: dispRepo });
  assert.equal(exp1.packaged.singleFile, true);
  const exportedHtml = await fs.readFile(path.join(outDir, 'Aperture_v3_3-alpha.html'), 'utf8');
  assert.match(exportedHtml, /id="apertureCounterToolDiscovery"/);
  assert.match(exportedHtml, /id="td613AperturePedagogueSurfaceInline"/);
  assert.doesNotMatch(exportedHtml, /td613-sitewide-reset-preflight/);

  // Mutating existing exported file triggers overwrite protection
  await fs.appendFile(path.join(outDir, 'Aperture_v3_3-alpha.html'), '\n<!-- preserved historical copy -->');
  await assert.rejects(
    () => exportRepoApertureToDownloads({ outputDir: outDir, repoRoot: dispRepo }),
    /EXISTING_VERSIONED_ARTIFACT_PROTECTED/
  );

  // 4. Promotion interruption & partial-synchronization fail-closed detection + recovery
  await fs.mkdir(path.join(dispRepo, 'packages/dome_world_exact'), { recursive: true });
  await fs.mkdir(path.join(dispRepo, 'tests/fixtures'), { recursive: true });
  await fs.mkdir(path.join(dispRepo, 'scripts/lib'), { recursive: true });
  await fs.writeFile(path.join(dispRepo, 'app/aperture/release.js'), 'export const APERTURE_RELEASE = {"version": "v3.2-alpha", "apertureSchema": "td613-aperture/v3.2-alpha"};\n', 'utf8');
  await fs.writeFile(path.join(dispRepo, 'packages/dome_world_exact/release.py'), 'APERTURE_VERSION = "v3.2-alpha"\nAPERTURE_SCHEMA = "td613-aperture/v3.2-alpha"\n', 'utf8');
  await fs.writeFile(path.join(dispRepo, 'tests/fixtures/aperture-release.json'), JSON.stringify({ version: 'v3.2-alpha', apertureSchema: 'td613-aperture/v3.2-alpha', featureVersion: 'v3.2-alpha' }), 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/browser-engine.js'), "const TD613_APERTURE_VERSION = 'v3.2-alpha'; const TD613_APERTURE_SCHEMA = 'td613-aperture/v3.2-alpha';\n", 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/aperture/composition.json'), JSON.stringify({ aperture_version: 'v3.2-alpha', aperture_schema: 'td613-aperture/v3.2-alpha' }), 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/aperture/composition.schema.json'), JSON.stringify({ properties: { aperture_version: { const: 'v3.2-alpha' }, aperture_schema: { const: 'td613-aperture/v3.2-alpha' } } }), 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/engine/aperture-composition.js'), "aperture_version: 'v3.2-alpha', aperture_schema: 'td613-aperture/v3.2-alpha'\n", 'utf8');
  await fs.writeFile(path.join(dispRepo, 'scripts/lib/annex-diagnostics.mjs'), "expectedVersion: 'v3.2-alpha'\n", 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/browser-diagnostics.js'), '{"expected": "v3.2-alpha", "title": {"expected": "TD613 Aperture + v3.2-alpha"}}\n', 'utf8');

  const partialAudit = await auditApertureReleaseSynchronization({ repoRoot: dispRepo });
  assert.equal(partialAudit.ok, false);
  assert.equal(partialAudit.status, 'PARTIAL_OR_INTERRUPTED_SYNCHRONIZATION');
  const codes = partialAudit.findings.map((f) => f.code);
  assert.ok(codes.includes('INCOMPLETE_RELEASE_SYNC_RELEASE_JS'));
  assert.ok(codes.includes('INCOMPLETE_COMPOSITION_JSON_MIGRATION'));
  assert.ok(codes.includes('INCOMPLETE_BROWSER_DIAGNOSTICS_SYNC'));

  await fs.writeFile(path.join(dispRepo, 'app/aperture/release.js'), 'export const APERTURE_RELEASE = {"version": "v3.3-alpha", "apertureSchema": "td613-aperture/v3.3-alpha"};\n', 'utf8');
  await fs.writeFile(path.join(dispRepo, 'packages/dome_world_exact/release.py'), 'APERTURE_VERSION = "v3.3-alpha"\nAPERTURE_SCHEMA = "td613-aperture/v3.3-alpha"\n', 'utf8');
  await fs.writeFile(path.join(dispRepo, 'tests/fixtures/aperture-release.json'), JSON.stringify({ version: 'v3.3-alpha', apertureSchema: 'td613-aperture/v3.3-alpha', featureVersion: 'v3.3-alpha' }), 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/browser-engine.js'), "const TD613_APERTURE_VERSION = 'v3.3-alpha'; const TD613_APERTURE_SCHEMA = 'td613-aperture/v3.3-alpha';\n", 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/aperture/composition.json'), JSON.stringify({ aperture_version: 'v3.3-alpha', aperture_schema: 'td613-aperture/v3.3-alpha' }), 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/aperture/composition.schema.json'), JSON.stringify({ properties: { aperture_version: { const: 'v3.3-alpha' }, aperture_schema: { const: 'td613-aperture/v3.3-alpha' } } }), 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/engine/aperture-composition.js'), "aperture_version: 'v3.3-alpha', aperture_schema: 'td613-aperture/v3.3-alpha'\n", 'utf8');
  await fs.writeFile(path.join(dispRepo, 'scripts/lib/annex-diagnostics.mjs'), "expectedVersion: 'v3.3-alpha'\n", 'utf8');
  await fs.writeFile(path.join(dispRepo, 'app/browser-diagnostics.js'), '{"expected": "v3.3-alpha", "title": {"expected": "TD613 Aperture + v3.3-alpha"}}\n', 'utf8');

  const recoveredAudit = await auditApertureReleaseSynchronization({ repoRoot: dispRepo });
  assert.equal(recoveredAudit.ok, true, JSON.stringify(recoveredAudit.findings));
  assert.equal(recoveredAudit.status, 'COMPLETE_SYNCHRONIZED');
  assert.equal(recoveredAudit.checkedCount, 13);
} finally {
  await fs.rm(tmpBase, { recursive: true, force: true });
}

console.log('aperture-sync-lane.test.mjs passed');
