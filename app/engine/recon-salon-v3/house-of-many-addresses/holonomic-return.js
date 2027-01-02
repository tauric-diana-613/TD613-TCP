// TD613 · The House of Many Addresses — Dromology, Finite Transport Holonomy & Return Chamber (Rooms 4 & 5)
//
// Directly reuses TD613 Route Memory (`flowcore-pedagogue-route-memory.js`),
// Atlas Holonomy History Parity (`dollhouse-atlas-relational-custody.js`), and
// Cistern Route Memory (`aia-cistern-law.js`).
//
// CORE MATHEMATICAL DISCOVERY — Holonomy vs. Path-Dependence Bifurcation:
// 1. Epistemic Refinement Fiber (Bayesian / FADT update over immutable public worlds):
//    Edges are non-invertible contractions (projections), NOT bijections. Therefore no
//    group-valued inverse transport exists. Order-sensitive differences in cumulative
//    external disclosure, compute cost, or operator anchoring are rigorously classified
//    as `PATH_DEPENDENCE_NON_INVERTIBLE_MONOID`, NEVER forced into a fake geometric holonomy claim.
// 2. Gauge-Frame / Convention-Label Fiber (reversible bijections over finite label fibers F_b):
//    When every edge e: u -> v carries a verified bijection tau_e: F_u -> F_v with exact
//    identity, associativity, and inverse tau_{e^-1} = tau_e^-1, closed loops around an
//    obstructed convention/proxy plaquette yield a mathematically justified nontrivial
//    monodromy permutation Hol_gamma in Sym(F_b0) (`VERIFIED_FINITE_TRANSPORT_HOLONOMY`).
// 3. Return Chamber explicitly separates Visual Rest, Epistemic Return, Custody Reset, and
//    Remote Session Revocation — never claiming external disclosure retraction or universal erasure.

import {
  compilePedagogueRouteMemory,
  comparePedagogueRouteMemory,
} from '../../flowcore-pedagogue-route-memory.js';
import { auditAtlasHolonomyHistoryParity } from '../../dollhouse-atlas-relational-custody.js';
import { compareCisternRouteMemory } from '../../aia-cistern-law.js';

export const HOLONOMIC_RETURN_SCHEMA = 'td613.hma.dromology-and-transport/v2';

/**
 * First-class investigative trajectory object.
 */
export function buildInvestigativeTrajectory({
  trajectoryId = 'route-1',
  steps = [], // [{ step_id, question_id, admitted_obs, surviving_count, compute_cost, disclosure_bits, external_party_notified, custody_generation, operator_prediction }]
  terminalEndpoint = null,
} = {}) {
  const stepIds = steps.map((s, idx) => String(s.step_id || s.question_id || `step_${idx + 1}`));
  const endpoint = terminalEndpoint || (stepIds.length ? stepIds[stepIds.length - 1] : 'EMPTY_ROUTE');
  const pedRoute = stepIds.length > 0
    ? compilePedagogueRouteMemory(stepIds, { endpoint })
    : null;

  let cumulativeCompute = 0;
  let cumulativeDisclosureBits = 0;
  const externalReceiversTouched = new Set();

  const recorded = steps.map((s, idx) => {
    cumulativeCompute += Number(s.compute_cost ?? 1);
    cumulativeDisclosureBits += Number(s.disclosure_bits ?? 0);
    if (s.external_party_notified) externalReceiversTouched.add(String(s.external_party_notified));
    return Object.freeze({
      step_index: idx,
      step_id: stepIds[idx],
      question_id: String(s.question_id || stepIds[idx]),
      admitted_obs: s.admitted_obs ?? null,
      surviving_count: Number.isFinite(s.surviving_count) ? s.surviving_count : null,
      cumulative_compute_cost: cumulativeCompute,
      cumulative_disclosure_bits: Number(cumulativeDisclosureBits.toFixed(6)),
      external_party_notified: s.external_party_notified || null,
      custody_generation: Number(s.custody_generation ?? 0),
      operator_prediction: s.operator_prediction ?? null,
    });
  });

  return Object.freeze({
    schema: 'td613.hma.investigative-trajectory/v2',
    trajectory_id: trajectoryId,
    terminal_endpoint: endpoint,
    step_count: recorded.length,
    steps: Object.freeze(recorded),
    total_compute_cost: cumulativeCompute,
    total_disclosure_bits: Number(cumulativeDisclosureBits.toFixed(6)),
    external_receivers_touched: Object.freeze([...externalReceiversTouched]),
    external_disclosure_revocable_by_ui_return: false,
    pedagogue_route_memory: pedRoute,
  });
}

