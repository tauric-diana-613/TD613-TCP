// TD613 · The House of Many Addresses — Typed Temporal & Economic Evidence Graph (Room 3 · Beacon)
//
// Enforces V1 & V2 evidentiary requirements:
// - Distinct typed fields: chain_id, ledger_model (UTXO vs ACCOUNT), block_hash, block_height,
//   event_time_utc, observation_time_utc, acquisition_time_utc, finality_status, tx_id, log_index,
//   sender_nonce, address, asset_id, raw_amount_int (BigInt-safe string), decimals, provider_id,
//   upstream_source_id.
// - Provider shared-upstream contaminatio audit (reusing Plane 1 analyzeContaminatioAndLineage).
// - Frozen public-evidence snapshots with reorg/finality invalidation of dependent claims.
// - Historical vs current ENS separation (current resolution != historical key control != human identity).
// - Proxy implementation block tracking + incomplete ABI degradation.
// - Double-entry Balance Sheet differentiating PRINCIPAL, RECEIPT_CLAIM, DEBT_LIABILITY, COLLATERAL,
//   FEE_BURN, TOKEN_MINT_ACCOUNTING per raw asset unit (blocking receipt+debt double-counting).
// - Repeated-identifier disambiguator preventing multi-log single-tx inflation.
// - Competing causal cascade mechanisms with right-censoring windows, controlled synthetic
//   interventions, and non-retroactive epistemic replay (reusing Temporal Custodian + Aperture v3.1).

import { auditTemporalLedgerNonRetroactivity } from '../../dollhouse-temporal-custodian.js';
import { estimateTemporalRoute } from '../../aperture-v31-temporal-tomography.js';
import { analyzeContaminatioAndLineage } from '../plane1-acquisition.js';
import { sha256NfcLfHex } from '../bell-archive/forensics.js';

export const EVIDENCE_GRAPH_SCHEMA = 'td613.hma.typed-evidence-graph/v2';

export const LEDGER_MODELS = Object.freeze({
  UTXO: 'UTXO',
  ACCOUNT: 'ACCOUNT',
});

export const FINALITY_STATUSES = Object.freeze({
  UNCONFIRMED: 'UNCONFIRMED',
  PROVISIONAL: 'PROVISIONAL',
  FINALIZED: 'FINALIZED',
  REORGED_ORPHAN: 'REORGED_ORPHAN',
});

export const ACCOUNTING_ROLES = Object.freeze({
  PRINCIPAL: 'PRINCIPAL',
  RECEIPT_CLAIM: 'RECEIPT_CLAIM',
  DEBT_LIABILITY: 'DEBT_LIABILITY',
  COLLATERAL: 'COLLATERAL',
  FEE_BURN: 'FEE_BURN',
  TOKEN_MINT_ACCOUNTING: 'TOKEN_MINT_ACCOUNTING',
});

export const CASCADE_MECHANISMS = Object.freeze([
  'FUNDING_DEPENDENCY',
  'INFORMATIONAL_SIGNAL',
  'PERMISSION_CHANGE',
  'COMMON_SCHEDULER',
  'COINCIDENCE',
]);

function formatBigIntDecimal(rawStr, decimals = 18) {
  const neg = String(rawStr).startsWith('-');
  const digits = String(rawStr).replace(/^-/, '').replace(/^0+(?=\d)/, '') || '0';
  if (decimals <= 0) return (neg ? '-' : '') + digits;
  const padded = digits.padStart(decimals + 1, '0');
  const whole = padded.slice(0, padded.length - decimals);
  const frac = padded.slice(padded.length - decimals).replace(/0+$/, '');
  return `${neg ? '-' : ''}${whole}${frac ? `.${frac}` : ''}`;
}

/**
 * Validates and normalizes typed evidence records, preserving missingness & ledger model.
 */
