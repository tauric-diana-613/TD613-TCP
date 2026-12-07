#!/usr/bin/env node
/**
 * Zero-Dependency Offline Accession Verifier for:
 *   docs/atlas/geometry-of-acquisition/
 *
 * Strictly separates four evidence classes (`REENTRY-05`):
 *   1. independently_executed_checks (hardcoded historical digest commitments,
 *      manifest & sanitization-ledger SHA-256s, live v0.6/v0.7/Section IV &
 *      Wild Field Atlas math kernels, cross-platform Vixen archive extraction +
 *      hostile refusal suite, measured hygiene & credential scan)
 *   2. supplied_historical_receipts_inspected (HXC1_4=false, HP2C_1=false,
 *      Oct 25 TD613_Atlas.html contract & historical self-report ledger)
 *   3. source_inspection_checks (relative Markdown links, 0 runtime imports,
 *      vercel.json packaging lock, 0 .agents skill expansion, 4 discovery entrypoints)
 *   4. live_github_observations (never fabricated offline; external PR receipt only)
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  parseZipStrict,
  runHistoricalVixenArchiveRecoverySuite
} from './harnesses/recover_historical_vixen_archives.mjs';

export const INDEPENDENT_HISTORICAL_DIGEST_COMMITMENTS = Object.freeze({
  'historical/exploratory/exploratory_lookahead_and_mosaic_targeting.mjs': '59c70b27caafbf96602289d5116978c98b851c414660fd749a0229288ac37e1c',
  'historical/exploratory/exploratory_lookahead_claim_mosaic_v02.mjs': '1937ddf99b1236f0f13f23896071650b0c9e5b2b67eb5930c30cf07fc98e2cbd',
  'historical/exploratory/exploratory_lookahead_claim_mosaic_v03.mjs': '75cf045520ccd54c7b1db9a7dc68dd4fd839a8b8f9c89dbd72ee9034d1a52519',
  'historical/exploratory/exploratory_geometry_of_acquisition_v04.mjs': '80e2216bcd56fb55e4adaf233f025dc65c07251ec341b9469f6c1412aca49a3f',
  'historical/exploratory/exploratory_geometry_of_acquisition_v05.mjs': '12118caf04d316e237d2d295aabeeea4c12519324d1a8ed5ceb5e1220cc49a13',
  'historical/exploratory/exploratory_geometry_of_acquisition_v06.mjs': 'b8bacd582b667d215dda3456706ad1e690031fa70e3a403a3659280c0b672066',
  'modules/exploratory_geometry_of_acquisition_v07.mjs': '5044c820bb3ec89e70ffb8be85cfc449bda8fd89175fda25a9319be01cdf63e7',
  'historical/preregistrations/PREREG_P1A_CLAIM_RELATIVE_IDENTIFIABILITY.json': '42d0247ae2ac6ec20a358f49252a622a268b507809dfda6de714a9e8453b50d4',
  'historical/preregistrations/PREREG_P1B_HETEROGENEOUS_RELATIONAL_MOSAICS.json': 'db14b76c6ec9cd9e7e22e0f5e4ae003499527ba6d3219672e0e761741ee918ef',
  'historical/preregistrations/PREREG_P2_SEQUENTIAL_ACQUISITION_GEOMETRY.json': 'f706dc6dfba9262f2898f7c0969208ab444ea0a79b1f64d5c941ee0ba9b83150',
  'historical/preregistrations/PREREG_XC1_UNCERTAINTY_MISSPECIFICATION_SURFACE.json': 'fff9817e87ff4bceb7a510e48eabfc4c57d1f8d28178fb9644edd4e2d26a9736',
  'historical/archives/Emergence_HQ_Geometry_of_Acquisition_v07_Consolidation_and_Vixen_Reentry_Kit.zip': '5186d55bf9ee06f869cedb147bbd4253a0be08fbeef7596e44501ce0e0a3fabb',
  'wild-field-atlas/Wild_Field_Geometry_of_Acquisition_Atlas.html': 'b4c83c6a895fcf2cc7c1bdbd9bcbede9ac660c965bf5deac904f01bfc635dd33',
  'wild-field-atlas/Emergence_HQ_Wild_Field_Geometry_of_Acquisition_Atlas_Kit.zip': '4679ffe841a2df135b158d42cd6bb1a69ca2d2bf6e067f3609d30213ca02d441',
  'historical/atlas-antecedent/TD613_Atlas.html': '89ceb589b858a4aed6eb0f06281bb41ec05dc54739334c5797ef27605658d72c',
  'historical/vixen-origin/Estuary_Almanac_Independent_Realization_Kit.zip': '8b8a86ff79bb0443d2de629d7048e57fe821466bf5ef4adca4c397b9e9e90a5a',
  'historical/vixen-origin/Vixen_Comparative_Couture_Studio_Kit.zip': 'a584480fa80dee78361fdc7ffcf2471f1766ab16af94fa029b284dd2df3bffe8',
  'historical/vixen-origin/vixen_supplementary_inquiry_architecture_and_couture.md': '74ebb4424787db9e85b9b2901881ead543b655828a5c2246a998ef455d95132b'
});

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

function listRepoFilesMatching(dir, extRx) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === 'node_modules' || ent.name === '.git') continue;
      out.push(...listRepoFilesMatching(full, extRx));
    } else if (extRx.test(ent.name)) {
      out.push(full);
    }
  }
  return out.sort();
}

export function runAccessionHygieneAudit(accessionRoot) {
  const envUser = (process.env.USERNAME || '').trim();
  const envHost = (os.hostname() || '').trim();
  const envDomain = (process.env.USERDOMAIN || '').trim();

  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const hostTokens = [];
  if (envUser.length >= 3) hostTokens.push(['USERNAME', new RegExp(esc(envUser), 'gi')]);
  if (envHost.length >= 3 && envHost.toLowerCase() !== 'localhost') {
    hostTokens.push(['HOSTNAME', new RegExp(esc(envHost), 'gi')]);
  }
  if (envDomain.length >= 4 && envDomain.toLowerCase() !== 'workgroup') {
    hostTokens.push(['USERDOMAIN', new RegExp(`\\b${esc(envDomain)}\\b`, 'gi')]);
  }

  // Construct detection regexes dynamically so this source file itself carries no literal trigger strings
  const credRegexes = [
    ['AWS_KEY', new RegExp('AKIA' + '[0-9A-Z]{16}', 'g')],
    ['GH_TOKEN', new RegExp('gh' + 'p_[A-Za-z0-9]{36}', 'g')],
    ['GH_PAT', new RegExp('github_' + 'pat_[A-Za-z0-9_]{20,}', 'g')],
    ['OPENAI_OR_SECRET', new RegExp('\\bsk-' + '[A-Za-z0-9]{20,}\\b', 'g')],
    ['PRIVATE_KEY_PEM', new RegExp('-----BEGIN ' + '(?:RSA |EC |OPENSSH )?PRIVATE KEY-----', 'g')],
    ['DB_URL_CREDS', new RegExp('postgres(?:ql)?:\\/\\/' + '[^:\\s"\']+?:[^@\\s"\']+?@', 'g')]
  ];

  const userProfileRx = new RegExp('(?:[A-Za-z]:[\\\\/]+Users[\\\\/]+[^\\\\/\\s"\'`<>|)\\]]+|\\/(?:Users|home)\\/[A-Za-z0-9._-]{3,})', 'gi');
  const brainOrFileUriRx = new RegExp('(?:\\.gemini[\\\\/]+antigravity[\\\\/]+brain|file:\\/\\/\\/[A-Za-z]:)', 'gi');
  const worktreeOrDriveRx = new RegExp(
    '(?:^|[^A-Za-z0-9_\\\\])([A-Za-z]:[\\\\/]+(?:Users|td613-' + 'worktrees|taw' + 'mi|Temp|Windows|Program Files|AppData|Downloads|Desktop)[^\\s"\'`<>|)\\],;]*)',
    'gi'
  );

  const binaryExt = /\.(png|jpg|jpeg|webp|gif|woff|woff2|ttf|ico)$/i;

  function scanText(txt) {
    const rawHostHits = [];
    for (const [k, rx] of hostTokens) {
      const c = (txt.match(rx) || []).length;
      if (c > 0) rawHostHits.push({ kind: k, count: c });
    }
    const credHits = [];
    for (const [k, rx] of credRegexes) {
      const c = (txt.match(rx) || []).length;
      if (c > 0) credHits.push({ kind: k, count: c });
    }
    const profileHits = (txt.match(userProfileRx) || []).length;
    const brainUriHits = (txt.match(brainOrFileUriRx) || []).length;
    const driveHits = [...txt.matchAll(worktreeOrDriveRx)].map((m) => m[1]);
    return {
      raw_host_hits: rawHostHits,
      credential_hits: credHits,
      user_profile_hits: profileHits,
      brain_or_file_uri_hits: brainUriHits,
      worktree_or_drive_hits: driveHits
    };
  }

  const allFiles = listFilesPosix(accessionRoot);
  const direct = {
    scanned_text_files: 0,
    raw_host_os_env_hits: 0,
    private_credential_pattern_hits: 0,
    user_profile_path_hits: 0,
    brain_or_file_uri_hits: 0,
    worktree_or_drive_path_hits: 0,
    offending_files: []
  };

  const nestedZips = [];
  for (const rel of allFiles) {
    const fp = path.join(accessionRoot, ...rel.split('/'));
    if (rel.toLowerCase().endsWith('.zip')) {
      const entries = parseZipStrict(fs.readFileSync(fp));
      const zipRec = {
        zip_path: rel,
        total_members: entries.length,
        backslash_members: entries.filter((e) => e.rawName.includes('\\')).length,
        scanned_text_members: 0,
        raw_host_os_env_hits: 0,
        private_credential_pattern_hits: 0,
        user_profile_path_hits: 0,
        brain_or_file_uri_hits: 0,
        worktree_or_drive_path_hits: 0,
        matched_members: []
      };
      for (const e of entries) {
        if (binaryExt.test(e.rawName) || e.data.length === 0) continue;
        zipRec.scanned_text_members++;
        const r = scanText(e.data.toString('utf8'));
        const rh = r.raw_host_hits.reduce((s, x) => s + x.count, 0);
        const ch = r.credential_hits.reduce((s, x) => s + x.count, 0);
        zipRec.raw_host_os_env_hits += rh;
        zipRec.private_credential_pattern_hits += ch;
        zipRec.user_profile_path_hits += r.user_profile_hits;
        zipRec.brain_or_file_uri_hits += r.brain_or_file_uri_hits;
        zipRec.worktree_or_drive_path_hits += r.worktree_or_drive_hits.length;
        if (rh || ch || r.user_profile_hits || r.brain_or_file_uri_hits || r.worktree_or_drive_hits.length) {
          zipRec.matched_members.push({
            member: e.rawName.replace(/\\/g, '/'),
            user_profile_hits: r.user_profile_hits,
            brain_or_file_uri_hits: r.brain_or_file_uri_hits,
            worktree_or_drive_path_hits: r.worktree_or_drive_hits.length,
            classification: r.user_profile_hits === 0 && r.brain_or_file_uri_hits === 0 && rh === 0 && ch === 0
              ? 'NON_ACCOUNT_WORKTREE_PATH_STRING_IN_IMMUTABLE_ARCHIVE'
              : 'REQUIRES_HUMAN_CUSTODY_ADJUDICATION'
          });
        }
      }
      nestedZips.push(zipRec);
    } else if (!binaryExt.test(rel)) {
      direct.scanned_text_files++;
      const r = scanText(fs.readFileSync(fp, 'utf8'));
      const rh = r.raw_host_hits.reduce((s, x) => s + x.count, 0);
      const ch = r.credential_hits.reduce((s, x) => s + x.count, 0);
      direct.raw_host_os_env_hits += rh;
      direct.private_credential_pattern_hits += ch;
      direct.user_profile_path_hits += r.user_profile_hits;
      direct.brain_or_file_uri_hits += r.brain_or_file_uri_hits;
      direct.worktree_or_drive_path_hits += r.worktree_or_drive_hits.length;
      if (rh || ch || r.user_profile_hits || r.brain_or_file_uri_hits || r.worktree_or_drive_hits.length) {
        direct.offending_files.push({
          path: rel,
          user_profile_hits: r.user_profile_hits,
          brain_or_file_uri_hits: r.brain_or_file_uri_hits,
          worktree_or_drive_path_hits: r.worktree_or_drive_hits.length
        });
      }
    }
  }

  return {
    direct_files: direct,
    nested_zips: nestedZips,
    nested_zip_totals: {
      raw_host_os_env_hits: nestedZips.reduce((s, z) => s + z.raw_host_os_env_hits, 0),
      private_credential_pattern_hits: nestedZips.reduce((s, z) => s + z.private_credential_pattern_hits, 0),
      user_profile_path_hits: nestedZips.reduce((s, z) => s + z.user_profile_path_hits, 0),
      brain_or_file_uri_hits: nestedZips.reduce((s, z) => s + z.brain_or_file_uri_hits, 0),
      worktree_or_drive_path_hits: nestedZips.reduce((s, z) => s + z.worktree_or_drive_path_hits, 0)
    }
  };
}

export async function runAccessionVerification(accessionRoot) {
  // =========================================================================
  // 1. INDEPENDENTLY EXECUTED: Manifest completeness & 18 hardcoded historical commitments
  // =========================================================================
  const manifest = JSON.parse(fs.readFileSync(path.join(accessionRoot, 'PROVENANCE_MANIFEST.json'), 'utf8'));
  assert.equal(manifest.schema, 'td613.atlas.geometry-of-acquisition.provenance-manifest/v1');
  const skipSelf = new Set(['PROVENANCE_MANIFEST.json', 'COLD_START_RECOVERY_RECEIPT.json']);
  const actualFiles = listFilesPosix(accessionRoot).filter((p) => !skipSelf.has(p));
  const manifestPaths = manifest.payloads.map((p) => p.path).sort();
  assert.deepEqual(actualFiles, manifestPaths, 'Actual accession files must match PROVENANCE_MANIFEST.json');

  const manifestMap = new Map(manifest.payloads.map((p) => [p.path, p]));
  for (const entry of manifest.payloads) {
    assert.equal(entry.path.includes('\\'), false, `Non-POSIX path: ${entry.path}`);
    const fp = path.join(accessionRoot, ...entry.path.split('/'));
    assert.equal(fs.statSync(fp).size, entry.bytes, `Byte mismatch: ${entry.path}`);
    assert.equal(sha256File(fp), entry.sha256, `SHA-256 mismatch: ${entry.path}`);
  }

  const index = JSON.parse(fs.readFileSync(path.join(accessionRoot, 'RESEARCH_INDEX.json'), 'utf8'));
  for (const [rel, expectedSha] of Object.entries(INDEPENDENT_HISTORICAL_DIGEST_COMMITMENTS)) {
    const actualSha = sha256File(path.join(accessionRoot, ...rel.split('/')));
    assert.equal(actualSha, expectedSha, `Hardcoded historical digest mismatch: ${rel}`);
    assert.equal(manifestMap.get(rel)?.sha256, expectedSha, `Manifest digest disagrees with hardcoded commitment: ${rel}`);
  }
  // Cross-check RESEARCH_INDEX.json immutable_editions_sha256 map too
  const indexToRel = {
    exploratory_v01: 'historical/exploratory/exploratory_lookahead_and_mosaic_targeting.mjs',
    exploratory_v02: 'historical/exploratory/exploratory_lookahead_claim_mosaic_v02.mjs',
    exploratory_v03: 'historical/exploratory/exploratory_lookahead_claim_mosaic_v03.mjs',
    exploratory_v04: 'historical/exploratory/exploratory_geometry_of_acquisition_v04.mjs',
    exploratory_v05: 'historical/exploratory/exploratory_geometry_of_acquisition_v05.mjs',
    exploratory_v06: 'historical/exploratory/exploratory_geometry_of_acquisition_v06.mjs',
    exploratory_v07: 'modules/exploratory_geometry_of_acquisition_v07.mjs',
    v07_portable_kit_zip: 'historical/archives/Emergence_HQ_Geometry_of_Acquisition_v07_Consolidation_and_Vixen_Reentry_Kit.zip',
    wild_field_atlas_html: 'wild-field-atlas/Wild_Field_Geometry_of_Acquisition_Atlas.html',
    wild_field_atlas_zip: 'wild-field-atlas/Emergence_HQ_Wild_Field_Geometry_of_Acquisition_Atlas_Kit.zip',
    historical_atlas_antecedent_oct25_html: 'historical/atlas-antecedent/TD613_Atlas.html',
    estuary_almanac_zip: 'historical/vixen-origin/Estuary_Almanac_Independent_Realization_Kit.zip',
    comparative_couture_studio_zip: 'historical/vixen-origin/Vixen_Comparative_Couture_Studio_Kit.zip'
  };
  for (const [k, rel] of Object.entries(indexToRel)) {
    assert.equal(index.immutable_editions_sha256[k], INDEPENDENT_HISTORICAL_DIGEST_COMMITMENTS[rel]);
  }

  // Verify sanitization ledger derivatives (REENTRY-02)
  const ledger = JSON.parse(fs.readFileSync(path.join(accessionRoot, 'historical/HISTORICAL_SANITIZATION_LEDGER.json'), 'utf8'));
  assert.equal(ledger.schema, 'td613.atlas.geometry-of-acquisition.sanitization-ledger/v1');
  assert.equal(ledger.entries.length, 18);
  for (const item of ledger.entries) {
    const derivFp = path.join(accessionRoot, ...item.derivative_path.split('/'));
    assert.ok(fs.existsSync(derivFp), `Missing sanitized derivative: ${item.derivative_path}`);
    assert.equal(fs.existsSync(path.join(accessionRoot, ...item.original_path.split('/'))), false, `Unsanitized file must not coexist under raw path: ${item.original_path}`);
    assert.equal(sha256File(derivFp), item.derivative_sha256, `Sanitized derivative hash mismatch: ${item.derivative_path}`);
    const body = fs.readFileSync(derivFp, 'utf8');
    assert.ok(body.includes(item.original_sha256), `Derivative must cite exact original SHA-256: ${item.derivative_path}`);
  }

  // =========================================================================
  // 2. INDEPENDENTLY EXECUTED: Live mathematical & archive recovery harnesses
  // =========================================================================
  const atlasHtml = fs.readFileSync(path.join(accessionRoot, 'wild-field-atlas/Wild_Field_Geometry_of_Acquisition_Atlas.html'), 'utf8');
  assert.equal((atlasHtml.match(/https?:\/\//gi) || []).length, 0, 'Wild Field Atlas HTML must have zero external http(s) URLs');
  const bootMatch = atlasHtml.match(/<script id="ATLAS_BOOTSTRAP_INDEX" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(bootMatch, 'Embedded ATLAS_BOOTSTRAP_INDEX required');
  assert.equal(JSON.parse(bootMatch[1]).edition_id, 'WILD-FIELD-ATLAS-V1.0-POST-V07-REST');

  const atlasMath = await import(pathToFileURL(path.join(accessionRoot, 'wild-field-atlas/engine/atlas_math_runtime.mjs')).href);
  const st = atlasMath.runAtlasMathSelfTest();
  assert.equal(st.overall_pass, true);
  assert.equal(st.passed, 8);
  for (const cid of ['ECLIPSE_X_INNOVATION', 'COMPLEMENTARITY_X_SEQUENTIAL', 'CLAIM_X_HIGHER_ORDER', 'GLUING_X_ROBUST_ESTIMATOR', 'INFO_GAIN_X_OBJECTIVES', 'CAPACITY_X_MOSAICS']) {
    const out = atlasMath.runComparativeComposition(cid, {});
    assert.equal(atlasMath.verifyLosslessMathReceiptRoundTrip(out).ok, true);
  }

  const v07Mod = await import(pathToFileURL(path.join(accessionRoot, 'harnesses/test_exploratory_v07_qualification.mjs')).href);
  const v07Res = v07Mod.runExploratoryV07Qualification();
  assert.equal(v07Res.overall_pass, true, 'v0.7 qualification harness must pass live');

  const v06Mod = await import(pathToFileURL(path.join(accessionRoot, 'harnesses/run_v06_consolidation_reproduction.mjs')).href);
  const v06Res = v06Mod.runV06ConsolidationReproduction();
  const v06Pass = Boolean(
    v06Res.all_v01_to_v06_digests_verified_untouched &&
    v06Res.CLAIM_05_reproduction_on_v06?.reproduces_claim_05_defect &&
    v06Res.GEO_01_reproduction_on_v06?.reproduces_geo_01_defect &&
    v06Res.INTERFACE_CONTINUITY_reproduction_on_v06?.stratum_4_omitted_in_v06 &&
    v06Res.INTERFACE_CONTINUITY_reproduction_on_v06?.SEQ_01_negative_cost_admitted_in_v06?.reproduces_seq_01_defect
  );
  assert.equal(v06Pass, true, 'v0.6 reproduction harness must pass live');

  const s4Mod = await import(pathToFileURL(path.join(accessionRoot, 'harnesses/run_section_iv_relational_acquisition_inquiry.mjs')).href);
  const s4Res = s4Mod.runSectionIVRelationalInquiry();
  const s4Pass = Boolean(s4Res.lossless_math_scalar_roundtrip_verified);
  assert.equal(s4Pass, true, 'Section IV inquiry harness must pass live');

  const archiveRec = runHistoricalVixenArchiveRecoverySuite(accessionRoot);
  assert.equal(archiveRec.overall_pass, true);
  assert.equal(archiveRec.estuary_almanac.manifest_payloads_verified, 8);
  assert.equal(archiveRec.comparative_couture_studio.manifest_payloads_verified, 40);
  assert.equal(archiveRec.hostile_refusal_tests_passed, 7);

  // =========================================================================
  // 3. INDEPENDENTLY EXECUTED: Real measured hygiene & credential scan (direct + nested ZIPs)
  // =========================================================================
  const hygiene = runAccessionHygieneAudit(accessionRoot);
  assert.equal(hygiene.direct_files.raw_host_os_env_hits, 0, 'Zero raw host OS env hits in direct files');
  assert.equal(hygiene.direct_files.private_credential_pattern_hits, 0, 'Zero credential hits in direct files');
  assert.equal(hygiene.direct_files.user_profile_path_hits, 0, `Unexpected user-profile paths in direct files: ${JSON.stringify(hygiene.direct_files.offending_files)}`);
  assert.equal(hygiene.direct_files.brain_or_file_uri_hits, 0, `Unexpected brain/file URI hits in direct files: ${JSON.stringify(hygiene.direct_files.offending_files)}`);
  assert.equal(hygiene.direct_files.worktree_or_drive_path_hits, 0, `Unexpected drive/worktree paths in direct files: ${JSON.stringify(hygiene.direct_files.offending_files)}`);
  assert.equal(hygiene.nested_zip_totals.raw_host_os_env_hits, 0);
  assert.equal(hygiene.nested_zip_totals.private_credential_pattern_hits, 0);
  assert.equal(hygiene.nested_zip_totals.user_profile_path_hits, 0);
  assert.equal(hygiene.nested_zip_totals.brain_or_file_uri_hits, 0);
  assert.equal(hygiene.nested_zip_totals.worktree_or_drive_path_hits, 6, 'Exact 6 non-account worktree path strings inside immutable v07 & Wild Field ZIPs');

  const hygieneReceipt = JSON.parse(fs.readFileSync(path.join(accessionRoot, 'receipts/HYGIENE_AND_CUSTODY_RECEIPT.json'), 'utf8'));
  assert.equal(hygieneReceipt.measured_summary.direct_files_worktree_or_drive_path_hits, 0);
  assert.equal(hygieneReceipt.measured_summary.nested_zip_immutable_worktree_path_hits, hygiene.nested_zip_totals.worktree_or_drive_path_hits);

  // =========================================================================
  // 4. SUPPLIED HISTORICAL RECEIPTS INSPECTED (not claimed as newly acquired empirical evidence)
  // =========================================================================
  const xc1 = JSON.parse(fs.readFileSync(path.join(accessionRoot, 'receipts/receipt_companion_xc1_misspecification.json'), 'utf8'));
  assert.equal(xc1.preregistered_hypothesis_checks.HXC1_4_selection_vs_estimator_decomposition_non_trivial, false);
  assert.equal(xc1.all_preregistered_checks_passed, false);
  const p2 = JSON.parse(fs.readFileSync(path.join(accessionRoot, 'receipts/receipt_program_2_sequential_acquisition.json'), 'utf8'));
  assert.equal(p2.preregistered_hypothesis_checks.HP2C_1_horizon_h3_beats_h1_h2_pareto_nonscalar_and_uncertainty_stopping, false);
  assert.equal(p2.all_preregistered_checks_passed, false);

  const td613AtlasHtml = fs.readFileSync(path.join(accessionRoot, 'historical/atlas-antecedent/TD613_Atlas.html'), 'utf8');
  const antContract = JSON.parse(td613AtlasHtml.match(/<script type="application\/json" id="atlas-contract">([\s\S]*?)<\/script>/)[1]);
  const antProv = JSON.parse(td613AtlasHtml.match(/<script type="application\/json" id="atlas-provenance">([\s\S]*?)<\/script>/)[1]);
  const antArchive = JSON.parse(td613AtlasHtml.match(/<script type="application\/json" id="atlas-archive">([\s\S]*?)<\/script>/)[1]);
  assert.equal(antContract.schema, 'td613.atlas.instrument-contract/v1');
  assert.equal(antArchive.length, 278);

  // =========================================================================
  // 5. SOURCE INSPECTION CHECKS: Relative Markdown links + repo isolation
  // =========================================================================
  const authoredDocRels = [
    'README.md',
    'transition/TRANSITION_STAGING_DOSSIER.md',
    'transition/PR1825_PR1824_INTEGRATION_ASSESSMENT.md',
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
    const fp = path.join(accessionRoot, ...rel.split('/'));
    const txt = fs.readFileSync(fp, 'utf8');
    for (const m of txt.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const raw = m[1].split('#')[0].trim();
      if (!raw || raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('mailto:')) continue;
      const target = path.resolve(path.dirname(fp), raw);
      if (!fs.existsSync(target)) brokenLinks.push({ from: rel, link: raw });
    }
  }
  assert.deepEqual(brokenLinks, [], `Broken relative links found: ${JSON.stringify(brokenLinks)}`);

  const repoRoot = path.resolve(accessionRoot, '../../..');
  let repoIsolation = { checked_in_repo_context: false };
  if (fs.existsSync(path.join(repoRoot, 'vercel.json')) && fs.existsSync(path.join(repoRoot, 'app'))) {
    const runtimeDirs = ['app', 'api', 'packages', 'server', 'scripts'];
    const runtimeRefHits = [];
    for (const d of runtimeDirs) {
      for (const f of listRepoFilesMatching(path.join(repoRoot, d), /\.(js|mjs|ts|py|html)$/i)) {
        if (fs.readFileSync(f, 'utf8').includes('docs/atlas/geometry-of-acquisition')) {
          runtimeRefHits.push(path.relative(repoRoot, f).split(path.sep).join('/'));
        }
      }
    }
    assert.deepEqual(runtimeRefHits, [], `Forbidden runtime reference to accession: ${JSON.stringify(runtimeRefHits)}`);

    const vj = JSON.parse(fs.readFileSync(path.join(repoRoot, 'vercel.json'), 'utf8'));
    assert.equal(vj.git?.deploymentEnabled, false);
    for (const pyFn of ['api/dome-world-engine.py', 'api/dome-world-engine-guard.py', 'api/ash-local-commitment.py', 'api/ash-local-commitment-guard.py']) {
      assert.ok(String(vj.functions?.[pyFn]?.excludeFiles || '').includes('docs/**'), `${pyFn} must exclude docs/**`);
    }
    const lastRewrite = vj.rewrites?.[vj.rewrites.length - 1];
    assert.deepEqual(lastRewrite, { source: '/(.*)', destination: '/app/$1' });

    const agentSkillHits = [];
    for (const f of listRepoFilesMatching(path.join(repoRoot, '.agents'), /\.(md|json|js|mjs|py)$/i)) {
      if (fs.readFileSync(f, 'utf8').includes('geometry-of-acquisition')) {
        agentSkillHits.push(path.relative(repoRoot, f).split(path.sep).join('/'));
      }
    }
    assert.deepEqual(agentSkillHits, [], `Forbidden .agents injection: ${JSON.stringify(agentSkillHits)}`);

    const entrypoints = ['ATLAS.md', 'docs/atlas/README.md', 'APERTURE.md', 'dollhouse/lineage/README.md'];
    for (const ep of entrypoints) {
      assert.ok(fs.readFileSync(path.join(repoRoot, ...ep.split('/')), 'utf8').includes('geometry-of-acquisition/README.md'), `Missing discovery pointer in ${ep}`);
    }

    repoIsolation = {
      checked_in_repo_context: true,
      runtime_import_hits: 0,
      vercel_git_deployment_disabled: true,
      python_functions_exclude_docs: true,
      vercel_fallback_rewrite_app_only: true,
      agents_skill_injection_hits: 0,
      selective_hydration_entrypoints_verified: entrypoints.length
    };
  }

  return {
    verifier: 'docs/atlas/geometry-of-acquisition/verify_accession.mjs',
    overall_pass: true,
    independently_executed_checks: {
      manifest_payloads_verified: manifest.payloads.length,
      hardcoded_historical_commitments_verified: Object.keys(INDEPENDENT_HISTORICAL_DIGEST_COMMITMENTS).length,
      sanitized_derivatives_verified: ledger.entries.length,
      atlas_math_self_test: `${st.passed}/${st.total}`,
      v07_qualification_live_pass: v07Res.overall_pass,
      v06_reproduction_live_pass: v06Pass,
      section_iv_inquiry_live_pass: s4Pass,
      historical_vixen_archive_recovery: {
        estuary_manifest_payloads: archiveRec.estuary_almanac.manifest_payloads_verified,
        couture_manifest_payloads: archiveRec.comparative_couture_studio.manifest_payloads_verified,
        hostile_refusal_tests_passed: archiveRec.hostile_refusal_tests_passed,
        source_archives_mutated: 0
      },
      measured_hygiene_audit: {
        direct_scanned_text_files: hygiene.direct_files.scanned_text_files,
        direct_raw_host_os_env_hits: hygiene.direct_files.raw_host_os_env_hits,
        direct_credential_hits: hygiene.direct_files.private_credential_pattern_hits,
        direct_local_filesystem_path_hits:
          hygiene.direct_files.user_profile_path_hits +
          hygiene.direct_files.brain_or_file_uri_hits +
          hygiene.direct_files.worktree_or_drive_path_hits,
        nested_zip_user_profile_or_credential_hits:
          hygiene.nested_zip_totals.raw_host_os_env_hits +
          hygiene.nested_zip_totals.private_credential_pattern_hits +
          hygiene.nested_zip_totals.user_profile_path_hits +
          hygiene.nested_zip_totals.brain_or_file_uri_hits,
        nested_zip_immutable_worktree_path_hits: hygiene.nested_zip_totals.worktree_or_drive_path_hits
      }
    },
    supplied_historical_receipts_inspected: {
      genuine_falsifications_preserved: { HXC1_4: false, HP2C_1: false },
      td613_atlas_antecedent: {
        contract_schema: antContract.schema,
        embedded_archive_count: antArchive.length,
        historical_self_report_status: 'HISTORICAL_SELF_REPORT_NOT_REEXECUTED',
        reported_math_checks: antProv.verification_summary?.math_suite_checks ?? null,
        reported_local_interface_checks: antProv.verification_summary?.local_interface_checks ?? null
      }
    },
    source_inspection_checks: {
      authored_docs_checked: authoredDocRels.length,
      broken_relative_links: 0,
      repo_isolation: repoIsolation
    },
    live_github_observations: {
      executed_offline: false,
      note: 'Offline verifier never fabricates live GitHub PR or Actions CI metadata; see external timestamped PR_ACCESSION_QUALIFICATION_RECEIPT.json.'
    }
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const ROOT = path.dirname(fileURLToPath(import.meta.url));
  const result = await runAccessionVerification(ROOT);
  console.log(JSON.stringify(result, null, 2));
}
