import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  GOLDEN_EGG_THRESHOLDS,
  WESTERN_HORIZON_GOLDEN_EGG_SCHEMA,
  evaluateGoldenEggEpisodeReadiness
} from '../app/dome-world/western-horizon/golden-egg-readiness-evaluator.js';

const VALID_SHA = 'a'.repeat(64);

const BASE_VALID_EXTERNAL = Object.freeze({
  L: 0.25,
  R: 0.12,
  J: 0.04,
  G: true,
  C: true,
  specimen_origin: 'EXTERNAL_EMPIRICAL',
  custodian_id: 'emergence-hq-external-custodian',
  generator_id: 'independent-blind-generator',
  external_custodian_verified: true,
  precommitment_sha256: VALID_SHA,
  human_reopening_authorized: false
});

test('Prospective prospectus document preserves #1002 at-rest and zero-credit invariants', () => {
  const docPath = path.join(
    process.cwd(),
    'docs/research/western-horizon/WH1002_LOOM_GOLDEN_EGG_EMPIRICAL_CAMPAIGN_PROSPECTUS_V1.md'
  );
  const text = fs.readFileSync(docPath, 'utf8');
  assert.match(text, /DO NOT MERGE/);
  assert.match(text, /western_horizon_empirical_credit = 0/);
  assert.match(text, /L <= 0\.5|L \\le 0\.5/);
  assert.match(text, /R <= 0\.2|R \\le 0\.2/);
  assert.match(text, /J <= 0\.1|J \\le 0\.1/);
});

test('Synthetic episode always receives western_horizon_empirical_credit === 0 and non-circularity HOLD', () => {
  const res = evaluateGoldenEggEpisodeReadiness({
    ...BASE_VALID_EXTERNAL,
    specimen_origin: 'SYNTHETIC',
    human_reopening_authorized: true
  });
  assert.equal(res.schema, WESTERN_HORIZON_GOLDEN_EGG_SCHEMA);
  assert.equal(res.all_five_surfaces_pass, true);
  assert.equal(res.non_circularity_verified, false);
  assert.equal(res.western_horizon_empirical_credit, 0);
  assert.equal(res.disposition, 'HELD_NON_CIRCULARITY_FIREWALL');
  assert.ok(res.blockers.includes('HELD_SYNTHETIC_SPECIMEN_ZERO_EMPIRICAL_CREDIT'));
});

test('Circular custodian === generator overlap is fail-closed rejected', () => {
  const res = evaluateGoldenEggEpisodeReadiness({
    ...BASE_VALID_EXTERNAL,
    custodian_id: 'same-agent',
    generator_id: 'same-agent',
    human_reopening_authorized: true
  });
  assert.equal(res.non_circularity_verified, false);
  assert.equal(res.western_horizon_empirical_credit, 0);
  assert.ok(res.blockers.includes('HELD_CIRCULAR_CUSTODIAN_GENERATOR_OVERLAP'));
});

test('All five E* surface boundary violations fail closed distinctly', () => {
  assert.equal(GOLDEN_EGG_THRESHOLDS.maxL, 0.5);
  assert.equal(GOLDEN_EGG_THRESHOLDS.maxR, 0.2);
  assert.equal(GOLDEN_EGG_THRESHOLDS.maxJ, 0.1);

  const failL = evaluateGoldenEggEpisodeReadiness({ ...BASE_VALID_EXTERNAL, L: 0.51 });
  assert.ok(failL.blockers.includes('HELD_SURFACE_L_EXCEEDED'));
  assert.equal(failL.disposition, 'HELD_E_STAR_SURFACE_FAILURE');

  const failR = evaluateGoldenEggEpisodeReadiness({ ...BASE_VALID_EXTERNAL, R: 0.21 });
  assert.ok(failR.blockers.includes('HELD_SURFACE_R_EXCEEDED'));

  const failJ = evaluateGoldenEggEpisodeReadiness({ ...BASE_VALID_EXTERNAL, J: 0.11 });
  assert.ok(failJ.blockers.includes('HELD_SURFACE_J_EXCEEDED'));

  const failG = evaluateGoldenEggEpisodeReadiness({ ...BASE_VALID_EXTERNAL, G: false });
  assert.ok(failG.blockers.includes('HELD_SURFACE_G_UNSATISFIED'));

  const failC = evaluateGoldenEggEpisodeReadiness({ ...BASE_VALID_EXTERNAL, C: false });
  assert.ok(failC.blockers.includes('HELD_SURFACE_C_UNSATISFIED'));
});

test('Valid external non-circular episode awaits explicit human reopening and never auto-reopens #1002 or self-grants credit', () => {
  const heldAtRest = evaluateGoldenEggEpisodeReadiness(BASE_VALID_EXTERNAL);
  assert.equal(heldAtRest.all_five_surfaces_pass, true);
  assert.equal(heldAtRest.non_circularity_verified, true);
  assert.equal(heldAtRest.disposition, 'READY_PENDING_HUMAN_REOPENING_OF_1002');
  assert.equal(heldAtRest.auto_reopen_issue_1002, false);
  assert.equal(heldAtRest.western_horizon_empirical_credit, 0);

  const reopened = evaluateGoldenEggEpisodeReadiness({
    ...BASE_VALID_EXTERNAL,
    human_reopening_authorized: true
  });
  assert.equal(reopened.disposition, 'ELIGIBLE_FOR_HUMAN_GOLDEN_EGG_ADJUDICATION');
  assert.equal(reopened.eligible_for_human_adjudication, true);
  assert.equal(reopened.human_closure_required, true);
  assert.equal(reopened.auto_reopen_issue_1002, false);
  assert.equal(reopened.western_horizon_empirical_credit, 0);
});