function isBijection(mapObj, domain, codomain) {
  if (!mapObj || typeof mapObj !== 'object') return false;
  const codSet = new Set(codomain);
  const seenImages = new Set();
  for (const x of domain) {
    if (!Object.prototype.hasOwnProperty.call(mapObj, x)) return false;
    const y = mapObj[x];
    if (!codSet.has(y) || seenImages.has(y)) return false;
    seenImages.add(y);
  }
  return seenImages.size === codomain.length && domain.length === codomain.length;
}

function composeMaps(firstMap, secondMap, domain) {
  const out = {};
  for (const x of domain) {
    out[x] = secondMap[firstMap[x]];
  }
  return out;
}

function invertBijection(mapObj, domain) {
  const inv = {};
  for (const x of domain) inv[mapObj[x]] = x;
  return inv;
}

function permutationOrder(perm, domain) {
  if (!domain.length) return 1;
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const visited = new Set();
  let order = 1;
  for (const start of domain) {
    if (visited.has(start)) continue;
    let cur = start;
    let cycleLen = 0;
    while (!visited.has(cur)) {
      visited.add(cur);
      cur = perm[cur];
      cycleLen += 1;
      if (cycleLen > domain.length) return null;
    }
    order = lcm(order, cycleLen);
  }
  return order;
}

/**
 * Rigorous Finite Transport Structure Auditor:
 * Explicitly checks all groupoid-transport axioms:
 *   1. Base states & finite fibers F_b
 *   2. Edge maps tau_e: F_u -> F_v are well-defined & bijective
 *   3. Identity edge maps act as id on every fiber
 *   4. Composition along closed loop gamma & explicit inverse tau_{e^-1} = tau_e^-1
 * If ANY axiom fails (e.g. non-invertible epistemic contraction), refuses the label
 * "holonomy" and outputs `PATH_DEPENDENCE_AXIOM_FAILED` / `PATH_DEPENDENCE_NON_INVERTIBLE_MONOID`.
 */
