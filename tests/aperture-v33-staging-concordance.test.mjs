import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

import {
  APERTURE_V32_REPLAY_STABILITY,
  APERTURE_V33_REPLAY_STABILITY,
  APERTURE_V32_TYPED_DEFICIT_RECEIPT_SCHEMA,
  APERTURE_V33_CANDIDATE_VERSION,
  APERTURE_V33_PROBE_EVALUATION_SCHEMA,
  APERTURE_V33_RELEASE_DESCRIPTOR,
  auditTypedEpistemicDeficit,
  classifyTypedEpistemicDeficit,
  computeMatrixSvd,
  evaluateCandidateProbeStability,
  selfTestTypedEpistemicDeficit,
  validateCovarianceMatrix
} from '../app/engine/aperture-v32-typed-epistemic-deficit.js';
import {
  APERTURE_TOOL_PATH,
  STAGED_HTML_PATH,
  exportRepoApertureToDownloads,
  extractApertureMetadata,
  normalizeApertureForRepoWithProvenance,
  promoteStagedCandidate,
  readHtmlArtifact,
  readStageManifest,
  releaseManifestFromMetadata,
  writeStage
} from '../scripts/lib/aperture-sync-lane.mjs';
import { composeShareableApertureHtml } from '../scripts/lib/aperture-pedagogue-package.mjs';
import { inspectEorfdT0CurrentFirmwareOwnership } from '../scripts/lib/aperture-v32-identity-singularity-t0.mjs';

const hasStagedCandidate = fs.existsSync(STAGED_HTML_PATH);
const ACTIVE_TOOL_PATH = APERTURE_TOOL_PATH;

function loadEmbeddedDeficitRuntime(html) {
  const match = html.match(/<script id="apertureV32TypedEpistemicDeficitRuntime">([\s\S]*?)<\/script>/);
  assert.ok(match, 'missing #apertureV32TypedEpistemicDeficitRuntime');
  const stubEls = {};
  const makeEl = (id, initVal = '') => {
    const listeners = {};
    const el = {
      id, value: initVal, textContent: '', disabled: false,
      addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
      click() { if (!this.disabled) (listeners.click || []).forEach(fn => fn()); },
      dispatchEvent(ev) { (listeners[ev.type] || []).forEach(fn => fn(ev)); }
    };
    stubEls[id] = el;
    return el;
  };
  [
    ['ed32OperatorJson', '[[1,1,1],[1,1,1]]'], ['ed32CandidatesJson', '[[1,1,1],[1,-1,0],[0,1,-1]]'],
    ['ed32CovSpace', 'NONE'], ['ed32CovJson', ''], ['ed32UncertaintyStatus', 'UNDECLARED'],
    ['ed32SigmaFloor', '0.001'], ['ed32ConditionCeiling', '1000'], ['ed32ThresholdAuthority', 'OPERATOR_DECLARED_LOCAL'],
    ['ed32LatentDimension', '3'], ['ed32CurrentRank', '1'], ['ed32SigmaMin', '0'], ['ed32ConditionNumber', '1'],
    ['ed32MatrixOutput', ''], ['ed32RunMatrixAudit', ''], ['ed32StepTopProbe', ''],
    ['ed32PresetGlare3D', ''], ['ed32PresetCorrNoise', ''], ['ed32PresetFragile', ''],
    ['ed32Audit', ''], ['ed32LoadFragile', ''], ['ed32PedagogueCue', ''],
    ['ed32Deficit', ''], ['ed32Disposition', ''], ['ed32Rank', ''], ['ed32Condition', ''],
    ['ed32Uncertainty', ''], ['ed32Replay', ''], ['ed32DrawerState', ''],
    ['mFirmwareVer', ''], ['schemaVersionReadout', '']
  ].forEach(([id, v]) => makeEl(id, v));
  const sandbox = {
    window: null,
    document: {
      readyState: 'complete',
      title: '',
      head: { appendChild() {} },
      documentElement: { getAttribute() { return null; }, setAttribute() {} },
      body: { getAttribute() { return null; }, setAttribute() {} },
      getElementById: id => stubEls[id] || null,
      querySelector: () => null,
      createElement: () => ({ name: '', content: '' }),
      addEventListener() {}
    },
    requestAnimationFrame: fn => fn(),
    setTimeout: () => 0,
    Object, Array, Number, String, Boolean, Math, JSON, TypeError, Error
  };
  sandbox.window = sandbox;
  vm.runInNewContext(match[1], sandbox);
  return { exp: sandbox.window.TD613_APERTURE_V32_EXPERIMENT_DESIGN, stubEls, win: sandbox.window };
}

