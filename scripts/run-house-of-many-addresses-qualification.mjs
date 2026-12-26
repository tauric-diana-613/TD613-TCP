#!/usr/bin/env node
/**
 * TD613 Wild Field · Recon Salon — The House of Many Addresses (V2 Qualification Runner)
 *
 * Runs end-to-end deterministic verification across:
 *   - Native OS-authenticated IPC Secret Boundary (synthetic vectors + 16 published vectors)
 *   - Executable TD613 Estate Crosswalk (8 subsystem probes)
 *   - All 4 Comparative Architecture Experiments + Holonomy/Path-Dependence + XOR Composition
 *   - Mandatory E2E Synthetic Exam + Defeating Counterworld Twin + 10 Adversarial Traps
 *   - Symbiotic Receiver-Relative Non-Disclosure + Four-Way Custody Exit
 *
 * Usage:
 *   node scripts/run-house-of-many-addresses-qualification.mjs
 *   node scripts/run-house-of-many-addresses-qualification.mjs --write-receipt
 */

import fs from 'node:fs';
import path from 'node:path';

import {
  HOUSE_OF_MANY_ADDRESSES_ANNEX,
  runExecutableCrosswalkVerification,
  runAllHouseComparativeExperiments,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/index.js';
import {
  THOMA_RELEASE_VERSION,
  RECON_SALON_PRESENTATION_VERSION,
} from '../app/engine/recon-salon-v3/thoma-version.js';
import {
  RECEIVER_CLASSES,
  auditDerivationProvenanceRelease,
  exportHousePublicEvidencePacket,
} from '../app/engine/recon-salon-v3/observatory/symbiotic-packets.js';
import {
  createCustodyLifecycle,
  executeFourWayCustodyExit,
} from '../app/engine/recon-salon-v3/observatory/custody-exit.js';
import { runSyntheticNativeBoundaryQualification } from '../native/house-secret-boundary/synthetic-harness.mjs';
import { verifyPublishedCryptoVectors } from '../native/house-secret-boundary/crypto-profiles.mjs';
import { verifyReleaseManifest } from '../native/house-secret-boundary/manifest.mjs';

const writeReceipt = process.argv.includes('--write-receipt');
const root = process.cwd();

async function main() {
  const [nativeQual, crosswalk, experiments] = await Promise.all([
    runSyntheticNativeBoundaryQualification(),
    runExecutableCrosswalkVerification(),
    runAllHouseComparativeExperiments(),
  ]);
  const cryptoVectors = verifyPublishedCryptoVectors();
  const manifestVerify = verifyReleaseManifest();

  const vaultBlocked = await exportHousePublicEvidencePacket({
    receiverClass: RECEIVER_CLASSES.OPERATOR_PRIVATE_VAULT,
    includeSecretMaterialAttempt: true,
    secretFixtureTokens: ['SYNTH_SECRET_TOKEN_01'],
  });
  const wwwRelabelBlocked = auditDerivationProvenanceRelease({
    relationships: [{ relationshipId: 'r_priv', dataClass: 'DERIVATION_PROVENANCE_PRIVATE', sourceScope: 'WWW', relabelToWww: true }],
  }, { receiverClass: RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT });

  const lifecycle = createCustodyLifecycle();
  let stopped = false;
  lifecycle.registerLocalBoundary({ stop() { stopped = true; } });
  const fourWayExit = await executeFourWayCustodyExit({
    lifecycle,
    exitReason: 'VERIFIED_EXIT',
    locationProtocol: 'file:',
    externalReceiversPreviouslyNotified: ['SYNTH_RPC_OBSERVER'],
    localStore: {},
    sessionStore: {},
  });

  const receipt = {
    schema: 'td613.wild-field.house-of-many-addresses.qualification-receipt/v2',
    thoma_release_version: THOMA_RELEASE_VERSION,
    presentation_layer_version: RECON_SALON_PRESENTATION_VERSION,
    commission_id: HOUSE_OF_MANY_ADDRESSES_ANNEX.commission_id,
    generated_at_utc: new Date().toISOString(),
    baseline_main_commit: HOUSE_OF_MANY_ADDRESSES_ANNEX.baseline_main_commit,
    baseline_deployment_receipt: HOUSE_OF_MANY_ADDRESSES_ANNEX.baseline_deployment_receipt,
    operator_baseline_personal_observation: HOUSE_OF_MANY_ADDRESSES_ANNEX.operator_baseline_personal_observation,
    constitutional_constraints: {
      external_third_party_mnemonics_prohibited: true,
      live_signing_and_broadcast_prohibited: true,
      western_horizon_empirical_credit: 0,
      golden_egg_status: 'HELD',
      issue_405_triggered: false,
      giving_credentials_isolated: true,
    },
    qualified: Boolean(
      nativeQual.passed
      && cryptoVectors.all_passed
      && manifestVerify.verified
      && crosswalk.all_executable_probes_passed
      && experiments.all_passed
      && vaultBlocked.blocked === true
      && wwwRelabelBlocked.passed === false
      && stopped === true
      && fourWayExit.postconditions.privateProcessTermination.status === 'TERMINATED_CLEANLY'
      && fourWayExit.postconditions.residualExternalNotice.universalPhysicalErasureClaimed === false,
    ),
    native_secret_boundary: nativeQual,
    published_crypto_vectors: {
      vector_count: cryptoVectors.vector_count,
      all_passed: cryptoVectors.all_passed,
      manifest_sha256: manifestVerify.manifest_sha256,
    },
    estate_crosswalk: {
      subsystem_count: crosswalk.subsystem_count,
      all_executable_probes_passed: crosswalk.all_executable_probes_passed,
      probes: crosswalk.probes,
    },
    experiments_summary: {
      all_passed: experiments.all_passed,
      exp1_rows: experiments.experiment_1_enumeration_vs_constraint.rows,
      exp2_relational_traps_caught: `${experiments.experiment_2_flat_vs_relational.relational_traps_caught}/${experiments.experiment_2_flat_vs_relational.trap_count}`,
      exp3_brier_improvement_synthetic: experiments.experiment_3_static_vs_adaptive_pedagogy.brier_improvement_synthetic,
      exp4_minimax_invariant: experiments.experiment_4_prior_sensitivity_acquisition.minimax_invariant_under_misspecified_prior,
      holonomy_bifurcation: experiments.holonomic_loop_experiment.bifurcation_theorem_witnessed,
      xor_composition_verified: experiments.composition_lab_suite.estate_expressiveness_audit.prototype_verified,
      mandatory_e2e_exam_passed: experiments.mandatory_e2e_synthetic_exam.passed,
    },
    custody_and_disclosure: {
      operator_secret_material_blocked_even_in_vault: vaultBlocked.blocked,
      prohibited_www_relabeling_blocked: !wwwRelabelBlocked.passed,
      four_way_exit_verified: stopped && fourWayExit.residualAudit.passed,
    },
  };

  if (writeReceipt) {
    const outDir = path.join(root, 'docs', 'research', 'wild-field', 'house-of-many-addresses');
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'QUALIFICATION_RECEIPT_HMA_V2.json'), `${JSON.stringify(receipt, null, 2)}\n`, 'utf8');
  }

  console.log(JSON.stringify(receipt, null, 2));
  if (!receipt.qualified) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
