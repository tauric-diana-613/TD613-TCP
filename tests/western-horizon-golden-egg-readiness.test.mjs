import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  CANONICAL_GOLDEN_EGG_SURFACE_DEFINITIONS,
  CANONICAL_LINEAGE_ANCHOR,
  GOLDEN_EGG_THRESHOLDS,
  WESTERN_HORIZON_GOLDEN_EGG_SCHEMA,
  ZETA_BO_DESIGN_ONLY_BOUNDARY,
  auditGoldenEggSurfaceDefinitions,
  evaluateGoldenEggEpisodeReadiness
} from '../app/dome-world/western-horizon/golden-egg-readiness-evaluator.js';

const VALID_SHA = 'a'.repeat(64);

const VALID_SAME_EPISODE_BINDING = Object.freeze({
  episode_id: 'wh1002-episode-001',
  custody_id: 'wh1002-custody-001',
  comparison_frame_id: 'wh1002-frame-001',
  control_route_id: 'route-control-alpha',
  protected_route_id: 'route-protected-beta',
  control_return_id: 'return-control-alpha',
  protected_return_id: 'return-protected-beta',
  return_pair_observed: true
});

const BASE_VALID_EXTERNAL = Object.freeze({
  L: 0.25,
  R: 0.12,
  J: 0.04,
  G: true,
  C: true,
  same_episode_binding: VALID_SAME_EPISODE_BINDING,
  specimen_origin: 'EXTERNAL_EMPIRICAL',
  custodian_id: 'emergence-hq-external-custodian',
  generator_id: 'independent-blind-generator',
  external_custodian_verified: true,
  precommitment_sha256: VALID_SHA,
  human_reopening_authorized: false
});

