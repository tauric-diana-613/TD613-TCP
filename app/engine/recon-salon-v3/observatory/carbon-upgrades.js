// Carbon V1-V4 Upgrades & Quote 4 Shield/Beacon Audits for Recon Salon Observatory
// 1. 32-Byte Multi-Share F_257 U_{3,6} & U_{3,5} Threshold Harbor Cell
// 2. Live Corpus E6 x e_6 Higher-Order Relational Triplet Scanner
// 3. Multi-Epoch Moire Registry & Y-03 Loschmidt Unlearning Trace Harness
// 4. Quote 4 G4 x G5 Crossover, Prior-B Amplification, S4 Ingestion Friction & Mask Fatigue
// 5. Quote 4 Safe Harbor Phase-Switch Law, 5-Harm/6-Survival Mapping & 8-Class Beacon Suite

import {
  CELL_SCHEMES,
  compileThresholdCell,
  decodeThresholdCell,
  demonstrateThreeErrorCeilingBreak,
  evaluateHarborAndEscalationCoordinates,
} from '../plane4-custody-cells.js';
import { computeRelationalPathJoinMobius } from '../plane2-exact-algebra.js';
import { analyzeLoschmidtUnlearningWake } from '../plane3-blind-tomography.js';
import { runP044RegisterInvarianceAssay } from '../plane5-exchange-p044.js';
import { estimateRegistryDynamics } from '../../aperture-v31-registry-dynamics.js';
import {
  EPISTEMIC_HARMS_TO_KNOWLEDGE_SURVIVAL,
  mapEpistemicHarmsToPositiveSurvival,
} from '../../aperture-v32-typed-epistemic-deficit.js';
import { extractRawPhilologicalRepresentation } from '../../reconstruction-lab/philology-raw-relational.js';
import { runRuptureDiscriminationSuite } from '../../reconstruction-lab/intelligence-and-hypotheses.js';
import { trajectory } from '../bell-archive/archive.js';
import {
  editionsToClockLadder,
  runCasePinchAudit,
  runHushAuditSuite,
  auditIngestionFrictionAndMaskFatigue,
  runDualReceiverBeaconAudit,
  runHarborApertureRouting,
  runCaseStage5Forecast,
  evaluateDisagreementTensor,
  extractGeneralCausalEdges,
} from '../bell-archive/bridge.js';
import { sha256NfcLfHex } from '../bell-archive/forensics.js';
import { check, unique } from '../bell-archive/field.js';

/**
 * Upgrade #1: 32-Byte Multi-Share Threshold Harbor Cell (U_{3,6} over F_257 default, or U_{3,5} over F_7).
 * Splits every byte of a 64-hex SHA-256 digest across m custodian nodes using bounded-distance Shamir shares.
 *
 * Operation Class: DETERMINISTIC_CALIBRATION ONLY.
 * Uses deterministic masking coefficients for finite-field error-correction verification and
 * omits the originating digest from the generated share distribution payload.
 * Production confidential secret sharing requires CSPRNG blinding and separately witnessed qualification.
 */