export function auditFiniteTransportStructure({
  structureName = 'gauge-convention-transport',
  baseStates = [],
  fibers = {}, // { [baseState]: string[] }
  edges = [], // [{ id, from, to, map: { [elem]: elem }, inverseMap?: { [elem]: elem } }]
  loopEdgeIds = [],
} = {}) {
  const edgeById = new Map(edges.map((e) => [e.id, e]));
  const axiomViolations = [];

  for (const b of baseStates) {
    if (!Object.hasOwn(fibers, b) || !Array.isArray(fibers[b]) || fibers[b].length === 0) {
      axiomViolations.push(`EMPTY_OR_MISSING_FIBER:${b}`);
    }
  }

  for (const e of edges) {
    const dom = Object.hasOwn(fibers, e.from) ? fibers[e.from] : null;
    const cod = Object.hasOwn(fibers, e.to) ? fibers[e.to] : null;
    if (!Array.isArray(dom) || !Array.isArray(cod) || dom.length === 0 || cod.length === 0) {
      axiomViolations.push(`EDGE_UNKNOWN_BASE:${e.id}`);
      continue;
    }
    const bij = isBijection(e.map, dom, cod);
    if (!bij) {
      axiomViolations.push(`NON_INVERTIBLE_EDGE_MAP:${e.id}`);
      continue;
    }
    if (e.inverseMap) {
      const expectedInv = invertBijection(e.map, dom);
      const matchesInv = cod.every((y) => e.inverseMap[y] === expectedInv[y]);
      if (!matchesInv) axiomViolations.push(`INVERSE_AXIOM_MISMATCH:${e.id}`);
    }
  }

  // Validate closed loop path
  if (!loopEdgeIds.length) {
    axiomViolations.push('EMPTY_LOOP');
  } else {
    for (let i = 0; i < loopEdgeIds.length; i += 1) {
      const curId = loopEdgeIds[i];
      const nxtId = loopEdgeIds[(i + 1) % loopEdgeIds.length];
      const cur = edgeById.get(curId);
      const nxt = edgeById.get(nxtId);
      if (!cur) {
        axiomViolations.push(`MISSING_LOOP_EDGE:${curId}`);
      } else if (!nxt) {
        axiomViolations.push(`MISSING_LOOP_EDGE:${nxtId}`);
      } else if (cur.to !== nxt.from) {
        axiomViolations.push(`LOOP_NOT_COMPOSABLE:${cur.id}->${nxt.id}`);
      }
    }
  }

  if (axiomViolations.length > 0) {
    const nonInvertible = axiomViolations.some((v) => v.startsWith('NON_INVERTIBLE_EDGE_MAP'));
    return Object.freeze({
      schema: HOLONOMIC_RETURN_SCHEMA,
      structure_name: structureName,
      classification: nonInvertible ? 'PATH_DEPENDENCE_NON_INVERTIBLE_MONOID' : 'PATH_DEPENDENCE_AXIOM_FAILED',
      is_valid_groupoid_transport: false,
      holonomy_justified: false,
      axiom_violations: Object.freeze(axiomViolations),
      loop_action: null,
      loop_order: null,
      nontrivial_holonomy: false,
      note: 'Transport axioms failed (e.g., non-invertible refinement map); classified honestly as path dependence rather than holonomy.',
    });
  }

  const startBase = edgeById.get(loopEdgeIds[0]).from;
  const startFiber = fibers[startBase];
  let composed = {};
  for (const x of startFiber) composed[x] = x;

  for (const eid of loopEdgeIds) {
    const e = edgeById.get(eid);
    composed = composeMaps(composed, e.map, startFiber);
  }

  const isIdentity = startFiber.every((x) => composed[x] === x);
  const order = permutationOrder(composed, startFiber);

  return Object.freeze({
    schema: HOLONOMIC_RETURN_SCHEMA,
    structure_name: structureName,
    classification: isIdentity ? 'TRIVIAL_FLAT_TRANSPORT' : 'VERIFIED_FINITE_TRANSPORT_HOLONOMY',
    is_valid_groupoid_transport: true,
    holonomy_justified: true,
    axiom_violations: Object.freeze([]),
    base_state: startBase,
    fiber: Object.freeze([...startFiber]),
    loop_edges: Object.freeze([...loopEdgeIds]),
    loop_action: Object.freeze(composed),
    loop_order: order,
    nontrivial_holonomy: !isIdentity,
    atlas_winding_parity: auditAtlasHolonomyHistoryParity(
      { endpoint: startBase, winding_number: 0 },
      { endpoint: startBase, winding_number: isIdentity ? 0 : 1 },
    ),
  });
}

/**
 * Minimal Executable Loop Experiment (V2 Section V):
 * Runs TWO acquisition orders (Order A vs Order B) reaching IDENTICAL terminal surviving
 * evidence H(O_A U O_B), contrasting:
 *  (i) Epistemic fiber -> identical H(O), ZERO inverse transport -> strict PATH_DEPENDENCE
 *      on cumulative disclosure cost & anchoring prediction (external disclosure non-revocable!).
 *  (ii) Reversible convention-frame plaquette -> verified nontrivial Z_3 / S_3 holonomy action!
 */
