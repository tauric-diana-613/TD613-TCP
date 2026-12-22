/**
 * ◆ SUCCESSOR · Portable Exhibition Spec, Strict Validator & Self-Application Engine
 * (`wildfield.same-floor.exhibition-spec/v2`)
 *
 * Security & Equivalence Guarantees (`TSFT-04`, `TSFT-09`):
 *   - Strict prototype-pollution rejection (`__proto__`, `constructor`, `prototype`)
 *   - Enforces canonical room IDs, whitelisted registers/optics/tieModes, bounded plain strings,
 *     and Parseval-certified phason coordinates
 *   - Preserves `sourceDraft` (including `sourceCustody` and `compare`) inside `normalizeExhibitionSpec`
 *     so cold-start initialization (`createExhibitionState`) and live application (`applySpec`) are
 *     100% semantically equivalent.
 */
import * as TG from '../tau-gate/index.mjs';
import { buildGrainCorpus, composeBiasGrain } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/bilateral/bias-grain.mjs';
import { computeOrderAsymmetry, computeNullCollapseProbe } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/phasonic/inquiry-lens.mjs';
import { planOpenFormComposition } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/open-form/open-form-protocol.mjs';
import { DEFAULT_BODY_STATE, normalizeBodyState } from './body-of-light.mjs';

export const EXHIBITION_SPEC_SCHEMA = 'wildfield.same-floor.exhibition-spec/v2';
export const REALIZATION_SNAPSHOT_SCHEMA = 'wildfield.same-floor.realization-snapshot/v1';
export const HISTORY_RECEIPT_SCHEMA = 'wildfield.same-floor.history-receipt/v1';

export const ALLOWED_REGISTERS = Object.freeze(['WILD_RAVE', 'OBSIDIAN_CAUSTIC', 'VELLUM_FOLIO']);
export const ALLOWED_OPTICS = Object.freeze([
  'FOLD_SEAM', 'GRADIENT_CAUSTIC', 'PHI_QUASI', 'D3_MOIRE',
  'ALGEDONIC', 'FOURIER', 'HOLONOMY', 'COUTURE_111',
  'QUANTUM_FOAM', 'PHASE_CRYSTAL', 'EULER_FLOW', 'RICCI_CURVATURE',
  'SYMPLECTIC', 'SPECTRAL_GAP', 'TWIN_WORLD', 'FIVE_CLOCKS', 'CONTROL_PLANES'
]);
export const ALLOWED_GEOM_MODES = Object.freeze(['opaline', 'swarm', 'mesh', 'cuirass']);
export const ALLOWED_SYMMETRY_FOLDS = Object.freeze([3, 5, 6, 10]);

export const DEFAULT_CUPOLA_CONTROL = Object.freeze({
  shift: Object.freeze([0.06, -0.04, 0.03]),
  windowRadius: 1.24,
  windowKind: 'SPHERE',
  coupledToFloor: false
});

export const DEFAULT_CHAMBER_STATE = Object.freeze({
  candidateN: Object.freeze([1, 0, 0, 0, 0]),
  tieMode: 'APPROACH',
  approachSector: 0
});

export const DEFAULT_FOUNDRY_STATE = DEFAULT_BODY_STATE;

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
export const MAX_SPEC_JSON_BYTES = 512 * 1024;
export const MAX_PLAIN_TEXT_CHARS = 65536;
const MAX_EXACT_BIGINT = 1n << 120n;