export function splitDigestCell32(digestHexOrText = '', { scheme = 'U36_F257', baseSeed = 19 } = {}) {
  const cfg = CELL_SCHEMES[scheme];
  check(Boolean(cfg), `Unsupported Threshold Harbor Cell scheme: ${scheme}`);
  const cleanHex = String(digestHexOrText || '').trim().replace(/^sha256:/i, '');
  check(/^[0-9a-fA-F]{64}$/.test(cleanHex), 'Provide a valid 64-hex SHA-256 digest');

  const bytes = Array.from({ length: 32 }, (_, i) => parseInt(cleanHex.slice(i * 2, i * 2 + 2), 16));
  const units = [];
  if (scheme === 'U36_F257') {
    for (const b of bytes) units.push(b);
  } else {
    // q = 7: encode each byte [0..255] losslessly into 3 base-7 digits (7^3 = 343)
    for (const b of bytes) {
      units.push(b % 7, Math.floor(b / 7) % 7, Math.floor(b / 49) % 7);
    }
  }

  const nodeShares = Array.from({ length: cfg.m }, (_, nodeIdx) => ({
    nodeIndex: nodeIdx,
    evalPoint: nodeIdx + 1,
    values: [],
  }));

  units.forEach((val, idx) => {
    const cell = compileThresholdCell(val, {
      scheme,
      maskR1: (baseSeed + idx * 7) % cfg.q,
      maskR2: (baseSeed * 2 + idx * 13 + 5) % cfg.q,
    });
    cell.shares.forEach((s, nodeIdx) => {
      nodeShares[nodeIdx].values.push(s);
    });
  });

  return {
    schema: 'td613.recon-salon.threshold-harbor-cell-32b/v1',
    operationClass: 'DETERMINISTIC_CALIBRATION',
    confidentialSecretSharingQualified: false,
    maskingCoefficientSource: 'DETERMINISTIC_LINEAR_SCHEDULE',
    coLocatedSecretDigestOmitted: true,
    productionRequirement: 'Deterministic coefficients qualify finite-field error correction only. Production confidential secret sharing requires CSPRNG blinding per unit and separately witnessed custody qualification.',
    scheme,
    m: cfg.m,
    k: cfg.k,
    q: cfg.q,
    dMin: cfg.d_min,
    unitCount: units.length,
    encodingMode: scheme === 'U36_F257' ? 'DIRECT_BYTE_F257' : 'BASE7_TRIPLET_F7',
    nodeShares,
  };
}

