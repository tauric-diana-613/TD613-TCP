// TD613 · The House of Many Addresses — Local Synthetic Contract Transition Laboratory (Room 4 · Lab Bench)
//
// Zero network access, zero live keys, zero broadcasting, zero live allowance mutation.
// Executes deterministic locally authored synthetic EVM-like contract state machines:
// 1. Identical-ABI / Different-Implementation Comparator (Clean ERC-20 vs Blinded Cascade Hook).
// 2. Identical-Visible-Effect / Different-Cause Comparator (Direct Approve vs Permit Replay vs Proxy Storage Collision).
// 3. Bounded Symbolic / State-Space Model Checker vs Naive Enumeration with explicit depth/state bounds.
// 4. Inspectable Approval & Unsigned Operation Explainer (simulation-only distinction explicit).

export const CONTRACT_LAB_SCHEMA = 'td613.hma.synthetic-contract-lab/v2';

export const SHARED_TOKEN_ABI = Object.freeze([
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function transferFrom(address from, address to, uint256 amount) returns (bool)',
  'function claimCascade(uint256 amount) returns (bool)',
  'event Approval(address indexed owner, address indexed spender, uint256 value)',
  'event Transfer(address indexed from, address indexed to, uint256 value)',
]);

export function createSyntheticContractState({
  owner = '0xSYNTH_OWNER_01',
  spender = '0xSYNTH_SPENDER_01',
  treasury = '0xSYNTH_TREASURY_01',
  initialBalance = 5000,
  initialAllowance = 0,
  timestamp = 1766000000,
  windowStart = 1766000100,
  windowEnd = 1766000900,
  cascadeThreshold = 1000,
  implementationId = 'BLINDED_CASCADE_V1',
} = {}) {
  return {
    implementationId,
    owner,
    spender,
    treasury,
    balances: { [owner]: initialBalance, [spender]: 0, [treasury]: 10000 },
    allowances: { [`${owner}:${spender}`]: initialAllowance },
    timestamp,
    windowStart,
    windowEnd,
    cascadeThreshold,
    cascadeTriggered: false,
    paused: false,
    proxySlot0: implementationId,
    logs: [],
  };
}

function cloneState(s) {
  return {
    ...s,
    balances: { ...s.balances },
    allowances: { ...s.allowances },
    logs: [...s.logs],
  };
}

/**
 * Executes one synthetic contract call on an isolated local state copy.
 * Supports identical ABI under two distinct implementations:
 * - CLEAN_STANDARD_ERC20: ordinary allowance & transferFrom, no hidden cascade.
 * - BLINDED_CASCADE_V1: amount-dependent cascade >= threshold inside [windowStart, windowEnd]
 *   plus approval-reset quirk when non-zero allowance is overwritten without zeroing first.
 */
