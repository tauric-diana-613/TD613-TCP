/**
 * ◆ SUCCESSOR · Shared Exhibition State, 6D Cupola Projection, Honest Winding & Dual History
 *
 * Key mathematical & architectural restitutions (`TSFT-01`, `TSFT-07B/C`, `TSFT-09`):
 *   1. ZERO `effectiveWinding` fabrication:
 *      - Tracks raw angular displacement around singular center `(0,0)`, exact segment intersection
 *        with `(0,0)`, full 64-char SHA-256 digests (`floor:${digest}`), coordinate return,
 *        geometric return, and genuine integer winding number (`null` when open or passing through
 *        the singularity; `0` when a closed path retraces cleanly without enclosing `(0,0)`).
 *      - Separates artistic kintsugi scars & transition history from Atlas loop-power parity so
 *        zero-winding retraced returns keep `exactWindingNumber: 0`, `holonomyAudit.disposition: 'PASS'`,
 *        AND retain all recorded scars and history honestly!
 *      - Room navigation (`setRoom`) records `state.exhibitionHistory` (unique rooms, transitions,
 *        return to Room I) without misusing room count as geometric winding.
 *   2. Independent 6D internal projection coordinates (`state.cupolaControl`):
 *      - Strictly distinct from 3D camera orientation (`camera-3d.mjs`).
 *      - Supports independent 3D internal phason `(w₁, w₂, w₃)`, window radius `W`, sphere vs box
 *        custody window, and explicit coupling toggle (`coupledToFloor`).
 *   3. Exact Cold-Start / Live-Apply Equivalence (`TSFT-09`):
 *      - Both `createExhibitionState({ spec })` and `api.applySpec(spec)` execute the exact same
 *        `hydrateFromSpec(normalizedSpec)` routine.
 *   4. Coalesced state notifications (`TSFT-07C`):
 *      - Updates clock coordinates without emitting triple redundant state/render blasts on one move.
 */
import { createHostClock } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/core/clock-scheduler.mjs';
import { auditAtlasHolonomyHistoryParity } from '../../antecedent/td613-rendering-apparatus-vi-v1/companions/atlas-goa/atlas-relational-custody.mjs';
import * as TG from '../tau-gate/index.mjs';
import {
  DEFAULT_EXHIBITION_SPEC,
  EXHIBITION_SPEC_SCHEMA,
  REALIZATION_SNAPSHOT_SCHEMA,
  HISTORY_RECEIPT_SCHEMA,
  normalizeExhibitionSpec,
  normalizeCupolaControl,
  normalizeRoomsState,
  inspectImportInput,
  evaluateRealizationIdentityVerification,
  withLiveIdentityModificationState,
  serializeExactSigma,
  serializeApproach,
  runSelfApplicationWitness
} from './exhibition-spec.mjs';
import { compileFromInput } from './aix-ingestor.mjs';

export const ROOMS = DEFAULT_EXHIBITION_SPEC.rooms;
export const INITIAL_SIGMA = TG.sigmaFromActual(...DEFAULT_EXHIBITION_SPEC.floor.initialSigmaActual);
export const REGISTERS = Object.freeze(['WILD_RAVE', 'OBSIDIAN_CAUSTIC', 'VELLUM_FOLIO']);
export const PERFORMANCE_TIERS = Object.freeze(['AUTO', 'FULL', 'FLUID', 'CALM']);
export const INITIAL_CUPOLA_CONTROL = Object.freeze({
  shift: [0.06, -0.04, 0.03],
  windowRadius: 1.24,
  windowKind: 'SPHERE',
  coupledToFloor: false
});

function segmentDistToOrigin(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(x0, y0);
  const t = Math.max(0, Math.min(1, -(x0 * dx + y0 * dy) / len2));
  return Math.hypot(x0 + t * dx, y0 + t * dy);
}