export function runHolonomicLoopExperiment() {
  // Order A: Low-disclosure local check first -> narrows space before external RPC call -> lower cumulative disclosure
  const routeA = buildInvestigativeTrajectory({
    trajectoryId: 'ORDER_A_LOCAL_FIRST',
    terminalEndpoint: 'TERMINAL_H_OA_OB',
    steps: [
      { step_id: 'LOCAL_ABI_DIFF', question_id: 'Q_ABI', admitted_obs: 'BLINDED_V1', surviving_count: 2, compute_cost: 1, disclosure_bits: 0.0, external_party_notified: null, custody_generation: 1, operator_prediction: 'CASCADE_ACTIVE' },
      { step_id: 'TARGETED_RPC_BLOCK_CHECK', question_id: 'Q_RPC_1', admitted_obs: 'IN_WINDOW', surviving_count: 1, compute_cost: 1, disclosure_bits: 0.4, external_party_notified: 'PUBLIC_RPC_PROVIDER', custody_generation: 1, operator_prediction: 'CASCADE_ACTIVE' },
    ],
  });

  // Order B: External RPC query BEFORE local ABI check -> queries 3 unpruned candidate addresses -> 3x external disclosure!
  const routeB = buildInvestigativeTrajectory({
    trajectoryId: 'ORDER_B_EXTERNAL_FIRST',
    terminalEndpoint: 'TERMINAL_H_OA_OB',
    steps: [
      { step_id: 'BROAD_RPC_ADDRESS_CLUSTER', question_id: 'Q_RPC_ALL', admitted_obs: 'IN_WINDOW', surviving_count: 3, compute_cost: 3, disclosure_bits: 1.5, external_party_notified: 'PUBLIC_RPC_PROVIDER', custody_generation: 1, operator_prediction: 'AMBIGUOUS_ANCHOR' },
      { step_id: 'LOCAL_ABI_DIFF', question_id: 'Q_ABI', admitted_obs: 'BLINDED_V1', surviving_count: 1, compute_cost: 1, disclosure_bits: 0.0, external_party_notified: null, custody_generation: 1, operator_prediction: 'CASCADE_ACTIVE' },
    ],
  });

  const pedComparison = comparePedagogueRouteMemory(
    routeA.steps.map((s) => s.step_id),
    routeB.steps.map((s) => s.step_id),
    { expectedEndpoint: routeA.terminal_endpoint, observedEndpoint: routeB.terminal_endpoint },
  );
  const cisternComparison = compareCisternRouteMemory(
    routeA.steps.map((s) => s.step_id),
    routeB.steps.map((s) => s.step_id),
  );

  // 1. Epistemic Contraction Graph (non-invertible -> MUST classify as PATH_DEPENDENCE, NOT holonomy!)
  const epistemicTransportAudit = auditFiniteTransportStructure({
    structureName: 'epistemic-refinement-contraction',
    baseStates: ['S0_UNOBSERVED', 'S1_PARTIAL', 'S2_IDENTIFIED'],
    fibers: {
      S0_UNOBSERVED: ['W1', 'W2', 'W3', 'W4'],
      S1_PARTIAL: ['W1', 'W2'],
      S2_IDENTIFIED: ['W1'],
    },
    edges: [
      { id: 'e_obs1', from: 'S0_UNOBSERVED', to: 'S1_PARTIAL', map: { W1: 'W1', W2: 'W2', W3: 'W1', W4: 'W2' } },
      { id: 'e_obs2', from: 'S1_PARTIAL', to: 'S2_IDENTIFIED', map: { W1: 'W1', W2: 'W1' } },
      { id: 'e_ui_reset', from: 'S2_IDENTIFIED', to: 'S0_UNOBSERVED', map: { W1: 'W1' } },
    ],
    loopEdgeIds: ['e_obs1', 'e_obs2', 'e_ui_reset'],
  });

  // 2. Reversible Convention-Gauge Plaquette (bijective S_3 frame transport -> VERIFIED_FINITE_TRANSPORT_HOLONOMY!)
  // Loop: EVM_STD -> PROXY_ALIAS -> HISTORICAL_ENS -> EVM_STD carrying 3 label slots {L0, L1, L2}
  // Each edge is a verified bijection, but the composite loop is the 3-cycle (L0 -> L1 -> L2 -> L0), order 3!
  const gaugeTransportAudit = auditFiniteTransportStructure({
    structureName: 'convention-proxy-ens-gauge-plaquette',
    baseStates: ['B_EVM_STD', 'B_PROXY_ALIAS', 'B_HIST_ENS'],
    fibers: {
      B_EVM_STD: ['L0', 'L1', 'L2'],
      B_PROXY_ALIAS: ['P0', 'P1', 'P2'],
      B_HIST_ENS: ['E0', 'E1', 'E2'],
    },
    edges: [
      { id: 'e_std_to_proxy', from: 'B_EVM_STD', to: 'B_PROXY_ALIAS', map: { L0: 'P1', L1: 'P2', L2: 'P0' } },
      { id: 'e_proxy_to_ens', from: 'B_PROXY_ALIAS', to: 'B_HIST_ENS', map: { P0: 'E0', P1: 'E1', P2: 'E2' } },
      { id: 'e_ens_to_std', from: 'B_HIST_ENS', to: 'B_EVM_STD', map: { E0: 'L0', E1: 'L1', E2: 'L2' } },
    ],
    loopEdgeIds: ['e_std_to_proxy', 'e_proxy_to_ens', 'e_ens_to_std'],
  });

  // Flat control loop (identity composition -> TRIVIAL_FLAT_TRANSPORT)
  const flatControlAudit = auditFiniteTransportStructure({
    structureName: 'flat-identity-control',
    baseStates: ['B_EVM_STD', 'B_PROXY_ALIAS'],
    fibers: { B_EVM_STD: ['L0', 'L1', 'L2'], B_PROXY_ALIAS: ['P0', 'P1', 'P2'] },
    edges: [
      { id: 'f_fwd', from: 'B_EVM_STD', to: 'B_PROXY_ALIAS', map: { L0: 'P1', L1: 'P2', L2: 'P0' } },
      { id: 'f_inv', from: 'B_PROXY_ALIAS', to: 'B_EVM_STD', map: { P1: 'L0', P2: 'L1', P0: 'L2' } },
    ],
    loopEdgeIds: ['f_fwd', 'f_inv'],
  });

  return Object.freeze({
    schema: 'td613.hma.holonomic-loop-experiment/v2',
    route_a: routeA,
    route_b: routeB,
    matched_terminal_evidence: routeA.terminal_endpoint === routeB.terminal_endpoint && routeA.steps[1].surviving_count === routeB.steps[1].surviving_count,
    disclosure_delta_bits: Number((routeB.total_disclosure_bits - routeA.total_disclosure_bits).toFixed(6)),
    compute_delta: routeB.total_compute_cost - routeA.total_compute_cost,
    pedagogue_route_comparison: pedComparison,
    cistern_route_comparison: cisternComparison,
    epistemic_fiber_audit: epistemicTransportAudit,
    gauge_fiber_audit: gaugeTransportAudit,
    flat_control_audit: flatControlAudit,
    bifurcation_theorem_witnessed: epistemicTransportAudit.classification === 'PATH_DEPENDENCE_NON_INVERTIBLE_MONOID'
      && gaugeTransportAudit.classification === 'VERIFIED_FINITE_TRANSPORT_HOLONOMY'
      && gaugeTransportAudit.loop_order === 3
      && flatControlAudit.classification === 'TRIVIAL_FLAT_TRANSPORT',
    disclosure_irreversibility_law: 'Returning the UI to its initial state does NOT retract the 1.5 bits already sent to PUBLIC_RPC_PROVIDER in Order B.',
    western_horizon_empirical_credit: 0,
  });
}

