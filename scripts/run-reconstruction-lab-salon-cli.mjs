#!/usr/bin/env node
/**
 * TD613 Wild Field — Reciprocal Reconstruction Salon CLI
 * Offline collaborative challenge packet utility for Tawanna, O'Malley, Atilla,
 * and authorized collaborators (Section XVII).
 *
 * Usage:
 *   node scripts/run-reconstruction-lab-salon-cli.mjs demo-pilot
 *   node scripts/run-reconstruction-lab-salon-cli.mjs verify-packet <packet.json>
 */

import fs from 'node:fs';
import {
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
  runHybridPhilologicalReconstructor,
  runNaiveStylometricBaselineSolver,
} from '../app/engine/reconstruction-lab/index.js';

async function runDemoPilot() {
  const src = DEFAULT_CALIBRATION_CORPUS[0];
  const pool = DEFAULT_CALIBRATION_CORPUS.map((p) => ({ id: p.id, text: p.text }));
  const draft = createSalonChallengeDraft({
    challengeId: 'SALON-CLI-DEMO-01',
    estate: EXPERIMENTAL_ESTATES.FRESH_COLLABORATOR,
    authorCollaborator: 'Tawanna',
    custodianCollaborator: 'Tawanna',
    targetProperty: 'input_content',
    methodologyNotes: 'CLI collaborative roundtrip pilot.',
  });
  const { packet: committed, custodianOpeningSecret } = await commitSalonChallenge(draft, {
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
    apparatusRevision: '2.0.0-wild-field',
    candidateReceipt: recA,
  });
  p = await commitSalonReconstruction(p, {
    collaboratorId: 'Atilla',
    methodologyDescriptor: 'baseline-naive-stylometric',
    apparatusRevision: '2.0.0-wild-field',
    candidateReceipt: recB,
  });
  const preElig = auditSalonBlindEligibility(p);
  const reimported = importSalonPacketJson(exportSalonPacketJson(p));
  const revealed = await revealSalonGroundTruth(reimported, {
    groundTruthPayload: { source_id: src.id },
    saltHex: custodianOpeningSecret.saltHex,
  });
  const postElig = auditSalonBlindEligibility(revealed);
  const scored = scoreSalonChallenge(revealed, {
    evaluatorId: 'Tawanna',
    scorerFn: ({ groundTruth, submission }) => ({
      matched: submission.committed_receipt.candidate_reconstruction === groundTruth.source_id,
      recovery_mode: submission.committed_receipt.recovery_mode,
    }),
  });
  const archived = transitionSalonTerminal(scored, SALON_LIFECYCLE_STATES.ARCHIVED, 'Archived after pilot.');
  console.log(JSON.stringify({
    challenge_id: archived.challenge_id,
    final_state: archived.state,
    pre_reveal_blind_eligible: preElig.eligible_as_independent_blind_evidence,
    post_reveal_blind_eligible: postElig.eligible_as_independent_blind_evidence,
    post_reveal_estate: archived.current_estate,
    scoring_records: archived.scoring_records,
  }, null, 2));
}

async function main() {
  const [cmd, target] = process.argv.slice(2);
  if (cmd === 'demo-pilot' || !cmd) {
    await runDemoPilot();
    return;
  }
  if (cmd === 'verify-packet') {
    if (!target) throw new Error('verify-packet requires a path to a Salon JSON file');
    const raw = fs.readFileSync(target, 'utf8');
    const pkt = importSalonPacketJson(raw);
    const elig = auditSalonBlindEligibility(pkt);
    console.log(JSON.stringify({
      valid_schema: true,
      challenge_id: pkt.challenge_id,
      state: pkt.state,
      current_estate: pkt.current_estate,
      eligibility: elig,
    }, null, 2));
    return;
  }
  throw new Error(`Unknown command: ${cmd}. Use 'demo-pilot' or 'verify-packet <file>'.`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