export const DEFAULT_EXHIBITION_SPEC = Object.freeze({
  schema: EXHIBITION_SPEC_SCHEMA,
  title: 'The Same Floor Twice',
  subtitle: '',
  glyph: '𝌋‌⟐',
  register: 'WILD_RAVE',
  floor: {
    radius: 11,
    perpRadius: 3.2,
    initialSigmaActual: [0.2137, 0.1309],
    tieMode: 'APPROACH',
    underlightOptic: 'GRADIENT_CAUSTIC',
    layers: {
      underlight: true,
      scars: true,
      beatGlints: true,
      floatShadow: false,
      cupola6d: true,
      fairyLights: true,
      tilt3d: true,
      autoOrbit: false
    },
    cupola6d: DEFAULT_CUPOLA_CONTROL
  },
  roomsState: {
    chamber: DEFAULT_CHAMBER_STATE,
    foundry: DEFAULT_FOUNDRY_STATE
  },
  rooms: [
    { id: 'featured',  numeral: 'I',   star: 'alpha',   title: 'The Same Floor Twice',  subtitle: '5D Cut-and-Project · 6D Icosahedral Projection' },
    { id: 'chamber',   numeral: 'II',  star: 'beta',    title: 'The τ-Gate Chamber',    subtitle: 'Exact Z[τ] Acceptance-Window Predicates' },
    { id: 'foundry',   numeral: 'III', star: 'gamma',   title: 'The Body of Light',     subtitle: 'Articulated Dynamics · Optical Field Coupling' },
    { id: 'phasonic',  numeral: 'IV',  star: 'delta',   title: 'Phasonic Orrery',       subtitle: 'Tenfold Symmetry · Phasonic Interference' },
    { id: 'bilateral', numeral: 'V',   star: 'epsilon', title: 'The Bilateral Seam',    subtitle: 'Penrose Patch & Specification Comparison' },
    { id: 'fitting',   numeral: 'VI',  star: 'zeta',    title: 'Proof Against Float',   subtitle: 'Exact Rank · Float64 Conditioning' },
    { id: 'annex',     numeral: 'VII', star: 'theta',   title: 'Annex & Still Floor',   subtitle: 'Holonomy Visualization · Ambient Phase Control' }
  ],
  creative_liberty: {
    mandate: 'RADICAL_INVENTION_OVER_BASIC_DEFAULT',
    two_collaborator_modes: {
      edition_continuation: 'Preserve The Same Floor Twice artistic continuity, living Z[τ] typography, and Penrose control geometry.',
      sovereign_descendant: 'Independent descendant artworks using inherited τ-Gate / cupola-6d / apparatus engines are free to refuse or replace this edition aesthetic completely.'
    },
    invariants: [
      'Never impersonate exact Z[tau] or Q proofs with uncertified floats.',
      'One HostClockScheduler; Rest freezes ambient motion instantly without erasing history.',
      'Preserve antecedent/ intact and keep empirical_credit = 0.'
    ]
  },
  empirical_credit: 0
});

/** Rejects prototype-pollution keys and excessive depth (`TSFT-04`). */
export function assertSafePlainObject(val, depth = 0, seen = new WeakSet()) {
  if (val === null || val === undefined) return;
  const t = typeof val;
  if (t === 'string' || t === 'number' || t === 'boolean') return;
  if (t !== 'object') throw new TypeError(`UNSAFE_SPEC_TYPE:${t}`);
  if (depth > 14) throw new RangeError('SPEC_MAX_DEPTH_EXCEEDED');
  if (seen.has(val)) throw new TypeError('SPEC_CYCLIC_REFERENCE');
  seen.add(val);

  if (Array.isArray(val)) {
    if (val.length > 512) throw new RangeError('SPEC_ARRAY_TOO_LARGE');
    for (let i = 0; i < val.length; i++) assertSafePlainObject(val[i], depth + 1, seen);
    return;
  }
  const proto = Object.getPrototypeOf(val);
  if (proto !== Object.prototype && proto !== null) {
    throw new TypeError('SPEC_NON_PLAIN_OBJECT_REJECTED');
  }
  const keys = Object.keys(val);
  if (keys.length > 256) throw new RangeError('SPEC_OBJECT_TOO_MANY_KEYS');
  for (const k of keys) {
    if (FORBIDDEN_KEYS.has(k) || Object.prototype.hasOwnProperty.call(Object.prototype, k)) {
      throw new TypeError(`FORBIDDEN_SPEC_KEY:${k}`);
    }
    assertSafePlainObject(val[k], depth + 1, seen);
  }
}