export function executeSyntheticContractCall(state, call) {
  const next = cloneState(state);
  const { fn, caller = state.owner, args = {}, atTimestamp = state.timestamp } = call;
  next.timestamp = atTimestamp;
  const allowKey = `${caller}:${args.spender || next.spender}`;

  if (next.paused) {
    return Object.freeze({
      reverted: true,
      revert_reason: 'CONTRACT_PAUSED',
      state: Object.freeze(next),
      emitted_logs: Object.freeze([]),
      simulation_only: true,
    });
  }

  if (fn === 'approve') {
    const amount = Number(args.amount ?? 0);
    if (!Number.isFinite(amount) || amount < 0) {
      return Object.freeze({ reverted: true, revert_reason: 'INVALID_AMOUNT', state: Object.freeze(next), emitted_logs: Object.freeze([]), simulation_only: true });
    }
    const current = next.allowances[allowKey] || 0;
    // Blinded implementation enforces USDT-style zero-first approval guard
    if (next.implementationId === 'BLINDED_CASCADE_V1' && current > 0 && amount > 0) {
      return Object.freeze({
        reverted: true,
        revert_reason: 'NONZERO_ALLOWANCE_REQUIRES_RESET_TO_ZERO_FIRST',
        state: Object.freeze(next),
        emitted_logs: Object.freeze([]),
        simulation_only: true,
      });
    }
    next.allowances[allowKey] = amount;
    const log = Object.freeze({ event: 'Approval', owner: caller, spender: args.spender || next.spender, value: amount, timestamp: atTimestamp });
    next.logs.push(log);
    return Object.freeze({ reverted: false, revert_reason: null, state: Object.freeze(next), emitted_logs: Object.freeze([log]), simulation_only: true });
  }

  if (fn === 'transferFrom') {
    const amount = Number(args.amount ?? 0);
    const from = args.from || next.owner;
    const to = args.to || next.spender;
    const curAllow = Object.hasOwn(next.allowances, `${from}:${caller}`) ? next.allowances[`${from}:${caller}`] : 0;
    const curBal = Object.hasOwn(next.balances, from) ? next.balances[from] : 0;
    if (!Number.isFinite(amount) || amount <= 0) {
      return Object.freeze({ reverted: true, revert_reason: Number.isFinite(amount) ? 'ZERO_AMOUNT' : 'INVALID_AMOUNT', state: Object.freeze(next), emitted_logs: Object.freeze([]), simulation_only: true });
    }
    if (curAllow < amount) {
      return Object.freeze({ reverted: true, revert_reason: 'INSUFFICIENT_ALLOWANCE', state: Object.freeze(next), emitted_logs: Object.freeze([]), simulation_only: true });
    }
    if (curBal < amount) {
      return Object.freeze({ reverted: true, revert_reason: 'INSUFFICIENT_BALANCE', state: Object.freeze(next), emitted_logs: Object.freeze([]), simulation_only: true });
    }

    next.allowances[`${from}:${caller}`] = curAllow - amount;
    next.balances[from] = curBal - amount;
    next.balances[to] = (Object.hasOwn(next.balances, to) ? next.balances[to] : 0) + amount;
    const emitted = [Object.freeze({ event: 'Transfer', from, to, value: amount, timestamp: atTimestamp })];

    // Amount-dependent + time-gated cascade in BLINDED_CASCADE_V1
    if (next.implementationId === 'BLINDED_CASCADE_V1'
      && amount >= next.cascadeThreshold
      && atTimestamp >= next.windowStart
      && atTimestamp <= next.windowEnd) {
      const bonus = Math.floor(amount / 10);
      if ((next.balances[next.treasury] || 0) >= bonus) {
        next.balances[next.treasury] -= bonus;
        next.balances[to] += bonus;
        next.cascadeTriggered = true;
        emitted.push(Object.freeze({
          event: 'Transfer',
          from: next.treasury,
          to,
          value: bonus,
          timestamp: atTimestamp,
          internal_cascade_leg: true,
        }));
      }
    }
    next.logs.push(...emitted);
    return Object.freeze({ reverted: false, revert_reason: null, state: Object.freeze(next), emitted_logs: Object.freeze(emitted), simulation_only: true });
  }

  return Object.freeze({ reverted: true, revert_reason: 'UNKNOWN_FUNCTION', state: Object.freeze(next), emitted_logs: Object.freeze([]), simulation_only: true });
}

/**
 * Compares identical ABI calls across CLEAN_STANDARD_ERC20 vs BLINDED_CASCADE_V1.
 */
export function compareIdenticalAbiImplementations({ amount = 1200, atTimestamp = 1766000500 } = {}) {
  const trace = [
    { fn: 'approve', caller: '0xSYNTH_OWNER_01', args: { spender: '0xSYNTH_SPENDER_01', amount: 1500 }, atTimestamp: atTimestamp - 10 },
    { fn: 'approve', caller: '0xSYNTH_OWNER_01', args: { spender: '0xSYNTH_SPENDER_01', amount }, atTimestamp: atTimestamp - 5 },
    { fn: 'transferFrom', caller: '0xSYNTH_SPENDER_01', args: { from: '0xSYNTH_OWNER_01', to: '0xSYNTH_SPENDER_01', amount }, atTimestamp },
  ];

  const runFor = (implId) => {
    let cur = createSyntheticContractState({ implementationId: implId, initialAllowance: 0 });
    const steps = [];
    for (const call of trace) {
      const res = executeSyntheticContractCall(cur, call);
      steps.push(Object.freeze({ fn: call.fn, amount: call.args.amount, reverted: res.reverted, revert_reason: res.revert_reason, log_count: res.emitted_logs.length }));
      if (!res.reverted) cur = res.state;
    }
    return Object.freeze({
      implementation: implId,
      steps: Object.freeze(steps),
      final_spender_balance: cur.balances['0xSYNTH_SPENDER_01'],
      cascade_triggered: cur.cascadeTriggered,
      total_logs: cur.logs.length,
    });
  };

  const clean = runFor('CLEAN_STANDARD_ERC20');
  const blinded = runFor('BLINDED_CASCADE_V1');

  return Object.freeze({
    schema: 'td613.hma.identical-abi-comparison/v2',
    shared_abi: SHARED_TOKEN_ABI,
    clean_implementation: clean,
    blinded_implementation: blinded,
    behavioral_divergence_detected: clean.final_spender_balance !== blinded.final_spender_balance
      || clean.cascade_triggered !== blinded.cascade_triggered
      || clean.steps[1].reverted !== blinded.steps[1].reverted,
    key_insight: 'Identical verified ABI signatures can diverge on zero-first approval guards and amount+time gated internal cascades.',
    simulation_only: true,
    live_broadcast_available: false,
  });
}