export function normalizeEvidenceRecord(rec, idx = 0) {
  if (!rec || typeof rec !== 'object') throw new TypeError(`Invalid evidence record at ${idx}`);
  const ledgerModel = rec.ledger_model === LEDGER_MODELS.UTXO ? LEDGER_MODELS.UTXO : LEDGER_MODELS.ACCOUNT;
  const rawIntStr = String(rec.raw_amount_int ?? '0').trim();
  if (!/^-?\d+$/.test(rawIntStr)) throw new RangeError(`Invalid integer raw_amount_int at ${idx}`);
  const rawInt = BigInt(rawIntStr);
  if (rawInt < 0n) throw new RangeError(`Negative raw_amount_int disallowed at ${idx}`);
  const decimals = Number.isInteger(rec.decimals) && rec.decimals >= 0 && rec.decimals <= 78
    ? rec.decimals
    : (() => {
        if (rec.decimals !== undefined && rec.decimals !== null) {
          throw new RangeError(`Invalid decimals at ${idx}`);
        }
        return ledgerModel === 'UTXO' ? 8 : 18;
      })();
  const finality = Object.values(FINALITY_STATUSES).includes(rec.finality_status)
    ? rec.finality_status
    : FINALITY_STATUSES.PROVISIONAL;

  return Object.freeze({
    record_id: String(rec.record_id || `ev_${idx + 1}`),
    chain_id: String(rec.chain_id || 'evm:1'),
    ledger_model: ledgerModel,
    block_hash: rec.block_hash ? String(rec.block_hash) : null,
    block_height: Number.isSafeInteger(rec.block_height) ? rec.block_height : null,
    event_time_utc: rec.event_time_utc || null,
    observation_time_utc: rec.observation_time_utc || null,
    acquisition_time_utc: rec.acquisition_time_utc || null,
    finality_status: finality,
    tx_id: String(rec.tx_id || ''),
    log_index: Number.isSafeInteger(rec.log_index) ? rec.log_index : null,
    sender_nonce: Number.isSafeInteger(rec.sender_nonce) ? rec.sender_nonce : null,
    app_event_id: rec.app_event_id ? String(rec.app_event_id) : null,
    address: String(rec.address || ''),
    counterparty: rec.counterparty ? String(rec.counterparty) : null,
    asset_id: String(rec.asset_id || 'ETH'),
    raw_amount_int: rawInt.toString(),
    decimals,
    display_amount: formatBigIntDecimal(rawInt.toString(), decimals),
    accounting_role: Object.values(ACCOUNTING_ROLES).includes(rec.accounting_role)
      ? rec.accounting_role
      : ACCOUNTING_ROLES.PRINCIPAL,
    direction: rec.direction === 'OUT' ? 'OUT' : 'IN',
    provider_id: String(rec.provider_id || 'unknown_provider'),
    upstream_source_id: String(rec.upstream_source_id || rec.provider_id || 'unknown_upstream'),
    proxy_address: rec.proxy_address || null,
    proxy_implementation_at_block: rec.proxy_implementation_at_block || null,
    abi_verified: Boolean(rec.abi_verified),
    utxo_inputs: ledgerModel === 'UTXO' ? Object.freeze([...(rec.utxo_inputs || [])]) : null,
    utxo_outputs: ledgerModel === 'UTXO' ? Object.freeze([...(rec.utxo_outputs || [])]) : null,
  });
}

/**
 * Freezes a reproducible public-evidence snapshot, checks provider independence,
 * disambiguates repeated identifiers, checks reorg anchor validity, computes
 * double-entry balance sheets without double-counting, and audits ENS/proxy provenance.
 */