export async function reconstructDigestCell32({
  scheme = 'U36_F257',
  nodeShares = [],
  corruptNodes = [],
  expectedDigestHex = null,
} = {}) {
  const cfg = CELL_SCHEMES[scheme];
  check(Boolean(cfg), `Unsupported Threshold Harbor Cell scheme: ${scheme}`);
  check(Array.isArray(nodeShares) && nodeShares.length === cfg.m, `Expected ${cfg.m} custodian share vectors for ${scheme}`);
  const unitCount = nodeShares[0]?.values?.length || 0;
  check(
    (scheme === 'U36_F257' && unitCount === 32) || (scheme !== 'U36_F257' && unitCount === 96),
    `Expected ${scheme === 'U36_F257' ? 32 : 96} encoded units per share for ${scheme}`,
  );
  for (let nIdx = 0; nIdx < nodeShares.length; nIdx += 1) {
    const vals = nodeShares[nIdx]?.values;
    check(Array.isArray(vals) && vals.length === unitCount, `Node share vector ${nIdx} length mismatch`);
    for (let uIdx = 0; uIdx < vals.length; uIdx += 1) {
      const sv = vals[uIdx];
      check(typeof sv === 'number' && Number.isSafeInteger(sv) && sv >= 0 && sv < cfg.q, `Invalid share value at node ${nIdx}, unit ${uIdx}`);
    }
  }

  const corruptSet = new Set((corruptNodes || []).map((n) => Number(n)).filter((n) => Number.isInteger(n) && n >= 0 && n < cfg.m));
  const receivedShares = nodeShares.map((ns, nodeIdx) => ({
    nodeIndex: nodeIdx,
    corruptedInjected: corruptSet.has(nodeIdx),
    values: ns.values.map((v, uIdx) => (corruptSet.has(nodeIdx) ? (v + 1 + (uIdx % (cfg.q - 1))) % cfg.q : v)),
  }));

  const recoveredUnits = [];
  const statusHistogram = {};
  const accusedNodes = new Set();
  let holdDetected = false;

  const unitResults = await Promise.all(
    Array.from({ length: unitCount }, (_, u) => decodeThresholdCell({
      scheme,
      shares: receivedShares.map((ns) => ns.values[u]),
    })),
  );
  for (const res of unitResults) {
    const st = res.payload.status;
    statusHistogram[st] = (statusHistogram[st] || 0) + 1;
    if (res.payload.identified_corrupted_node !== null) accusedNodes.add(res.payload.identified_corrupted_node);
    if (res.payload.recovered_secret === null) {
      holdDetected = true;
    } else {
      recoveredUnits.push(res.payload.recovered_secret);
    }
  }

  let recoveredDigestHex = null;
  if (!holdDetected && recoveredUnits.length === unitCount) {
    const outBytes = [];
    if (scheme === 'U36_F257') {
      for (const u of recoveredUnits) {
        if (!Number.isSafeInteger(u) || u < 0 || u > 255) {
          holdDetected = true;
          break;
        }
        outBytes.push(u);
      }
    } else {
      for (let i = 0; i < 96; i += 3) {
        const b = recoveredUnits[i] + recoveredUnits[i + 1] * 7 + recoveredUnits[i + 2] * 49;
        if (b > 255) {
          holdDetected = true;
          break;
        }
        outBytes.push(b);
      }
    }
    if (!holdDetected) {
      recoveredDigestHex = outBytes.map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  }

  const ceilingBreakWitness = corruptSet.size >= 2 ? await demonstrateThreeErrorCeilingBreak() : null;
  const overallStatus = holdDetected
    ? 'MULTI_ERROR_DETECTED_HOLD'
    : accusedNodes.size > 0
      ? 'SINGLE_ERROR_CORRECTED_FULL_32B_DIGEST'
      : 'CLEAN_RECOVERED_FULL_32B_DIGEST';

  return {
    schema: 'td613.recon-salon.threshold-harbor-cell-32b-decode/v1',
    operationClass: 'DETERMINISTIC_CALIBRATION',
    confidentialSecretSharingQualified: false,
    maskingCoefficientSource: 'DETERMINISTIC_LINEAR_SCHEDULE',
    scheme,
    m: cfg.m,
    k: cfg.k,
    q: cfg.q,
    injectedCorruptNodes: [...corruptSet].sort((a, b) => a - b),
    overallStatus,
    silentFramingPrevented: holdDetected ? accusedNodes.size === 0 : true,
    identifiedCorruptedNodes: holdDetected ? [] : [...accusedNodes].sort((a, b) => a - b),
    recoveredDigestHex,
    exactDigestMatch: expectedDigestHex ? recoveredDigestHex === String(expectedDigestHex).replace(/^sha256:/i, '').toLowerCase() : null,
    statusHistogram,
    ceilingBreakWitness: ceilingBreakWitness?.payload || null,
  };
}

/**
 * Upgrade #2: Live Corpus E6 x e_6 Higher-Order Relational Triplet Scanner.
 * Extracts directed Stratum-3 edges per active Locker specimen, finds transitive multi-hop join paths
 * bridging distinct specimens/channels, and applies exact Mobius inversion (computeRelationalPathJoinMobius).
 */
export async function scanCorpusE6Triplets(docs = [], { explicitTargetEdge = null } = {}) {
  const active = (docs || []).filter((d) => !d.control && String(d.text || '').trim().length > 0).slice(0, 6);
  if (active.length < 2) {
    return {
      schema: 'td613.recon-salon.e6-triplet-scan/v1',
      status: 'INSUFFICIENT_SPECIMENS',
      reason: 'Load at least 2 non-control specimens to test multi-specimen transitive E6 x e6 joins.',
      specimenCount: active.length,
      channelEdges: [],
      higherOrderDetected: false,
    };
  }

  const normalizeNode = (s) =>
    String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 28) || 'node';

  const channelEdges = active.map((doc, idx) => {
    const rep = extractRawPhilologicalRepresentation(doc.text, { witnessId: `E6_${idx}` });
    const rawRels = (rep.relations || []).map((r) => `${normalizeNode(r.subject)}->${normalizeNode(r.object)}`);
    const genEdges = extractGeneralCausalEdges(doc.text).map((e) => {
      const m = e.match(/^(.+?)\s+-\[[^\]]+\]->\s+(.+)$/);
      return m ? `${normalizeNode(m[1])}->${normalizeNode(m[2])}` : '';
    });
    const combined = unique([...rawRels, ...genEdges].filter(Boolean));
    if (!combined.length) {
      // Fallback syntactic bigram bridge from distinct content words so scanner stays inspectable on short notes
      const words = unique((String(doc.text).toLowerCase().match(/\b[a-z]{5,}\b/g) || [])).slice(0, 4);
      for (let i = 0; i + 1 < words.length; i += 1) combined.push(`${words[i]}->${words[i + 1]}`);
    }
    return combined;
  });

  const directSingletonEdges = new Set(channelEdges.flat());
  // Compute full transitive join over all channels to find composite edges absent from every singleton
  const closedAll = new Set(directSingletonEdges);
  let changed = true;
  let guard = 0;
  while (changed && guard < 12) {
    changed = false;
    guard += 1;
    const snap = [...closedAll];
    for (const e1 of snap) {
      const [u1, v1] = e1.split('->');
      for (const e2 of snap) {
        const [u2, v2] = e2.split('->');
        if (v1 && u2 && v1 === u2 && u1 !== v2) {
          const comp = `${u1}->${v2}`;
          if (!closedAll.has(comp)) {
            closedAll.add(comp);
            changed = true;
          }
        }
      }
    }
  }

  const derivedComposites = [...closedAll].filter((e) => !directSingletonEdges.has(e));
  const targetEdge = explicitTargetEdge || derivedComposites[0] || [...directSingletonEdges][0] || 'a->c';

  let selectedChannelEdges = channelEdges;
  let mobiusIR = await computeRelationalPathJoinMobius({
    channelEdges: selectedChannelEdges,
    targetEdge,
    g0Scale: 4n,
  });

  // If full join includes extra non-participating channels whose inclusion-exclusion term cancels to 0,
  // also evaluate minimal pairs and triplets covering the transitive emergence so unrelated specimens cannot mask emergence.
  if (mobiusIR.payload.relational_mobius_exact === '0' && channelEdges.length > 2) {
    const kLen = channelEdges.length;
    outerSubsetSearch:
    for (const subsetSize of [2, 3]) {
      if (subsetSize >= kLen) continue;
      if (subsetSize === 2) {
        for (let a = 0; a < kLen; a += 1) {
          for (let b = a + 1; b < kLen; b += 1) {
            const candChannels = [channelEdges[a], channelEdges[b]];
            const candIR = await computeRelationalPathJoinMobius({ channelEdges: candChannels, targetEdge, g0Scale: 4n });
            if (candIR.payload.relational_mobius_exact !== '0' && candIR.payload.linear_span_mobius_exact === '0') {
              selectedChannelEdges = candChannels;
              mobiusIR = candIR;
              break outerSubsetSearch;
            }
          }
        }
      } else {
        for (let a = 0; a < kLen; a += 1) {
          for (let b = a + 1; b < kLen; b += 1) {
            for (let c = b + 1; c < kLen; c += 1) {
              const candChannels = [channelEdges[a], channelEdges[b], channelEdges[c]];
              const candIR = await computeRelationalPathJoinMobius({ channelEdges: candChannels, targetEdge, g0Scale: 4n });
              if (candIR.payload.relational_mobius_exact !== '0' && candIR.payload.linear_span_mobius_exact === '0') {
                selectedChannelEdges = candChannels;
                mobiusIR = candIR;
                break outerSubsetSearch;
              }
            }
          }
        }
      }
    }
  }

  const exactMobius = mobiusIR.payload.relational_mobius_exact;
  const linearMobius = mobiusIR.payload.linear_span_mobius_exact;

  return {
    schema: 'td613.recon-salon.e6-triplet-scan/v1',
    status: exactMobius !== '0' && linearMobius === '0'
      ? 'HIGHER_ORDER_RELATIONAL_EMERGENCE_DETECTED'
      : 'AUDITED',
    specimenCount: active.length,
    specimenTitles: active.map((d) => d.title || 'Specimen'),
    channelEdges,
    directEdgeCount: directSingletonEdges.size,
    derivedCompositeEdges: derivedComposites.slice(0, 12),
    targetEdge,
    relationalMobiusExact: exactMobius,
    linearSpanMobiusExact: linearMobius,
    higherOrderDetected: exactMobius !== '0' && linearMobius === '0',
    mobiusIR,
  };
}

