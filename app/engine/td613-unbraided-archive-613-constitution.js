/**
 * @fileoverview TD613 · Wild Field Emergent Commission V1.3 Constitutional Spine:
 * Five-Plane Authority Interface Matrix, Six-Stratum Non-Fungible Evidence Vector,
 * SWR-01..SWR-36 Registry & Q01..Q87 Three-Way Reconciliation Engine.
 *
 * Pure zero-external-dependency ESM (offline-standalone & export-dollhouse.mjs compatible).
 * Heritage: Tauric Diana — Crimean heritage custodianship · Khona\u200Clit-po · U+10D613 · 𝌋
 * Canonical binding: TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51] · SHI#:TD613-SH-9B07D8B-78C5B2F3
 */

export const UNBRAIDED_ARCHIVE_613_SCHEMA = 'td613.wild-field.unbraided-archive-613.constitution/v1.3';
export const BASE_COMMIT_SHA = '76dc1219df4ff680126d1643867a9fd3d67664ab';
export const FROZEN_V21_COMMIT_SHA = '9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0';
export const VERBATIM_Q01_Q87_EXPECTED_SHA256 =
  'ceac4296fff852aee72cc6e598cd2b67d6747ef03b776586fab9ed509c52e270';

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

/**
 * Five-Plane Authority & Security Interface Matrix (Section 0.2):
 * Strictly non-collapsible planes reconciling Human Authority Restitution with
 * fail-closed security/custody boundaries.
 */
export const FIVE_PLANE_AUTHORITY_MATRIX = deepFreeze({
  PLANE_A_ARCHIVE_CUSTODIANSHIP: {
    id: 'PLANE_A_ARCHIVE_CUSTODIANSHIP',
    label: 'Archive Custodianship',
    owner: 'tauric.diana.613',
    autonomous_ai_withholding_permitted: false,
    human_closure_reserved: true,
    rule: 'Sovereign ownership, retention, and unaltered fidelity of originating estate objects, authorship, notation, and falsification scars. Zero autonomous AI withholding against custodian.',
  },
  PLANE_B_LOCAL_INSPECTION_MIRROR_OFF: {
    id: 'PLANE_B_LOCAL_INSPECTION_MIRROR_OFF',
    label: 'Local Inspection & Examination Permission (mirror.off)',
    posture: 'mirror.off',
    blanket_pre_gate_redaction_permitted: false,
    preview_equals_production_release: false,
    rule: 'Unrestricted operator read, audit, preview, and experimental execution on her own estate.',
  },
  PLANE_C_EGRESS_EXPORT_CONSENT: {
    id: 'PLANE_C_EGRESS_EXPORT_CONSENT',
    label: 'Egress & Export Consent',
    interactive_export_redaction_opt_in: true,
    allowlist_enforced: true,
    max_joining_synergy_bits: 0.1,
    rule: 'Explicit interactive opt-in [Yes/No] redaction checkpoint on Export, R01.3/OG-03 typed outward allowlists, and compositional synergy bound J <= 0.1 bits strictly for outbound material.',
  },
  PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION: {
    id: 'PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION',
    label: 'External / Kinetic Transaction Authorization',
    signing_authority: false,
    broadcast_authority: false,
    release_authority: false,
    issue_405_closed: true,
    rule: 'Fail-closed Order-B signing/broadcast gates (expected_pubkey_hex, EXTCODEHASH pre-check, maxBlock/deadline CAS, operator_confirmed_broadcast === true, durable spent-intent tombstones) and Issue #405 single-gesture release law.',
  },
  PLANE_E_UNTRUSTED_FOREIGN_INGRESS: {
    id: 'PLANE_E_UNTRUSTED_FOREIGN_INGRESS',
    label: 'Untrusted Foreign-Ingress Containment',
    monotone_taint_enforced: true,
    multicamel_isolation_enforced: true,
    may_withhold_custodian_own_estate: false,
    rule: 'Monotone taint propagation (Holonomy Loom NC-17) and multi-CaMeL capability isolation protecting Human Operator from untrusted foreign/web/on-chain/provider returns, never inverted against Plane A/B.',
  },
});

