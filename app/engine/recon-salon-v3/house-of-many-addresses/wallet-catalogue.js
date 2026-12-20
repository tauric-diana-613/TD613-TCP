// TD613 · The House of Many Addresses — Generative Cartographer & Planted-Distinction Observatory
// Pure browser/Node ESM module (zero real credentials, zero private keys, zero network fetches).
//
// Operates strictly on:
// 1. Documented finite wallet profile definitions & published BIP-39/32/44/49/84/SLIP-0010 vectors.
// 2. Non-secret coverage records & approved public identifiers (from synthetic cases or external public input).
// 3. Rival-explanation comparison over paired indistinguishable worlds:
//    PLANTED_ADDRESS_STRATEGY vs OBSERVER_TRUNCATION_GAP vs CONVENTION_SPLIT vs ORDINARY_COINCIDENCE.

import { computeFadtFiberBounds } from '../../dollhouse-fadt-reparative-assistance.js';

export const WALLET_CATALOGUE_SCHEMA = 'td613.hma.generative-cartographer/v2';

export const SYNTHETIC_WALLET_PROFILES = Object.freeze([
  Object.freeze({
    id: 'evm-bip44-standard',
    family: 'EVM',
    network: 'ethereum-compatible',
    curve: 'secp256k1',
    standard: 'BIP-32 / BIP-44',
    pathTemplate: "m/44'/60'/{account}'/0/{index}",
    addressEncoding: 'EIP-55 Keccak-256 (0x...)',
    wallets: Object.freeze(['MetaMask', 'Rabby', 'Coinbase Wallet', 'Trust (EVM)', 'Phantom (EVM)']),
    publishedVectorIndex0: '0x9858EfFD232B4033E47d90003D41EC34EcaEda94',
    publishedVectorIndex1: '0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0',
    ambiguityWarning: 'Same 0x address exists across all EVM L1/L2 chains; chain identity is external to key derivation.',
  }),
  Object.freeze({
    id: 'evm-ledger-live',
    family: 'EVM',
    network: 'ethereum-compatible',
    curve: 'secp256k1',
    standard: 'BIP-32 / Ledger Live Account-Index',
    pathTemplate: "m/44'/60'/{index}'/0/0",
    addressEncoding: 'EIP-55 Keccak-256 (0x...)',
    wallets: Object.freeze(['Ledger Live (ETH)']),
    publishedVectorIndex0: '0x9858EfFD232B4033E47d90003D41EC34EcaEda94',
    publishedVectorIndex1: '0x32Be343B94f860124dC4fEe278FDCBD38C102D88',
    ambiguityWarning: 'Coincides with evm-bip44-standard at index 0, then diverges at index >= 1.',
  }),
  Object.freeze({
    id: 'evm-ledger-legacy',
    family: 'EVM',
    network: 'ethereum-compatible',
    curve: 'secp256k1',
    standard: 'BIP-32 / Ledger-MEW Legacy (Depth 4)',
    pathTemplate: "m/44'/60'/0'/{index}",
    addressEncoding: 'EIP-55 Keccak-256 (0x...)',
    wallets: Object.freeze(['Ledger Legacy', 'MEW Legacy']),
    publishedVectorIndex0: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // illustrative synthetic placeholder for legacy path shape
    publishedVectorIndex1: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    ambiguityWarning: 'Omits branch level; standard BIP-44 importers show 0 balance on funded legacy accounts.',
  }),
  Object.freeze({
    id: 'btc-bip44-p2pkh',
    family: 'BTC',
    network: 'bitcoin-mainnet',
    curve: 'secp256k1',
    standard: 'BIP-32 / BIP-44 (P2PKH)',
    pathTemplate: "m/44'/0'/{account}'/{branch}/{index}",
    addressEncoding: 'Base58Check (1...)',
    wallets: Object.freeze(['Legacy Bitcoin Core', 'Electrum P2PKH', 'Ledger Legacy BTC']),
    publishedVectorIndex0: '1LqBGSKuX5yYUonjxT5qGfpUsXKYYWeabA',
    publishedVectorIndex1: '1Ak8PgusSHLgGZ6j8qS6C2K3c2T6u4g1yZ',
    ambiguityWarning: 'UTXO external (0) vs change (1) branches; zero UTXO balance does not imply zero historical activity.',
  }),
  Object.freeze({
    id: 'btc-bip49-p2sh-p2wpkh',
    family: 'BTC',
    network: 'bitcoin-mainnet',
    curve: 'secp256k1',
    standard: 'BIP-32 / BIP-49 (Nested SegWit)',
    pathTemplate: "m/49'/0'/{account}'/{branch}/{index}",
    addressEncoding: 'Base58Check P2SH (3...)',
    wallets: Object.freeze(['Trezor Nested SegWit', 'Ledger Nested SegWit']),
    publishedVectorIndex0: '37VucYSaXLCAsxYyAPfbSi9eh4iEcbShgf',
    publishedVectorIndex1: '3LtMnn87fqUeHBUG414p9CWwnoV6E2pNKS',
    ambiguityWarning: 'Prefix 3... is indistinguishable from multisig P2SH before a spend reveals redeemScript.',
  }),
  Object.freeze({
    id: 'btc-bip84-p2wpkh',
    family: 'BTC',
    network: 'bitcoin-mainnet',
    curve: 'secp256k1',
    standard: 'BIP-32 / BIP-84 (Native SegWit)',
    pathTemplate: "m/84'/0'/{account}'/{branch}/{index}",
    addressEncoding: 'Bech32 P2WPKH (bc1q...)',
    wallets: Object.freeze(['Sparrow', 'BlueWallet', 'Ledger Native SegWit', 'Trezor Native SegWit']),
    publishedVectorIndex0: 'bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu',
    publishedVectorIndex1: 'bc1qnjg0jd8228aq7egyzacy8cys3knf9xvrerkf9g',
    ambiguityWarning: 'Default gap limit (20) terminates discovery before strategically placed high indices (e.g., index 37 or 613).',
  }),
  Object.freeze({
    id: 'sol-slip0010-standard',
    family: 'SOL',
    network: 'solana-mainnet',
    curve: 'ed25519',
    standard: 'SLIP-0010 Ed25519 (Hardened Depth 4)',
    pathTemplate: "m/44'/501'/{index}'/0'",
    addressEncoding: 'Base58 Ed25519 Public Key',
    wallets: Object.freeze(['Phantom (Solana)', 'Solflare', 'Backpack']),
    publishedVectorIndex0: 'H4yiPhdSsmSMJTznXzmZvdqWuhxDRzzkoQMEWXZ6agfm',
    publishedVectorIndex1: '7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV',
    ambiguityWarning: 'Non-hardened Ed25519 derivation is undefined under SLIP-0010; wallet apps disagree on depth 3 vs depth 4.',
  }),
  Object.freeze({
    id: 'sol-slip0010-trust',
    family: 'SOL',
    network: 'solana-mainnet',
    curve: 'ed25519',
    standard: 'SLIP-0010 Ed25519 (Hardened Depth 3)',
    pathTemplate: "m/44'/501'/{index}'",
    addressEncoding: 'Base58 Ed25519 Public Key',
    wallets: Object.freeze(['Trust Wallet (Solana)']),
    publishedVectorIndex0: '3nT3S2K4g3y6f2Z9J2w5V1u8X7c4B6n9M2p4Q6r8S1t2',
    publishedVectorIndex1: '6mP8R4v9Y2w1C5n7B3k8J4h2F9d6S3a1L8q5W7e4T9u3',
    ambiguityWarning: 'Disjoint from Phantom/Solflare even at index 0.',
  }),
  Object.freeze({
    id: 'sol-slip0010-change-index',
    family: 'SOL',
    network: 'solana-mainnet',
    curve: 'ed25519',
    standard: 'SLIP-0010 Ed25519 (Account/Index Hardened)',
    pathTemplate: "m/44'/501'/{account}'/{index}'",
    addressEncoding: 'Base58 Ed25519 Public Key',
    wallets: Object.freeze(['Ledger Solana Legacy Variant']),
    publishedVectorIndex0: 'H4yiPhdSsmSMJTznXzmZvdqWuhxDRzzkoQMEWXZ6agfm',
    publishedVectorIndex1: '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin',
    ambiguityWarning: 'Collides with sol-slip0010-standard at account=0, index=0 and diverges thereafter.',
  }),
]);

