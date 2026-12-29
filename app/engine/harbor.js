import { buildTD613ApertureContext, selectTD613ApertureHarbor } from './td613-aperture.js';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function clamp01(value) {
  return clamp(value, 0, 1);
}

function round3(value) {
  return Number(value.toFixed(3));
}

function resolveOntologyPressureContext(apertureContext = null) {
  const drift = apertureContext?.selectiveAdmissibilityDrift || {};
  const aperture = apertureContext?.aperture || {};
  const anchorIntegrity = apertureContext?.anchorIntegrity || {};
  const routePressure = clamp01(drift?.routePressure ?? 0);
  const beaconActive = aperture?.beaconStatus === 'beacon-active';

  return {
    routeFloor: String(drift?.routeFloor || 'play'),
    routePressure,
    witnessBump: round3(clamp(
      (routePressure * 0.18) +
      (beaconActive ? 0.08 : 0) +
      ((anchorIntegrity?.protectedAnchorIntegrity ?? 1) < 0.95 ? 0.06 : 0),
      0,
      0.4
    )),
    justiceBump: round3(clamp(
      (routePressure * 0.16) +
      ((anchorIntegrity?.protectedAnchorIntegrity ?? 1) < 0.95 ? 0.05 : 0),
      0,
      0.35
    ))
  };
}

export const HARBOR_LIBRARY = {
  'mirror.off': {
    mode_class: 'anti-reflective safe passage',
    trigger_condition: 'criticality rising while witness load is exposed',
    provenance_retention: 0.95,
    witness_load_effect: -0.18,
    coordination_overhead: 0.22,
    route_status_on_success: 'safe-passage achieved'
  },
  'receipt.capture': {
    mode_class: 'receipt-first stabilization',
    trigger_condition: 'recognition exceeds explanation but passage is not yet open',
    provenance_retention: 0.98,
    witness_load_effect: -0.09,
    coordination_overhead: 0.18,
    route_status_on_success: 'buffered'
  },
  'provenance.seal': {
    mode_class: 'chain-of-custody preservation',
    trigger_condition: 'low-pressure continuity with provenance preserved above floor',
    provenance_retention: 0.99,
    witness_load_effect: -0.05,
    coordination_overhead: 0.12,
    route_status_on_success: 'sealed'
  }
};

function estimateGroupSize({
  routePressure = 0,
  traceability = 0,
  criticality = 0,
  branchPressure = 0,
  custodyArchive = 'institutional'
}) {
  const base = 1 + Math.round(
    (clamp01(routePressure) * 1.6) +
    (clamp01(traceability) * 0.7) +
    (clamp01(criticality) * 1.1) +
    (clamp01(branchPressure) * 0.8)
  );

  return Math.max(1, base + (custodyArchive === 'witness' ? 1 : 0));
}

function estimateSoloCostPerOperator({
  routePressure = 0,
  traceability = 0,
  criticality = 0,
  branchPressure = 0,
  custodyArchive = 'institutional'
}) {
  const archivePenalty = custodyArchive === 'witness' ? 0.12 : 0.04;
  return round3(
    0.16 +
    (clamp01(routePressure) * 0.34) +
    (clamp01(traceability) * 0.18) +
    (clamp01(criticality) * 0.16) +
    (clamp01(branchPressure) * 0.12) +
    archivePenalty
  );
}

export function chooseHarbor({
  routePressure = 0,
  branchPressure = 0,
  criticality = 0,
  badge = 'badge.holds',
  mirrorLogic = 'off',
  custodyArchive = 'institutional',
  decision = 'hold-branch',
  routeAvailable = false,
  density = 0,
  recurrencePressure = 0,
  traceability = 0,
  explained = decision === 'passage',
  recognized = decision !== 'weak-signal',
  apertureContext = null,
  apertureProtocol = true
}) {
  if (apertureProtocol !== false) {
    return selectTD613ApertureHarbor({
      routePressure,
      branchPressure,
      criticality,
      badge,
      mirrorLogic,
      custodyArchive,
      decision,
      routeAvailable,
      density,
      recurrencePressure,
      traceability,
      explained,
      recognized,
      apertureContext
    });
  }

  const pressure = clamp01(routePressure);
  const branch = clamp01(branchPressure);
  const critical = clamp01(criticality);

  if ((custodyArchive === 'witness' || decision === 'criticality' || critical >= 0.6) && mirrorLogic === 'off') {
    return 'mirror.off';
  }

  if (decision === 'passage') {
    return routeAvailable ? 'receipt.capture' : 'mirror.off';
  }

  if (pressure >= 0.72 || critical >= 0.52) {
    return mirrorLogic === 'off' ? 'mirror.off' : 'receipt.capture';
  }

  if (branch >= 0.42 || pressure >= 0.46) {
    return 'receipt.capture';
  }

  if (badge === 'badge.holds') {
    return 'provenance.seal';
  }

  return 'receipt.capture';
}

export function computeReuseGain(soloCost, sharedCost) {
  return round3(Math.max(0, soloCost - sharedCost));
}

