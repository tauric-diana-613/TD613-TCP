import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const html = fs.readFileSync('app/aperture/tool.html', 'utf8');
const dom = new JSDOM(html, {
  runScripts: 'outside-only',
  url: 'https://td613.test/aperture/'
});
const { window } = dom;
const { document } = window;

const REVIEWED_V33_FAMILY_IDS = Object.freeze([
  'foundation_scan',
  'admissibility_scan',
  'witness_scan',
  'zfp_invariant_scan',
  'moire_scan',
  'rupture_scan',
  'grade_gate_scan',
  'dome_world_compatibility_scan',
  'phason_seam_scan',
  'heterostratigraphic_lattice_scan',
  'ash_readiness_scan',
  'dynamical_field_scan',
  'runtime_spine_scan',
  'sigma_workflow_scan',
  'beta_calibration_scan',
  'mu_bridge_scan',
  'sigma_receipt_scan',
  'legal_synthesis_scan',
  'dromological_runtime_scan',
  'event_rationality_scan',
  'aperture_widening_scan',
  'temporal_sovereignty_scan',
  'anti_epistemicide_research_scan',
  'epistemic_survival_scan',
  'custodial_burden_scan',
  'control_and_falsification_scan',
  'flowcore_context_receipt_scan',
  'reciprocal_bridge_audit',
  'sensor_provenance_scan',
  'authority_classification_scan',
  'open_field_promotion_scan',
  'relation_envelope_scan',
  'human_confirmation_gate_scan',
  'prediction_readiness_scan',
  'formal_closure_scan',
  'task_intent_precedence_scan',
  'quiet_runtime_materiality_scan',
  'typed_epistemic_deficit_scan',
  'conditioning_and_stability_audit',
  'uncertainty_geometry_audit',
  'question_design_posture',
  'classification_replay_stability_hold'
]);

// The Patch Bay is machine-only. Removing scripts must leave the complete
// rendered HTML/CSS/copy/focus surface byte-identical to the reviewed v3.3-alpha body.
const surfaceOnly = html
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/\r\n?/g, '\n')
  .replace(/>\s+</g, '><')
  .trim();
const surfaceDigest = crypto.createHash('sha256').update(surfaceOnly).digest('hex');
assert.equal(Buffer.byteLength(surfaceOnly), 220276);
assert.equal(surfaceDigest, '16165600aea8f55d29736db37a823eeb8849e9918285b9060c4b034d16271d38');
assert.equal((html.match(/<button\b/gi) || []).length, 70);
assert.equal((html.match(/class=["'][^"']*\bsection-label\b/gi) || []).length, 44);
assert.equal((html.match(/<details\b/gi) || []).length, 9);
assert.equal(document.querySelectorAll('#td613AperturePatchBayContract').length, 1);
assert.equal(document.querySelectorAll('#td613AperturePatchBayContract:not(script)').length, 0);

for (const id of [
  'apertureV3TaskIntentRuntime',
  'apertureV28WitnessLabScript',
  'apertureV31TomographyDrawerRuntime',
  'td613AperturePatchBayRuntime'
]) {
  const script = document.getElementById(id);
  assert.ok(script, `missing ${id}`);
  window.eval(script.textContent);
}
document.dispatchEvent(new window.Event('DOMContentLoaded'));

const bay = window.TD613_APERTURE_PATCH_BAY;
assert.ok(bay);
assert.deepEqual(Object.keys(bay).sort(), ['describe', 'play', 'receipt', 'resolve', 'selfTest']);

const described = bay.describe();
assert.equal(described.families.length, 42);
assert.deepEqual(Array.from(described.families, (family) => family.id), Array.from(REVIEWED_V33_FAMILY_IDS));
assert.equal(described.lanes.length, 25);
assert.equal(described.canonicalRoutingExamples.length, 51);
assert.ok(described.availablePorts.every((port) =>
  ['PURE', 'STATEFUL', 'CONTRACT_ONLY', 'DEMO_BOUND'].includes(port.state)));
assert.ok(described.collisions.some((item) =>
  item.qualifiedAddresses.includes('family:phason') &&
  item.qualifiedAddresses.includes('lane:phason')));

const phason = bay.resolve({ requested: ['phason'] });
assert.ok(phason.suggested.includes('family:phason'));
assert.ok(phason.suggested.includes('lane:phason'));
assert.notEqual(phason.suggested.indexOf('family:phason'), phason.suggested.indexOf('lane:phason'));

const giving = bay.resolve({ task: 'Search public donor contribution giving history' });
assert.deepEqual(Array.from(giving.suggested), [
  'port:task-intent',
  'port:witness',
  'port:anti-equivalence',
  'family:phason',
  'port:sigma-receipt'
]);

const plainSelected = window.routeWitnessArtifact({
  artifactName: 'source row',
  artifactType: 'dataset',
  claim: 'selected record for operator comparison',
  selected: ['candidate identity'],
  materials: ['source row']
});
assert.equal(plainSelected.grade.grade, 'SELECTED');
assert.equal(plainSelected.exportStatus, 'conditional');

for (const forcedClaim of [
  'selected record definitively proves identity',
  'selected record will eliminate review',
  'selected record is forced'
]) {
  const forcedSelected = window.routeWitnessArtifact({
    artifactName: 'source row',
    artifactType: 'dataset',
    claim: forcedClaim,
    selected: ['candidate identity'],
    materials: ['source row']
  });
  assert.equal(forcedSelected.exportStatus, 'withheld');
  assert.equal(forcedSelected.grade.selectedProofRisk, true);
}

const played = bay.play({
  task: 'Search public donor contribution giving history',
  dryRun: true,
  input: {
    witness: {
      artifactName: 'source row',
      artifactType: 'dataset',
      claim: 'record observed in the named source',
      materials: ['source row'],
      selected: ['operator candidate'],
      surfaceMatch: 'name and address resemble the candidate',
      governingInvariant: 'human-confirmed identity membership',
      open: ['identity remains under review']
    }
  }
});
assert.equal(played.dryRun, true);
assert.ok(played.receipts.some((item) => item.address === 'port:witness' && item.status === 'INVOKED'));
assert.ok(played.receipts.some((item) => item.address === 'family:phason' && item.status === 'WITHHELD'));
assert.ok(!played.receipts.some((item) => ['STATEFUL', 'DEMO_BOUND'].includes(item.state) && item.status === 'INVOKED'));
assert.equal(played.tomographyResponsiveness.demoBound.phasonSusceptibility, 1.45);

const refused = bay.play({ task: 'Giving history', dryRun: false });
assert.equal(refused.receipts.length, 0);
assert.match(refused.hardStops.join(' '), /dry-run only/i);

const selfTest = bay.selfTest();
assert.equal(selfTest.status, 'pass');
assert.equal(selfTest.counts.families, '42/42');
assert.equal(selfTest.counts.lanes, '25/25');
assert.equal(selfTest.counts.examples, '51/51');
assert.equal(selfTest.counts.witness, '5/5');
assert.equal(selfTest.counts.inventoryContinuity, '1/1');

const tomography = window.APERTURE_V31_TOMOGRAPHY;
assert.deepEqual(Array.from(tomography.inputResponsiveness.responsive), ['temporal_marginals', 'declared_missingness']);
assert.equal(tomography.inputResponsiveness.demoBound.state, 'AT3/TOMOGRAPHY_READY');
assert.match(tomography.inputResponsiveness.law, /not an empirical finding/i);

console.log('aperture-patch-bay.test.mjs passed: 42/42 identity-bound families, 25/25 lanes, 51/51 examples, Witness 5/5, reviewed v3.3-alpha surface verified');