export async function compileTypedEvidenceGraph({
  snapshotId = 'hma-snapshot-v2',
  records = [],
  providerCoverage = [],
  ensSnapshots = [],
  reorgedBlockHashes = [],
  finalityPolicy = 'FINALIZED_REQUIRED_FOR_SETTLED_CLAIMS',
  eligibilityWindow = null,
  observationCutoffUtc = null,
} = {}) {
  const normalized = records.map((r, i) => normalizeEvidenceRecord(r, i));
  const reorgSet = new Set(reorgedBlockHashes || []);

  // 1. Reorg & finality anchor invalidation
  const invalidatedRecordIds = [];
  const activeRecords = [];
  for (const r of normalized) {
    if (r.finality_status === FINALITY_STATUSES.REORGED_ORPHAN || (r.block_hash && reorgSet.has(r.block_hash))) {
      invalidatedRecordIds.push(r.record_id);
    } else {
      activeRecords.push(r);
    }
  }

  // 2. Provider shared-upstream contaminatio audit (Direct reuse of Plane 1 Tarjan + lineage!)
  const providerUpstreamById = new Map();
  for (const r of activeRecords) {
    if (!providerUpstreamById.has(r.provider_id)) {
      providerUpstreamById.set(r.provider_id, new Set());
    }
    if (r.upstream_source_id) providerUpstreamById.get(r.provider_id).add(r.upstream_source_id);
  }
  const providerDocs = [...providerUpstreamById.entries()].map(([pid, upstreams]) => ({
    id: pid,
    origin_lineage_id: [...upstreams].sort()[0] || pid,
  }));
  const providerLineage = providerDocs.length > 0
    ? await analyzeContaminatioAndLineage(providerDocs, [])
    : null;
  const effectiveIndependentCount = providerLineage?.payload?.n_eff ?? 0;
  const sharedUpstreamWarning = providerLineage
    ? effectiveIndependentCount < providerDocs.length
    : false;

  // 3. Explicit missingness & provider pagination failures
  const missingnessItems = (providerCoverage || [])
    .filter((cov) => cov.status !== 'COMPLETE')
    .map((cov) => Object.freeze({
      provider_id: cov.provider_id,
      chain_id: cov.chain_id,
      status: cov.status || 'UNAVAILABLE',
      missing_block_range: cov.missing_block_range || null,
      note: 'Absent provider history is typed MISSINGNESS; never treated as zero activity.',
    }));

  // 4. Repeated-identifier disambiguator (prevents multi-log single-tx count inflation!)
  const uniqueTxByChain = new Map();
  const byRawAmount = new Map();
  const byNonce = new Map();
  const byAppEventId = new Map();
  const byBlockHeight = new Map();

  for (let idx = 0; idx < activeRecords.length; idx += 1) {
    const r = activeRecords[idx];
    const txKey = r.tx_id ? `${r.chain_id}:${r.tx_id}` : `${r.chain_id}:__NO_TX_${r.record_id}_${idx}`;
    if (!uniqueTxByChain.has(txKey)) uniqueTxByChain.set(txKey, []);
    uniqueTxByChain.get(txKey).push(r);

    const amtKey = `${r.asset_id}:${r.raw_amount_int}`;
    byRawAmount.set(amtKey, (byRawAmount.get(amtKey) || 0) + 1);
    if (r.sender_nonce !== null) {
      const nKey = `${r.chain_id}:${r.address}:${r.sender_nonce}`;
      byNonce.set(nKey, (byNonce.get(nKey) || 0) + 1);
    }
    if (r.app_event_id) {
      byAppEventId.set(r.app_event_id, (byAppEventId.get(r.app_event_id) || 0) + 1);
    }
    if (r.block_height !== null) {
      const bKey = `${r.chain_id}:${r.block_height}`;
      byBlockHeight.set(bKey, (byBlockHeight.get(bKey) || 0) + 1);
    }
  }

  const multiLogTransactions = [...uniqueTxByChain.entries()]
    .filter(([txKey, logs]) => logs.length > 1 && !txKey.includes(':__NO_TX_'))
    .map(([txKey, logs]) => Object.freeze({
      tx_key: txKey,
      log_count: logs.length,
      log_indices: Object.freeze(logs.map((l) => l.log_index)),
      independent_tx_count: 1,
      inflation_prevented: logs.length - 1,
    }));

  const repeatedIdentifierHypotheses = Object.freeze({
    raw_log_row_count: activeRecords.length,
    unique_independent_tx_count: uniqueTxByChain.size,
    multi_log_transactions: Object.freeze(multiLogTransactions),
    repeated_raw_amounts: Object.freeze([...byRawAmount.entries()].filter(([, c]) => c > 1).map(([k, count]) => ({ key: k, count }))),
    repeated_sender_nonces: Object.freeze([...byNonce.entries()].filter(([, c]) => c > 1).map(([k, count]) => ({ key: k, count }))),
    repeated_app_event_ids: Object.freeze([...byAppEventId.entries()].filter(([, c]) => c > 1).map(([k, count]) => ({ key: k, count }))),
    same_block_clusters: Object.freeze([...byBlockHeight.entries()].filter(([, c]) => c > 1).map(([k, count]) => ({ key: k, count }))),
  });

  // 5. Double-entry Balance Sheet by (chain_id, asset_id) keeping units & roles strictly separated
  const ledgerBuckets = new Map();
  for (const r of activeRecords) {
    const key = `${r.chain_id}::${r.asset_id}::${r.decimals}`;
    if (!ledgerBuckets.has(key)) {
      ledgerBuckets.set(key, {
        chain_id: r.chain_id,
        ledger_model: r.ledger_model,
        asset_id: r.asset_id,
        decimals: r.decimals,
        principal_net: 0n,
        receipt_claims: 0n,
        debt_liabilities: 0n,
        collateral_locked: 0n,
        fees_burned: 0n,
        mint_accounting_only: 0n,
        historical_tx_count: 0,
      });
    }
    const b = ledgerBuckets.get(key);
    const amt = BigInt(r.raw_amount_int);
    const signed = r.direction === 'OUT' ? -amt : amt;
    b.historical_tx_count += 1;

    switch (r.accounting_role) {
      case ACCOUNTING_ROLES.PRINCIPAL:
        b.principal_net += signed;
        break;
      case ACCOUNTING_ROLES.RECEIPT_CLAIM:
        b.receipt_claims += signed;
        break;
      case ACCOUNTING_ROLES.DEBT_LIABILITY:
        b.debt_liabilities += signed;
        break;
      case ACCOUNTING_ROLES.COLLATERAL:
        b.collateral_locked += signed;
        break;
      case ACCOUNTING_ROLES.FEE_BURN:
        b.fees_burned += amt;
        break;
      case ACCOUNTING_ROLES.TOKEN_MINT_ACCOUNTING:
        b.mint_accounting_only += amt;
        break;
      default:
        break;
    }
  }

  const balanceSheet = [...ledgerBuckets.values()].map((b) => {
    // Net economic equity excludes receipt-token + collateral double-counting and accounting-only mints
    const naiveDoubleCounted = b.principal_net + b.receipt_claims + b.collateral_locked + b.mint_accounting_only;
    const netEconomicPosition = b.principal_net + b.collateral_locked - b.debt_liabilities - b.fees_burned;
    return Object.freeze({
      chain_id: b.chain_id,
      ledger_model: b.ledger_model,
      asset_id: b.asset_id,
      decimals: b.decimals,
      principal_net_raw: b.principal_net.toString(),
      principal_net_display: formatBigIntDecimal(b.principal_net.toString(), b.decimals),
      receipt_claims_raw: b.receipt_claims.toString(),
      debt_liabilities_raw: b.debt_liabilities.toString(),
      collateral_locked_raw: b.collateral_locked.toString(),
      fees_burned_raw: b.fees_burned.toString(),
      mint_accounting_only_raw: b.mint_accounting_only.toString(),
      net_economic_position_raw: netEconomicPosition.toString(),
      net_economic_position_display: formatBigIntDecimal(netEconomicPosition.toString(), b.decimals),
      naive_sum_overcount_raw: (naiveDoubleCounted - netEconomicPosition).toString(),
      zero_balance_with_prior_activity: b.principal_net === 0n && b.collateral_locked === 0n && b.historical_tx_count > 0,
      mint_is_accounting_not_new_wealth: b.mint_accounting_only > 0n,
    });
  });

  // 6. Historical ENS & Proxy implementation audit
  const ensAudit = (ensSnapshots || []).map((e) => Object.freeze({
    name: e.name,
    address_at_event_block: e.address_at_event_block || null,
    address_current: e.address_current || null,
    historical_drift_detected: Boolean(e.address_at_event_block && e.address_current && e.address_at_event_block !== e.address_current),
    current_resolution_proves_historical_control: false,
    name_proves_human_identity: false,
  }));

  const proxyImplementations = new Map();
  const unverifiedAbiRecords = [];
  for (const r of activeRecords) {
    if (!r.abi_verified && r.ledger_model === LEDGER_MODELS.ACCOUNT) unverifiedAbiRecords.push(r.record_id);
    if (r.proxy_address && r.proxy_implementation_at_block) {
      if (!proxyImplementations.has(r.proxy_address)) proxyImplementations.set(r.proxy_address, new Set());
      proxyImplementations.get(r.proxy_address).add(r.proxy_implementation_at_block);
    }
  }
  const proxyUpgradeAudit = [...proxyImplementations.entries()].map(([proxy, impls]) => Object.freeze({
    proxy_address: proxy,
    observed_implementations: Object.freeze([...impls]),
    implementation_changed_across_blocks: impls.size > 1,
  }));

  // 7. Cross-chain shared EVM address check
  const chainsByAddress = new Map();
  for (const r of activeRecords) {
    if (!r.address) continue;
    if (!chainsByAddress.has(r.address)) chainsByAddress.set(r.address, new Set());
    chainsByAddress.get(r.address).add(r.chain_id);
  }
  const crossChainSharedAddresses = [...chainsByAddress.entries()]
    .filter(([, chains]) => chains.size > 1)
    .map(([address, chains]) => Object.freeze({
      address,
      chains: Object.freeze([...chains]),
      note: 'Identical EVM address across distinct chains; key control equivalence is conditional on chain/proxy semantics.',
    }));

  // 8. Aperture v3.1 exact rational temporal route & right-censoring check
  const bigIntAbsLog10Scaled = (strVal) => {
    const digits = String(strVal || '0').replace(/^-/, '');
    if (digits === '0' || /^0+$/.test(digits)) return 0;
    const len = digits.length;
    const lead = Number(digits.slice(0, 15)) / Math.pow(10, Math.min(15, len) - 1);
    const val = (len - 1) + Math.log10(Math.max(1, lead + (len <= 2 ? 1 / Math.pow(10, len - 1) : 0)));
    return Math.round(val * 1000);
  };
  const timeOrdered = [...activeRecords]
    .filter((r) => r.event_time_utc && Number.isFinite(Date.parse(r.event_time_utc)))
    .sort((a, b) => Date.parse(a.event_time_utc) - Date.parse(b.event_time_utc));

  const temporalLatticeEntries = timeOrdered.map((r, i) => ({
    time_index: i,
    observed_value: bigIntAbsLog10Scaled(r.raw_amount_int),
    held_out: false,
  }));
  const temporalRoute = temporalLatticeEntries.length >= 2
    ? estimateTemporalRoute({
        entries: temporalLatticeEntries,
        coverage: { state: missingnessItems.length === 0 ? 'COVERAGE_BOUNDED_COMPLETE' : 'COVERAGE_PARTIAL' },
      })
    : { state: 'TRANSITION_NONIDENTIFIABLE', backward_causation_claimed: false };

  let censoringStatus = 'UNCENSORED_WITHIN_WINDOW';
  if (eligibilityWindow?.closes_utc && observationCutoffUtc) {
    const closeMs = Date.parse(eligibilityWindow.closes_utc);
    const cutoffMs = Date.parse(observationCutoffUtc);
    if (!Number.isFinite(closeMs) || !Number.isFinite(cutoffMs)) {
      censoringStatus = 'CENSORING_WINDOW_INVALID';
    } else if (cutoffMs < closeMs) {
      censoringStatus = 'RIGHT_CENSORED_RESPONSE_UNRESOLVED';
    }
  }

  // 9. Temporal Custodian non-retroactive epistemic replay ledger (chronological by observation timestamp)
  const replayCandidates = activeRecords
    .map((r) => ({ r, ts: r.observation_time_utc || r.event_time_utc }))
    .filter(({ ts }) => Boolean(ts) && Number.isFinite(Date.parse(ts)))
    .sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts));
  const replayEntries = replayCandidates
    .map(({ r, ts }, idx) => ({
      entry_id: `replay_${r.record_id}`,
      t_sequence: `SEQ_${idx + 1}`,
      timestamp: ts,
      state: String(r.finality_status),
      observation: `${r.chain_id}:${r.block_height ?? 'UNBOUND'}`,
      registered_event: `${r.record_id}@${r.tx_id || 'NO_TX'}`,
      authority: String(r.provider_id || 'SYNTH_LOCAL_EVIDENCE'),
      retroactive_rewrite_forbidden: true,
      later_reinterpretation_allowed: true,
      amendments: [],
    }));
  const nonRetroactivityAudit = replayEntries.length > 0
    ? auditTemporalLedgerNonRetroactivity(replayEntries)
    : { is_valid: true, violations: [] };

  const snapshotPayload = {
    snapshotId,
    active_records_digest_basis: activeRecords.map((r) => ({
      record_id: r.record_id,
      chain_id: r.chain_id,
      address: r.address || null,
      asset_id: r.asset_id,
      raw_amount_int: String(r.raw_amount_int),
      tx_id: r.tx_id || null,
      direction: r.direction,
    })),
    invalidated_record_ids: invalidatedRecordIds,
    finalityPolicy,
  };
  const snapshotSha256 = await sha256NfcLfHex(JSON.stringify(snapshotPayload));

  return Object.freeze({
    schema: EVIDENCE_GRAPH_SCHEMA,
    snapshot_id: snapshotId,
    snapshot_sha256: snapshotSha256,
    finality_policy: finalityPolicy,
    active_records: Object.freeze(activeRecords),
    invalidated_by_reorg_ids: Object.freeze(invalidatedRecordIds),
    reorg_invalidation_triggered: invalidatedRecordIds.length > 0,
    provider_independence: Object.freeze({
      declared_provider_count: providerDocs.length,
      effective_independent_count: effectiveIndependentCount,
      shared_upstream_detected: sharedUpstreamWarning,
      agreement_proves_independence: false,
    }),
    missingness: Object.freeze(missingnessItems),
    repeated_identifier_audit: repeatedIdentifierHypotheses,
    balance_sheet: Object.freeze(balanceSheet),
    ens_historical_audit: Object.freeze(ensAudit),
    proxy_upgrade_audit: Object.freeze(proxyUpgradeAudit),
    unverified_abi_record_ids: Object.freeze(unverifiedAbiRecords),
    cross_chain_shared_addresses: Object.freeze(crossChainSharedAddresses),
    aperture_temporal_route: temporalRoute,
    censoring_status: censoringStatus,
    non_retroactivity_audit: nonRetroactivityAudit,
    epistemic_nonclaims: Object.freeze([
      'Circular transfer paths and repeated numbers are structural observations, not proof of criminal conduct or economic gain.',
      'Observational association alone cannot certify causal intervention effects.',
      'Current ENS resolution does not prove historical key control or human identity.',
    ]),
  });
}