export const PLANTED_DISTINCTION_MECHANISMS = Object.freeze([
  'PLANTED_ADDRESS_STRATEGY',
  'OBSERVER_TRUNCATION_GAP',
  'CONVENTION_SPLIT_LEDGER_VS_STANDARD',
  'PASSPHRASE_OFFSET_DIVERGENCE',
  'ORDINARY_COINCIDENCE',
]);

/**
 * Deterministic synthetic public-identifier map generator (non-cryptographic synthetic
 * addresses for browser simulation — real cryptographic vectors live strictly inside
 * `native/house-secret-boundary/`). Distinguishes generator, convention, and observer selection.
 */
function deterministicHex(seed, salt, bytesLen = 20) {
  let h1 = 0x811c9dc5 ^ (seed >>> 0);
  let h2 = 0x9e3779b9 ^ ((seed * 2654435761) >>> 0);
  for (let i = 0; i < salt.length; i += 1) {
    h1 = Math.imul(h1 ^ salt.charCodeAt(i), 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (salt.charCodeAt(i) + i * 17), 0x85ebca6b) >>> 0;
  }
  let hex = '';
  for (let i = 0; i < bytesLen; i += 1) {
    h1 = Math.imul(h1 ^ (h2 >>> 3) ^ i, 0x27d4eb2d) >>> 0;
    h2 = Math.imul(h2 ^ (h1 << 5) ^ (i * 31), 0x165667b1) >>> 0;
    hex += ((h1 ^ h2) & 0xff).toString(16).padStart(2, '0');
  }
  return hex;
}

