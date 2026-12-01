#!/usr/bin/env node

/**
 * @fileoverview TD613 Dollhouse Native Design Skill CLI Runner.
 *
 * Command-line entrypoint for the /dollhouse-design Antigravity skill:
 *   node scripts/run-dollhouse-design.mjs [options]
 *
 * Options:
 *   --seed, -s <seed>          Intellectual seed / core inquiry
 *   --medium, -m <medium>      Output medium (VISUAL, MOTION, SCHOLARLY, THEORETICAL, PRODUCT, HYBRID)
 *   --instrument, -i <inst>    Selectable instrument (repeatable: PHASONIC_COUNTERPOINT, CARO_INSTITUTIONAL_RECONSTRUCTION, etc.)
 *   --deliverable-count <n>    Operator-requested number of finished artifacts (default 1)
 *   --input <path>             Path to full JSON commission specification
 *   --operation <id>           Atlas mathematical capability ID (A-01 through A-09)
 *   --premise-input <path>     Path to JSON input file for mathematical premise
 *   --output, -o <path>        Path to write the resulting design receipt
 *   --audit                    Request advisory /dollhouse-audit check
 *   --format <mode>            Console output format: human (default), json, or both
 *   --help, -h                 Show this help message
 */

import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runDollhouseDesignCycle, AVAILABLE_INSTRUMENTS } from '../app/engine/dollhouse-design-conductor.js';
import {
  formatDollhouseAuditSummary,
  formatDollhouseCommissionScope,
  formatDollhouseSpecialistFindings
} from '../app/engine/dollhouse-skill-dispatcher.js';

