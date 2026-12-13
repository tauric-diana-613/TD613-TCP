#!/usr/bin/env node
/**
 * TD613 Wild Field — Reciprocal Reconstruction Salon CLI (V2.1 Restitution)
 * Offline collaborative challenge packet utility for Tawanna, O'Malley, Atilla,
 * and authorized collaborators (Sections III, XII, DEF-04, DEF-05, DEF-06).
 *
 * Usage:
 *   node scripts/run-reconstruction-lab-salon-cli.mjs demo-pilot
 *   node scripts/run-reconstruction-lab-salon-cli.mjs verify-packet <packet.json> \
 *     [--ground-truth-salt <hex>] [--parameters-salt <hex>] [--require-archived] \
 *     [--trusted-keys <keys.json>]
 */

import fs from 'node:fs';
import {
  RECONSTRUCTION_LAB_VERSION,
  EXPERIMENTAL_ESTATES,
  SALON_LIFECYCLE_STATES,
  DEV_PERTURBATION_OPERATORS,
  DEFAULT_CALIBRATION_CORPUS,
  createSalonChallengeDraft,
  commitSalonChallenge,
  admitSalonObservation,
  commitSalonReconstruction,
  revealSalonGroundTruth,
  scoreSalonChallenge,
  transitionSalonTerminal,
  auditSalonBlindEligibility,
  exportSalonPacketJson,
  importSalonPacketJson,
  verifySalonPacketIntegrity,
  importAndVerifySalonPacketJson,
  runHybridPhilologicalReconstructor,
  runNaiveStylometricBaselineSolver,
} from '../app/engine/reconstruction-lab/index.js';

function parseVerifyFlags(args) {
  const opts = {
    groundTruthSaltHex: null,
    parametersSaltHex: null,
    requireArchived: false,
    trustedKeysPath: null,
  };
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a === '--ground-truth-salt' && args[i + 1]) {
      opts.groundTruthSaltHex = args[i + 1];
      i += 1;
    } else if (a === '--parameters-salt' && args[i + 1]) {
      opts.parametersSaltHex = args[i + 1];
      i += 1;
    } else if (a === '--require-archived') {
      opts.requireArchived = true;
    } else if (a === '--trusted-keys' && args[i + 1]) {
      opts.trustedKeysPath = args[i + 1];
      i += 1;
    }
  }
  return opts;
}