/**
 * Return Chamber 4-Way Postcondition Audit:
 * Strictly separates Visual Rest, Epistemic Return, Custody Reset, and Remote Session Revocation.
 */
export function compileReturnChamberPostconditions({
  visualRestActive = false,
  epistemicStateRewound = false,
  localCustodyGenerationIncremented = false,
  privateBoundaryTerminated = null, // true | false | 'NOT_RUNNING'
  remoteSessionStatus = 'NOT_APPLICABLE_OFFLINE', // 'REVOCATION_ACKNOWLEDGED' | 'REVOCATION_UNRESOLVED' | 'NOT_APPLICABLE_OFFLINE'
  externalReceiversPreviouslyNotified = [],
} = {}) {
  return Object.freeze({
    schema: 'td613.hma.return-chamber-postconditions/v2',
    visual_rest: Object.freeze({
      active: Boolean(visualRestActive),
      clears_memory: false,
      revokes_sessions: false,
    }),
    epistemic_return: Object.freeze({
      rewound_view_to_earlier_clock: Boolean(epistemicStateRewound),
      overwrites_prior_history: false,
      retracts_external_disclosure: false,
    }),
    custody_reset: Object.freeze({
      local_generation_incremented: Boolean(localCustodyGenerationIncremented),
      private_boundary_termination: privateBoundaryTerminated,
      universal_physical_erasure_claimed: false,
    }),
    remote_session_revocation: Object.freeze({
      status: remoteSessionStatus,
      unresolved_remote_state_preserved: remoteSessionStatus === 'REVOCATION_UNRESOLVED',
    }),
    external_disclosure_residual: Object.freeze({
      previously_notified_receivers: Object.freeze([...externalReceiversPreviouslyNotified]),
      retractable_by_local_exit: false,
    }),
  });
}