/**
 * Upgrade #3: Multi-Epoch Moire Registry & Y-03 Loschmidt Unlearning Trace Harness.
 * Audits longitudinal orientation/registry jumps, Englert D^2 + V^2 <= 1 bound per epoch,
 * and SU(2) BCH Loschmidt unlearning wake across explicit synthetic practice or imported JSONL traces.
 * Never manufactures missing coordinates or substitutes synthetic rows when imported observations fail validation.
 */
export async function evaluateMultiEpochMoireAndLoschmidt({
  epochRows = null,
  mode = 'AUTO',
  jumpThreshold = 100,
  commensurationThreshold = 100,
} = {}) {
  const defaultTrace = [
    { epoch: 1, orientation: 1, localRegistry: 120, commensurationMismatch: 12, visibilityV: 0.72, distinguishabilityD: 0.58, w: 1.1, g: 0.7, t: 0.04, label: 'T1_baseline' },
    { epoch: 2, orientation: 1, localRegistry: 145, commensurationMismatch: 24, visibilityV: 0.68, distinguishabilityD: 0.64, w: 1.3, g: 0.85, t: 0.05, label: 'T2_drift' },
    { epoch: 3, orientation: -1, localRegistry: 295, commensurationMismatch: 142, visibilityV: 0.54, distinguishabilityD: 0.79, w: 1.6, g: 0.95, t: 0.08, label: 'T3_policy_flip' },
    { epoch: 4, orientation: 1, localRegistry: 310, commensurationMismatch: 188, visibilityV: 0.61, distinguishabilityD: 0.77, w: 1.4, g: 0.90, t: 0.06, label: 'T4_post_unlearn' },
  ];

  const isImported = mode === 'IMPORTED' || (mode !== 'SYNTHETIC_PRACTICE' && epochRows !== null && epochRows !== undefined);
  const traceOrigin = isImported ? 'IMPORTED_TRACE' : 'SYNTHETIC_PRACTICE_FIXTURE';
  const rows = isImported ? (Array.isArray(epochRows) ? epochRows : []) : defaultTrace;

  if (isImported && rows.length < 2) {
    return {
      schema: 'td613.recon-salon.multi-epoch-moire-loschmidt/v1',
      status: 'INSUFFICIENT_IMPORTED_OBSERVATIONS',
      abstained: true,
      traceOrigin,
      usingSyntheticDemoTrace: false,
      epochCount: rows.length,
      chronologyValid: null,
      chronologyStatus: 'INSUFFICIENT_EPOCHS',
      sequenceClass: 'HELD_INSUFFICIENT_OBSERVATIONS',
      jumpCount: null,
      commensurationState: 'UNRESOLVED',
      anyEnglertViolation: null,
      missingCoordinates: [{ scope: 'trace', missingnessType: 'INSUFFICIENT_COUNT', required: 2, supplied: rows.length }],
      registry: null,
      epochAudits: [],
    };
  }

  const readFinite = (val) => {
    if (typeof val === 'number') return Number.isFinite(val) ? val : null;
    if (typeof val === 'string' && val.trim().length > 0) {
      const n = Number(val);
      return Number.isFinite(n) ? n : null;
    }
    return null;
  };
  const readFiniteInt = (val) => {
    const n = readFinite(val);
    return n !== null && Number.isSafeInteger(n) ? n : null;
  };
  const parsedJumpThreshold = Number.isFinite(Number(jumpThreshold)) && Number(jumpThreshold) >= 0
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.trunc(Number(jumpThreshold)))
    : 100;
  const parsedCommThreshold = Number.isFinite(Number(commensurationThreshold)) && Number(commensurationThreshold) >= 0
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.trunc(Number(commensurationThreshold)))
    : 100;

  // Validate temporal chronology cleanly without mutating or reordering imported records
  const epochs = rows.map((r) => readFinite(r?.epoch ?? r?.t_inst ?? r?.timestamp));
  const missingEpochIndices = [];
  const chronologyReversals = [];
  for (let i = 0; i < epochs.length; i += 1) {
    if (epochs[i] === null) {
      missingEpochIndices.push(i);
    } else if (i > 0 && epochs[i - 1] !== null && epochs[i] <= epochs[i - 1]) {
      chronologyReversals.push({
        fromIndex: i - 1,
        toIndex: i,
        prevEpoch: epochs[i - 1],
        currEpoch: epochs[i],
      });
    }
  }
  const chronologyValid = missingEpochIndices.length === 0 && chronologyReversals.length === 0;
  const chronologyStatus = missingEpochIndices.length > 0
    ? 'MISSING_TEMPORAL_COORDINATE'
    : chronologyReversals.length > 0
      ? 'TEMPORALLY_REVERSED_OR_NON_MONOTONIC'
      : 'MONOTONIC_CHRONOLOGY_VERIFIED';

  const orientations = rows.map((r) => readFiniteInt(r?.orientation));
  const localRegistries = rows.map((r) => readFiniteInt(r?.localRegistry));
  const missingCoordinates = [];

  for (let i = 0; i < rows.length; i += 1) {
    const r = rows[i] || {};
    const missing = [];
    if (epochs[i] === null) missing.push('epoch');
    if (orientations[i] === null) missing.push('orientation');
    if (localRegistries[i] === null) missing.push('localRegistry');
    if (readFinite(r.visibilityV) === null) missing.push('visibilityV');
    if (readFinite(r.distinguishabilityD) === null) missing.push('distinguishabilityD');
    if (readFinite(r.w) === null) missing.push('w');
    if (readFinite(r.g) === null) missing.push('g');
    if (readFinite(r.t) === null) missing.push('t');
    if (missing.length > 0) {
      missingCoordinates.push({
        rowIndex: i,
        epoch: epochs[i],
        missingFields: missing,
        missingnessType: 'UNDECLARED_COORDINATE',
      });
    }
  }

  const allRegistryComplete = orientations.every((v) => v !== null) && localRegistries.every((v) => v !== null);
  let registry = null;
  if (chronologyValid && allRegistryComplete) {
    const lastMismatchRaw = rows.at(-1)?.commensurationMismatch;
    const lastMismatch = readFinite(lastMismatchRaw);
    registry = estimateRegistryDynamics({
      globalConfiguration: isImported ? 'IMPORTED_MULTI_EPOCH_TRACE' : 'SYNTHETIC_PRACTICE_MOIRE_TRACE',
      orientations,
      localRegistries,
      jumpThreshold: parsedJumpThreshold,
      commensurationMismatch: lastMismatch !== null ? Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.trunc(lastMismatch))) : null,
      commensurationThreshold: parsedCommThreshold,
    });
  }

  const epochAudits = [];
  for (let i = 0; i < rows.length; i += 1) {
    const r = rows[i] || {};
    const D = readFinite(r.distinguishabilityD);
    const V = readFinite(r.visibilityV);
    const dvRangeValid = D !== null && V !== null && D >= 0 && D <= 1 && V >= 0 && V <= 1;
    const rawDvSum = (D !== null && V !== null) ? (D * D + V * V) : null;
    const dvSum = rawDvSum !== null ? Number(rawDvSum.toFixed(6)) : null;
    const englertValid = rawDvSum !== null ? (dvRangeValid && rawDvSum <= 1 + 1e-12) : null;

    const wVal = readFinite(r.w);
    const gVal = readFinite(r.g);
    const tVal = readFinite(r.t);
    let loschmidtIR = null;
    let loschmidtStatus = 'UNDECLARED_LOSCHMIDT_PARAMETERS';
    if (wVal !== null && gVal !== null && tVal !== null) {
      const wtProd = wVal * tVal;
      if (!Number.isFinite(wtProd) || Math.abs(wtProd) > 1e6 || !Number.isFinite(gVal) || Math.abs(gVal) > 1e6) {
        loschmidtStatus = 'LOSCHMIDT_PARAMETER_OUT_OF_NUMERIC_RANGE';
      } else {
        loschmidtIR = await analyzeLoschmidtUnlearningWake({ w: wVal, g: gVal, t: tVal });
        loschmidtStatus = 'COMPUTED';
      }
    }

    const canDiff = chronologyValid && localRegistries[i] !== null && (i === 0 || localRegistries[i - 1] !== null);
    const deltaReg = canDiff ? (i > 0 ? localRegistries[i] - localRegistries[i - 1] : 0) : null;

    epochAudits.push({
      epoch: epochs[i],
      epochMissing: epochs[i] === null,
      label: r.label || `Epoch_${i + 1}`,
      orientation: orientations[i],
      localRegistry: localRegistries[i],
      deltaRegistry: deltaReg,
      jumpDetected: chronologyValid && deltaReg !== null && i > 0 ? Math.abs(deltaReg) > parsedJumpThreshold : null,
      visibilityV: V,
      distinguishabilityD: D,
      englertSum: dvSum,
      englertValid,
      englertStatus: rawDvSum === null ? 'UNDECLARED_DV_COORDINATE' : (englertValid ? 'BOUND_SATISFIED' : 'BOUND_VIOLATION'),
      loschmidtScar: loschmidtIR ? (loschmidtIR.payload.sequential_unlearning_scar_norm ?? loschmidtIR.payload.echo_fidelity ?? loschmidtIR.payload.unlearning_wake_score ?? null) : null,
      loschmidtStatus,
      loschmidtPayload: loschmidtIR ? loschmidtIR.payload : null,
    });
  }

  const anyEnglertComputed = epochAudits.some((e) => e.englertValid !== null);
  const status = !chronologyValid
    ? 'CHRONOLOGY_HOLD'
    : !allRegistryComplete || missingCoordinates.length > 0
      ? 'PARTIAL_IMPORT_TYPED_MISSINGNESS_HOLD'
      : 'AUDITED';

  return {
    schema: 'td613.recon-salon.multi-epoch-moire-loschmidt/v1',
    status,
    abstained: !chronologyValid || !allRegistryComplete,
    traceOrigin,
    usingSyntheticDemoTrace: !isImported,
    epochCount: epochAudits.length,
    chronologyValid,
    chronologyStatus,
    chronologyReversals,
    missingEpochIndices,
    missingCoordinates,
    sequenceClass: registry ? registry.sequence_class : (!chronologyValid ? 'HELD_CHRONOLOGY_VIOLATION' : 'HELD_MISSING_REGISTRY_COORDINATES'),
    jumpCount: registry ? registry.jump_count : null,
    commensurationState: registry ? registry.commensuration_state : 'UNRESOLVED',
    anyEnglertViolation: anyEnglertComputed ? epochAudits.some((e) => e.englertValid === false) : null,
    registry,
    epochAudits,
  };
}