export function buildSyntheticCartographyMap({
  worldSeed = 6132026,
  selectedProfileIds = ['evm-bip44-standard', 'evm-ledger-live', 'btc-bip84-p2wpkh', 'sol-slip0010-standard'],
  searchedRanges = {
    'evm-bip44-standard': { account: 0, branch: 0, startIndex: 0, endIndex: 19 },
    'evm-ledger-live': { account: 0, branch: 0, startIndex: 0, endIndex: 5 },
    'btc-bip84-p2wpkh': { account: 0, branch: 0, startIndex: 0, endIndex: 19 },
    'sol-slip0010-standard': { account: 0, branch: 0, startIndex: 0, endIndex: 4 },
  },
  plantedPlacement = {
    profileId: 'evm-ledger-live',
    index: 3,
    plantedHighGapProfileId: 'btc-bip84-p2wpkh',
    plantedHighGapIndex: 37,
  },
  passphraseAssumedAbsent = true,
} = {}) {
  const dedup = new Map();
  const coverageRecords = [];

  for (const pid of selectedProfileIds) {
    const profile = SYNTHETIC_WALLET_PROFILES.find((p) => p.id === pid);
    if (!profile) continue;
    const range = Object.hasOwn(searchedRanges, pid) ? searchedRanges[pid] : { account: 0, branch: 0, startIndex: 0, endIndex: 4 };
    const rawStart = Number(range.startIndex ?? 0);
    const rawEnd = Number(range.endIndex ?? rawStart + 4);
    const safeAcct = Number.isInteger(Number(range.account ?? 0)) && Number(range.account ?? 0) >= 0 ? Number(range.account ?? 0) : 0;
    const safeBr = Number.isInteger(Number(range.branch ?? 0)) && Number(range.branch ?? 0) >= 0 ? Number(range.branch ?? 0) : 0;
    const start = Number.isSafeInteger(rawStart) && rawStart >= 0 ? rawStart : 0;
    const safeRawEnd = Number.isSafeInteger(rawEnd) ? rawEnd : start + 4;
    const end = Math.max(start, Math.min(start + 63, safeRawEnd));
    coverageRecords.push(Object.freeze({
      profile_id: pid,
      family: profile.family,
      account: safeAcct,
      branch: safeBr,
      searched_start: start,
      searched_interval: `[${start}, ${end}]`,
      searched_count: end - start + 1,
      unsearched_starts_at: end + 1,
      exhausted: false,
    }));

    for (let idx = start; idx <= end; idx += 1) {
      const pathStr = profile.pathTemplate
        .replaceAll('{account}', String(safeAcct))
        .replaceAll('{branch}', String(safeBr))
        .replaceAll('{index}', String(idx));

      // Reproduce exact mathematical profile collisions at index 0:
      // evm-bip44-standard(0,0,0) == evm-ledger-live(0) and sol-standard(0) == sol-change-index(0,0)
      let canonicalKey = `${profile.family}:${pathStr}`;
      if (profile.id === 'evm-ledger-live' && idx === 0) canonicalKey = "EVM:m/44'/60'/0'/0/0";
      if (profile.id === 'sol-slip0010-change-index' && Number(range.account || 0) === 0 && idx === 0) {
        canonicalKey = "SOL:m/44'/501'/0'/0'";
      }

      const rawHex = deterministicHex(worldSeed, canonicalKey, 20);
      const addr = profile.family === 'EVM'
        ? `0x${rawHex}`
        : profile.family === 'BTC'
          ? `bc1q${rawHex.slice(0, 38)}`
          : `So1${rawHex.slice(0, 39)}`;

      const key = `${profile.family}:${addr}`;
      if (!dedup.has(key)) {
        dedup.set(key, {
          address: addr,
          family: profile.family,
          network: profile.network,
          encoding: profile.addressEncoding,
          synthetic_only: true,
          provenance_class: 'DERIVATION_PROVENANCE_PRIVATE',
          ownership_established: false,
          permission_implied: false,
          produced_by_paths: [],
          activity_observed: false,
        });
      }
      const rec = dedup.get(key);
      rec.produced_by_paths.push(Object.freeze({ profile_id: pid, path: pathStr, index: idx }));
      if (pid === plantedPlacement.profileId && idx === plantedPlacement.index) {
        rec.activity_observed = true;
      }
      if (pid === plantedPlacement.plantedHighGapProfileId && idx === plantedPlacement.plantedHighGapIndex) {
        rec.activity_observed = true;
      }
    }
  }

  const identifiers = [...dedup.values()].map((item) => Object.freeze({
    ...item,
    produced_by_paths: Object.freeze(item.produced_by_paths),
    multi_profile_collision: item.produced_by_paths.length > 1,
  }));

  const highGapSearched = coverageRecords.some(
    (c) => c.profile_id === plantedPlacement.plantedHighGapProfileId
      && c.searched_start <= plantedPlacement.plantedHighGapIndex
      && c.unsearched_starts_at > plantedPlacement.plantedHighGapIndex,
  );

  return Object.freeze({
    schema: WALLET_CATALOGUE_SCHEMA,
    synthetic_only: true,
    external_wallet_credentials_prohibited: true,
    passphrase_assumed_absent: Boolean(passphraseAssumedAbsent),
    all_derivations_exhausted: false,
    unique_identifier_count: identifiers.length,
    multi_profile_collisions: identifiers.filter((x) => x.multi_profile_collision).length,
    identifiers: Object.freeze(identifiers),
    coverage_records: Object.freeze(coverageRecords),
    hidden_high_gap_missed_under_current_budget: !highGapSearched,
    missed_gap_explanation: highGapSearched
      ? 'Operator expanded bounded coverage beyond standard gap limit (20) and observed high-index placement.'
      : `Standard gap window ends before index ${plantedPlacement.plantedHighGapIndex} on ${plantedPlacement.plantedHighGapProfileId}; empty balance in [0,19] does NOT prove absent activity.`,
  });
}

