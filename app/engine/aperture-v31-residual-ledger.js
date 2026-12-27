import { freeze, integer, ratio, sign, text } from './aperture-v31-core.js';

export const SIGNED_RESIDUAL_SCHEMA = 'td613.aperture.signed-residual-ledger/v0.1';

export function compileSignedResidualLedger(entries) {
  if (!Array.isArray(entries) || entries.length === 0) throw new Error('Residual ledger requires declared observations and predictions.');
  const residuals = entries.map(value => {
    const observed = integer(value.observed, 'Observed residual input');
    const predicted = integer(value.predicted, 'Predicted residual input');
    const residual = observed - predicted;
    return {
      snapshot_id: text(value.snapshotId, 'Residual snapshot ID'),
      instrument_id: text(value.instrumentId, 'Residual instrument ID'),
      time_index: integer(value.timeIndex, 'Residual time index', { min: 0 }),
      replicate: integer(value.replicate, 'Residual replicate', { min: 1 }),
      source_status: value.sourceStatus || 'OBSERVED',
      observed,
      predicted,
      residual,
      sign: sign(residual),
      magnitude: Math.abs(residual),
      held_out: value.heldOut === true
    };
  });
  const total = residuals.reduce((sum, value) => sum + value.residual, 0);
  const positive = residuals.filter(value => value.residual > 0).length;
  const negative = residuals.filter(value => value.residual < 0).length;
  const structured = positive > 1 && negative > 1 && total === 0;
  return freeze({
    schema: SIGNED_RESIDUAL_SCHEMA,
    entries: residuals,
    mean_residual: ratio(total, residuals.length),
    sign_counts: { positive, negative, zero: residuals.length - positive - negative },
    state: structured ? 'STRUCTURED_UNEXPLAINED' : residuals.every(value => value.residual === 0) ? 'EXPLAINED' : 'PARTIALLY_EXPLAINED',
    opposed_residuals_cancelled: false,
    source_status_preserved: true,
    evidence_basis: ['observed and predicted integer pairs'],
    observations: residuals, missingness: [], alternatives: [], open_questions: structured ? ['Which alternative model explains the opposed residual structure?'] : [], operator_notes: [], closure: { required: true, status: 'OPEN' }
  });
}

export const PRCS_A_ZERO_BOUNCE_SCHEMA = 'td613.aperture.prcs-a-counter-narrowing-ledger/v1';

/**
 * Chamber IV (SWR-11): Counter-Narrowing Audit & `0-Bounce` Residual Ledger.
 * Operationalizes the exact Eclipse–Omega PRCS-A adjoint of the 5-stage narrowing chain:
 *   D (Magritte ingress) ⊃ C_k(q) (Pipeline Builder Spark/Flink/Rust-DataFusion retrieval)
 *     ⊃ C_kappa(q) (Funnel / OSv2 capacity compression)
 *     ⊃ C_B(q) (CBAC / PBAC / Gatekeeper projection)
 *     ⊃ E(q) (Workshop / AIP registered event)
 * Decomposes omission dominance delta_obs = (|S \ S'| + |S' \ Y|) / N, separating
 * unobserved latent state O = S \ S' from observed-but-unratified 0-bounce suppression
 * O* = S' \ Y, preserving Palantir Phonograph writeback contrast and DDIL telemetry assumptions.
 */
export function auditPrscANarrowingAndZeroBounce({
  queryId = 'prcs-a-query',
  domainIds = [],
  retrievedCkIds = [],
  capacityCkappaIds = [],
  projectedCbIds = [],
  registeredEventIds = [],
  validInteractionCount = 0,
  registeredBounceCount = 0,
  ddilLinkDegraded = false,
  phonographWritebackPresent = false,
} = {}) {
  const uniq = (arr) => [...new Set((Array.isArray(arr) ? arr : []).map(String))];
  const S = uniq(domainIds);
  const Ck = uniq(retrievedCkIds);
  const Ckappa = uniq(capacityCkappaIds);
  const Cb = uniq(projectedCbIds);
  const Y = uniq(registeredEventIds);

  const sPrimeSet = new Set(Ck);
  const ySet = new Set(Y);

  const unobservedO = S.filter((id) => !sPrimeSet.has(id));
  const observedUnratifiedOStar = Ck.filter((id) => !ySet.has(id));
  const N = Math.max(1, S.length);
  const deltaObs = Number(((unobservedO.length + observedUnratifiedOStar.length) / N).toFixed(6));

  const zeroBounceCapture = Number(validInteractionCount) > 0 && Number(registeredBounceCount) === 0;
  const monotonicChainHolds = S.length >= Ck.length && Ck.length >= Ckappa.length && Ckappa.length >= Cb.length && Cb.length >= Y.length;
  const disposition = zeroBounceCapture
    ? 'ZERO_BOUNCE_ADMISSIBILITY_CAPTURE'
    : observedUnratifiedOStar.length > 0
      ? 'OMISSION_DOMINANT_SUPPRESSION_DETECTED'
      : 'NO_ZERO_BOUNCE_CAPTURED';

  return freeze({
    schema: PRCS_A_ZERO_BOUNCE_SCHEMA,
    query_id: String(queryId),
    narrowing_chain: {
      D_magritte_ingress_count: S.length,
      Ck_pipeline_builder_count: Ck.length,
      Ckappa_funnel_osv2_count: Ckappa.length,
      Cb_cbac_pbac_gatekeeper_count: Cb.length,
      E_workshop_aip_registered_count: Y.length,
      monotonic_subset_chain: monotonicChainHolds,
    },
    omission_decomposition: {
      N: S.length,
      unobserved_O_ids: unobservedO,
      observed_unratified_O_star_ids: observedUnratifiedOStar,
      unobserved_O_count: unobservedO.length,
      observed_unratified_O_star_count: observedUnratifiedOStar.length,
      delta_obs: deltaObs,
      S_neq_O_neq_E: true,
      registered_absence_implies_physical_absence: false,
    },
    zero_bounce_audit: {
      valid_interaction_count: Number(validInteractionCount),
      registered_bounce_count: Number(registeredBounceCount),
      zero_bounce_capture_triggered: zeroBounceCapture,
      disposition,
    },
    comparator_context: {
      phonograph_writeback_contrast: Boolean(phonographWritebackPresent),
      ddil_edge_telemetry_degraded: Boolean(ddilLinkDegraded),
      pipeline_engines: ['Magritte', 'Pipeline Builder (Spark/Flink/Rust-DataFusion)', 'Funnel/OSv2', 'CBAC/PBAC/Gatekeeper', 'Workshop/AIP', 'Phonograph'],
    },
    evidence_stratum: 'ev_exact_formal',
    no_scalar_crown: true,
    closure: { required: true, status: 'OPEN' },
  });
}
