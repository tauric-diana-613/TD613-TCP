import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  EXTERNAL_COMPARATOR_SCHEMA,
  runExternalComparatorBenchmark,
} from '../scripts/run-thoma-v41-external-comparator-benchmark.mjs';

test('RPB-B-5 & RPB-B-6 (RPB-B-5/6-S01): Real cryptographic head-to-head external tool comparator benchmark runs reproducibly on N=40 BIP-39 specimens with zero toy work loops', () => {
  const src = fs.readFileSync(path.join(process.cwd(), 'scripts/run-thoma-v41-external-comparator-benchmark.mjs'), 'utf8');
  assert.doesNotMatch(src, /workRounds/, 'Toy workRounds loop must not exist in real cryptographic benchmark');
  assert.match(src, /deriveFullPuzzleMatrix/, 'Benchmark must execute THOMA real derivation engine');
  assert.match(src, /computeCreate2Address/, 'Benchmark must execute real EIP-1014 CREATE2 derivation');
  assert.match(src, /pbkdf2Sync/, 'External comparators must execute real PBKDF2-HMAC-SHA512');

  const r1 = runExternalComparatorBenchmark();
  const r2 = runExternalComparatorBenchmark();

  assert.equal(r1.schema, EXTERNAL_COMPARATOR_SCHEMA);
  assert.equal(r1.real_cryptographic_execution, true);
  assert.equal(r1.zero_toy_work_loops, true);
  assert.equal(r1.environment.specimen_count, 40);
  assert.equal(r1.per_comparator.THOMA_V41.hits, 40);
  assert.equal(r1.per_comparator.THOMA_V41.accuracy, 1.0);
  assert.equal(r1.per_comparator.THOMA_V41.false_positives, 0);

  // Real unquotiented Ethers flat sweep must suffer genuine false positives on S5 Byzantine aliased RPC
  assert.equal(r1.per_comparator.EXT_ETHERS_HDWALLET_FLAT_SWEEP.false_positives, 8);
  assert.equal(r1.per_comparator.EXT_IAN_COLEMAN_BIP39_MODEL.hits, 8);
  assert.equal(r1.per_comparator.EXT_BTCRECOVER_SEED_SCANNER_MODEL.hits, 16);
  assert.equal(r1.per_comparator.EXT_BLOCKSCI_HEURISTIC_CLUSTER_MODEL.hits, 4);

  // Statistical dominance over all 4 external tool models under Holm-Bonferroni correction
  assert.equal(r1.head_to_head_vs_thoma.length, 4);
  for (const cmp of r1.head_to_head_vs_thoma) {
    assert.ok(cmp.accuracy_delta > 0, `Expected positive accuracy delta vs ${cmp.comparator_id}`);
    assert.equal(cmp.statistically_significant_at_005, true, `Expected Holm p < 0.05 vs ${cmp.comparator_id}`);
    assert.ok(cmp.holm_bonferroni_p <= 0.01, `Expected Holm p <= 0.01 vs ${cmp.comparator_id}, got ${cmp.holm_bonferroni_p}`);
  }

  // Reproducibility of deterministic receipt digest & hits/FPs/RPC counts across independent runs
  assert.equal(r1.receipt_sha256, r2.receipt_sha256);
  assert.deepEqual(
    Object.keys(r1.per_comparator).map((k) => [k, r1.per_comparator[k].hits, r1.per_comparator[k].false_positives, r1.per_comparator[k].total_rpc_queries]),
    Object.keys(r2.per_comparator).map((k) => [k, r2.per_comparator[k].hits, r2.per_comparator[k].false_positives, r2.per_comparator[k].total_rpc_queries]),
  );

  // Honest ceiling: Blockchain Supremacy Tiara remains CANDIDATE awaiting RPB-B-0 & human closure
  assert.equal(r1.tiara_adjudication_ceiling.human_closure_required, true);
  assert.match(r1.tiara_adjudication_ceiling.blockchain_supremacy_tiara, /CANDIDATE/);
  assert.match(r1.honest_disclosure, /specification-faithful reference models/i);
});