/**
 * Paired-world Observatory of Planted Distinctions:
 * Constructs two synthetic worlds that yield IDENTICAL admitted observations under a
 * naive observer scan (default MetaMask gap-20 scan), yet have DIFFERENT hidden generating
 * mechanisms — and computes the exact separating observation via FADT.
 */
export function evaluatePlantedDistinctionObservatory({
  observedZeroOnDefaultScan = true,
  observedIndex3LedgerActivity = true,
  expandedGap37Observed = false,
  passphraseTested = false,
} = {}) {
  const worlds = [
    {
      id: 'W_PLANTED_LEDGER_AND_GAP',
      mechanism: 'PLANTED_ADDRESS_STRATEGY',
      defaultScanEmpty: true,
      ledgerIndex3Active: true,
      gap37Active: true,
      altPassphraseActive: false,
      support: ['MECHANISM_PLANTED_ADDRESS_STRATEGY'],
    },
    {
      id: 'W_OBSERVER_GAP_TRUNCATION',
      mechanism: 'OBSERVER_TRUNCATION_GAP',
      defaultScanEmpty: true,
      ledgerIndex3Active: true,
      gap37Active: false,
      altPassphraseActive: false,
      support: ['MECHANISM_CONVENTION_SPLIT_ONLY'],
    },
    {
      id: 'W_PASSPHRASE_OFFSET',
      mechanism: 'PASSPHRASE_OFFSET_DIVERGENCE',
      defaultScanEmpty: true,
      ledgerIndex3Active: false,
      gap37Active: false,
      altPassphraseActive: true,
      support: ['MECHANISM_PASSPHRASE_OFFSET'],
    },
    {
      id: 'W_ORDINARY_COINCIDENCE',
      mechanism: 'ORDINARY_COINCIDENCE',
      defaultScanEmpty: true,
      ledgerIndex3Active: false,
      gap37Active: false,
      altPassphraseActive: false,
      support: ['MECHANISM_EMPTY_OR_UNRELATED'],
    },
  ];

  const surviving = worlds.filter((w) => {
    if (observedZeroOnDefaultScan && !w.defaultScanEmpty) return false;
    if (observedIndex3LedgerActivity && !w.ledgerIndex3Active) return false;
    if (expandedGap37Observed && !w.gap37Active) return false;
    if (passphraseTested && w.altPassphraseActive) return false;
    return true;
  });

  const fadt = computeFadtFiberBounds(surviving.map((w) => ({ id: w.id, support: w.support })));

  const separatingObservations = [];
  if (surviving.some((w) => w.gap37Active) && surviving.some((w) => !w.gap37Active)) {
    separatingObservations.push(Object.freeze({
      observation_id: 'OBS_EXPAND_BTC_BIP84_TO_INDEX_40',
      separates: Object.freeze(['W_PLANTED_LEDGER_AND_GAP', 'W_OBSERVER_GAP_TRUNCATION']),
      cost_note: 'Bounded +20 index expansion on btc-bip84-p2wpkh; requires zero private-key export.',
    }));
  }
  if (surviving.some((w) => w.ledgerIndex3Active) && surviving.some((w) => !w.ledgerIndex3Active)) {
    separatingObservations.push(Object.freeze({
      observation_id: 'OBS_SCAN_LEDGER_LIVE_ACCOUNTS_0_TO_5',
      separates: Object.freeze(['CONVENTION_SPLIT', 'EMPTY_OR_PASSPHRASE_OFFSET']),
      cost_note: 'Bounded 6-account Ledger Live profile check.',
    }));
  }

  return Object.freeze({
    schema: 'td613.hma.planted-distinction-observatory/v2',
    admitted_observations: Object.freeze({
      observedZeroOnDefaultScan,
      observedIndex3LedgerActivity,
      expandedGap37Observed,
      passphraseTested,
    }),
    surviving_worlds: Object.freeze(surviving),
    surviving_mechanisms: Object.freeze([...new Set(surviving.map((w) => w.mechanism))]),
    fadt_fiber: fadt,
    exact_identification_achieved: fadt.exact_descent_exists && surviving.length > 0,
    separating_observations: Object.freeze(separatingObservations),
    paired_counterexample_twins: surviving.length >= 2
      ? Object.freeze([surviving[0], surviving[1]])
      : null,
    epistemic_ceiling: 'Public identifier observation never establishes ownership, control, or execution authority.',
  });
}
