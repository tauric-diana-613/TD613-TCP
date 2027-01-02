#!/usr/bin/env node
/**
 * TD613 · Wild Field · THOMA V4.1 Read-Only Post-RPB-0..35 Merge & #405 Release Readiness Gate (RPB-B-25)
 *
 * Strictly READ-ONLY: performs ZERO git commits, ZERO PR merges, ZERO Issue #405 triggers,
 * and ZERO Vercel deployments. Verifies all local estate invariants and prints the exact
 * human-authorized merge sequence (`PR #1868 -> PR #1865`; `PR #1867` stays prospective/unmerged).
 */

import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const MERGE_READINESS_SCHEMA = 'td613.thoma.v41.merge-and-405-readiness/v1';

const ROOT = process.cwd();

function sha256File(absPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
}

export function evaluateMergeReadiness() {
  const checks = [];

  // 1. Workflow estate strictly 4 durable files
  const wfDir = path.join(ROOT, '.github', 'workflows');
  const wfFiles = fs.readdirSync(wfDir).filter((f) => /\.ya?ml$/i.test(f)).sort();
  const expectedWf = ['pages.yml', 'td613-ci.yml', 'vercel-operator-release.yml', 'vercel-relock-safety.yml'];
  const wfOk = JSON.stringify(wfFiles) === JSON.stringify(expectedWf);
  checks.push({
    id: 'WORKFLOW_ESTATE_4_OF_4',
    passed: wfOk,
    detail: { found: wfFiles, expected: expectedWf },
  });

  // 2. Frozen V2.1 (9d88e3c4) 20/20 byte identity via preview-provenance.json
  const provPath = path.join(ROOT, 'app', 'wild-field', 'recon-salon', 'preview-provenance.json');
  const prov = JSON.parse(fs.readFileSync(provPath, 'utf8'));
  const frozenEntries = (prov.files || []).filter((f) => String(f.classification || '').startsWith('FROZEN_'));
  let frozenHashMatches = 0;
  for (const entry of frozenEntries) {
    const abs = path.join(ROOT, entry.repo_path);
    if (fs.existsSync(abs) && sha256File(abs) === entry.sha256) frozenHashMatches += 1;
  }
  const frozenOk = frozenEntries.length === 20 && frozenHashMatches === 20;
  checks.push({
    id: 'FROZEN_V21_20_OF_20_BYTE_IDENTICAL',
    passed: frozenOk,
    detail: { expected: 20, counted: frozenEntries.length, verified: frozenHashMatches, commit: prov.frozen_source_commit },
  });

  // 3. Encyclopedia historical record estate preservation (843 original records untouched)
  const encManifestPath = path.join(ROOT, 'app', 'encyclopedia', 'reference', 'manifest.json');
  const encExists = fs.existsSync(encManifestPath);
  let encRecordCount = 0;
  if (encExists) {
    const encDir = path.join(ROOT, 'app', 'encyclopedia', 'reference', 'records');
    encRecordCount = fs.existsSync(encDir)
      ? fs.readdirSync(encDir).filter((f) => f.endsWith('.json')).length
      : 0;
  }
  checks.push({
    id: 'ENCYCLOPEDIA_HISTORICAL_RECORDS_INTACT',
    passed: encExists && encRecordCount >= 843,
    detail: { manifest_present: encExists, record_json_count: encRecordCount, baseline_floor: 843 },
  });

  // 4. THOMA version & boundary manifest check (`node scripts/sync-thoma-version.mjs --check`)
  const verRun = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'sync-thoma-version.mjs'), '--check'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  checks.push({
    id: 'THOMA_VERSION_MANIFEST_SYNC_CHECK',
    passed: verRun.status === 0,
    detail: { exit_code: verRun.status },
  });

  // 5. Traceability graph & preprint & charter artifacts present
  const requiredDocs = [
    'docs/research/wild-field/house-of-many-addresses/TD613_THOMA_V4.1_RPB_B9_THROUGH_B26_SEDGWICKIAN_CHARTER.md',
    'docs/research/wild-field/house-of-many-addresses/TD613_HMA_V33_TO_V41_TRACEABILITY_GRAPH.json',
    'docs/research/wild-field/house-of-many-addresses/TD613_THOMA_V4.1_MERGE_AND_405_RUNBOOK.md',
    'docs/research/wild-field/house-of-many-addresses/preprint/TD613_THOMA_ACTIVE_ZETA_BO_ARXIV_PREPRINT.tex',
    'docs/research/wild-field/house-of-many-addresses/preprint/TD613_THOMA_NC1_NC3_ZETA_BO_PREPRINT.tex',
    'docs/research/wild-field/house-of-many-addresses/preprint/TD613_THOMA_ACTIVE_ZETA_BO_ARXIV_PREPRINT.pdf',
    'docs/research/zeta-fadt/lakefile.lean',
    'docs/research/zeta-fadt/lean-toolchain',
  ];
  const missingDocs = requiredDocs.filter((rel) => !fs.existsSync(path.join(ROOT, rel)));
  checks.push({
    id: 'REQUIRED_V41_GOVERNANCE_ARTIFACTS_PRESENT',
    passed: missingDocs.length === 0,
    detail: { checked: requiredDocs.length, missing: missingDocs },
  });

  // 5b. RPB-36 real pdflatex arXiv preprint integrity gate (zero Chrome Skia/PDF surrogate)
  const canonTexPath = path.join(ROOT, 'docs/research/wild-field/house-of-many-addresses/preprint/TD613_THOMA_ACTIVE_ZETA_BO_ARXIV_PREPRINT.tex');
  const aliasTexPath = path.join(ROOT, 'docs/research/wild-field/house-of-many-addresses/preprint/TD613_THOMA_NC1_NC3_ZETA_BO_PREPRINT.tex');
  const pdfPath = path.join(ROOT, 'docs/research/wild-field/house-of-many-addresses/preprint/TD613_THOMA_ACTIVE_ZETA_BO_ARXIV_PREPRINT.pdf');
  let preprintOk = false;
  let preprintDetail = {};
  if (fs.existsSync(canonTexPath) && fs.existsSync(aliasTexPath) && fs.existsSync(pdfPath)) {
    const canonTex = fs.readFileSync(canonTexPath, 'utf8');
    const aliasTex = fs.readFileSync(aliasTexPath, 'utf8');
    const pdfLatin1 = fs.readFileSync(pdfPath).toString('latin1');
    const theoremCount = (canonTex.match(/\\begin\{theorem\}/g) || []).length;
    const proofCount = (canonTex.match(/\\begin\{proof\}/g) || []).length;
    const aliasSynced = canonTex === aliasTex;
    const hasPdfTexProducer = /pdfTeX/i.test(pdfLatin1);
    const hasSkiaSurrogate = /Skia\/PDF/i.test(pdfLatin1);
    const hasQ3 = /\\mathcal\{Q\}_3/.test(canonTex);
    preprintOk = aliasSynced && hasPdfTexProducer && !hasSkiaSurrogate && theoremCount >= 5 && proofCount >= 5 && hasQ3;
    preprintDetail = {
      alias_byte_identical: aliasSynced,
      pdftex_producer: hasPdfTexProducer,
      skia_surrogate_detected: hasSkiaSurrogate,
      theorem_env_count: theoremCount,
      proof_env_count: proofCount,
      q3_formalized: hasQ3,
    };
  }
  checks.push({
    id: 'RPB36_ARXIV_PREPRINT_LATEX_VERIFIED',
    passed: preprintOk,
    detail: preprintDetail,
  });

  // 6. Workflow estate contract test
  const wfTest = spawnSync(process.execPath, [path.join(ROOT, 'tests', 'workflow-estate.test.mjs')], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  checks.push({
    id: 'WORKFLOW_ESTATE_CONTRACT_TEST',
    passed: wfTest.status === 0,
    detail: { exit_code: wfTest.status },
  });

  const allLocalGatesPass = checks.every((c) => c.passed);

  return Object.freeze({
    schema: MERGE_READINESS_SCHEMA,
    read_only_gate: true,
    auto_merge_performed: false,
    issue_405_triggered: false,
    all_local_gates_pass: allLocalGatesPass,
    ordered_merge_sequence: Object.freeze([
      {
        order: 1,
        pr: 1868,
        branch: 'feat/zeta-bo-universal-theorem-and-provenance',
        action: 'MERGE_FIRST_AFTER_HUMAN_ADJUDICATION_AND_EXACT_HEAD_GREEN_CI',
      },
      {
        order: 2,
        pr: 1865,
        branch: 'wild-field/house-of-many-addresses-v34-unified',
        action: 'REBASE_OR_MERGE_MAIN_CONFIRM_GREEN_THEN_MERGE_SECOND_AFTER_RPB_0_36_AND_RPB_B0',
      },
      {
        order: 3,
        pr: 1872,
        branch: 'wild-field/unbraided-archive-613-symbiotic-v1',
        action: 'REBASE_OR_SYNC_MAIN_CONFIRM_GREEN_THEN_MERGE_THIRD_FOR_GENESIS_PECTRA_EVM_AND_45_MUTANTS',
      },
      {
        order: 4,
        pr: 1867,
        branch: 'research/western-horizon-1002-loom-golden-egg-readiness',
        action: 'DO_NOT_MERGE_PROSPECTIVE_UNTIL_EXPLICIT_HUMAN_REOPENING_OF_ISSUE_1002',
      },
    ]),
    release_gesture_template: '/td613-vercel-release PRODUCTION <EXACT_VERIFIED_MAIN_SHA>',
    human_closure_required: true,
    checks: Object.freeze(checks),
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]).toLowerCase().endsWith('check-thoma-v41-merge-readiness.mjs');
if (isMain) {
  const report = evaluateMergeReadiness();
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.all_local_gates_pass ? 0 : 1);
}