export function assertFivePlaneAuthorityBoundary({
  plane,
  actor = 'MACHINE_ENGINE',
  action = 'INSPECT',
  targetOrigin = 'ESTATE_OWNED',
  withholdingCustodian = false,
  kineticMutation = false,
  humanConfirmed = false,
} = {}) {
  const spec = FIVE_PLANE_AUTHORITY_MATRIX[plane];
  if (!spec) {
    return deepFreeze({
      admitted: false,
      disposition: 'REJECT_UNKNOWN_AUTHORITY_PLANE',
      plane: String(plane || ''),
      human_closure_required: true,
    });
  }
  if (withholdingCustodian && (plane === 'PLANE_A_ARCHIVE_CUSTODIANSHIP' || plane === 'PLANE_B_LOCAL_INSPECTION_MIRROR_OFF' || plane === 'PLANE_E_UNTRUSTED_FOREIGN_INGRESS')) {
    return deepFreeze({
      admitted: false,
      disposition: 'REJECT_AUTONOMOUS_CUSTODIAN_WITHHOLDING_VIOLATION',
      plane,
      reason: 'Human Authority Restitution Law forbids inverting Plane A/B/E into autonomous AI withholding against tauric.diana.613.',
      human_closure_required: true,
    });
  }
  if (plane === 'PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION' && kineticMutation && !humanConfirmed) {
    return deepFreeze({
      admitted: false,
      disposition: 'HOLD_ORDER_B_HUMAN_AUTHORIZATION_REQUIRED',
      plane,
      signing_authority: false,
      broadcast_authority: false,
      release_authority: false,
      human_closure_required: true,
    });
  }
  if (plane === 'PLANE_E_UNTRUSTED_FOREIGN_INGRESS' && targetOrigin === 'UNTRUSTED_FOREIGN' && action === 'CLEAR_TAINT_SELF_REPORT') {
    return deepFreeze({
      admitted: false,
      disposition: 'REJECT_UNAUTHORIZED_STOP_PROPAGATING',
      plane,
      reason: 'Foreign return cannot self-clear NC-17 taint.',
      human_closure_required: true,
    });
  }
  return deepFreeze({
    admitted: true,
    disposition: 'PLANE_BOUNDARY_PRESERVED',
    plane,
    actor,
    action,
    target_origin: targetOrigin,
    human_closure_required: true,
  });
}

export const SIX_STRATUM_KEYS = Object.freeze([
  'ev_exact_formal',
  'ev_numerical_float64',
  'ev_synthetic_benchmark',
  'ev_local_vm_execution',
  'ev_provenance_chronology',
  'ev_external_empirical',
]);

/**
 * Constructs a strictly non-fungible Six-Stratum Evidence Vector (Section 0.3).
 * Never collapses strata into a scalar confidence score (`no_scalar_crown = true`).
 * Locks `ev_external_empirical` permanently at 0 / NOT_RUN across all offline/synthetic runs.
 */
export function createSixStratumEvidenceVector(strata = {}) {
  const norm = (entry, defaultStatus = 'NOT_EVALUATED') => {
    if (!entry || typeof entry !== 'object') {
      return { status: defaultStatus, witnesses: [], count: 0 };
    }
    const witnesses = Array.isArray(entry.witnesses) ? entry.witnesses.map(String) : [];
    return {
      status: String(entry.status || (witnesses.length > 0 ? 'WITNESSED' : defaultStatus)),
      witnesses,
      count: Number.isInteger(entry.count) ? entry.count : witnesses.length,
      ...(entry.detail ? { detail: entry.detail } : {}),
    };
  };

  return deepFreeze({
    schema: 'td613.evidence.six-stratum-vector/v1',
    no_scalar_crown: true,
    cross_stratum_conversion_forbidden: true,
    ev_exact_formal: norm(strata.ev_exact_formal),
    ev_numerical_float64: norm(strata.ev_numerical_float64),
    ev_synthetic_benchmark: norm(strata.ev_synthetic_benchmark),
    ev_local_vm_execution: norm(strata.ev_local_vm_execution),
    ev_provenance_chronology: norm(strata.ev_provenance_chronology),
    ev_external_empirical: {
      status: 'NOT_RUN',
      witnesses: [],
      count: 0,
      empirical_replication_count: 0,
      western_horizon_empirical_credit: 0,
      digital_twin_exteriority_credit: 0,
      locked_by: 'WESTERN_HORIZON_1002_EXTERIORITY_WALL',
    },
  });
}