function printHelp() {
  console.log(`
TD613 Dollhouse Native Design Skill Runner (DD-02)
Usage:
  node scripts/run-dollhouse-design.mjs [options]
  cat commission.json | node scripts/run-dollhouse-design.mjs --stdin

Options:
  --seed, -s <seed>          Intellectual seed / core inquiry
  --medium, -m <medium>      Output medium: VISUAL, MOTION, SCHOLARLY, THEORETICAL, PRODUCT, HYBRID (default: SCHOLARLY)
  --instrument, -i <inst>    Selectable instrument (repeatable; if omitted, lexical match or fixed-order tie break; defaults to PHASONIC_COUNTERPOINT without matches)
                             Available: ${Object.keys(AVAILABLE_INSTRUMENTS).join(', ')}
  --deliverable-count <n>    Requested finished artifacts (default 1; internal alternatives do not count)
  --deliverables <n>         Alias for --deliverable-count
  --allow-experimental-multi-deliverable  Explicitly authorize deliverable cardinality > 1
  --input <path>             Path to JSON commission file (or "-" for stdin)
  --operation <id>           Atlas mathematical capability ID (A-01 through A-09)
  --premise-input <path>     Path to JSON input file for mathematical premise
  --stdin                    Read full JSON commission from standard input stream
  --output, -o <path>        Path to write return receipt (.json)
  --audit                    Include advisory /dollhouse-audit check
  --format <mode>            Output format: human (default), json, or both
  --help, -h                 Show this help message
`);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
    process.exit(0);
  }

  let seed = null;
  let medium = 'SCHOLARLY';
  let deliverableCount = 1;
  let allowExperimentalMultiDeliverable = false;
  let instruments = [];
  let inputPath = null;
  let outputPath = null;
  let format = 'human';
  let audit = false;
  let useStdin = args.includes('--stdin');
  let operation = null;
  let premiseInputPath = null;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--seed' || arg === '-s') {
      seed = args[++i];
    } else if (arg === '--medium' || arg === '-m') {
      medium = args[++i];
    } else if (arg === '--instrument' || arg === '-i') {
      instruments.push(args[++i]);
    } else if (arg === '--deliverable-count' || arg === '--deliverables') {
      deliverableCount = Number(args[++i]);
    } else if (arg === '--allow-experimental-multi-deliverable') {
      allowExperimentalMultiDeliverable = true;
    } else if (arg === '--input') {
      inputPath = args[++i];
    } else if (arg === '--operation') {
      operation = args[++i];
    } else if (arg === '--premise-input') {
      premiseInputPath = args[++i];
    } else if (arg === '--stdin') {
      useStdin = true;
    } else if (arg === '--output' || arg === '-o') {
      outputPath = args[++i];
    } else if (arg === '--format') {
      format = args[++i];
    } else if (arg === '--audit') {
      audit = true;
    }
  }

  let commissionInput = {};
  if (inputPath === '-' || useStdin || (!inputPath && !seed && !process.stdin.isTTY && !operation)) {
    const chunks = [];
    for await (const chunk of process.stdin) {
      chunks.push(chunk);
    }
    const rawContent = Buffer.concat(chunks).toString('utf8').trim();
    if (!rawContent) {
      console.error('Error: Empty standard input provided');
      process.exit(1);
    }
    commissionInput = JSON.parse(rawContent);
  } else if (inputPath) {
    const rawContent = await readFile(resolve(process.cwd(), inputPath), 'utf8');
    commissionInput = JSON.parse(rawContent);
  } else {
    if (!seed && !operation) {
      console.error('Error: Must supply --seed, --operation, --input <file.json>, or stream via --stdin');
      printHelp();
      process.exit(1);
    }
    commissionInput = {
      seed: seed || `Atlas Mathematical Operation ${operation}`,
      medium,
      deliverable_count: deliverableCount,
      instruments: instruments.length > 0 ? instruments : undefined,
      scientific_audit_requested: audit
    };
  }

  // CLI flag precedence over file/stdin input (R01.2)
  if (audit) {
    commissionInput.scientific_audit_requested = true;
  }
  if (args.includes('--deliverable-count') || args.includes('--deliverables')) {
    commissionInput.deliverable_count = deliverableCount;
  }
  if (commissionInput.deliverable_count > 1 && !allowExperimentalMultiDeliverable && !commissionInput.allow_experimental_multi_deliverable) {
    console.error('Operator-defined deliverable cardinality defaults to 1. Unrequested extra deliverables or file sprawl are forbidden without explicit authorization.');
    process.exit(1);
  }
  if (seed) {
    commissionInput.seed = seed;
  }
  if (args.includes('--medium') || args.includes('-m')) {
    commissionInput.medium = medium;
  }
  if (instruments.length > 0) {
    commissionInput.instruments = instruments;
  }
  if (operation) {
    commissionInput.mathematical_premise = { operation };
    if (premiseInputPath) {
      const raw = await readFile(resolve(process.cwd(), premiseInputPath), 'utf8');
      commissionInput.mathematical_premise.input = JSON.parse(raw);
    }
  }

  try {
    const receipt = await runDollhouseDesignCycle(commissionInput);

    if (format === 'json' || format === 'both') {
      console.log(JSON.stringify(receipt, null, 2));
    }

    if ((format === 'human' || format === 'both') && !receipt.primary_materialization) {
      console.log(formatDollhouseCommissionScope(receipt.commission_record));
      console.log('Human closure: RESERVED');
    }
    if ((format === 'human' || format === 'both') && receipt.primary_materialization) {
      console.log('\n======================================================');
      console.log(`  𝌋 TD613 DOLLHOUSE DESIGN RETURN · ${receipt.commission_id}`);
      console.log('======================================================');
      console.log(`SEED:                 ${receipt.seed}`);
      console.log(`MEDIUM:               ${receipt.medium}`);
      console.log(`INSTRUMENT ROUTE:     ${receipt.instrument_selection.route}`);
      console.log(`INSTRUMENTS:          ${receipt.selected_instruments.join(', ')}`);
      console.log(`FINAL DELIVERABLES:   ${receipt.output_contract.requested_deliverables} (operator-defined; default 1)`);
      console.log('\n--- CANDIDATE PROPOSITIONS ---');
      receipt.candidates.forEach((c, idx) => {
        console.log(`[Candidate ${idx === 0 ? 'A' : 'B'}: ${c.concept_title}] (${c.governing_instrument})`);
        console.log(`  Formal Proposition: ${c.formal_proposition}`);
        console.log(`  Consequence:        ${c.medium_consequence}`);
      });
      console.log('\n--- PRIMARY MATERIALIZATION DIRECTIVES ---');
      console.log(`Title: ${receipt.primary_materialization.title}`);
      receipt.primary_materialization.operative_verbs.forEach(v => {
        console.log(`  • ${v.verb.padEnd(14)}: ${v.action}`);
      });
      console.log('\n--- INTERNAL REFRACTION (NOT A DELIVERABLE) ---');
      console.log(`Mutated Parameter:    ${receipt.refractive_variant.mutated_parameter}`);
      console.log(`Formal Consequence:   ${receipt.refractive_variant.formal_consequence}`);
      if (receipt.operation_study) {
        const study = receipt.operation_study;
        console.log(`Situated study ${study.decision} · ${study.comparison}` +
          (study.baseline_digest ? ` · baseline ${study.baseline_digest}` : ''));
        if (study.applicability_observations) {
          console.log(`Observed coordinates · ${JSON.stringify(study.applicability_observations)}`);
        }
        if (study.open_question) console.log(`Open question · ${study.open_question}`);
      }
      if (receipt.scientific_companion_audit) {
        console.log('\n--- SCIENTIFIC COMPANION AUDIT (ADVISORY) ---');
        const companion = receipt.scientific_companion_audit;
        console.log(formatDollhouseAuditSummary(companion));
        console.log(`Companion exit code: ${companion.exit_code}`);
        if (companion.specialist_findings?.length > 0) {
          console.log(formatDollhouseSpecialistFindings(companion.specialist_findings));
        }
      }
      if (receipt.commission_record) {
        console.log('\n--- SCOPED COMMISSION RECORD ---');
        console.log(formatDollhouseCommissionScope(receipt.commission_record));
      }
      console.log('\n--- GOVERNANCE & AUTHORITY ---');
      console.log(`Discourse Mode:       ${receipt.governance.discourse_mode}`);
      console.log(`Scientific Proof:     ${receipt.governance.scientific_proof}`);
      console.log(`Palate Status:        ${receipt.governance.palate_status}`);
      console.log(`Human Closure:        ${receipt.governance.human_closure_required ? 'REQUIRED' : 'FALSE'}`);
      console.log('======================================================\n');
    }

    if (outputPath) {
      await writeFile(resolve(process.cwd(), outputPath), JSON.stringify(receipt, null, 2), 'utf8');
      console.log(`Design receipt written to: ${outputPath}`);
    }

    process.exit(['HELD', 'STALE'].includes(receipt.commission_record?.status) ? 1 : 0);
  } catch (err) {
    console.error(`Design execution failed: ${err.message}`);
    process.exit(1);
  }
}

main();