function cleanText(val, fallback, maxLen) {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function clampSigmaPair(arr, fallback) {
  if (!Array.isArray(arr) || arr.length !== 2 || !Number.isFinite(arr[0]) || !Number.isFinite(arr[1])) {
    return fallback.slice();
  }
  let x = arr[0], y = arr[1];
  const r = Math.hypot(x, y);
  if (r > 1.48) {
    x = +(x * (1.48 / r)).toFixed(4);
    y = +(y * (1.48 / r)).toFixed(4);
  }
  return [x, y];
}

function normalizeSourceDraft(sd) {
  if (!sd || typeof sd !== 'object' || Array.isArray(sd)) return null;
  const cmp = sd.compare && typeof sd.compare === 'object' ? {
    label: cleanText(sd.compare.label, 'Earlier Draft', 96),
    detectedFormat: cleanText(sd.compare.detectedFormat, 'WRITTEN_SPEC_PROSE', 48),
    plainText: cleanText(sd.compare.plainText, '', MAX_PLAIN_TEXT_CHARS),
    digest: cleanText(sd.compare.digest, '', 64),
    sigmaActual: clampSigmaPair(sd.compare.sigmaActual, DEFAULT_EXHIBITION_SPEC.floor.initialSigmaActual),
    wordCount: Number.isFinite(sd.compare.wordCount) ? Math.max(0, Math.round(sd.compare.wordCount)) : 0,
    exactTextMatch: Boolean(sd.compare.exactTextMatch),
    sourceCustody: sd.compare.sourceCustody && typeof sd.compare.sourceCustody === 'object' ? {
      raw_sha256: cleanText(sd.compare.sourceCustody.raw_sha256, '', 64),
      raw_bytes: Number.isFinite(sd.compare.sourceCustody.raw_bytes) ? Math.max(0, Math.round(sd.compare.sourceCustody.raw_bytes)) : 0,
      detected_format: cleanText(sd.compare.sourceCustody.detected_format, 'WRITTEN_SPEC_PROSE', 48)
    } : null
  } : null;

  const sections = Array.isArray(sd.sections)
    ? sd.sections.slice(0, 7).map((s) => ({
        heading: cleanText(s?.heading, '', 96),
        excerpt: cleanText(s?.excerpt, '', 220)
      }))
    : [];

  return {
    schema: cleanText(sd.schema, 'wildfield.same-floor.aix-spec-ingestor/v2', 64),
    detectedFormat: cleanText(sd.detectedFormat, 'WRITTEN_SPEC_PROSE', 48),
    title: cleanText(sd.title, 'Untitled Draft', 96),
    subtitle: cleanText(sd.subtitle, '', 140),
    digest: cleanText(sd.digest, '', 64),
    dominantCluster: cleanText(sd.dominantCluster, 'performative', 40),
    optic: ALLOWED_OPTICS.includes(sd.optic) ? sd.optic : 'GRADIENT_CAUSTIC',
    wordCount: Number.isFinite(sd.wordCount) ? Math.max(0, Math.round(sd.wordCount)) : 0,
    salientKeywords: Array.isArray(sd.salientKeywords)
      ? sd.salientKeywords.slice(0, 12).map((w) => cleanText(w, '', 48)).filter(Boolean)
      : [],
    phasonic: {
      gamma: Number.isFinite(sd.phasonic?.gamma) ? Math.max(0, Math.min(2, sd.phasonic.gamma)) : 0.78,
      phaseOffset: Number.isFinite(sd.phasonic?.phaseOffset) ? Math.max(0, Math.min(1, sd.phasonic.phaseOffset)) : 0.14
    },
    sections,
    plainText: cleanText(sd.plainText, '', MAX_PLAIN_TEXT_CHARS),
    sourceCustody: sd.sourceCustody && typeof sd.sourceCustody === 'object' ? {
      raw_sha256: cleanText(sd.sourceCustody.raw_sha256, '', 64),
      raw_bytes: Number.isFinite(sd.sourceCustody.raw_bytes) ? Math.max(0, Math.round(sd.sourceCustody.raw_bytes)) : 0,
      detected_format: cleanText(sd.sourceCustody.detected_format, 'WRITTEN_SPEC_PROSE', 48),
      extraction_boundary: 'STATIC_REGEX_TEXT_EXTRACTION_NOT_HTML_SANDBOX'
    } : null,
    compare: cmp
  };
}

function clampNum(v, lo, hi, fallback) {
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, +Number(v).toFixed(4))) : fallback;
}

function parseBoundedBigInt(v) {
  if (typeof v === 'bigint') return (v >= -MAX_EXACT_BIGINT && v <= MAX_EXACT_BIGINT) ? v : null;
  if (typeof v === 'number' && Number.isSafeInteger(v)) return BigInt(v);
  if (typeof v === 'string' && /^-?\d{1,38}$/.test(v.trim())) {
    const b = BigInt(v.trim());
    return (b >= -MAX_EXACT_BIGINT && b <= MAX_EXACT_BIGINT) ? b : null;
  }
  return null;
}

export function serializeExactSigma(s) {
  if (!s) return null;
  return {
    x: [String(s.x[0]), String(s.x[1])],
    y: [String(s.y[0]), String(s.y[1])],
    den: String(s.den)
  };
}

export function serializeApproach(a) {
  if (!a) return null;
  return {
    x: [String(a.x[0]), String(a.x[1])],
    y: [String(a.y[0]), String(a.y[1])]
  };
}

function normalizeExactSigma(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (!Array.isArray(raw.x) || raw.x.length !== 2 || !Array.isArray(raw.y) || raw.y.length !== 2) return null;
  const x0 = parseBoundedBigInt(raw.x[0]), x1 = parseBoundedBigInt(raw.x[1]);
  const y0 = parseBoundedBigInt(raw.y[0]), y1 = parseBoundedBigInt(raw.y[1]);
  const den = parseBoundedBigInt(raw.den ?? '1');
  if (x0 === null || x1 === null || y0 === null || y1 === null || den === null || den <= 0n) return null;
  const sig = TG.sigmaExact([x0, x1], [y0, y1], den);
  const [ax, ay] = TG.sigmaActual(sig);
  if (!Number.isFinite(ax) || !Number.isFinite(ay) || Math.hypot(ax, ay) > 1.50) return null;
  return { x: [x0.toString(), x1.toString()], y: [y0.toString(), y1.toString()], den: den.toString() };
}