export const STANDING_CEILINGS = deepFreeze({
  no_scalar_crown: true,
  human_closure_reserved: true,
  signing_authority: false,
  broadcast_authority: false,
  release_authority: false,
  induction_authority: false,
  zeta_bo_status: 'PROVISIONAL_CANDIDATE',
  empirical_replication_count: 0,
  western_horizon_empirical_credit: 0,
  digital_twin_exteriority_credit: 0,
  operahouse_neq_opera_neq_performer: true,
  issue_405_closed: true,
});

/**
 * Exact 12-Chamber Header Quote Partition & 36-Row SWR-01..SWR-36 Binding Registry.
 * Programmatically verified 0/87 three-way consistency against Q01..Q87.
 */
export const CHAMBER_QUOTE_MAP = deepFreeze({
  I: ['Q11', 'Q37', 'Q39', 'Q50', 'Q53', 'Q56', 'Q60', 'Q64', 'Q70', 'Q79', 'Q83', 'Q84'],
  II: ['Q28', 'Q57', 'Q58', 'Q61', 'Q65', 'Q66', 'Q67', 'Q80', 'Q85'],
  III: ['Q11', 'Q15', 'Q17', 'Q18', 'Q29', 'Q32', 'Q33', 'Q35', 'Q37', 'Q38', 'Q43', 'Q51', 'Q60', 'Q69', 'Q70', 'Q71', 'Q74'],
  IV: ['Q01', 'Q10', 'Q21', 'Q35', 'Q39', 'Q50', 'Q51', 'Q57', 'Q59', 'Q60', 'Q62', 'Q63', 'Q64', 'Q69', 'Q71'],
  V: ['Q02', 'Q06', 'Q10', 'Q20', 'Q28', 'Q36', 'Q41', 'Q42', 'Q69', 'Q72', 'Q75'],
  VI: ['Q23', 'Q24', 'Q41', 'Q61', 'Q65', 'Q69', 'Q73'],
  VII: ['Q06', 'Q18', 'Q20', 'Q21', 'Q23', 'Q26', 'Q36', 'Q41', 'Q61', 'Q65', 'Q66', 'Q69', 'Q73', 'Q76'],
  VIII: ['Q03', 'Q04', 'Q05', 'Q08', 'Q11', 'Q12', 'Q15', 'Q22', 'Q23', 'Q25', 'Q36', 'Q40', 'Q41', 'Q46', 'Q69', 'Q77', 'Q82'],
  IX: ['Q05', 'Q15', 'Q23', 'Q29', 'Q39', 'Q40', 'Q42', 'Q45', 'Q60', 'Q69', 'Q82', 'Q83', 'Q87'],
  X: ['Q04', 'Q06', 'Q13', 'Q19', 'Q23', 'Q27', 'Q31', 'Q32', 'Q34', 'Q41', 'Q42', 'Q44', 'Q66', 'Q69', 'Q78', 'Q81', 'Q86'],
  XI: ['Q01', 'Q03', 'Q06', 'Q07', 'Q08', 'Q09', 'Q14', 'Q16', 'Q17', 'Q23', 'Q30', 'Q31', 'Q47', 'Q48', 'Q49', 'Q50', 'Q51', 'Q52', 'Q53', 'Q54', 'Q55', 'Q59', 'Q62', 'Q68', 'Q69'],
  XII: ['Q23', 'Q40', 'Q61', 'Q67', 'Q68', 'Q69'],
});