/**
 * Controlled Synthetic Cascade Intervention Experiment:
 * Holds resource, permission, and time variables constant while perturbing amount
 * (or vice versa) to separate the 5 competing cascade mechanisms cleanly.
 */
export function runSyntheticCascadeIntervention({
  amountRaw = 1000,
  thresholdRaw = 1000,
  permissionGranted = true,
  withinTimeWindow = true,
  observationCutoffBeforeDelay = false,
  hiddenMechanism = 'FUNDING_DEPENDENCY',
} = {}) {
  const triggerByMechanism = {
    FUNDING_DEPENDENCY: amountRaw >= thresholdRaw && permissionGranted && withinTimeWindow,
    INFORMATIONAL_SIGNAL: amountRaw > 0 && withinTimeWindow,
    PERMISSION_CHANGE: permissionGranted && withinTimeWindow,
    COMMON_SCHEDULER: withinTimeWindow,
    COINCIDENCE: false,
  };

  const trueResponse = Object.hasOwn(triggerByMechanism, hiddenMechanism)
    ? Boolean(triggerByMechanism[hiddenMechanism])
    : false;
  const observedResponse = observationCutoffBeforeDelay ? 'UNRESOLVED_RIGHT_CENSORED' : (trueResponse ? 'CASCADE_OBSERVED' : 'NO_CASCADE');

  // Determine which declared mechanisms remain consistent with this controlled intervention
  const survivingMechanisms = CASCADE_MECHANISMS.filter((mech) => {
    if (observationCutoffBeforeDelay) return true; // right censoring cannot rule out delayed response
    return Boolean(triggerByMechanism[mech]) === trueResponse;
  });

  return Object.freeze({
    schema: 'td613.hma.cascade-intervention/v2',
    controlled_variables: Object.freeze({
      amountRaw,
      thresholdRaw,
      permissionGranted,
      withinTimeWindow,
      observationCutoffBeforeDelay,
    }),
    observed_outcome: observedResponse,
    right_censored: Boolean(observationCutoffBeforeDelay),
    surviving_mechanisms: Object.freeze(survivingMechanisms),
    exact_mechanism_identified: !observationCutoffBeforeDelay && survivingMechanisms.length === 1,
    observational_association_certifies_intervention: false,
  });
}