async function runDemoPilot() {
  const src = DEFAULT_CALIBRATION_CORPUS[0];
  const pool = DEFAULT_CALIBRATION_CORPUS.map((p) => ({ id: p.id, text: p.text }));
  // DEF-06 fix: synthetic walkthrough MUST use DEMO_SYNTHETIC_WALKTHROUGH, NEVER FRESH_COLLABORATOR!
  const draft = createSalonChallengeDraft({
    challengeId: 'SALON-CLI-DEMO-01',
    estate: EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH,
    authorCollaborator: 'Tawanna',
    custodianCollaborator: 'Tawanna',
    targetProperty: 'input_content',
    methodologyNotes: 'DEMO ONLY: synthetic CLI collaborative roundtrip walkthrough (zero blind qualification credit).',
  });
  const {
    packet: committed,
    custodianOpeningSecret,
    parametersOpeningSecret,
    custodianLocalVaultEnvelope,
  } = await commitSalonChallenge(draft, {
    groundTruthPayload: { source_id: src.id },
    experimentalParameters: { pool_size: pool.length },
    permittedEvidenceManifest: ['transformed_text_only'],
  });
  const admitted = await admitSalonObservation(committed, {
    apertureController: 'Atilla',
    observationZ: {
      transformed_text: DEV_PERTURBATION_OPERATORS[1].apply(src.text, src.protectedLiterals),
    },
  });
  const recA = await runHybridPhilologicalReconstructor({
    observedText: admitted.admitted_packet.observation_Z.transformed_text,
    candidatePool: pool,
    targetProperty: 'input_content',
  });
  const recB = await runNaiveStylometricBaselineSolver({
    observedText: admitted.admitted_packet.observation_Z.transformed_text,
    candidatePool: pool,
    targetProperty: 'input_content',
  });
  let p = await commitSalonReconstruction(admitted, {
    collaboratorId: "O'Malley",
    methodologyDescriptor: 'hybrid-philological-anchor',
    apparatusRevision: RECONSTRUCTION_LAB_VERSION,
    candidateReceipt: recA,
  });
  p = await commitSalonReconstruction(p, {
    collaboratorId: 'Atilla',
    methodologyDescriptor: 'baseline-naive-stylometric',
    apparatusRevision: RECONSTRUCTION_LAB_VERSION,
    candidateReceipt: recB,
  });
  const preElig = auditSalonBlindEligibility(p);
  const reimported = importSalonPacketJson(exportSalonPacketJson(p));
  const revealed = await revealSalonGroundTruth(reimported, {
    groundTruthPayload: { source_id: src.id },
    saltHex: custodianOpeningSecret.saltHex,
    parametersPayload: custodianLocalVaultEnvelope.parameters_payload,
    parametersSaltHex: parametersOpeningSecret.saltHex,
  });
  const postElig = auditSalonBlindEligibility(revealed);
  const scored = scoreSalonChallenge(revealed, {
    evaluatorId: 'Tawanna',
    scorerFn: ({ groundTruth, submission }) => ({
      matched: submission.committed_receipt.candidate_reconstruction === groundTruth.source_id,
      recovery_mode: submission.committed_receipt.recovery_mode,
    }),
  });
  const archived = transitionSalonTerminal(scored, SALON_LIFECYCLE_STATES.ARCHIVED, 'Archived after synthetic demo pilot.');
  const integrity = await verifySalonPacketIntegrity(archived, {
    groundTruthSaltHex: custodianOpeningSecret.saltHex,
    parametersSaltHex: parametersOpeningSecret.saltHex,
    requireArchived: true,
  });
  console.log(JSON.stringify({
    challenge_id: archived.challenge_id,
    initial_estate: archived.initial_estate,
    is_demonstration_only: archived.is_demonstration_only,
    demonstration_notice: 'DEMO_SYNTHETIC_WALKTHROUGH — permanently disqualified from blind qualification credit (DEF-06).',
    final_state: archived.state,
    pre_reveal_blind_eligible: preElig.eligible_as_independent_blind_evidence,
    pre_reveal_ineligible_reasons: preElig.ineligible_reasons,
    post_reveal_blind_eligible: postElig.eligible_as_independent_blind_evidence,
    post_reveal_estate: archived.current_estate,
    parameters_opening_verified: archived.revealed_parameters?.verification?.valid === true,
    integrity_verification: integrity,
    scoring_records: archived.scoring_records,
  }, null, 2));
}

async function main() {
  const [cmd, target, ...rest] = process.argv.slice(2);
  if (cmd === 'demo-pilot' || !cmd) {
    await runDemoPilot();
    return;
  }
  if (cmd === 'verify-packet') {
    if (!target) throw new Error('verify-packet requires a path to a Salon JSON file');
    const flags = parseVerifyFlags(rest);
    const trustedPublicKeys = flags.trustedKeysPath
      ? JSON.parse(fs.readFileSync(flags.trustedKeysPath, 'utf8'))
      : null;
    const raw = fs.readFileSync(target, 'utf8');
    const result = await importAndVerifySalonPacketJson(raw, {
      groundTruthSaltHex: flags.groundTruthSaltHex,
      parametersSaltHex: flags.parametersSaltHex,
      requireArchived: flags.requireArchived,
      trustedPublicKeys,
    });
    const elig = result.packet ? auditSalonBlindEligibility(result.packet) : null;
    console.log(JSON.stringify({
      valid: result.valid,
      verification: result.verification,
      eligibility: elig,
    }, null, 2));
    if (!result.valid) {
      process.exit(1);
    }
    return;
  }
  throw new Error(`Unknown command: ${cmd}. Use 'demo-pilot' or 'verify-packet <file>'.`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