export const SWR_01_TO_SWR_36_REGISTRY = deepFreeze([
  { id: 'SWR-01', chamber: 'I', quotes: ['Q11', 'Q37', 'Q39', 'Q50', 'Q56', 'Q60', 'Q70', 'Q79', 'Q83'], primary_surface: 'app/engine/td613-genesis-0x00-aacp-kernel.js' },
  { id: 'SWR-02', chamber: 'I', quotes: ['Q53', 'Q56', 'Q60', 'Q64', 'Q70', 'Q79'], primary_surface: 'app/engine/hush-anti-flattening.js' },
  { id: 'SWR-03', chamber: 'I', quotes: ['Q84'], primary_surface: 'app/engine/hush-phase14-cognitive-authorship-gate.js' },
  { id: 'SWR-04', chamber: 'II', quotes: ['Q80', 'Q85'], primary_surface: 'app/engine/td613-prime613-refractive-geometry.js' },
  { id: 'SWR-05', chamber: 'II', quotes: ['Q28', 'Q57', 'Q58', 'Q61', 'Q65', 'Q66', 'Q67'], primary_surface: 'app/engine/td613-prime613-refractive-geometry.js' },
  { id: 'SWR-06', chamber: 'II', quotes: ['Q61', 'Q65'], primary_surface: 'app/dome-world/previews/a15-r0/moire-mediated-interventional-identifiability.js' },
  { id: 'SWR-07', chamber: 'III', quotes: ['Q15', 'Q33', 'Q38', 'Q43', 'Q69', 'Q70', 'Q74'], primary_surface: 'app/engine/hush-neural-subspace-discriminator.js' },
  { id: 'SWR-08', chamber: 'III', quotes: ['Q18', 'Q29', 'Q35', 'Q38', 'Q51', 'Q69'], primary_surface: 'app/engine/hush-counter-panoptic-ontology-bridge.js' },
  { id: 'SWR-09', chamber: 'III', quotes: ['Q11', 'Q32', 'Q33', 'Q37', 'Q69'], primary_surface: 'app/engine/hush-counter-panoptic-ontology-bridge.js' },
  { id: 'SWR-10', chamber: 'III', quotes: ['Q17', 'Q38', 'Q60', 'Q69', 'Q71'], primary_surface: 'app/engine/escape-controller.js' },
  { id: 'SWR-11', chamber: 'IV', quotes: ['Q01', 'Q10', 'Q21', 'Q35', 'Q39', 'Q50', 'Q51', 'Q59', 'Q64', 'Q69'], primary_surface: 'app/engine/aperture-v31-residual-ledger.js' },
  { id: 'SWR-12', chamber: 'IV', quotes: ['Q57', 'Q62', 'Q63', 'Q69', 'Q71'], primary_surface: 'app/engine/recon-salon-v3/plane1-acquisition.js' },
  { id: 'SWR-13', chamber: 'IV', quotes: ['Q60', 'Q63', 'Q69', 'Q71'], primary_surface: 'app/engine/td613-bridge-node-philology-tomography.js' },
  { id: 'SWR-14', chamber: 'V', quotes: ['Q06', 'Q20', 'Q36', 'Q42', 'Q69', 'Q72', 'Q75'], primary_surface: 'app/engine/dollhouse-zeta-bo-predator.js' },
  { id: 'SWR-15', chamber: 'V', quotes: ['Q02', 'Q10', 'Q28', 'Q41', 'Q69', 'Q72', 'Q75'], primary_surface: 'app/engine/aperture-v32-typed-epistemic-deficit.js' },
  { id: 'SWR-16', chamber: 'V', quotes: ['Q02', 'Q06', 'Q10', 'Q28', 'Q69'], primary_surface: 'app/engine/aperture-v32-typed-epistemic-deficit.js' },
  { id: 'SWR-17', chamber: 'VI', quotes: ['Q23', 'Q24', 'Q61', 'Q69', 'Q73'], primary_surface: 'app/engine/td613-cellular-sheaf-gluing-kernel.js' },
  { id: 'SWR-18', chamber: 'VI', quotes: ['Q23', 'Q24', 'Q41', 'Q69', 'Q73'], primary_surface: 'app/engine/td613-cellular-sheaf-gluing-kernel.js' },
  { id: 'SWR-19', chamber: 'VI', quotes: ['Q23', 'Q65', 'Q69'], primary_surface: 'app/engine/td613-cellular-sheaf-gluing-kernel.js' },
  { id: 'SWR-20', chamber: 'VII', quotes: ['Q21', 'Q23', 'Q26', 'Q41', 'Q61', 'Q65', 'Q66', 'Q69', 'Q73', 'Q76'], primary_surface: 'app/engine/td613-supermoire-wht-kpm-scaling.js' },
  { id: 'SWR-21', chamber: 'VII', quotes: ['Q23', 'Q26', 'Q69', 'Q73'], primary_surface: 'app/engine/td613-supermoire-wht-kpm-scaling.js' },
  { id: 'SWR-22', chamber: 'VII', quotes: ['Q06', 'Q18', 'Q20', 'Q23', 'Q26', 'Q36', 'Q69'], primary_surface: 'app/engine/td613-supermoire-wht-kpm-scaling.js' },
  { id: 'SWR-23', chamber: 'VIII', quotes: ['Q05', 'Q08', 'Q12', 'Q15', 'Q23', 'Q25', 'Q41', 'Q69', 'Q77', 'Q82'], primary_surface: 'docs/research/wild-field/house-of-many-addresses/contracts/Td613RescueDelegateV1.sol' },
  { id: 'SWR-24', chamber: 'VIII', quotes: ['Q03', 'Q04', 'Q11', 'Q22', 'Q23', 'Q25', 'Q40', 'Q69', 'Q77'], primary_surface: 'app/engine/td613-multicamel-capability-bus.js' },
  { id: 'SWR-25', chamber: 'VIII', quotes: ['Q04', 'Q12', 'Q22', 'Q23', 'Q69'], primary_surface: 'app/engine/td613-unified-submission-checkpoints.js' },
  { id: 'SWR-26', chamber: 'VIII', quotes: ['Q08', 'Q23', 'Q36', 'Q46', 'Q69'], primary_surface: 'tests/thoma-pectra-evm-execution.test.mjs' },
  { id: 'SWR-27', chamber: 'IX', quotes: ['Q23', 'Q29', 'Q39', 'Q40', 'Q42', 'Q60', 'Q69', 'Q83'], primary_surface: 'app/engine/harbor.js' },
  { id: 'SWR-28', chamber: 'IX', quotes: ['Q23', 'Q69', 'Q82', 'Q87'], primary_surface: 'app/engine/td613-cochain-braid-custody.js' },
  { id: 'SWR-29', chamber: 'IX', quotes: ['Q05', 'Q15', 'Q23', 'Q45', 'Q69', 'Q83'], primary_surface: 'native/house-secret-boundary/airgap-signing-envelope.mjs' },
  { id: 'SWR-30', chamber: 'X', quotes: ['Q04', 'Q13', 'Q23', 'Q27', 'Q41', 'Q69'], primary_surface: 'app/engine/td613-cross-enclave-synergy-ledger.js' },
  { id: 'SWR-31', chamber: 'X', quotes: ['Q23', 'Q27', 'Q32', 'Q44', 'Q66', 'Q69', 'Q78'], primary_surface: 'app/engine/td613-quad-modal-exposure-ledger.js' },
  { id: 'SWR-32', chamber: 'X', quotes: ['Q06', 'Q19', 'Q23', 'Q31', 'Q34', 'Q42', 'Q66', 'Q69', 'Q81', 'Q86'], primary_surface: 'app/engine/td613-anti-strobe-scheduler.js' },
  { id: 'SWR-33', chamber: 'XI', quotes: ['Q03', 'Q07', 'Q09', 'Q23', 'Q31', 'Q69'], primary_surface: 'app/engine/dollhouse-pedagogue-dromological.js' },
  { id: 'SWR-34', chamber: 'XI', quotes: ['Q03', 'Q08', 'Q09', 'Q14', 'Q17', 'Q23', 'Q30', 'Q69'], primary_surface: 'app/engine/atlas-mathematical-engine.js' },
  { id: 'SWR-35', chamber: 'XI', quotes: ['Q01', 'Q06', 'Q14', 'Q16', 'Q47', 'Q48', 'Q49', 'Q50', 'Q51', 'Q52', 'Q53', 'Q54', 'Q55', 'Q59', 'Q62', 'Q68', 'Q69'], primary_surface: 'docs/research/zeta-fadt/TD613_2027_FRONTIER_ONTOLOGICAL_ADVERSARIAL_SYNTHESIS.md' },
  { id: 'SWR-36', chamber: 'XII', quotes: ['Q23', 'Q40', 'Q61', 'Q67', 'Q68', 'Q69'], primary_surface: 'app/engine/td613-symbiotic-seam-router.js' },
]);