test('Prospective prospectus restores canonical (L,R,J,G,C) lineage definitions and contains zero drifted labels', () => {
  const docPath = path.join(
    process.cwd(),
    'docs/research/western-horizon/WH1002_LOOM_GOLDEN_EGG_EMPIRICAL_CAMPAIGN_PROSPECTUS_V1.md'
  );
  const text = fs.readFileSync(docPath, 'utf8');
  assert.match(text, /DO NOT MERGE/);
  assert.match(text, /golden_egg_earned = false/);
  assert.match(text, /western_horizon_empirical_credit = 0/);
  assert.match(text, /zeta_bo_empirical_credit = 0/);
  assert.match(text, /digital_twin_exteriority_credit = 0/);
  assert.match(text, /L <= 0\.5 bits/);
  assert.match(text, /R <= 0\.2/);
  assert.match(text, /J <= 0\.1 bits/);
  assert.match(text, /Observer Leakage/);
  assert.match(text, /Reconstruction Distance/);
  assert.match(text, /Joining Synergy/);
  assert.match(text, /Empirical Binding/);
  assert.match(text, /Observed Matched Return/);
  assert.match(text, /dollhouse\/lineage\/README\.md:15/);
  assert.match(text, /APERTURE_BROWSER_FINDINGS\.md:66/);
  assert.match(text, /PR #1868/);

  // Negative controls: drifted non-canonical surface titles must never reappear in prospectus
  assert.doesNotMatch(text, /Drift \/ Instability Jump Bound/i);
  assert.doesNotMatch(text, /Governance & Provenance Gate/i);
  assert.doesNotMatch(text, /Custody & Non-Circularity Gate/i);
  assert.doesNotMatch(text, /audit \$J \\le 0\.10\$/i);
});

test('Canonical surface definitions and ZETA-BO design-only boundary are pinned and immutable', () => {
  assert.equal(CANONICAL_GOLDEN_EGG_SURFACE_DEFINITIONS.L.unit, 'bits');
  assert.equal(CANONICAL_GOLDEN_EGG_SURFACE_DEFINITIONS.J.unit, 'bits');
  assert.equal(CANONICAL_GOLDEN_EGG_SURFACE_DEFINITIONS.J.canonical_name, 'Joining Synergy');
  assert.equal(CANONICAL_GOLDEN_EGG_SURFACE_DEFINITIONS.G.canonical_name, 'Empirical Binding');
  assert.equal(CANONICAL_GOLDEN_EGG_SURFACE_DEFINITIONS.C.canonical_name, 'Observed Matched Return');
  assert.equal(CANONICAL_LINEAGE_ANCHOR.readme_anchor, 'dollhouse/lineage/README.md:15');
  assert.equal(ZETA_BO_DESIGN_ONLY_BOUNDARY.alters_canonical_surfaces, false);
  assert.equal(ZETA_BO_DESIGN_ONLY_BOUNDARY.zeta_bo_empirical_credit, 0);
  assert.equal(ZETA_BO_DESIGN_ONLY_BOUNDARY.western_horizon_empirical_credit, 0);
  assert.equal(ZETA_BO_DESIGN_ONLY_BOUNDARY.digital_twin_exteriority_credit, 0);
});

test('Hostile drift control: drifted J/G/C definitions or missing bits units fail closed with HELD_CANONICAL_SURFACE_DRIFT', () => {
  const driftedAudit = auditGoldenEggSurfaceDefinitions({
    L: { name: 'Observer Leakage', unit: 'bits' },
    R: { name: 'Reconstruction Distance' },
    J: { name: 'Drift / Instability Jump Bound (Aperture replay-envelope)' },
    G: { name: 'Governance & Provenance Gate (ZETA-BO RPC aliasing)' },
    C: { name: 'Custody & Non-Circularity Gate' }
  });
  assert.equal(driftedAudit.drift_detected, true);
  assert.ok(driftedAudit.blockers.includes('HELD_CANONICAL_SURFACE_DRIFT'));
  assert.ok(driftedAudit.violations.some((v) => v.startsWith('SURFACE_J_')));
  assert.ok(driftedAudit.violations.some((v) => v.startsWith('SURFACE_G_')));
  assert.ok(driftedAudit.violations.some((v) => v.startsWith('SURFACE_C_')));

  const missingBits = auditGoldenEggSurfaceDefinitions({
    L: { name: 'Observer Leakage', criterion: 'L <= 0.5' },
    J: { name: 'Joining Synergy', criterion: 'J <= 0.1' }
  });
  assert.equal(missingBits.drift_detected, true);
  assert.ok(missingBits.violations.includes('SURFACE_L_MISSING_BITS_UNIT'));
  assert.ok(missingBits.violations.includes('SURFACE_J_MISSING_BITS_UNIT'));

  const res = evaluateGoldenEggEpisodeReadiness({
    ...BASE_VALID_EXTERNAL,
    human_reopening_authorized: true,
    surface_definitions: {
      J: 'Drift / Instability Jump Bound'
    }
  });
  assert.equal(res.disposition, 'HELD_CANONICAL_SURFACE_DRIFT');
  assert.equal(res.all_five_surfaces_pass, false);
  assert.equal(res.eligible_for_human_adjudication, false);
  assert.equal(res.golden_egg_earned, false);
  assert.ok(res.blockers.includes('HELD_CANONICAL_SURFACE_DRIFT'));
});

test('Synthetic and digital-twin / CEGIS sandbox origins always earn zero empirical & exteriority credit', () => {
  for (const origin of ['SYNTHETIC', 'DIGITAL_TWIN', 'CEGIS_SANDBOX', 'ZETA_BO_TWIN']) {
    const res = evaluateGoldenEggEpisodeReadiness({
      ...BASE_VALID_EXTERNAL,
      specimen_origin: origin,
      human_reopening_authorized: true
    });
    assert.equal(res.schema, WESTERN_HORIZON_GOLDEN_EGG_SCHEMA);
    assert.equal(res.all_five_surfaces_pass, true);
    assert.equal(res.non_circularity_verified, false);
    assert.equal(res.golden_egg_earned, false);
    assert.equal(res.western_horizon_empirical_credit, 0);
    assert.equal(res.zeta_bo_empirical_credit, 0);
    assert.equal(res.digital_twin_exteriority_credit, 0);
    assert.equal(res.disposition, 'HELD_NON_CIRCULARITY_FIREWALL');
    assert.ok(res.blockers.includes('HELD_SYNTHETIC_SPECIMEN_ZERO_EMPIRICAL_CREDIT'));
    if (origin !== 'SYNTHETIC') {
      assert.ok(res.blockers.includes('HELD_DIGITAL_TWIN_ZERO_EXTERIORITY_CREDIT'));
    }
  }
});

test('Same-episode distinct route/return enforcement rejects collapsed routes and recovery_tail / matched_reader_validation proxies', () => {
  const collapsedRoutes = evaluateGoldenEggEpisodeReadiness({
    ...BASE_VALID_EXTERNAL,
    same_episode_binding: {
      ...VALID_SAME_EPISODE_BINDING,
      control_route_id: 'same-route',
      protected_route_id: 'same-route'
    }
  });
  assert.equal(collapsedRoutes.all_five_surfaces_pass, false);
  assert.equal(collapsedRoutes.disposition, 'HELD_E_STAR_SURFACE_FAILURE');
  assert.ok(collapsedRoutes.blockers.includes('HELD_COLLAPSED_CONTROL_AND_PROTECTED_ROUTES'));

  for (const proxy of ['recovery_tail', 'matched_reader_validation']) {
    const proxyRes = evaluateGoldenEggEpisodeReadiness({
      ...BASE_VALID_EXTERNAL,
      same_episode_binding: {
        ...VALID_SAME_EPISODE_BINDING,
        return_proxy_kind: proxy
      }
    });
    assert.equal(proxyRes.all_five_surfaces_pass, false);
    assert.equal(proxyRes.disposition, 'HELD_E_STAR_SURFACE_FAILURE');
    assert.ok(proxyRes.blockers.includes('HELD_PROXY_SUBSTITUTION_REJECTED'));
  }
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

test('All five E* surface boundary violations fail closed distinctly with canonical units', () => {
  assert.equal(GOLDEN_EGG_THRESHOLDS.maxL, 0.5);
  assert.equal(GOLDEN_EGG_THRESHOLDS.maxR, 0.2);
  assert.equal(GOLDEN_EGG_THRESHOLDS.maxJ, 0.1);
  assert.equal(GOLDEN_EGG_THRESHOLDS.units.L, 'bits');
  assert.equal(GOLDEN_EGG_THRESHOLDS.units.J, 'bits');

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
  assert.equal(heldAtRest.golden_egg_earned, false);
  assert.equal(heldAtRest.western_horizon_empirical_credit, 0);
  assert.equal(heldAtRest.zeta_bo_empirical_credit, 0);
  assert.equal(heldAtRest.digital_twin_exteriority_credit, 0);
  assert.equal(heldAtRest.surfaces.L.unit, 'bits');
  assert.equal(heldAtRest.surfaces.J.unit, 'bits');

  const reopened = evaluateGoldenEggEpisodeReadiness({
    ...BASE_VALID_EXTERNAL,
    human_reopening_authorized: true
  });
  assert.equal(reopened.disposition, 'ELIGIBLE_FOR_HUMAN_GOLDEN_EGG_ADJUDICATION');
  assert.equal(reopened.eligible_for_human_adjudication, true);
  assert.equal(reopened.human_closure_required, true);
  assert.equal(reopened.auto_reopen_issue_1002, false);
  assert.equal(reopened.golden_egg_earned, false);
  assert.equal(reopened.western_horizon_empirical_credit, 0);
});

test('Coalition C-2 & AP-15 Hardening: omitted same_episode_binding on G/C=true fails closed, partial surface_definitions fails closed, and optional aperture_estimator_audit stays non-drifting', () => {
  const { same_episode_binding: _omitted, ...withoutBinding } = BASE_VALID_EXTERNAL;
  const missingBind = evaluateGoldenEggEpisodeReadiness({
    ...withoutBinding,
    human_reopening_authorized: true
  });
  assert.equal(missingBind.all_five_surfaces_pass, false);
  assert.equal(missingBind.disposition, 'HELD_E_STAR_SURFACE_FAILURE');
  assert.ok(missingBind.blockers.includes('HELD_MISSING_SAME_EPISODE_BINDING'));

  const partialDefs = auditGoldenEggSurfaceDefinitions({
    L: { name: 'Observer Leakage', unit: 'bits' },
    R: { name: 'Reconstruction Distance' }
  });
  assert.equal(partialDefs.drift_detected, true);
  assert.ok(partialDefs.violations.includes('SURFACE_J_MISSING_DEFINITION'));
  assert.ok(partialDefs.violations.includes('SURFACE_G_MISSING_DEFINITION'));
  assert.ok(partialDefs.violations.includes('SURFACE_C_MISSING_DEFINITION'));

  const withApertureAudit = evaluateGoldenEggEpisodeReadiness({
    ...BASE_VALID_EXTERNAL,
    aperture_estimator_audit: {
      schema: 'td613.aperture.estimator-audit/v1',
      deficit_class: 'NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT',
      uncertainty_status: 'VALID_DECLARED',
      valid: true
    }
  });
  assert.equal(withApertureAudit.disposition, 'READY_PENDING_HUMAN_REOPENING_OF_1002');
  assert.equal(withApertureAudit.aperture_estimator_audit.deficit_class, 'NO_DECLARED_LOCAL_IDENTIFIABILITY_DEFICIT');
  assert.equal(withApertureAudit.aperture_estimator_audit_status.valid, true);
  assert.equal(withApertureAudit.zeta_bo_design_only_boundary.alters_canonical_surfaces, false);

  // HIDDEN YES #8 (AP-15 fail-closed enforcement): rejected/abstained/undeclared/malformed estimator audits must HOLD
  const hostileAudits = [
    { valid: false, disposition: 'PROPOSE', uncertainty_status: 'VALID_DECLARED' },
    { valid: true, disposition: 'REJECT', uncertainty_status: 'VALID_DECLARED' },
    { valid: true, disposition: 'ABSTAIN', uncertainty_status: 'VALID_DECLARED' },
    { valid: true, disposition: 'ASK_NOTHING', uncertainty_status: 'UNDECLARED' },
    'malformed-string-audit',
    ['malformed-array-audit']
  ];
  for (const badAudit of hostileAudits) {
    const held = evaluateGoldenEggEpisodeReadiness({
      ...BASE_VALID_EXTERNAL,
      human_reopening_authorized: true,
      aperture_estimator_audit: badAudit
    });
    assert.equal(held.disposition, 'HELD_APERTURE_ESTIMATOR_AUDIT_FAILED');
    assert.equal(held.eligible_for_human_adjudication, false);
    assert.equal(held.aperture_estimator_audit_status.valid, false);
    assert.ok(held.blockers.includes('HELD_APERTURE_ESTIMATOR_AUDIT_FAILED'));
    assert.equal(held.golden_egg_earned, false);
    assert.equal(held.western_horizon_empirical_credit, 0);
  }
});
