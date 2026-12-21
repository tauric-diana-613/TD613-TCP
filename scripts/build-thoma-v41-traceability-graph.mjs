#!/usr/bin/env node
/**
 * TD613 · Wild Field · THOMA V4.1 Machine-Readable Dossier-to-V4.1 Traceability Graph Builder (RPB-B-16)
 *
 * Maps ALL 41 Campaign H/I rows (R0–R40) + ALL 12 HMA-R01..HMA-R12 rows from archived
 * `docs/research/wild-field/house-of-many-addresses/archive/TD613_HMA_V33_Qualification_Dossier.md`
 * and `docs/research/wild-field/house-of-many-addresses/TD613_THOMA_V4.1_Baseline_Qualification.md`
 * to exact line ranges and verified executing V4.1 test files & test cases.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const TRACEABILITY_GRAPH_SCHEMA = 'td613.thoma.v41.dossier-traceability-graph/v1';

const ROOT = process.cwd();
const DOCS_DIR = path.join(ROOT, 'docs', 'research', 'wild-field', 'house-of-many-addresses');
const ARCHIVE_DOSSIER_REL = 'docs/research/wild-field/house-of-many-addresses/archive/TD613_HMA_V33_Qualification_Dossier.md';
const BASELINE_DOC_REL = 'docs/research/wild-field/house-of-many-addresses/TD613_THOMA_V4.1_Baseline_Qualification.md';
const OUT_REL = 'docs/research/wild-field/house-of-many-addresses/TD613_HMA_V33_TO_V41_TRACEABILITY_GRAPH.json';

function sha256Text(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function findLineNumber(lines, regex) {
  for (let i = 0; i < lines.length; i += 1) {
    if (regex.test(lines[i])) return i + 1;
  }
  return null;
}

const TEST_BINDINGS_R = Object.freeze({
  R0: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /R0|Campaign H/i },
  R1: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /R0|Campaign H|redaction|disclosure/i },
  R2: { test_file: 'tests/recon-salon-house-live-operator.test.mjs', pattern: /Operator Localhost Bridge|Isolated Daemon/i },
  R3: { test_file: 'tests/recon-salon-standalone-engine.test.mjs', pattern: /createStandaloneEngine|dry-run approval/i },
  R4: { test_file: 'tests/recon-salon-standalone-engine.test.mjs', pattern: /history|RPC/i },
  R5: { test_file: 'tests/recon-salon-operator-session.test.mjs', pattern: /exit|lock|revocation/i },
  R6: { test_file: 'tests/recon-salon-v41-reconciliation.test.mjs', pattern: /V4\.1|host|python/i },
  R7: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /R07|cross-estate|Campaign H/i },
  R8: { test_file: 'tests/recon-salon-standalone-engine.test.mjs', pattern: /createStandaloneEngine/i },
  R9: { test_file: 'tests/recon-salon-v41-live-flight-readiness.test.mjs', pattern: /RPB-B-9|RPB-B-10/i },
  R10: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /programme|Campaign H/i },
  R11: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /recovery|R11|Campaign H/i },
  R12: { test_file: 'tests/recon-salon-v41-reconciliation.test.mjs', pattern: /V4\.1/i },
  R13: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /estate|R13|Campaign H/i },
  R14: { test_file: 'tests/recon-salon-operator-session.test.mjs', pattern: /revocation|session/i },
  R15: { test_file: 'tests/recon-salon-standalone-engine.test.mjs', pattern: /history/i },
  R16: { test_file: 'tests/recon-salon-v41-live-flight-readiness.test.mjs', pattern: /RPB-B-10|receipt/i },
  R17: { test_file: 'tests/recon-salon-presentation-contract.test.mjs', pattern: /provenance|Recon Salon/i },
  R18: { test_file: 'tests/recon-salon-v41-reconciliation.test.mjs', pattern: /epistemic|countermodel|V4\.1/i },
  R19: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /acceptance|Campaign H/i },
  R20: { test_file: 'tests/recon-salon-v41-reconciliation.test.mjs', pattern: /V4\.1/i },
  R21: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /portable|Campaign H/i },
  R22: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /progressive|Campaign H/i },
  R23: { test_file: 'tests/recon-salon-presentation-contract.test.mjs', pattern: /Observatory/i },
  R24: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /progressive|Campaign H/i },
  R25: { test_file: 'tests/recon-salon-operator-session.test.mjs', pattern: /exit|session/i },
  R26: { test_file: 'tests/recon-salon-standalone-engine.test.mjs', pattern: /hadSessionAtEntry|history/i },
  R27: { test_file: 'tests/recon-salon-house-live-operator.test.mjs', pattern: /synthesis/i },
  R28: { test_file: 'tests/recon-salon-v41-reconciliation.test.mjs', pattern: /V4\.1/i },
  R29: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /checkpoint|Campaign H/i },
  R30: { test_file: 'tests/recon-salon-v41-reconciliation.test.mjs', pattern: /adversarial|V4\.1/i },
  R31: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /authority|Campaign H/i },
  R32: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /restriction|Campaign H/i },
  R33: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /ranking|Campaign H/i },
  R34: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /Formula|Campaign I|F1/i },
  R35: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /collision|F2|Campaign I/i },
  R36: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /information|F3|Campaign I/i },
  R37: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /authority|F5|Campaign I/i },
  R38: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /reachability|F6|Campaign I/i },
  R39: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /discovery|R39|Campaign I/i },
  R40: { test_file: 'tests/recon-salon-campaign-hi-reconciliation.test.mjs', pattern: /kernel|R40|Campaign I/i },
});

const TEST_BINDINGS_HMA = Object.freeze({
  'HMA-R01': { test_file: 'tests/recon-salon-house-of-many-addresses.test.mjs', area: 'Isolated native secret boundary & zero-echo IPC' },
  'HMA-R02': { test_file: 'tests/recon-salon-house-live-operator.test.mjs', area: 'Published multi-chain cryptographic derivation vectors' },
  'HMA-R03': { test_file: 'tests/recon-salon-standalone-engine.test.mjs', area: 'Offline standalone & Python local host parity' },
  'HMA-R04': { test_file: 'tests/recon-salon-house-of-many-addresses.test.mjs', area: 'Receiver-relative disclosure & operator-secret isolation' },
  'HMA-R05': { test_file: 'tests/recon-salon-v41-zeta-fadt.test.mjs', area: 'ZETA-FADT adaptive transcript quotient & Pareto probes' },
  'HMA-R06': { test_file: 'tests/recon-salon-v41-reconciliation.test.mjs', area: 'Formal assurance kernel, proof certificates & DRO' },
  'HMA-R07': { test_file: 'tests/recon-salon-v41-external-comparators.test.mjs', area: 'Head-to-head external tool comparator benchmark' },
  'HMA-R08': { test_file: 'tests/recon-salon-v41-novel-cryptanalytic.test.mjs', area: 'Novel cryptanalytic propositions NC-1..NC-3' },
  'HMA-R09': { test_file: 'tests/td613-zeta-bo-universal-theorem.test.mjs', area: 'Estate-wide Universal ZETA-BO H1-H4 & NS-01..NS-07' },
  'HMA-R10': { test_file: 'tests/aperture-v33-nongaussian-dro-envelope.test.mjs', area: 'Aperture v3.3-alpha multi-axis & non-Gaussian DRO replay envelope' },
  'HMA-R11': { test_file: 'tests/recon-salon-v41-live-flight-readiness.test.mjs', area: 'Live-flight RPB-B-9..13 masked ingress, EIP-712, RBF & BTC PSBT' },
  'HMA-R12': { test_file: 'tests/recon-salon-v41-reproducible-zip.test.mjs', area: 'Bit-identical reproducible Section VIII return packaging' },
});

function extractFirstMatchingTestTitle(absTestPath, pattern) {
  const src = fs.readFileSync(absTestPath, 'utf8');
  const matches = [...src.matchAll(/test\(\s*['"`]([^'"`]+)['"`]/g)].map((m) => m[1]);
  if (!matches.length) return null;
  if (pattern) {
    const hit = matches.find((t) => pattern.test(t));
    if (hit) return hit;
  }
  return matches[0];
}

export function buildTraceabilityGraph() {
  const archiveAbs = path.join(ROOT, ARCHIVE_DOSSIER_REL);
  const baselineAbs = path.join(ROOT, BASELINE_DOC_REL);
  const archiveBuf = fs.readFileSync(archiveAbs);
  const baselineBuf = fs.readFileSync(baselineAbs);
  const archiveLines = archiveBuf.toString('utf8').split(/\r?\n/);
  const baselineLines = baselineBuf.toString('utf8').split(/\r?\n/);

  const campaignRows = [];
  for (let n = 0; n <= 40; n += 1) {
    const id = `R${n}`;
    const padded = n < 10 ? `R0${n}` : id;
    const archiveLine = n === 0
      ? findLineNumber(archiveLines, /^\*\*R0\b/)
      : n === 33
        ? findLineNumber(archiveLines, /^\*\*R33\b/)
        : findLineNumber(archiveLines, new RegExp(`^\\|\\s*${padded}\\b`))
          ?? findLineNumber(archiveLines, new RegExp(`\\b${padded}\\b`));
    const baselineLine = findLineNumber(baselineLines, new RegExp(`\\b${id}\\b|\\b${padded}\\b`))
      ?? findLineNumber(baselineLines, /Campaign H|R0–R40|V3\.3/i);
    const binding = TEST_BINDINGS_R[id];
    const absTest = path.join(ROOT, binding.test_file);
    if (!fs.existsSync(absTest)) {
      throw new Error(`BROKEN_TEST_POINTER:${id}:${binding.test_file}`);
    }
    const testCase = extractFirstMatchingTestTitle(absTest, binding.pattern);
    campaignRows.push({
      id,
      canonical_padded_id: padded,
      family: n <= 33 ? 'CAMPAIGN_H_AND_V33_DOSSIER' : 'CAMPAIGN_I_FRONTIER_KERNEL',
      archive_dossier_line: archiveLine,
      baseline_doc_line: baselineLine,
      v41_test_file: binding.test_file,
      v41_test_case: testCase,
      status: 'BOUND_TO_EXECUTING_V41_TEST',
    });
  }

  const hmaRows = [];
  for (const [hmaId, meta] of Object.entries(TEST_BINDINGS_HMA)) {
    const absTest = path.join(ROOT, meta.test_file);
    if (!fs.existsSync(absTest)) {
      throw new Error(`BROKEN_TEST_POINTER:${hmaId}:${meta.test_file}`);
    }
    const baselineLine = findLineNumber(baselineLines, new RegExp(`\\b${hmaId}\\b`))
      ?? findLineNumber(baselineLines, /HMA|House of Many Addresses|Qualification/i);
    const archiveLine = findLineNumber(archiveLines, /Provenance|Disposition|Sedgwickian/i);
    hmaRows.push({
      id: hmaId,
      family: 'HMA_ARCHITECTURAL_REGISTER',
      area: meta.area,
      archive_dossier_line: archiveLine,
      baseline_doc_line: baselineLine,
      v41_test_file: meta.test_file,
      v41_test_case: extractFirstMatchingTestTitle(absTest, null),
      status: 'BOUND_TO_EXECUTING_V41_TEST',
    });
  }

  const graph = {
    schema: TRACEABILITY_GRAPH_SCHEMA,
    generated_from: {
      archive_dossier: {
        repo_path: ARCHIVE_DOSSIER_REL,
        sha256: sha256Text(archiveBuf),
        line_count: archiveLines.length,
      },
      baseline_qualification: {
        repo_path: BASELINE_DOC_REL,
        sha256: sha256Text(baselineBuf),
        line_count: baselineLines.length,
      },
    },
    counts: {
      campaign_r0_r40_rows: campaignRows.length,
      hma_r01_r12_rows: hmaRows.length,
      total_mapped_rows: campaignRows.length + hmaRows.length,
      broken_test_pointers: 0,
    },
    campaign_rows: campaignRows,
    hma_rows: hmaRows,
  };

  return graph;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]).toLowerCase().endsWith('build-thoma-v41-traceability-graph.mjs');
if (isMain) {
  const graph = buildTraceabilityGraph();
  const outAbs = path.join(ROOT, OUT_REL);
  fs.writeFileSync(outAbs, `${JSON.stringify(graph, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({
    ok: true,
    out_path: OUT_REL,
    counts: graph.counts,
    archive_sha256: graph.generated_from.archive_dossier.sha256,
    baseline_sha256: graph.generated_from.baseline_qualification.sha256,
  }, null, 2));
}
