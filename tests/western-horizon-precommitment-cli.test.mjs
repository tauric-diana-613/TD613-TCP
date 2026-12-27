import assert from 'node:assert/strict';
import test from 'node:test';

import {
  WH1002_PRECOMMIT_SCHEMA,
  computeWh1002PrecommitmentDigest,
  verifyWh1002PrecommitmentBundle
} from '../scripts/verify-wh1002-precommitment.mjs';

function makeValidBundle(overrides = {}) {
  const payload = {
    campaign_id: 'WH1002-PROSPECTIVE-TRIAL-01',
    specimen_digest: 'a'.repeat(64),
    sealed_at_utc: '2026-12-20T00:00:00.000Z',
    specimen_origin: 'EXTERNAL_EMPIRICAL',
    custodian_id: 'external-custodian-alpha',
    generator_id: 'td613-loom-generator',
    preregistered_surfaces: ['L', 'R', 'J', 'G', 'C'],
    surface_definitions: {
      L: { name: 'Observer Leakage', unit: 'bits', bound: 'L <= 0.5 bits' },
      R: { name: 'Reconstruction Distance', bound: 'R <= 0.2' },
      J: { name: 'Joining Synergy', unit: 'bits', bound: 'J <= 0.1 bits' },
      G: { name: 'Empirical Binding', bound: 'G empirical binding on one qualified immutable episode' },
      C: { name: 'Observed Matched Return', bound: 'C observed matched return on one qualified immutable episode' }
    },
    same_episode_binding: {
      episode_id: 'wh1002-episode-001',
      custody_id: 'wh1002-custody-001',
      comparison_frame_id: 'wh1002-frame-001',
      control_route_id: 'route-control-alpha',
      protected_route_id: 'route-protected-beta',
      control_return_id: 'return-control-alpha',
      protected_return_id: 'return-protected-beta',
      return_pair_observed: true
    }
  };
  return {
    commitment_payload: payload,
    precommitment_sha256: computeWh1002PrecommitmentDigest(payload),
    sealed_at_utc: payload.sealed_at_utc,
    executed_at_utc: '2026-12-21T00:00:00.000Z',
    specimen_origin: payload.specimen_origin,
    custodian_id: payload.custodian_id,
    generator_id: payload.generator_id,
    external_custodian_verified: true,
    human_reopening_authorized: false,
    episode: { L: 0.25, R: 0.1, J: 0.04, G: true, C: true },
    ...overrides
  };
}

test('RPB-B-24: Valid pre-committed external bundle passes canonical digest/chronology/non-circularity while keeping empirical_credit=0 & issue #1002 held', async () => {
  const res = await verifyWh1002PrecommitmentBundle(makeValidBundle());
  assert.equal(res.schema, WH1002_PRECOMMIT_SCHEMA);
  assert.equal(res.precommitment_verified, true);
  assert.equal(res.chronology_monotonic, true);
  assert.deepEqual(res.blockers, []);
  assert.equal(res.golden_egg_earned, false);
  assert.equal(res.western_horizon_empirical_credit, 0);
  assert.equal(res.zeta_bo_empirical_credit, 0);
  assert.equal(res.digital_twin_exteriority_credit, 0);
  assert.equal(res.auto_reopen_issue_1002, false);
  assert.equal(res.disposition, 'READY_PENDING_HUMAN_REOPENING_OF_1002');
});