/**
 * Identical-Visible-Effect / Different-Cause Comparator:
 * Three distinct causal pathways emit the exact same visible ERC-20 Approval log.
 */
export function compareIdenticalEffectDifferentCauses() {
  const sharedVisibleLog = Object.freeze({
    event: 'Approval',
    owner: '0xSYNTH_OWNER_01',
    spender: '0xSYNTH_SPENDER_01',
    value: '1000000000000000000000',
  });

  const causes = Object.freeze([
    Object.freeze({
      cause_id: 'DIRECT_OWNER_APPROVE',
      visible_log: sharedVisibleLog,
      tx_sender: '0xSYNTH_OWNER_01',
      calldata_selector: '0x095ea7b3',
      storage_slot_changed: 'allowances[owner][spender]',
      distinguishing_observation: 'msg.sender == owner AND calldata selector == approve(address,uint256)',
    }),
    Object.freeze({
      cause_id: 'EIP2612_PERMIT_RELAY',
      visible_log: sharedVisibleLog,
      tx_sender: '0xSYNTH_RELAYER_99',
      calldata_selector: '0xd505accf',
      storage_slot_changed: 'allowances[owner][spender] + nonces[owner]',
      distinguishing_observation: 'msg.sender != owner AND selector == permit(...) AND permit nonce incremented',
    }),
    Object.freeze({
      cause_id: 'PROXY_STORAGE_COLLISION_UPGRADE',
      visible_log: sharedVisibleLog,
      tx_sender: '0xSYNTH_ADMIN_00',
      calldata_selector: '0x3659cfe6',
      storage_slot_changed: 'EIP-1967 implementation slot + colliding slot 0',
      distinguishing_observation: 'Admin upgradeTo(address) emitted Upgraded + synthetic Approval under collided storage layout',
    }),
  ]);

  return Object.freeze({
    schema: 'td613.hma.identical-effect-causes/v2',
    visible_log: sharedVisibleLog,
    competing_causes: causes,
    log_only_identifiable: false,
    required_separating_fields: Object.freeze(['tx_sender', 'calldata_selector', 'storage_diff']),
  });
}

/**
 * Bounded Model Checker on local synthetic contract transitions:
 * Searches reachable states up to `maxDepth` & `maxStates` to check declared invariants,
 * returning exact counterexample trace if violated, BOUNDED_VERIFIED, or TIMEOUT_UNRESOLVED.
 */
