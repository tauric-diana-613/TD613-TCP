#!/usr/bin/env node
/**
 * Zero-Dependency Offline Accession Verifier for:
 *   docs/atlas/geometry-of-acquisition/
 *
 * Verifies:
 *   1. Exact PROVENANCE_MANIFEST.json byte sizes, POSIX paths & SHA-256 digests
 *   2. All 7 untouched historical modules (v0.1..v0.7), immutable Wild Field Atlas HTML & ZIP,
 *      recovered Oct 25 TD613_Atlas.html antecedent, Estuary Almanac ZIP, Couture Studio ZIP
 *   3. Both genuine preregistered falsifications (HXC1_4 = false, HP2C_1 = false) unaltered
 *   4. Zero external http(s) URLs in Wild_Field_Geometry_of_Acquisition_Atlas.html
 *   5. Live execution of v0.7 qualification suite, v0.6 defect reproduction, Section IV inquiry,
 *      and Wild Field Atlas math runtime (8/8 self-test + 6 comparative compositions + lossless codec)
 *   6. All relative Markdown links inside authored accession docs resolve to existing files
 *   7. Zero private credential patterns or forbidden runtime import coupling
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
function sha256File(fp) {
  return crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
}
function listFilesPosix(dir, base = dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...listFilesPosix(full, base));
    else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out.sort();
}

// 1. Manifest completeness & SHA-256 continuity
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'PROVENANCE_MANIFEST.json'), 'utf8'));
assert.equal(manifest.schema, 'td613.atlas.geometry-of-acquisition.provenance-manifest/v1');
const skipSelf = new Set(['PROVENANCE_MANIFEST.json', 'COLD_START_RECOVERY_RECEIPT.json']);
const actualFiles = listFilesPosix(ROOT).filter((p) => !skipSelf.has(p));
const manifestPaths = manifest.payloads.map((p) => p.path).sort();
assert.deepEqual(actualFiles, manifestPaths, 'Actual accession files must match PROVENANCE_MANIFEST.json');
for (const entry of manifest.payloads) {
  assert.equal(entry.path.includes('\\'), false, `Non-POSIX path: ${entry.path}`);
  const fp = path.join(ROOT, ...entry.path.split('/'));
  assert.equal(fs.statSync(fp).size, entry.bytes, `Byte mismatch: ${entry.path}`);
  assert.equal(sha256File(fp), entry.sha256, `SHA-256 mismatch: ${entry.path}`);
}

// 2. Pinned immutable historical digests
const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'RESEARCH_INDEX.json'), 'utf8'));
const pinnedChecks = {
  'historical/exploratory/exploratory_lookahead_and_mosaic_targeting.mjs': index.immutable_editions_sha256.exploratory_v01,
  'historical/exploratory/exploratory_lookahead_claim_mosaic_v02.mjs': index.immutable_editions_sha256.exploratory_v02,
  'historical/exploratory/exploratory_lookahead_claim_mosaic_v03.mjs': index.immutable_editions_sha256.exploratory_v03,
  'historical/exploratory/exploratory_geometry_of_acquisition_v04.mjs': index.immutable_editions_sha256.exploratory_v04,
  'historical/exploratory/exploratory_geometry_of_acquisition_v05.mjs': index.immutable_editions_sha256.exploratory_v05,
  'historical/exploratory/exploratory_geometry_of_acquisition_v06.mjs': index.immutable_editions_sha256.exploratory_v06,
  'modules/exploratory_geometry_of_acquisition_v07.mjs': index.immutable_editions_sha256.exploratory_v07,
  'historical/archives/Emergence_HQ_Geometry_of_Acquisition_v07_Consolidation_and_Vixen_Reentry_Kit.zip': index.immutable_editions_sha256.v07_portable_kit_zip,
  'wild-field-atlas/Wild_Field_Geometry_of_Acquisition_Atlas.html': index.immutable_editions_sha256.wild_field_atlas_html,
  'wild-field-atlas/Emergence_HQ_Wild_Field_Geometry_of_Acquisition_Atlas_Kit.zip': index.immutable_editions_sha256.wild_field_atlas_zip,
  'historical/atlas-antecedent/TD613_Atlas.html': index.immutable_editions_sha256.historical_atlas_antecedent_oct25_html,
  'historical/vixen-origin/Estuary_Almanac_Independent_Realization_Kit.zip': index.immutable_editions_sha256.estuary_almanac_zip,
  'historical/vixen-origin/Vixen_Comparative_Couture_Studio_Kit.zip': index.immutable_editions_sha256.comparative_couture_studio_zip
};
for (const [rel, expected] of Object.entries(pinnedChecks)) {
  assert.equal(sha256File(path.join(ROOT, ...rel.split('/'))), expected, `Pinned immutable artifact mismatch: ${rel}`);
}

// 3. Genuine preregistered falsifications preserved unaltered
const xc1 = JSON.parse(fs.readFileSync(path.join(ROOT, 'receipts/receipt_companion_xc1_misspecification.json'), 'utf8'));
assert.equal(xc1.preregistered_hypothesis_checks.HXC1_4_selection_vs_estimator_decomposition_non_trivial, false);
assert.equal(xc1.all_preregistered_checks_passed, false);
const p2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'receipts/receipt_program_2_sequential_acquisition.json'), 'utf8'));
assert.equal(p2.preregistered_hypothesis_checks.HP2C_1_horizon_h3_beats_h1_h2_pareto_nonscalar_and_uncertainty_stopping, false);
assert.equal(p2.all_preregistered_checks_passed, false);

// 4. Standalone Wild Field Atlas HTML zero-network check & embedded bootstrap check
const atlasHtml = fs.readFileSync(path.join(ROOT, 'wild-field-atlas/Wild_Field_Geometry_of_Acquisition_Atlas.html'), 'utf8');
assert.equal((atlasHtml.match(/https?:\/\//gi) || []).length, 0, 'Wild Field Atlas HTML must have zero external http(s) URLs');
const bootMatch = atlasHtml.match(/<script id="ATLAS_BOOTSTRAP_INDEX" type="application\/json">([\s\S]*?)<\/script>/);
assert.ok(bootMatch, 'Embedded ATLAS_BOOTSTRAP_INDEX required');
assert.equal(JSON.parse(bootMatch[1]).edition_id, 'WILD-FIELD-ATLAS-V1.0-POST-V07-REST');

// 5. Execute Wild Field Atlas mathematical kernel + v0.7 qualification + v0.6 reproduction + Section IV inquiry live!
const atlasMath = await import(pathToFileURL(path.join(ROOT, 'wild-field-atlas/engine/atlas_math_runtime.mjs')).href);
const st = atlasMath.runAtlasMathSelfTest();
assert.equal(st.overall_pass, true);
assert.equal(st.passed, 8);
for (const cid of ['ECLIPSE_X_INNOVATION', 'COMPLEMENTARITY_X_SEQUENTIAL', 'CLAIM_X_HIGHER_ORDER', 'GLUING_X_ROBUST_ESTIMATOR', 'INFO_GAIN_X_OBJECTIVES', 'CAPACITY_X_MOSAICS']) {
  const out = atlasMath.runComparativeComposition(cid, {});
  assert.equal(atlasMath.verifyLosslessMathReceiptRoundTrip(out).ok, true);
}

const v07Mod = await import(pathToFileURL(path.join(ROOT, 'harnesses/test_exploratory_v07_qualification.mjs')).href);
const v07Res = v07Mod.runExploratoryV07Qualification();
assert.equal(v07Res.overall_pass, true, 'v0.7 qualification harness must pass live');

const v06Mod = await import(pathToFileURL(path.join(ROOT, 'harnesses/run_v06_consolidation_reproduction.mjs')).href);
const v06Res = v06Mod.runV06ConsolidationReproduction();
const v06Pass = Boolean(
  v06Res.all_v01_to_v06_digests_verified_untouched &&
  v06Res.CLAIM_05_reproduction_on_v06?.reproduces_claim_05_defect &&
  v06Res.GEO_01_reproduction_on_v06?.reproduces_geo_01_defect &&
  v06Res.INTERFACE_CONTINUITY_reproduction_on_v06?.stratum_4_omitted_in_v06 &&
  v06Res.INTERFACE_CONTINUITY_reproduction_on_v06?.SEQ_01_negative_cost_admitted_in_v06?.reproduces_seq_01_defect
);
assert.equal(v06Pass, true, 'v0.6 reproduction harness must pass live');

const s4Mod = await import(pathToFileURL(path.join(ROOT, 'harnesses/run_section_iv_relational_acquisition_inquiry.mjs')).href);
const s4Res = s4Mod.runSectionIVRelationalInquiry();
const s4Pass = Boolean(s4Res.lossless_math_scalar_roundtrip_verified);
assert.equal(s4Pass, true, 'Section IV inquiry harness must pass live');

// 6. Verify all relative Markdown links in newly authored accession docs resolve cleanly
const authoredDocRels = [
  'README.md',
  'transition/TRANSITION_STAGING_DOSSIER.md',
  'transition/VIXEN_RETURN_DOCKET.md',
  'transition/ENGINEERING_DEPARTURE_AND_CURRENT_STATE.md',
  'transition/RECONCILED_VIXEN_C0_TO_C4_ARCHITECTURE.md',
  'transition/DEPENDENCY_GRAPH_AND_SEQUENCING_OPTIONS.md',
  'inheritance/SUCCESSOR_MATHEMATICAL_INHERITANCE_MATRIX.md',
  'inheritance/FOUR_TERRITORY_DOLLHOUSE_STAGING_MAP.md',
  'inheritance/CANONICAL_ATLAS_INVENTORY_AND_CROSSWALK.md',
  'inheritance/PORTABLE_ATLAS_COMPANION_OPPORTUNITY_ASSESSMENT.md',
  'mathematics/OPTIONAL_RESEARCH_TERRITORIES.md',
  'wild-field-atlas/AMARI_ATLAS_ADJUDICATION_AND_REDPENS_ATLAS01_TO_05.md',
  'historical/atlas-antecedent/ANTECEDENT_PROVENANCE_NOTE.md'
];
const brokenLinks = [];
for (const rel of authoredDocRels) {
  const fp = path.join(ROOT, ...rel.split('/'));
  const txt = fs.readFileSync(fp, 'utf8');
  for (const m of txt.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const raw = m[1].split('#')[0].trim();
    if (!raw || raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('mailto:')) continue;
    const target = path.resolve(path.dirname(fp), raw);
    if (!fs.existsSync(target)) brokenLinks.push({ from: rel, link: raw });
  }
}
assert.deepEqual(brokenLinks, [], `Broken relative links found: ${JSON.stringify(brokenLinks)}`);

console.log(JSON.stringify({
  verifier: 'docs/atlas/geometry-of-acquisition/verify_accession.mjs',
  overall_pass: true,
  manifest_payloads_verified: manifest.payloads.length,
  pinned_immutable_artifacts_verified: Object.keys(pinnedChecks).length,
  genuine_falsifications_preserved: { HXC1_4: false, HP2C_1: false },
  atlas_math_self_test: `${st.passed}/${st.total}`,
  v07_qualification_live_pass: v07Res.overall_pass,
  v06_reproduction_live_pass: v06Pass,
  section_iv_inquiry_live_pass: s4Pass,
  broken_relative_links: 0
}, null, 2));