function normalizeApproach(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (!Array.isArray(raw.x) || raw.x.length !== 2 || !Array.isArray(raw.y) || raw.y.length !== 2) return null;
  const x0 = parseBoundedBigInt(raw.x[0]), x1 = parseBoundedBigInt(raw.x[1]);
  const y0 = parseBoundedBigInt(raw.y[0]), y1 = parseBoundedBigInt(raw.y[1]);
  if (x0 === null || x1 === null || y0 === null || y1 === null) return null;
  if (x0 === 0n && x1 === 0n && y0 === 0n && y1 === 0n) return null;
  return { x: [x0.toString(), x1.toString()], y: [y0.toString(), y1.toString()] };
}

export function normalizeCupolaControl(rawCup, legacyLayerCup = null) {
  const c = (rawCup && typeof rawCup === 'object' && !Array.isArray(rawCup))
    ? rawCup
    : ((legacyLayerCup && typeof legacyLayerCup === 'object' && !Array.isArray(legacyLayerCup)) ? legacyLayerCup : {});
  const def = DEFAULT_CUPOLA_CONTROL;
  const hasExplicitShift = Array.isArray(c.shift) && c.shift.length === 3;
  const rawShift = hasExplicitShift ? c.shift : def.shift;
  return {
    shift: [
      clampNum(rawShift[0], -1.6, 1.6, def.shift[0]),
      clampNum(rawShift[1], -1.6, 1.6, def.shift[1]),
      clampNum(rawShift[2], -1.6, 1.6, def.shift[2])
    ],
    windowRadius: clampNum(c.windowRadius, 0.55, 1.85, def.windowRadius),
    windowKind: c.windowKind === 'BOX' ? 'BOX' : 'SPHERE',
    coupledToFloor: c.coupledToFloor !== undefined ? Boolean(c.coupledToFloor) : (hasExplicitShift ? false : def.coupledToFloor)
  };
}

export function normalizeRoomsState(raw = {}) {
  const src = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  const ch = (src.chamber && typeof src.chamber === 'object' && !Array.isArray(src.chamber)) ? src.chamber : {};
  const fd = (src.foundry && typeof src.foundry === 'object' && !Array.isArray(src.foundry)) ? src.foundry : {};

  const rawN = Array.isArray(ch.candidateN) && ch.candidateN.length === 5 ? ch.candidateN : DEFAULT_CHAMBER_STATE.candidateN;
  const candidateN = rawN.map((v, i) => (
    Number.isInteger(v) && v >= -12 && v <= 12 ? v : DEFAULT_CHAMBER_STATE.candidateN[i]
  ));
  const sector = Number.isInteger(ch.approachSector) && ch.approachSector >= 0 && ch.approachSector <= 9
    ? ch.approachSector : DEFAULT_CHAMBER_STATE.approachSector;

  return {
    chamber: {
      candidateN,
      tieMode: TG.TIE_MODES.includes(ch.tieMode) ? ch.tieMode : DEFAULT_CHAMBER_STATE.tieMode,
      approachSector: sector
    },
    // TSFT-51 legacy realization migration: preserve pose, optics and material; retire body-only hold in this realization.
    foundry: normalizeBodyState({ ...fd, gravityMode: 'AETHER', silverHold: false }, {
      allowedOptics: ALLOWED_OPTICS,
      allowedModes: ALLOWED_GEOM_MODES,
      allowedFolds: ALLOWED_SYMMETRY_FOLDS
    })
  };
}

/**
 * Inspects an untrusted spec, snapshot, or history receipt before normalization (`TSFT-18`, `TSFT-19`):
 *   - Distinguishes AUTHORED_SPEC initialization from REALIZATION_SNAPSHOT / HISTORY_RECEIPT restoration.
 *   - Extracts any caller-supplied declared SHA-256 digests strictly as opaque strings for verification.
 */
export function inspectImportInput(raw = {}) {
  if (raw !== null && raw !== undefined) assertSafePlainObject(raw);
  const root = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  let sourceKind = 'AUTHORED_SPEC';
  let snapObj = root;

  if (root.schema === HISTORY_RECEIPT_SCHEMA && root.realization_snapshot && typeof root.realization_snapshot === 'object') {
    sourceKind = 'HISTORY_RECEIPT';
    snapObj = root.realization_snapshot;
  } else if (root.schema === REALIZATION_SNAPSHOT_SCHEMA) {
    sourceKind = 'REALIZATION_SNAPSHOT';
    snapObj = root;
  }

  const rawId = (snapObj.identities && typeof snapObj.identities === 'object' && !Array.isArray(snapObj.identities))
    ? snapObj.identities
    : null;
  const cleanSha = (v) => {
    const s = cleanText(v, '', 80).toLowerCase();
    return s || null;
  };
  const declaredFloor = cleanSha(rawId?.floor_sha256);
  const declaredCupola = cleanSha(rawId?.cupola_sha256);

  return {
    sourceKind,
    isRealizationRestore: sourceKind === 'REALIZATION_SNAPSHOT' || sourceKind === 'HISTORY_RECEIPT',
    hasDeclaredIdentities: Boolean(declaredFloor || declaredCupola),
    declaredIdentities: (declaredFloor || declaredCupola)
      ? { floor_sha256: declaredFloor, cupola_sha256: declaredCupola }
      : null
  };
}

