#!/usr/bin/env node
/**
 * TD613 Wild Field — Reconstruction Laboratory (V2.1)
 * Custody-Enforced Post-Audit Qualification Runner (with L2 OS Subprocess Isolation)
 *
 * Usage:
 *   node scripts/run-reconstruction-lab-qualification-v21.mjs
 *   node scripts/run-reconstruction-lab-qualification-v21.mjs --seed 6132026 --format json
 *   node scripts/run-reconstruction-lab-qualification-v21.mjs --seed 6132026 --write-receipt docs/research/wild-field/reconstruction-lab/QUALIFICATION_RECEIPT_V2_1.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  runV21QualificationCampaign,
  sha256Hex,
} from '../app/engine/reconstruction-lab/index.js';

function parseArgs(argv) {
  const out = { seed: 6132026, format: 'human', writeReceipt: null, noSubprocess: false };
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
    } else if (arg === '--no-subprocess') {
      out.noSubprocess = true;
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

function executeInIsolatedSubprocess(requestPayload) {
  const outRaw = execFileSync(
    process.execPath,
    ['scripts/run-reconstruction-lab-isolated-operator.mjs'],
    {
      input: JSON.stringify(requestPayload),
      encoding: 'utf8',
      env: { PATH: process.env.PATH || '' },
    },
  );
  const parsed = JSON.parse(outRaw);
  return parsed.receipt;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const git = getGitContext();
  const report = await runV21QualificationCampaign({
    seed: args.seed,
    executeIsolatedOperatorFn: args.noSubprocess ? null : executeInIsolatedSubprocess,
  });

  const envelope = {
    ...report,
    execution_provenance: {
      node_version: process.version,
      git_branch: git.branch,
      git_commit_at_run: git.commit,
      command: `node scripts/run-reconstruction-lab-qualification-v21.mjs --seed ${args.seed}`,
    },
  };

  if (args.writeReceipt) {
    const absPath = path.resolve(args.writeReceipt);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    const serialized = `${JSON.stringify(envelope, null, 2)}\n`;
    fs.writeFileSync(absPath, serialized, 'utf8');
    const fileSha = await sha256Hex(serialized);
    if (args.format !== 'json') {
      console.log(`V2.1 Receipt written: ${args.writeReceipt} (sha256=${fileSha})`);
    }
  }

  if (args.format === 'json') {
    process.stdout.write(`${JSON.stringify(envelope, null, 2)}\n`);
  } else {
    const st = report.scientific_claim_status;
    console.log('==========================================================================');
    console.log('TD613 · WILD FIELD · RECONSTRUCTION LABORATORY V2.1 QUALIFICATION CAMPAIGN');
    console.log('==========================================================================');
    console.log(`Branch: ${git.branch} | Commit: ${git.commit} | Node: ${process.version}`);
    console.log(`Seed: ${args.seed} | Elapsed: ${report.elapsed_ms} ms | Subprocess L2 Runs: ${report.execution_metadata.subprocess_isolated_runs}`);
    console.log(`Canonical Scientific SHA-256: ${report.canonical_scientific_sha256}`);
    console.log(`Execution Receipt SHA-256:    ${report.execution_receipt_sha256}`);
    console.log(`Engineering Checks:           ${st.campaign_engineering_checks_passed ? 'ALL PASSED' : 'FAILED'}`);
    console.log(`Custody Sessions Verified:    ${report.custody_enforcement_summary.custody_sessions_verified}/${report.custody_enforcement_summary.custody_sessions_executed}`);
    console.log(`Fresh External Blind Credit:  ${st.fresh_external_blind_qualification_status}`);
    console.log(`Hosted Frontier Comparison:   ${st.hosted_frontier_comparison_status}`);
    console.log(`Canonical Aperture Hold:      ${st.canonical_aperture_replay_stability}`);
    console.log(`Western Horizon Golden Egg:   ${st.western_horizon_golden_egg}`);
    console.log('--------------------------------------------------------------------------');
    console.log('Comparable Closed-Candidate Baselines (Hard Same-Domain x 5 Nontrivial Grades):');
    for (const [id, m] of Object.entries(report.comparable_closed_baselines)) {
      console.log(`  - ${id.padEnd(32)} acc=${(m.top1_accuracy * 100).toFixed(2)}% | Brier=${m.brier_score_multiclass} | 95% CP=[${m.trial_exact_clopper_pearson_ci.lower}, ${m.trial_exact_clopper_pearson_ci.upper}]`);
    }
    console.log('--------------------------------------------------------------------------');
    const op = report.open_candidate_property_lane;
    console.log(`Open-Candidate Psi(X) Lane (0 candidatePool, 0 echo credit):`);
    console.log(`  Supported Inferential Recovery: ${(op.supported_inferential_recovery_rate * 100).toFixed(2)}% | Appropriate Uncertainty: ${(op.appropriate_uncertainty_rate * 100).toFixed(2)}% | False Reconstructions: ${op.false_reconstruction_count}`);
    console.log(`Preserved Closed-Candidate Failures (honestly retained): ${report.preserved_failures_and_counterexamples.length}`);
    console.log('==========================================================================');
  }

  process.exit(report.scientific_claim_status.campaign_engineering_checks_passed ? 0 : 2);
}

main().catch((err) => {
  console.error('V2.1 qualification runner error:', err);
  process.exit(1);
});
