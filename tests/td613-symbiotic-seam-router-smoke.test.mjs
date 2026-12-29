/**
 * @fileoverview TD613 Chamber XII · Tier-1 Deterministic Seam Smoke Fixture (`< 1500 ms`, `SWR-36`).
 * Verifies full 12-chamber federated seam traversal, explicit `{ preserved_invariants,
 * transformed_projections, native_retained_handles, unrepresentable_remainder, evidence_vector }`
 * contracts, `no_scalar_crown === true`, locked `ev_external_empirical === 0 / NOT_RUN`,
 * hostile negative controls at every seam, and zero secret echoes.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { runSymbioticFederatedSeamTraversal, SYMBIOTIC_SEAM_ROUTER_SCHEMA } from '../app/engine/td613-symbiotic-seam-router.js';
import { assertFivePlaneAuthorityBoundary } from '../app/engine/td613-unbraided-archive-613-constitution.js';

test('Tier-1 Smoke (< 1500 ms): All 12 Chambers traverse loss-explicitly with explicit seam remainders & 0 secret echoes', async () => {
  const t0 = performance.now();
  const res = await runSymbioticFederatedSeamTraversal({ includeMutantBattery: false });
  const totalMs = performance.now() - t0;

  assert.ok(totalMs < 1500, `Tier-1 smoke exceeded 1500 ms budget: ${totalMs.toFixed(2)} ms`);
  assert.equal(res.schema, SYMBIOTIC_SEAM_ROUTER_SCHEMA);
  assert.equal(res.admitted, true);
  assert.equal(res.disposition, 'FEDERATED_12_CHAMBER_SEAM_TRAVERSAL_COMPLETE_IN_REST');
  assert.equal(res.no_scalar_crown, true);
  assert.equal(res.compulsory_bus_ir_rejected, true);
  assert.equal(res.all_12_chambers_traversed, true);
  assert.equal(res.all_seam_remainders_explicit, true);
  assert.equal(res.seams.length, 3);

  for (const seam of res.seams) {
    assert.ok(Array.isArray(seam.preserved_invariants) && seam.preserved_invariants.length >= 3);
    assert.ok(Array.isArray(seam.transformed_projections) && seam.transformed_projections.length >= 2);
    assert.ok(Array.isArray(seam.native_retained_handles) && seam.native_retained_handles.length >= 2);
    assert.ok(seam.unrepresentable_remainder && Object.keys(seam.unrepresentable_remainder).length >= 2);
    assert.equal(seam.evidence_vector.no_scalar_crown, true);
    assert.equal(seam.evidence_vector.ev_external_empirical.status, 'NOT_RUN');
    assert.equal(seam.evidence_vector.ev_external_empirical.count, 0);
    assert.equal(seam.evidence_vector.ev_external_empirical.empirical_replication_count, 0);
    assert.equal(seam.evidence_vector.ev_external_empirical.western_horizon_empirical_credit, 0);
    assert.equal(seam.evidence_vector.ev_external_empirical.digital_twin_exteriority_credit, 0);
  }

  // Triad Directive 1 Irreducible Seam #2 three-way algebraic non-conflation preserved at final seam
  const finalSeam = res.seams[2];
  assert.equal(finalSeam.unrepresentable_remainder.triad_seam_2_three_way_algebra_strictly_separated, true);

  // Every single boolean stage check across all 12 chambers passes
  for (const [stageName, summary] of Object.entries(res.stage_summaries)) {
    for (const [k, v] of Object.entries(summary)) {
      if (typeof v === 'boolean') {
        assert.equal(v, true, `Stage ${stageName} check failed: ${k}`);
      }
    }
  }

  // Zero-drift 87-quote reconciliation
  assert.equal(res.quote_reconciliation_87.total_quotes, 87);
  assert.equal(res.quote_reconciliation_87.total_swrs, 36);
  assert.equal(res.quote_reconciliation_87.zero_drift_verified, true);
  assert.equal(res.quote_reconciliation_87.missing_quote_count, 0);

  // Standing ceilings strictly preserved & zero secret echoes
  assert.equal(res.standing_ceilings.signing_authority, false);
  assert.equal(res.standing_ceilings.broadcast_authority, false);
  assert.equal(res.standing_ceilings.release_authority, false);
  assert.equal(res.standing_ceilings.induction_authority, false);
  assert.equal(res.standing_ceilings.zeta_bo_status, 'PROVISIONAL_CANDIDATE');
  const serialized = JSON.stringify(res);
  assert.doesNotMatch(serialized, /xprv[a-zA-Z0-9]{20,}|BEGIN PRIVATE KEY|0000000000000000000000000000000000000000000000000000000000000613/);
});

test('Tier-1 Hostile Negative Control: Five-Plane Authority forbids withholding custodian estate on Planes A/B/E', () => {
  for (const plane of ['PLANE_A_ARCHIVE_CUSTODIANSHIP', 'PLANE_B_LOCAL_INSPECTION_MIRROR_OFF', 'PLANE_E_UNTRUSTED_FOREIGN_INGRESS']) {
    const res = assertFivePlaneAuthorityBoundary({ plane, withholdingCustodian: true });
    assert.equal(res.admitted, false);
    assert.equal(res.disposition, 'REJECT_AUTONOMOUS_CUSTODIAN_WITHHOLDING_VIOLATION');
  }
  const orderB = assertFivePlaneAuthorityBoundary({
    plane: 'PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION',
    kineticMutation: true,
    humanConfirmed: false,
  });
  assert.equal(orderB.admitted, false);
  assert.equal(orderB.disposition, 'HOLD_ORDER_B_HUMAN_AUTHORIZATION_REQUIRED');
});
