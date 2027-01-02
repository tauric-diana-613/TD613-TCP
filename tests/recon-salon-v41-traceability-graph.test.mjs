import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  TRACEABILITY_GRAPH_SCHEMA,
  buildTraceabilityGraph,
} from '../scripts/build-thoma-v41-traceability-graph.mjs';

const ROOT = process.cwd();
const GRAPH_PATH = path.join(
  ROOT,
  'docs',
  'research',
  'wild-field',
  'house-of-many-addresses',
  'TD613_HMA_V33_TO_V41_TRACEABILITY_GRAPH.json',
);

test('RPB-B-16: Machine-readable R0-R40 + HMA-R01..R12 traceability graph is complete, SHA-256 bound & zero broken test pointers', () => {
  assert.ok(fs.existsSync(GRAPH_PATH), 'TD613_HMA_V33_TO_V41_TRACEABILITY_GRAPH.json must exist on disk');
  const onDisk = JSON.parse(fs.readFileSync(GRAPH_PATH, 'utf8'));
  const rebuilt = buildTraceabilityGraph();

  assert.equal(onDisk.schema, TRACEABILITY_GRAPH_SCHEMA);
  assert.equal(onDisk.counts.campaign_r0_r40_rows, 41);
  assert.equal(onDisk.counts.hma_r01_r12_rows, 12);
  assert.equal(onDisk.counts.total_mapped_rows, 53);
  assert.equal(onDisk.counts.broken_test_pointers, 0);

  // Verify exact SHA-256 binding against current archive dossier & baseline qualification docs
  const archiveSha = crypto.createHash('sha256')
    .update(fs.readFileSync(path.join(ROOT, onDisk.generated_from.archive_dossier.repo_path)))
    .digest('hex');
  const baselineSha = crypto.createHash('sha256')
    .update(fs.readFileSync(path.join(ROOT, onDisk.generated_from.baseline_qualification.repo_path)))
    .digest('hex');
  assert.equal(onDisk.generated_from.archive_dossier.sha256, archiveSha, 'Archive dossier SHA-256 drift detected');
  assert.equal(onDisk.generated_from.baseline_qualification.sha256, baselineSha, 'Baseline doc SHA-256 drift detected');
  assert.deepEqual(onDisk, rebuilt, 'On-disk traceability graph must match freshly built graph');

  // Every single test file pointer & test case must exist on disk
  for (const row of [...onDisk.campaign_rows, ...onDisk.hma_rows]) {
    const abs = path.join(ROOT, row.v41_test_file);
    assert.ok(fs.existsSync(abs), `Missing test file for ${row.id}: ${row.v41_test_file}`);
    assert.ok(typeof row.v41_test_case === 'string' && row.v41_test_case.length > 0, `Missing test case for ${row.id}`);
    assert.ok(Number.isInteger(row.baseline_doc_line) && row.baseline_doc_line >= 1, `Missing baseline line for ${row.id}`);
  }
});