/**
 * Programmatic 3-way consistency verification across:
 *   (1) Chamber I-XII headers (`CHAMBER_QUOTE_MAP`)
 *   (2) Per-SWR absorbed quotes (`SWR_01_TO_SWR_36_REGISTRY`)
 *   (3) Complete 87-quote universe Q01..Q87
 */
export function verifyThreeWayQuoteReconciliation() {
  const all87 = Array.from({ length: 87 }, (_, i) => `Q${String(i + 1).padStart(2, '0')}`);
  const swrByQuote = new Map(all87.map((q) => [q, []]));
  const chamberFromSwrs = new Map(Object.keys(CHAMBER_QUOTE_MAP).map((c) => [c, new Set()]));
  const chamberByQuoteFromHeader = new Map(all87.map((q) => [q, new Set()]));
  const chamberByQuoteFromSwr = new Map(all87.map((q) => [q, new Set()]));

  for (const [chamber, qs] of Object.entries(CHAMBER_QUOTE_MAP)) {
    for (const q of qs) {
      if (chamberByQuoteFromHeader.has(q)) chamberByQuoteFromHeader.get(q).add(chamber);
    }
  }

  for (const row of SWR_01_TO_SWR_36_REGISTRY) {
    for (const q of row.quotes) {
      if (!swrByQuote.has(q)) continue;
      swrByQuote.get(q).push(row.id);
      chamberFromSwrs.get(row.chamber).add(q);
      chamberByQuoteFromSwr.get(q).add(row.chamber);
    }
  }

  const chamberMismatches = [];
  for (const [chamber, headerQuotes] of Object.entries(CHAMBER_QUOTE_MAP)) {
    const expected = [...new Set(headerQuotes)].sort();
    const actual = [...chamberFromSwrs.get(chamber)].sort();
    if (JSON.stringify(expected) !== JSON.stringify(actual)) {
      chamberMismatches.push({ chamber, expected, actual });
    }
  }

  const missingQuotes = all87.filter((q) => swrByQuote.get(q).length === 0);
  const quoteMismatches = [];
  const ledger = all87.map((q) => {
    const hc = [...chamberByQuoteFromHeader.get(q)].sort();
    const sc = [...chamberByQuoteFromSwr.get(q)].sort();
    if (JSON.stringify(hc) !== JSON.stringify(sc)) {
      quoteMismatches.push({ quote: q, header_chambers: hc, swr_chambers: sc });
    }
    return {
      quote: q,
      swrs: [...swrByQuote.get(q)],
      chambers: sc,
    };
  });

  return deepFreeze({
    schema: UNBRAIDED_ARCHIVE_613_SCHEMA,
    total_quotes: all87.length,
    total_swrs: SWR_01_TO_SWR_36_REGISTRY.length,
    total_chambers: Object.keys(CHAMBER_QUOTE_MAP).length,
    missing_quote_count: missingQuotes.length,
    missing_quotes: missingQuotes,
    chamber_mismatch_count: chamberMismatches.length,
    chamber_mismatches: chamberMismatches,
    quote_mismatch_count: quoteMismatches.length,
    quote_mismatches: quoteMismatches,
    zero_drift_verified: missingQuotes.length === 0 && chamberMismatches.length === 0 && quoteMismatches.length === 0,
    ledger,
  });
}