/**
 * Quote 4 Shield Audit: G4 x G5 Longitudinal Crossover, B-Amplification,
 * P-044 Register Invariance, 5 Hush Engines, and Rescued S4 Ingestion Friction + Mask Fatigue.
 */
export async function evaluateG4G5CrossoverAndBAmplification({
  docs = [],
  candidateText = '',
  controls = [],
  sideInfoB = null,
  registerA = 'plain',
  registerB = 'formal',
} = {}) {
  const active = (docs || []).filter((d) => !d.control && String(d.text || '').trim());
  const cleanCandidate = String(candidateText || active[0]?.text || '').trim();
  check(cleanCandidate.length > 0, 'Provide a candidate or active specimen to run Shield audit');

  const pinch = active.length >= 2
    ? await runCasePinchAudit(active, cleanCandidate, controls || [], 2)
    : null;

  const hush = await runHushAuditSuite({
    sourceText: active[0]?.text || cleanCandidate,
    candidateText: cleanCandidate,
  });

  const frictionAndFatigue = active.length >= 1
    ? await auditIngestionFrictionAndMaskFatigue(docs, active[0])
    : null;

  const p044 = await runP044RegisterInvarianceAssay({
    evaluateKernelAndAuthority: async ({ relationalAmbiance }) => ({
      kernelOutput: { channel_access: relationalAmbiance.channel_access, prior_profile: relationalAmbiance.prior_profile },
      authorityDecision: { automatic_grant: false, human_closure_required: true },
    }),
  });

  const bFields = sideInfoB && typeof sideInfoB === 'object' ? Object.keys(sideInfoB).filter((k) => sideInfoB[k] !== undefined && sideInfoB[k] !== '' && sideInfoB[k] !== null) : [];
  const pinchJoint = pinch?.jointSize ?? null;

  return {
    schema: 'td613.recon-salon.shield-crossover-audit/v1',
    benchmarkContrast: {
      controlledSingleTurnRate: 0.9787,
      controlledAdversarialCrossoverRate: 0.0,
      note: 'Controlled G4 vs G5 benchmark reference: 97.87% single-turn suppression drops to 0.00% under cross-surface longitudinal G4 x G5 composition (not an unconstrained empirical claim).',
    },
    bAmplification: {
      declaredSideInfoCount: bFields.length,
      declaredSideInfoKeys: bFields,
      priorBExposureWarning: bFields.length > 0 && Boolean(pinch?.pinchCollapse),
      jointFiberSize: pinchJoint,
    },
    registerPairEvaluated: [registerA, registerB],
    pinch,
    hush,
    frictionAndFatigue,
    p044: p044.payload || p044,
    sha256Candidate: await sha256NfcLfHex(cleanCandidate),
  };
}