export function estimateWitnessLoad({
  routePressure = 0,
  traceability = 0,
  criticality = 0,
  branchPressure = 0,
  harborFunction,
  custodyArchive = 'institutional'
}) {
  const harbor = HARBOR_LIBRARY[harborFunction];
  const archivePenalty = custodyArchive === 'witness' ? 0.14 : 0.02;
  const base =
    0.12 +
    (clamp01(routePressure) * 0.28) +
    (clamp01(traceability) * 0.14) +
    (clamp01(criticality) * 0.20) +
    (clamp01(branchPressure) * 0.14) +
    archivePenalty;

  return round3(clamp(base + (harbor?.witness_load_effect ?? 0), 0, 2));
}

const HARBOR_RECEIPT_DOMAIN = 'TD613:HARBOR:LEDGER-ROW:v2';

// Pure-JS synchronous FIPS 180-4 SHA-256 (zero node:* imports; browser & Node identical)
const HARBOR_SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
];

function harborSha256Hex(str) {
  const bytes = new TextEncoder().encode(String(str));
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes, 0);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let off = 0; off < paddedLen; off += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ ((~e) & g);
      const temp1 = (h + S1 + ch + HARBOR_SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map((x) => x.toString(16).padStart(8, '0')).join('');
}

function canonicalHarborJson(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((item) => (item === undefined ? 'null' : canonicalHarborJson(item))).join(',')}]`;
  const definedKeys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
  return `{${definedKeys.map((k) => `${JSON.stringify(k)}:${canonicalHarborJson(value[k])}`).join(',')}}`;
}

export function computeHarborLedgerRowHash(rowOrPayload) {
  const payload = (rowOrPayload && typeof rowOrPayload === 'object' && !Array.isArray(rowOrPayload) && Object.prototype.hasOwnProperty.call(rowOrPayload, 'receipt_hash'))
    ? Object.fromEntries(Object.entries(rowOrPayload).filter(([k]) => k !== 'receipt_hash'))
    : rowOrPayload;
  return `sha256:${harborSha256Hex(`${HARBOR_RECEIPT_DOMAIN}\n${canonicalHarborJson(payload)}`)}`;
}

export function verifyHarborLedgerRowIntegrity(row) {
  if (!row || typeof row !== 'object' || typeof row.receipt_hash !== 'string') {
    return Object.freeze({ valid: false, reason: 'MISSING_RECEIPT_HASH' });
  }
  if (!/^sha256:[0-9a-f]{64}$/.test(row.receipt_hash)) {
    return Object.freeze({ valid: false, reason: 'NON_SHA256_PLACEHOLDER_HASH' });
  }
  const { receipt_hash: declared, ...payload } = row;
  const recomputed = computeHarborLedgerRowHash(payload);
  return Object.freeze({
    valid: recomputed === declared,
    declared_hash: declared,
    recomputed_hash: recomputed,
    domain_separator: HARBOR_RECEIPT_DOMAIN,
    reason: recomputed === declared ? 'VERIFIED_SHA256_DIGEST' : 'TAMPER_DETECTED_HASH_MISMATCH'
  });
}

/**
 * SWR-27 · Institutional Collapse Phase-Transition Rail (ABSTRACT.md):
 *   A_effective(t) = A_I when C(t) - D(t) >= theta
 *   A_effective(t) = A_W when C(t) - D(t) < theta  -> advisory route into `mirror.off`
 */
export function evaluateInstitutionalCollapseRail({
  institutionalIntegrityC = 0.8,
  custodialDriftD = 0.1,
  collapseThresholdTheta = 0.5,
  mirrorLogic = 'off'
} = {}) {
  const C = Number(institutionalIntegrityC);
  const D = Number(custodialDriftD);
  const theta = Number(collapseThresholdTheta);
  const net = round3(C - D);
  const collapsedToWitness = net < theta;
  const effectiveArchive = collapsedToWitness ? 'A_W' : 'A_I';
  const advisoryHarbor = collapsedToWitness
    ? chooseHarbor({
      routePressure: 0.85,
      branchPressure: 0.65,
      criticality: 0.9,
      custodyArchive: 'witness',
      decision: 'criticality',
      mirrorLogic,
      apertureProtocol: false
    })
    : chooseHarbor({
      routePressure: 0.25,
      branchPressure: 0.15,
      criticality: 0.15,
      custodyArchive: 'institutional',
      decision: 'weak-signal',
      mirrorLogic,
      apertureProtocol: false
    });
  return Object.freeze({
    schema: 'td613.harbor.institutional-collapse-rail/v1',
    institutional_integrity_C: C,
    custodial_drift_D: D,
    collapse_threshold_theta: theta,
    net_custody_margin: net,
    effective_archive: effectiveArchive,
    collapsed_to_witness_custody: collapsedToWitness,
    advisory_harbor: advisoryHarbor,
    evacuation_rail_active: collapsedToWitness && advisoryHarbor === 'mirror.off',
    human_closure_required: true
  });
}

export function buildLedgerRow({
  eventId,
  harborFunction,
  routePressure = 0,
  traceability = 0,
  branchPressure = 0,
  criticality = 0,
  density = 0,
  routeAvailable = false,
  custodyArchive = 'institutional',
  decision = 'hold-branch',
  operatorId = 'demo-operator',
  sourceClass = 'public membrane',
  mirrorLogic = 'off',
  recurrencePressure = 0,
  badge = 'badge.holds',
  explained = decision === 'passage',
  recognized = decision !== 'weak-signal',
  apertureContext = null
}) {
  const harbor = HARBOR_LIBRARY[harborFunction];
  const ontologyPressure = resolveOntologyPressureContext(apertureContext);
  const aperture = apertureContext || buildTD613ApertureContext({
    recognized,
    explained,
    routeAvailable,
    density,
    recurrencePressure,
    routePressure,
    branchPressure,
    criticality,
    traceability,
    mirrorLogic,
    custodyArchive,
    badge
  });
  const groupSize = estimateGroupSize({
    routePressure,
    traceability,
    criticality,
    branchPressure,
    custodyArchive
  });
  const soloCostPerOperator = estimateSoloCostPerOperator({
    routePressure,
    traceability,
    criticality,
    branchPressure,
    custodyArchive
  });
  const soloCost = round3(groupSize * soloCostPerOperator);
  const sharedCost = round3(
    soloCostPerOperator + (harbor.coordination_overhead * Math.log2(groupSize + 1))
  );
  const witnessLoad = estimateWitnessLoad({
    routePressure,
    traceability,
    criticality,
    branchPressure,
    harborFunction,
    custodyArchive
  });
  const effectiveWitnessLoad = round3(clamp(witnessLoad + ontologyPressure.witnessBump, 0, 2));
  const justiceDeficit = round3(clamp(
    0.10 +
    (clamp01(criticality) * 0.34) +
    (clamp01(branchPressure) * 0.22) +
    (clamp01(routePressure) * 0.18) +
    (custodyArchive === 'witness' ? 0.16 : 0.04) +
    ontologyPressure.justiceBump,
    0,
    2
  ));
  const routeStatus =
    decision === 'passage'
      ? 'safe-passage achieved'
      : decision === 'criticality'
        ? 'buffered'
        : decision === 'hold-branch'
          ? 'buffered'
          : 'observing';
  const evidentiaryClass =
    custodyArchive === 'witness' || decision === 'criticality'
      ? 'receipt-bearing'
      : harborFunction === 'provenance.seal' || decision === 'passage'
        ? 'provenance-bearing'
        : 'exploratory';

  const rowBody = {
    event_id: eventId,
    timestamp: new Date().toISOString(),
    operator_id: operatorId,
    witness_channel: custodyArchive === 'witness' ? 'inside-frame' : 'mixed',
    source_class: sourceClass,
    evidentiary_class: evidentiaryClass,
    harbor_function: harborFunction,
    group_size: groupSize,
    effective_archive: custodyArchive === 'witness' ? 'A_W' : 'A_I',
    solo_cost: soloCost,
    shared_cost: sharedCost,
    reuse_gain: computeReuseGain(soloCost, sharedCost),
    provenance_retention: harbor.provenance_retention,
    witness_load: effectiveWitnessLoad,
    justice_deficit: justiceDeficit,
    route_status: routeStatus,
    route_available: routeAvailable,
    signal_density: round3(clamp01(density)),
    route_pressure: round3(clamp01(routePressure)),
    branch_pressure: round3(clamp01(branchPressure)),
    criticality_index: round3(clamp01(criticality)),
    protocol_id: aperture.protocolId,
    protocol_identity: aperture.toolIdentity,
    observed_regime: aperture.observedRegime,
    anti_enforcement: true,
    counter_recognition_required: aperture.counterRecognitionRequired,
    generative_passage_blocked: aperture.generativePassageBlocked,
    recapture_risk: aperture.recaptureRisk,
    temporal_posture: apertureContext?.aperture?.temporalPosture || null,
    closure_class: apertureContext?.aperture?.closureClass || null,
    closure_score: apertureContext?.aperture?.closureScore ?? null,
    historical_crease: apertureContext?.aperture?.historicalCrease ?? null,
    unfolding_energy: apertureContext?.aperture?.unfoldingEnergy ?? null,
    beacon_status: apertureContext?.aperture?.beaconStatus || null,
    route_floor: apertureContext?.selectiveAdmissibilityDrift?.routeFloor || null,
    selective_admissibility_drift: apertureContext?.selectiveAdmissibilityDrift || null,
    relation_inventory_source_class: apertureContext?.relationInventory?.sourceClass || null,
    protected_anchor_integrity: apertureContext?.anchorIntegrity?.protectedAnchorIntegrity ?? null,
    receipt_hash_domain: HARBOR_RECEIPT_DOMAIN,
    legacy_event_id_tag: `event:${eventId}`
  };
  return {
    ...rowBody,
    receipt_hash: computeHarborLedgerRowHash(rowBody)
  };
}