/**
 * Independently verifies reconstructed realization digests against caller-supplied declared digests (`TSFT-19`).
 * Never grants verification credit to tampered, partial, or absent digests.
 */
export function evaluateLiveIdentityClaimStatus(initialStatus, modifiedSinceImport) {
  if (!modifiedSinceImport) return initialStatus;
  if (initialStatus === 'VERIFIED_EXACT_MATCH') return 'IMPORTED_VERIFIED_THEN_LOCALLY_MODIFIED';
  if (initialStatus === 'DECLARED_VS_RECONSTRUCTED_MISMATCH') return 'IMPORTED_MISMATCHED_THEN_LOCALLY_MODIFIED';
  return 'IMPORTED_UNVERIFIED_THEN_LOCALLY_MODIFIED';
}

export function evaluateRealizationIdentityVerification({
  sourceKind = 'AUTHORED_SPEC',
  declaredIdentities = null,
  actualFloorSha256,
  actualCupolaSha256
} = {}) {
  const dFloor = declaredIdentities?.floor_sha256 || null;
  const dCupola = declaredIdentities?.cupola_sha256 || null;

  if (!dFloor && !dCupola) {
    const initial = Object.freeze({
      schema: 'wildfield.same-floor.realization-verification/v1',
      source_kind: sourceKind,
      status: 'ABSENT_OR_UNVERIFIED',
      disposition: 'UNVERIFIED_AUTHORED_OR_LEGACY',
      verification_credit_granted: false,
      floor_match: null,
      cupola_match: null,
      declared: null,
      reconstructed: Object.freeze({
        floor_sha256: actualFloorSha256,
        cupola_sha256: actualCupolaSha256
      }),
      empirical_credit: 0
    });
    return Object.freeze({
      ...initial,
      effective_live_claim_status: 'ABSENT_OR_UNVERIFIED',
      initial_import_status: 'ABSENT_OR_UNVERIFIED',
      initial_import_verification: initial,
      modified_since_import: false,
      floor_modified_since_import: false,
      cupola_modified_since_import: false
    });
  }

  const floorMatch = dFloor ? dFloor === actualFloorSha256 : null;
  const cupolaMatch = dCupola ? dCupola === actualCupolaSha256 : null;
  const hasMismatch = floorMatch === false || cupolaMatch === false;
  const bothMatched = floorMatch === true && cupolaMatch === true;

  let status = 'ABSENT_OR_UNVERIFIED';
  let disposition = 'PARTIAL_DECLARED_IDENTITY_UNVERIFIED';
  if (hasMismatch) {
    status = 'DECLARED_VS_RECONSTRUCTED_MISMATCH';
    disposition = 'EXPLORATORY_RECOVERY_MISMATCH_UNVERIFIED';
  } else if (bothMatched) {
    status = 'VERIFIED_EXACT_MATCH';
    disposition = 'VERIFIED_REALIZATION';
  }

  const initial = Object.freeze({
    schema: 'wildfield.same-floor.realization-verification/v1',
    source_kind: sourceKind,
    status,
    disposition,
    verification_credit_granted: bothMatched,
    floor_match: floorMatch,
    cupola_match: cupolaMatch,
    declared: Object.freeze({
      floor_sha256: dFloor,
      cupola_sha256: dCupola
    }),
    reconstructed: Object.freeze({
      floor_sha256: actualFloorSha256,
      cupola_sha256: actualCupolaSha256
    }),
    empirical_credit: 0
  });

  return Object.freeze({
    ...initial,
    effective_live_claim_status: status,
    initial_import_status: status,
    initial_import_verification: initial,
    modified_since_import: false,
    floor_modified_since_import: false,
    cupola_modified_since_import: false
  });
}