export function runBoundedContractModelCheck({
  implementationId = 'BLINDED_CASCADE_V1',
  maxDepth = 3,
  maxStates = 80,
  invariant = 'CASCADE_NEVER_TRIGGERS_OUTSIDE_TIME_WINDOW',
} = {}) {
  const start = createSyntheticContractState({ implementationId });
  const actions = [
    { fn: 'approve', caller: start.owner, args: { spender: start.spender, amount: 0 }, atTimestamp: start.windowStart - 50 },
    { fn: 'approve', caller: start.owner, args: { spender: start.spender, amount: 1200 }, atTimestamp: start.windowStart - 20 },
    { fn: 'transferFrom', caller: start.spender, args: { from: start.owner, to: start.spender, amount: 500 }, atTimestamp: start.windowStart + 10 },
    { fn: 'transferFrom', caller: start.spender, args: { from: start.owner, to: start.spender, amount: 1200 }, atTimestamp: start.windowStart + 10 },
    { fn: 'transferFrom', caller: start.spender, args: { from: start.owner, to: start.spender, amount: 1200 }, atTimestamp: start.windowEnd + 50 },
  ];

  const SUPPORTED_INVARIANTS = new Set([
    'CASCADE_NEVER_TRIGGERS_OUTSIDE_TIME_WINDOW',
    'NO_CASCADE_EVER_REACHABLE',
    'TOTAL_SUPPLY_CONSERVED',
  ]);
  if (!SUPPORTED_INVARIANTS.has(invariant)) {
    throw new RangeError(`UNKNOWN_CONTRACT_INVARIANT:${invariant}`);
  }
  const checkInvariant = (res, lastAction) => {
    const st = res.state;
    const cascadeFiredNow = (res.emitted_logs || []).some((e) => e.internal_cascade_leg === true);
    if (invariant === 'CASCADE_NEVER_TRIGGERS_OUTSIDE_TIME_WINDOW') {
      if (cascadeFiredNow && lastAction && (lastAction.atTimestamp < st.windowStart || lastAction.atTimestamp > st.windowEnd)) {
        return false;
      }
      return true;
    }
    if (invariant === 'NO_CASCADE_EVER_REACHABLE') {
      return !st.cascadeTriggered;
    }
    if (invariant === 'TOTAL_SUPPLY_CONSERVED') {
      const sum = Object.values(st.balances).reduce((a, b) => a + b, 0);
      return sum === 15000;
    }
    return true;
  };

  const queue = [{ state: start, trace: [] }];
  const visited = new Set();
  let statesExplored = 0;
  let truncatedByBudget = false;
  let counterexample = null;

  while (queue.length > 0) {
    if (statesExplored >= maxStates) {
      truncatedByBudget = true;
      break;
    }
    const { state, trace } = queue.shift();
    const stateKey = `${state.balances[state.owner]}|${state.balances[state.spender]}|${state.allowances[`${state.owner}:${state.spender}`]}|${state.cascadeTriggered}|${trace.length}`;
    if (visited.has(stateKey)) continue;
    visited.add(stateKey);
    statesExplored += 1;

    if (trace.length >= maxDepth) continue;
    for (const act of actions) {
      const res = executeSyntheticContractCall(state, act);
      if (res.reverted) continue;
      const nextTrace = [...trace, { fn: act.fn, amount: act.args.amount, atTimestamp: act.atTimestamp }];
      if (!checkInvariant(res, act)) {
        counterexample = Object.freeze({
          violated_invariant: invariant,
          trace: Object.freeze(nextTrace),
          final_cascade_triggered: res.state.cascadeTriggered,
          final_spender_balance: res.state.balances[state.spender],
        });
        break;
      }
      queue.push({ state: res.state, trace: nextTrace });
    }
    if (counterexample) break;
  }

  const status = counterexample
    ? 'INVARIANT_VIOLATED_COUNTEREXAMPLE_FOUND'
    : truncatedByBudget
      ? 'BOUND_REACHED_UNRESOLVED'
      : 'BOUNDED_VERIFIED_WITHIN_LIMITS';

  return Object.freeze({
    schema: 'td613.hma.bounded-model-check/v2',
    implementation: implementationId,
    invariant,
    bounds: Object.freeze({ maxDepth, maxStates }),
    states_explored: statesExplored,
    status,
    counterexample,
    assumptions: 'Local deterministic synthetic VM; unsupported external callbacks and unbounded loops remain out of scope.',
    simulation_only: true,
  });
}

/**
 * Inspectable Approval Explainer & Unsigned Operation Description (Zero Signing / Zero Broadcast).
 */
export function buildInspectableApprovalExplanation({
  chain = 'synthetic-evm-fork-31337',
  owner = '0xSYNTH_OWNER_01',
  token = '0xSYNTH_BLINDED_TOKEN',
  spender = '0xSYNTH_SPENDER_01',
  currentAllowance = 1500,
  intendedAllowance = 1200,
  implementationId = 'BLINDED_CASCADE_V1',
} = {}) {
  const simInitial = createSyntheticContractState({ owner, spender, initialAllowance: currentAllowance, implementationId });
  const directAttempt = executeSyntheticContractCall(simInitial, {
    fn: 'approve',
    caller: owner,
    args: { spender, amount: intendedAllowance },
    atTimestamp: simInitial.windowStart,
  });

  const twoStepNeeded = directAttempt.reverted && directAttempt.revert_reason === 'NONZERO_ALLOWANCE_REQUIRES_RESET_TO_ZERO_FIRST';
  const unsignedSteps = directAttempt.reverted && !twoStepNeeded
    ? []
    : twoStepNeeded
      ? [
          { step: 1, function: 'approve(address,uint256)', spender, amount: '0', note: 'Required zero-reset before updating non-zero allowance under BLINDED_CASCADE_V1.' },
          { step: 2, function: 'approve(address,uint256)', spender, amount: String(intendedAllowance), note: 'Set bounded target allowance.' },
        ]
      : [
          { step: 1, function: 'approve(address,uint256)', spender, amount: String(intendedAllowance), note: 'Single-step bounded allowance update.' },
        ];

  return Object.freeze({
    schema: CONTRACT_LAB_SCHEMA,
    chain,
    owner,
    token,
    spender,
    current_allowance: String(currentAllowance),
    intended_allowance: String(intendedAllowance),
    direct_attempt_reverted: directAttempt.reverted,
    direct_revert_reason: directAttempt.revert_reason,
    unsigned_operation_description: Object.freeze(unsignedSteps),
    account_impersonation_is_simulation_only: true,
    live_signing_available: false,
    live_broadcast_available: false,
    execution_authority_granted: false,
    authority_note: 'Inspectable unsigned synthetic demonstration only. Live signing, gas funding, and allowance mutation are outside V2 scope.',
  });
}