test('1. Canonical repo engine satisfies all adjudicated v3.3-alpha mathematical & Section II uncertainty invariants', () => {
  const st = selfTestTypedEpistemicDeficit();
  assert.equal(st.status, 'pass');
  assert.equal(st.scalar_inherited_passed, '6/6');
  assert.equal(st.matrix_rehab_passed, '14/14');
  assert.equal(st.classification_replay_stability, APERTURE_V33_REPLAY_STABILITY);
  assert.equal(st.v32_baseline_replay_stability, APERTURE_V32_REPLAY_STABILITY);
  assert.equal(APERTURE_V33_CANDIDATE_VERSION, 'v3.3-alpha');
  assert.equal(APERTURE_V33_RELEASE_DESCRIPTOR, 'Aperture v3.3-alpha — Sequential Observation & Stability-Aware Reconstruction');

  // Section II complete truth table across matrix & scalar pathways
  for (const raw of [undefined, null, '', 'UNDECLARED']) {
    const payload = { current_operator: [[1, 0]], candidate_probes: [[0, 1]] };
    if (raw !== undefined) payload.uncertainty_status = raw;
    const audited = auditTypedEpistemicDeficit(payload);
    const evaluated = evaluateCandidateProbeStability(payload);
    assert.equal(audited.deficit_class, 'UNDECLARED_OPERATOR_GEOMETRY');
    assert.equal(audited.disposition, 'ABSTAIN');
    assert.equal(evaluated.deficit_class, 'UNDECLARED_OPERATOR_GEOMETRY');
    assert.equal(evaluated.disposition, 'ABSTAIN');
    assert.equal(audited.pedagogue_companion_cue, 'DECLARE_OPERATOR_AND_UNCERTAINTY_GEOMETRY_BEFORE_CANDIDATE_COMPARISON');
  }

  // Invalid covariance cannot escape validation when uncertainty_status is omitted
  const badCovOmitted = auditTypedEpistemicDeficit({
    current_operator: [[1, 0]],
    candidate_probes: [[0, 1]],
    noise_covariance: [[1, 2], [2, 1]]
  });
  assert.equal(badCovOmitted.deficit_class, 'INVALID_NOISE_GEOMETRY');
  assert.equal(badCovOmitted.disposition, 'REJECT');
  assert.equal(badCovOmitted.candidate_probe_evaluation.disposition, 'REJECT');

  // Explicit OBSERVATION_NOISE modeling assumption preserved
  const obsEval = evaluateCandidateProbeStability({
    current_operator: [[1, 0]],
    candidate_probes: [[0, 1], [1, 1]],
    observation_noise_covariance: [[1, 0.9], [0.9, 1]],
    uncertainty_status: 'VALID_DECLARED',
    sigma_min_floor: 0.1,
    condition_number_ceiling: 10
  });
  assert.equal(obsEval.schema, APERTURE_V33_PROBE_EVALUATION_SCHEMA);
  assert.equal(obsEval.covariance_modeling_assumption, 'COMMON_DECLARED_COVARIANCE_MODEL_ACROSS_CANDIDATES_NOT_CANDIDATE_SPECIFIC_MEASUREMENT');
  assert.equal(obsEval.best_candidate.index, 1);

  // Scale-relative 1e-24 unit invariance vs genuine SNR attenuation
  const unitScaled = evaluateCandidateProbeStability({
    current_operator: [[1e-12, 0]],
    candidate_probes: [[0, 1e-12], [1e-12, 1e-12]],
    observation_noise_covariance: [[1e-24, 0.9e-24], [0.9e-24, 1e-24]],
    uncertainty_status: 'VALID_DECLARED',
    sigma_min_floor: 0.1,
    condition_number_ceiling: 10
  });
  assert.equal(unitScaled.disposition, 'PROPOSE');
  assert.equal(unitScaled.best_candidate.index, 1);
  assert.ok(Math.abs(unitScaled.best_candidate.rank_restricted_condition_number - obsEval.best_candidate.rank_restricted_condition_number) < 1e-9);

  // Genuine SNR attenuation under unit noise
  const snrAttenuated = evaluateCandidateProbeStability({
    current_operator: [[1e-12, 0]],
    candidate_probes: [[0, 1e-12], [1e-12, 1e-12]],
    observation_noise_covariance: [[1, 0], [0, 1]],
    uncertainty_status: 'VALID_DECLARED',
    sigma_min_floor: 0.1,
    condition_number_ceiling: 10
  });
  assert.equal(snrAttenuated.disposition, 'ABSTAIN');

  // Five-way covariance failure taxonomy
  assert.equal(validateCovarianceMatrix([[1, 1], [1, 1]], 2, { requireStrictlyPositiveDefinite: true }).code, 'SINGULAR_NOISE_COVARIANCE');
  assert.equal(validateCovarianceMatrix([[1, 1 - 1e-11], [1 - 1e-11, 1]], 2, { requireStrictlyPositiveDefinite: true }).code, 'NEAR_SINGULAR_NOISE_COVARIANCE');
  assert.equal(validateCovarianceMatrix([[1e-24, 0], [1e-26, 1e-24]], 2, { requireStrictlyPositiveDefinite: true }).code, 'ASYMMETRIC_NOISE_COVARIANCE');
  assert.equal(validateCovarianceMatrix([[1e-24, 2e-24], [2e-24, 1e-24]], 2, { requireStrictlyPositiveDefinite: true }).code, 'INDEFINITE_NOISE_COVARIANCE');
  assert.equal(validateCovarianceMatrix([[1e-250, 0], [0, 1e-250]], 2, { requireStrictlyPositiveDefinite: true }).code, 'UNSUPPORTED_COVARIANCE_MAGNITUDE');
});