function angleDeltaAroundOrigin(x0, y0, x1, y1) {
  const r0 = Math.hypot(x0, y0);
  const r1 = Math.hypot(x1, y1);
  if (r0 < 1e-6 || r1 < 1e-6) return 0;
  let d = Math.atan2(y1, x1) - Math.atan2(y0, y0);
  d = Math.atan2(y1, x1) - Math.atan2(y0, x0);
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

export function createExhibitionState({ reducedMotion = false, spec: rawSpec = DEFAULT_EXHIBITION_SPEC } = {}) {
  // High-resolution host clock (120 maxFps ceiling avoids 30/60Hz VSync-beat frame drops!)
  const clock = createHostClock({
    maxFps: 120,
    reducedMotion,
    rest: false,
    initialAmbientSec: 0.4,
    initialMathParam: 0
  });

  const initialApproach = { x: [1n, 0n], y: [0n, 0n] };
  const initialSpec = normalizeExhibitionSpec(rawSpec);

  const field = TG.buildCandidateField({ radius: initialSpec.floor.radius, perpRadius: initialSpec.floor.perpRadius });
  const cupolaField = TG.cupola6d.buildCupola6DField({ maxNorm2: 5 });

  // 64-entry LRU cache for expensive O(N^2) finite-disk SAT tiling integrity checks
  const integrityCache = new Map();
  function verifyIntegrityCached(fl) {
    const key = `${fl.digest}|${fl.tieMode}`;
    if (integrityCache.has(key)) {
      const val = integrityCache.get(key);
      integrityCache.delete(key);
      integrityCache.set(key, val);
      return val;
    }
    const overlaps = new Set();
    const result = TG.verifyTilingIntegrity(fl, (a,b) => { overlaps.add(a); overlaps.add(b); });
    const val = { ...result, overlapTiles: [...overlaps] };
    integrityCache.set(key, val);
    if (integrityCache.size > 64) integrityCache.delete(integrityCache.keys().next().value);
    return val;
  }

  const state = {
    spec: initialSpec,
    authoredSpec: initialSpec,
    register: initialSpec.register,
    clock,
    field,
    singularWeb: TG.singularSegments(field, { within: field.phasonDomainRadius }),
    cupolaField,
    cupolaControl: { ...INITIAL_CUPOLA_CONTROL, shift: INITIAL_CUPOLA_CONTROL.shift.slice() },
    cupola: null,
    cupolaFocus: false,
    performanceTier: 'AUTO',
    activeRoom: 'featured',
    chamberState: normalizeRoomsState(initialSpec.roomsState).chamber,
    foundryState: normalizeRoomsState(initialSpec.roomsState).foundry,
    initialImportVerification: null,
    realizationVerification: null,
    _importedBaseline: null,

    // Exhibition navigation succession (NOT a geometric winding number!)
    exhibitionHistory: {
      originRoom: 'featured',
      currentRoom: 'featured',
      roomTrail: ['featured'],
      uniqueRoomsVisited: 1,
      transitionCount: 0,
      returnedToOriginRoom: false
    },
    roomVisits: new Set(['featured']),

    // Floor & honest geometric route custody (`TSFT-01`)
    startSigma: TG.SIGMA_CENTER,
    startFloor: null,
    sigma: TG.SIGMA_CENTER,
    approach: initialApproach,
    tieMode: initialSpec.floor.tieMode,
    floor: null,
    integrity: null,
    lastDiff: { appeared: [], vanished: [], edgesAdded: [], edgesRemoved: [], flips: 0 },

    trail: [],
    edgeScars: new Map(),
    shockwaves: [],
    cumulativeFlips: 0,
    stepCount: 0,
    windingRadians: 0,
    windingNumber: null,
    returnCount: 0,
    routeHistory: {
      coordinateReturn: true,
      geometricReturn: true,
      stepCount: 0,
      cumulativeFlips: 0,
      uniqueEdgeScars: 0,
      intersectedOrigin: false,
      originIntersectionCount: 0,
      rawAngularDisplacementRad: 0,
      exactWindingNumber: 0,
      windingStatus: 'STATIONARY',
      nontrivialTransitionHistory: false,
      returnCount: 0,
      returnDisposition: 'ORIGIN_STATIONARY'
    },
    holonomyAudit: null,

    layers: { ...initialSpec.floor.layers, underlightOptic: initialSpec.floor.underlightOptic },
    loopPlayback: { active: false, progress: 0, originSigma: TG.SIGMA_CENTER },
    burstPlayback: { active: false, step: 0, timer: 0 },
    inspectedKey: null,
    lastSelfWitness: null,
    _orbitTick: 0,
    _liveFoundryProvider: null,
    _listeners: new Set()
  };

  let applyingSpec = false;
  let foundryExitGuard=null;

  function getEffectiveFoundryState() {
    // Until SPEC_APPLIED listeners synchronize, the imported state owns this transaction.
    if (applyingSpec) return state.foundryState;
    if (typeof state._liveFoundryProvider === 'function') {
      const provided = state._liveFoundryProvider();
      if (provided && typeof provided === 'object') {
        return normalizeRoomsState({ chamber: state.chamberState, foundry: provided }).foundry;
      }
    }
    return state.foundryState;
  }

  function computeRealizationSignature(foundryState = getEffectiveFoundryState()) {
    return JSON.stringify({
      floorDigest: state.floor?.digest || null,
      cupolaDigest: state.cupola?.digest || null,
      register: state.register,
      tieMode: state.tieMode,
      layers: state.layers,
      cupolaControl: state.cupolaControl,
      chamberState: state.chamberState,
      foundryState
    });
  }

  function refreshRealizationVerification() {
    const base = state.initialImportVerification;
    if (!base) return null;
    const baseline = state._importedBaseline;
    const floorModified = Boolean(baseline && state.floor?.digest !== baseline.floorSha256);
    const cupolaModified = Boolean(baseline && state.cupola?.digest !== baseline.cupolaSha256);
    const liveSig = computeRealizationSignature();
    const modifiedSinceImport = Boolean(baseline && (floorModified || cupolaModified || liveSig !== baseline.signature));
    state.realizationVerification = withLiveIdentityModificationState(base, {
      modifiedSinceImport,
      floorModified,
      cupolaModified,
      liveFloorSha256: state.floor?.digest,
      liveCupolaSha256: state.cupola?.digest
    });
    return state.realizationVerification;
  }

  function emit(reason) {
    refreshRealizationVerification();
    for (const fn of state._listeners) fn(state, reason);
  }

  function rebuildCupola(nextControl = state.cupolaControl) {
    state.cupolaControl = {
      shift: [
        Math.max(-1.6, Math.min(1.6, Number(nextControl.shift?.[0]) || 0)),
        Math.max(-1.6, Math.min(1.6, Number(nextControl.shift?.[1]) || 0)),
        Math.max(-1.6, Math.min(1.6, Number(nextControl.shift?.[2]) || 0))
      ],
      windowRadius: Math.max(0.55, Math.min(1.85, Number(nextControl.windowRadius) || 1.24)),
      windowKind: nextControl.windowKind === 'BOX' ? 'BOX' : 'SPHERE',
      coupledToFloor: Boolean(nextControl.coupledToFloor)
    };
    state.cupola = TG.cupola6d.generateCupola6D(state.cupolaField, {
      shift: state.cupolaControl.shift,
      windowRadius: state.cupolaControl.windowRadius,
      windowKind: state.cupolaControl.windowKind
    });
  }

  function recomputeRouteAndHolonomy() {
    const startId = `floor:${state.startFloor.digest}`;
    const currId = `floor:${state.floor.digest}`;
    const coordReturn = TG.sigmaEquals(state.sigma, state.startSigma);
    const geomReturn = state.floor.digest === state.startFloor.digest;
    const rh = state.routeHistory;

    let windingStatus = 'OPEN_PATH';
    let exactWinding = null;

    if (rh.stepCount === 0 && coordReturn && geomReturn) {
      windingStatus = 'STATIONARY';
      exactWinding = 0;
    } else if (coordReturn) {
      if (rh.intersectedOrigin) {
        windingStatus = 'UNDEFINED_INTERSECTS_ORIGIN';
        exactWinding = null;
      } else {
        const rawTurns = state.windingRadians / (2 * Math.PI);
        const nearest = Math.round(rawTurns);
        if (Math.abs(rawTurns - nearest) < 1e-3) {
          windingStatus = 'WELL_DEFINED_CLOSED_LOOP';
          exactWinding = nearest;
        } else {
          windingStatus = 'OPEN_PATH';
          exactWinding = null;
        }
      }
    }

    const nontrivial = rh.stepCount > 0 || state.cumulativeFlips > 0 || state.edgeScars.size > 0;
    if (!coordReturn) rh.wasAwayFromOrigin = true;
    else if (rh.wasAwayFromOrigin) {
      rh.returnCount += 1;
      rh.wasAwayFromOrigin = false;
    }

    let disposition = 'OPEN_PATH';
    if (windingStatus === 'STATIONARY') disposition = 'ORIGIN_STATIONARY';
    else if (windingStatus === 'UNDEFINED_INTERSECTS_ORIGIN') disposition = 'RETURNED_VIA_SINGULAR_ORIGIN_WINDING_UNDEFINED';
    else if (coordReturn) {
      if (exactWinding !== null && exactWinding !== 0) disposition = 'RETURNED_NONZERO_WINDING_HOLD';
      else if (nontrivial) disposition = 'RETURNED_ZERO_WINDING_HISTORY_RETAINED';
      else disposition = 'RETURNED_STATIONARY_EQUIVALENT';
    } else if (geomReturn) {
      disposition = nontrivial ? 'GEOMETRIC_FLOOR_RETURN_OPEN_COORDINATE' : 'RETURNED_STATIONARY_EQUIVALENT';
    }

    state.windingNumber = exactWinding;
    state.returnCount = rh.returnCount;
    rh.coordinateReturn = coordReturn;
    rh.geometricReturn = geomReturn;
    rh.cumulativeFlips = state.cumulativeFlips;
    rh.uniqueEdgeScars = state.edgeScars.size;
    rh.rawAngularDisplacementRad = +state.windingRadians.toFixed(6);
    rh.exactWindingNumber = exactWinding;
    rh.windingStatus = windingStatus;
    rh.nontrivialTransitionHistory = nontrivial;
    rh.returnDisposition = disposition;

    // Atlas holonomy receives ONLY genuine integer winding when mathematically defined!
    if (exactWinding !== null) {
      state.holonomyAudit = auditAtlasHolonomyHistoryParity(
        { endpoint: startId, winding_number: 0 },
        { endpoint: currId, winding_number: exactWinding }
      );
    } else {
      state.holonomyAudit = Object.freeze({
        schema: 'td613.dollhouse.atlas-history-parity/v0.1',
        endpoint_a: startId,
        endpoint_b: currId,
        endpoints_equal: startId === currId,
        winding_a: 0,
        winding_b: null,
        disposition: geomReturn ? 'HOLD_SINGULAR_WINDING_UNDEFINED' : 'DISTINCT_ENDPOINTS',
        reason: windingStatus === 'UNDEFINED_INTERSECTS_ORIGIN'
          ? 'Path intersected singular center (0,0); closed-loop winding number is undefined.'
          : 'Open path (endpoints/coordinates have not closed); closed-loop winding does not apply.'
      });
    }
  }

  function applyFloor(nextSigma, { approach = null, tieMode = state.tieMode, recordTrail = true, tag = 'PHASON_MOVE', silentCupola = false, silentEmit = false } = {}) {
    const prevSigma = state.sigma;
    const prevFloor = state.floor;
    const effApproach = approach || (TG.sigmaEquals(prevSigma, nextSigma) ? state.approach : TG.approachVector(prevSigma, nextSigma));
    const nextFloor = TG.generateFloor(state.field, { sigma: nextSigma, approach: effApproach, tieMode });
    const diff = TG.diffFloors(prevFloor, nextFloor);

    if (recordTrail) {
      const [x0, y0] = TG.sigmaActual(prevSigma);
      const [x1, y1] = TG.sigmaActual(nextSigma);
      const minD = segmentDistToOrigin(x0, y0, x1, y1);
      if (minD < 1e-6) {
        state.routeHistory.intersectedOrigin = true;
        state.routeHistory.originIntersectionCount += 1;
      } else {
        state.windingRadians += angleDeltaAroundOrigin(x0, y0, x1, y1);
      }
      if (state.trail.length === 0 || Math.hypot(x1 - state.trail[state.trail.length - 1][0], y1 - state.trail[state.trail.length - 1][1]) > 0.01) {
        state.trail.push([x1, y1]);
        if (state.trail.length > 360) state.trail.shift();
      }
    }

    if (diff.flips > 0) {
      state.cumulativeFlips += diff.flips;
      for (const ek of diff.edgesAdded) state.edgeScars.set(ek, (state.edgeScars.get(ek) || 0) + 1);
      for (const ek of diff.edgesRemoved) state.edgeScars.set(ek, (state.edgeScars.get(ek) || 0) + 1);

      const nowT = state.clock.snapshot().domains.ambient;
      const sampleFlips = diff.appeared.slice(0, 4);
      for (const k of sampleFlips) {
        const v = nextFloor.vertices.get(k);
        if (v && !state.clock.snapshot().ambient_frozen && !silentEmit) {
          state.shockwaves.push({
            x: v.x, y: v.y, bornAt: nowT,
            color: tieMode === 'INCLUDE_ALL' ? '#ff4d6d' : (tieMode === 'EXCLUDE_ALL' ? '#ffe066' : '#00f5d4')
          });
        }
      }
      if (state.shockwaves.length > 24) state.shockwaves.splice(0, state.shockwaves.length - 24);
    }

    state.sigma = nextSigma;
    state.approach = effApproach;
    state.tieMode = tieMode;
    state.floor = nextFloor;
    state.integrity = verifyIntegrityCached(nextFloor);
    state.lastDiff = diff;
    state.stepCount += 1;
    state.routeHistory.stepCount += 1;
    recomputeRouteAndHolonomy();

    // Sync 6D cupola ONLY when explicitly coupled to 5D floor!
    if (!silentCupola && state.cupolaControl.coupledToFloor) {
      const [sx, sy] = TG.sigmaActual(nextSigma);
      rebuildCupola({
        ...state.cupolaControl,
        shift: [sx * 0.16, sy * 0.16, state.cupolaControl.shift[2]],
        windowRadius: tieMode === 'INCLUDE_ALL' ? 1.38 : (tieMode === 'EXCLUDE_ALL' ? 1.02 : 1.24)
      });
    }

    // Update mathematical clock without triggering separate duplicate room renders (`TSFT-07C`)
    const [ax, ay] = TG.sigmaActual(nextSigma);
    clock._mathParam = Math.hypot(ax, ay);
    if (diff.flips > 0 && tag !== 'PHASON_DRAG' && tag !== 'PHASON_ORBIT_TICK') {
      clock._eventCount += 1;
      clock._lastEventTag = String(tag).slice(0, 120);
    }
    if (!silentEmit) emit(tag === 'PHASON_ORBIT_TICK' ? 'AMBIENT_ORBIT' : tag);
  }

  /**
   * Single shared spec hydration routine for BOTH cold-start `createExhibitionState`
   * and live `applySpec(nextRaw)` (`TSFT-09`: semantic initialization equivalence).
   */
  function hydrateFromSpec(rawInput) {
    const importMeta = inspectImportInput(rawInput);
    const norm = normalizeExhibitionSpec(rawInput);
    state.loopPlayback.active = false;
    state.burstPlayback.active = false;
    state.spec = norm;
    state.authoredSpec = norm;
    state.register = norm.register;
    state.inspectedKey = null;
    state.lastSelfWitness = null;

    if (norm.floor.radius !== state.field.radius || norm.floor.perpRadius !== state.field.perpRadius) {
      state.field = TG.buildCandidateField({ radius: norm.floor.radius, perpRadius: norm.floor.perpRadius });
      state.singularWeb = TG.singularSegments(state.field, { within: state.field.phasonDomainRadius });
      integrityCache.clear();
    }

    const nextHome = norm.floor.exactSigma
      ? TG.sigmaExact(
          norm.floor.exactSigma.x.map(BigInt),
          norm.floor.exactSigma.y.map(BigInt),
          BigInt(norm.floor.exactSigma.den)
        )
      : TG.sigmaFromActual(...norm.floor.initialSigmaActual);
    const nextApproach = norm.floor.approach
      ? { x: norm.floor.approach.x.map(BigInt), y: norm.floor.approach.y.map(BigInt) }
      : initialApproach;
    const nextFl = TG.generateFloor(state.field, { sigma: nextHome, approach: nextApproach, tieMode: norm.floor.tieMode });

    state.startSigma = nextHome;
    state.startFloor = nextFl;
    state.sigma = nextHome;
    state.approach = nextApproach;
    state.tieMode = norm.floor.tieMode;
    state.floor = nextFl;
    state.integrity = verifyIntegrityCached(nextFl);
    state.lastDiff = { appeared: [], vanished: [], edgesAdded: [], edgesRemoved: [], flips: 0 };

    state.edgeScars.clear();
    state.shockwaves.length = 0;
    state.trail.length = 0;
    state.trail.push(TG.sigmaActual(nextHome));
    state.cumulativeFlips = 0;
    state.stepCount = 0;
    state.windingRadians = 0;
    state.windingNumber = 0;
    state.returnCount = 0;
    state.routeHistory = {
      coordinateReturn: true,
      geometricReturn: true,
      stepCount: 0,
      cumulativeFlips: 0,
      uniqueEdgeScars: 0,
      intersectedOrigin: false,
      originIntersectionCount: 0,
      rawAngularDisplacementRad: 0,
      exactWindingNumber: 0,
      windingStatus: 'STATIONARY',
      nontrivialTransitionHistory: false,
      wasAwayFromOrigin: false,
      returnCount: 0,
      returnDisposition: 'ORIGIN_STATIONARY'
    };

    state.layers = {
      ...state.layers,
      ...norm.floor.layers,
      underlightOptic: norm.floor.underlightOptic,
      autoOrbit: clock.reducedMotion ? false : norm.floor.layers.autoOrbit
    };

    const rs = normalizeRoomsState(norm.roomsState);
    state.chamberState = rs.chamber;
    state.foundryState = rs.foundry;

    // Reset 6D internal projection cleanly from canonical floor.cupola6d
    const initCupCtrl = normalizeCupolaControl(norm.floor.cupola6d, norm.floor.layers?.cupola6d_control);
    rebuildCupola(initCupCtrl);

    // TSFT-18: Only authored specs (never exported realization snapshots / receipts!) replay paired-draft transitions.
    // Restoring a realization snapshot preserves its explicit operative sigma, approach, cupola6d, and roomsState intact,
    // retaining any `sourceDraft` purely as read-only historical provenance!
    const cmp = norm.sourceDraft?.compare;
    if (!importMeta.isRealizationRestore && cmp?.sigmaActual) {
      const prevSig = TG.sigmaFromActual(...cmp.sigmaActual);
      const prevFl = TG.generateFloor(state.field, { sigma: prevSig, approach: initialApproach, tieMode: 'APPROACH' });
      state.startSigma = prevSig;
      state.startFloor = prevFl;
      state.sigma = prevSig;
      state.floor = prevFl;
      state.trail.length = 0;
      state.trail.push(TG.sigmaActual(prevSig));
      applyFloor(nextHome, { tag: 'DRAFT_TRANSITION', silentEmit: true });
    } else {
      recomputeRouteAndHolonomy();
    }

    // TSFT-19 & TSFT-27: Independently verify reconstructed identities against declared identities
    // and latch an immutable import baseline so local edits invalidate imported verification honesty.
    state.initialImportVerification = evaluateRealizationIdentityVerification({
      sourceKind: importMeta.sourceKind,
      declaredIdentities: importMeta.declaredIdentities,
      actualFloorSha256: state.floor.digest,
      actualCupolaSha256: state.cupola.digest
    });
    state._importedBaseline = {
      floorSha256: state.floor.digest,
      cupolaSha256: state.cupola.digest,
      signature: computeRealizationSignature(state.foundryState)
    };
    refreshRealizationVerification();

    const [ax, ay] = TG.sigmaActual(state.sigma);
    clock._mathParam = Math.hypot(ax, ay);
    return norm;
  }

  // Hydrate cold-start state identically!
  hydrateFromSpec(rawSpec);

  let lastClockSec = clock.snapshot().domains.ambient;
  let lastAutoOrbitTickSec = -1;

  // Host-clock driven live animations: Closed Loop, Singularity Burst, and throttled Live Phason Auto-Orbit
  clock.subscribe((snap, reason) => {
    if (reason !== 'AMBIENT_FRAME' && reason !== 'AMBIENT_STEP') return;
    if (snap.ambient_frozen) { lastClockSec = snap.domains.ambient; return; }
    const dt = Math.max(0.001, Math.min(0.1, snap.domains.ambient - lastClockSec));
    lastClockSec = snap.domains.ambient;
    if (state.activeRoom !== 'featured') return;

    if (state.burstPlayback.active) {
      state.burstPlayback.timer += dt;
      if (state.burstPlayback.timer >= 0.9) {
        state.burstPlayback.timer = 0;
        state.burstPlayback.step += 1;
        const step = state.burstPlayback.step;
        if (step === 1) applyFloor(TG.SIGMA_CENTER, { tieMode: 'INCLUDE_ALL', tag: 'BURST_INCLUDE_SUPERNOVA' });
        else if (step === 2) applyFloor(TG.SIGMA_CENTER, { tieMode: 'EXCLUDE_ALL', tag: 'BURST_EXCLUDE_ABYSS' });
        else if (step === 3) applyFloor(TG.SIGMA_CENTER, { tieMode: 'APPROACH', approach: { x: [1n, 0n], y: [1n, 0n] }, tag: 'BURST_LIMIT_FLOOR' });
        else {
          state.burstPlayback.active = false;
          applyFloor(state.startSigma, { tieMode: 'APPROACH', tag: 'BURST_RETURN_HOME' });
        }
      }
      return;
    }

    if (state.loopPlayback.active) {
      state.loopPlayback.progress = Math.min(1, state.loopPlayback.progress + dt / 4.0);
      const u = state.loopPlayback.progress;
      const [sx, sy] = TG.sigmaActual(state.loopPlayback.originSigma);
      if (u >= 1) {
        state.loopPlayback.active = false;
        applyFloor(state.loopPlayback.originSigma, { tag: 'CLOSED_LOOP_RETURN' });
        return;
      }
      const startAng = Math.atan2(sy, sx), startR = Math.hypot(sx, sy);
      const theta = startAng + u * 2 * Math.PI;
      const r = Math.min(state.field.phasonDomainRadius - 0.08, startR + 0.56 * Math.sin(Math.PI * u));
      applyFloor(TG.sigmaFromActual(r * Math.cos(theta), r * Math.sin(theta)), { tag: 'PHASON_DRAG', silentCupola: (state.stepCount % 3 !== 0) });
      return;
    }

    if (state.layers.autoOrbit && !state.cupolaFocus) {
      if (lastAutoOrbitTickSec < 0 || (snap.domains.ambient - lastAutoOrbitTickSec) >= 0.65) {
        lastAutoOrbitTickSec = snap.domains.ambient;
        state._orbitTick += 1;
        const a = snap.domains.ambient * 0.42;
        const r = 0.28 + 0.46 * (0.5 + 0.5 * Math.sin(a * 1.618034));
        const x = r * Math.cos(a);
        const y = r * Math.sin(a + 0.35 * Math.sin(a * 2.0));
        applyFloor(TG.sigmaFromActual(x, y), {
          tag: 'PHASON_ORBIT_TICK',
          silentCupola: (state._orbitTick % 4 !== 0)
        });
      }
    }
  });

  let chosenSector = null;
  function sectorVector(i) {
    const a = i * Math.PI / 5;
    return { x: [BigInt(Math.round(Math.cos(a) * 10000)), 0n],
      y: [BigInt(Math.round(Math.sin(a) / TG.SIN72 * 10000)), 0n] };
  }

  const api = {
    state,
    subscribe(fn) {
      state._listeners.add(fn);
      return () => state._listeners.delete(fn);
    },
    setRoom(roomId) {
      if (!state.spec.rooms.some((r) => r.id === roomId) || state.activeRoom === roomId) return;
      if (state.activeRoom === 'foundry') {
        if(foundryExitGuard&&!foundryExitGuard())return;
        state.foundryState = getEffectiveFoundryState();
      }
      state.activeRoom = roomId;
      state.roomVisits.add(roomId);
      const trail = state.exhibitionHistory.roomTrail;
      trail.push(roomId);
      state.exhibitionHistory = {
        originRoom: 'featured',
        currentRoom: roomId,
        roomTrail: trail,
        uniqueRoomsVisited: state.roomVisits.size,
        transitionCount: Math.max(0, trail.length - 1),
        returnedToOriginRoom: roomId === 'featured' && trail.length > 1
      };
      clock._eventCount += 1;
      clock._lastEventTag = `ROOM:${roomId}`;
      emit('ROOM_CHANGED');
    },
    setRegister(reg) {
      state.register = REGISTERS.includes(reg) ? reg : 'WILD_RAVE';
      state.spec = { ...state.spec, register: state.register };
      // A change of finish preserves explicit layer and camera choices.
      clock._eventCount += 1;
      clock._lastEventTag = `REGISTER:${state.register}`;
      emit('REGISTER_CHANGED');
    },
    cycleRegister() {
      const idx = REGISTERS.indexOf(state.register);
      api.setRegister(REGISTERS[(idx + 1) % REGISTERS.length]);
    },
    /** Independent 6D internal projection controls (strictly distinct from 3D camera!). */
    setCupolaProjection(partial = {}, reason = 'CUPOLA_PROJECTION_CHANGED') {
      const next = { ...state.cupolaControl, ...partial };
      if (partial.shift !== undefined && partial.coupledToFloor === undefined) {
        next.coupledToFloor = false;
      }
      // A live link samples immediately. Explicit shifts (including imported
      // snapshots) are authoritative until the next floor sample.
      if (partial.coupledToFloor && !partial.shift) {
        const [x,y] = TG.sigmaActual(state.sigma);
        next.shift = [0.16 * x, 0.16 * y, next.shift[2]];
      }
      rebuildCupola(next);
      clock._resynthesisEpoch += 1;
      clock._lastResynthesisTag = 'CUPOLA_6D_PROJECTION';
      emit(reason);
    },
    setCupolaFocus(enabled) {
      const next = Boolean(enabled);
      if (state.cupolaFocus === next) return;
      state.cupolaFocus = next;
      if (next) {
        state.layers.autoOrbit = false;
        state.layers.cupola6d = true;
      }
      emit('CUPOLA_FOCUS_CHANGED');
    },
    setPerformanceTier(tier) {
      state.performanceTier = PERFORMANCE_TIERS.includes(tier) ? tier : 'AUTO';
      emit('PERFORMANCE_TIER_CHANGED');
    },
    updateChamberState(patch = {}, { silent = false } = {}) {
      state.chamberState = normalizeRoomsState({ chamber: { ...state.chamberState, ...patch }, foundry: state.foundryState }).chamber;
      refreshRealizationVerification();
      if (!silent) emit('CHAMBER_STATE_CHANGED');
    },
    setFoundryExitGuard(fn){foundryExitGuard=typeof fn==='function'?fn:null;},
    setFoundryLiveProvider(fn) {
      state._liveFoundryProvider = typeof fn === 'function' ? fn : null;
    },
    updateFoundryState(patch = {}, { silent = false } = {}) {
      state.foundryState = normalizeRoomsState({ chamber: state.chamberState, foundry: { ...state.foundryState, ...patch } }).foundry;
      refreshRealizationVerification();
      if (!silent) emit('FOUNDRY_STATE_CHANGED');
    },
    exportAuthoredSpec() {
      return JSON.parse(JSON.stringify(state.authoredSpec));
    },
    /** Portable mathematical realization snapshot (`TSFT-12`) excluding ephemeral 3D camera presentation & history. */
    exportRealizationSnapshot() {
      const [sx, sy] = TG.sigmaActual(state.sigma);
      const { underlightOptic, ...boolLayers } = state.layers;
      return {
        schema: REALIZATION_SNAPSHOT_SCHEMA,
        title: state.authoredSpec.title,
        subtitle: state.authoredSpec.subtitle,
        glyph: state.authoredSpec.glyph,
        register: state.register,
        floor: {
          radius: state.field.radius,
          perpRadius: state.field.perpRadius,
          initialSigmaActual: [+sx.toFixed(6), +sy.toFixed(6)],
          exactSigma: serializeExactSigma(state.sigma),
          approach: serializeApproach(state.approach),
          tieMode: state.tieMode,
          underlightOptic: underlightOptic || state.layers.underlightOptic,
          layers: { ...boolLayers },
          cupola6d: {
            shift: state.cupolaControl.shift.slice(),
            windowRadius: state.cupolaControl.windowRadius,
            windowKind: state.cupolaControl.windowKind,
            coupledToFloor: state.cupolaControl.coupledToFloor
          }
        },
        roomsState: normalizeRoomsState({
          chamber: state.chamberState,
          foundry: getEffectiveFoundryState()
        }),
        ...(state.authoredSpec.sourceDraft ? { sourceDraft: state.authoredSpec.sourceDraft } : {}),
        rooms: state.authoredSpec.rooms,
        identities: {
          floor_sha256: state.floor.digest,
          cupola_sha256: state.cupola.digest,
          camera_state_excluded: true,
          transient_gestures_excluded: true,
          transient_dynamics_excluded: true,
          ambient_time_excluded: true,
          history_excluded: true
        },
        empirical_credit: 0
      };
    },
    getInitialImportVerification() {
      return state.initialImportVerification;
    },
    getRealizationVerification() {
      return refreshRealizationVerification();
    },
    /** Optional history-bearing receipt (`TSFT-12`) bundling snapshot + routeHistory + exhibitionHistory + selfWitness. */
    exportHistoryReceipt() {
      return {
        schema: HISTORY_RECEIPT_SCHEMA,
        edition: 'v6.2.0',
        realization_snapshot: api.exportRealizationSnapshot(),
        history: {
          start_floor_sha256: state.startFloor.digest,
          routeHistory: { ...state.routeHistory },
          edgeScarsCount: state.edgeScars.size,
          exhibitionHistory: { ...state.exhibitionHistory, roomTrail: state.exhibitionHistory.roomTrail.slice() },
          holonomyAudit: state.holonomyAudit,
          lastSelfWitness: state.lastSelfWitness || null
        },
        empirical_credit: 0
      };
    },
    applySpec(nextRaw) {
      applyingSpec = true;
      try {
        const fullSpec = hydrateFromSpec(nextRaw);
        clock._resynthesisEpoch += 1;
        clock._lastResynthesisTag = 'SPEC_APPLIED';
        chosenSector = null;
        emit('SPEC_APPLIED');
        return fullSpec;
      } finally {
        applyingSpec = false;
        refreshRealizationVerification();
      }
    },
    ingestWrittenOrHtml(input, { compareTo = null } = {}) {
      const compiled = compileFromInput(input, { compareTo });
      api.applySpec(compiled.spec);
      return compiled;
    },
    runSelfWitness() {
      state.layers.autoOrbit = false;
      const receipt = runSelfApplicationWitness(api);
      state.lastSelfWitness = receipt;
      emit('SELF_WITNESS_COMPLETED');
      return receipt;
    },
    triggerSingularityBurst() {
      state.loopPlayback.active = false;
      state.layers.autoOrbit = false;
      if (clock.snapshot().ambient_frozen) {
        applyFloor(TG.SIGMA_CENTER, { tieMode: 'INCLUDE_ALL', tag: 'BURST_STATIC_INCLUDE' });
        return;
      }
      state.burstPlayback = { active: true, step: 0, timer: 0.9 };
      clock._eventCount += 1;
      clock._lastEventTag = 'SINGULARITY_BURST';
      emit('BURST_STARTED');
    },
    moveSigma(nextSigma, opts = {}) {
      state.loopPlayback.active = false;
      state.burstPlayback.active = false;
      if (opts.tag !== 'PHASON_ORBIT_TICK') state.layers.autoOrbit = false;
      applyFloor(nextSigma, opts);
    },
    snapToCenter(sectorIndex = null) {
      state.loopPlayback.active = false;
      state.burstPlayback.active = false;
      state.layers.autoOrbit = false;
      const approach = sectorIndex === null ? null : sectorVector(sectorIndex);
      applyFloor(TG.SIGMA_CENTER, { approach, tag: 'SNAP_SINGULAR_CENTER' });
    },
    // Room I visits the singularity. Room II still probes the current point.
    visitCenter(mode, sector = null) {
      if (!TG.TIE_MODES.includes(mode)) return;
      if (sector !== null && (!Number.isInteger(sector) || sector < 0 || sector > 9)) return;
      state.layers.autoOrbit = state.loopPlayback.active = state.burstPlayback.active = false;
      const here = TG.sigmaIsCenter(state.sigma);
      const approach = sector !== null ? sectorVector(sector)
        : (here && state.approach) || chosenSector || sectorVector(0);
      chosenSector = approach;
      const unchanged = here && state.tieMode === mode &&
        ['x', 'y'].every(k => approach[k].every((v,i) => v === state.approach?.[k][i]));
      if (unchanged) { emit('CENTER_ENTRANCE'); return; }
      applyFloor(TG.SIGMA_CENTER, { approach, tieMode: mode, recordTrail: !here, tag: 'CENTER_ENTRANCE' });
    },
    centerSector() {
      if (!TG.sigmaIsCenter(state.sigma)) return -1;
      for (let i = 0; i < 10; i++) {
        const v = sectorVector(i);
        if (['x','y'].every(k => v[k].every((n,j) => n === state.approach?.[k][j]))) return i;
      }
      return -1;
    },
    setTieMode(mode) {
      if (!TG.TIE_MODES.includes(mode)) return;
      state.loopPlayback.active = false;
      state.burstPlayback.active = false;
      applyFloor(state.sigma, { tieMode: mode, recordTrail: false, tag: `TIE_MODE:${mode}` });
      clock._resynthesisEpoch += 1;
      clock._lastResynthesisTag = `TIE_MODE:${mode}`;
    },
    startClosedLoop() {
      state.layers.autoOrbit = false;
      state.burstPlayback.active = false;
      if (clock.snapshot().ambient_frozen) {
        const [sx, sy] = TG.sigmaActual(state.startSigma);
        const a0 = Math.atan2(sy, sx), r0 = Math.hypot(sx, sy);
        for (let k = 1; k <= 5; k++) {
          const u = k / 6;
          const r = Math.min(state.field.phasonDomainRadius - 0.08, r0 + 0.56 * Math.sin(Math.PI * u));
          const ang = a0 + u * 2 * Math.PI;
          applyFloor(TG.sigmaFromActual(r * Math.cos(ang), r * Math.sin(ang)), { tag: 'PHASON_DRAG', silentEmit: true });
        }
        applyFloor(state.startSigma, { tag: 'CLOSED_LOOP_RETURN' });
        return;
      }
      state.loopPlayback.originSigma = state.startSigma;
      state.loopPlayback.progress = 0;
      state.loopPlayback.active = true;
      clock._eventCount += 1;
      clock._lastEventTag = 'CLOSED_LOOP_START';
      emit('LOOP_STARTED');
    },
    returnToStartDirect() {
      state.loopPlayback.active = false;
      state.burstPlayback.active = false;
      state.layers.autoOrbit = false;
      applyFloor(state.startSigma, { tag: 'RETURN_TO_START_SIGMA' });
    },
    resetDial() {
      // The drawn thread is independent of routeHistory, winding and the signed receipt.
      state.trail = [TG.sigmaActual(state.sigma)];
      emit('DIAL_CLEARED');
    },
    resetDome() {
      const def = DEFAULT_EXHIBITION_SPEC.floor;
      state.loopPlayback.active = state.burstPlayback.active = false;
      state.cupolaFocus = false;
      state.inspectedKey = null;
      state.performanceTier = 'AUTO';
      state.layers = { ...def.layers, underlightOptic: def.underlightOptic };
      chosenSector = null;
      state._orbitTick = 0;
      lastAutoOrbitTickSec = -1;
      // Record real displacement, retaining the origin and history for the proof rooms.
      if (!TG.sigmaEquals(state.sigma, INITIAL_SIGMA) || state.tieMode !== def.tieMode) {
        applyFloor(INITIAL_SIGMA, { approach: initialApproach, tieMode: def.tieMode, silentCupola: true, silentEmit: true });
      }
      rebuildCupola(def.cupola6d);
      state.shockwaves.length = 0;
      state.trail = [TG.sigmaActual(state.sigma)];
      emit('DOME_RESET');
    },
    shuffleDome(optics, random = Math.random) {
      const pick = list => list[Math.floor(random() * list.length)];
      const tick = (min, steps) => (min + 2 * Math.floor(random() * steps)) / 100;
      const keys = Object.keys(DEFAULT_EXHIBITION_SPEC.floor.layers);
      const mask = 1 + Math.floor(random() * (2 ** keys.length - 1));
      keys.forEach((key, i) => { state.layers[key] = Boolean(mask & (1 << i)); });
      state.layers.underlightOptic = pick(optics);
      state.performanceTier = pick(PERFORMANCE_TIERS);
      // Focus requires a visible dome and a stationary floor. Leave it if incompatible.
      if (!state.layers.cupola6d || state.layers.autoOrbit) state.cupolaFocus = false;
      const coupledToFloor = random() < 0.5;
      const xy = coupledToFloor ? TG.sigmaActual(state.sigma).map(x => x * .16) : [tick(-140, 141), tick(-140, 141)];
      api.setCupolaProjection({
        coupledToFloor,
        shift: [...xy, tick(-140, 141)],
        windowRadius: tick(60, 61),
        windowKind: pick(['BOX', 'SPHERE'])
      }, 'DOME_SHUFFLED');
    },
    resetJourney() {
      state.loopPlayback.active = false;
      state.burstPlayback.active = false;
      state.edgeScars.clear();
      state.shockwaves.length = 0;
      state.trail.length = 0;
      state.trail.push(TG.sigmaActual(state.sigma));
      state.startSigma = state.sigma;
      state.startFloor = state.floor;
      state.cumulativeFlips = 0;
      state.stepCount = 0;
      state.windingRadians = 0;
      state.windingNumber = 0;
      state.returnCount = 0;
      state.routeHistory = {
        coordinateReturn: true,
        geometricReturn: true,
        stepCount: 0,
        cumulativeFlips: 0,
        uniqueEdgeScars: 0,
        intersectedOrigin: false,
        originIntersectionCount: 0,
        rawAngularDisplacementRad: 0,
        exactWindingNumber: 0,
        windingStatus: 'STATIONARY',
        nontrivialTransitionHistory: false,
        returnCount: 0,
        returnDisposition: 'ORIGIN_STATIONARY'
      };
      state.lastDiff = { appeared: [], vanished: [], edgesAdded: [], edgesRemoved: [], flips: 0 };
      recomputeRouteAndHolonomy();
      clock._resynthesisEpoch += 1;
      clock._lastResynthesisTag = 'SET_NEW_HOME_FLOOR';
      chosenSector = null;
      emit('JOURNEY_RESET');
    },
    toggleLayer(key, value = null) {
      if (!(key in state.layers)) return;
      state.layers[key] = value === null ? !state.layers[key] : value;
      clock._eventCount += 1;
      clock._lastEventTag = `LAYER:${key}`;
      emit('LAYER_CHANGED');
    },
    inspectCandidate(key, jumpToChamber = false, { silent = false } = {}) {
      state.inspectedKey = key;
      if (jumpToChamber) api.setRoom('chamber');
      else if (!silent) emit('INSPECT_CANDIDATE');
    },
    toggleRest() {
      const next = !clock.rest;
      if (next) state.shockwaves.length = 0;
      clock.setRest(next);
      if (!next && !clock.reducedMotion) clock.start();
      emit('REST_TOGGLED');
    }
  };

  return api;
}