/**
 * Quote 4 Beacon Audit: Honest Clocks (CLOSURE_UNDECLARED when omitted),
 * Safe Harbor Phase-Switch Law (H_E vs R_c, delta_morpheus),
 * Canonical 5-Harm -> 6-Survival Mapping (mapEpistemicHarmsToPositiveSurvival),
 * Amari Stage-5 Competing-Risks split, Disagreement Tensor, and 8-Class Discrimination.
 */
export async function evaluateBeaconPhaseSwitchAndSurvival({
  docs = [],
  declaredHarms = [],
  piStar = 6.0,
  morpheusRate = 0.28,
  prcsaRate = 0.16,
  horizonT = 8.0,
  disagreement = { recordClosure: 0.5, testimonyOpen: 0.7, behaviorDivergence: 0.6 },
} = {}) {
  const active = (docs || []).filter((d) => !d.control && String(d.text || '').trim());
  const dated = active.map((d, i) => ({
    ...d,
    when: Array.isArray(d.when) && d.when.length === 2 ? d.when : [i + 1, i + 1],
  }));

  let clockRows = [];
  let trajRows = [];
  let dualReceiver = null;
  let harborRouting = null;
  let stage5 = null;
  let harborIR = null;

  if (dated.length >= 1) {
    clockRows = editionsToClockLadder(dated);
    const t = trajectory(clockRows);
    trajRows = Array.isArray(t) ? t : (t?.rows || []);
    dualReceiver = runDualReceiverBeaconAudit(trajRows, { piStar, morpheusRate, prcsaRate, horizonT });
    harborRouting = runHarborApertureRouting(trajRows, active[0]?.text || '', {});
    stage5 = await runCaseStage5Forecast(trajRows, {});
    const declaredCount = clockRows.filter((c) => c.clockDeclared).length;
    const openRatio = declaredCount > 0 ? trajRows.filter((r) => r.rupture === true).length / declaredCount : null;
    harborIR = openRatio !== null
      ? await evaluateHarborAndEscalationCoordinates({
          deltaObs: Math.min(0.95, 0.3 + openRatio * 0.5),
          etaN: 0.09,
          sigma: 0.06,
          gamma: 0.25,
          chi: 0.45,
          beta: 0.72,
          rho: 0.2,
          persistence: Math.min(1, trajRows.filter((r) => r.beacon === true).length / Math.max(1, trajRows.length) + 0.2),
          activeSigma: true,
        })
      : null;
  }

  const harmKeys = Array.isArray(declaredHarms) && declaredHarms.length
    ? declaredHarms.filter((h) => Object.hasOwn(EPISTEMIC_HARMS_TO_KNOWLEDGE_SURVIVAL, h))
    : [];
  const survivalProfile = mapEpistemicHarmsToPositiveSurvival(harmKeys);
  const discrimination8Class = runRuptureDiscriminationSuite();
  const tensor = evaluateDisagreementTensor(disagreement);

  const closureDeclared = clockRows.some((r) => r.clockDeclared);
  const hp = harborIR?.payload?.historical_aperture_emergency_predicate || null;

  return {
    schema: 'td613.recon-salon.beacon-phase-switch-survival/v1',
    closureDeclared,
    clockStatus: closureDeclared ? 'DECLARED_CLOCKS_ACTIVE' : 'CLOSURE_UNDECLARED',
    datedCount: dated.length,
    clockRows,
    trajRows,
    dualReceiver,
    harborRouting,
    phaseSwitchLaw: hp ? {
      H_E: hp.H_E,
      R_c: hp.R_c,
      deltaMorpheus: harborIR.payload.preventive_preservation.delta_morpheus,
      routeState: hp.route_state,
      harborEligibleV33: hp.harbor_eligible_v33,
      preventiveRecommended: harborIR.payload.preventive_preservation.recommended,
      emergencyEscalationRecommended: harborIR.payload.emergency_escalation.recommended,
      humanAuthorizationGranted: false,
    } : {
      status: 'CLOSURE_UNDECLARED_HOLD',
      H_E: null,
      R_c: null,
      deltaMorpheus: null,
      humanAuthorizationGranted: false,
    },
    survivalProfile,
    stage5,
    disagreementTensor: tensor,
    discrimination8Class,
  };
}