test('2. Repo engine and promoted canonical app/aperture/tool.html achieve exact behavioral concordance', async () => {
  const promotedHtml = fs.readFileSync(ACTIVE_TOOL_PATH, 'utf8');
  const { exp, stubEls, win } = loadEmbeddedDeficitRuntime(promotedHtml);

  const st = exp.selfTest();
  assert.equal(st.status, 'pass');
  assert.equal(st.scalar_inherited_passed, '6/6');
  assert.equal(st.matrix_rehab_passed, '14/14');
  assert.equal(st.classification_replay_stability, 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED');

  const scenarios = [
    { current_operator: [[1, 0]], candidate_probes: [[0, 1]] },
    { current_operator: [[1, 0]], candidate_probes: [[0, 1]], uncertainty_status: '' },
    { current_operator: [[1, 0]], candidate_probes: [[0, 1]], uncertainty_status: 'INCOMPLETE' },
    { current_operator: [[1, 0]], candidate_probes: [[0, 1]], uncertainty_status: 'INVALID' },
    { current_operator: [[1, 0]], candidate_probes: [[0, 1]], uncertainty_status: 'BOGUS' },
    { current_operator: [[1, 0]], candidate_probes: [[0, 1]], noise_covariance: [[1, 2], [2, 1]] },
    { current_operator: [[1, 0]], candidate_probes: [[0, 1]], covariance_space: 'OBSERVATION_NOISE', uncertainty_status: 'VALID_DECLARED' },
    { current_operator: [[1, 1, 1], [1, 1, 1]], candidate_probes: [[1, 1, 1], [1, -1, 0], [0, 1, -1]], uncertainty_status: 'VALID_DECLARED', sigma_min_floor: 0.1, condition_number_ceiling: 10 },
    { current_operator: [[1e-12, 0]], candidate_probes: [[0, 1e-12], [1e-12, 1e-12]], observation_noise_covariance: [[1e-24, 0.9e-24], [0.9e-24, 1e-24]], uncertainty_status: 'VALID_DECLARED', sigma_min_floor: 0.1, condition_number_ceiling: 10 },
    { current_operator: [[1, 0], [0, 1]], candidate_probes: [[2, 0]], uncertainty_status: 'VALID_DECLARED', sigma_min_floor: 0.1, condition_number_ceiling: 10 }
  ];

  for (const sc of scenarios) {
    const repoRes = auditTypedEpistemicDeficit(sc);
    const htmlRes = exp.audit(sc);
    assert.equal(htmlRes.deficit_class, repoRes.deficit_class, `deficit_class mismatch on ${JSON.stringify(sc)}`);
    assert.equal(htmlRes.disposition, repoRes.disposition, `disposition mismatch on ${JSON.stringify(sc)}`);
    assert.equal(htmlRes.pedagogue_companion_cue, repoRes.pedagogue_companion_cue, `pedagogue cue mismatch on ${JSON.stringify(sc)}`);
    assert.equal(htmlRes.schema, APERTURE_V32_TYPED_DEFICIT_RECEIPT_SCHEMA);
    assert.equal(htmlRes.classification_replay_stability, 'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED');
    if (repoRes.candidate_probe_evaluation?.best_candidate) {
      assert.equal(htmlRes.candidate_probe_evaluation.best_candidate.index, repoRes.candidate_probe_evaluation.best_candidate.index);
      assert.equal(htmlRes.candidate_probe_evaluation.best_candidate.recommendation, repoRes.candidate_probe_evaluation.best_candidate.recommendation);
      assert.equal(htmlRes.candidate_probe_evaluation.covariance_modeling_assumption, repoRes.candidate_probe_evaluation.covariance_modeling_assumption);
    }
  }

  // Simulated-DOM stale-step guard check
  stubEls.ed32PresetCorrNoise.click();
  const opBefore = stubEls.ed32OperatorJson.value;
  stubEls.ed32UncertaintyStatus.value = 'UNDECLARED';
  stubEls.ed32StepTopProbe.click();
  assert.equal(stubEls.ed32OperatorJson.value, opBefore);
  assert.equal(win.apertureV32LastStepGuard.status, 'HELD_STALE_RECOMMENDATION_INVALIDATED');
  assert.equal(win.apertureV32LastStepGuard.mutated, false);
});

test('3. Promoted canonical app/aperture/tool.html clears stale identity writers, T0 ownership, and binds exact 42-family Patch Bay inventory', () => {
  const promotedHtml = fs.readFileSync(ACTIVE_TOOL_PATH, 'utf8');
  const meta = extractApertureMetadata(promotedHtml, ACTIVE_TOOL_PATH);
  assert.equal(meta.version, 'v3.3-alpha');
  assert.equal(meta.schema, 'td613-aperture/v3.3-alpha');
  assert.equal(meta.experimental, false);
  assert.equal(meta.duplicateIds.length, 0);
  assert.equal(meta.mojibakeSignals, 0);
  assert.equal(meta.wrappers.hasSitewideResetPreflight, true);
  assert.equal(meta.wrappers.hasInlinePedagogueSurface, false);
  assert.equal(meta.wrappers.hasCounterToolDiscovery, false);

  // Zero EORFD T0 current-firmware hostility
  assert.deepEqual(inspectEorfdT0CurrentFirmwareOwnership(promotedHtml).hostile_classes, []);

  // Zero stale v3.0/v3.1/v3.2 current-identity writers
  const stalePatterns = [
    /(?:document\.title\s*=|\.textContent\s*=)\s*["']TD613 Aperture v3\.[012]-alpha["']/,
    /document\.body(?:\?\.)?\.setAttribute\(\s*["']data-aperture-version["']\s*,\s*["']v3\.[012]-alpha["']\s*\)/,
    /(?:setText\(\s*["']mFirmwareVer["']\s*,\s*["']v3\.[012]-alpha["']|(?:mFirmwareVer|firmwareEl|firmwareVer|fw)\.textContent\s*=\s*["']v3\.[012]-alpha["'])/,
    /(?:setText\(\s*["']schemaVersionReadout["']\s*,\s*["']td613-aperture\/v3\.[012]-alpha["']|(?:schemaEl|schemaRead)\.textContent\s*=\s*["']td613-aperture\/v3\.[012]-alpha["'])/
  ];
  for (const pat of stalePatterns) assert.doesNotMatch(promotedHtml, pat);

  // JSDOM Patch Bay 42-family identity-bound check (not count-only!)
  const dom = new JSDOM(promotedHtml, { runScripts: 'outside-only', url: 'https://td613.test/aperture/' });
  const { window } = dom;
  const { document } = window;
  for (const id of [
    'apertureV3TaskIntentRuntime',
    'apertureV28WitnessLabScript',
    'apertureV31TomographyDrawerRuntime',
    'td613AperturePatchBayRuntime'
  ]) {
    const script = document.getElementById(id);
    assert.ok(script, `missing ${id}`);
    window.eval(script.textContent);
  }
  document.dispatchEvent(new window.Event('DOMContentLoaded'));

  const bay = window.TD613_APERTURE_PATCH_BAY;
  const described = bay.describe();
  const selfTest = bay.selfTest();
  assert.equal(selfTest.status, 'pass');
  assert.equal(selfTest.counts.families, '42/42');
  assert.equal(selfTest.counts.lanes, '25/25');
  assert.equal(selfTest.counts.examples, '51/51');
  assert.equal(selfTest.counts.witness, '5/5');
  assert.equal(selfTest.counts.inventoryContinuity, '1/1');

  // Bind exact 42 registered family identities (37 original + 5 v3.2/v3.3 typed-deficit families)
  const familyIds = described.families.map(f => f.id);
  assert.equal(familyIds.length, 42);
  assert.equal(new Set(familyIds).size, 42);
  const v32Addendum = JSON.parse(document.getElementById('apertureV32ScanGrammarAddendum').textContent);
  const addendumIds = (v32Addendum.scanFamilies || []).map(f => f.id).filter(Boolean);
  assert.equal(addendumIds.length, 5);
  for (const addedId of addendumIds) {
    assert.ok(familyIds.includes(addedId), `missing registered v3.2/v3.3 scan family: ${addedId}`);
  }
});

test('4. Promoted canonical repo exports byte-identical shareable standalone HTML and survives full disposable round-trip', async () => {
  const repoRoot = path.resolve(path.dirname(APERTURE_TOOL_PATH), '..', '..');
  const promotedToolHtml = await fsp.readFile(ACTIVE_TOOL_PATH, 'utf8');
  const tmpBase = await fsp.mkdtemp(path.join(os.tmpdir(), 'td613-v33-promoted-roundtrip-'));
  try {
    // A. Export directly from promoted canonical repo to disposable output dir
    const exportDir = path.join(tmpBase, 'exported-downloads');
    const expReceipt = await exportRepoApertureToDownloads({ outputDir: exportDir, repoRoot });
    assert.equal(expReceipt.packaged.singleFile, true);
    assert.equal(expReceipt.packaged.externalRuntimeDependency, false);
    const exportedPath = path.join(exportDir, 'Aperture_v3_3-alpha.html');
    const exportedHtml = await fsp.readFile(exportedPath, 'utf8');
    assert.match(exportedHtml, /id="apertureCounterToolDiscovery"/);
    assert.match(exportedHtml, /id="td613AperturePedagogueSurfaceInline"/);
    assert.doesNotMatch(exportedHtml, /td613-sitewide-reset-preflight/);

    // B. Reverse normalize exported standalone -> must match promoted repo tool.html byte-for-byte
    const reNormalized = normalizeApertureForRepoWithProvenance(
      exportedHtml,
      extractApertureMetadata(exportedHtml, exportedPath),
      { stripStandaloneWrappers: true, ensureSitewidePreflight: true }
    );
    assert.equal(reNormalized.html, promotedToolHtml, 'exported standalone must round-trip byte-identically back to promoted repo tool.html');

    // C. Re-stage and promote the exported standalone inside a disposable repo copy -> byte-identical convergence
    const dispRepo = path.join(tmpBase, 'disp-repo');
    await fsp.mkdir(path.join(dispRepo, 'app/aperture'), { recursive: true });
    await fsp.mkdir(path.join(dispRepo, 'app/engine'), { recursive: true });
    for (const rel of [
      'app/aperture/tool.html',
      'app/aperture/index.html',
      'app/aperture/release.json',
      'app/aperture/pedagogue-surface.js',
      'app/aperture/counter-tool-discovery.json',
      'app/asset-versions.js',
      'app/engine/td613-aperture.js'
    ]) {
      await fsp.copyFile(path.join(repoRoot, rel), path.join(dispRepo, rel));
    }
    const staged = await writeStage(exportedPath, { repoRoot: dispRepo });
    const promo = await promoteStagedCandidate({
      repoRoot: dispRepo,
      expectedCandidateSha256: staged.candidate.sha256,
      expectedRepoSha256: staged.repo.sha256
    });
    assert.equal(promo.verifiedBindings.promotedToolSha256, crypto.createHash('sha256').update(promotedToolHtml).digest('hex'));

    // D. Overwrite protection on differing existing versioned artifact
    await fsp.appendFile(exportedPath, '\n<!-- modified historical copy -->');
    await assert.rejects(
      () => exportRepoApertureToDownloads({ outputDir: exportDir, repoRoot }),
      /EXISTING_VERSIONED_ARTIFACT_PROTECTED/
    );

    if (hasStagedCandidate) {
      const stagedSha = crypto.createHash('sha256').update(await fsp.readFile(STAGED_HTML_PATH)).digest('hex');
      assert.equal(expReceipt.packaged.sha256, stagedSha, 'exported standalone must match staged v3.3-alpha candidate byte-for-byte');
    }
  } finally {
    await fsp.rm(tmpBase, { recursive: true, force: true });
  }
});