export function withLiveIdentityModificationState(initialVerification, {
  modifiedSinceImport = false,
  floorModified = false,
  cupolaModified = false,
  liveFloorSha256,
  liveCupolaSha256
} = {}) {
  const base = initialVerification?.initial_import_verification || initialVerification;
  if (!base) return null;
  const effectiveStatus = evaluateLiveIdentityClaimStatus(base.status, Boolean(modifiedSinceImport));
  const modified = Boolean(modifiedSinceImport);
  const effectiveDisposition = !modified
    ? base.disposition
    : base.status === 'DECLARED_VS_RECONSTRUCTED_MISMATCH'
      ? 'EXPLORATORY_RECOVERY_MODIFIED_AFTER_MISMATCH'
      : base.status === 'VERIFIED_EXACT_MATCH'
        ? 'LOCALLY_MODIFIED_AFTER_VERIFIED_IMPORT'
        : 'LOCALLY_MODIFIED_AFTER_UNVERIFIED_IMPORT';

  return Object.freeze({
    ...base,
    status: effectiveStatus,
    disposition: effectiveDisposition,
    effective_live_claim_status: effectiveStatus,
    initial_import_status: base.status,
    initial_import_verification: base,
    modified_since_import: modified,
    floor_modified_since_import: Boolean(floorModified),
    cupola_modified_since_import: Boolean(cupolaModified),
    verification_credit_granted: !modified && Boolean(base.verification_credit_granted),
    floor_match: !floorModified && base.floor_match,
    cupola_match: !cupolaModified && base.cupola_match,
    reconstructed: Object.freeze({
      floor_sha256: liveFloorSha256 || base.reconstructed?.floor_sha256,
      cupola_sha256: liveCupolaSha256 || base.reconstructed?.cupola_sha256
    })
  });
}

export function normalizeExhibitionSpec(raw = {}) {
  const base = DEFAULT_EXHIBITION_SPEC;
  if (raw !== null && raw !== undefined) assertSafePlainObject(raw);
  let input = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};

  // Seamless unwrap of optional history receipt or realization snapshot (`TSFT-12`)
  if (input.schema === HISTORY_RECEIPT_SCHEMA && input.realization_snapshot && typeof input.realization_snapshot === 'object') {
    input = input.realization_snapshot;
  }
  const unwrappedSpec = (input.schema === REALIZATION_SNAPSHOT_SCHEMA)
    ? {
        ...(input.authored_spec || {}),
        title: input.title || input.authored_spec?.title,
        subtitle: input.subtitle || input.authored_spec?.subtitle,
        glyph: input.glyph || input.authored_spec?.glyph,
        register: input.register || input.authored_spec?.register,
        floor: { ...(input.authored_spec?.floor || {}), ...(input.floor || {}) },
        rooms: input.rooms || input.authored_spec?.rooms,
        roomsState: input.roomsState || input.authored_spec?.roomsState,
        sourceDraft: input.sourceDraft || input.authored_spec?.sourceDraft
      }
    : input;

  const src = (unwrappedSpec && typeof unwrappedSpec === 'object' && !Array.isArray(unwrappedSpec)) ? unwrappedSpec : {};
  const fl = (src.floor && typeof src.floor === 'object' && !Array.isArray(src.floor)) ? src.floor : {};

  const radius = Number.isInteger(fl.radius) && fl.radius >= 5 && fl.radius <= 16 ? fl.radius : base.floor.radius;
  const sig = clampSigmaPair(fl.initialSigmaActual, base.floor.initialSigmaActual);
  const exactSigma = normalizeExactSigma(fl.exactSigma);
  const approach = normalizeApproach(fl.approach);
  const register = ALLOWED_REGISTERS.includes(src.register) ? src.register : base.register;
  const tieMode = TG.TIE_MODES.includes(fl.tieMode) ? fl.tieMode : base.floor.tieMode;
  const optic = ALLOWED_OPTICS.includes(fl.underlightOptic) ? fl.underlightOptic : base.floor.underlightOptic;
  const cupola6d = normalizeCupolaControl(fl.cupola6d, fl.layers?.cupola6d_control);
  const roomsState = normalizeRoomsState(src.roomsState);

  // Enforce canonical 7 room IDs; sanitize numeral/title/subtitle strictly as plain text (`TSFT-04`)
  const rooms = base.rooms.map((baseRoom, idx) => {
    const candidate = Array.isArray(src.rooms) ? src.rooms.find((r) => r && r.id === baseRoom.id) || src.rooms[idx] : null;
    if (!candidate || typeof candidate !== 'object') return { ...baseRoom };
    return {
      id: baseRoom.id,
      numeral: cleanText(candidate.numeral, baseRoom.numeral, 12),
      star: baseRoom.star,
      title: cleanText(candidate.title, baseRoom.title, 72),
      subtitle: cleanText(candidate.subtitle, baseRoom.subtitle, 140)
    };
  });

  const out = {
    schema: EXHIBITION_SPEC_SCHEMA,
    title: cleanText(src.title, base.title, 96),
    subtitle: cleanText(src.subtitle, base.subtitle, 140),
    glyph: cleanText(src.glyph, base.glyph, 16),
    register,
    floor: {
      radius,
      perpRadius: base.floor.perpRadius,
      initialSigmaActual: sig,
      ...(exactSigma ? { exactSigma } : {}),
      ...(approach ? { approach } : {}),
      tieMode,
      underlightOptic: optic,
      layers: {
        underlight: Boolean(fl.layers?.underlight ?? base.floor.layers.underlight),
        scars: Boolean(fl.layers?.scars ?? base.floor.layers.scars),
        beatGlints: Boolean(fl.layers?.beatGlints ?? base.floor.layers.beatGlints),
        floatShadow: Boolean(fl.layers?.floatShadow ?? base.floor.layers.floatShadow),
        cupola6d: Boolean(fl.layers?.cupola6d ?? base.floor.layers.cupola6d),
        fairyLights: Boolean(fl.layers?.fairyLights ?? base.floor.layers.fairyLights),
        tilt3d: Boolean(fl.layers?.tilt3d ?? base.floor.layers.tilt3d),
        autoOrbit: Boolean(fl.layers?.autoOrbit ?? base.floor.layers.autoOrbit)
      },
      cupola6d
    },
    roomsState,
    rooms,
    presentation_excluded_from_spec: Object.freeze([
      'camera_3d_quaternion', 'camera_zoom', 'camera_pan', 'camera_saved_viewpoints',
      'performance_tier', 'cupola_focus_view', 'transient_pointer_gestures',
      'ambient_clock_time', 'optional_exhibition_or_route_history'
    ]),
    empirical_credit: 0
  };

  const normalizedDraft = normalizeSourceDraft(src.sourceDraft);
  if (normalizedDraft) out.sourceDraft = normalizedDraft;
  return out;
}

