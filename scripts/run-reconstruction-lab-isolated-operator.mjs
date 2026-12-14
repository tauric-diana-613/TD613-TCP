#!/usr/bin/env node
/**
 * TD613 Wild Field — OS-Process Isolated Reconstruction Operator Worker (V2.1 / DEF-10)
 *
 * Implements L2_OS_SUBPROCESS_ISOLATION (Section III):
 * Receives ONLY a canonical portable observation payload over stdin, verifies that
 * neither the inherited environment nor the input packet carries concealed ground truth,
 * answer keys, or custodian salts, runs the declared local reconstruction solver inside
 * an isolated OS process memory space, and writes ONLY the ReconstructionReceipt JSON
 * to stdout.
 */

import {
  scanForGroundTruthLeakage,
  runHybridPhilologicalReconstructor,
  runNaiveStylometricBaselineSolver,
  runLexicalOverlapBaselineSolver,
  runStatisticalNaiveBayesBaselineSolver,
  runPriorOnlyBaselineSolver,
  runOpenCandidatePropertyReconstructor,
} from '../app/engine/reconstruction-lab/index.js';

const FORBIDDEN_ENV_PATTERNS = [
  /GROUND_TRUTH/i,
  /ANSWER_KEY/i,
  /CUSTODIAN_VAULT/i,
  /OPENING_SECRET/i,
  /SALT_HEX/i,
];

function checkScrubbedEnvironment() {
  const flagged = Object.keys(process.env).filter((k) =>
    FORBIDDEN_ENV_PATTERNS.some((re) => re.test(k)),
  );
  return {
    clean: flagged.length === 0,
    flagged_env_keys: flagged,
  };
}

async function readAllStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  const envCheck = checkScrubbedEnvironment();
  if (!envCheck.clean) {
    throw new Error(`ISOLATED_OPERATOR_ENV_CONTAMINATED: ${envCheck.flagged_env_keys.join(',')}`);
  }

  const raw = await readAllStdin();
  if (!raw.trim()) {
    throw new Error('ISOLATED_OPERATOR_STDIN_EMPTY');
  }
  const request = JSON.parse(raw);

  // Fail-closed scan on incoming observation payload before invoking any solver
  const leakScan = scanForGroundTruthLeakage({
    admittedPacket: request,
    forbiddenKeys: [
      'ground_truth',
      'answer_key',
      'openingSecret',
      'custodianOpeningSecret',
      'parametersOpeningSecret',
      'custodianLocalVaultEnvelope',
      'saltHex',
      'unrevealed_world',
      'true_author_secret',
      'private_key_jwk',
    ],
  });
  if (!leakScan.clean) {
    throw new Error(`ISOLATED_OPERATOR_INPUT_LEAK_REJECTED: ${JSON.stringify(leakScan.violations)}`);
  }

  const solver = request.solver || 'hybrid-philological-anchor';
  const targetProperty = request.target_property || 'input_content';
  const observedText = request.observed_text
    ?? request.portable_observation?.admitted_packet?.observation_Z?.transformed_text
    ?? request.portable_observation?.admitted_packet?.observation_Z?.output_Y
    ?? '';
  const candidatePool = Array.isArray(request.candidate_pool) ? request.candidate_pool : [];

  let receipt;
  if (solver === 'hybrid-philological-anchor') {
    receipt = await runHybridPhilologicalReconstructor({
      observedText,
      candidatePool,
      targetProperty,
    });
  } else if (solver === 'baseline-naive-stylometric') {
    receipt = await runNaiveStylometricBaselineSolver({
      observedText,
      candidatePool,
      targetProperty,
    });
  } else if (solver === 'baseline-lexical-tfidf') {
    receipt = await runLexicalOverlapBaselineSolver({
      observedText,
      candidatePool,
      targetProperty,
    });
  } else if (solver === 'baseline-statistical-naive-bayes') {
    receipt = await runStatisticalNaiveBayesBaselineSolver({
      observedText,
      candidatePool,
      targetProperty,
    });
  } else if (solver === 'baseline-prior-only') {
    receipt = await runPriorOnlyBaselineSolver({
      candidateIds: candidatePool.map((c) => c.id),
      targetProperty,
    });
  } else if (solver === 'open-candidate-property') {
    receipt = await runOpenCandidatePropertyReconstructor({
      observationZ: request.observation_Z ?? request.portable_observation?.admitted_packet?.observation_Z ?? { transformed_text: observedText },
      authorizedSideInfoB: request.authorized_side_info_B ?? request.portable_observation?.admitted_packet?.authorized_side_info_B ?? {},
      requestedProperties: Array.isArray(request.requested_properties) ? request.requested_properties : [],
      targetProperty,
    });
  } else {
    throw new Error(`ISOLATED_OPERATOR_UNSUPPORTED_SOLVER: ${solver}`);
  }

  process.stdout.write(`${JSON.stringify({
    schema: 'td613.wild-field.reconstruction-lab.isolated-operator-result/v1',
    isolation_level: 'L2_OS_SUBPROCESS_ISOLATION',
    worker_pid: process.pid,
    env_scrubbed_verified: true,
    input_leak_scan_clean: true,
    solver,
    receipt,
  }, null, 2)}\n`);
}

main().catch((err) => {
  process.stderr.write(`${err.message}\n`);
  process.exit(1);
});