test('RPB-B-24: Hostile negative controls reject HASH_MISMATCH, RETROACTIVE_SEAL_TIMESTAMP, CIRCULAR_CUSTODIAN_OVERLAP, SYNTHETIC/DIGITAL_TWIN, surface drift & proxy substitution', async () => {
  const badHash = await verifyWh1002PrecommitmentBundle(makeValidBundle({ precommitment_sha256: 'f'.repeat(64) }));
  assert.equal(badHash.precommitment_verified, false);
  assert.ok(badHash.blockers.includes('HASH_MISMATCH'));
  assert.equal(badHash.western_horizon_empirical_credit, 0);

  const retro = await verifyWh1002PrecommitmentBundle(makeValidBundle({
    sealed_at_utc: '2026-12-22T00:00:00.000Z',
    executed_at_utc: '2026-12-21T00:00:00.000Z'
  }));
  assert.equal(retro.precommitment_verified, false);
  assert.ok(retro.blockers.includes('RETROACTIVE_SEAL_TIMESTAMP'));
  assert.equal(retro.chronology_monotonic, false);

  const circular = await verifyWh1002PrecommitmentBundle(makeValidBundle({
    custodian_id: 'td613-loom-generator',
    generator_id: 'td613-loom-generator'
  }));
  assert.equal(circular.precommitment_verified, false);
  assert.ok(circular.blockers.includes('CIRCULAR_CUSTODIAN_OVERLAP'));

  const synth = await verifyWh1002PrecommitmentBundle(makeValidBundle({
    specimen_origin: 'SYNTHETIC'
  }));
  assert.equal(synth.precommitment_verified, false);
  assert.ok(synth.blockers.includes('SYNTHETIC_ORIGIN_HELD'));
  assert.equal(synth.western_horizon_empirical_credit, 0);

  const twin = await verifyWh1002PrecommitmentBundle(makeValidBundle({
    specimen_origin: 'DIGITAL_TWIN'
  }));
  assert.equal(twin.precommitment_verified, false);
  assert.ok(twin.blockers.includes('DIGITAL_TWIN_ZERO_EXTERIORITY_CREDIT'));
  assert.equal(twin.digital_twin_exteriority_credit, 0);
  assert.equal(twin.golden_egg_earned, false);

  const drifted = await verifyWh1002PrecommitmentBundle(makeValidBundle({
    surface_definitions: {
      J: { name: 'Drift / Instability Jump Bound (Aperture)' },
      G: { name: 'Governance & Provenance Gate (ZETA-BO)' }
    }
  }));
  assert.equal(drifted.precommitment_verified, false);
  assert.equal(drifted.disposition, 'HELD_CANONICAL_SURFACE_DRIFT');
  assert.ok(drifted.blockers.includes('HELD_CANONICAL_SURFACE_DRIFT'));

  const proxy = await verifyWh1002PrecommitmentBundle(makeValidBundle({
    same_episode_binding: {
      episode_id: 'wh1002-episode-001',
      custody_id: 'wh1002-custody-001',
      comparison_frame_id: 'wh1002-frame-001',
      control_route_id: 'route-a',
      protected_route_id: 'route-b',
      control_return_id: 'ret-a',
      protected_return_id: 'ret-b',
      return_pair_observed: true,
      return_proxy_kind: 'recovery_tail'
    }
  }));
  assert.equal(proxy.precommitment_verified, false);
  assert.ok(proxy.blockers.includes('HELD_PROXY_SUBSTITUTION_REJECTED'));

  // Smuggled drift inside commitment_payload must not be masked by a clean top-level surface_definitions
  const smuggledPayload = {
    campaign_id: 'WH1002-SMUGGLED-DRIFT',
    surface_definitions: {
      J: { name: 'Drift / Instability Jump Bound (Aperture)' }
    }
  };
  const smuggled = await verifyWh1002PrecommitmentBundle(makeValidBundle({
    commitment_payload: smuggledPayload,
    precommitment_sha256: computeWh1002PrecommitmentDigest(smuggledPayload),
    surface_definitions: {
      L: { name: 'Observer Leakage', unit: 'bits' },
      R: { name: 'Reconstruction Distance' },
      J: { name: 'Joining Synergy', unit: 'bits' },
      G: { name: 'Empirical Binding' },
      C: { name: 'Observed Matched Return' }
    }
  }));
  assert.equal(smuggled.precommitment_verified, false);
  assert.equal(smuggled.disposition, 'HELD_CANONICAL_SURFACE_DRIFT');
  assert.ok(smuggled.blockers.includes('HELD_CANONICAL_SURFACE_DRIFT'));

  // C-2 hostile controls: unbound metadata, outer tamper mismatch, NaN/undefined canonicalization, missing binding
  const unboundPayload = { campaign_id: 'WH1002-UNBOUND' };
  const unboundRes = await verifyWh1002PrecommitmentBundle(makeValidBundle({
    commitment_payload: unboundPayload,
    precommitment_sha256: computeWh1002PrecommitmentDigest(unboundPayload)
  }));
  assert.equal(unboundRes.precommitment_verified, false);
  assert.ok(unboundRes.blockers.includes('HELD_UNBOUND_PRECOMMITMENT_METADATA'));

  const tamperedOuter = await verifyWh1002PrecommitmentBundle(makeValidBundle({
    custodian_id: 'tampered-custodian-outside-digest'
  }));
  assert.equal(tamperedOuter.precommitment_verified, false);
  assert.ok(tamperedOuter.blockers.includes('HELD_PRECOMMITMENT_FIELD_MISMATCH'));

  assert.throws(() => computeWh1002PrecommitmentDigest({ a: Number.NaN }), /UNSERIALIZABLE_COMMITMENT_VALUE/);
  assert.throws(() => computeWh1002PrecommitmentDigest({ a: undefined }), /UNSERIALIZABLE_COMMITMENT_VALUE/);

  const noFallback = await verifyWh1002PrecommitmentBundle(makeValidBundle(), {
    evaluatorModulePath: 'nonexistent/missing-canonical-evaluator.js'
  });
  assert.equal(noFallback.precommitment_verified, false);
  assert.equal(noFallback.disposition, 'HELD_CANONICAL_EVALUATOR_UNAVAILABLE');
  assert.ok(noFallback.blockers.includes('HELD_CANONICAL_EVALUATOR_UNAVAILABLE'));

  const canonicalUsed = await verifyWh1002PrecommitmentBundle(makeValidBundle());
  assert.equal(canonicalUsed.evaluator_source, 'PR1867_CANONICAL_EVALUATOR');

  // AP-15 hostile regression: rejected/abstained Aperture estimator audit must fail closed at precommitment level
  const validWithBadAperture = makeValidBundle();
  validWithBadAperture.episode = {
    ...validWithBadAperture.episode,
    aperture_estimator_audit: { valid: false, disposition: 'REJECT', uncertainty_status: 'INVALID' }
  };
  const badAperture = await verifyWh1002PrecommitmentBundle(validWithBadAperture);
  assert.equal(badAperture.precommitment_verified, false);
  assert.equal(badAperture.disposition, 'HELD_APERTURE_ESTIMATOR_AUDIT_FAILED');
  assert.ok(badAperture.blockers.includes('HELD_APERTURE_ESTIMATOR_AUDIT_FAILED'));
  assert.equal(badAperture.canonical_evaluator_present, true);
  assert.equal(badAperture.evaluator_source, 'PR1867_CANONICAL_EVALUATOR');
  assert.equal(badAperture.readiness.eligible_for_human_adjudication, false);
});