function segmentDistToOriginLocal(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(x0, y0);
  const t = Math.max(0, Math.min(1, -(x0 * dx + y0 * dy) / len2));
  return Math.hypot(x0 + t * dx, y0 + t * dy);
}

/**
 * Applies *The Same Floor Twice* to itself (`TSFT-13` unified winding semantics):
 *   1. Executes a clean excursion loop returning to `st.sigma` without inventing an unsupported integer
 *      when starting at or intersecting `(0,0)` or starting from an open/undefined history state.
 *   2. Audits its own impossible forms at `(0,0)` (`INCLUDE_ALL` & `EXCLUDE_ALL`).
 *   3. Audits its own collision-free vocabulary seam via Opus Couture `Bias Grain` + Phoenix `Inquiry Lens`.
 *   4. Validates its declarative composition record through Open-Form F6.
 */
export function runSelfApplicationWitness(controller) {
  const st = controller.state;
  const field = st.field;
  const preSigma = st.sigma;
  const preApproach = st.approach;
  const [sx, sy] = TG.sigmaActual(preSigma);
  const preFloorDigest = st.floor.digest;
  const preWinding = st.routeHistory.exactWindingNumber;
  const startedAtStart = TG.sigmaEquals(preSigma, st.startSigma);
  const originIsSingular = TG.sigmaIsCenter(preSigma) || TG.sigmaIsCenter(st.startSigma);
  const a0 = Math.hypot(sx, sy) > 1e-3 ? Math.atan2(sy, sx) : 0;
  const r0 = Math.max(0.24, Math.hypot(sx, sy));

  let witnessLoopIntersectedOrigin = originIsSingular || Boolean(st.routeHistory.intersectedOrigin);
  let prevPt = [sx, sy];
  for (let k = 1; k <= 5; k++) {
    const u = k / 6;
    const r = Math.min(field.phasonDomainRadius - 0.1, r0 + 0.54 * Math.sin(Math.PI * u));
    const ang = a0 + u * 2 * Math.PI;
    const nx = r * Math.cos(ang), ny = r * Math.sin(ang);
    if (segmentDistToOriginLocal(prevPt[0], prevPt[1], nx, ny) < 1e-6) witnessLoopIntersectedOrigin = true;
    prevPt = [nx, ny];
    controller.moveSigma(TG.sigmaFromActual(nx, ny), {
      tag: 'SELF_TEST_LOOP_STEP',
      silentEmit: true
    });
  }
  if (segmentDistToOriginLocal(prevPt[0], prevPt[1], sx, sy) < 1e-6) witnessLoopIntersectedOrigin = true;
  controller.moveSigma(preSigma, { approach: preApproach, tag: 'SELF_TEST_CLOSED_RETURN' });

  const returnedExactMatch = st.floor.digest === preFloorDigest;
  const totalWinding = st.routeHistory.exactWindingNumber;
  let loopDeltaWinding = null;
  let loopWindingStatus = 'UNDEFINED_INTERSECTS_ORIGIN';

  if (witnessLoopIntersectedOrigin || st.routeHistory.intersectedOrigin) {
    loopDeltaWinding = null;
    loopWindingStatus = 'UNDEFINED_INTERSECTS_ORIGIN';
  } else if (!startedAtStart || preWinding === null || totalWinding === null) {
    loopDeltaWinding = null;
    loopWindingStatus = 'STARTED_FROM_OPEN_OR_UNDEFINED_STATE';
  } else {
    loopDeltaWinding = totalWinding - preWinding;
    loopWindingStatus = 'WELL_DEFINED_CLOSED_LOOP';
  }

  const flInc = TG.generateFloor(field, { sigma: TG.SIGMA_CENTER, tieMode: 'INCLUDE_ALL' });
  const flExc = TG.generateFloor(field, { sigma: TG.SIGMA_CENTER, tieMode: 'EXCLUDE_ALL' });
  const intInc = TG.verifyTilingIntegrity(flInc);
  const intExc = TG.verifyTilingIntegrity(flExc);

  const corpus = buildGrainCorpus([
    { work_id: 'self-origin', title: 'Origin Floor', file: 'self/origin.floor', text: TG.floorVocabularyText(st.startFloor) },
    { work_id: 'self-include', title: 'Impossible INCLUDE_ALL', file: 'self/include.floor', text: TG.floorVocabularyText(flInc) },
    { work_id: 'self-exclude', title: 'Impossible EXCLUDE_ALL', file: 'self/exclude.floor', text: TG.floorVocabularyText(flExc) }
  ]);
  const grainFwd = composeBiasGrain(corpus, { workIdA: 'self-origin', workIdB: 'self-include', lag: 24, carriers: 39 });
  const grainRev = composeBiasGrain(corpus, { workIdA: 'self-origin', workIdB: 'self-include', reversed: true, lag: 24, carriers: 39 });

  const lensSnap = {
    tauLex: 24,
    tally: { joined: grainFwd.tally.JOINED, loose: grainFwd.tally.LOOSE, raw: grainFwd.tally.RAW },
    reverseTally: { joined: grainRev.tally.JOINED, loose: grainRev.tally.LOOSE, raw: grainRev.tally.RAW },
    threads: grainFwd.threads.map((t) => ({
      term: t.term, state: t.state, weight: t.weight,
      delta: t.delta === null ? 99 : Math.round(t.delta * 72)
    }))
  };
  const asym = computeOrderAsymmetry(lensSnap);
  const probe = computeNullCollapseProbe(lensSnap, { weight: 0.68, nullCheckActive: true });

  const openForm = planOpenFormComposition({
    labs: [{ id: 'PHI_QUASI', name: 'The Golden Irrational', optic_program: 'PHI_QUASI', work_refs: ['PHI_QUASI'] }],
    proposals: [TG.TAU_GATE_OPEN_FORM_PROPOSAL],
    sourceIds: ['TAU_GATE_V1', 'PHI_QUASI', 'HOLONOMY']
  });

  st.clock._resynthesisEpoch += 1;
  st.clock._lastResynthesisTag = 'SELF_APPLICATION_WITNESS';

  const windingConsistent = witnessLoopIntersectedOrigin
    ? (loopDeltaWinding === null && totalWinding === null)
    : (!startedAtStart || preWinding === null)
      ? (loopDeltaWinding === null)
      : (loopDeltaWinding === 1 && totalWinding === preWinding + 1);

  return Object.freeze({
    schema: 'wildfield.same-floor.self-application-witness/v3',
    edition: 'v6.2.0',
    pass: (
      returnedExactMatch &&
      st.cumulativeFlips > 0 &&
      windingConsistent &&
      !intInc.valid_penrose_patch &&
      !intExc.valid_penrose_patch &&
      openForm.eligible_proposal_count === 1
    ),
    unmet_checks: [
      !returnedExactMatch && 'Floor mismatch',
      !st.cumulativeFlips && 'No flips',
      !windingConsistent && 'Check winding',
      intInc.valid_penrose_patch && 'Check Supernova integrity',
      intExc.valid_penrose_patch && 'Check Abyss integrity',
      openForm.eligible_proposal_count !== 1 && 'Check Open-Form F6'
    ].filter(Boolean),
    floor_return: {
      origin_digest: preFloorDigest,
      returned_digest: st.floor.digest,
      exact_match: returnedExactMatch,
      loop_delta_winding: loopDeltaWinding,
      loop_winding_status: loopWindingStatus,
      total_winding_number: totalWinding,
      return_disposition: st.routeHistory.returnDisposition,
      cumulative_flips: st.cumulativeFlips,
      scars_retained: st.edgeScars.size,
      atlas_disposition: st.holonomyAudit.disposition
    },
    impossible_forms_at_center: {
      include_all_coverage: +intInc.coverage.toFixed(4),
      include_all_overlaps: intInc.overlapping_tile_pairs,
      include_all_outliers: intInc.outlier_vertices,
      exclude_all_coverage: +intExc.coverage.toFixed(4),
      naive_float64_disagreements: flInc.stats.naive_disagreements
    },
    bilateral_and_phoenix: {
      grain_tally: grainFwd.tally,
      order_sensitive: asym.order_sensitive,
      fragility_status: probe.fragility_status
    },
    open_form_f6: {
      eligible_proposal_count: openForm.eligible_proposal_count,
      status: openForm.proposed?.[0]?.status,
      fitness: openForm.proposed?.[0]?.fitness
    },
    empirical_credit: 0
  });
}
