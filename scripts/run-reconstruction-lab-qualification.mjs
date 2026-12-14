#!/usr/bin/env node
/**
 * TD613 Wild Field — Reconstruction Laboratory (V2)
 * Reproducible Engineering & Scientific Qualification Runner (Gates A–H)
 *
 * Usage:
 *   node scripts/run-reconstruction-lab-qualification.mjs
 *   node scripts/run-reconstruction-lab-qualification.mjs --format json
 *   node scripts/run-reconstruction-lab-qualification.mjs --seed 6132026 --write-receipt docs/research/wild-field/reconstruction-lab/QUALIFICATION_RECEIPT.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  runFullQualificationSuite,
  canonicalizeLabJson,
  sha256Hex,
} from '../app/engine/reconstruction-lab/index.js';

function parseArgs(argv) {
  const out = { seed: 6132026, format: 'human', writeReceipt: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--seed' && argv[i + 1]) {
      out.seed = Number(argv[i + 1]);
      i += 1;
    } else if (arg === '--format' && argv[i + 1]) {
      out.format = argv[i + 1];
      i += 1;
    } else if (arg === '--write-receipt' && argv[i + 1]) {
      out.writeReceipt = argv[i + 1];
      i += 1;
    }
  }
  return out;
}

function getGitContext() {
  try {
    const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim();
    const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    return { branch, commit };
  } catch {
    return { branch: 'UNKNOWN', commit: 'UNKNOWN' };
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const git = getGitContext();
  const report = await runFullQualificationSuite({ seed: args.seed });

  const envelope = {
    ...report,
    execution_provenance: {
      node_version: process.version,
      git_branch: git.branch,
      git_commit_at_run: git.commit,
      command: `node scripts/run-reconstruction-lab-qualification.mjs --seed ${args.seed}`,
    },
  };

  if (args.writeReceipt) {
    const absPath = path.resolve(args.writeReceipt);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    const serialized = `${JSON.stringify(envelope, null, 2)}\n`;
    fs.writeFileSync(absPath, serialized, 'utf8');
    const fileSha = await sha256Hex(serialized);
    if (args.format !== 'json') {
      console.log(`Receipt written: ${args.writeReceipt} (sha256=${fileSha})`);
    }
  }

  if (args.format === 'json') {
    process.stdout.write(`${JSON.stringify(envelope, null, 2)}\n`);
  } else {
    console.log('====================================================================');
    console.log('TD613 · WILD FIELD · RECONSTRUCTION LABORATORY V2 QUALIFICATION');
    console.log('====================================================================');
    console.log(`Branch: ${git.branch} | Commit: ${git.commit} | Node: ${process.version}`);
    console.log(`Seed: ${args.seed} | Elapsed: ${report.elapsed_ms} ms`);
    console.log(`Canonical Scientific SHA-256: ${report.canonical_scientific_sha256}`);
    console.log(`Execution Receipt SHA-256:    ${report.execution_receipt_sha256}`);
    console.log(`Controlled Gates: ${report.scientific_qualification_status.gates_passed_count}/${report.scientific_qualification_status.gates_total_count} (${report.scientific_qualification_status.overall_controlled_gates_passed ? 'ALL CONTROLLED GATES PASSED' : 'FAILURES RECORDED'})`);
    console.log(`Open-World Empirical Status: ${report.scientific_qualification_status.open_world_empirical_status}`);
    console.log(`Western Horizon Golden Egg:  ${report.scientific_qualification_status.western_horizon_status}`);
    console.log('--------------------------------------------------------------------');
    for (const g of report.gates) {
      console.log(`[${g.passed ? 'PASS' : 'FAIL'}] ${g.gate}`);
      console.log(`       ${g.summary}`);
    }
    console.log('--------------------------------------------------------------------');
    console.log(`Recorded Failed Experiments (baselines/hard probes): ${report.failed_experiments_recorded.length}`);
    console.log(`Documented Counterexamples: ${report.documented_counterexamples.length}`);
    for (const ce of report.documented_counterexamples) {
      console.log(`  * ${ce.id}: ${ce.finding}`);
    }
    console.log('====================================================================');
  }

  // Note: software exit status reflects controlled gate verification;
  // scientific qualification status remains separately reported above.
  process.exit(report.scientific_qualification_status.overall_controlled_gates_passed ? 0 : 2);
}

main().catch((err) => {
  console.error('Qualification runner error:', err);
  process.exit(1);
});
