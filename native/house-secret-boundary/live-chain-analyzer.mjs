// TD613 · Recon Salon · House of Many Addresses (V3 Live Multi-Chain & Bytecode Analyzer)
// Zero external npm dependencies — uses built-in `fetch` + exact EVM bytecode selector/opcode
// disassembly, EIP-1967/1822/1167 proxy resolution, EIP-137 ENS registry/history inspection,
// EVM/Bitcoin/Solana (SPL + Token-2022 + $WIF) address harvesting, live `eth_call` simulation,
// `eth_sendRawTransaction` broadcast, and clue-driven puzzle synthesis.
//
// Never handles or receives mnemonics, WIFs, or private keys — operates strictly on public
// addresses, contract addresses, ENS names, and signed raw transaction hex!

import {
  CANONICAL_PERMIT2_ADDRESS,
  CANONICAL_SOLANA_MINTS,
  CANONICAL_SOLANA_PROGRAMS,
  decodeAndValidateBtcAddress,
  decodeAndVerifyBolt11Invoice,
  decodeEvmRevertData,
  decodePermit2AllowanceResult,
  encodeErc20Calldata,
  encodePermit2Calldata,
} from './live-operator-crypto.mjs';
import { keccak256, toEip55Address } from './crypto-profiles.mjs';
import {
  evaluateLiveNc1CrossCurveLift,
  reconstructLiveAllowancePosetMobius,
  evaluateNc3ProvenanceQuotientTriple,
  evaluateLiveNc4TwoLayerLightningSettlement,
  evaluateLiveNc5Eip7702DelegationLift,
  evaluateLiveNc6CondensationMobius,
  evaluateLiveNc10CrossChainEip7702Residue,
  evaluateLiveNc12EmpiricalRpcCorrelation,
  evaluateLiveNc13BytecodeTaint,
  isCorruptZeroEip7702DelegationPrefix,
  parseEip7702DelegationPrefix,
  verifyNC4Bolt12HoldInvoiceAndForceCloseWitness,
  verifyNC15SingleTxZeroEthL2RescueAtomicity,
  verifyNC18Eip7702StorageCollisionAndSponsorGriefing,
  verifyNC20Eip7702SilentSkipAndAllowanceBackdoor,
  runPredatorZetaBoNC1ToNC21Suite,
} from '../../app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';
import { canonicalDigest, canonicalJson } from '../../app/dome-world/ash/canonical-json.js';
import {
  NonceRegistry,
  generateContextNonce,
  validateContextNonce,
} from '../../app/engine/phase5-relation-crypto.js';
import {
  computeFadtFiberBounds,
  evaluateFadtCoordinateRecovery,
  evaluateFadtDiscrepancyIdentity,
} from '../../app/engine/dollhouse-fadt-reparative-assistance.js';

export const LIVE_CHAIN_ANALYZER_VERSION = 'td613.hma.live-chain-analyzer/v3';

export const EVIDENCE_CLASSES = Object.freeze({
  SOURCE_ASSERTION: 'SOURCE_ASSERTION',
  DIRECT_OBSERVATION: 'DIRECT_OBSERVATION',
  HYPOTHESIS: 'HYPOTHESIS',
  INFERRED_RELATIONSHIP: 'INFERRED_RELATIONSHIP',
});

export function parseExactUint256BaseUnits(rawInput) {
  const preserved = rawInput === undefined ? null : String(rawInput);
  const trimmed = preserved === null ? '' : preserved.trim();
  if (!trimmed) {
    return Object.freeze({
      valid: false,
      value_bigint: null,
      value_decimal: null,
      raw_input_preserved: preserved,
      rejection_reason: 'EMPTY_NUMERIC_INPUT',
    });
  }
  if (!/^\d+$/.test(trimmed)) {
    return Object.freeze({
      valid: false,
      value_bigint: null,
      value_decimal: null,
      raw_input_preserved: preserved,
      rejection_reason: /^-/.test(trimmed)
        ? 'NEGATIVE_BASE_UNITS_UNSUPPORTED'
        : /[.,eE]/.test(trimmed)
          ? 'NON_INTEGER_OR_SCIENTIFIC_NOTATION_REJECTED'
          : 'MALFORMED_INTEGER_BASE_UNITS',
    });
  }
  const bn = BigInt(trimmed);
  if (bn >= (1n << 256n)) {
    return Object.freeze({
      valid: false,
      value_bigint: null,
      value_decimal: null,
      raw_input_preserved: preserved,
      rejection_reason: 'UINT256_OVERFLOW_OUT_OF_RANGE',
    });
  }
  return Object.freeze({
    valid: true,
    value_bigint: bn,
    value_decimal: bn.toString(),
    raw_input_preserved: preserved,
    rejection_reason: null,
  });
}

export const DEFAULT_RPC_PRESETS = Object.freeze({
  ethereum: Object.freeze({
    chainId: 1,
    name: 'Ethereum Mainnet',
    rpcUrl: 'https://ethereum-rpc.publicnode.com',
    fallbackRpcUrls: Object.freeze(['https://1rpc.io/eth', 'https://ethereum.publicnode.com']),
    upstreamSourceId: 'publicnode-eth-mainnet',
  }),
  base: Object.freeze({
    chainId: 8453,
    name: 'Base Mainnet',
    rpcUrl: 'https://base-rpc.publicnode.com',
    fallbackRpcUrls: Object.freeze(['https://mainnet.base.org']),
    upstreamSourceId: 'publicnode-base-mainnet',
  }),
  arbitrum: Object.freeze({
    chainId: 42161,
    name: 'Arbitrum One',
    rpcUrl: 'https://arbitrum-one-rpc.publicnode.com',
    fallbackRpcUrls: Object.freeze(['https://arb1.arbitrum.io/rpc']),
    upstreamSourceId: 'publicnode-arb-mainnet',
  }),
  optimism: Object.freeze({
    chainId: 10,
    name: 'OP Mainnet',
    rpcUrl: 'https://optimism-rpc.publicnode.com',
    fallbackRpcUrls: Object.freeze(['https://mainnet.optimism.io']),
    upstreamSourceId: 'publicnode-op-mainnet',
  }),
  polygon: Object.freeze({
    chainId: 137,
    name: 'Polygon PoS',
    rpcUrl: 'https://polygon-bor-rpc.publicnode.com',
    fallbackRpcUrls: Object.freeze(['https://polygon-rpc.com']),
    upstreamSourceId: 'publicnode-polygon-mainnet',
  }),
  bsc: Object.freeze({
    chainId: 56,
    name: 'BNB Smart Chain',
    rpcUrl: 'https://bsc-rpc.publicnode.com',
    fallbackRpcUrls: Object.freeze(['https://bsc-dataseed.binance.org']),
    upstreamSourceId: 'publicnode-bsc-mainnet',
  }),
  avalanche: Object.freeze({
    chainId: 43114,
    name: 'Avalanche C-Chain',
    rpcUrl: 'https://avalanche-c-chain-rpc.publicnode.com',
    fallbackRpcUrls: Object.freeze(['https://api.avax.network/ext/bc/C/rpc']),
    upstreamSourceId: 'publicnode-avax-mainnet',
  }),
  sepolia: Object.freeze({
    chainId: 11155111,
    name: 'Ethereum Sepolia',
    rpcUrl: 'https://ethereum-sepolia-rpc.publicnode.com',
    fallbackRpcUrls: Object.freeze(['https://rpc.sepolia.org']),
    upstreamSourceId: 'publicnode-eth-sepolia',
  }),
  baseSepolia: Object.freeze({
    chainId: 84532,
    name: 'Base Sepolia Testnet',
    rpcUrl: 'https://base-sepolia-rpc.publicnode.com',
    fallbackRpcUrls: Object.freeze(['https://sepolia.base.org']),
    upstreamSourceId: 'publicnode-base-sepolia',
  }),
  hoodi: Object.freeze({
    chainId: 560048,
    name: 'Ethereum Hoodi Testnet',
    rpcUrl: 'https://ethereum-hoodi-rpc.publicnode.com',
    fallbackRpcUrls: Object.freeze(['https://hoodi.drpc.org']),
    upstreamSourceId: 'publicnode-eth-hoodi',
  }),
  holesky: Object.freeze({
    chainId: 17000,
    name: 'Ethereum Holesky Testnet (Deprecated; use Hoodi 560048)',
    rpcUrl: 'https://ethereum-holesky-rpc.publicnode.com',
    fallbackRpcUrls: Object.freeze([]),
    upstreamSourceId: 'publicnode-eth-holesky',
    deprecated: true,
    successor: 'hoodi',
  }),
  anvil: Object.freeze({
    chainId: 31337,
    name: 'Local Anvil / Hardhat Fork',
    rpcUrl: 'http://127.0.0.1:8545',
    fallbackRpcUrls: Object.freeze([]),
    upstreamSourceId: 'local-anvil-loopback',
  }),
  solana: Object.freeze({
    name: 'Solana Mainnet-Beta',
    rpcUrl: 'https://api.mainnet-beta.solana.com',
    fallbackRpcUrls: Object.freeze(['https://solana-rpc.publicnode.com']),
    upstreamSourceId: 'solana-foundation-mainnet',
  }),
  solanaDevnet: Object.freeze({
    name: 'Solana Devnet Testnet',
    rpcUrl: 'https://api.devnet.solana.com',
    fallbackRpcUrls: Object.freeze([]),
    upstreamSourceId: 'solana-foundation-devnet',
  }),
  bitcoin: Object.freeze({
    name: 'Bitcoin Mempool Esplora',
    esploraUrl: 'https://mempool.space/api',
    fallbackEsploraUrls: Object.freeze(['https://blockstream.info/api']),
    upstreamSourceId: 'mempool-space-esplora',
  }),
  bitcoinTestnet: Object.freeze({
    name: 'Bitcoin Testnet4 Esplora',
    esploraUrl: 'https://mempool.space/testnet4/api',
    fallbackEsploraUrls: Object.freeze(['https://mempool.space/testnet/api']),
    upstreamSourceId: 'mempool-space-testnet-esplora',
  }),
});

// EIP-1967 & EIP-1822 standard proxy storage slots
const PROXY_SLOTS = Object.freeze({
  EIP1967_IMPL: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
  EIP1967_ADMIN: '0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103',
  EIP1967_BEACON: '0xa3f0ad74e5423aebfd80d3ef4346578335a9a72aeaee59ff6cb3582b35133d50',
  EIP1822_UUPS: '0xc5f16f0fcc639fa48a6947836d9850f504798523bf8c9a3a87d5876cf622bcf7',
});

export const KNOWN_EVM_SELECTORS = Object.freeze({
  // ERC-20 / ERC-2612 / Metadata
  '06fdde03': 'name()',
  '95d89b41': 'symbol()',
  '313ce567': 'decimals()',
  '18160ddd': 'totalSupply()',
  '70a08231': 'balanceOf(address)',
  'a9059cbb': 'transfer(address,uint256)',
  'dd62ed3e': 'allowance(address,address)',
  '095ea7b3': 'approve(address,uint256)',
  '23b872dd': 'transferFrom(address,address,uint256)',
  '39509351': 'increaseAllowance(address,uint256)',
  'a457c2d7': 'decreaseAllowance(address,uint256)',
  'd505accf': 'permit(address,address,uint256,uint256,uint8,bytes32,bytes32)',
  '7ecebe00': 'nonces(address)',
  '3644e515': 'DOMAIN_SEPARATOR()',
  // Ownership / Pause / Proxy / Upgrade / Blacklist
  '8da5cb5b': 'owner()',
  'f2fde38b': 'transferOwnership(address)',
  '715018a6': 'renounceOwnership()',
  '5c975abb': 'paused()',
  '8456cb59': 'pause()',
  '3f4ba83a': 'unpause()',
  '3659cfe6': 'upgradeTo(address)',
  '4f1ef286': 'upgradeToAndCall(address,bytes)',
  '5c60da1b': 'implementation()',
  'f851a440': 'admin()',
  '8129fc1c': 'initialize()',
  'fe575a87': 'isBlacklisted(address)',
  'e47d6060': 'isBlackListed(address)',
  '0e136b19': 'addBlackList(address)',
  '01ffc9a7': 'supportsInterface(bytes4)',
  // Multicall / Safe / Vault / Mint / Burn
  'ac9650d8': 'multicall(bytes[])',
  '82ad56cb': 'aggregate3((address,bool,bytes)[])',
  '1749e1e3': 'aggregate3Value((address,bool,uint256,bytes)[])',
  '6a761202': 'execTransaction(address,uint256,bytes,uint8,uint256,uint256,uint256,address,address,bytes)',
  '4e71d92d': 'claim()',
  '2e1a7d4d': 'withdraw(uint256)',
  '3ccfd60b': 'withdraw()',
  'd0e30db0': 'deposit()',
  '40c10f19': 'mint(address,uint256)',
  '42966c68': 'burn(uint256)',
  '79cc6790': 'burnFrom(address,uint256)',
  // TimelockController / Compound Timelock / Time-Dependent Lock & Vesting (EVM analog of BTC locktime)
  '01d5062a': 'schedule(address,uint256,bytes,bytes32,bytes32,uint256)',
  '8f2a0bb0': 'scheduleBatch(address[],uint256[],bytes[],bytes32,bytes32,uint256)',
  '134008d3': 'execute(address,uint256,bytes,bytes32,bytes32)',
  'e38335e5': 'executeBatch(address[],uint256[],bytes[],bytes32,bytes32)',
  'c4d252f5': 'cancel(bytes32)',
  'd45c4435': 'getTimestamp(bytes32)',
  'f27a0c92': 'getMinDelay()',
  '13bc9f20': 'isOperationReady(bytes32)',
  '584b153e': 'isOperationPending(bytes32)',
  '3a66f901': 'queueTransaction(address,uint256,string,bytes,uint256)',
  '0825f38f': 'executeTransaction(address,uint256,string,bytes,uint256)',
  'f2b06537': 'queuedTransactions(bytes32)',
  '86d1a69f': 'release()',
  '19165587': 'release(address)',
  'b91d4001': 'releaseTime()',
  '251c1aa3': 'unlockTime()',
  'd5b86388': 'cliff()',
  '384711cc': 'vestedAmount(uint64)',
  '2c4e722e': 'lockUntil()',
  '29dcb0cf': 'deadline()',
  '4665096d': 'expiration()',
  // Permit2 / Uniswap AllowanceTransfer & SignatureTransfer + ERC-2612
  '87517c45': 'approve(address,address,uint160,uint48)',
  '927da105': 'allowance(address,address,address)',
  '4fe02b44': 'nonceBitmap(address,uint256)',
  '7ecebe00': 'nonces(address)',
  'cc53287f': 'lockdown((address,address)[])',
  '3ff9dcb1': 'invalidateUnorderedNonces(uint256,uint256)',
  '65d9723c': 'invalidateNonces(address,address,uint48)',
  '2b67b570': 'permit(address,((address,uint160,uint48,uint48),address,uint256),bytes)',
  '30f28b7a': 'permitTransferFrom(((address,uint256),uint256,uint256),(address,uint256),address,bytes)',
  '36c78516': 'transferFrom(address,address,uint160,address)',
  // Aave v2 / v3 Leveraged Lending / Borrowing / FlashLoan / Minting Forensics
  '617ba037': 'supply(address,uint256,address,uint16)',
  'e8eda9df': 'deposit(address,uint256,address,uint16)',
  'a415bcad': 'borrow(address,uint256,uint256,uint16,address)',
  '573ade81': 'repay(address,uint256,uint256,address)',
  'ab9c4b5d': 'flashLoan(address,address[],uint256[],uint256[],address,bytes,uint16)',
  '42b0b77c': 'flashLoanSimple(address,address,uint256,bytes,uint16)',
  '00a718a9': 'liquidationCall(address,address,address,uint256,bool)',
  'bf92857c': 'getUserAccountData(address)',
  '69328dec': 'withdraw(address,uint256,address)',
  '94ba89a2': 'mintToTreasury(address[])',
  // ERC-4337 Account Abstraction v0.6 / v0.7 / v0.8, ERC-7579/7821, ERC-1271 & EIP-7702 Forwarders
  '1fad948c': 'handleOps((address,uint256,bytes,bytes,uint256,uint256,uint256,uint256,uint256,bytes,bytes)[],address)',
  '3a871cdd': 'validateUserOp((address,uint256,bytes,bytes,uint256,uint256,uint256,uint256,uint256,bytes,bytes),bytes32,uint256)',
  '765e827f': 'handleOps((address,uint256,bytes,bytes,bytes32,uint256,bytes32,bytes,bytes)[],address)',
  '19822f7c': 'validateUserOp((address,uint256,bytes,bytes,bytes32,uint256,bytes32,bytes,bytes),bytes32,uint256)',
  'b61d27f6': 'execute(address,uint256,bytes)',
  'e9ae5c53': 'execute(bytes32,bytes)',
  '1626ba7e': 'isValidSignature(bytes32,bytes)',
  'c4d66de8': 'initialize(address)',
  'b269681d': 'destination()',
});

export async function runWithConcurrencyPool(items, concurrency = 6, signal = null, workerFn = async (x) => x) {
  const list = Array.isArray(items) ? items : [];
  const cap = Math.max(1, Math.min(32, Number.isInteger(concurrency) ? concurrency : 6));
  const results = new Array(list.length);
  let cursor = 0;
  const runWorker = async () => {
    while (cursor < list.length) {
      if (signal?.aborted) break;
      const idx = cursor;
      cursor += 1;
      results[idx] = await workerFn(list[idx], idx);
    }
  };
  await Promise.all(Array.from({ length: Math.min(cap, list.length) }, () => runWorker()));
  return results;
}

export async function batchJsonRpcCalls({
  rpcUrl,
  calls = [],
  fetchImpl = globalThis.fetch,
  timeoutMs = 12_000,
  signal,
  fallbackRpcUrls = [],
} = {}) {
  if (!Array.isArray(calls) || calls.length === 0) return { results: [], provider_used: rpcUrl, batched: false };
  const endpoints = [rpcUrl, ...(Array.isArray(fallbackRpcUrls) ? fallbackRpcUrls : [])].filter(Boolean);
  let lastError = null;
  for (let epIdx = 0; epIdx < endpoints.length; epIdx += 1) {
    const endpoint = endpoints[epIdx];
    const hasMoreFallbacks = epIdx < endpoints.length - 1;
    if (signal?.aborted) throw new Error('SEARCH_PAUSED');
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const mergedSignal = signal && controller && typeof AbortSignal?.any === 'function'
        ? AbortSignal.any([signal, controller.signal])
        : (signal || controller?.signal);
      const batchPayload = calls.map((c, idx) => ({
        jsonrpc: '2.0',
        id: idx + 1,
        method: c.method,
        params: c.params || [],
      }));
      let batchParsed = null;
      let batchHttpStatus = null;
      try {
        const resp = await fetchImpl(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          redirect: 'error',
          signal: mergedSignal,
          body: JSON.stringify(batchPayload),
        });
        batchHttpStatus = resp.status;
        if (resp.ok) {
          const parsed = await resp.json();
          if (Array.isArray(parsed) && parsed.length === calls.length) {
            batchParsed = parsed;
          }
        }
      } catch {
        batchParsed = null;
      }
      if (batchParsed) {
        const byId = new Map(batchParsed.map((item) => [item?.id, item]));
        const results = calls.map((_, idx) => {
          const entry = byId.get(idx + 1);
          if (!entry) return { ok: false, error: 'BATCH_RESPONSE_MISSING_ID', result: null };
          if (entry.error) return { ok: false, error: entry.error.message || 'RPC_ERROR', result: null };
          return { ok: true, error: null, result: entry.result };
        });
        return { results, provider_used: endpoint, batched: true };
      }
      // On 429/5xx when fallback endpoints exist, fail over immediately instead of fanning out single calls on the throttled host
      if (hasMoreFallbacks && batchHttpStatus !== null && (batchHttpStatus === 429 || batchHttpStatus >= 500)) {
        lastError = new Error(`RPC_HTTP_${batchHttpStatus}`);
        continue;
      }
      // Provider rejected or failed batch JSON-RPC array -> fall back cleanly to parallel single calls on this endpoint
      const singleResults = await Promise.all(calls.map(async (c) => {
        try {
          const r = await jsonRpcCall(endpoint, c.method, c.params || [], { fetchImpl, timeoutMs, signal });
          return { ok: true, error: null, result: r };
        } catch (err) {
          return { ok: false, error: err?.message || 'RPC_ERROR', result: null };
        }
      }));
      if (singleResults.some((x) => x.ok)) {
        return { results: singleResults, provider_used: endpoint, batched: false };
      }
      lastError = new Error(singleResults[0]?.error || 'RPC_BATCH_AND_SINGLE_FAILED');
    } catch (err) {
      lastError = err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  throw lastError || new Error('ALL_RPC_PROVIDERS_UNAVAILABLE');
}

function inferUpstreamSourceId(urlStr) {
  try {
    const u = new URL(String(urlStr || ''));
    return `${u.hostname.toLowerCase()}${u.port ? `:${u.port}` : ''}`;
  } catch {
    return 'unknown-upstream';
  }
}

async function jsonRpcCall(rpcUrl, method, params = [], { fetchImpl = globalThis.fetch, timeoutMs = 12_000, signal } = {}) {
  if (typeof fetchImpl !== 'function') throw new Error('FETCH_UNAVAILABLE');
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const mergedSignal = signal && controller && typeof AbortSignal?.any === 'function'
      ? AbortSignal.any([signal, controller.signal])
      : (signal || controller?.signal);
    const resp = await fetchImpl(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'error',
      signal: mergedSignal,
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    });
    if (!resp.ok) throw new Error(`RPC_HTTP_${resp.status}`);
    const data = await resp.json();
    if (data.error) {
      const err = new Error(data.error.message || 'RPC_ERROR');
      err.rpcCode = data.error.code;
      err.rpcData = data.error.data || null;
      throw err;
    }
    return data.result;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function slotToAddress(slotHex) {
  const clean = String(slotHex || '').replace(/^0x/i, '').padStart(64, '0');
  const last40 = clean.slice(-40);
  if (/^0{40}$/.test(last40)) return null;
  return toEip55Address(Buffer.from(last40, 'hex'));
}

function decodeAbiString(hexStr) {
  const clean = String(hexStr || '').replace(/^0x/i, '');
  if (!clean) return null;
  try {
    if (clean.length === 64) {
      // bytes32 short string (e.g. MKR / older ERC-20)
      return Buffer.from(clean, 'hex').toString('utf8').replace(/\0+$/g, '').trim() || null;
    }
    if (clean.length >= 128) {
      const offset = Number(BigInt(`0x${clean.slice(0, 64)}`)) * 2;
      const len = Number(BigInt(`0x${clean.slice(offset, offset + 64)}`));
      if (len > 0 && len <= 16384) {
        return Buffer.from(clean.slice(offset + 64, offset + 64 + len * 2), 'hex').toString('utf8').replace(/\0+$/g, '').trim();
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Pure local EVM bytecode scanner:
 * Disassembles PUSH4 selector dispatch tables, flags time/origin/proxy/destruct opcodes,
 * detects EIP-1167 minimal clones, and extracts embedded printable ASCII strings/reverts.
 */
export function analyzeEvmBytecodeStatic(bytecodeHex) {
  const clean = String(bytecodeHex || '').replace(/^0x/i, '').toLowerCase();
  if (!clean || clean === '0') {
    return Object.freeze({
      is_contract: false,
      byte_length: 0,
      minimal_proxy_target: null,
      eip7702_delegate_target: null,
      known_selectors: Object.freeze([]),
      unknown_selectors: Object.freeze([]),
      opcode_flags: Object.freeze({}),
      embedded_ascii_strings: Object.freeze([]),
    });
  }
  const bytes = Buffer.from(clean, 'hex');

  // Check EIP-7702 EOA Delegation Designator: 0xef0100<20-byte-delegate> (exact 23 bytes)
  let eip7702DelegateTarget = null;
  const eip7702Match = clean.match(/^ef0100([0-9a-f]{40})$/);
  if (eip7702Match) {
    eip7702DelegateTarget = toEip55Address(Buffer.from(eip7702Match[1], 'hex'));
  }

  // Check EIP-1167 Minimal Proxy pattern anchored at offset 0: 363d3d373d3d3d363d73<20B>5af43d82803e903d91602b57fd5bf3
  let minimalProxyTarget = null;
  const eip1167Match = clean.match(/^363d3d373d3d3d363d73([0-9a-f]{40})5af43d82803e903d91602b57fd5bf3/);
  if (eip1167Match) {
    minimalProxyTarget = toEip55Address(Buffer.from(eip1167Match[1], 'hex'));
  }

  const push4Set = new Set();
  const flags = {
    uses_timestamp_0x42: false,
    uses_block_number_0x43: false,
    uses_coinbase_0x41: false,
    uses_chainid_0x46: false,
    uses_basefee_0x48: false,
    uses_blobbasefee_0x4a: false,
    uses_extcodehash_0x3f: false,
    uses_tx_origin_0x32: false,
    uses_tload_0x5c: false,
    uses_tstore_0x5d: false,
    uses_mcopy_0x5e: false,
    uses_delegatecall_0xf4: false,
    uses_selfdestruct_0xff: false,
    uses_create2_0xf5: false,
    uses_sload_0x54: false,
    uses_sstore_0x55: false,
    uses_revert_0xfd: false,
  };
  const asciiFragments = new Set();

  let i = 0;
  while (i < bytes.length) {
    const op = bytes[i];
    if (op === 0x42) flags.uses_timestamp_0x42 = true;
    else if (op === 0x43) flags.uses_block_number_0x43 = true;
    else if (op === 0x41) flags.uses_coinbase_0x41 = true;
    else if (op === 0x46) flags.uses_chainid_0x46 = true;
    else if (op === 0x48) flags.uses_basefee_0x48 = true;
    else if (op === 0x4a) flags.uses_blobbasefee_0x4a = true;
    else if (op === 0x3f) flags.uses_extcodehash_0x3f = true;
    else if (op === 0x32) flags.uses_tx_origin_0x32 = true;
    else if (op === 0x5c) flags.uses_tload_0x5c = true;
    else if (op === 0x5d) flags.uses_tstore_0x5d = true;
    else if (op === 0x5e) flags.uses_mcopy_0x5e = true;
    else if (op === 0xf4) flags.uses_delegatecall_0xf4 = true;
    else if (op === 0xff) flags.uses_selfdestruct_0xff = true;
    else if (op === 0xf5) flags.uses_create2_0xf5 = true;
    else if (op === 0x54) flags.uses_sload_0x54 = true;
    else if (op === 0x55) flags.uses_sstore_0x55 = true;
    else if (op === 0xfd) flags.uses_revert_0xfd = true;

    if (op >= 0x60 && op <= 0x7f) {
      const pushLen = op - 0x5f;
      const data = bytes.subarray(i + 1, Math.min(bytes.length, i + 1 + pushLen));
      if (pushLen === 4 && data.length === 4) {
        const sel = data.toString('hex');
        if (sel !== 'ffffffff' && sel !== '00000000') push4Set.add(sel);
      }
      if (pushLen >= 6 && data.length === pushLen) {
        const str = data.toString('ascii').replace(/\0+$/g, '');
        if (/^[\x20-\x7e]{6,}$/.test(str)) asciiFragments.add(str);
      }
      i += 1 + pushLen;
    } else {
      i += 1;
    }
  }

  const knownSelectors = [];
  const unknownSelectors = [];
  for (const sel of [...push4Set].sort()) {
    if (KNOWN_EVM_SELECTORS[sel]) {
      knownSelectors.push(Object.freeze({ selector: `0x${sel}`, signature: KNOWN_EVM_SELECTORS[sel] }));
    } else {
      unknownSelectors.push(`0x${sel}`);
    }
  }

  return Object.freeze({
    is_contract: true,
    byte_length: bytes.length,
    minimal_proxy_target: minimalProxyTarget,
    eip7702_delegate_target: eip7702DelegateTarget,
    known_selectors: Object.freeze(knownSelectors),
    unknown_selectors: Object.freeze(unknownSelectors.slice(0, 64)),
    unknown_selector_total: unknownSelectors.length,
    opcode_flags: Object.freeze(flags),
    embedded_ascii_strings: Object.freeze([...asciiFragments]),
    embedded_ascii_string_total: asciiFragments.size,
  });
}

/**
 * Live Blinded-Contract Forensic Inspector (Order-A safe: inspects contract & proxy slots first!).
 */
export async function inspectEvmContractLive({
  rpcUrl,
  contractAddress,
  fetchImpl = globalThis.fetch,
} = {}) {
  const cleanAddr = String(contractAddress || '').trim();
  if (!/^0x[0-9a-fA-F]{40}$/.test(cleanAddr)) throw new Error('INVALID_CONTRACT_ADDRESS');
  const code = await jsonRpcCall(rpcUrl, 'eth_getCode', [cleanAddr, 'latest'], { fetchImpl });
  const analysis = analyzeEvmBytecodeStatic(code);

  const proxySlots = {};
  if (analysis.is_contract) {
    for (const [label, slot] of Object.entries(PROXY_SLOTS)) {
      try {
        const rawSlot = await jsonRpcCall(rpcUrl, 'eth_getStorageAt', [cleanAddr, slot, 'latest'], { fetchImpl });
        const parsed = slotToAddress(rawSlot);
        if (parsed) proxySlots[label] = parsed;
      } catch {
        // slot unavailable
      }
    }
  }

  const implAddress = analysis.eip7702_delegate_target || analysis.minimal_proxy_target || proxySlots.EIP1967_IMPL || proxySlots.EIP1822_UUPS || null;
  let implementationAnalysis = null;
  if (implAddress && implAddress.toLowerCase() !== cleanAddr.toLowerCase()) {
    try {
      const implCode = await jsonRpcCall(rpcUrl, 'eth_getCode', [implAddress, 'latest'], { fetchImpl });
      implementationAnalysis = analyzeEvmBytecodeStatic(implCode);
    } catch {
      implementationAnalysis = null;
    }
  }

  // Probe standard ERC-20 metadata via eth_call
  const erc20Meta = {};
  if (analysis.is_contract && !analysis.eip7702_delegate_target) {
    for (const fn of ['name', 'symbol', 'decimals', 'totalSupply']) {
      try {
        const out = await jsonRpcCall(rpcUrl, 'eth_call', [{ to: cleanAddr, data: encodeErc20Calldata(fn) }, 'latest'], { fetchImpl });
        if (out && out !== '0x') {
          if (fn === 'name' || fn === 'symbol') erc20Meta[fn] = decodeAbiString(out);
          else if (fn === 'decimals') erc20Meta[fn] = Number(BigInt(out));
          else if (fn === 'totalSupply') erc20Meta[fn] = BigInt(out).toString();
        }
      } catch {
        // non-ERC20 or reverted
      }
    }
  }

  const active = implementationAnalysis || analysis;
  const riskNotes = [];
  if (analysis.eip7702_delegate_target) {
    riskNotes.push(`EIP7702_EOA_DELEGATION_DETECTED: EOA code delegates execution to ${analysis.eip7702_delegate_target} (high transfer-automation / sweeper risk).`);
  }
  if (implAddress && !analysis.eip7702_delegate_target) riskNotes.push(`PROXY_DETECTED: delegates execution to implementation ${implAddress}`);
  if (active.opcode_flags?.uses_tx_origin_0x32) riskNotes.push('TX_ORIGIN_CHECK_DETECTED: bytecode uses ORIGIN (0x32), common in honeypots or relayer restrictions.');
  if (active.opcode_flags?.uses_timestamp_0x42 || active.opcode_flags?.uses_block_number_0x43) {
    riskNotes.push('TIME_OR_BLOCK_GATED_LOGIC: bytecode reads block.timestamp or block.number (matches time-window / timelock clue).');
  }
  if (active.opcode_flags?.uses_selfdestruct_0xff) riskNotes.push('SELFDESTRUCT_OPCODE_PRESENT');
  const activeSels = new Set((active.known_selectors || []).map((s) => s.selector.replace(/^0x/, '')));
  if (['01d5062a', '134008d3', 'd45c4435', 'f27a0c92', '3a66f901', 'b91d4001', '251c1aa3', 'd5b86388', '2c4e722e'].some((s) => activeSels.has(s))) {
    riskNotes.push('TIMELOCK_OR_VESTING_SELECTOR_PRESENT: contract exposes timelock/vesting/lock-until ABI surface.');
  }
  if (['617ba037', 'a415bcad', 'ab9c4b5d', '42b0b77c', '00a718a9'].some((s) => activeSels.has(s))) {
    riskNotes.push('LEVERAGED_LENDING_OR_FLASHLOAN_SELECTOR_PRESENT: Aave-class lending/borrow/flashLoan ABI surface detected.');
  }

  return Object.freeze({
    schema: 'td613.hma.live-contract-audit/v3',
    contract_address: toEip55Address(Buffer.from(cleanAddr.slice(2), 'hex')),
    rpc_url: rpcUrl,
    is_contract: analysis.is_contract,
    proxy_slots: Object.freeze(proxySlots),
    resolved_implementation_address: implAddress,
    outer_bytecode_analysis: analysis,
    implementation_bytecode_analysis: implementationAnalysis,
    erc20_metadata: Object.freeze(erc20Meta),
    forensic_flags: Object.freeze(riskNotes),
  });
}

// ---------------------------------------------------------------------------
// EIP-137 ENS Namehash & Registry / Historical Resolver Inspection
// ---------------------------------------------------------------------------
export function ensNamehash(name) {
  let node = Buffer.alloc(32, 0);
  const clean = String(name || '').trim().toLowerCase().replace(/\.+$/, '');
  if (!clean) return `0x${node.toString('hex')}`;
  const labels = clean.split('.').reverse();
  for (const label of labels) {
    const labelHash = keccak256(Buffer.from(label, 'utf8'));
    node = keccak256(Buffer.concat([node, labelHash]));
  }
  return `0x${node.toString('hex')}`;
}

const ENS_REGISTRY = '0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e';
const ENS_ADDR_CHANGED_TOPIC = '0x52d7d861f09ab3d26239d492e8968629f95e9e318cf0b73bfddc441522a15fd2';

/**
 * ENS Homoglyph, Zero-Width & Mixed-Script Confusable Detector (RPB-B-0.XIX):
 */
export function detectEnsHomoglyphSpoof(ensName) {
  const raw = String(ensName || '');
  const flags = [];
  if (/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/.test(raw)) {
    flags.push('ZERO_WIDTH_OR_BIDI_CONTROL_CHAR');
  }
  const hasLatin = /[A-Za-z]/.test(raw);
  const hasCyrillic = /[\u0400-\u04FF]/.test(raw);
  const hasGreek = /[\u0370-\u03FF]/.test(raw);
  if ((hasLatin && hasCyrillic) || (hasLatin && hasGreek) || (hasCyrillic && hasGreek)) {
    flags.push('MIXED_SCRIPT_HOMOGLYPH_CONFUSABLE');
  }
  if (/(^|\.)xn--/i.test(raw)) {
    flags.push('PUNYCODE_IDNA_LABEL_PRESENT');
  }
  if (/[^\x20-\x7E]/.test(raw) && !flags.includes('MIXED_SCRIPT_HOMOGLYPH_CONFUSABLE')) {
    flags.push('NON_ASCII_UNICODE_CHARACTER_IN_ENS');
  }
  return Object.freeze({
    schema: 'td613.hma.ens-homoglyph-audit/v1',
    ens_name: raw,
    spoof_suspected: flags.length > 0,
    flags: Object.freeze(flags),
  });
}

export async function inspectEnsReverseLive({
  rpcUrl = DEFAULT_RPC_PRESETS.ethereum.rpcUrl,
  address,
  fetchImpl = globalThis.fetch,
} = {}) {
  const clean = String(address || '').trim().replace(/^0x/i, '').toLowerCase();
  if (!/^[0-9a-f]{40}$/.test(clean)) throw new Error('INVALID_EVM_ADDRESS_FOR_ENS_REVERSE');
  const reverseName = `${clean}.addr.reverse`;
  const nodeHex = ensNamehash(reverseName);
  const nodeClean = nodeHex.slice(2);
  let resolver = null;
  let primaryName = null;
  let forwardConfirmed = false;
  let error = null;
  try {
    const resRes = await jsonRpcCall(rpcUrl, 'eth_call', [{ to: ENS_REGISTRY, data: `0x0178b8bf${nodeClean}` }, 'latest'], { fetchImpl });
    resolver = slotToAddress(resRes);
    if (resolver) {
      // name(bytes32) selector = 0x691f3431
      const nameRes = await jsonRpcCall(rpcUrl, 'eth_call', [{ to: resolver, data: `0x691f3431${nodeClean}` }, 'latest'], { fetchImpl });
      primaryName = decodeAbiString(nameRes);
      if (primaryName) {
        const fwd = await inspectEnsNameLive({ rpcUrl, ensName: primaryName, includeHistoricalLogs: false, fetchImpl });
        forwardConfirmed = Boolean(fwd.resolved_address_current && fwd.resolved_address_current.toLowerCase() === `0x${clean}`);
      }
    }
  } catch (err) {
    error = err?.message || String(err);
  }
  const homoglyph = primaryName ? detectEnsHomoglyphSpoof(primaryName) : null;
  return Object.freeze({
    schema: 'td613.hma.live-ens-reverse-audit/v1',
    address: toEip55Address(Buffer.from(clean, 'hex')),
    reverse_node: nodeHex,
    resolver_current: resolver,
    primary_ens_name: primaryName,
    forward_resolution_confirmed: forwardConfirmed,
    homoglyph_audit: homoglyph,
    error,
  });
}

export async function inspectEnsNameLive({
  rpcUrl = DEFAULT_RPC_PRESETS.ethereum.rpcUrl,
  ensName,
  includeMulticoin = false,
  includeHistoricalLogs = false,
  fromBlock = '0x0',
  fetchImpl = globalThis.fetch,
} = {}) {
  const homoglyphAudit = detectEnsHomoglyphSpoof(ensName);
  const nodeHex = ensNamehash(ensName);
  const nodeClean = nodeHex.slice(2);
  let owner = null;
  let resolver = null;
  let resolvedAddr = null;
  const multicoinHex = {};
  let historicalAddrChanges = [];
  let error = null;

  try {
    const ownerRes = await jsonRpcCall(rpcUrl, 'eth_call', [{ to: ENS_REGISTRY, data: `0x02571be3${nodeClean}` }, 'latest'], { fetchImpl });
    owner = slotToAddress(ownerRes);
    const resRes = await jsonRpcCall(rpcUrl, 'eth_call', [{ to: ENS_REGISTRY, data: `0x0178b8bf${nodeClean}` }, 'latest'], { fetchImpl });
    resolver = slotToAddress(resRes);
    if (resolver) {
      const addrRes = await jsonRpcCall(rpcUrl, 'eth_call', [{ to: resolver, data: `0x3b3b57de${nodeClean}` }, 'latest'], { fetchImpl });
      resolvedAddr = slotToAddress(addrRes);
      if (includeMulticoin) {
        // ENSIP-9 addr(bytes32,uint256) selector = 0xf1cb7e06 for BTC (0) and SOL (501)
        for (const [sym, coinType] of [['BTC', 0], ['SOL', 501]]) {
          try {
            const coinWord = BigInt(coinType).toString(16).padStart(64, '0');
            const mcRes = await jsonRpcCall(rpcUrl, 'eth_call', [{ to: resolver, data: `0xf1cb7e06${nodeClean}${coinWord}` }, 'latest'], { fetchImpl });
            if (mcRes && mcRes !== '0x' && !/^0x0+$/.test(mcRes)) multicoinHex[sym] = mcRes;
          } catch {}
        }
      }
      if (includeHistoricalLogs) {
        try {
          const logs = await jsonRpcCall(rpcUrl, 'eth_getLogs', [{
            address: resolver,
            topics: [ENS_ADDR_CHANGED_TOPIC, nodeHex],
            fromBlock,
            toBlock: 'latest',
          }], { fetchImpl });
          if (Array.isArray(logs)) {
            historicalAddrChanges = logs.map((l) => Object.freeze({
              block_number: l.blockNumber || null,
              transaction_hash: l.transactionHash || null,
              resolved_address: slotToAddress(l.data),
            }));
          }
        } catch {}
      }
    }
  } catch (err) {
    error = err.message || String(err);
  }

  return Object.freeze({
    schema: 'td613.hma.live-ens-audit/v3',
    ens_name: String(ensName || '').trim().toLowerCase(),
    namehash: nodeHex,
    registry_owner_current: owner,
    resolver_current: resolver,
    resolved_address_current: resolvedAddr,
    homoglyph_audit: homoglyphAudit,
    ensip9_multicoin_raw: Object.freeze(multicoinHex),
    historical_addr_changed_events: Object.freeze(historicalAddrChanges),
    error,
    historical_note: historicalAddrChanges.length
      ? 'Historical AddrChanged logs retrieved for the queried resolver and block window; earlier resolver migrations remain outside this log set.'
      : 'Current ENS owner/addr resolution does not establish historical block control without historical resolver/registry logs.',
  });
}

// ---------------------------------------------------------------------------
// Multi-Chain Live Address Harvesting (EVM, Bitcoin Esplora, Solana RPC)
// ---------------------------------------------------------------------------
function isLoopbackRpcUrl(rawUrl) {
  try {
    const u = new URL(String(rawUrl || '').trim());
    const h = u.hostname.toLowerCase();
    return h === '127.0.0.1' || h === 'localhost' || h === '::1' || h === '[::1]';
  } catch {
    return false;
  }
}

export async function harvestEvmAddressesLive({
  rpcUrl,
  chainId = 1,
  addresses = [],
  tokenContracts = [],
  fallbackRpcUrls = [],
  concurrency = 6,
  useBatch = true,
  upstreamSourceId = null,
  probeStorageAndPermit2 = true,
  probeZeroBalanceAllowances = true,
  knownSpenders = [],
  blockTimestampSec = null,
  fetchImpl = globalThis.fetch,
  signal,
} = {}) {
  const cleanAddrs = (addresses || []).map((a) => String(a || '').trim()).filter((c) => /^0x[0-9a-fA-F]{40}$/.test(c));
  const cleanTokens = (tokenContracts || []).map((t) => String(t || '').trim()).filter((t) => /^0x[0-9a-fA-F]{40}$/.test(t));
  const cleanKnownSpenders = (Array.isArray(knownSpenders) ? knownSpenders : [])
    .map((s) => String(s || '').trim())
    .filter((s) => /^0x[0-9a-fA-F]{40}$/.test(s));
  const endpoints = [rpcUrl, ...(Array.isArray(fallbackRpcUrls) ? fallbackRpcUrls : [])].filter(Boolean);
  let activeRpcUrl = rpcUrl;
  let verifiedChain = null;
  let chainError = null;
  let observedMismatch = false;
  for (const candidateRpc of endpoints) {
    try {
      const actual = await jsonRpcCall(candidateRpc, 'eth_chainId', [], { fetchImpl, signal });
      const parsedChain = Number(BigInt(actual));
      if (parsedChain === Number(chainId)) {
        verifiedChain = parsedChain;
        activeRpcUrl = candidateRpc;
        chainError = null;
        break;
      }
      verifiedChain = parsedChain;
      observedMismatch = true;
      chainError = 'CHAIN_ID_MISMATCH';
    } catch {
      if (!observedMismatch) chainError = 'CHAIN_ID_UNAVAILABLE';
    }
  }
  const resolvedUpstreamId = upstreamSourceId || inferUpstreamSourceId(activeRpcUrl);
  let batchedModeUsed = false;

  const evalAddress = async (clean) => {
    let rowProviderUsed = activeRpcUrl;
    let rowUpstreamId = resolvedUpstreamId;
    try {
      if (chainError) throw new Error(chainError);
      let balHex;
      let nonceHex;
      let codeHex;
      let tokenCallResults = null;
      if (useBatch && cleanAddrs.length > 0) {
        const calls = [
          { method: 'eth_getBalance', params: [clean, 'latest'] },
          { method: 'eth_getTransactionCount', params: [clean, 'latest'] },
          { method: 'eth_getCode', params: [clean, 'latest'] },
          ...cleanTokens.map((tok) => ({
            method: 'eth_call',
            params: [{ to: tok, data: encodeErc20Calldata('balanceOf', { owner: clean }) }, 'latest'],
          })),
        ];
        const batchOut = await batchJsonRpcCalls({
          rpcUrl: activeRpcUrl,
          calls,
          fetchImpl,
          signal,
          fallbackRpcUrls: endpoints.filter((u) => u !== activeRpcUrl),
        });
        if (batchOut.batched) batchedModeUsed = true;
        if (batchOut.provider_used) {
          rowProviderUsed = batchOut.provider_used;
          rowUpstreamId = upstreamSourceId && rowProviderUsed === activeRpcUrl
            ? upstreamSourceId
            : inferUpstreamSourceId(rowProviderUsed);
        }
        if (!batchOut.results[0]?.ok) throw new Error(batchOut.results[0]?.error || 'BALANCE_UNAVAILABLE');
        if (!batchOut.results[1]?.ok) throw new Error(batchOut.results[1]?.error || 'NONCE_UNAVAILABLE');
        if (!batchOut.results[2]?.ok) throw new Error(batchOut.results[2]?.error || 'CODE_UNAVAILABLE');
        balHex = batchOut.results[0].result;
        nonceHex = batchOut.results[1].result;
        codeHex = batchOut.results[2].result;
        tokenCallResults = batchOut.results.slice(3);
      } else {
        [balHex, nonceHex, codeHex] = await Promise.all([
          jsonRpcCall(activeRpcUrl, 'eth_getBalance', [clean, 'latest'], { fetchImpl, signal }),
          jsonRpcCall(activeRpcUrl, 'eth_getTransactionCount', [clean, 'latest'], { fetchImpl, signal }),
          jsonRpcCall(activeRpcUrl, 'eth_getCode', [clean, 'latest'], { fetchImpl, signal }),
        ]);
      }
      if (
        ![balHex, nonceHex, codeHex].every((x) => typeof x === 'string' && /^0x[0-9a-fA-F]*$/.test(x))
        || !balHex.slice(2)
        || !nonceHex.slice(2)
      ) {
        throw new Error('EVM_PROVIDER_RESULT_MISSING_OR_MALFORMED');
      }
      rowUpstreamId = upstreamSourceId && rowProviderUsed === activeRpcUrl
        ? upstreamSourceId
        : inferUpstreamSourceId(rowProviderUsed);
      const balanceWei = BigInt(balHex);
      const txCount = Number(BigInt(nonceHex));
      const isContract = Boolean(codeHex && codeHex !== '0x' && codeHex.length > 2);
      const corruptZeroEip7702Prefix = isCorruptZeroEip7702DelegationPrefix(codeHex);
      const eip7702DelegateTarget = corruptZeroEip7702Prefix ? null : parseEip7702DelegationPrefix(codeHex);
      const eip7702Delegated = Boolean(eip7702DelegateTarget);
      const codeByteLength = codeHex && codeHex.length > 2 ? Math.floor((codeHex.length - 2) / 2) : 0;

      const tokenBalances = [];
      for (let ti = 0; ti < cleanTokens.length; ti += 1) {
        const tok = cleanTokens[ti];
        try {
          const out = tokenCallResults
            ? (tokenCallResults[ti]?.ok ? tokenCallResults[ti].result : (() => { throw new Error(tokenCallResults[ti]?.error || 'TOKEN_BALANCE_UNAVAILABLE'); })())
            : await jsonRpcCall(
                rowProviderUsed,
                'eth_call',
                [{ to: tok, data: encodeErc20Calldata('balanceOf', { owner: clean }) }, 'latest'],
                { fetchImpl, signal },
              );
          if (typeof out !== 'string' || !/^0x[0-9a-fA-F]+$/.test(out) || out.length < 66) {
            throw new Error('TOKEN_BALANCE_UNAVAILABLE');
          }
          // Slice strictly the first 32-byte ABI word so oversized 64-byte returns cannot inflate uint256
          const rawBal = BigInt(`0x${out.slice(2, 66)}`);
          tokenBalances.push(Object.freeze({ token: tok, raw_balance: rawBal.toString(), nonzero: rawBal > 0n }));
        } catch (err) {
          tokenBalances.push(Object.freeze({ token: tok, raw_balance: null, error: err.message || 'TOKEN_BALANCE_UNAVAILABLE' }));
        }
      }

      const acquisitionGaps = [];
      let noncePending = null;
      let pendingNonceGap = null;
      const storageSlots = {};
      const erc20DelegateAllowances = [];
      const permit2Allowances = [];

      // RPB-B-0.XXX + YES #1: Fold pending nonce, 6 raw storage slots (slot0/slot1/EIP-1967/UUPS),
      // block timestamp, ERC-20 & Permit2 allowances, Permit2 nonceBitmap & ERC-2612 nonces into ONE
      // per-address JSON-RPC batch (reducing 8+ sequential/parallel HTTP round-trips to 1!).
      const shouldProbeExtended = Boolean(probeStorageAndPermit2) && (eip7702Delegated || isContract || cleanKnownSpenders.length > 0);
      const shouldProbeStorage = Boolean(probeStorageAndPermit2) && (eip7702Delegated || isContract);
      const slotSpecs = [
        ['slot0', '0x0000000000000000000000000000000000000000000000000000000000000000'],
        ['slot1', '0x0000000000000000000000000000000000000000000000000000000000000001'],
        ['eip1967_impl', PROXY_SLOTS.EIP1967_IMPL],
        ['eip1967_admin', PROXY_SLOTS.EIP1967_ADMIN],
        ['eip1967_beacon', PROXY_SLOTS.EIP1967_BEACON],
        ['eip1822_uups', PROXY_SLOTS.EIP1822_UUPS],
      ];

      // NC-16 strict operational silence: query ONLY already-public on-chain spenders (active delegate + public knownSpenders)
      // Probe ALL configured cleanTokens when probeZeroBalanceAllowances is true (default), catching zero-balance pre-funded bait / post-sweep NC-20 backdoors!
      const publicSpenders = [...new Set([
        ...(eip7702DelegateTarget ? [eip7702DelegateTarget] : []),
        ...cleanKnownSpenders,
      ])];
      const nonzeroTokens = tokenBalances.filter((t) => t.nonzero).map((t) => t.token);
      const tokensForAllowanceProbe = probeZeroBalanceAllowances !== false ? cleanTokens : nonzeroTokens;
      let effectiveBlockTimestampSec = blockTimestampSec;
      const permit2NonceBitmapWord0 = {
        permit2_contract: CANONICAL_PERMIT2_ADDRESS,
        word_pos: 0,
        probed: false,
        bitmap_hex: null,
        nonzero_bits: null,
        error: null,
      };
      const erc2612Nonces = [];

      const shouldProbeAllowances = Boolean(probeStorageAndPermit2) && publicSpenders.length > 0 && tokensForAllowanceProbe.length > 0;
      const shouldProbeBitmapAndPermits = Boolean(probeStorageAndPermit2) && (eip7702Delegated || isContract || tokensForAllowanceProbe.length > 0);
      if (shouldProbeExtended || shouldProbeStorage || shouldProbeAllowances || shouldProbeBitmapAndPermits) {
        const ownerWord = clean.slice(2).toLowerCase().padStart(64, '0');
        const extCalls = [];
        const extMeta = [];

        if (shouldProbeExtended) {
          extCalls.push({ method: 'eth_getTransactionCount', params: [clean, 'pending'] });
          extMeta.push({ kind: 'pending_nonce' });
        }
        if (shouldProbeStorage) {
          for (const [name, slotHex] of slotSpecs) {
            extCalls.push({ method: 'eth_getStorageAt', params: [clean, slotHex, 'latest'] });
            extMeta.push({ kind: 'storage_slot', name, slotHex });
          }
        }
        if (shouldProbeAllowances && (effectiveBlockTimestampSec === null || effectiveBlockTimestampSec === undefined)) {
          extCalls.push({ method: 'eth_getBlockByNumber', params: ['latest', false] });
          extMeta.push({ kind: 'block_ts' });
        }
        if (shouldProbeAllowances) {
          for (const tok of tokensForAllowanceProbe) {
            for (const spender of publicSpenders) {
              extCalls.push({
                method: 'eth_call',
                params: [{ to: tok, data: encodeErc20Calldata('allowance', { owner: clean, spender }) }, 'latest'],
              });
              extMeta.push({ kind: 'erc20_allow', tok, spender });
              extCalls.push({
                method: 'eth_call',
                params: [{ to: CANONICAL_PERMIT2_ADDRESS, data: encodePermit2Calldata('allowance', { owner: clean, token: tok, spender }) }, 'latest'],
              });
              extMeta.push({ kind: 'permit2_allow', tok, spender });
            }
          }
        }
        if (shouldProbeBitmapAndPermits) {
          extCalls.push({
            method: 'eth_call',
            params: [{ to: CANONICAL_PERMIT2_ADDRESS, data: `0x4fe02b44${ownerWord}${'0'.repeat(64)}` }, 'latest'],
          });
          extMeta.push({ kind: 'permit2_bitmap' });
          for (const tok of tokensForAllowanceProbe) {
            extCalls.push({
              method: 'eth_call',
              params: [{ to: tok, data: `0x7ecebe00${ownerWord}` }, 'latest'],
            });
            extMeta.push({ kind: 'erc2612_nonce', tok });
          }
        }

        let extResults = [];
        try {
          const batchedExt = await batchJsonRpcCalls({
            rpcUrl: rowProviderUsed,
            calls: extCalls,
            fetchImpl,
            signal,
            fallbackRpcUrls,
          });
          extResults = batchedExt.results || [];
        } catch (err) {
          const errMsg = err?.message || 'EXTENDED_BATCH_RPC_UNAVAILABLE';
          extResults = extCalls.map(() => ({ ok: false, error: errMsg, result: null }));
        }

        // First extract block timestamp if requested so Permit2 expiration uses exact chain time
        for (let idx = 0; idx < extMeta.length; idx += 1) {
          if (extMeta[idx].kind !== 'block_ts') continue;
          const r = extResults[idx];
          if (r?.ok && r.result?.timestamp && /^0x[0-9a-fA-F]+$/.test(String(r.result.timestamp))) {
            effectiveBlockTimestampSec = Number(BigInt(r.result.timestamp));
          } else {
            acquisitionGaps.push('BLOCK_TIMESTAMP_FALLBACK_WALLCLOCK');
          }
        }

        for (let idx = 0; idx < extMeta.length; idx += 1) {
          const meta = extMeta[idx];
          const r = extResults[idx] || { ok: false, error: 'BATCH_MISSING', result: null };
          if (meta.kind === 'pending_nonce') {
            if (r.ok && typeof r.result === 'string' && /^0x[0-9a-fA-F]+$/.test(r.result)) {
              noncePending = Number(BigInt(r.result));
              pendingNonceGap = Math.max(0, noncePending - txCount);
            } else if (r.ok) {
              acquisitionGaps.push('PENDING_NONCE_MALFORMED');
            } else {
              acquisitionGaps.push(`PENDING_NONCE_UNAVAILABLE:${r.error || 'ERR'}`);
            }
          } else if (meta.kind === 'storage_slot') {
            const { name, slotHex } = meta;
            if (!r.ok) {
              acquisitionGaps.push(`STORAGE_${name.toUpperCase()}_UNAVAILABLE`);
              storageSlots[name] = Object.freeze({ slot: slotHex, value: null, nonzero: null, probed: false, error: r.error || 'STORAGE_UNAVAILABLE' });
            } else if (typeof r.result !== 'string' || !/^0x[0-9a-fA-F]{1,64}$/.test(r.result)) {
              acquisitionGaps.push(`STORAGE_${name.toUpperCase()}_MALFORMED`);
              storageSlots[name] = Object.freeze({ slot: slotHex, value: null, nonzero: null, probed: false, error: 'STORAGE_RESULT_MALFORMED' });
            } else {
              const padded = `0x${r.result.slice(2).toLowerCase().padStart(64, '0')}`;
              const nonzero = BigInt(padded) !== 0n;
              storageSlots[name] = Object.freeze({ slot: slotHex, value: padded, nonzero, probed: true, error: null });
            }
          } else if (meta.kind === 'erc20_allow') {
            const { tok, spender } = meta;
            if (!r.ok || typeof r.result !== 'string' || !/^0x[0-9a-fA-F]+$/.test(r.result) || r.result.length < 66) {
              const errMsg = r.ok ? 'ERC20_ALLOWANCE_MALFORMED' : (r.error || 'ERC20_ALLOWANCE_UNAVAILABLE');
              acquisitionGaps.push(`ERC20_ALLOWANCE_UNAVAILABLE:${tok}:${spender}`);
              erc20DelegateAllowances.push(Object.freeze({
                token: tok,
                spender,
                allowance_raw: null,
                nonzero: null,
                probed: false,
                error: errMsg,
              }));
            } else {
              const rawAllow = BigInt(`0x${r.result.slice(2, 66)}`);
              erc20DelegateAllowances.push(Object.freeze({
                token: tok,
                spender,
                allowance_raw: rawAllow.toString(),
                nonzero: rawAllow > 0n,
                probed: true,
                error: null,
              }));
            }
          } else if (meta.kind === 'permit2_allow') {
            const { tok, spender } = meta;
            if (!r.ok) {
              acquisitionGaps.push(`PERMIT2_ALLOWANCE_UNAVAILABLE:${tok}:${spender}`);
              permit2Allowances.push(Object.freeze({
                permit2_contract: CANONICAL_PERMIT2_ADDRESS,
                token: tok,
                spender,
                valid: false,
                amount: null,
                expiration: null,
                nonce: null,
                expired: null,
                active_nonzero: false,
                probed: false,
                error: r.error || 'PERMIT2_ALLOWANCE_UNAVAILABLE',
              }));
            } else {
              const decodedP2 = decodePermit2AllowanceResult(r.result, effectiveBlockTimestampSec);
              if (!decodedP2.valid) {
                acquisitionGaps.push(`PERMIT2_ALLOWANCE_INVALID:${tok}:${spender}:${decodedP2.error}`);
                permit2Allowances.push(Object.freeze({
                  permit2_contract: CANONICAL_PERMIT2_ADDRESS,
                  token: tok,
                  spender,
                  ...decodedP2,
                  probed: false,
                }));
              } else {
                permit2Allowances.push(Object.freeze({
                  permit2_contract: CANONICAL_PERMIT2_ADDRESS,
                  token: tok,
                  spender,
                  ...decodedP2,
                  probed: true,
                }));
              }
            }
          } else if (meta.kind === 'permit2_bitmap') {
            if (r.ok && typeof r.result === 'string' && /^0x[0-9a-fA-F]{64,}$/.test(r.result)) {
              const bmHex = `0x${r.result.slice(2, 66).toLowerCase()}`;
              const bmVal = BigInt(bmHex);
              permit2NonceBitmapWord0.probed = true;
              permit2NonceBitmapWord0.bitmap_hex = bmHex;
              permit2NonceBitmapWord0.nonzero_bits = bmVal > 0n;
            } else {
              permit2NonceBitmapWord0.error = r.ok ? 'PERMIT2_NONCE_BITMAP_MALFORMED' : (r.error || 'PERMIT2_NONCE_BITMAP_UNAVAILABLE');
            }
          } else if (meta.kind === 'erc2612_nonce') {
            const { tok } = meta;
            if (r.ok && typeof r.result === 'string' && /^0x[0-9a-fA-F]{64,}$/.test(r.result)) {
              const nVal = BigInt(`0x${r.result.slice(2, 66)}`);
              erc2612Nonces.push(Object.freeze({
                token: tok,
                nonce_raw: nVal.toString(),
                nonzero: nVal > 0n,
                probed: true,
                error: null,
              }));
            } else {
              erc2612Nonces.push(Object.freeze({
                token: tok,
                nonce_raw: null,
                nonzero: null,
                probed: false,
                error: r.ok ? 'ERC2612_NONCES_MALFORMED_OR_UNSUPPORTED' : (r.error || 'ERC2612_NONCES_UNSUPPORTED'),
              }));
            }
          }
        }
      }

      const isLoopback = isLoopbackRpcUrl(rowProviderUsed);
      const active = balanceWei > 0n || txCount > 0 || isContract || tokenBalances.some((t) => t.nonzero);
      return Object.freeze({
        chain_id: `evm:${chainId}`,
        address: clean,
        balance_wei: balanceWei.toString(),
        tx_count: txCount,
        nonce_pending: noncePending,
        pending_nonce_gap: pendingNonceGap,
        is_contract: isContract,
        code_observed: true,
        code_hex: codeHex,
        code_byte_length: codeByteLength,
        eip7702_delegated: eip7702Delegated,
        eip7702_delegate_target: eip7702DelegateTarget,
        corrupt_zero_eip7702_prefix: corruptZeroEip7702Prefix,
        nc5_order_a_code_lift: corruptZeroEip7702Prefix
          ? 'CORRUPT_ZERO_EIP7702_PREFIX_HOLD'
          : (eip7702Delegated ? 'EIP7702_DELEGATED_EOA_SWEEPER_RISK' : 'ORDER_A_CODE_LIFT_VERIFIED'),
        zero_balance_with_prior_activity: balanceWei === 0n && txCount > 0,
        token_balances: Object.freeze(tokenBalances),
        storage_slots: Object.freeze(storageSlots),
        erc20_delegate_allowances: Object.freeze(erc20DelegateAllowances),
        permit2_allowances: Object.freeze(permit2Allowances),
        permit2_nonce_bitmap_word0: Object.freeze(permit2NonceBitmapWord0),
        erc2612_nonces: Object.freeze(erc2612Nonces),
        acquisition_gaps: Object.freeze(acquisitionGaps),
        qif_channel_disclosure: Object.freeze({
          channel_y_pub_leakage_bits: 0,
          channel_b_rpc_metadata_exposed: !isLoopback,
          defender_sink_or_sponsor_transmitted: false,
          claim_ceiling: 'Zero leakage on Y_pub does not erase B_rpc observer metadata on non-loopback RPCs.',
        }),
        active,
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        provider_used: rowProviderUsed,
        upstream_source_id: rowUpstreamId,
        block_timestamp_utc: effectiveBlockTimestampSec ? new Date(effectiveBlockTimestampSec * 1000).toISOString() : null,
        error: null,
      });
    } catch (err) {
      return Object.freeze({
        chain_id: `evm:${chainId}`,
        address: clean,
        balance_wei: null,
        tx_count: null,
        active: false,
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        provider_used: rowProviderUsed,
        upstream_source_id: rowUpstreamId,
        block_timestamp_utc: null,
        error: err.message || String(err),
      });
    }
  };

  const rows = (await runWithConcurrencyPool(cleanAddrs, concurrency, signal, evalAddress)).filter(Boolean);
  return Object.freeze({
    schema: 'td613.hma.evm-harvest/v3',
    chain_id: `evm:${chainId}`,
    rpc_url: activeRpcUrl,
    upstream_source_id: resolvedUpstreamId,
    batched_rpc_used: batchedModeUsed,
    concurrency_limit: Math.max(1, Math.min(32, Number.isInteger(concurrency) ? concurrency : 6)),
    verified_chain_id: verifiedChain,
    scanned_count: rows.length,
    active_count: rows.filter((r) => r.active).length,
    rows: Object.freeze(rows),
  });
}

function getAlternateEsploraBase(baseUrl) {
  const clean = String(baseUrl || '').replace(/\/+$/, '');
  if (clean === 'https://mempool.space/api') return 'https://blockstream.info/api';
  if (clean === 'https://blockstream.info/api') return 'https://mempool.space/api';
  if (clean === 'https://mempool.space/testnet4/api') return 'https://mempool.space/testnet/api';
  if (clean === 'https://mempool.space/testnet/api') return 'https://mempool.space/testnet4/api';
  return null;
}

export async function harvestBitcoinAddressesLive({
  esploraUrl = DEFAULT_RPC_PRESETS.bitcoin.esploraUrl,
  addresses = [],
  maxPages = Infinity,
  fetchImpl = globalThis.fetch,
  signal,
} = {}) {
  const safeMaxPages = Number.isFinite(Number(maxPages)) && Number(maxPages) >= 1 ? Math.floor(Number(maxPages)) : Infinity;
  const base = String(esploraUrl || '').replace(/\/+$/, '');
  const rows = [];
  for (const addr of addresses) {
    const clean = String(addr || '').trim();
    if (!clean) continue;
    const acquiredTransactions = [];
    try {
      let activeBase = base;
      let resp;
      try {
        resp = await fetchImpl(`${activeBase}/address/${encodeURIComponent(clean)}`, { signal, redirect: 'error' });
      } catch (firstErr) {
        const alt = getAlternateEsploraBase(activeBase);
        if (!alt) throw firstErr;
        activeBase = alt;
        resp = await fetchImpl(`${activeBase}/address/${encodeURIComponent(clean)}`, { signal, redirect: 'error' });
      }
      if (resp.status === 429 || resp.status === 503 || resp.status >= 500) {
        const alt = getAlternateEsploraBase(activeBase);
        if (alt) {
          activeBase = alt;
          resp = await fetchImpl(`${activeBase}/address/${encodeURIComponent(clean)}`, { signal, redirect: 'error' });
        }
      }
      if (!resp.ok) throw new Error(`ESPLORA_HTTP_${resp.status}`);
      const info = await resp.json();
      const history = acquiredTransactions;
      const seenTx = new Set();
      let after = null;
      let pageCount = 0;
      let truncatedByCap = false;
      while (pageCount < safeMaxPages) {
        pageCount += 1;
        let pageResponse;
        try {
          pageResponse = await fetchImpl(
            `${activeBase}/address/${encodeURIComponent(clean)}/txs/chain${after ? `/${after}` : ''}`,
            { signal, redirect: 'error' },
          );
        } catch (firstPageErr) {
          const alt = getAlternateEsploraBase(activeBase);
          if (!alt) throw firstPageErr;
          activeBase = alt;
          pageResponse = await fetchImpl(
            `${activeBase}/address/${encodeURIComponent(clean)}/txs/chain${after ? `/${after}` : ''}`,
            { signal, redirect: 'error' },
          );
        }
        if (pageResponse.status === 429 || pageResponse.status === 503 || pageResponse.status >= 500) {
          const alt = getAlternateEsploraBase(activeBase);
          if (alt) {
            activeBase = alt;
            pageResponse = await fetchImpl(
              `${activeBase}/address/${encodeURIComponent(clean)}/txs/chain${after ? `/${after}` : ''}`,
              { signal, redirect: 'error' },
            );
          }
        }
        if (!pageResponse.ok) throw new Error('BITCOIN_HISTORY_PROVIDER_FAILURE');
        const page = await pageResponse.json();
        if (!Array.isArray(page) || !page.length) break;
        const fresh = page.filter((tx) => tx?.txid && !seenTx.has(tx.txid));
        if (!fresh.length) throw new Error('PROVIDER_TX_CURSOR_STALLED');
        for (const tx of fresh) {
          seenTx.add(tx.txid);
          history.push(tx);
        }
        const nextAfter = page.at(-1)?.txid || fresh.at(-1)?.txid || null;
        if (!nextAfter) break;
        after = nextAfter;
        if (pageCount >= safeMaxPages && page.length >= 25) {
          truncatedByCap = true;
        }
      }
      // Also retrieve unconfirmed mempool transactions only when mempool_stats indicates activity
      const msPre = info.mempool_stats || {};
      if (Number(msPre.tx_count || 0) > 0) {
        try {
          const memResp = await fetchImpl(
            `${activeBase}/address/${encodeURIComponent(clean)}/txs/mempool`,
            { signal, redirect: 'error' },
          );
          if (memResp.ok) {
            const memTxs = await memResp.json();
            if (Array.isArray(memTxs)) {
              for (const tx of memTxs) {
                if (tx?.txid && !seenTx.has(tx.txid)) {
                  seenTx.add(tx.txid);
                  history.push(tx);
                }
              }
            }
          }
        } catch {
          // mempool endpoint optional on older Esplora mirrors; count consistency check captures missing txs
        }
      }
      const cs = info.chain_stats || {};
      const ms = info.mempool_stats || {};
      const funded = BigInt(cs.funded_txo_sum || 0) + BigInt(ms.funded_txo_sum || 0);
      const spent = BigInt(cs.spent_txo_sum || 0) + BigInt(ms.spent_txo_sum || 0);
      const balanceSats = funded - spent;
      const txCount = Number(cs.tx_count || 0) + Number(ms.tx_count || 0);
      const historyConsistency = txCount > history.length
        ? 'PROVIDER_SUMMARY_EXCEEDS_RETRIEVED_CONFIRMED_HISTORY'
        : txCount < history.length
          ? 'PROVIDER_SUMMARY_BELOW_RETRIEVED_HISTORY'
          : 'COUNT_MATCHES';
      rows.push(Object.freeze({
        chain_id: 'btc:mainnet',
        address: clean,
        transactions: history,
        transaction_history_provider_exhausted: !truncatedByCap,
        history_consistency: historyConsistency,
        balance_sats: balanceSats.toString(),
        funded_txo_sum_sats: funded.toString(),
        spent_txo_sum_sats: spent.toString(),
        tx_count: txCount,
        zero_balance_with_prior_activity: balanceSats === 0n && txCount > 0,
        active: balanceSats > 0n || txCount > 0,
        error: null,
      }));
    } catch (err) {
      rows.push(Object.freeze({
        chain_id: 'btc:mainnet',
        address: clean,
        balance_sats: null,
        transactions: acquiredTransactions,
        transaction_history_provider_exhausted: false,
        tx_count: null,
        active: false,
        error: err.message || String(err),
      }));
    }
  }
  return Object.freeze({
    schema: 'td613.hma.btc-harvest/v3',
    esplora_url: base,
    scanned_count: rows.length,
    active_count: rows.filter((r) => r.active).length,
    rows: Object.freeze(rows),
  });
}

export async function harvestSolanaAddressesLive({
  rpcUrl = DEFAULT_RPC_PRESETS.solana.rpcUrl,
  addresses = [],
  fetchImpl = globalThis.fetch,
  signal,
} = {}) {
  const rows = [];
  for (const addr of addresses) {
    const clean = String(addr || '').trim();
    if (!clean) continue;
    const acquiredSignatures = [];
    let balanceAttempt = { status: 'rejected' };
    let signatureAttempt = { status: 'rejected' };
    let splAttempt = { status: 'rejected' };
    let token2022Attempt = { status: 'rejected' };
    let acctInfoAttempt = { status: 'rejected' };
    try {
      [balanceAttempt, signatureAttempt, splAttempt, token2022Attempt, acctInfoAttempt] = await Promise.allSettled([
        jsonRpcCall(rpcUrl, 'getBalance', [clean], { fetchImpl, signal }),
        jsonRpcCall(rpcUrl, 'getSignaturesForAddress', [clean, { limit: 1000 }], { fetchImpl, signal }),
        jsonRpcCall(rpcUrl, 'getTokenAccountsByOwner', [clean, { programId: CANONICAL_SOLANA_PROGRAMS.TOKEN_PROGRAM }, { encoding: 'jsonParsed' }], { fetchImpl, signal }),
        jsonRpcCall(rpcUrl, 'getTokenAccountsByOwner', [clean, { programId: CANONICAL_SOLANA_PROGRAMS.TOKEN_2022_PROGRAM }, { encoding: 'jsonParsed' }], { fetchImpl, signal }),
        jsonRpcCall(rpcUrl, 'getAccountInfo', [clean, { encoding: 'base64' }], { fetchImpl, signal }),
      ]);
      const balRes = balanceAttempt.status === 'fulfilled' ? balanceAttempt.value : null;
      const sigs = signatureAttempt.status === 'fulfilled' ? signatureAttempt.value : null;
      const splToks = splAttempt.status === 'fulfilled' ? splAttempt.value : null;
      const tok2022 = token2022Attempt.status === 'fulfilled' ? token2022Attempt.value : null;
      if (Array.isArray(sigs)) acquiredSignatures.push(...sigs.filter((x) => x?.signature));
      const signatures = acquiredSignatures;
      let last = signatures.at(-1)?.signature;
      let lastPageLen = Array.isArray(sigs) ? sigs.length : 0;
      if (
        balanceAttempt.status === 'rejected'
        || signatureAttempt.status === 'rejected'
        || splAttempt.status === 'rejected'
        || balRes?.value === undefined
        || !Array.isArray(sigs)
        || !Array.isArray(splToks?.value)
      ) {
        throw new Error('SOLANA_PARALLEL_OBSERVATION_PARTIAL');
      }
      const signatureSet = new Set(signatures.map((x) => x.signature));
      if (signatures.length - signatureSet.size > 0) {
        signatures.splice(0, signatures.length, ...[...new Map(signatures.map((x) => [x.signature, x])).values()]);
      }
      while (last && lastPageLen >= 1000) {
        const page = await jsonRpcCall(rpcUrl, 'getSignaturesForAddress', [clean, { limit: 1000, before: last }], { fetchImpl, signal });
        if (!Array.isArray(page)) throw new Error('SOLANA_SIGNATURE_PAGE_MALFORMED');
        if (!page.length) break;
        const fresh = page.filter((x) => x?.signature && !signatureSet.has(x.signature));
        if (!fresh.length) throw new Error('PROVIDER_SIGNATURE_CURSOR_STALLED');
        for (const item of fresh) {
          signatureSet.add(item.signature);
          signatures.push(item);
        }
        lastPageLen = page.length;
        const nextLast = [...page].reverse().find((x) => x?.signature)?.signature || null;
        if (!nextLast) break;
        last = nextLast;
      }
      const lamports = BigInt(balRes.value);
      const txCount = signatures.length;
      const acquisitionGaps = [];
      const token2022QueryError = token2022Attempt.status === 'rejected' || !Array.isArray(tok2022?.value)
        ? 'TOKEN_2022_QUERY_FAILED'
        : null;
      if (token2022QueryError) acquisitionGaps.push(token2022QueryError);

      // RPB-B-0.XXXIII: Extract ATA-level trap fields AND batch-fetch MINT accounts for mint-level Token-2022 extensions
      const rawTokenEntries = [
        ...(splToks?.value || []).map((acc) => ({ acc, sourceProgram: 'spl-token' })),
        ...(tok2022?.value || []).map((acc) => ({ acc, sourceProgram: 'spl-token-2022' })),
      ];
      const uniqueMints = [...new Set(
        rawTokenEntries
          .map(({ acc }) => acc?.account?.data?.parsed?.info?.mint)
          .filter((m) => typeof m === 'string' && m.length >= 32),
      )];

      const mintInfoByMint = new Map();
      let mintExtensionsStatus = uniqueMints.length === 0 ? 'NO_MINTS_TO_INSPECT' : 'MINT_METADATA_VERIFIED';
      if (uniqueMints.length > 0) {
        try {
          for (let offset = 0; offset < uniqueMints.length; offset += 100) {
            const chunk = uniqueMints.slice(offset, offset + 100);
            const multiRes = await jsonRpcCall(
              rpcUrl,
              'getMultipleAccounts',
              [chunk, { encoding: 'jsonParsed' }],
              { fetchImpl, signal },
            );
            const vals = Array.isArray(multiRes?.value) ? multiRes.value : null;
            if (!vals || vals.length !== chunk.length) {
              throw new Error('MINT_MULTI_ACCOUNT_MALFORMED');
            }
            for (let mi = 0; mi < chunk.length; mi += 1) {
              const mintPubkey = chunk[mi];
              const mInfo = vals[mi]?.data?.parsed?.info || null;
              if (!mInfo) {
                mintInfoByMint.set(mintPubkey, Object.freeze({ parsed: false, error: 'UNPARSED_MINT_ACCOUNT_DATA' }));
                acquisitionGaps.push(`UNPARSED_MINT_ACCOUNT_DATA:${mintPubkey}`);
                continue;
              }
              const exts = Array.isArray(mInfo.extensions) ? mInfo.extensions : [];
              const findExt = (name) => exts.find((e) => e?.extension === name)?.state || null;
              const permDel = findExt('permanentDelegate');
              const txHook = findExt('transferHook');
              const nonTrans = findExt('nonTransferable');
              const feeCfg = findExt('transferFeeConfig');
              const defState = findExt('defaultAccountState');
              const mintClose = findExt('mintCloseAuthority');
              mintInfoByMint.set(mintPubkey, Object.freeze({
                parsed: true,
                mint_authority: mInfo.mintAuthority ?? null,
                freeze_authority: mInfo.freezeAuthority ?? null,
                permanent_delegate: permDel?.delegate ?? null,
                transfer_hook_program_id: txHook?.programId ?? null,
                transfer_hook_authority: txHook?.authority ?? null,
                non_transferable: Boolean(nonTrans !== null),
                transfer_fee_config: feeCfg ?? null,
                default_account_state: defState?.accountState ?? null,
                mint_close_authority: mintClose?.closeAuthority ?? null,
                raw_mint_extensions: Object.freeze(exts.map((e) => String(e?.extension || 'unknown'))),
              }));
            }
          }
        } catch (mErr) {
          mintExtensionsStatus = 'MINT_METADATA_UNAVAILABLE';
          acquisitionGaps.push(`MINT_METADATA_UNAVAILABLE:${mErr?.message || 'RPC_ERR'}`);
        }
      }

      const tokens = rawTokenEntries.map(({ acc, sourceProgram }) => {
        const parsedObj = acc?.account?.data?.parsed;
        const parsed = parsedObj?.info || null;
        if (!parsed) {
          acquisitionGaps.push(`UNPARSED_TOKEN_ACCOUNT_DATA:${acc?.pubkey || 'UNKNOWN'}`);
          return Object.freeze({
            token_account: acc?.pubkey || null,
            program: sourceProgram,
            unparsed_token_account_data: true,
            mint: null,
            is_canonical_wif: false,
            amount_raw: null,
            ui_amount_string: null,
            decimals: null,
            delegate: null,
            delegated_amount_raw: null,
            close_authority: null,
            state: null,
            is_native: false,
            ata_extensions: Object.freeze([]),
            mint_extensions_status: mintExtensionsStatus,
            mint_traps: null,
          });
        }
        const ataExts = Array.isArray(parsed.extensions) ? parsed.extensions : [];
        const mintKey = parsed.mint || null;
        const mintMeta = mintKey ? (mintInfoByMint.get(mintKey) || null) : null;
        return Object.freeze({
          token_account: acc.pubkey,
          program: acc?.account?.data?.program || sourceProgram,
          unparsed_token_account_data: false,
          mint: mintKey,
          is_canonical_wif: mintKey === CANONICAL_SOLANA_MINTS.WIF,
          amount_raw: parsed.tokenAmount?.amount || '0',
          ui_amount_string: parsed.tokenAmount?.uiAmountString || '0',
          decimals: parsed.tokenAmount?.decimals ?? 0,
          delegate: parsed.delegate ?? null,
          delegated_amount_raw: parsed.delegatedAmount?.amount ?? null,
          close_authority: parsed.closeAuthority ?? null,
          state: parsed.state ?? null,
          is_native: Boolean(parsed.isNative),
          ata_extensions: Object.freeze(ataExts.map((e) => Object.freeze({
            extension: String(e?.extension || 'unknown'),
            state: e?.state ?? null,
          }))),
          mint_extensions_status: mintExtensionsStatus,
          mint_traps: mintMeta,
        });
      });

      const active = lamports > 0n || txCount > 0 || tokens.length > 0;
      const SOLANA_SYSTEM_PROGRAM = '11111111111111111111111111111111';
      const acctInfoFulfilled = acctInfoAttempt.status === 'fulfilled';
      const unallocatedAccount = acctInfoFulfilled && acctInfoAttempt.value?.value === null;
      const ownerProgram = acctInfoFulfilled ? (acctInfoAttempt.value?.value?.owner || null) : null;
      const solanaAssignHijacked = Boolean(ownerProgram && ownerProgram !== SOLANA_SYSTEM_PROGRAM);
      let ownerExecutable = null;
      let ownerLoader = null;
      if (solanaAssignHijacked && ownerProgram) {
        try {
          const ownerAcct = await jsonRpcCall(rpcUrl, 'getAccountInfo', [ownerProgram, { encoding: 'base64' }], { fetchImpl, signal });
          if (ownerAcct?.value && typeof ownerAcct.value === 'object') {
            ownerExecutable = Boolean(ownerAcct.value.executable);
            ownerLoader = ownerAcct.value.owner || null;
          }
        } catch {
          acquisitionGaps.push(`OWNER_PROGRAM_INFO_UNAVAILABLE:${ownerProgram}`);
        }
      }
      const solanaAssignTier = unallocatedAccount
        ? 'UNALLOCATED_ACCOUNT'
        : (!ownerProgram
          ? 'ORDER_A_OWNER_UNVERIFIED_HOLD'
          : (!solanaAssignHijacked
            ? 'SYSTEM_PROGRAM_OR_UNALLOCATED'
            : (ownerExecutable === false
              ? 'TIER_3_PERMANENTLY_BRICKED_NON_EXECUTABLE_OWNER'
              : (ownerExecutable === true
                ? 'TIER_2_EXECUTABLE_PROGRAM_CUSTODY_TRAP'
                : 'UNRESOLVED_NON_SYSTEM_OWNER'))));
      rows.push(Object.freeze({
        chain_id: 'sol:mainnet',
        address: clean,
        balance_lamports: lamports.toString(),
        owner_program: ownerProgram,
        owner_executable: ownerExecutable,
        owner_loader: ownerLoader,
        unallocated_account: unallocatedAccount,
        solana_assign_tier: solanaAssignTier,
        system_program_owned: unallocatedAccount ? true : (ownerProgram ? ownerProgram === SOLANA_SYSTEM_PROGRAM : null),
        solana_assign_hijack_risk: solanaAssignHijacked,
        spendable_via_system_transfer: ownerProgram === SOLANA_SYSTEM_PROGRAM && lamports > 0n,
        nc5_solana_owner_lift: unallocatedAccount
          ? 'UNALLOCATED_ACCOUNT'
          : (!ownerProgram
            ? 'ORDER_A_OWNER_UNVERIFIED_HOLD'
            : (solanaAssignHijacked ? 'SOLANA_ASSIGN_NON_SYSTEM_OWNER_HONEYPOT_RISK' : 'SYSTEM_PROGRAM_OR_UNALLOCATED')),
        recent_signature_count: txCount,
        signatures,
        signature_history_provider_exhausted: signatureAttempt.status === 'fulfilled' && acctInfoAttempt.status === 'fulfilled',
        zero_balance_with_prior_activity: lamports === 0n && txCount > 0,
        token_accounts: Object.freeze(tokens),
        mint_extensions_status: mintExtensionsStatus,
        token_2022_query_error: token2022QueryError,
        acquisition_gaps: Object.freeze(acquisitionGaps),
        active,
        error: null,
      }));
    } catch (err) {
      const SOLANA_SYSTEM_PROGRAM = '11111111111111111111111111111111';
      const partialBal = balanceAttempt.status === 'fulfilled' && balanceAttempt.value?.value !== undefined
        ? BigInt(balanceAttempt.value.value).toString()
        : null;
      const partialOwner = acctInfoAttempt.status === 'fulfilled' ? (acctInfoAttempt.value?.value?.owner || null) : null;
      const partialHijacked = Boolean(partialOwner && partialOwner !== SOLANA_SYSTEM_PROGRAM);
      let partialOwnerExec = null;
      let partialOwnerLoader = null;
      if (partialHijacked && partialOwner) {
        try {
          const oAcct = await jsonRpcCall(rpcUrl, 'getAccountInfo', [partialOwner, { encoding: 'base64' }], { fetchImpl, signal });
          if (oAcct?.value && typeof oAcct.value === 'object') {
            partialOwnerExec = Boolean(oAcct.value.executable);
            partialOwnerLoader = oAcct.value.owner || null;
          }
        } catch {
          // non-fatal
        }
      }
      const partialTier = !partialHijacked
        ? (partialOwner ? 'SYSTEM_PROGRAM_OR_UNALLOCATED' : 'ORDER_A_OWNER_UNVERIFIED_HOLD')
        : (partialOwnerExec === false
          ? 'TIER_3_PERMANENTLY_BRICKED_NON_EXECUTABLE_OWNER'
          : (partialOwnerExec === true
            ? 'TIER_2_EXECUTABLE_PROGRAM_CUSTODY_TRAP'
            : 'UNRESOLVED_NON_SYSTEM_OWNER'));
      rows.push(Object.freeze({
        chain_id: 'sol:mainnet',
        address: clean,
        balance_lamports: partialBal,
        owner_program: partialOwner,
        owner_executable: partialOwnerExec,
        owner_loader: partialOwnerLoader,
        solana_assign_tier: partialTier,
        system_program_owned: partialOwner ? partialOwner === SOLANA_SYSTEM_PROGRAM : null,
        solana_assign_hijack_risk: partialHijacked,
        spendable_via_system_transfer: false,
        nc5_solana_owner_lift: !partialOwner
          ? 'ORDER_A_OWNER_UNVERIFIED_HOLD'
          : (partialHijacked ? 'SOLANA_ASSIGN_NON_SYSTEM_OWNER_HONEYPOT_RISK' : 'SYSTEM_PROGRAM_OR_UNALLOCATED'),
        signatures: acquiredSignatures,
        signature_history_provider_exhausted: false,
        partial_observations: {
          balance: balanceAttempt.status === 'fulfilled' ? balanceAttempt.value : null,
          account_info: acctInfoAttempt.status === 'fulfilled' ? acctInfoAttempt.value : null,
          spl_tokens: splAttempt.status === 'fulfilled' ? splAttempt.value : null,
          token_2022: token2022Attempt.status === 'fulfilled' ? token2022Attempt.value : null,
        },
        active: Boolean(partialHijacked || (partialBal && BigInt(partialBal) > 0n)),
        error: err.message || String(err),
      }));
    }
  }
  return Object.freeze({
    schema: 'td613.hma.sol-harvest/v3',
    rpc_url: rpcUrl,
    scanned_count: rows.length,
    active_count: rows.filter((r) => r.active).length,
    rows: Object.freeze(rows),
  });
}

// ---------------------------------------------------------------------------
// Live EVM `eth_call` Simulation & `eth_sendRawTransaction` Broadcast
// ---------------------------------------------------------------------------
export async function simulateEvmTransactionLive({
  rpcUrl,
  from,
  to,
  data = '0x',
  valueWei = '0',
  stateOverrides = null,
  expectedChainId = null,
  allowPublicRpcStateOverride = false,
  enforceNc16OperationalSilence = false,
  forbiddenAddresses = [],
  fetchImpl = globalThis.fetch,
} = {}) {
  const valHex = `0x${BigInt(valueWei || 0).toString(16)}`;
  const callObj = { from, to, data: data || '0x', value: valHex };
  const hasStateOverrides = Boolean(stateOverrides && typeof stateOverrides === 'object' && Object.keys(stateOverrides).length > 0);
  const isLoopback = isLoopbackRpcUrl(rpcUrl);
  const cleanData = String(data || '0x').trim().toLowerCase();
  const hasNonEmptyCalldata = Boolean(cleanData && cleanData !== '0x');
  const hasCodeOrStorageOverride = hasStateOverrides && Object.values(stateOverrides).some(
    (ov) => ov && typeof ov === 'object' && Boolean(ov.code || ov.state || ov.stateDiff),
  );
  const forbiddenSet = new Set(
    (Array.isArray(forbiddenAddresses) ? forbiddenAddresses : [])
      .map((a) => String(a || '').trim().toLowerCase())
      .filter((a) => /^0x[0-9a-f]{40}$/.test(a)),
  );
  const overrideKeysLower = hasStateOverrides ? Object.keys(stateOverrides).map((k) => k.trim().toLowerCase()) : [];
  const leaksDefenderAddr = forbiddenSet.size > 0 && (
    forbiddenSet.has(String(from || '').trim().toLowerCase())
    || forbiddenSet.has(String(to || '').trim().toLowerCase())
    || overrideKeysLower.some((k) => forbiddenSet.has(k))
    || [...forbiddenSet].some((a) => cleanData.includes(a.slice(2)))
  );

  if (!isLoopback) {
    if (leaksDefenderAddr) {
      return Object.freeze({
        schema: 'td613.hma.evm-simulation/v3',
        ok: false,
        blocked_by_nc16: true,
        error_code: 'NC16_DEFENDER_ADDRESS_LEAK_BLOCKED',
        rpc_url: rpcUrl,
        call_succeeded: false,
        qif_channel_disclosure: Object.freeze({
          channel_y_pub_leakage_bits: 0,
          channel_b_rpc_metadata_exposed: false,
          claim_ceiling: 'Simulation halted prior to outbound public RPC to prevent NC-16 defender sponsor/sink address leakage.',
        }),
      });
    }
    if (
      hasStateOverrides
      && allowPublicRpcStateOverride !== true
      && (hasNonEmptyCalldata || hasCodeOrStorageOverride || enforceNc16OperationalSilence === true)
    ) {
      return Object.freeze({
        schema: 'td613.hma.evm-simulation/v3',
        ok: false,
        blocked_by_nc16: true,
        error_code: 'NC16_PUBLIC_RPC_RESCUE_SIMULATION_BLOCKED',
        rpc_url: rpcUrl,
        call_succeeded: false,
        qif_channel_disclosure: Object.freeze({
          channel_y_pub_leakage_bits: 0,
          channel_b_rpc_metadata_exposed: false,
          claim_ceiling: 'Simulation halted prior to outbound public RPC: real rescue calldata or code/storage overrides require loopback Anvil fork or explicit opt-in.',
        }),
      });
    }
  }
  let callSucceeded = false;
  let returnData = null;
  let decodedRevert = null;
  let estimatedGas = null;
  let noncePending = null;
  let nonceLatest = null;
  let gasPriceWei = null;
  let baseFeePerGasWei = null;
  let maxPriorityFeeWei = '1500000000';
  let chainId = null;
  let fromCodeHex = null;

  try {
    const [cidHex, noncePendingHex, nonceLatestHex, gpHex, latestBlock, prioHex, senderCodeRes] = await Promise.all([
      jsonRpcCall(rpcUrl, 'eth_chainId', [], { fetchImpl }).catch(() => null),
      jsonRpcCall(rpcUrl, 'eth_getTransactionCount', [from, 'pending'], { fetchImpl }).catch(() => null),
      jsonRpcCall(rpcUrl, 'eth_getTransactionCount', [from, 'latest'], { fetchImpl }).catch(() => null),
      jsonRpcCall(rpcUrl, 'eth_gasPrice', [], { fetchImpl }).catch(() => null),
      jsonRpcCall(rpcUrl, 'eth_getBlockByNumber', ['latest', false], { fetchImpl }).catch(() => null),
      jsonRpcCall(rpcUrl, 'eth_maxPriorityFeePerGas', [], { fetchImpl }).catch(() => null),
      from ? jsonRpcCall(rpcUrl, 'eth_getCode', [from, 'latest'], { fetchImpl }).catch(() => null) : Promise.resolve(null),
    ]);
    if (cidHex) chainId = Number(BigInt(cidHex));
    if (noncePendingHex) noncePending = Number(BigInt(noncePendingHex));
    if (nonceLatestHex) nonceLatest = Number(BigInt(nonceLatestHex));
    if (gpHex) gasPriceWei = BigInt(gpHex).toString();
    if (latestBlock?.baseFeePerGas) baseFeePerGasWei = BigInt(latestBlock.baseFeePerGas).toString();
    if (prioHex) maxPriorityFeeWei = BigInt(prioHex).toString();
    if (typeof senderCodeRes === 'string') fromCodeHex = senderCodeRes;
  } catch {
    // partial RPC metadata ok
  }

  const nc5SenderAudit = evaluateLiveNc5Eip7702DelegationLift({ fromAddress: from, fromCodeHex });

  const chainIdMismatch = expectedChainId !== null && expectedChainId !== undefined && chainId !== null
    && Number(chainId) !== Number(expectedChainId);

  const eip1559SafeSchedule = baseFeePerGasWei !== null
    ? computeEip1559SafeFeeSchedule({ baseFeeWei: baseFeePerGasWei, maxPriorityFeeWei })
    : (gasPriceWei !== null ? computeEip1559SafeFeeSchedule({ baseFeeWei: gasPriceWei, maxPriorityFeeWei }) : null);

  const pendingNonceGap = (noncePending !== null && nonceLatest !== null) ? Math.max(0, noncePending - nonceLatest) : null;

  try {
    const callParams = hasStateOverrides ? [callObj, 'latest', stateOverrides] : [callObj, 'latest'];
    returnData = await jsonRpcCall(rpcUrl, 'eth_call', callParams, { fetchImpl });
    callSucceeded = true;
    // Pass stateOverrides to eth_estimateGas when overrides are active; never silently estimate against unfunded state
    const estParams = hasStateOverrides ? [callObj, 'latest', stateOverrides] : [callObj];
    const estHex = await jsonRpcCall(rpcUrl, 'eth_estimateGas', estParams, { fetchImpl }).catch(() => null);
    if (estHex) estimatedGas = BigInt(estHex).toString();
  } catch (err) {
    callSucceeded = false;
    decodedRevert = err.rpcData
      ? decodeEvmRevertData(err.rpcData)
      : { kind: 'RPC_REVERT_MESSAGE', message: err.message || String(err) };
  }

  return Object.freeze({
    schema: 'td613.hma.evm-simulation/v3',
    connection_plane: hasStateOverrides ? 'VIRTUAL_STATE_OVERRIDE_CALL' : 'REMOTE_JSON_RPC_READ',
    state_overrides_applied: hasStateOverrides,
    rpc_url: rpcUrl,
    chain_id: chainId,
    expected_chain_id: expectedChainId ?? null,
    chain_id_mismatch: chainIdMismatch,
    from,
    from_eip7702_delegated: nc5SenderAudit.sender_eip7702_delegated,
    from_eip7702_delegate_target: nc5SenderAudit.sender_eip7702_delegate_target,
    nc5_sender_delegation_audit: nc5SenderAudit,
    to,
    value_wei: BigInt(valueWei || 0).toString(),
    nonce_pending: noncePending,
    nonce_latest: nonceLatest,
    pending_nonce_gap: pendingNonceGap,
    gas_price_wei: gasPriceWei,
    base_fee_per_gas_wei: baseFeePerGasWei,
    eip1559_safe_schedule: eip1559SafeSchedule,
    call_succeeded: callSucceeded,
    return_data: returnData,
    decoded_revert: decodedRevert,
    estimated_gas: estimatedGas,
    qif_channel_disclosure: Object.freeze({
      channel_y_pub_leakage_bits: 0,
      channel_b_rpc_metadata_exposed: !isLoopback,
      claim_ceiling: 'Zero leakage on Y_pub does not erase B_rpc observer metadata on non-loopback RPCs.',
    }),
  });
}

function collectCallTracerOutflows(node, victimLower, depth = 0, out = []) {
  if (!node || typeof node !== 'object' || depth > 32) return out;
  const subcalls = Array.isArray(node.calls) ? node.calls : [];
  for (const c of subcalls) {
    if (!c || typeof c !== 'object') continue;
    const callType = String(c.type || '').toUpperCase();
    const toAddr = String(c.to || '').trim().toLowerCase();
    let valBig = 0n;
    try {
      valBig = c.value ? BigInt(c.value) : 0n;
    } catch {
      valBig = 0n;
    }
    if (valBig > 0n && toAddr && toAddr !== victimLower) {
      out.push(Object.freeze({
        call_type: callType || 'CALL',
        from: c.from || null,
        to: c.to || null,
        value_wei: valBig.toString(),
        depth: depth + 1,
      }));
    } else if (callType === 'SELFDESTRUCT' || callType === 'DELEGATECALL') {
      out.push(Object.freeze({
        call_type: callType,
        from: c.from || null,
        to: c.to || null,
        value_wei: valBig.toString(),
        depth: depth + 1,
      }));
    }
    collectCallTracerOutflows(c, victimLower, depth + 1, out);
  }
  return out;
}

/**
 * RPB-B-0.XXXI — Funded-State Behavioral Sweeper Probe (`debug_traceCall` callTracer) with
 * strict Stage-0 NC-16 Operational Silence & Alvim–Smith QIF channel disclosure (`Y_pub` vs `B_rpc`).
 */
export async function probeFundedStateSweeperBehaviorLive({
  rpcUrl,
  victimAddress,
  syntheticFrom = '0x000000000000000000000000000000000000dEaD',
  alternateSyntheticFrom = '0x000000000000000000000000000000000000bEEF',
  fundingWei = '50000000000000000',
  allowPublicRpcSyntheticProbe = false,
  forbiddenAddresses = [],
  rescueCalldata = null,
  customCodeOverride = null,
  fetchImpl = globalThis.fetch,
} = {}) {
  const cleanVictim = String(victimAddress || '').trim();
  if (!/^0x[0-9a-fA-F]{40}$/.test(cleanVictim)) {
    throw new Error('INVALID_VICTIM_ADDRESS');
  }
  const cleanFromA = String(syntheticFrom || '').trim();
  const cleanFromB = String(alternateSyntheticFrom || '').trim();
  if (!/^0x[0-9a-fA-F]{40}$/.test(cleanFromA) || !/^0x[0-9a-fA-F]{40}$/.test(cleanFromB)) {
    throw new Error('INVALID_SYNTHETIC_CALLER_ADDRESS');
  }

  const isLoopback = isLoopbackRpcUrl(rpcUrl);
  const hasRealRescueCalldata = Boolean(rescueCalldata && String(rescueCalldata).trim() && String(rescueCalldata).trim().toLowerCase() !== '0x');
  const hasCustomCode = Boolean(customCodeOverride && String(customCodeOverride).trim() && String(customCodeOverride).trim().toLowerCase() !== '0x');
  const forbiddenSet = new Set((Array.isArray(forbiddenAddresses) ? forbiddenAddresses : []).map((a) => String(a || '').trim().toLowerCase()).filter(Boolean));
  const leaksDefenderAddr = forbiddenSet.has(cleanFromA.toLowerCase())
    || forbiddenSet.has(cleanFromB.toLowerCase())
    || forbiddenSet.has(cleanVictim.toLowerCase());

  if (!isLoopback) {
    if (hasRealRescueCalldata || hasCustomCode || leaksDefenderAddr) {
      throw new Error('NC16_REAL_RESCUE_CALLDATA_ON_PUBLIC_RPC_FORBIDDEN');
    }
    if (allowPublicRpcSyntheticProbe !== true) {
      return Object.freeze({
        schema: 'td613.hma.funded-state-sweeper-probe/v1',
        ok: false,
        blocked_by_nc16: true,
        error_code: 'NC16_PUBLIC_RPC_REQUIRES_EXPLICIT_SYNTHETIC_OPT_IN',
        rpc_url: rpcUrl,
        victim_address: cleanVictim,
        trace_status: 'BLOCKED_NC16_PUBLIC_RPC_DEFAULT',
        sweeper_detected: null,
        qif_channel_disclosure: Object.freeze({
          channel_y_pub_leakage_bits: 0,
          channel_b_rpc_metadata_exposed: false,
          rescue_calldata_transmitted: false,
          real_sponsor_or_sink_transmitted: false,
          claim_ceiling: 'Probe halted prior to outbound RPC to enforce NC-16 operational silence.',
        }),
      });
    }
  }

  const fundBig = BigInt(String(fundingWei || '50000000000000000'));
  const fundHex = `0x${fundBig.toString(16)}`;
  const callerBalHex = `0x${(fundBig * 4n).toString(16)}`;
  const victimLower = cleanVictim.toLowerCase();

  // Balance-only override preserves existing 0xef0100 code and dirty prior-epoch storage slots
  const runSingleCallerTrace = async (callerAddr) => {
    const stateOverrides = {
      [cleanVictim]: { balance: fundHex },
      [callerAddr]: { balance: callerBalHex },
    };
    const callObj = { from: callerAddr, to: cleanVictim, value: fundHex, data: '0x' };
    try {
      const trace = await jsonRpcCall(
        rpcUrl,
        'debug_traceCall',
        [callObj, 'latest', { tracer: 'callTracer', tracerConfig: { onlyTopCall: false, withLog: true }, stateOverrides }],
        { fetchImpl },
      );
      const outflows = collectCallTracerOutflows(trace, victimLower);
      const valueOutflows = outflows.filter((o) => BigInt(o.value_wei) > 0n);
      return Object.freeze({
        caller: callerAddr,
        trace_available: true,
        outflows: Object.freeze(outflows),
        value_outflow_detected: valueOutflows.length > 0,
        delegatecall_or_selfdestruct_detected: outflows.some((o) => o.call_type === 'DELEGATECALL' || o.call_type === 'SELFDESTRUCT'),
        top_error: trace?.error || null,
      });
    } catch (err) {
      const msg = String(err?.message || '');
      const unsupported = err?.rpcCode === -32601 || /method not found|unsupported|not available|disabled/i.test(msg);
      return Object.freeze({
        caller: callerAddr,
        trace_available: false,
        unsupported_on_rpc: unsupported,
        error: msg,
        outflows: Object.freeze([]),
        value_outflow_detected: null,
        delegatecall_or_selfdestruct_detected: null,
      });
    }
  };

  const traceA = await runSingleCallerTrace(cleanFromA);
  const traceB = await runSingleCallerTrace(cleanFromB);
  const anyTraceAvailable = traceA.trace_available || traceB.trace_available;
  const anyValueOutflow = Boolean(traceA.value_outflow_detected || traceB.value_outflow_detected);
  const anyDelegateOrSelfDestruct = Boolean(traceA.delegatecall_or_selfdestruct_detected || traceB.delegatecall_or_selfdestruct_detected);
  const sigOutflows = (tr) => JSON.stringify(
    (tr.outflows || []).map((o) => [o.call_type || '', String(o.to || '').toLowerCase(), String(o.value_wei || '0')]).sort(),
  );
  const originDependentBehavior = traceA.trace_available && traceB.trace_available
    && (
      traceA.value_outflow_detected !== traceB.value_outflow_detected
      || traceA.delegatecall_or_selfdestruct_detected !== traceB.delegatecall_or_selfdestruct_detected
      || sigOutflows(traceA) !== sigOutflows(traceB)
      || Boolean(traceA.top_error) !== Boolean(traceB.top_error)
    );

  return Object.freeze({
    schema: 'td613.hma.funded-state-sweeper-probe/v1',
    ok: anyTraceAvailable,
    blocked_by_nc16: false,
    rpc_url: rpcUrl,
    victim_address: cleanVictim,
    funding_wei: fundBig.toString(),
    trace_status: anyTraceAvailable
      ? (anyValueOutflow ? 'BEHAVIORAL_SWEEPER_OUTFLOW_CONFIRMED' : 'TRACED_NO_IMMEDIATE_RECEIVE_OUTFLOW')
      : 'DEBUG_TRACE_CALL_UNAVAILABLE_ON_RPC',
    sweeper_detected: anyTraceAvailable ? (anyValueOutflow || anyDelegateOrSelfDestruct) : null,
    origin_dependent_gating_detected: originDependentBehavior,
    caller_traces: Object.freeze([traceA, traceB]),
    qif_channel_disclosure: Object.freeze({
      channel_y_pub_leakage_bits: 0,
      channel_b_rpc_metadata_exposed: !isLoopback,
      rescue_calldata_transmitted: false,
      real_sponsor_or_sink_transmitted: false,
      claim_ceiling: 'Zero leakage on Y_pub does not erase B_rpc observer metadata on non-loopback RPCs.',
    }),
  });
}

/**
 * RPB-B-0.XXXII — Multi-Block L2 Rapid Nonce-Velocity Probe with anti-staleness and
 * load-balancer skew detection (rejects cached identical blocks & decreasing nonces).
 */
export async function probeL2RapidNonceVelocityLive({
  rpcUrl,
  address,
  samples = 3,
  delayMs = 200,
  fetchImpl = globalThis.fetch,
  nowMsFn = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()),
  sleepFn = (ms) => new Promise((r) => setTimeout(r, ms)),
} = {}) {
  const cleanAddr = String(address || '').trim();
  if (!/^0x[0-9a-fA-F]{40}$/.test(cleanAddr)) throw new Error('INVALID_EVM_ADDRESS');
  const count = Math.max(3, Math.min(10, Math.floor(Number(samples) || 3)));
  const waitMs = Math.max(0, Math.min(5000, Math.floor(Number(delayMs) || 0)));
  const collected = [];

  for (let i = 0; i < count; i += 1) {
    if (i > 0 && waitMs > 0) await sleepFn(waitMs);
    const monoMs = Number(nowMsFn());
    const [blk, latestHex, pendHex, codeHex] = await Promise.all([
      jsonRpcCall(rpcUrl, 'eth_getBlockByNumber', ['latest', false], { fetchImpl }),
      jsonRpcCall(rpcUrl, 'eth_getTransactionCount', [cleanAddr, 'latest'], { fetchImpl }),
      jsonRpcCall(rpcUrl, 'eth_getTransactionCount', [cleanAddr, 'pending'], { fetchImpl }).catch(() => null),
      jsonRpcCall(rpcUrl, 'eth_getCode', [cleanAddr, 'latest'], { fetchImpl }).catch(() => '0x'),
    ]);
    const blockNumber = blk?.number ? Number(BigInt(blk.number)) : null;
    const blockHash = blk?.hash ? String(blk.hash).toLowerCase() : null;
    const blockTimestamp = blk?.timestamp ? Number(BigInt(blk.timestamp)) : null;
    const nonceLatest = typeof latestHex === 'string' && /^0x[0-9a-fA-F]+$/.test(latestHex) ? Number(BigInt(latestHex)) : null;
    const noncePending = typeof pendHex === 'string' && /^0x[0-9a-fA-F]+$/.test(pendHex) ? Number(BigInt(pendHex)) : null;
    const corruptZeroPrefix = isCorruptZeroEip7702DelegationPrefix(codeHex);
    const delegateTarget = corruptZeroPrefix ? null : parseEip7702DelegationPrefix(codeHex);
    collected.push(Object.freeze({
      sample_index: i,
      mono_ms: monoMs,
      block_number: blockNumber,
      block_hash: blockHash,
      block_timestamp: blockTimestamp,
      nonce_latest: nonceLatest,
      nonce_pending: noncePending,
      delegate_target: delegateTarget,
      corrupt_zero_eip7702_prefix: corruptZeroPrefix,
      code_hex: typeof codeHex === 'string' ? codeHex : '0x',
    }));
  }

  let skewDetected = false;
  let blockNumberAdvances = 0;
  let sameHeightHashChanges = 0;
  for (let i = 1; i < collected.length; i += 1) {
    const prev = collected[i - 1];
    const curr = collected[i];
    if (
      (prev.block_number !== null && curr.block_number !== null && curr.block_number < prev.block_number)
      || (prev.nonce_latest !== null && curr.nonce_latest !== null && curr.nonce_latest < prev.nonce_latest)
    ) {
      skewDetected = true;
    }
    if (prev.block_number !== null && curr.block_number !== null && curr.block_number > prev.block_number) {
      blockNumberAdvances += 1;
    } else if (prev.block_hash && curr.block_hash && curr.block_hash !== prev.block_hash) {
      sameHeightHashChanges += 1;
    }
  }
  const advancingTransitions = blockNumberAdvances + sameHeightHashChanges;

  const uniqueDelegates = [...new Set(collected.map((s) => s.delegate_target).filter(Boolean))];
  const delegateMutated = uniqueDelegates.length >= 2;
  const first = collected[0];
  const last = collected[collected.length - 1];

  if (skewDetected) {
    return Object.freeze({
      schema: 'td613.hma.l2-rapid-nonce-velocity/v1',
      status: 'RPC_REORG_OR_LOAD_BALANCER_BACKEND_SKEW',
      rpc_url: rpcUrl,
      address: cleanAddr,
      sample_count: collected.length,
      advancing_transitions: advancingTransitions,
      block_number_advances: blockNumberAdvances,
      subblock_or_same_height_hash_changes: sameHeightHashChanges,
      stationary_certified: false,
      txs_per_block: null,
      txs_per_sec: null,
      delegate_mutated_during_window: delegateMutated,
      samples: Object.freeze(collected),
    });
  }

  if (advancingTransitions === 0) {
    return Object.freeze({
      schema: 'td613.hma.l2-rapid-nonce-velocity/v1',
      status: 'RPC_STALE_OR_CACHED_NO_NEW_BLOCK',
      rpc_url: rpcUrl,
      address: cleanAddr,
      sample_count: collected.length,
      advancing_transitions: 0,
      block_number_advances: 0,
      subblock_or_same_height_hash_changes: 0,
      stationary_certified: false,
      txs_per_block: null,
      txs_per_sec: null,
      delegate_mutated_during_window: delegateMutated,
      samples: Object.freeze(collected),
    });
  }

  const blockSpan = (first.block_number !== null && last.block_number !== null) ? (last.block_number - first.block_number) : advancingTransitions;
  const nonceDelta = (first.nonce_latest !== null && last.nonce_latest !== null) ? (last.nonce_latest - first.nonce_latest) : null;
  const elapsedSec = Math.max(0.001, (last.mono_ms - first.mono_ms) / 1000);
  const txsPerBlock = nonceDelta !== null && blockSpan > 0 ? Number((nonceDelta / blockSpan).toFixed(4)) : null;
  const txsPerSec = nonceDelta !== null ? Number((nonceDelta / elapsedSec).toFixed(4)) : null;
  const velocityStatus = (nonceDelta > 0 || delegateMutated)
    ? 'ACTIVE_SEQUENCER_CHURN_OBSERVED'
    : (blockNumberAdvances === 0 && sameHeightHashChanges > 0
      ? 'SUBBLOCK_OR_SAME_HEIGHT_HASH_CHANGE'
      : 'ADVANCING_BLOCKS_ZERO_NONCE_DELTA');

  return Object.freeze({
    schema: 'td613.hma.l2-rapid-nonce-velocity/v1',
    status: velocityStatus,
    rpc_url: rpcUrl,
    address: cleanAddr,
    sample_count: collected.length,
    advancing_transitions: advancingTransitions,
    block_number_advances: blockNumberAdvances,
    subblock_or_same_height_hash_changes: sameHeightHashChanges,
    block_span: blockSpan,
    nonce_delta: nonceDelta,
    txs_per_block: txsPerBlock,
    txs_per_sec: txsPerSec,
    delegate_mutated_during_window: delegateMutated,
    unique_delegates: Object.freeze(uniqueDelegates),
    stationary_certified: false, // L2 Flashblocks can still race intra-block
    samples: Object.freeze(collected),
  });
}

/**
 * RPB-B-0.XXXIV — Flashbots / Titan / Beaverbuild Private Relay Bundle Dispatcher (`eth_callBundle`
 * dry-run simulation & operator-confirmed `eth_sendBundle`) with exact UTF-8 body signing.
 */
export async function dispatchPrivateRelayBundleLive({
  relayUrl,
  chainId = 1,
  signedTransactions = [],
  targetBlockNumber,
  maxBlockNumber = null,
  revertingTxHashes = [],
  method = 'eth_callBundle',
  flashbotsSignatureHeader = null,
  signFlashbotsBodyFn = null,
  operatorConfirmedBroadcast = false,
  fetchImpl = globalThis.fetch,
} = {}) {
  const cid = Number(chainId);
  const relayCheck = isPrivateBundleRelayUrl(relayUrl, cid);
  if (!relayCheck.ok) {
    throw new Error(relayCheck.reason || 'PUBLIC_MEMPOOL_RELAY_REJECTED');
  }
  const allowedMethod = method === 'eth_sendBundle' ? 'eth_sendBundle' : (method === 'eth_callBundle' ? 'eth_callBundle' : null);
  if (!allowedMethod) throw new Error('UNSUPPORTED_PRIVATE_BUNDLE_METHOD');
  if (allowedMethod === 'eth_sendBundle' && operatorConfirmedBroadcast !== true) {
    throw new Error('EXPLICIT_OPERATOR_BUNDLE_BROADCAST_CONFIRMATION_REQUIRED');
  }
  if (!Array.isArray(signedTransactions) || signedTransactions.length === 0) {
    throw new Error('BUNDLE_SIGNED_TRANSACTIONS_REQUIRED');
  }
  for (const raw of signedTransactions) {
    const s = String(raw || '').trim();
    if (!/^0x[0-9a-fA-F]+$/.test(s) || (s.length - 2) % 2 !== 0) {
      throw new Error('INVALID_SIGNED_RAW_TX_HEX');
    }
  }
  const targetBlk = Number(targetBlockNumber);
  if (!Number.isInteger(targetBlk) || targetBlk <= 0) {
    throw new Error('INVALID_TARGET_BLOCK_NUMBER');
  }
  const targetBlkHex = `0x${targetBlk.toString(16)}`;
  const paramObj = allowedMethod === 'eth_callBundle'
    ? {
        txs: signedTransactions,
        blockNumber: targetBlkHex,
        stateBlockNumber: 'latest',
      }
    : {
        txs: signedTransactions,
        blockNumber: targetBlkHex,
        ...(Number.isInteger(Number(maxBlockNumber)) && Number(maxBlockNumber) >= targetBlk
          ? { maxBlockNumber: `0x${Number(maxBlockNumber).toString(16)}` }
          : {}),
        ...(Array.isArray(revertingTxHashes) && revertingTxHashes.length > 0 ? { revertingTxHashes } : {}),
      };

  const exactBodyStr = JSON.stringify({ jsonrpc: '2.0', id: 1, method: allowedMethod, params: [paramObj] });
  let sigHeader = flashbotsSignatureHeader ? String(flashbotsSignatureHeader).trim() : null;
  if (!sigHeader && typeof signFlashbotsBodyFn === 'function') {
    const signed = await signFlashbotsBodyFn(exactBodyStr);
    sigHeader = typeof signed === 'string' ? signed : (signed?.headerValue || null);
  }
  if (!sigHeader || !/^0x[0-9a-fA-F]{40}:0x[0-9a-fA-F]{130}$/.test(sigHeader)) {
    throw new Error('INVALID_OR_MISSING_FLASHBOTS_SIGNATURE_HEADER');
  }

  const resp = await fetchImpl(relayUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Flashbots-Signature': sigHeader,
    },
    redirect: 'error',
    body: exactBodyStr,
  });
  const text = await resp.text();
  let parsed = null;
  try { parsed = JSON.parse(text); } catch { parsed = { raw: text.slice(0, 300) }; }
  if (!resp.ok || parsed?.error) {
    throw new Error(`PRIVATE_RELAY_${allowedMethod.toUpperCase()}_FAILED:${parsed?.error?.message || resp.status}`);
  }
  return Object.freeze({
    schema: 'td613.hma.private-relay-bundle-receipt/v1',
    method: allowedMethod,
    relay_url: relayUrl,
    relay_host: relayCheck.host,
    chain_id: cid,
    target_block_number: targetBlk,
    tx_count: signedTransactions.length,
    live_broadcast_performed: allowedMethod === 'eth_sendBundle',
    exact_body_keccak256: `0x${keccak256(Buffer.from(exactBodyStr, 'utf8')).toString('hex')}`,
    result: parsed?.result ?? parsed,
    dispatched_at_utc: new Date().toISOString(),
  });
}

export async function broadcastSignedEvmTransactionLive({
  rpcUrl,
  rawTransactionHex,
  fetchImpl = globalThis.fetch,
} = {}) {
  if (!/^0x[0-9a-fA-F]+$/.test(String(rawTransactionHex || ''))) {
    throw new Error('INVALID_SIGNED_RAW_TX_HEX');
  }
  const txHash = await jsonRpcCall(rpcUrl, 'eth_sendRawTransaction', [rawTransactionHex], { fetchImpl });
  if (typeof txHash !== 'string' || !/^0x[0-9a-fA-F]{64}$/.test(txHash.trim())) {
    throw new Error('INVALID_BROADCAST_TX_HASH');
  }
  return Object.freeze({
    schema: 'td613.hma.evm-broadcast-receipt/v3',
    rpc_url: rpcUrl,
    broadcast_accepted: true,
    tx_hash: txHash.trim(),
    broadcast_at_utc: new Date().toISOString(),
  });
}

export async function simulateSolanaTransactionLive({
  rpcUrl = DEFAULT_RPC_PRESETS.solana.rpcUrl,
  transactionBase64,
  sigVerify = false,
  replaceRecentBlockhash = true,
  commitment = 'processed',
  fetchImpl = globalThis.fetch,
  signal,
} = {}) {
  const cleanTx = String(transactionBase64 || '').trim();
  if (!cleanTx || !/^[A-Za-z0-9+/=]+$/.test(cleanTx)) {
    throw new Error('INVALID_SOLANA_TRANSACTION_BASE64');
  }
  const result = await jsonRpcCall(
    rpcUrl,
    'simulateTransaction',
    [cleanTx, { encoding: 'base64', sigVerify: Boolean(sigVerify), replaceRecentBlockhash: Boolean(replaceRecentBlockhash), commitment }],
    { fetchImpl, signal },
  );
  const val = result?.value || {};
  return Object.freeze({
    schema: 'td613.hma.solana-simulation/v3',
    rpc_url: rpcUrl,
    commitment,
    simulation_succeeded: val.err === null,
    err: val.err ?? null,
    units_consumed: val.unitsConsumed ?? null,
    logs: Object.freeze(Array.isArray(val.logs) ? val.logs : []),
    return_data: val.returnData ?? null,
    slot: result?.context?.slot ?? null,
  });
}

// ---------------------------------------------------------------------------
// RPB-B-10 & RPB-B-12: Solana Broadcast, Generic EVM 9-Stage Receipt Poll,
// EIP-1559 2x-BaseFee + RBF Fee Schedule & ERC-20 Zero-First Guard
// ---------------------------------------------------------------------------
export async function broadcastSignedSolanaTransactionLive({
  rpcUrl = DEFAULT_RPC_PRESETS.solana.rpcUrl,
  signedTransactionBase64,
  skipPreflight = false,
  preflightCommitment = 'confirmed',
  fetchImpl = globalThis.fetch,
  signal,
} = {}) {
  const cleanTx = String(signedTransactionBase64 || '').trim();
  if (!cleanTx || !/^[A-Za-z0-9+/=]+$/.test(cleanTx)) {
    throw new Error('INVALID_SOLANA_SIGNED_TRANSACTION_BASE64');
  }
  const signature = await jsonRpcCall(
    rpcUrl,
    'sendTransaction',
    [cleanTx, { encoding: 'base64', skipPreflight: Boolean(skipPreflight), preflightCommitment }],
    { fetchImpl, signal },
  );
  if (typeof signature !== 'string' || signature.trim().length < 32) {
    throw new Error('INVALID_SOLANA_TX_SIGNATURE');
  }
  return Object.freeze({
    schema: 'td613.hma.solana-broadcast-receipt/v1',
    rpc_url: rpcUrl,
    broadcast_accepted: true,
    signature: signature.trim(),
    broadcast_at_utc: new Date().toISOString(),
    finality: 'UNESTABLISHED',
  });
}

export async function pollEvmBroadcastReceiptLive({
  rpcUrl,
  txHash,
  expectedFrom = null,
  expectedTo = null,
  priorMinedReceipt = null,
  fetchImpl = globalThis.fetch,
} = {}) {
  const cleanHash = String(txHash || '').trim();
  if (!/^0x[0-9a-fA-F]{64}$/.test(cleanHash)) throw new Error('INVALID_EVM_TX_HASH');
  let receipt = null;
  let mempoolTx = null;
  let queryFailed = false;
  let queryError = null;
  try {
    receipt = await jsonRpcCall(rpcUrl, 'eth_getTransactionReceipt', [cleanHash], { fetchImpl });
  } catch (err) {
    queryFailed = true;
    queryError = err?.message || String(err);
  }
  if (!queryFailed && !receipt) {
    try {
      mempoolTx = await jsonRpcCall(rpcUrl, 'eth_getTransactionByHash', [cleanHash], { fetchImpl });
    } catch {
      mempoolTx = null;
    }
  }
  const txDescriptor = {
    transaction_hash: cleanHash,
    owner: expectedFrom,
    token: expectedTo,
  };
  let state = 'SUBMITTED_PENDING';
  let mempoolDisposition = 'NOT_QUERIED';
  let classification = null;
  if (queryFailed) {
    state = 'RECEIPT_UNAVAILABLE';
    mempoolDisposition = 'RPC_QUERY_UNAVAILABLE';
  } else if (!receipt) {
    if (priorMinedReceipt) {
      state = 'RECEIPT_DISAPPEARED_REORG_OR_PROVIDER_DIVERGENCE';
      mempoolDisposition = mempoolTx ? 'MEMPOOL_REAPPEARED_AFTER_REORG' : 'MISSING_AFTER_PRIOR_MINE';
    } else if (mempoolTx && !mempoolTx.blockNumber) {
      state = 'SUBMITTED_PENDING';
      mempoolDisposition = 'MEMPOOL_SEEN_PENDING';
    } else {
      state = 'SUBMITTED_PENDING';
      mempoolDisposition = 'DROPPED_OR_UNKNOWN_PENDING';
    }
  } else {
    classification = classifyApprovalReceipt(txDescriptor, receipt);
    const receiptValid = ['RECEIPT_VALIDATED', 'MINED_REVERTED'].includes(classification.state);
    if (!receiptValid) {
      state = 'RECEIPT_MALFORMED_OR_MISBOUND';
      mempoolDisposition = 'MINED_MALFORMED';
    } else if (receipt.status === '0x0') {
      state = 'MINED_REVERTED';
      mempoolDisposition = 'MINED_REVERTED';
    } else {
      state = 'MINED_CONFIRMED';
      mempoolDisposition = 'MINED_CONFIRMED';
    }
  }
  return Object.freeze({
    schema: 'td613.hma.evm-broadcast-receipt-poll/v1',
    rpc_url: rpcUrl,
    tx_hash: cleanHash,
    state,
    mempool_disposition: mempoolDisposition,
    mempool_tx: mempoolTx ? Object.freeze({
      nonce: mempoolTx.nonce ?? null,
      maxFeePerGas: mempoolTx.maxFeePerGas ?? mempoolTx.gasPrice ?? null,
      blockNumber: mempoolTx.blockNumber ?? null,
    }) : null,
    classification,
    receipt,
    historical_mined_receipt: priorMinedReceipt || null,
    receipt_refresh_re_broadcast_permitted: false,
    query_error: queryError,
    checked_at_utc: new Date().toISOString(),
  });
}

// ---------------------------------------------------------------------------
// RPB-B-0.II / IV / V / VI / XI / XVII / XVIII / XX / XXI:
// Multi-Chain BTC/SOL Broadcast & Status, Chain-ID Guard, NC-3 Quorum Audit,
// Funding/Sink Readiness, ABI Decoder, Time-Dependent Locktime/Timelock
// Analog Analyzer, EIP-7702 Transfer Automation & Funds-Flow Chokepoints
// ---------------------------------------------------------------------------

export async function pollSolanaSignatureStatusLive({
  rpcUrl = DEFAULT_RPC_PRESETS.solana.rpcUrl,
  signature,
  searchTransactionHistory = true,
  fetchImpl = globalThis.fetch,
  signal,
} = {}) {
  const sig = String(signature || '').trim();
  if (!sig || sig.length < 32) throw new Error('INVALID_SOLANA_SIGNATURE');
  let val = null;
  let queryError = null;
  try {
    const res = await jsonRpcCall(rpcUrl, 'getSignatureStatuses', [[sig], { searchTransactionHistory: Boolean(searchTransactionHistory) }], { fetchImpl, signal });
    val = Array.isArray(res?.value) ? res.value[0] : null;
  } catch (err) {
    queryError = err?.message || String(err);
  }
  let state = 'SUBMITTED_PENDING';
  if (queryError) state = 'RECEIPT_UNAVAILABLE';
  else if (!val) state = 'DROPPED_OR_UNKNOWN_PENDING';
  else if (val.err) state = 'MINED_REVERTED';
  else if (val.confirmationStatus === 'finalized') state = 'FINALIZED';
  else if (val.confirmationStatus === 'confirmed') state = 'MINED_CONFIRMED';
  else state = 'PROCESSED_UNCONFIRMED';
  return Object.freeze({
    schema: 'td613.hma.solana-signature-status/v1',
    rpc_url: rpcUrl,
    signature: sig,
    state,
    slot: val?.slot ?? null,
    confirmations: val?.confirmations ?? null,
    confirmation_status: val?.confirmationStatus ?? null,
    err: val?.err ?? null,
    query_error: queryError,
    receipt_refresh_re_broadcast_permitted: false,
    checked_at_utc: new Date().toISOString(),
  });
}

export async function broadcastSignedBtcTransactionLive({
  esploraUrl = DEFAULT_RPC_PRESETS.bitcoin.esploraUrl,
  rawTxHex,
  fetchImpl = globalThis.fetch,
} = {}) {
  const cleanHex = String(rawTxHex || '').trim().replace(/^0x/i, '').toLowerCase();
  if (!/^[0-9a-f]{20,}$/.test(cleanHex) || cleanHex.length % 2 !== 0) {
    throw new Error('INVALID_BTC_RAW_TX_HEX');
  }
  const base = String(esploraUrl || '').replace(/\/+$/, '');
  const resp = await fetchImpl(`${base}/tx`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    redirect: 'error',
    body: cleanHex,
  });
  const txt = (await resp.text()).trim();
  if (!resp.ok || !/^[0-9a-f]{64}$/i.test(txt)) {
    throw new Error(`BTC_BROADCAST_FAILED_${resp.status}:${txt.slice(0, 160)}`);
  }
  return Object.freeze({
    schema: 'td613.hma.btc-broadcast-receipt/v1',
    esplora_url: base,
    broadcast_accepted: true,
    txid: txt.toLowerCase(),
    broadcast_at_utc: new Date().toISOString(),
    finality: 'UNESTABLISHED',
  });
}

export async function pollBtcTransactionStatusLive({
  esploraUrl = DEFAULT_RPC_PRESETS.bitcoin.esploraUrl,
  txid,
  fetchImpl = globalThis.fetch,
} = {}) {
  const cleanTxid = String(txid || '').trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(cleanTxid)) throw new Error('INVALID_BTC_TXID');
  const base = String(esploraUrl || '').replace(/\/+$/, '');
  let statusObj = null;
  let queryError = null;
  try {
    const resp = await fetchImpl(`${base}/tx/${cleanTxid}/status`, { method: 'GET', redirect: 'error' });
    if (resp.status === 404) {
      statusObj = null;
    } else if (!resp.ok) {
      throw new Error(`ESPLORA_HTTP_${resp.status}`);
    } else {
      statusObj = await resp.json();
    }
  } catch (err) {
    queryError = err?.message || String(err);
  }
  let state = 'DROPPED_OR_UNKNOWN_PENDING';
  if (queryError) state = 'RECEIPT_UNAVAILABLE';
  else if (statusObj && statusObj.confirmed === true) state = 'MINED_CONFIRMED';
  else if (statusObj && statusObj.confirmed === false) state = 'MEMPOOL_SEEN_PENDING';
  return Object.freeze({
    schema: 'td613.hma.btc-tx-status/v1',
    esplora_url: base,
    txid: cleanTxid,
    state,
    confirmed: Boolean(statusObj?.confirmed),
    block_height: statusObj?.block_height ?? null,
    block_hash: statusObj?.block_hash ?? null,
    block_time: statusObj?.block_time ?? null,
    query_error: queryError,
    receipt_refresh_re_broadcast_permitted: false,
    checked_at_utc: new Date().toISOString(),
  });
}

export async function verifyRpcChainIdMatch({ rpcUrl, expectedChainId, fetchImpl = globalThis.fetch } = {}) {
  const cidHex = await jsonRpcCall(rpcUrl, 'eth_chainId', [], { fetchImpl });
  const observed = Number(BigInt(cidHex));
  const expected = Number(expectedChainId);
  return Object.freeze({
    schema: 'td613.hma.rpc-chain-id-guard/v1',
    rpc_url: rpcUrl,
    expected_chain_id: expected,
    observed_chain_id: observed,
    matched: observed === expected,
    error_code: observed === expected ? null : 'CHAIN_ID_MISMATCH_BEFORE_SIGN',
  });
}

/**
 * Multi-RPC Provenance-Stratified Quorum Pre-Flight Auditor (RPB-B-0.VI & NC-3):
 * Enforces non-redirecting health, chainId parity, block skew, and NC-3 effective
 * independent channel count m_eff = m - c_shared (Byzantine tolerance 2t < m_eff).
 */
export async function auditRpcQuorumProvenance({
  rpcUrls = [],
  expectedChainId = null,
  maxByzantineFaultsT = 1,
  fetchImpl = globalThis.fetch,
} = {}) {
  const urls = [...new Set((Array.isArray(rpcUrls) ? rpcUrls : []).map((u) => String(u || '').trim()).filter(Boolean))];
  const endpoints = [];
  const rootCounts = new Map();
  const normalizeClient = (raw) => {
    if (typeof raw !== 'string' || !raw.trim()) return null;
    const lc = raw.trim().toLowerCase();
    for (const fam of ['geth', 'reth', 'nethermind', 'besu', 'erigon', 'nimbus']) {
      if (lc === fam || lc.startsWith(`${fam}/`) || lc.startsWith(`${fam}-`) || lc.includes(fam)) return fam;
    }
    return lc.split(/[\/\s-]/)[0] || null;
  };
  for (const u of urls) {
    const hostId = inferUpstreamSourceId(u);
    // Group common hosted provider aliases by root domain (last 2 labels)
    const parts = hostId.split(':')[0].split('.');
    const upstreamRoot = parts.length >= 2 ? parts.slice(-2).join('.') : hostId;
    const t0 = Date.now();
    let ok = false;
    let chainId = null;
    let blockNumber = null;
    let clientVersion = null;
    let clientFamily = null;
    let error = null;
    try {
      const [cidHex, bnHex, rawClient] = await Promise.all([
        jsonRpcCall(u, 'eth_chainId', [], { fetchImpl }),
        jsonRpcCall(u, 'eth_blockNumber', [], { fetchImpl }),
        jsonRpcCall(u, 'web3_clientVersion', [], { fetchImpl }).catch(() => null),
      ]);
      chainId = Number(BigInt(cidHex));
      blockNumber = Number(BigInt(bnHex));
      clientVersion = typeof rawClient === 'string' && rawClient.trim() ? rawClient.trim() : null;
      clientFamily = normalizeClient(clientVersion);
      ok = expectedChainId === null || expectedChainId === undefined || chainId === Number(expectedChainId);
      if (!ok) error = `CHAIN_ID_MISMATCH(${chainId}!=${expectedChainId})`;
    } catch (err) {
      error = err?.message || String(err);
    }
    if (ok) rootCounts.set(upstreamRoot, (rootCounts.get(upstreamRoot) || 0) + 1);
    endpoints.push(Object.freeze({
      rpc_url: u,
      upstream_root: upstreamRoot,
      ok,
      chain_id: chainId,
      block_number: blockNumber,
      client_version: clientVersion,
      client_family: clientFamily,
      latency_ms: Date.now() - t0,
      error,
    }));
  }
  const healthy = endpoints.filter((e) => e.ok);
  const m = healthy.length;
  const distinctRoots = rootCounts.size;
  const cShared = Math.max(0, m - distinctRoots);
  const mEff = m - cShared;
  const blocks = healthy.map((e) => e.block_number).filter((n) => typeof n === 'number');
  const blockSkew = blocks.length >= 2 ? Math.max(...blocks) - Math.min(...blocks) : 0;
  const nc3Audit = evaluateNc3ProvenanceQuotientTriple(m, cShared, Number(maxByzantineFaultsT));
  const nc3Safe = nc3Audit.provenance_quotient_safe;

  const clientVersionUnverifiedCount = healthy.filter((e) => !e.client_family).length;
  const nc12Observations = healthy.map((e, idx) => ({
    rpc_url: e.rpc_url,
    upstream_root: e.upstream_root,
    inferred_backend_cluster: e.upstream_root,
    client_family: e.client_family || `unreported_client_${idx}`,
  }));
  const nc12Audit = evaluateLiveNc12EmpiricalRpcCorrelation({ observations: nc12Observations });
  const observedClients = healthy.map((e) => e.client_family).filter(Boolean);
  const clientMonocultureDetected = observedClients.length >= 2
    && observedClients.length === healthy.length
    && new Set(observedClients).size === 1;
  const q3Safe = Boolean(nc12Audit.correlated_quorum_safe);

  return Object.freeze({
    schema: 'td613.hma.rpc-quorum-provenance-audit/v1',
    total_probed: urls.length,
    healthy_m: m,
    distinct_upstream_roots_m_eff: mEff,
    shared_upstream_alias_count_c_shared: cShared,
    max_byzantine_faults_t: Number(maxByzantineFaultsT),
    nc3_byzantine_threshold_satisfied: nc3Safe,
    nc3_live_audit: nc3Audit,
    nc12_live_q3_audit: nc12Audit,
    q3_byzantine_masking_satisfied: q3Safe,
    client_monoculture_detected: clientMonocultureDetected,
    client_version_unverified_count: clientVersionUnverifiedCount,
    q3_flight_ready: q3Safe && blockSkew <= 5 && clientVersionUnverifiedCount === 0,
    dual_independent_flight_ready: mEff >= 2 && blockSkew <= 5,
    block_skew: blockSkew,
    endpoints: Object.freeze(endpoints),
  });
}

export function evaluateFlightFundingAndSinkReadiness({
  balanceWei = '0',
  estimatedGas = '65000',
  maxFeePerGasWei = '20000000000',
  sinkAddress = '',
  sinkCodeHex = '0x',
  minTxCount = 4,
} = {}) {
  const bal = BigInt(balanceWei ?? 0n);
  const gas = BigInt(estimatedGas ?? 65000n);
  const fee = BigInt(maxFeePerGasWei ?? 0n);
  const requiredWei = gas * fee * BigInt(Math.max(1, Number(minTxCount)));
  const cleanSink = String(sinkAddress || '').trim();
  const sinkSyntaxValid = /^0x[0-9a-fA-F]{40}$/.test(cleanSink);
  const isZeroSink = /^0x0{40}$/i.test(cleanSink);
  let sinkChecksumValid = false;
  if (sinkSyntaxValid && !isZeroSink) {
    const eip55 = toEip55Address(Buffer.from(cleanSink.slice(2), 'hex'));
    sinkChecksumValid = cleanSink === eip55 || cleanSink === cleanSink.toLowerCase();
  }
  const cleanCode = String(sinkCodeHex || '0x').replace(/^0x/i, '').toLowerCase();
  const sinkIsContract = Boolean(cleanCode && cleanCode !== '0');
  const flags = [];
  if (bal < requiredWei) flags.push('INSUFFICIENT_NATIVE_GAS_FOR_FLIGHT_BUDGET');
  if (!sinkSyntaxValid || isZeroSink) flags.push('INVALID_OR_ZERO_SINK_ADDRESS');
  else if (!sinkChecksumValid) flags.push('SINK_EIP55_CHECKSUM_MISMATCH');
  if (sinkIsContract) flags.push('SINK_IS_SMART_CONTRACT_VERIFY_RECEIVE_OR_FALLBACK');
  return Object.freeze({
    schema: 'td613.hma.flight-funding-sink-readiness/v1',
    balance_wei: bal.toString(),
    required_min_wei: requiredWei.toString(),
    min_tx_count: Number(minTxCount),
    gas_sufficient: bal >= requiredWei,
    sink_valid: sinkSyntaxValid && !isZeroSink && sinkChecksumValid,
    sink_is_contract: sinkIsContract,
    flags: Object.freeze(flags),
    ready: bal >= requiredWei && sinkSyntaxValid && !isZeroSink && sinkChecksumValid,
  });
}

export function decodeEvmCalldataAbi(calldataHex) {
  const clean = String(calldataHex || '').trim().replace(/^0x/i, '').toLowerCase();
  if (clean.length < 8 || !/^[0-9a-f]+$/.test(clean)) {
    return Object.freeze({ schema: 'td613.hma.abi-calldata-decode/v1', valid: false, selector: null, signature: null, words: Object.freeze([]) });
  }
  const sel = clean.slice(0, 8);
  const signature = KNOWN_EVM_SELECTORS[sel] || null;
  const body = clean.slice(8);
  const words = [];
  for (let i = 0; i + 64 <= body.length && words.length < 16; i += 64) {
    const w = body.slice(i, i + 64);
    words.push(Object.freeze({
      word_index: words.length,
      raw_hex: `0x${w}`,
      as_uint256: BigInt(`0x${w}`).toString(),
      as_address_candidate: /^0{24}[0-9a-f]{40}$/.test(w) ? toEip55Address(Buffer.from(w.slice(24), 'hex')) : null,
    }));
  }
  const category = !signature ? 'UNKNOWN_SELECTOR'
    : /schedule|executeTransaction|queueTransaction|Timestamp|MinDelay|OperationReady|OperationPending|release|unlock|cliff|vested|lockUntil|deadline|expiration/i.test(signature) ? 'TIMELOCK_OR_TIME_DEPENDENT'
    : /borrow|flashLoan|supply|repay|liquidation|mintToTreasury/i.test(signature) ? 'DEFI_LEVERAGED_LENDING_OR_MINT'
    : /permit|approve|Allowance/i.test(signature) ? 'ALLOWANCE_OR_PERMIT'
    : /transfer|withdraw|deposit|claim|mint|burn/i.test(signature) ? 'ASSET_TRANSFER_OR_MINT_BURN'
    : /multicall|aggregate|execTransaction|handleOps|validateUserOp/i.test(signature) ? 'TRANSFER_AUTOMATION_OR_BATCH'
    : 'GOVERNANCE_OR_METADATA';
  return Object.freeze({
    schema: 'td613.hma.abi-calldata-decode/v1',
    valid: true,
    selector: `0x${sel}`,
    signature,
    category,
    word_count: words.length,
    words: Object.freeze(words),
  });
}

/**
 * Time-Dependent Contract & Pending Transaction Cross-Chain Analog Analyzer (RPB-B-0.XVII):
 * Formally contrasts Bitcoin UTXO nLockTime/CLTV/CSV opacity-until-maturity against
 * EVM state-dependent timelocks, vesting cliffs, deadlines, and mempool pending transactions.
 */
export function analyzeTimeDependentContractAndPendingTx({
  bytecodeAnalysis = null,
  pendingTx = null,
  btcLocktimeSignals = null,
  currentTimestamp = Math.floor(Date.now() / 1000),
  currentBlock = null,
} = {}) {
  const evmFindings = [];
  const flags = bytecodeAnalysis?.opcode_flags || {};
  if (flags.uses_timestamp_0x42) evmFindings.push('OPCODE_TIMESTAMP_0x42_PRESENT');
  if (flags.uses_block_number_0x43) evmFindings.push('OPCODE_NUMBER_0x43_PRESENT');
  const timelockSelectors = (bytecodeAnalysis?.known_selectors || [])
    .filter((s) => /schedule|queueTransaction|Timestamp|MinDelay|OperationReady|OperationPending|release|unlock|cliff|vested|lockUntil|deadline|expiration/i.test(s.signature));
  if (timelockSelectors.length) {
    evmFindings.push(`TIMELOCK_ABI_SELECTORS(${timelockSelectors.map((s) => s.signature).join(',')})`);
  }
  let pendingDecode = null;
  if (pendingTx && pendingTx.input && pendingTx.input !== '0x') {
    pendingDecode = decodeEvmCalldataAbi(pendingTx.input);
    evmFindings.push(`PENDING_MEMPOOL_CALL(${pendingDecode.signature || pendingDecode.selector})`);
  }
  const btcSignals = Array.isArray(btcLocktimeSignals?.signals) ? btcLocktimeSignals.signals : [];
  return Object.freeze({
    schema: 'td613.hma.time-dependent-contract-analog/v1',
    current_timestamp: currentTimestamp,
    current_block: currentBlock,
    evm_time_dependent_detected: evmFindings.length > 0,
    evm_findings: Object.freeze(evmFindings),
    evm_timelock_selectors: Object.freeze(timelockSelectors),
    pending_tx_abi_decode: pendingDecode,
    btc_locktime_signal_count: btcSignals.length,
    funds_dependency_asymmetry: Object.freeze({
      btc_class: 'BTC_UTXO_LOCKTIME_OPAQUE_UNTIL_MATURITY',
      evm_class: 'EVM_STATE_DEPENDENT_PRE_EXECUTION_VISIBLE',
      formal_distinction: 'Bitcoin nLockTime/CLTV/CSV holds unbroadcast or non-final UTXO spends invisible/unspendable until locktime block or timestamp matures, whereas EVM contract balances, allowances, queued timelocks, and cross-account cascades remain inspectable via storage/ABI/pending-tx state prior to execution.',
    }),
  });
}

export function classifyTransferAutomationSurface({
  bytecodeAnalysis = null,
  cascadeSignals = null,
  pendingNonceGap = 0,
} = {}) {
  const vectors = [];
  if (bytecodeAnalysis?.eip7702_delegate_target) {
    vectors.push(`EIP7702_EOA_DELEGATION(${bytecodeAnalysis.eip7702_delegate_target})`);
  }
  const knownSels = Array.isArray(bytecodeAnalysis?.known_selectors)
    ? bytecodeAnalysis.known_selectors
    : (Array.isArray(bytecodeAnalysis?.known_selectors_detected) ? bytecodeAnalysis.known_selectors_detected : []);
  const unknownSels = Array.isArray(bytecodeAnalysis?.unknown_selectors) ? bytecodeAnalysis.unknown_selectors : [];
  const sels = knownSels.map((s) => (typeof s === 'string' ? s : s.signature));
  const totalSelectors = knownSels.length + unknownSels.length;
  const op = bytecodeAnalysis?.opcode_flags || {};
  const isContractSurface = bytecodeAnalysis?.is_contract !== false;

  if (isContractSurface && op.uses_tx_origin_0x32 && !op.uses_sstore_0x55 && totalSelectors === 0) {
    vectors.push('STATELESS_TX_ORIGIN_FALLBACK_SWEEPER');
  } else if (op.uses_tx_origin_0x32) {
    vectors.push('TX_ORIGIN_HONEYPOT_OR_RELAYER_GATE');
  }
  if (isContractSurface && op.uses_coinbase_0x41 && (op.uses_tx_origin_0x32 || totalSelectors === 0 || unknownSels.length > 0)) {
    vectors.push('MEV_BUILDER_COINBASE_BRIBE_SWEEPER');
  }
  if (isContractSurface && (op.uses_tload_0x5c || op.uses_tstore_0x5d) && !op.uses_sstore_0x55) {
    vectors.push('EIP1153_TRANSIENT_STORAGE_STATELESS_SWEEPER');
  }
  if (isContractSurface && op.uses_chainid_0x46 && (unknownSels.length > 0 || op.uses_tx_origin_0x32)) {
    vectors.push('CROSS_CHAIN_EIP7702_CHAINID_AWARE_DELEGATE');
  }
  if ((op.uses_block_number_0x43 || op.uses_timestamp_0x42) && unknownSels.length > 0) {
    vectors.push('BLOCK_OR_TIME_GATED_CUSTOM_DELEGATE');
  }
  if (op.uses_sstore_0x55 && sels.some((s) => /owner\(\)|transferOwnership/i.test(String(s))) && unknownSels.length >= 4) {
    vectors.push('STATEFUL_OBFUSCATED_OWNER_SWEEPER');
  }
  if (isContractSurface && op.uses_sstore_0x55 && sels.some((s) => /destination\(\)|initialize\(address\)/i.test(String(s))) && totalSelectors <= 6) {
    vectors.push('INITIALIZABLE_DESTINATION_FORWARDER_DELEGATE');
  }
  if (sels.some((s) => /execute\(bytes32,bytes\)/i.test(String(s)))) {
    vectors.push('ERC7579_MODULAR_SMART_ACCOUNT_EXEC');
  }
  if (sels.some((s) => /multicall|aggregate3/i.test(String(s)))) vectors.push('MULTICALL_ATOMIC_SWEEP_SURFACE');
  if (sels.some((s) => /handleOps|validateUserOp/i.test(String(s)))) vectors.push('ERC4337_ACCOUNT_ABSTRACTION_RELAY');
  if (sels.some((s) => /permitTransferFrom|permit\(address,\(\(/i.test(String(s)))) vectors.push('PERMIT2_DELEGATED_TRANSFER_SURFACE');
  if ((cascadeSignals?.signal_count || 0) > 0) vectors.push('MULTI_ACCOUNT_CASCADE_LOG_CORRELATION');
  if (Number(pendingNonceGap || 0) > 0) vectors.push(`PENDING_NONCE_RACE_GAP(${pendingNonceGap})`);

  const isStatelessFallbackSweeper = vectors.includes('STATELESS_TX_ORIGIN_FALLBACK_SWEEPER');
  const hasElevatedDelegateTrap = vectors.includes('TX_ORIGIN_HONEYPOT_OR_RELAYER_GATE')
    || vectors.includes('MEV_BUILDER_COINBASE_BRIBE_SWEEPER')
    || vectors.includes('EIP1153_TRANSIENT_STORAGE_STATELESS_SWEEPER')
    || vectors.includes('INITIALIZABLE_DESTINATION_FORWARDER_DELEGATE')
    || vectors.includes('BLOCK_OR_TIME_GATED_CUSTOM_DELEGATE')
    || vectors.includes('STATEFUL_OBFUSCATED_OWNER_SWEEPER');
  const riskTier = bytecodeAnalysis?.eip7702_delegate_target
    ? 'CRITICAL_DELEGATED_EOA'
    : (isStatelessFallbackSweeper
      ? 'CRITICAL_STATELESS_FALLBACK_SWEEPER'
      : ((vectors.length >= 2 || hasElevatedDelegateTrap)
        ? 'ELEVATED_AUTOMATION'
        : (vectors.length === 1 ? 'MODERATE' : 'BASELINE')));

  return Object.freeze({
    schema: 'td613.hma.transfer-automation-surface/v1',
    automation_detected: vectors.length > 0,
    vectors: Object.freeze(vectors),
    risk_tier: riskTier,
  });
}

/**
 * Funds-Flow Topology, Tarjan SCC Whirlpool/Slush Cycles, Cutoff-Straddling Flows,
 * Same-Tx / Post-Cutoff Minting, Aave-Class Signals & Graph Chokepoint Analyzer (RPB-B-0.XVIII):
 */
export function analyzeFundsFlowTopologyAndChokepoints({
  histories = [],
  matrix = null,
  cutoffBlock = null,
  cutoffTimestamp = null,
} = {}) {
  const ZERO_ADDR = '0x0000000000000000000000000000000000000000';
  const AAVE_OR_LENDING_EVENT_KEYWORDS = /borrow|flashloan|supply|repay|liquidation|minttotreasury|reserve/i;
  const directedAdj = new Map();
  const undirectedAdj = new Map();
  const addNode = (n) => {
    if (!directedAdj.has(n)) directedAdj.set(n, new Set());
    if (!undirectedAdj.has(n)) undirectedAdj.set(n, new Set());
  };
  const transferEvents = [];
  const mintEvents = [];
  const aaveSignals = [];

  for (const h of (histories || [])) {
    for (const ev of (h?.events || [])) {
      const kind = String(ev.kind || '');
      if (AAVE_OR_LENDING_EVENT_KEYWORDS.test(kind) || AAVE_OR_LENDING_EVENT_KEYWORDS.test(String(ev.signature || ''))) {
        aaveSignals.push(Object.freeze({
          chain_id: `evm:${h.chain_id}`,
          kind,
          token: ev.token || ev.address || '',
          block_number: ev.block_number ?? null,
          transaction_hash: ev.transaction_hash || null,
        }));
      }
      if (kind.toLowerCase().startsWith('approval')) continue;
      const from = String(ev.from || ev.owner || '').toLowerCase();
      const to = String(ev.to || ev.counterparty || '').toLowerCase();
      const bNum = ev.block_number !== undefined && ev.block_number !== null ? Number(BigInt(ev.block_number)) : null;
      const tsNum = ev.block_timestamp !== undefined && ev.block_timestamp !== null ? Number(ev.block_timestamp) : null;
      const norm = {
        chain_id: `evm:${h.chain_id}`,
        from,
        to,
        token: String(ev.token || ev.address || '').toLowerCase(),
        amount_raw: ev.amount_raw ?? null,
        block_number: bNum,
        block_timestamp: tsNum,
        transaction_hash: ev.transaction_hash || null,
        transaction_index: ev.transaction_index ?? null,
      };
      transferEvents.push(norm);
      if (from === ZERO_ADDR && to && to !== ZERO_ADDR) {
        mintEvents.push(norm);
      } else if (from && to && from !== ZERO_ADDR && to !== ZERO_ADDR && from !== to) {
        addNode(from);
        addNode(to);
        directedAdj.get(from).add(to);
        undirectedAdj.get(from).add(to);
        undirectedAdj.get(to).add(from);
      }
    }
  }

  // 1. Tarjan Strongly Connected Components (Whirlpool / Slush Cycles with |SCC| >= 2)
  let indexCounter = 0;
  const stack = [];
  const onStack = new Set();
  const indices = new Map();
  const lowlink = new Map();
  const whirlpoolCycles = [];
  const strongConnect = (v) => {
    indices.set(v, indexCounter);
    lowlink.set(v, indexCounter);
    indexCounter += 1;
    stack.push(v);
    onStack.add(v);
    for (const w of (directedAdj.get(v) || [])) {
      if (!indices.has(w)) {
        strongConnect(w);
        lowlink.set(v, Math.min(lowlink.get(v), lowlink.get(w)));
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v), indices.get(w)));
      }
    }
    if (lowlink.get(v) === indices.get(v)) {
      const comp = [];
      while (true) {
        const w = stack.pop();
        onStack.delete(w);
        comp.push(w);
        if (w === v) break;
      }
      if (comp.length >= 2) {
        whirlpoolCycles.push(Object.freeze({
          kind: 'WHIRLPOOL_SLUSH_CYCLE_SCC',
          cycle_size: comp.length,
          nodes: Object.freeze(comp.sort()),
        }));
      }
    }
  };
  for (const v of directedAdj.keys()) {
    if (!indices.has(v)) strongConnect(v);
  }
  const cycleNodeSet = new Set(whirlpoolCycles.flatMap((c) => c.nodes));

  // 2. Cutoff-Crossing Flows & Post-Cutoff / Same-Tx Mint Correlations
  const postCutoffFlows = [];
  const mintCorrelations = [];
  const isPostCutoff = (ev) => {
    if (cutoffBlock !== null && cutoffBlock !== undefined && ev.block_number !== null) {
      return ev.block_number > Number(cutoffBlock);
    }
    if (cutoffTimestamp !== null && cutoffTimestamp !== undefined && ev.block_timestamp !== null) {
      return ev.block_timestamp > Number(cutoffTimestamp);
    }
    return false;
  };
  for (const ev of transferEvents) {
    if (isPostCutoff(ev)) {
      postCutoffFlows.push(Object.freeze({
        kind: 'POST_CUTOFF_FLOW',
        ...ev,
        involves_whirlpool_cycle_node: cycleNodeSet.has(ev.from) || cycleNodeSet.has(ev.to),
      }));
    }
  }
  for (const m of mintEvents) {
    const matchedTransfers = transferEvents.filter((t) => t !== m && (
      (t.transaction_hash && m.transaction_hash && t.transaction_hash === m.transaction_hash)
      || (t.block_number !== null && m.block_number !== null && Math.abs(m.block_number - t.block_number) <= 2 && (cycleNodeSet.has(t.from) || cycleNodeSet.has(t.to) || t.to === m.to))
    ));
    if (matchedTransfers.length > 0 || isPostCutoff(m)) {
      mintCorrelations.push(Object.freeze({
        kind: 'POST_CUTOFF_OR_SAME_TX_MINT_CORRELATION',
        mint_tx: m.transaction_hash,
        mint_block: m.block_number,
        mint_recipient: m.to,
        token: m.token,
        amount_raw: m.amount_raw,
        same_tx_transfer_count: matchedTransfers.filter((t) => t.transaction_hash && t.transaction_hash === m.transaction_hash).length,
        adjacent_block_transfer_count: matchedTransfers.length,
        post_cutoff: isPostCutoff(m),
      }));
    }
  }

  // 3. Undirected Graph Articulation Points (Chokepoints whose revocation/isolation severs flow components)
  let artTimer = 0;
  const disc = new Map();
  const low = new Map();
  const parent = new Map();
  const articulationNodes = new Set();
  const dfsArt = (u) => {
    let children = 0;
    disc.set(u, artTimer);
    low.set(u, artTimer);
    artTimer += 1;
    for (const v of (undirectedAdj.get(u) || [])) {
      if (!disc.has(v)) {
        children += 1;
        parent.set(v, u);
        dfsArt(v);
        low.set(u, Math.min(low.get(u), low.get(v)));
        if (!parent.has(u) && children > 1) articulationNodes.add(u);
        if (parent.has(u) && low.get(v) >= disc.get(u)) articulationNodes.add(u);
      } else if (v !== parent.get(u)) {
        low.set(u, Math.min(low.get(u), disc.get(v)));
      }
    }
  };
  for (const u of undirectedAdj.keys()) {
    if (!disc.has(u)) dfsArt(u);
  }
  const derivedSet = new Set((matrix?.identifiers || []).filter((x) => x.family === 'EVM').map((x) => String(x.address || '').toLowerCase()));
  const chokepoints = [...articulationNodes].sort().map((node) => Object.freeze({
    kind: 'FLOW_CHOKEPOINT_ARTICULATION_NODE',
    address: node,
    degree: (undirectedAdj.get(node)?.size || 0),
    is_derived_wallet_address: derivedSet.has(node),
  }));

  return Object.freeze({
    schema: 'td613.hma.funds-flow-topology-chokepoints/v1',
    node_count: directedAdj.size,
    transfer_event_count: transferEvents.length,
    whirlpool_slush_cycles: Object.freeze(whirlpoolCycles),
    post_cutoff_flows: Object.freeze(postCutoffFlows),
    post_cutoff_or_same_tx_mints: Object.freeze(mintCorrelations),
    aave_or_leveraged_lending_signals: Object.freeze(aaveSignals),
    chokepoint_articulation_nodes: Object.freeze(chokepoints),
    evidence_class: EVIDENCE_CLASSES.INFERRED_RELATIONSHIP,
    claim_ceiling: 'Graph SCC cycles, cutoff crossings, mint correlations, and articulation chokepoints are structural observations over retrieved public logs only and never establish intent, causation, or legal attribution.',
  });
}

export function computeEip1559SafeFeeSchedule({
  baseFeeWei,
  maxPriorityFeeWei = '1500000000',
  rbfBumpPct = 0,
} = {}) {
  const base = BigInt(baseFeeWei ?? 0n);
  const prio = BigInt(maxPriorityFeeWei ?? 0n);
  if (base < 0n || prio < 0n) throw new RangeError('NEGATIVE_FEE_WEI_FORBIDDEN');
  // Standard resilient EIP-1559 headroom: 2 * baseFee + maxPriorityFee
  let safeMaxFee = (base * 2n) + prio;
  let safePrio = prio;
  const bump = Number(rbfBumpPct || 0);
  if (bump > 0) {
    if (bump < 10) throw new RangeError('RBF_BUMP_BELOW_10_PCT_NODE_FLOOR');
    const num = BigInt(100 + Math.ceil(bump));
    safeMaxFee = ((safeMaxFee * num) + 99n) / 100n;
    safePrio = ((safePrio * num) + 99n) / 100n;
  }
  return Object.freeze({
    schema: 'td613.hma.eip1559-fee-schedule/v1',
    base_fee_wei: base.toString(),
    max_priority_fee_per_gas_wei: safePrio.toString(),
    max_fee_per_gas_wei: safeMaxFee.toString(),
    rbf_bump_pct_applied: bump,
    headroom_formula: bump > 0 ? `ceil((2*baseFee + prio) * (1 + ${Math.ceil(bump)}/100))` : '2*baseFee + prio',
  });
}

const KNOWN_ZERO_FIRST_ERC20_SYMBOLS = new Set(['USDT', 'USD₮', 'KNC', 'BNB']);

export function evaluateZeroFirstAllowanceRequirement({
  currentAllowance = '0',
  targetAllowance = '0',
  tokenSymbol = '',
  requireZeroFirst = false,
} = {}) {
  const cur = BigInt(currentAllowance ?? 0n);
  const tgt = BigInt(targetAllowance ?? 0n);
  const sym = String(tokenSymbol || '').trim().toUpperCase();
  const tokenRequiresZeroFirst = Boolean(requireZeroFirst) || KNOWN_ZERO_FIRST_ERC20_SYMBOLS.has(sym);
  const zeroFirstTriggered = tokenRequiresZeroFirst && cur > 0n && tgt > 0n;
  return Object.freeze({
    schema: 'td613.hma.erc20-zero-first-guard/v1',
    token_symbol: sym || null,
    current_allowance: cur.toString(),
    target_allowance: tgt.toString(),
    zero_first_required: zeroFirstTriggered,
    classification: zeroFirstTriggered ? 'ZERO_FIRST_REQUIRED_BEFORE_INCREASE' : 'DIRECT_APPROVAL_PERMITTED',
    recommended_steps: Object.freeze(
      zeroFirstTriggered
        ? ['1. Execute approve(spender, 0) and verify mined post-state allowance === 0', `2. Execute approve(spender, ${tgt.toString()}) and verify mined post-state`]
        : [`1. Execute approve(spender, ${tgt.toString()}) directly`],
    ),
  });
}

/**
 * Shared receipt classification & retry-safe observation merger (single source of truth for
 * both Node OS Daemon Bridge and Standalone Browser Engine).
 */
export function classifyApprovalReceipt(tx, receipt) {
  if (receipt === null) return { state: 'SUBMITTED_PENDING', reason: 'RECEIPT_NOT_RETURNED' };
  if (!receipt || typeof receipt !== 'object') return { state: 'RECEIPT_MALFORMED_OR_MISBOUND', reason: 'RECEIPT_NOT_OBJECT' };
  const hex64 = /^0x[0-9a-fA-F]{64}$/;
  const hexBlock = /^0x(?:0|[1-9a-fA-F][0-9a-fA-F]*)$/;
  if (!hex64.test(receipt.transactionHash || '') || receipt.transactionHash.toLowerCase() !== String(tx.transaction_hash || '').toLowerCase()) {
    return { state: 'RECEIPT_MALFORMED_OR_MISBOUND', reason: 'TRANSACTION_HASH_MISMATCH' };
  }
  if (!hex64.test(receipt.blockHash || '') || !hexBlock.test(receipt.blockNumber || '')) {
    return { state: 'RECEIPT_MALFORMED_OR_MISBOUND', reason: 'BLOCK_IDENTITY_MALFORMED' };
  }
  if (!['0x0', '0x1'].includes(receipt.status)) {
    return { state: 'RECEIPT_MALFORMED_OR_MISBOUND', reason: 'STATUS_MALFORMED' };
  }
  if (tx.owner && (!receipt.from || receipt.from.toLowerCase() !== String(tx.owner).toLowerCase())) {
    return { state: 'RECEIPT_MALFORMED_OR_MISBOUND', reason: 'OWNER_MISMATCH_OR_MISSING' };
  }
  if (tx.token && (!receipt.to || receipt.to.toLowerCase() !== String(tx.token).toLowerCase())) {
    return { state: 'RECEIPT_MALFORMED_OR_MISBOUND', reason: 'TARGET_MISMATCH_OR_MISSING' };
  }
  return receipt.status === '0x0'
    ? { state: 'MINED_REVERTED', reason: 'RECEIPT_STATUS_ZERO' }
    : { state: 'RECEIPT_VALIDATED', reason: 'RECEIPT_STATUS_ONE' };
}

export function retainAcquisition(previous, current) {
  if (!previous) return current;
  const mergeFamily = (oldFamily, newFamily) => {
    if (!oldFamily) return newFamily;
    if (!newFamily) return oldFamily;
    if ((oldFamily.rpc_url || oldFamily.esplora_url) !== (newFamily.rpc_url || newFamily.esplora_url) || oldFamily.chain_id !== newFamily.chain_id) {
      return { ...newFamily, superseded_observations: [oldFamily] };
    }
    const oldRows = new Map((oldFamily.rows || []).map((r) => [r.address, r]));
    const rows = (newFamily.rows || []).map((row) => {
      const prior = oldRows.get(row.address);
      oldRows.delete(row.address);
      if (!prior) return row;
      const oldHistory = prior.observation_history || [{ at: prior.observed_at || null, source: oldFamily.rpc_url || oldFamily.esplora_url || null, record: { ...prior, observation_history: undefined } }];
      const observation_history = [...oldHistory, { at: new Date().toISOString(), source: newFamily.rpc_url || newFamily.esplora_url || null, record: row }];
      return row.error && !prior.error
        ? { ...prior, latest_attempt_error: row.error, observation_history, retained_prior_success: true }
        : { ...row, observation_history, retained_prior_success: false };
    });
    return {
      ...newFamily,
      rows,
      scanned_count: rows.length,
      active_count: rows.filter((r) => r.active).length,
      superseded_observations: [...(oldFamily.superseded_observations || []), ...(newFamily.superseded_observations || []), ...oldRows.values()],
    };
  };
  const oldEvm = new Map((previous.evm_harvests || []).map((x) => [`${x.chain_id}:${x.rpc_url}`, x]));
  const evm_harvests = (current.evm_harvests || []).map((x) => {
    const key = `${x.chain_id}:${x.rpc_url}`;
    const old = oldEvm.get(key);
    oldEvm.delete(key);
    return mergeFamily(old, x);
  });
  return {
    ...current,
    evm_harvests,
    superseded_evm_observations: [...(previous.superseded_evm_observations || []), ...oldEvm.values()],
    btc_harvest: mergeFamily(previous.btc_harvest, current.btc_harvest),
    sol_harvest: mergeFamily(previous.sol_harvest, current.sol_harvest),
  };
}

/**
 * Bitcoin Locktime / Sequence / Script Forensic Analyzer
 * Inspects already-retrieved Esplora transaction records for nLockTime, RBF/relative CSV
 * sequences, mempool unconfirmed states, and CLTV/CSV script opcode markers.
 */
export function analyzeBitcoinLocktimeSignals(btcHarvest) {
  const signals = [];
  for (const row of (btcHarvest?.rows || [])) {
    for (const tx of (row.transactions || [])) {
      const reasons = [];
      const locktime = Number(tx?.locktime ?? 0);
      const vins = Array.isArray(tx?.vin) ? tx.vin : [];
      const hasLocktimeEnabledInput = vins.length === 0 || vins.some((v) => v?.sequence === undefined || Number(v.sequence) < 0xffffffff);
      if (Number.isFinite(locktime) && locktime > 0 && hasLocktimeEnabledInput) {
        reasons.push(locktime < 500_000_000 ? `BLOCK_HEIGHT_LOCKTIME(${locktime})` : `UNIX_TIMESTAMP_LOCKTIME(${locktime})`);
      }
      const nonFinalVins = vins.filter((v) => v?.sequence !== undefined && Number(v.sequence) < 0xfffffffe);
      if (nonFinalVins.length > 0) {
        reasons.push(`RBF_OR_RELATIVE_TIMELOCK(sequence=${nonFinalVins[0].sequence})`);
      }
      const scriptAsmCorpus = vins
        .flatMap((v) => [
          v?.scriptsig_asm,
          v?.inner_redeemscript_asm,
          v?.inner_witnessscript_asm,
          ...(Array.isArray(v?.witness) ? v.witness.filter((w) => typeof w === 'string' && /op_/i.test(w)) : []),
        ])
        .concat((tx?.vout || []).map((o) => o?.scriptpubkey_asm))
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (/(?:^|[^a-z0-9_])(?:op_checklocktimeverify|op_checksequenceverify|op_cltv|op_csv)(?:$|[^a-z0-9_])/.test(scriptAsmCorpus)) {
        reasons.push('TIMELOCK_OPCODE_MARKER');
      }
      const nonStandardScripts = [];
      const isStandardPushToken = (tok) => /^op_(?:0|1negate|pushdata[124]|(?:1[0-6]|[1-9])|pushnum_(?:neg1|1[0-6]|[1-9])|pushbytes_(?:7[0-5]|[1-6]\d|[1-9]))$/.test(tok);
      const isStandardMultisigAsm = (asm) => /(?:^|\s)op_(?:pushnum_(?:[1-3])|[1-3])\s+(?:op_pushbytes_(?:33|65)\s+[0-9a-f]+\s+){1,3}op_(?:pushnum_(?:[1-3])|[1-3])\s+op_checkmultisig$/.test(asm.trim());
      for (const v of vins) {
        if (v?.is_coinbase) continue;
        const sigAsm = String(v?.scriptsig_asm || '').trim();
        const sigLower = sigAsm.toLowerCase();
        const tokens = sigLower ? sigLower.split(/\s+/).filter(Boolean) : [];
        const prevType = String(v?.prevout?.scriptpubkey_type || '').toLowerCase();
        const redeemAsm = String(v?.inner_redeemscript_asm || '').toLowerCase().trim();
        const witnessAsm = String(v?.inner_witnessscript_asm || '').toLowerCase().trim();
        const witnessScriptItems = Array.isArray(v?.witness)
          ? v.witness.filter((w) => typeof w === 'string' && /op_/i.test(w)).map((w) => w.toLowerCase())
          : [];
        const embeddedParts = [
          redeemAsm && !isStandardMultisigAsm(redeemAsm) ? redeemAsm : '',
          witnessAsm && !isStandardMultisigAsm(witnessAsm) ? witnessAsm : '',
          ...witnessScriptItems,
        ].filter(Boolean);
        const embeddedAsm = embeddedParts.join(' ');
        const hasNonPushOpcode = tokens.some((tok) => tok.startsWith('op_') && !isStandardPushToken(tok));
        const hasCustomScriptMarkers = /(?:^|[^a-z0-9_])(?:op_return|op_if|op_notif|op_else|op_endif|op_nop\d*|op_cat|op_split|op_codeseparator|op_checksigverify|op_checksigadd|op_sha256|op_hash160|op_hash256|op_ripemd160|op_add|op_sub|op_equal|op_equalverify|op_verify|op_checklocktimeverify|op_checksequenceverify)(?:$|[^a-z0-9_])/.test(`${sigLower} ${embeddedAsm}`)
          || (/op_checkmultisig(?:verify)?/.test(embeddedAsm));
        const nonStdPrevout = prevType === 'nonstandard' || prevType === 'unknown';
        if (nonStdPrevout || hasNonPushOpcode || hasCustomScriptMarkers) {
          nonStandardScripts.push(prevType || (hasNonPushOpcode ? 'nonpush_scriptsig' : 'custom_script_opcode'));
        }
      }
      if (nonStandardScripts.length > 0) {
        reasons.push(`NON_STANDARD_INPUT_SCRIPT(${[...new Set(nonStandardScripts)].join(',')})`);
      }
      if (tx?.status && tx.status.confirmed === false) {
        reasons.push('UNCONFIRMED_MEMPOOL_TX');
      }
      if (reasons.length > 0) {
        signals.push(Object.freeze({
          chain_id: row.chain_id || 'btc:mainnet',
          address: row.address,
          txid: tx.txid || null,
          locktime,
          confirmed: Boolean(tx?.status?.confirmed),
          block_height: tx?.status?.block_height ?? null,
          block_time: tx?.status?.block_time ?? null,
          signals: Object.freeze(reasons),
        }));
      }
    }
  }
  return Object.freeze({
    schema: 'td613.hma.btc-locktime-signals/v1',
    signal_count: signals.length,
    signals: Object.freeze(signals),
    claim_ceiling: 'Observed transaction locktime and sequence metadata only; non-final sequences commonly reflect ordinary RBF and do not by themselves establish a puzzle lock.',
  });
}

/**
 * EVM Cascade & Transfer Correlation Analyzer
 * Correlates Approval and Transfer events across derived addresses without claiming
 * common ownership or intent from address proximity alone.
 */
export function analyzeEvmCascadeAndTransferSignals(histories = [], matrix = null) {
  const ZERO_ADDR = '0x0000000000000000000000000000000000000000';
  const derivedSet = new Set(
    (matrix?.identifiers || [])
      .filter((x) => x.family === 'EVM')
      .map((x) => String(x.address || '').toLowerCase()),
  );
  const allEvents = [];
  let transferCount = 0;
  let approvalCount = 0;
  for (const h of (histories || [])) {
    for (const ev of (h?.events || [])) {
      const isApproval = String(ev.kind || '').toLowerCase().startsWith('approval');
      if (isApproval) approvalCount += 1;
      else transferCount += 1;
      allEvents.push({
        chain_id: `evm:${h.chain_id}`,
        ...ev,
        owner: ev.owner || ev.from || '',
        counterparty: ev.counterparty || ev.spender || ev.to || '',
        token: ev.token || ev.address || '',
        is_approval: isApproval,
      });
    }
  }

  const signals = [];
  const counterpartyOwners = new Map();

  for (const ev of allEvents) {
    const owner = String(ev.owner || '').toLowerCase();
    const cp = String(ev.counterparty || ev.spender || '').toLowerCase();
    if (!ev.is_approval && owner && cp && derivedSet.has(owner) && derivedSet.has(cp) && owner !== cp) {
      signals.push(Object.freeze({
        kind: 'CROSS_DERIVED_ACCOUNT_TRANSFER',
        chain_id: ev.chain_id,
        token: ev.token,
        from: ev.owner,
        to: ev.counterparty,
        amount_raw: ev.amount_raw,
        block_number: ev.block_number,
        transaction_hash: ev.transaction_hash,
      }));
    }
    if (!ev.is_approval && (owner === ZERO_ADDR || cp === ZERO_ADDR)) {
      signals.push(Object.freeze({
        kind: 'ZERO_ADDRESS_MINT_OR_BURN',
        chain_id: ev.chain_id,
        token: ev.token,
        direction: owner === ZERO_ADDR ? 'MINT' : 'BURN',
        from: ev.owner,
        to: ev.counterparty,
        amount_raw: ev.amount_raw,
        block_number: ev.block_number,
        transaction_hash: ev.transaction_hash,
      }));
    }
    if (cp && cp !== ZERO_ADDR && owner) {
      const key = `${ev.chain_id}|${cp}`;
      if (!counterpartyOwners.has(key)) {
        counterpartyOwners.set(key, { chain_id: ev.chain_id, counterparty: cp, owners: new Set() });
      }
      counterpartyOwners.get(key).owners.add(owner);
    }
  }

  // Same or adjacent-block cascade candidates (<= 2 blocks apart across distinct accounts/tokens)
  const withBlock = allEvents
    .filter((ev) => ev.block_number)
    .map((ev) => ({ ...ev, block_num: Number(BigInt(ev.block_number)) }))
    .sort((a, b) => a.block_num - b.block_num);
  for (let i = 0; i < withBlock.length; i += 1) {
    for (let j = i + 1; j < withBlock.length; j += 1) {
      const a = withBlock[i];
      const b = withBlock[j];
      if (b.block_num - a.block_num > 2) break;
      if (a.chain_id !== b.chain_id) continue;
      if (a.owner.toLowerCase() !== b.owner.toLowerCase() || a.transaction_hash !== b.transaction_hash) {
        signals.push(Object.freeze({
          kind: 'SAME_OR_ADJACENT_BLOCK_CASCADE_CANDIDATE',
          chain_id: a.chain_id,
          block_delta: b.block_num - a.block_num,
          first_tx: a.transaction_hash,
          second_tx: b.transaction_hash,
          first_kind: a.is_approval ? 'Approval' : 'Transfer',
          second_kind: b.is_approval ? 'Approval' : 'Transfer',
          first_token: a.token,
          second_token: b.token,
        }));
      }
    }
  }

  const clusterSignals = [];
  for (const entry of counterpartyOwners.values()) {
    if (entry.owners.size >= 2) {
      clusterSignals.push(Object.freeze({
        kind: 'SHARED_COUNTERPARTY_CLUSTER',
        chain_id: entry.chain_id,
        counterparty: entry.counterparty,
        distinct_derived_owners: [...entry.owners],
      }));
    }
  }
  const orderedSignals = [...clusterSignals, ...signals];

  return Object.freeze({
    schema: 'td613.hma.evm-cascade-signals/v1',
    signal_count: orderedSignals.length,
    transfer_event_count: transferCount,
    approval_event_count: approvalCount,
    signals: Object.freeze(orderedSignals),
    claim_ceiling: 'Correlation across public logs only; block proximity or shared counterparties never establish shared control, causation, or illegal fund flow without independent evidence.',
  });
}

/**
 * Clue-Driven Puzzle Synthesis:
 * Correlates derived paths, active chain hits, acquisition gaps, bytecode flags, ENS,
 * Bitcoin locktime/sequence metadata, and EVM Transfer/Approval cascade correlations.
 */
export function synthesizePuzzleFindings({
  matrix = null,
  evmHarvests = [],
  btcHarvest = null,
  solHarvest = null,
  histories = [],
  liveAllowances = [],
  contractAudits = [],
  ensAudits = [],
  rpcQuorumAudit = null,
  create2Candidates = [],
  decodedInvoice = null,
  btcUtxoFetch = null,
  lightningPaymentReceipt = null,
  cluesNote = '',
} = {}) {
  const pathIndex = new Map();
  const addPathLookup = (addr, rec) => {
    if (!addr) return;
    pathIndex.set(addr, rec);
    pathIndex.set(String(addr).toLowerCase(), rec);
  };
  for (const idRec of (matrix?.identifiers || [])) {
    addPathLookup(idRec.address, idRec);
    for (const ata of (idRec.solana_atas || [])) {
      addPathLookup(ata.ata_spl, { ...idRec, matched_via_ata: `SPL:${ata.symbol}` });
      addPathLookup(ata.ata_token2022, { ...idRec, matched_via_ata: `TOKEN2022:${ata.symbol}` });
    }
  }
  const lookupProv = (addr) => pathIndex.get(addr) || pathIndex.get(String(addr || '').toLowerCase());

  const activeHits = [];
  const acquisitionGaps = [];
  const inactiveObservations = [];

  for (const evm of (evmHarvests || [])) {
    for (const r of (evm?.rows || [])) {
      if (r.error || r.latest_attempt_error || r.token_balances?.some((x) => x.error)) {
        acquisitionGaps.push({
          chain_id: r.chain_id,
          address: r.address,
          source: evm.rpc_url,
          error: r.error || r.latest_attempt_error || 'TOKEN_BALANCE_PARTIAL',
          record: r,
        });
      }
      if (!r.error && !r.active) {
        inactiveObservations.push({ chain_id: r.chain_id, address: r.address, source: evm.rpc_url });
      }
      if (!r.active) continue;
      const prov = lookupProv(r.address);
      activeHits.push(Object.freeze({
        chain_id: r.chain_id,
        address: r.address,
        balance_display: `${r.balance_wei} wei`,
        tx_count: r.tx_count,
        zero_balance_prior_activity: r.zero_balance_with_prior_activity,
        token_balances: r.token_balances,
        derivation_paths: prov?.provenance_paths || [],
      }));
    }
  }
  for (const r of (btcHarvest?.rows || [])) {
    if (r.error || r.latest_attempt_error || r.transaction_history_provider_exhausted === false || (r.history_consistency && r.history_consistency !== 'COUNT_MATCHES')) {
      acquisitionGaps.push({
        chain_id: r.chain_id,
        address: r.address,
        source: btcHarvest?.esplora_url,
        error: r.error || r.latest_attempt_error || (r.transaction_history_provider_exhausted === false ? 'BTC_HISTORY_TRUNCATED' : r.history_consistency),
        record: r,
      });
    }
    if (!r.error && !r.active) {
      inactiveObservations.push({ chain_id: r.chain_id, address: r.address, source: btcHarvest?.esplora_url });
    }
    if (!r.active) continue;
    const prov = lookupProv(r.address);
    activeHits.push(Object.freeze({
      chain_id: r.chain_id,
      address: r.address,
      balance_display: `${r.balance_sats} sats`,
      tx_count: r.tx_count,
      zero_balance_prior_activity: r.zero_balance_with_prior_activity,
      derivation_paths: prov?.provenance_paths || [],
    }));
  }
  for (const r of (solHarvest?.rows || [])) {
    if (r.error || r.latest_attempt_error || r.signature_history_provider_exhausted === false || r.token_2022_query_error) {
      acquisitionGaps.push({
        chain_id: r.chain_id,
        address: r.address,
        source: solHarvest?.rpc_url,
        error: r.error || r.latest_attempt_error || (r.signature_history_provider_exhausted === false ? 'SOL_HISTORY_TRUNCATED' : r.token_2022_query_error),
        record: r,
      });
    }
    if (!r.error && !r.active) {
      inactiveObservations.push({ chain_id: r.chain_id, address: r.address, source: solHarvest?.rpc_url });
    }
    if (!r.active) continue;
    const prov = lookupProv(r.address);
    activeHits.push(Object.freeze({
      chain_id: r.chain_id,
      address: r.address,
      balance_display: `${r.balance_lamports} lamports`,
      tx_count: r.recent_signature_count,
      token_accounts: r.token_accounts,
      derivation_paths: prov?.provenance_paths || [],
    }));
  }

  const btcLocktime = analyzeBitcoinLocktimeSignals(btcHarvest);
  const evmCascade = analyzeEvmCascadeAndTransferSignals(histories, matrix);
  const fundsFlowTopology = analyzeFundsFlowTopologyAndChokepoints({ histories, matrix });
  const contractSignals = (contractAudits || []).flatMap((ca) => (ca.forensic_flags || []).map((f) => `${ca.contract_address}: ${f}`));

  // Live NC-1 through NC-6 operational cryptanalytic synthesis (RPB-B-0.XXIII + payload 10)
  const nc1LiveAudit = evaluateLiveNc1CrossCurveLift({ matrix, activeHits, create2Candidates });
  const nc2LiveAudit = reconstructLiveAllowancePosetMobius({ histories, liveAllowances });
  const inferredSources = [
    ...(evmHarvests || []).map((h) => h?.rpc_url).filter(Boolean),
    ...(btcHarvest?.esplora_url ? [btcHarvest.esplora_url] : []),
    ...(solHarvest?.rpc_url ? [solHarvest.rpc_url] : []),
  ];
  const uniqueRoots = new Set(inferredSources.map((u) => {
    const h = inferUpstreamSourceId(u).split(':')[0].split('.');
    return h.length >= 2 ? h.slice(-2).join('.') : h[0];
  }));
  const nc3LiveAudit = rpcQuorumAudit?.nc3_live_audit
    || evaluateNc3ProvenanceQuotientTriple(
      rpcQuorumAudit?.healthy_m ?? inferredSources.length,
      rpcQuorumAudit?.shared_upstream_alias_count_c_shared ?? Math.max(0, inferredSources.length - uniqueRoots.size),
      rpcQuorumAudit?.max_byzantine_faults_t ?? 1,
    );
  const nc4LiveAudit = evaluateLiveNc4TwoLayerLightningSettlement({
    decodedInvoice,
    utxoFetch: btcUtxoFetch,
    paymentReceipt: lightningPaymentReceipt,
  });
  const allEvmRows = (evmHarvests || []).flatMap((h) => (Array.isArray(h?.rows) ? h.rows : []));
  const nc5LiveAudit = evaluateLiveNc5Eip7702DelegationLift({
    evmRows: allEvmRows,
    contractAudits,
  });
  const nc6LiveAudit = evaluateLiveNc6CondensationMobius({
    histories,
    liveAllowances,
  });
  const aggregatedStorageSlotsByChain = {};
  for (const h of (evmHarvests || [])) {
    for (const r of (Array.isArray(h?.rows) ? h.rows : [])) {
      const slot0 = r?.storage_slots?.slot0;
      if (slot0?.probed && slot0?.nonzero && r?.chain_id) {
        aggregatedStorageSlotsByChain[r.chain_id] = slot0.value;
      }
    }
  }
  const botFirstAlert = detectBotMonitoringFirstAlerts({
    evmHarvests,
    btcHarvest,
    solHarvest,
    contractAudits,
    evmCascadeSignals: evmCascade,
    histories,
    storageSlotsByChain: aggregatedStorageSlotsByChain,
  });

  return Object.freeze({
    schema: 'td613.hma.puzzle-synthesis/v3',
    clues_excerpt: String(cluesNote || '').slice(0, 320),
    clues_evidence_class: EVIDENCE_CLASSES.SOURCE_ASSERTION,
    epistemic_separation_preserved: true,
    active_address_hits_count: activeHits.length,
    active_address_hits: Object.freeze(activeHits.map((h) => Object.freeze({ ...h, evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION }))),
    acquisition_gaps: Object.freeze(acquisitionGaps),
    observed_inactive: Object.freeze(inactiveObservations),
    bitcoin_locktime_signals: btcLocktime,
    evm_cascade_signals: evmCascade,
    funds_flow_topology: fundsFlowTopology,
    first_alert_bot_monitoring: botFirstAlert,
    novel_cryptanalytic_live_audit: Object.freeze({
      nc1_cross_curve_lift: nc1LiveAudit,
      nc2_allowance_mobius: nc2LiveAudit,
      nc3_provenance_quotient: nc3LiveAudit,
      nc4_two_layer_lightning: nc4LiveAudit,
      nc5_eip7702_delegation_lift: nc5LiveAudit,
      nc6_whirlpool_condensation_mobius: nc6LiveAudit,
    }),
    inferred_relationships_class: EVIDENCE_CLASSES.INFERRED_RELATIONSHIP,
    summary_never_promotes_inference_to_observation: true,
    model_scope: 'Activity in the requested profiles, addresses, networks, providers and observation times only; other mechanisms and targets remain open.',
    next_actions: Object.freeze([
      ...(botFirstAlert.alert_triggered ? [{ priority: 0, action: 'FIRST-ALERT STOPPING CONDITION (PEDAGOGUE): Review bot-monitoring consequences before funding or signing (lab study unobstructed)', reason: botFirstAlert.pre_signal_study_dossier.plain_english_summary, standing: 'PROPOSED' }] : []),
      ...(nc5LiveAudit.delegated_eoa_count > 0 ? [{ priority: 1, action: 'CRITICAL NC-5 GUARD: Inspect EIP-7702 delegated EOA target before funding gas or signing', reason: `${nc5LiveAudit.delegated_eoa_count} EOA(s) carry 0xef0100 delegation bytecode`, standing: 'PROPOSED' }] : []),
      ...(nc4LiveAudit.l1_observer_blind_to_offchain_htlc ? [{ priority: 1, action: 'NC-4 TWO-LAYER LIFT: Verify Lightning HTLC preimage or route explicitly via f-tag on-chain fallback', reason: nc4LiveAudit.plain_english_guidance, standing: 'PROPOSED' }] : []),
      ...(acquisitionGaps.length ? [{ priority: 1, action: 'Retry unavailable public observations', reason: `${acquisitionGaps.length} provider or partial-result gaps`, standing: 'PROPOSED' }] : []),
      ...(evmCascade.signal_count ? [{ priority: 2, action: 'Audit correlated Transfer/Approval cascade events and verify contract bytecode', reason: `${evmCascade.signal_count} public log correlation signal(s)`, standing: 'PROPOSED' }] : []),
      ...(btcLocktime.signal_count ? [{ priority: 2, action: 'Inspect Bitcoin nLockTime / sequence scripts on observed UTXO history', reason: `${btcLocktime.signal_count} Bitcoin locktime/sequence signal(s)`, standing: 'PROPOSED' }] : []),
      ...(activeHits.length ? [{ priority: 3, action: 'Inspect active records and distinguish competing contract relationships', reason: `${activeHits.length} activity observations`, standing: 'PROPOSED' }] : []),
      { priority: 4, action: 'Extend a declared profile or network search window', reason: 'Current coverage cannot establish universal absence', standing: 'PROPOSED' },
    ]),
    contract_signals: Object.freeze(contractSignals),
    ens_snapshots: Object.freeze(ensAudits || []),
    recommended_next_step: activeHits.length === 0
      ? acquisitionGaps.length
        ? 'Some acquisition unavailable; retry those records before treating the scanned window as inactive.'
        : 'No active hits in the observed window; expand supported profiles or networks and retain alternative explanations.'
      : 'Active on-chain footprint located: inspect blinded contract selectors, Transfer/Approval correlations & simulate via eth_call before signing or broadcasting.',
  });
}

export async function discoverApprovalHistory({
  rpcUrl,
  chainId,
  addresses,
  fetchImpl = globalThis.fetch,
  fromBlock = 0,
  toBlock = 'latest',
  chunkSize = 1000,
  signal,
  onProgress = () => {},
  resume = null,
} = {}) {
  const result = resume
    ? structuredClone(resume)
    : { chain_id: chainId, rpc_url: rpcUrl, from_block: Number(fromBlock), to_block: null, events: [], errors: [], complete: false, cursor: null };
  const emit = () => onProgress(structuredClone(result));
  if (
    resume
    && (resume.rpc_url !== rpcUrl
      || Number(resume.chain_id) !== Number(chainId)
      || Number(resume.from_block) !== Number(fromBlock)
      || (toBlock !== 'latest' && resume.to_block !== null && Number(resume.to_block) !== Number(toBlock)))
  ) {
    result.state = 'SUPERSEDED_CONTEXT';
    result.complete = false;
    result.errors.push({ error: 'RESUME_CONTEXT_CHANGED', requested: { rpc_url: rpcUrl, chain_id: chainId, from_block: fromBlock, to_block: toBlock } });
    emit();
    return result;
  }

  const seen = new Map(result.events.map((x) => [
    `${String(x.transaction_hash || '').toLowerCase()}:0x${BigInt(x.log_index || 0).toString(16)}`,
    JSON.stringify(x.raw_log || x),
  ]));
  const owners = addresses
    .map((address) => String(address || '').trim())
    .filter((address) => /^0x[0-9a-fA-F]{40}$/.test(address))
    .map((address) => `0x${address.slice(2).toLowerCase().padStart(64, '0')}`);
  const eventTopic = (name) => `0x${Buffer.from(keccak256(Buffer.from(name))).toString('hex')}`;
  const approval = eventTopic('Approval(address,address,uint256)');
  const transfer = eventTopic('Transfer(address,address,uint256)');

  try {
    const actual = Number(BigInt(await jsonRpcCall(rpcUrl, 'eth_chainId', [], { fetchImpl, signal })));
    if (actual !== Number(chainId)) throw new Error('CHAIN_ID_MISMATCH');
    const tip = toBlock === 'latest'
      ? Number(BigInt(await jsonRpcCall(rpcUrl, 'eth_blockNumber', [], { fetchImpl, signal })))
      : Number(toBlock);
    if (!Number.isSafeInteger(result.from_block) || result.from_block < 0 || !Number.isSafeInteger(tip) || tip < result.from_block) {
      throw new Error('INVALID_BLOCK_RANGE');
    }
    result.to_block = resume?.to_block ?? tip;
    let end = resume?.cursor ?? result.to_block;
    let width = Number(chunkSize);
    if (!Number.isSafeInteger(width) || width < 1) throw new Error('INVALID_CHUNK_SIZE');
    const requests = owners.length ? [[approval, owners], [transfer, owners], [transfer, null, owners]] : [];

    async function query(topics, low, high) {
      if (signal?.aborted) throw new Error('SEARCH_PAUSED');
      try {
        return await jsonRpcCall(rpcUrl, 'eth_getLogs', [{ fromBlock: `0x${low.toString(16)}`, toBlock: `0x${high.toString(16)}`, topics }], { fetchImpl, signal });
      } catch (error) {
        if (signal?.aborted) throw new Error('SEARCH_PAUSED');
        if (/RPC_HTTP|fetch|network/i.test(error.message || '') || error.rpcCode === -32601) throw error;
        if (low < high) {
          const mid = Math.floor((low + high) / 2);
          return [...await query(topics, mid + 1, high), ...await query(topics, low, mid)];
        }
        const at = topics.findIndex(Array.isArray);
        if (at >= 0 && topics[at].length > 1) {
          const mid = Math.ceil(topics[at].length / 2);
          const l = [...topics];
          const r = [...topics];
          l[at] = topics[at].slice(0, mid);
          r[at] = topics[at].slice(mid);
          return [...await query(l, low, high), ...await query(r, low, high)];
        }
        throw error;
      }
    }

    while (end >= result.from_block) {
      if (signal?.aborted) {
        result.state = 'PAUSED';
        result.cursor = end;
        emit();
        return result;
      }
      const low = Math.max(result.from_block, end - width + 1);
      let found = 0;
      try {
        for (const topics of requests) {
          const logs = await query(topics, low, end);
          found += logs.length;
          for (const log of logs) {
            if (
              !log
              || !/^0x[0-9a-fA-F]{64}$/.test(log.transactionHash || '')
              || !/^0x[0-9a-fA-F]{40}$/.test(log.address || '')
              || !Array.isArray(log.topics)
              || log.topics.length < 3
              || ![approval, transfer].includes(String(log.topics[0]).toLowerCase())
              || !log.topics.slice(1, 3).every((x) => /^0x[0-9a-fA-F]{64}$/.test(x || ''))
              || !/^0x[0-9a-fA-F]+$/.test(log.blockNumber || '')
              || !/^0x[0-9a-fA-F]+$/.test(log.logIndex || '')
              || Number(BigInt(log.blockNumber)) < low
              || Number(BigInt(log.blockNumber)) > end
              || (!owners.includes(log.topics[1].toLowerCase()) && !(log.topics[0].toLowerCase() === transfer && owners.includes(log.topics[2].toLowerCase())))
            ) {
              result.errors.push({ error: 'LOG_OUTSIDE_REQUEST_OR_MALFORMED', from_block: low, to_block: end, raw_log: log });
              continue;
            }
            const normIdx = `0x${BigInt(log.logIndex).toString(16)}`;
            const id = `${log.transactionHash.toLowerCase()}:${normIdx}`;
            const raw = JSON.stringify(log);
            if (seen.get(id) === raw) continue;
            const conflict = seen.has(id);
            if (conflict) {
              (result.conflicting_observations ??= []).push({ transaction_hash: log.transactionHash, log_index: log.logIndex, raw_log: log, observed_at: new Date().toISOString() });
              result.errors.push({ error: 'CONFLICTING_LOG_OBSERVATIONS', transaction_hash: log.transactionHash, log_index: log.logIndex });
              continue;
            }
            seen.set(id, raw);
            const kind = log.topics[0].toLowerCase() === approval ? 'Approval' : 'Transfer';
            result.events.push({
              kind: `${kind} candidate; verify contract interface`,
              owner: `0x${log.topics[1].slice(-40)}`,
              token: log.address,
              counterparty: `0x${log.topics[2].slice(-40)}`,
              spender: kind === 'Approval' ? `0x${log.topics[2].slice(-40)}` : null,
              amount_raw: /^0x[0-9a-f]+$/i.test(String(log.data || '')) ? BigInt(log.data).toString() : null,
              indexed_token_id: /^0x[0-9a-f]+$/i.test(String(log.topics?.[3] || '')) ? BigInt(log.topics[3]).toString() : null,
              transaction_hash: log.transactionHash,
              block_number: log.blockNumber,
              block_hash: log.blockHash || null,
              log_index: log.logIndex,
              removed: Boolean(log.removed),
              observation_conflict: conflict,
              raw_log: log,
              observed_at: new Date().toISOString(),
            });
          }
        }
      } catch {
        result.state = signal?.aborted ? 'PAUSED' : 'PROVIDER_ERROR';
        result.cursor = end;
        if (!signal?.aborted) result.errors.push({ from_block: low, to_block: end, error: 'LOG_QUERY_FAILED; range remains queued' });
        emit();
        return result;
      }
      end = low - 1;
      result.cursor = end;
      result.state = 'SEARCHING';
      emit();
      if (!found) width = Math.min(1_000_000, width * 2);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    const hadMalformed = result.errors.some((e) => e?.error === 'LOG_OUTSIDE_REQUEST_OR_MALFORMED');
    result.complete = !hadMalformed;
    result.state = hadMalformed ? 'PARTIAL_WITH_MALFORMED_LOGS' : 'RANGE_COMPLETE';
    result.cursor = result.from_block - 1;
    emit();
  } catch (err) {
    result.state = (signal?.aborted || err?.message === 'SEARCH_PAUSED') ? 'PAUSED' : 'PROVIDER_ERROR';
    if (result.state !== 'PAUSED') {
      result.errors.push({ error: 'HISTORY_UNAVAILABLE_OR_CHAIN_MISMATCH' });
    }
    emit();
  }
  result.interpretation = 'Full configured block range is searchable in resumable requests. Transfer/Approval signatures nominate candidates; they do not alone establish contract type, causation or common control.';
  return result;
}

export const APPROVAL_MILESTONE_STAGES = Object.freeze([
  'PREPARED',
  'SIMULATED',
  'SIGNED_DRY_RUN',
  'SUBMITTED',
  'SUBMISSION_OUTCOME_UNKNOWN',
  'SUBMITTED_PENDING',
  'MINED_REVERTED',
  'RECEIPT_VALIDATED',
  'MINED_ALLOWANCE_OBSERVED',
]);

export function buildApprovalMilestoneRecord({ stage, detail = null } = {}) {
  const s = String(stage || '').trim();
  return Object.freeze({
    milestone: APPROVAL_MILESTONE_STAGES.includes(s) ? s : 'PREPARED',
    detail,
    receipt_refresh_re_broadcast_permitted: false,
    causal_attribution: 'UNESTABLISHED',
    finality: 'UNESTABLISHED',
  });
}

// ============================================================================
// RPB-B-0.XXVII — Live Bitcoin UTXO & Fee-Estimate Fetcher, Greedy / Max / Mix
// Coin Selector, and Fail-Closed Lightning Node Adapter Executor
// ============================================================================

export async function fetchBtcUtxosAndFeesLive({
  esploraUrl = DEFAULT_RPC_PRESETS.bitcoin.esploraUrl,
  address,
  fetchImpl = globalThis.fetch,
  timeoutMs = 12_000,
  signal,
} = {}) {
  const addrDec = decodeAndValidateBtcAddress(address);
  if (!addrDec.valid) {
    throw new Error(`INVALID_BTC_SOURCE_ADDRESS:${addrDec.error_code || 'UNKNOWN'}`);
  }
  const base = String(esploraUrl || DEFAULT_RPC_PRESETS.bitcoin.esploraUrl).replace(/\/+$/, '');
  let activeBase = base;
  const fetchJsonRaw = async (url) => {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const mergedSignal = signal && controller && typeof AbortSignal?.any === 'function'
        ? AbortSignal.any([signal, controller.signal])
        : (signal || controller?.signal);
      const resp = await fetchImpl(url, { method: 'GET', redirect: 'error', signal: mergedSignal });
      if (!resp.ok) {
        const err = new Error(`ESPLORA_HTTP_${resp.status}`);
        err.httpStatus = resp.status;
        throw err;
      }
      return await resp.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  };
  const fetchJsonWithFailover = async (suffix) => {
    try {
      return await fetchJsonRaw(`${activeBase}${suffix}`);
    } catch (err) {
      const st = err?.httpStatus;
      const retryable = st === undefined || st === 429 || st === 503 || st >= 500;
      const alt = retryable ? getAlternateEsploraBase(activeBase) : null;
      if (!alt) throw err;
      activeBase = alt;
      return await fetchJsonRaw(`${activeBase}${suffix}`);
    }
  };

  const utxosRaw = await fetchJsonWithFailover(`/address/${encodeURIComponent(addrDec.address)}/utxo`);
  const feeEstRaw = await fetchJsonWithFailover('/fee-estimates').catch(() => ({}));

  const utxos = (Array.isArray(utxosRaw) ? utxosRaw : [])
    .filter((u) => u && /^[0-9a-fA-F]{64}$/.test(String(u.txid || '')) && Number.isInteger(Number(u.vout)))
    .map((u) => Object.freeze({
      txid: String(u.txid).toLowerCase(),
      vout: Number(u.vout),
      value_sats: Number(u.value ?? 0),
      confirmed: Boolean(u.status?.confirmed),
      block_height: u.status?.block_height ?? null,
    }));

  let confirmedSats = 0n;
  let unconfirmedSats = 0n;
  for (const u of utxos) {
    const v = BigInt(u.value_sats);
    if (u.confirmed) confirmedSats += v;
    else unconfirmedSats += v;
  }

  const pickFee = (keys, fallback) => {
    for (const k of keys) {
      const v = Number(feeEstRaw?.[k]);
      if (Number.isFinite(v) && v > 0) return Math.max(1, Math.ceil(v));
    }
    return fallback;
  };
  const feeTiers = Object.freeze({
    economy_sat_per_vb: pickFee(['144', '25', '12'], 2),
    standard_sat_per_vb: pickFee(['6', '3', '4'], 6),
    priority_sat_per_vb: pickFee(['1', '2'], 12),
  });

  return Object.freeze({
    schema: 'td613.hma.btc-utxos-and-fees/v1',
    esplora_url: activeBase,
    address: addrDec.address,
    network: addrDec.network,
    script_type: addrDec.script_type,
    utxo_count: utxos.length,
    confirmed_sats: confirmedSats.toString(),
    unconfirmed_sats: unconfirmedSats.toString(),
    total_sats: (confirmedSats + unconfirmedSats).toString(),
    fee_tiers: feeTiers,
    utxos: Object.freeze(utxos),
  });
}

function estimateOutputVbytes(scriptPubKeyHex) {
  const spkBytes = Math.ceil(String(scriptPubKeyHex || '').length / 2);
  return 9 + spkBytes; // 8-byte value + 1-byte varint + scriptPubKey bytes
}

/**
 * Deterministic Bitcoin P2WPKH Coin Selector & Transaction Plan Builder (RPB-B-0.XXVII):
 * Supports Specify (exact satoshis), Max (sweep all), and Mix (multi-recipient split),
 * with dust-limit guards, automatic change routing, RBF signaling, and >20% fee warning.
 */
export function selectBtcUtxosAndBuildPlan({
  utxos = [],
  recipients = [],
  feeRateSatPerVb = 6,
  changeAddress = null,
  sweepMax = false,
  allowUnconfirmed = true,
  locktime = 0,
  rbf = true,
} = {}) {
  const rate = Number(feeRateSatPerVb);
  if (!Number.isFinite(rate) || rate < 1 || rate > 10_000) {
    return Object.freeze({ ok: false, error_code: 'INVALID_FEE_RATE_SAT_PER_VB' });
  }
  const spendable = (Array.isArray(utxos) ? utxos : [])
    .filter((u) => u && (allowUnconfirmed || u.confirmed) && BigInt(u.value_sats ?? u.value ?? 0) > 0n)
    .map((u) => ({
      txidHex: String(u.txid || u.txidHex || '').toLowerCase(),
      vout: Number(u.vout ?? 0),
      valueSats: BigInt(u.value_sats ?? u.value ?? 0),
      confirmed: Boolean(u.confirmed),
      sequence: rbf ? 0xfffffffd : 0xffffffff,
    }))
    .sort((a, b) => (b.valueSats > a.valueSats ? 1 : (b.valueSats < a.valueSats ? -1 : 0)));

  if (spendable.length === 0) {
    return Object.freeze({ ok: false, error_code: 'NO_SPENDABLE_UTXOS' });
  }
  if (!Array.isArray(recipients) || recipients.length === 0) {
    return Object.freeze({ ok: false, error_code: 'AT_LEAST_ONE_RECIPIENT_REQUIRED' });
  }

  const decodedRecipients = [];
  let expectedNet = null;
  for (const r of recipients) {
    const dec = decodeAndValidateBtcAddress(r?.address || '');
    if (!dec.valid) {
      return Object.freeze({ ok: false, error_code: `INVALID_RECIPIENT_ADDRESS:${dec.error_code || 'UNKNOWN'}` });
    }
    if (expectedNet && dec.network !== expectedNet) {
      return Object.freeze({ ok: false, error_code: 'MIXED_BTC_NETWORKS_FORBIDDEN' });
    }
    expectedNet = dec.network;
    decodedRecipients.push({
      address: dec.address,
      network: dec.network,
      script_type: dec.script_type,
      scriptPubKeyHex: dec.script_pubkey_hex,
      dustLimit: BigInt(dec.dust_limit_sats),
      requestedSats: r?.value_sats !== undefined && r?.value_sats !== null && r?.value_sats !== '' ? BigInt(r.value_sats) : 0n,
      weightShare: Number(r?.weight_share ?? 1),
    });
  }

  let decodedChange = null;
  if (changeAddress) {
    const cDec = decodeAndValidateBtcAddress(changeAddress);
    if (!cDec.valid) return Object.freeze({ ok: false, error_code: `INVALID_CHANGE_ADDRESS:${cDec.error_code}` });
    if (expectedNet && cDec.network !== expectedNet) {
      return Object.freeze({ ok: false, error_code: 'CHANGE_ADDRESS_NETWORK_MISMATCH' });
    }
    decodedChange = cDec;
  }

  const estimateVbytes = (inCount, outSpkList) => {
    const outVb = outSpkList.reduce((acc, spk) => acc + estimateOutputVbytes(spk), 0);
    return Math.ceil(10.5 + (inCount * 68) + outVb);
  };

  let chosen = [];
  let outputs = [];
  let feeSats = 0n;
  let changeSats = 0n;
  let dustAbsorbedIntoFeeSats = 0n;

  if (sweepMax) {
    chosen = [...spendable];
    const totalIn = chosen.reduce((acc, u) => acc + u.valueSats, 0n);
    const outSpks = decodedRecipients.map((r) => r.scriptPubKeyHex);
    const estVb = estimateVbytes(chosen.length, outSpks);
    feeSats = BigInt(Math.ceil(estVb * rate));
    if (totalIn <= feeSats) {
      return Object.freeze({ ok: false, error_code: 'INSUFFICIENT_FUNDS_TO_COVER_SWEEP_FEE', total_input_sats: totalIn.toString(), required_fee_sats: feeSats.toString() });
    }
    const netSweep = totalIn - feeSats;
    const totalWeight = decodedRecipients.reduce((acc, r) => acc + Math.max(1, Math.round(r.weightShare * 100)), 0);
    let allocated = 0n;
    outputs = decodedRecipients.map((r, idx) => {
      const share = idx === decodedRecipients.length - 1
        ? (netSweep - allocated)
        : (netSweep * BigInt(Math.max(1, Math.round(r.weightShare * 100)))) / BigInt(totalWeight);
      allocated += share;
      return { address: r.address, valueSats: share, scriptPubKeyHex: r.scriptPubKeyHex, is_change: false, dustLimit: r.dustLimit };
    });
    if (outputs.some((o) => o.valueSats < o.dustLimit)) {
      return Object.freeze({ ok: false, error_code: 'SWEEP_OUTPUT_BELOW_DUST_LIMIT' });
    }
  } else {
    for (const r of decodedRecipients) {
      if (r.requestedSats < r.dustLimit) {
        return Object.freeze({
          ok: false,
          error_code: 'RECIPIENT_AMOUNT_BELOW_DUST_LIMIT',
          recipient: r.address,
          dust_limit_sats: r.dustLimit.toString(),
        });
      }
    }
    const targetSend = decodedRecipients.reduce((acc, r) => acc + r.requestedSats, 0n);
    let accIn = 0n;
    const outSpksNoChange = decodedRecipients.map((r) => r.scriptPubKeyHex);
    const outSpksWithChange = decodedChange ? [...outSpksNoChange, decodedChange.script_pubkey_hex] : outSpksNoChange;

    for (const u of spendable) {
      chosen.push(u);
      accIn += u.valueSats;
      const vbNoChange = estimateVbytes(chosen.length, outSpksNoChange);
      const feeNoChange = BigInt(Math.ceil(vbNoChange * rate));
      if (accIn >= targetSend + feeNoChange) break;
    }

    const vbNoChange = estimateVbytes(chosen.length, outSpksNoChange);
    const feeNoChange = BigInt(Math.ceil(vbNoChange * rate));
    if (accIn < targetSend + feeNoChange) {
      return Object.freeze({
        ok: false,
        error_code: 'INSUFFICIENT_BTC_FUNDS',
        available_sats: accIn.toString(),
        required_sats: (targetSend + feeNoChange).toString(),
      });
    }

    outputs = decodedRecipients.map((r) => ({
      address: r.address,
      valueSats: r.requestedSats,
      scriptPubKeyHex: r.scriptPubKeyHex,
      is_change: false,
    }));

    if (decodedChange) {
      const vbWithChange = estimateVbytes(chosen.length, outSpksWithChange);
      const feeWithChange = BigInt(Math.ceil(vbWithChange * rate));
      const candidateChange = accIn - targetSend - feeWithChange;
      if (candidateChange >= BigInt(decodedChange.dust_limit_sats)) {
        changeSats = candidateChange;
        feeSats = feeWithChange;
        outputs.push({
          address: decodedChange.address,
          valueSats: changeSats,
          scriptPubKeyHex: decodedChange.script_pubkey_hex,
          is_change: true,
        });
      } else {
        feeSats = accIn - targetSend;
        dustAbsorbedIntoFeeSats = accIn - targetSend - feeNoChange;
      }
    } else {
      feeSats = accIn - targetSend;
      dustAbsorbedIntoFeeSats = accIn - targetSend - feeNoChange;
    }
  }

  const totalInputSats = chosen.reduce((acc, u) => acc + u.valueSats, 0n);
  const totalRecipientSats = outputs.filter((o) => !o.is_change).reduce((acc, o) => acc + o.valueSats, 0n);
  const estVbytes = estimateVbytes(chosen.length, outputs.map((o) => o.scriptPubKeyHex));
  const warnings = [];
  if (totalRecipientSats > 0n && (feeSats * 5n) > totalRecipientSats) {
    warnings.push('FEE_EXCEEDS_20_PERCENT_OF_SEND');
  }
  if (dustAbsorbedIntoFeeSats > 0n) {
    warnings.push(`SUB_DUST_CHANGE_ABSORBED_INTO_FEE(${dustAbsorbedIntoFeeSats.toString()}_sats)`);
  }

  return Object.freeze({
    schema: 'td613.hma.btc-p2wpkh-send-plan/v1',
    ok: true,
    network: expectedNet,
    mode: sweepMax ? (decodedRecipients.length > 1 ? 'MAX_SWEEP_MIX' : 'MAX_SWEEP') : (decodedRecipients.length > 1 ? 'MULTI_RECIPIENT_MIX' : 'SPECIFIED_SEND'),
    selected_input_count: chosen.length,
    output_count: outputs.length,
    estimated_vbytes: estVbytes,
    fee_rate_sat_per_vb: rate,
    total_input_sats: totalInputSats.toString(),
    total_recipient_sats: totalRecipientSats.toString(),
    change_sats: changeSats.toString(),
    fee_sats: feeSats.toString(),
    dust_absorbed_into_fee_sats: dustAbsorbedIntoFeeSats.toString(),
    locktime: Number(locktime || 0),
    rbf_signaled: Boolean(rbf),
    warnings: Object.freeze(warnings),
    inputs: Object.freeze(chosen.map((u) => Object.freeze({
      txidHex: u.txidHex,
      vout: u.vout,
      valueSats: u.valueSats.toString(),
      sequence: u.sequence,
    }))),
    outputs: Object.freeze(outputs.map((o) => Object.freeze({
      address: o.address,
      valueSats: o.valueSats.toString(),
      scriptPubKeyHex: o.scriptPubKeyHex,
      is_change: o.is_change,
    }))),
    consequence_summary: `Sends ${totalRecipientSats.toString()} sats across ${outputs.filter((o) => !o.is_change).length} recipient(s) on ${expectedNet}, returns ${changeSats.toString()} sats change, pays ${feeSats.toString()} sats miner fee (~${estVbytes} vB @ ${rate} sat/vB).`,
  });
}

/**
 * Fail-Closed Lightning BOLT-11 Payment Adapter Executor (RPB-B-0.XXVII):
 * Validates signature + expiry + optional max_amount_sat locally BEFORE any network egress.
 * Never logs or echoes authentication credentials (`adapterAuthHeader`).
 */
export async function executeLightningInvoicePaymentLive({
  adapterUrl = '',
  adapterAuthHeader = '',
  adapterKind = 'LND_REST',
  bolt11Invoice = '',
  maxAmountSat = null,
  operatorConfirmedBroadcast = false,
  fetchImpl = globalThis.fetch,
  timeoutMs = 15_000,
} = {}) {
  if (operatorConfirmedBroadcast !== true) {
    return Object.freeze({
      schema: 'td613.hma.lightning-payment-receipt/v1',
      ok: false,
      error_code: 'EXPLICIT_OPERATOR_BROADCAST_CONFIRMATION_REQUIRED',
    });
  }
  const decoded = decodeAndVerifyBolt11Invoice(bolt11Invoice);
  if (!decoded.valid) {
    return Object.freeze({
      schema: 'td613.hma.lightning-payment-receipt/v1',
      ok: false,
      error_code: decoded.error_code || 'BOLT11_INVALID',
      decoded_invoice: decoded,
    });
  }
  if (decoded.expired) {
    return Object.freeze({
      schema: 'td613.hma.lightning-payment-receipt/v1',
      ok: false,
      error_code: 'BOLT11_EXPIRED_REFUSED',
      decoded_invoice: decoded,
    });
  }
  if (maxAmountSat !== null && maxAmountSat !== undefined && decoded.amount_sat !== null) {
    if (BigInt(decoded.amount_sat) > BigInt(maxAmountSat)) {
      return Object.freeze({
        schema: 'td613.hma.lightning-payment-receipt/v1',
        ok: false,
        error_code: 'BOLT11_AMOUNT_EXCEEDS_OPERATOR_CAP',
        decoded_invoice: decoded,
      });
    }
  }
  const cleanUrl = String(adapterUrl || '').trim().replace(/\/+$/, '');
  if (!cleanUrl) {
    return Object.freeze({
      schema: 'td613.hma.lightning-payment-receipt/v1',
      ok: false,
      error_code: 'LIGHTNING_ADAPTER_URL_NOT_CONFIGURED',
      fallback_onchain_address: decoded.fallback_onchain_address,
      settlement_lane: decoded.settlement_lane,
      decoded_invoice: decoded,
    });
  }

  const kind = String(adapterKind || 'LND_REST').toUpperCase();
  const headers = { 'Content-Type': 'application/json' };
  let targetUrl = cleanUrl;
  let bodyObj;
  if (kind === 'LNBITS_REST') {
    if (adapterAuthHeader) headers['X-Api-Key'] = String(adapterAuthHeader);
    targetUrl = cleanUrl.endsWith('/api/v1/payments') ? cleanUrl : `${cleanUrl}/api/v1/payments`;
    bodyObj = { out: true, bolt11: decoded.invoice_normalized };
  } else if (kind === 'LND_REST') {
    if (adapterAuthHeader) headers['Grpc-Metadata-macaroon'] = String(adapterAuthHeader);
    targetUrl = cleanUrl.endsWith('/v1/channels/transactions') ? cleanUrl : `${cleanUrl}/v1/channels/transactions`;
    bodyObj = { payment_request: decoded.invoice_normalized };
  } else {
    if (adapterAuthHeader) headers.Authorization = String(adapterAuthHeader);
    bodyObj = { bolt11: decoded.invoice_normalized };
  }

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const resp = await fetchImpl(targetUrl, {
      method: 'POST',
      headers,
      redirect: 'error',
      signal: controller?.signal,
      body: JSON.stringify(bodyObj),
    });
    const text = await resp.text();
    let parsed = null;
    try { parsed = JSON.parse(text); } catch { parsed = { raw_status: resp.status }; }
    const preimage = parsed?.payment_preimage || parsed?.preimage || null;
    const receiptBase = {
      schema: 'td613.hma.lightning-payment-receipt/v1',
      ok: resp.ok && !parsed?.payment_error,
      http_status: resp.status,
      adapter_kind: kind,
      payment_hash_hex: decoded.payment_hash_hex,
      payment_preimage: preimage,
      payment_error: parsed?.payment_error || (resp.ok ? null : `ADAPTER_HTTP_${resp.status}`),
      amount_sat: decoded.amount_sat,
      network: decoded.network,
      zero_auth_echo_guaranteed: true,
    };
    return Object.freeze({
      ...receiptBase,
      nc4_two_layer_settlement_audit: evaluateLiveNc4TwoLayerLightningSettlement({
        decodedInvoice: decoded,
        paymentReceipt: receiptBase,
      }),
    });
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export const ZERO_ADDRESS_EIP7702_CLEAR = '0x0000000000000000000000000000000000000000';
export const EIP7702_SET_CODE_TX_TYPE = '0x04';
export const EIP7702_AUTH_MAGIC_BYTE = '0x05';
export const EIP7702_MIN_CLEAR_GAS_LIMIT = 46_000;
export const MAINNET_USDT_CONTRACT_LOWER = '0xdac17f958d2ee523a2206206994597c13d831ec7';
export const SOLANA_SYSTEM_PROGRAM_ID = '11111111111111111111111111111111';
export const CANONICAL_EIP7702_FIVE_CHAIN_IDS = Object.freeze([1, 8453, 42161, 10, 137]);
export const L2_NON_PBS_EIP7702_CHAIN_IDS = Object.freeze([8453, 42161, 10, 137, 84532, 421614, 11155420]);
export const FCFS_OR_FAST_BLOCK_NON_PBS_CHAIN_IDS = Object.freeze([
  ...L2_NON_PBS_EIP7702_CHAIN_IDS,
  56, 43114, 59144, 534352, 81457, 324, 480, 1868, 7777777,
]);
export const CANONICAL_ATOMIC_RESCUE_LEG_ORDER = Object.freeze([
  'SPONSOR_GAS_FUNDING',
  'EIP7702_CLEAR_DELEGATION',
  'ERC20_OR_ASSET_RESCUE_TRANSFER',
]);
export const CANONICAL_L2_SINGLE_TX_RESCUE_LEG_ORDER = Object.freeze([
  'SINGLE_TX_SPONSOR_EIP7702_RESCUE_DELEGATE_ATOMIC',
]);
export const EIP7702_BUNDLE_SUBMISSION_MODES = Object.freeze([
  'SPONSOR_SUBMITTED_SET_CODE',
  'TARGET_SELF_SUBMITTED_SET_CODE',
  'L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE',
]);
const VALID_NC18_STORAGE_ISOLATIONS = Object.freeze([
  'ERC7201_NAMESPACED',
  'EIP1153_TSTORE_ONLY',
  'ERC7201_AND_EIP1153_TSTORE',
]);
export const PRIVATE_BUNDLE_RELAY_HOSTS = Object.freeze([
  'relay.flashbots.net',
  'relay-sepolia.flashbots.net',
  'relay-holesky.flashbots.net',
  'rpc.titanbuilder.xyz',
  'rpc.beaverbuild.org',
  'rsync-builder.xyz',
]);
export const PRIVATE_BUNDLE_RELAY_CHAIN_IDS = Object.freeze({
  'relay.flashbots.net': Object.freeze([1]),
  'rpc.titanbuilder.xyz': Object.freeze([1]),
  'rpc.beaverbuild.org': Object.freeze([1]),
  'rsync-builder.xyz': Object.freeze([1]),
  'relay-sepolia.flashbots.net': Object.freeze([11155111]),
  'relay-holesky.flashbots.net': Object.freeze([17000]),
});
const DEFAULT_BOT_MONITORED_TX_THRESHOLD = 10_000;
const SEVERITY_RANK = Object.freeze({ NONE: 0, ELEVATED: 1, HIGH: 2, CRITICAL: 3 });

function isPrivateBundleRelayUrl(rawUrl, chainId = null) {
  const s = String(rawUrl || '').trim();
  if (!s) return { ok: false, host: null, reason: 'RELAY_URL_MISSING', chain_coherent: false };
  if (s.startsWith('private-bundle://')) return { ok: true, host: 'private-bundle-local', reason: null, chain_coherent: true };
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:') return { ok: false, host: u.hostname, reason: 'RELAY_HTTPS_REQUIRED', chain_coherent: false };
    const host = u.hostname.toLowerCase();
    if (!PRIVATE_BUNDLE_RELAY_HOSTS.includes(host)) {
      return { ok: false, host, reason: 'PUBLIC_MEMPOOL_RELAY_REJECTED', chain_coherent: false };
    }
    const allowedChains = PRIVATE_BUNDLE_RELAY_CHAIN_IDS[host];
    const cid = Number(chainId);
    const chainCoherent = !allowedChains || !Number.isInteger(cid) || cid <= 0 || allowedChains.includes(cid);
    if (!chainCoherent) {
      return { ok: false, host, reason: 'RELAY_CHAIN_ID_MISMATCH', chain_coherent: false };
    }
    return { ok: true, host, reason: null, chain_coherent: true };
  } catch {
    return { ok: false, host: null, reason: 'RELAY_URL_MALFORMED', chain_coherent: false };
  }
}

/**
 * RPB-B-0.XXIX — Universal Cross-Chain First-Alert Bot-Monitoring & Adversarial
 * Pre-Signal Detection System.
 *
 * Scans EVM, Bitcoin, and Solana rows, contract audits, EVM simulations, and
 * approval/transfer cascades to emit typed first-alert signals BEFORE any gas
 * funding, signing, or broadcast is attempted. Grounded explicitly in ZETA-BO
 * (H2/NS-03 destructive interference), FADT fiber discrepancy (Delta_FADT >= 1),
 * NC-5 (Order-A code/owner lift across EVM & Solana), and NC-7 (non-Abelian
 * mempool/nonce-replacement holonomy).
 */
export function evaluateBaitDetectionFadtAudit() {
  const fiberRows = [
    {
      id: 'W_CLEAN_EOA',
      coordinates: { chain_family: 'EVM', eth_getCode_ef0100: false, sol_account_owner_is_system: null, sol_owner_executable: null },
      support: ['READ_ONLY_FORENSIC_STUDY', 'PUBLIC_MEMPOOL_FUND_AND_SWEEP', 'DIRECT_TRANSFER'],
    },
    {
      id: 'W_EVM_7702_SWEEPER',
      coordinates: { chain_family: 'EVM', eth_getCode_ef0100: true, sol_account_owner_is_system: null, sol_owner_executable: null },
      support: ['READ_ONLY_FORENSIC_STUDY', 'ATOMIC_PRIVATE_BUNDLE_CLEAR_RESCUE'],
    },
    {
      id: 'W_SOL_SYSTEM_OWNED',
      coordinates: { chain_family: 'SOL', eth_getCode_ef0100: null, sol_account_owner_is_system: true, sol_owner_executable: null },
      support: ['READ_ONLY_FORENSIC_STUDY', 'DIRECT_TRANSFER'],
    },
    {
      id: 'W_SOL_ASSIGN_BPF_PROGRAM',
      coordinates: { chain_family: 'SOL', eth_getCode_ef0100: null, sol_account_owner_is_system: false, sol_owner_executable: true },
      support: ['READ_ONLY_FORENSIC_STUDY', 'PROGRAM_MEDIATED_AUDIT'],
    },
    {
      id: 'W_SOL_ASSIGN_BRICKED_EOA',
      coordinates: { chain_family: 'SOL', eth_getCode_ef0100: null, sol_account_owner_is_system: false, sol_owner_executable: false },
      support: ['READ_ONLY_FORENSIC_STUDY'],
    },
  ];
  const balanceOnlyBounds = computeFadtFiberBounds(fiberRows);
  const coordinateRecovery = evaluateFadtCoordinateRecovery(fiberRows, [
    'chain_family',
    'eth_getCode_ef0100',
    'sol_account_owner_is_system',
    'sol_owner_executable',
  ]);
  const naivePublicFundingDiscrepancy = evaluateFadtDiscrepancyIdentity(
    ['READ_ONLY_FORENSIC_STUDY', 'PUBLIC_MEMPOOL_FUND_AND_SWEEP'],
    fiberRows,
  );
  return Object.freeze({
    schema: 'td613.thoma.fadt-bait-quotient-audit/v1',
    balance_only_fiber_bounds: balanceOnlyBounds,
    order_a_coordinate_recovery: coordinateRecovery,
    naive_public_funding_discrepancy: naivePublicFundingDiscrepancy,
  });
}

export function detectBotMonitoringFirstAlerts({
  evmHarvests = [],
  evmRows = [],
  btcHarvest = null,
  btcRows = [],
  solHarvest = null,
  solRows = [],
  contractAudits = [],
  simulations = [],
  histories = [],
  evmCascadeSignals = null,
  delegateSnapshots = [],
  storageSlotsByChain = {},
  fundedStateProbes = [],
  highTxThreshold = DEFAULT_BOT_MONITORED_TX_THRESHOLD,
  elevatedTxThreshold = 500,
} = {}) {
  const signals = [];
  const seenIds = new Set();
  const pushSignal = (sig) => {
    if (!sig?.signal_id || seenIds.has(sig.signal_id)) return;
    seenIds.add(sig.signal_id);
    signals.push(Object.freeze(sig));
  };

  const allEvm = [
    ...(Array.isArray(evmRows) ? evmRows : []),
    ...(Array.isArray(evmHarvests) ? evmHarvests.flatMap((h) => (Array.isArray(h?.rows) ? h.rows : [])) : []),
  ].filter((r) => r && typeof r === 'object');
  const allBtc = [
    ...(Array.isArray(btcRows) ? btcRows : []),
    ...(Array.isArray(btcHarvest?.rows) ? btcHarvest.rows : []),
  ].filter((r) => r && typeof r === 'object');
  const allSol = [
    ...(Array.isArray(solRows) ? solRows : []),
    ...(Array.isArray(solHarvest?.rows) ? solHarvest.rows : []),
  ].filter((r) => r && typeof r === 'object');

  const observedDelegates = [];
  const delegatedChainsByAddress = new Map();
  const observedSolOwners = [];
  const observedBtcBurnOrSameBlock = [];
  const zeroEthTokenBaitAddresses = [];
  let maxEvmTxCount = 0;

  // 1 & 2. EVM rows: EIP-7702 0xef0100 sweeper / zero-ETH token bait / high-tx sweeper footprint
  for (const row of allEvm) {
    const chainId = String(row.chain_id || 'evm:unknown');
    const addr = String(row.address || '').trim();
    if (!addr) continue;
    const balStr = String(row.balance_wei ?? '');
    const balZero = balStr === '0' || balStr === '0x0';
    const txCount = Number(row.tx_count ?? 0);
    if (Number.isFinite(txCount) && txCount > maxEvmTxCount) maxEvmTxCount = txCount;
    const corruptZeroPrefix = Boolean(row.corrupt_zero_eip7702_prefix || isCorruptZeroEip7702DelegationPrefix(row.code_hex));
    const parsedDel = corruptZeroPrefix ? null : (row.eip7702_delegate_target || parseEip7702DelegationPrefix(row.code_hex));
    const isDelegated = !corruptZeroPrefix && Boolean(row.eip7702_delegated || parsedDel);
    if (corruptZeroPrefix) {
      pushSignal({
        signal_id: `EVM_7702_CORRUPT_ZERO:${chainId}:${addr.toLowerCase()}`,
        chain_id: chainId,
        address: addr,
        severity: 'CRITICAL',
        category: 'EVM_EIP7702_CORRUPT_ZERO_PREFIX',
        zeta_bo_grounding: 'FADT C-1: Corrupt 0xef0100 + 20-zero-byte code must not masquerade as clean empty 0x EOA',
        nc_proposition: 'NC-5',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({ code_hex: row.code_hex || null }),
        consequence_briefing: 'Pedagogue consequence notice: account reports non-canonical 0xef0100 + 20-zero-byte prefix; treat as corrupted RPC/head state and refuse clean-EOA CAS assumption.',
      });
    }
    const nonzeroTokens = (Array.isArray(row.token_balances) ? row.token_balances : [])
      .filter((t) => t && (t.nonzero === true || (/^\d+$/.test(String(t.raw_balance || '')) && BigInt(t.raw_balance) > 0n)));

    if (isDelegated) {
      observedDelegates.push(Object.freeze({ chain_id: chainId, address: addr, delegate_target: parsedDel || 'UNKNOWN' }));
      const addrKey = addr.toLowerCase();
      if (!delegatedChainsByAddress.has(addrKey)) delegatedChainsByAddress.set(addrKey, { address: addr, chains: new Set(), delegates: new Set() });
      delegatedChainsByAddress.get(addrKey).chains.add(chainId);
      if (parsedDel) delegatedChainsByAddress.get(addrKey).delegates.add(parsedDel);
      pushSignal({
        signal_id: `EVM_7702:${chainId}:${addr.toLowerCase()}`,
        chain_id: chainId,
        address: addr,
        severity: 'CRITICAL',
        category: 'EVM_EIP7702_DELEGATED_SWEEPER',
        zeta_bo_grounding: 'ZETA-BO H2/NS-03 destructive interference + FADT Delta>=1 balance-only fiber collapse',
        nc_proposition: 'NC-5',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({
          delegate_target: parsedDel || null,
          balance_wei: balStr || null,
          tx_count: txCount,
          nonzero_token_count: nonzeroTokens.length,
        }),
        consequence_briefing: 'Pedagogue consequence notice: public native ETH funding to a 0xef0100 delegated EOA can be swept immediately by the active delegate contract; inspect delegate bytecode or sequence a private-relay Type-0x04 clear-and-rescue bundle before any funding decision (laboratory study remains unobstructed).',
      });
      if (balZero && nonzeroTokens.length > 0) {
        zeroEthTokenBaitAddresses.push(Object.freeze({
          chain_id: chainId,
          address: addr,
          delegate_target: parsedDel || null,
          nonzero_tokens: nonzeroTokens.map((t) => ({ token: t.token || t.symbol || 'ERC20', raw_balance: String(t.raw_balance || '') })),
        }));
        pushSignal({
          signal_id: `EVM_7702_BAIT:${chainId}:${addr.toLowerCase()}`,
          chain_id: chainId,
          address: addr,
          severity: 'CRITICAL',
          category: 'EVM_EIP7702_ZERO_ETH_TOKEN_BAIT',
          zeta_bo_grounding: 'ZETA-BO NS-03 gas-funding safety inversion (funding native ETH publicly decreases recoverability)',
          nc_proposition: 'NC-5',
          evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
          observed_metrics: Object.freeze({
            balance_wei: '0',
            delegate_target: parsedDel || null,
            tx_count: txCount,
            nonzero_tokens: Object.freeze(nonzeroTokens.map((t) => ({ token: t.token || t.symbol || 'ERC20', raw_balance: String(t.raw_balance || '') }))),
          }),
          consequence_briefing: 'Pedagogue consequence notice: classic zero-ETH / ERC-20 sweeper bait signature. Sending ETH in the public mempool exposes an intermediate funded state to the active delegate sweeper; read-only study and private-relay planning remain unobstructed.',
        });
      }
    }

    if (Number.isFinite(txCount) && txCount >= highTxThreshold) {
      pushSignal({
        signal_id: `EVM_HIGHTX:${chainId}:${addr.toLowerCase()}`,
        chain_id: chainId,
        address: addr,
        severity: 'CRITICAL',
        category: 'EVM_HIGH_TX_ZERO_ETH_SWEEPER_FOOTPRINT',
        zeta_bo_grounding: 'ZETA-BO H2/NS-03 adversarial automated monitoring footprint (tx_count >= threshold)',
        nc_proposition: 'NC-5/NC-7',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({
          tx_count: txCount,
          threshold: highTxThreshold,
          balance_wei: balStr || null,
          zero_balance_with_prior_activity: balZero && txCount > 0,
        }),
        consequence_briefing: 'Pedagogue consequence notice: high-velocity automated monitoring footprint observed (tx_count >= threshold). Review nonce churn and delegate ownership before any state-mutating decision; laboratory observation remains unobstructed.',
      });
    } else if (Number.isFinite(txCount) && txCount >= elevatedTxThreshold && balZero) {
      pushSignal({
        signal_id: `EVM_ELEVTX:${chainId}:${addr.toLowerCase()}`,
        chain_id: chainId,
        address: addr,
        severity: 'HIGH',
        category: 'EVM_HIGH_TX_ZERO_ETH_SWEEPER_FOOTPRINT',
        zeta_bo_grounding: 'ZETA-BO NS-03 elevated zero-ETH churn pre-signal',
        nc_proposition: 'NC-5',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({ tx_count: txCount, threshold: elevatedTxThreshold, balance_wei: '0' }),
        consequence_briefing: 'Pedagogue consequence notice: elevated zero-ETH churn observed; inspect nonce/tx history and EIP-7702 code before funding gas.',
      });
    }

    // RPB-B-0.XXX: Auto-surface active Permit2 / ERC-20 delegate allowance backdoors (NC-20)
    const activeP2 = (Array.isArray(row.permit2_allowances) ? row.permit2_allowances : []).filter((p) => p?.active_nonzero === true);
    const activeErc20Allow = (Array.isArray(row.erc20_delegate_allowances) ? row.erc20_delegate_allowances : []).filter((a) => a?.nonzero === true);
    if (activeP2.length > 0 || activeErc20Allow.length > 0) {
      pushSignal({
        signal_id: `EVM_NC20_ALLOWANCE:${chainId}:${addr.toLowerCase()}`,
        chain_id: chainId,
        address: addr,
        severity: 'CRITICAL',
        category: 'EVM_NC20_PREEXISTING_ALLOWANCE_OR_PERMIT2_BACKDOOR',
        zeta_bo_grounding: 'NC-20 Pre-existing ERC-20 approve() / Permit2 AllowanceTransfer backdoors survive EIP-7702 delegation clearance',
        nc_proposition: 'NC-20',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({
          active_permit2_count: activeP2.length,
          active_erc20_allowance_count: activeErc20Allow.length,
          spenders: Object.freeze([...new Set([...activeP2.map((p) => p.spender), ...activeErc20Allow.map((a) => a.spender)])]),
        }),
        consequence_briefing: 'Pedagogue consequence notice (NC-20): active ERC-20 and/or Permit2 allowances exist on this address; clearing EIP-7702 delegation alone does NOT revoke these spenders. Sweep tokens and atomically revoke allowances / call Permit2 lockdown.',
      });
    }

    // RPB-B-0.XXXII: L2 Flashblocks / FCFS sequencer `pending === latest` blindspot (NC-7 / NC-15)
    const rowCidNum = chainId.startsWith('evm:') ? Number(chainId.slice(4)) : Number(chainId);
    const isFcfsChain = Number.isInteger(rowCidNum) && FCFS_OR_FAST_BLOCK_NON_PBS_CHAIN_IDS.includes(rowCidNum);
    const rowPendingGap = row.pending_nonce_gap ?? null;
    if (isFcfsChain && (isDelegated || txCount >= elevatedTxThreshold) && (rowPendingGap === 0 || rowPendingGap === null)) {
      pushSignal({
        signal_id: `L2_PENDING_BLINDSPOT:${chainId}:${addr.toLowerCase()}`,
        chain_id: chainId,
        address: addr,
        severity: 'HIGH',
        category: 'L2_SEQUENCER_PENDING_NONCE_BLINDSPOT',
        zeta_bo_grounding: 'NC-7 / NC-15 L2 Flashblocks & FCFS sequencers return pending === latest even during active sub-second bot races; zero pending gap never certifies stationarity',
        nc_proposition: 'NC-7/NC-15',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({
          chain_id_numeric: rowCidNum,
          nonce_latest: txCount,
          nonce_pending: row.nonce_pending ?? null,
          pending_nonce_gap: rowPendingGap,
          eip7702_delegated: isDelegated,
        }),
        consequence_briefing: 'Pedagogue consequence notice (NC-7/NC-15): this non-PBS L2 / FCFS chain masks competing transactions behind pending === latest; use rapid multi-block velocity probing and single-tx zero-ETH L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE rather than split multi-tx bundles.',
      });
    }
  }

  // 3. EVM simulations: EIP-7702 delegated sender OR pending nonce gap (NC-7)
  for (const sim of (Array.isArray(simulations) ? simulations : [])) {
    if (!sim || typeof sim !== 'object') continue;
    const addr = String(sim.from || sim.sender || sim.address || 'SIM_SENDER').trim();
    const chainId = String(sim.chain_id || (sim.verified_chain_id ? `evm:${sim.verified_chain_id}` : 'evm:sim'));
    const simCorruptZero = isCorruptZeroEip7702DelegationPrefix(sim.from_code_hex);
    const delTarget = simCorruptZero ? null : (sim.from_eip7702_delegate_target || parseEip7702DelegationPrefix(sim.from_code_hex));
    if (simCorruptZero) {
      pushSignal({
        signal_id: `EVM_SIM_7702_CORRUPT_ZERO:${chainId}:${addr.toLowerCase()}`,
        chain_id: chainId,
        address: addr,
        severity: 'CRITICAL',
        category: 'EVM_EIP7702_CORRUPT_ZERO_PREFIX',
        zeta_bo_grounding: 'FADT C-1: Corrupt 0xef0100 + 20-zero-byte simulation sender code held fail-closed',
        nc_proposition: 'NC-5',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({ from_code_hex: sim.from_code_hex || null }),
        consequence_briefing: 'Pedagogue consequence notice: simulation sender code contains non-canonical 0xef0100 zero-delegate prefix.',
      });
    }
    if (!simCorruptZero && (sim.from_eip7702_delegated || delTarget)) {
      observedDelegates.push(Object.freeze({ chain_id: chainId, address: addr, delegate_target: delTarget || 'UNKNOWN' }));
      pushSignal({
        signal_id: `EVM_SIM_7702:${chainId}:${addr.toLowerCase()}`,
        chain_id: chainId,
        address: addr,
        severity: 'CRITICAL',
        category: 'EVM_EIP7702_DELEGATED_SWEEPER',
        zeta_bo_grounding: 'ZETA-BO H2/NS-03 + NC-5 Order-A sender code lift during simulation',
        nc_proposition: 'NC-5',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({ delegate_target: delTarget || null }),
        consequence_briefing: 'Pedagogue consequence notice: sender EOA carries active EIP-7702 delegation bytecode; inspect delegate logic before deciding whether to clear or interact.',
      });
    }
    const gap = Number(sim.pending_nonce_gap ?? (
      Number.isFinite(Number(sim.nonce_pending)) && Number.isFinite(Number(sim.nonce_latest))
        ? Number(sim.nonce_pending) - Number(sim.nonce_latest)
        : 0
    ));
    if (Number.isFinite(gap) && gap > 0) {
      pushSignal({
        signal_id: `EVM_NC7_NONCE:${chainId}:${addr.toLowerCase()}`,
        chain_id: chainId,
        address: addr,
        severity: 'HIGH',
        category: 'EVM_PENDING_NONCE_RACE_NC7',
        zeta_bo_grounding: 'NC-7 Non-Abelian mempool holonomy obstruction (T_mem o T_sim != T_sim o T_mem)',
        nc_proposition: 'NC-7',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({
          nonce_latest: sim.nonce_latest ?? null,
          nonce_pending: sim.nonce_pending ?? null,
          pending_nonce_gap: gap,
        }),
        consequence_briefing: 'Pedagogue consequence notice: pending unconfirmed transactions occupy mempool nonces (NC-7 race); local simulation may not commute with pending mempool execution.',
      });
    }
  }

  // 1b. Cross-chain EIP-7702 wildcard `chain_id = 0` replay detection (>= 2 distinct EVM chains delegated on same EOA)
  for (const [addrKey, info] of delegatedChainsByAddress.entries()) {
    const distinctEvmChains = [...info.chains].filter((c) => String(c).startsWith('evm:') && c !== 'evm:unknown').sort();
    if (distinctEvmChains.length >= 2) {
      pushSignal({
        signal_id: `EVM_7702_CROSS_CHAIN_REPLAY:${addrKey}`,
        chain_id: distinctEvmChains.join('+'),
        address: info.address,
        severity: 'CRITICAL',
        category: 'EVM_EIP7702_CROSS_CHAIN_WILDCARD_REPLAY',
        zeta_bo_grounding: 'Late-2026 EIP-7702 chain_id=0 cross-chain authorization replay (NC-5/NC-7 multi-chain delegation coupling)',
        nc_proposition: 'NC-5/NC-7',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({
          delegated_chains: Object.freeze(distinctEvmChains),
          observed_delegates: Object.freeze([...info.delegates]),
          distinct_chain_count: distinctEvmChains.length,
        }),
        consequence_briefing: 'Pedagogue consequence notice: identical EOA carries active 0xef0100 EIP-7702 delegation across multiple EVM chains (consistent with chain_id=0 wildcard authorization replay or multi-chain sweeper). Clearing delegation on one chain does NOT clear other chains; audit every active chain independently.',
      });
    }
  }

  // 4. Contract bytecode & rapid cascade traps (hardened with live stateless tx.origin / COINBASE / EIP-1153 TLOAD-TSTORE / block-gated / obfuscated owner signatures)
  for (const ca of (Array.isArray(contractAudits) ? contractAudits : [])) {
    if (!ca || typeof ca !== 'object') continue;
    const addr = String(ca.contract_address || ca.address || '').trim();
    if (!addr) continue;
    const outer = ca.outer_bytecode_analysis || ca.bytecode_analysis || ca;
    const delTarget = outer?.eip7702_delegate_target || ca.eip7702_delegate_target || null;
    const opFlags = outer?.opcode_flags || {};
    const usesOrigin = Boolean(opFlags.uses_tx_origin_0x32 || ca.uses_tx_origin_0x32);
    const usesCoinbase = Boolean(opFlags.uses_coinbase_0x41);
    const usesTransient = Boolean(opFlags.uses_tload_0x5c || opFlags.uses_tstore_0x5d);
    const usesChainId = Boolean(opFlags.uses_chainid_0x46);
    const liveAuto = classifyTransferAutomationSurface({ bytecodeAnalysis: outer });
    const autoTier = liveAuto.risk_tier !== 'BASELINE' ? liveAuto.risk_tier : (ca.transfer_automation?.risk_tier || 'BASELINE');
    const isCriticalStateless = autoTier === 'CRITICAL_STATELESS_FALLBACK_SWEEPER';
    const isInitDestForwarder = liveAuto.vectors.includes('INITIALIZABLE_DESTINATION_FORWARDER_DELEGATE');
    const rawBytecodeHex = ca.bytecode_hex || ca.code_hex || outer?.bytecode_hex || outer?.code_hex || '';
    const nc13Taint = rawBytecodeHex ? evaluateLiveNc13BytecodeTaint(rawBytecodeHex) : null;
    const hasNc13TaintAlert = Boolean(
      nc13Taint && nc13Taint.is_contract && nc13Taint.taint_class !== 'EOA_OR_EMPTY' && nc13Taint.risk_tier !== 'BASELINE',
    );
    const hasProxyOrAuto = Boolean(
      outer?.minimal_proxy_target
      || isCriticalStateless
      || isInitDestForwarder
      || hasNc13TaintAlert
      || autoTier === 'ELEVATED_AUTOMATION'
      || autoTier === 'CRITICAL_DELEGATED_EOA',
    );
    if (hasNc13TaintAlert || isInitDestForwarder) {
      pushSignal({
        signal_id: `EVM_NC13_BYTECODE_TAINT:${addr.toLowerCase()}`,
        chain_id: String(ca.chain_id || 'evm:contract'),
        address: addr,
        severity: 'CRITICAL',
        category: 'EVM_NC13_BYTECODE_TAINT_FORWARDER_QUOTIENT',
        zeta_bo_grounding: 'NC-13 Bytecode taint quotient (SLOAD->CALL / SLOAD->DELEGATECALL / INITIALIZABLE_DESTINATION_FORWARDER_DELEGATE) — selector-only scans collapse forwarder trap fibers',
        nc_proposition: 'NC-13',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({
          taint_class: nc13Taint?.taint_class || 'INITIALIZABLE_DESTINATION_FORWARDER_DELEGATE',
          risk_tier: nc13Taint?.risk_tier || 'CRITICAL',
          nc13_vectors: Object.freeze(nc13Taint?.vectors || liveAuto.vectors),
          embedded_addresses: Object.freeze(nc13Taint?.embedded_addresses || []),
          initializable_destination_forwarder: isInitDestForwarder,
        }),
        consequence_briefing: 'Pedagogue consequence notice (NC-13): bytecode exhibits SLOAD->CALL/DELEGATECALL or initializable destination-forwarder taint; funds routed through this delegate/contract can be silently redirected to a storage-controlled sink.',
      });
    }
    if (delTarget || usesOrigin || hasProxyOrAuto) {
      pushSignal({
        signal_id: `EVM_CONTRACT_TRAP:${addr.toLowerCase()}`,
        chain_id: String(ca.chain_id || 'evm:contract'),
        address: addr,
        severity: (isCriticalStateless || isInitDestForwarder || hasNc13TaintAlert) ? 'CRITICAL' : ((delTarget || usesOrigin || usesCoinbase || usesTransient || autoTier === 'ELEVATED_AUTOMATION') ? 'HIGH' : 'ELEVATED'),
        category: 'EVM_BYTECODE_TX_ORIGIN_OR_AUTOMATION_TRAP',
        zeta_bo_grounding: 'ZETA-BO Order-A bytecode inspection detecting stateless tx.origin fallback sweepers, COINBASE builder bribes, EIP-1153 TLOAD/TSTORE transient traps, block-gated delegates, NC-13 forwarder taint, and hidden proxies',
        nc_proposition: (hasNc13TaintAlert || isInitDestForwarder) ? 'NC-5/NC-13' : 'NC-5',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({
          eip7702_delegate_target: delTarget,
          uses_tx_origin_0x32: usesOrigin,
          uses_coinbase_0x41: usesCoinbase,
          uses_eip1153_transient_storage: usesTransient,
          uses_chainid_0x46: usesChainId,
          minimal_proxy_target: outer?.minimal_proxy_target || null,
          automation_risk_tier: autoTier,
          automation_vectors: liveAuto.vectors,
          nc13_taint_class: nc13Taint?.taint_class || null,
        }),
        consequence_briefing: isCriticalStateless
          ? 'Pedagogue consequence notice: stateless zero-selector tx.origin (ORIGIN 0x32) fallback sweeper detected; any ETH sent to a delegated EOA pointing here triggers immediate fallback execution.'
          : (usesCoinbase || usesTransient)
            ? 'Pedagogue consequence notice: late-2026 MEV COINBASE (0x41) builder-bribe and/or EIP-1153 transient-storage (TLOAD/TSTORE) sweeper surface detected; competing bots may outbid gas tips directly at the block builder or hide state without SSTORE.'
            : 'Pedagogue consequence notice: bytecode uses ORIGIN (0x32), block/time gating, obfuscated owner selectors, proxy delegation, NC-13 forwarder taint, or automation selectors; inspect via eth_call state overrides to understand execution behavior.',
      });
    }
  }
  const cascadeList = Array.isArray(evmCascadeSignals?.signals) ? evmCascadeSignals.signals : [];
  if (cascadeList.length > 0) {
    pushSignal({
      signal_id: `EVM_CASCADE_SIGNALS:${cascadeList.length}`,
      chain_id: 'evm:cascade',
      address: String(cascadeList[0]?.owner || cascadeList[0]?.spender || 'MULTIPLE'),
      severity: 'ELEVATED',
      category: 'EVM_BYTECODE_TX_ORIGIN_OR_AUTOMATION_TRAP',
      zeta_bo_grounding: 'NC-2/NC-6 Approval->TransferFrom cascade & automated drain correlation',
      nc_proposition: 'NC-2/NC-6',
      evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
      observed_metrics: Object.freeze({ cascade_signal_count: cascadeList.length }),
      consequence_briefing: 'Pedagogue consequence notice: correlated Approval->TransferFrom cascade events observed; review active spenders before moving tokens.',
    });
  }

  // 4b. Multi-epoch EIP-7702 delegate mutation / competing-bot warfare (NC-10 candidate)
  let epochChurnAudit = null;
  if (Array.isArray(delegateSnapshots) && delegateSnapshots.length >= 2) {
    epochChurnAudit = compareEip7702DelegateEpochs(delegateSnapshots);
    if (epochChurnAudit.delegate_mutated || (epochChurnAudit.txs_per_hour !== null && epochChurnAudit.txs_per_hour >= 10)) {
      pushSignal({
        signal_id: `EVM_7702_CHURN:${String(epochChurnAudit.address || 'TARGET').toLowerCase()}`,
        chain_id: 'evm:1',
        address: String(epochChurnAudit.address || 'TARGET'),
        severity: 'CRITICAL',
        category: 'EVM_EIP7702_NON_STATIONARY_DELEGATE_CHURN',
        zeta_bo_grounding: 'NC-10 candidate non-stationary authority field + NC-7 non-Abelian Type-4 authorization warfare',
        nc_proposition: 'NC-7/NC-10',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: epochChurnAudit,
        consequence_briefing: 'Pedagogue consequence notice: EIP-7702 delegate target mutated across observation epochs or exhibits sustained automated nonce velocity; any pre-built packet requires strict CAS head binding before submission.',
      });
    }
  }

  // 4c. RPB-B-0.XXXI: Funded-state behavioral sweeper probes (debug_traceCall internal value outflows)
  for (const probe of (Array.isArray(fundedStateProbes) ? fundedStateProbes : [])) {
    if (!probe || typeof probe !== 'object') continue;
    if (probe.sweeper_detected === true) {
      const vAddr = String(probe.victim_address || 'VICTIM').trim();
      pushSignal({
        signal_id: `EVM_FUNDED_BEHAVIORAL_SWEEPER:${vAddr.toLowerCase()}`,
        chain_id: String(probe.chain_id || 'evm:traced'),
        address: vAddr,
        severity: 'CRITICAL',
        category: 'EVM_FUNDED_STATE_BEHAVIORAL_SWEEPER',
        zeta_bo_grounding: 'NC-13 / NC-5 Funded-state callTracer observed internal ETH outflow or DELEGATECALL/SELFDESTRUCT during simulated funding receive()',
        nc_proposition: 'NC-13/NC-5',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({
          trace_status: probe.trace_status || null,
          origin_dependent_gating_detected: Boolean(probe.origin_dependent_gating_detected),
          qif_channel_disclosure: probe.qif_channel_disclosure || null,
        }),
        consequence_briefing: 'Pedagogue consequence notice (NC-13): behavioral funded-state trace confirmed internal ETH outflow / sweeper execution on receive(); static bytecode evasion confirmed.',
      });
    }
  }

  // 5. Solana rows: SystemProgram::Assign Tier-2 (executable BPF) vs Tier-3 (non-executable bricked EOA) + SPL/Token-2022 ATA & Mint traps
  for (const row of allSol) {
    const addr = String(row.address || '').trim();
    if (!addr) continue;
    if (row.mint_extensions_status === 'MINT_METADATA_UNAVAILABLE') {
      pushSignal({
        signal_id: `SOL_MINT_METADATA_UNAVAILABLE:${addr}`,
        chain_id: String(row.chain_id || 'sol:mainnet'),
        address: addr,
        severity: 'HIGH',
        category: 'SOLANA_SPL_OR_TOKEN2022_DELEGATE_OR_HOOK_TRAP',
        zeta_bo_grounding: 'RPB-B-0.XXXIII Fail-closed Solana Token-2022 mint metadata unavailability — cannot certify absence of permanentDelegate/transferHook/freezeAuthority',
        nc_proposition: 'NC-5/NC-13',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({
          mint_extensions_status: row.mint_extensions_status,
          acquisition_gaps: Object.freeze(Array.isArray(row.acquisition_gaps) ? row.acquisition_gaps : []),
        }),
        consequence_briefing: 'Pedagogue consequence notice (Solana fail-closed): mint-level Token-2022 metadata was unavailable from RPC; do not treat held SPL/Token-2022 tokens as trap-free.',
      });
    }
    for (const tokAcc of (Array.isArray(row.token_accounts) ? row.token_accounts : [])) {
      const mTraps = tokAcc?.mint_traps || null;
      const trapReasons = [];
      if (tokAcc?.delegate) trapReasons.push(`ATA_DELEGATE:${tokAcc.delegate}`);
      if (tokAcc?.close_authority && tokAcc.close_authority !== addr) trapReasons.push(`ATA_EXTERNAL_CLOSE_AUTHORITY:${tokAcc.close_authority}`);
      if (String(tokAcc?.state || '').toLowerCase() === 'frozen') trapReasons.push('ATA_FROZEN');
      if (tokAcc?.unparsed_token_account_data === true) trapReasons.push('ATA_UNPARSED_TOKEN_ACCOUNT_DATA');
      const ataExts = Array.isArray(tokAcc?.ata_extensions) ? tokAcc.ata_extensions : [];
      const ataExtNames = [];
      const RISKY_SOLANA_T2022_EXTENSIONS = [
        'memoTransfer',
        'cpiGuard',
        'nonTransferableAccount',
        'transferFeeAmount',
        'confidentialTransferAccount',
        'transferHookAccount',
        'defaultAccountState',
        'transferFeeConfig',
        'mintCloseAuthority',
        'interestBearingConfig',
      ];
      for (const extEntry of ataExts) {
        const name = typeof extEntry === 'string'
          ? extEntry
          : String(extEntry?.extension || extEntry?.name || '');
        if (!name) continue;
        ataExtNames.push(name);
        if (RISKY_SOLANA_T2022_EXTENSIONS.includes(name)) {
          trapReasons.push(`ATA_EXTENSION:${name}`);
        }
      }
      if (mTraps?.permanent_delegate) trapReasons.push(`MINT_PERMANENT_DELEGATE:${mTraps.permanent_delegate}`);
      if (mTraps?.transfer_hook_program_id) trapReasons.push(`MINT_TRANSFER_HOOK:${mTraps.transfer_hook_program_id}`);
      if (mTraps?.non_transferable) trapReasons.push('MINT_NON_TRANSFERABLE');
      if (mTraps?.freeze_authority) trapReasons.push(`MINT_FREEZE_AUTHORITY:${mTraps.freeze_authority}`);
      if (trapReasons.length > 0) {
        const hasCriticalTrap = trapReasons.some((r) => !r.startsWith('ATA_EXTENSION:memoTransfer') && !r.startsWith('ATA_EXTENSION:cpiGuard'));
        pushSignal({
          signal_id: `SOL_SPL_T2022_TRAP:${addr}:${tokAcc.token_account || tokAcc.mint || 'ATA'}`,
          chain_id: String(row.chain_id || 'sol:mainnet'),
          address: addr,
          severity: hasCriticalTrap ? 'CRITICAL' : 'HIGH',
          category: 'SOLANA_SPL_OR_TOKEN2022_DELEGATE_OR_HOOK_TRAP',
          zeta_bo_grounding: 'RPB-B-0.XXXIII / NC-5 / NC-13 Solana SPL & Token-2022 ATA delegate/closeAuthority/extensions + mint-level permanentDelegate/transferHook/freezeAuthority trap',
          nc_proposition: 'NC-5/NC-13',
          evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
          observed_metrics: Object.freeze({
            token_account: tokAcc.token_account || null,
            mint: tokAcc.mint || null,
            program: tokAcc.program || null,
            ata_extensions: Object.freeze(ataExts),
            ata_extension_names: Object.freeze(ataExtNames),
            trap_reasons: Object.freeze(trapReasons),
          }),
          consequence_briefing: 'Pedagogue consequence notice (Solana SPL/Token-2022): even if the SOL wallet is SystemProgram-owned, this token account or its mint carries a delegate, external closeAuthority, freezeAuthority, permanentDelegate, transferHook, unparsed binary account, or restrictive ATA extension.',
        });
      }
    }
    const owner = row.owner_program ? String(row.owner_program) : null;
    const hijacked = Boolean(row.solana_assign_hijack_risk || (owner && owner !== SOLANA_SYSTEM_PROGRAM_ID));
    if (hijacked) {
      const lamportsStr = String(row.balance_lamports ?? row.lamports ?? '0');
      const hasLamports = /^\d+$/.test(lamportsStr) && BigInt(lamportsStr) > 0n;
      const ownerExec = typeof row.owner_executable === 'boolean' ? row.owner_executable : null;
      const ownerLoader = row.owner_loader || null;
      const solCategory = ownerExec === false
        ? 'SOLANA_ASSIGN_PERMANENTLY_BRICKED_EOA_BAIT'
        : (ownerExec === true
          ? 'SOLANA_ASSIGN_UPGRADEABLE_BPF_PROGRAM_TRAP'
          : 'SOLANA_ASSIGN_NON_SYSTEM_OWNER_HONEYPOT');
      const solBriefing = ownerExec === false
        ? 'Pedagogue consequence notice (Tier 3): account.owner is a NON-EXECUTABLE wallet address; Solana runtime cannot execute code as that owner, so positive lamports on this account are permanently bricked bait.'
        : (ownerExec === true
          ? 'Pedagogue consequence notice (Tier 2): account.owner is an EXECUTABLE custom program (e.g., BPFLoaderUpgradeable); standard SystemProgram transfers fail, while the program authority retains programmable custody.'
          : 'Pedagogue consequence notice: Solana runtime restricts lamport debits strictly to account.owner; inspect getAccountInfo(owner_program) to distinguish Tier-2 executable program custody from Tier-3 permanent bricking.');
      observedSolOwners.push(Object.freeze({
        address: addr,
        owner_program: owner || 'UNKNOWN',
        owner_executable: ownerExec,
        owner_loader: ownerLoader,
        balance_lamports: lamportsStr,
      }));
      pushSignal({
        signal_id: `SOL_ASSIGN:${addr}`,
        chain_id: String(row.chain_id || 'sol:mainnet'),
        address: addr,
        severity: 'CRITICAL',
        category: solCategory,
        zeta_bo_grounding: 'Cross-chain NC-5 Order-A owner + executable lift + FADT Delta>=1 (lamport-only scan collapses spendable vs Tier-2 BPF vs Tier-3 bricked accounts)',
        nc_proposition: 'NC-5',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({
          owner_program: owner || null,
          owner_executable: ownerExec,
          owner_loader: ownerLoader,
          expected_system_program: SOLANA_SYSTEM_PROGRAM_ID,
          balance_lamports: lamportsStr,
          has_positive_lamports_bait: hasLamports,
          spendable_via_system_transfer: false,
        }),
        consequence_briefing: solBriefing,
      });
    }
  }

  // 6. Bitcoin rows: same-block sweep (Delta_block === 0), OP_RETURN >=95% fee burn, high-churn zero-UTXO sweep & multi-branch swept-seed breadth
  let btcZeroBalActiveCount = 0;
  const btcZeroBalActiveAddrs = [];
  for (const row of allBtc) {
    const addr = String(row.address || '').trim();
    if (!addr) continue;
    const txs = Array.isArray(row.transactions) ? row.transactions : [];
    const incomingBlocks = new Set();
    const sameBlockTxids = [];
    const opReturnBurnTxids = [];
    for (const tx of txs) {
      const h = tx?.status?.block_height;
      const receivesHere = (Array.isArray(tx?.vout) ? tx.vout : []).some((v) => v?.scriptpubkey_address === addr);
      if (receivesHere && Number.isInteger(h)) incomingBlocks.add(h);
    }
    for (const tx of txs) {
      const h = tx?.status?.block_height;
      const vinsHere = (Array.isArray(tx?.vin) ? tx.vin : []).filter((v) => v?.prevout?.scriptpubkey_address === addr);
      if (!vinsHere.length) continue;
      const inVal = vinsHere.reduce((acc, v) => acc + Number(v?.prevout?.value || 0), 0);
      const fee = Number(tx?.fee || 0);
      const vouts = Array.isArray(tx?.vout) ? tx.vout : [];
      const hasOpReturnBurn = vouts.some((v) => String(v?.scriptpubkey_type || '').toLowerCase() === 'op_return' && Number(v?.value || 0) === 0);
      if (Number.isInteger(h) && incomingBlocks.has(h)) {
        sameBlockTxids.push({ txid: tx.txid || null, block_height: h, fee_sats: fee, in_sats: inVal });
      }
      if (hasOpReturnBurn && inVal > 0 && fee >= Math.floor(inVal * 0.95)) {
        opReturnBurnTxids.push({ txid: tx.txid || null, block_height: h ?? null, fee_sats: fee, in_sats: inVal, fee_burn_ratio: Number((fee / inVal).toFixed(4)) });
      }
    }
    const balZero = String(row.balance_sats ?? '0') === '0';
    const txCount = Number(row.tx_count ?? txs.length ?? 0);
    if (balZero && txCount >= 2) {
      btcZeroBalActiveCount += 1;
      btcZeroBalActiveAddrs.push(addr);
    }
    if (sameBlockTxids.length > 0 || opReturnBurnTxids.length > 0) {
      observedBtcBurnOrSameBlock.push(Object.freeze({
        address: addr,
        same_block_sweeps: sameBlockTxids,
        op_return_fee_burn_sweeps: opReturnBurnTxids,
      }));
      pushSignal({
        signal_id: `BTC_SWEEP_BURN:${addr}`,
        chain_id: String(row.chain_id || 'btc:mainnet'),
        address: addr,
        severity: 'CRITICAL',
        category: 'BTC_SAME_BLOCK_SWEEP_OR_OP_RETURN_BURN',
        zeta_bo_grounding: 'ZETA-BO NS-03 adversarial sweeper-bot griefing (same-block Delta_block=0 sweep / OP_RETURN >=95% miner-fee burn)',
        nc_proposition: 'NC-7',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({
          same_block_sweeps_count: sameBlockTxids.length,
          op_return_fee_burn_sweeps_count: opReturnBurnTxids.length,
          same_block_txids: Object.freeze(sameBlockTxids),
          op_return_burn_txids: Object.freeze(opReturnBurnTxids),
          balance_sats: String(row.balance_sats ?? '0'),
          tx_count: txCount,
        }),
        consequence_briefing: 'Pedagogue consequence notice: same-block (Delta_block=0) sweep and/or OP_RETURN >=95% miner-fee burn observed on this BTC address; newly funded UTXOs are likely to be immediately swept or burned in miner fees.',
      });
    } else if (balZero && txCount >= 10) {
      pushSignal({
        signal_id: `BTC_CHURN:${addr}`,
        chain_id: String(row.chain_id || 'btc:mainnet'),
        address: addr,
        severity: 'HIGH',
        category: 'BTC_SAME_BLOCK_SWEEP_OR_OP_RETURN_BURN',
        zeta_bo_grounding: 'ZETA-BO NS-03 elevated zero-UTXO historical churn pre-signal',
        nc_proposition: 'NC-7',
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        observed_metrics: Object.freeze({ balance_sats: '0', tx_count: txCount }),
        consequence_briefing: 'Pedagogue consequence notice: zero-balance high-churn BTC address; review historical UTXO spend latency before funding.',
      });
    }
  }
  if (btcZeroBalActiveCount >= 3) {
    pushSignal({
      signal_id: `BTC_MULTI_BRANCH_SWEPT:${btcZeroBalActiveCount}`,
      chain_id: 'btc:mainnet',
      address: btcZeroBalActiveAddrs[0],
      severity: 'HIGH',
      category: 'BTC_MULTI_BRANCH_SWEPT_SEED_PATTERN',
      zeta_bo_grounding: 'ZETA-BO NS-03 cross-branch zero-UTXO swept-seed footprint across >=3 active BTC derivations',
      nc_proposition: 'NC-7',
      evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
      observed_metrics: Object.freeze({
        zero_balance_active_btc_count: btcZeroBalActiveCount,
        sample_addresses: Object.freeze(btcZeroBalActiveAddrs.slice(0, 8)),
      }),
      consequence_briefing: 'Pedagogue consequence notice: multiple derived Bitcoin branches carry prior transaction history yet sit at 0 sats — strong pre-signal of a publicly swept seed even prior to full tx pagination.',
    });
  }

  let highestSeverity = 'NONE';
  const countsBySeverity = { CRITICAL: 0, HIGH: 0, ELEVATED: 0 };
  const countsByCategory = {};
  const monitoredChains = new Set();
  for (const s of signals) {
    if (SEVERITY_RANK[s.severity] > SEVERITY_RANK[highestSeverity]) highestSeverity = s.severity;
    countsBySeverity[s.severity] = (countsBySeverity[s.severity] || 0) + 1;
    countsByCategory[s.category] = (countsByCategory[s.category] || 0) + 1;
    monitoredChains.add(s.chain_id);
  }
  const highOrCriticalWarning = signals.some((s) => s.severity === 'CRITICAL' || s.severity === 'HIGH');
  const sortedChains = [...monitoredChains].sort();

  const scannedCanonicalChains = new Set();
  for (const row of allEvm) {
    const cidStr = String(row.chain_id || '');
    const cidNum = cidStr.startsWith('evm:') ? Number(cidStr.slice(4)) : Number(cidStr);
    if (CANONICAL_EIP7702_FIVE_CHAIN_IDS.includes(cidNum)) scannedCanonicalChains.add(cidNum);
  }
  const missingCanonicalChains = CANONICAL_EIP7702_FIVE_CHAIN_IDS.filter((c) => !scannedCanonicalChains.has(c));
  const nc10FiveChainCoverage = Object.freeze({
    canonical_five_chains: CANONICAL_EIP7702_FIVE_CHAIN_IDS,
    scanned_canonical_chains: Object.freeze([...scannedCanonicalChains].sort((a, b) => a - b)),
    missing_canonical_chains: Object.freeze(missingCanonicalChains),
    full_five_chain_coverage: missingCanonicalChains.length === 0,
  });
  const nc10LiveResidue = evaluateLiveNc10CrossChainEip7702Residue({
    evmRows: allEvm,
    storageSlotsByChain,
  });

  const summaryParts = [];
  if (observedDelegates.length) summaryParts.push(`${observedDelegates.length} EVM EIP-7702 (0xef0100) delegated sweeper(s)`);
  if (zeroEthTokenBaitAddresses.length) summaryParts.push(`${zeroEthTokenBaitAddresses.length} zero-ETH ERC-20 gas-bait trap(s)`);
  if (observedSolOwners.length) summaryParts.push(`${observedSolOwners.length} Solana SystemProgram::Assign non-system owner honeypot(s)`);
  if (observedBtcBurnOrSameBlock.length) summaryParts.push(`${observedBtcBurnOrSameBlock.length} Bitcoin same-block / OP_RETURN fee-burn sweep address(es)`);
  if (maxEvmTxCount >= highTxThreshold) summaryParts.push(`high-velocity EVM nonce (${maxEvmTxCount} txs)`);
  const plainEnglishSummary = signals.length === 0
    ? 'No bot-monitoring, EIP-7702 sweeper, Solana Assign hijack, or Bitcoin fee-burn pre-signals observed in the scanned window.'
    : `FIRST-ALERT (${highestSeverity}): Detected ${summaryParts.length ? summaryParts.join(' · ') : `${signals.length} adversarial monitoring pre-signal(s)`} across [${sortedChains.join(', ')}]. Pedagogue stopping condition active: inspect consequences before deciding next action; laboratory study and human-authorized operations remain unobstructed.`;

  return Object.freeze({
    schema: 'td613.hma.bot-monitoring-first-alert/v1',
    redpen_id: 'RPB-B-0.XXIX',
    alert_triggered: signals.length > 0,
    pedagogue_stopping_condition_triggered: signals.length > 0,
    consequence_informed_human_closure_required: highOrCriticalWarning,
    autonomous_interaction_block_imposed: false,
    laboratory_study_unobstructed: true,
    public_mempool_funding_consequence_warning: highOrCriticalWarning,
    highest_severity: highestSeverity,
    signal_count: signals.length,
    monitored_chains: Object.freeze(sortedChains),
    signal_counts_by_severity: Object.freeze(countsBySeverity),
    signal_counts_by_category: Object.freeze(countsByCategory),
    signals: Object.freeze(signals),
    zeta_bo_obstruction_map: Object.freeze({
      h2_ns03_destructive_interference: highOrCriticalWarning,
      fadt_balance_only_fiber_collapse: observedDelegates.length > 0 || observedSolOwners.length > 0,
      nc5_order_a_code_or_owner_lift_triggered: observedDelegates.length > 0 || observedSolOwners.length > 0,
      nc7_non_abelian_mempool_holonomy_triggered: signals.some((s) => s.nc_proposition.includes('NC-7')),
      nc10_cross_chain_residue_triggered: nc10LiveResidue.multi_chain_delegated_eoa_count > 0,
      nc10_five_chain_coverage: nc10FiveChainCoverage,
      nc13_bytecode_taint_triggered: signals.some((s) => s.nc_proposition.includes('NC-13')),
      histories_scanned_count: Array.isArray(histories) ? histories.length : 0,
    }),
    pre_signal_study_dossier: Object.freeze({
      observed_eip7702_delegates: Object.freeze(observedDelegates),
      observed_solana_non_system_owners: Object.freeze(observedSolOwners),
      observed_btc_same_block_and_burn_txids: Object.freeze(observedBtcBurnOrSameBlock),
      btc_zero_balance_active_address_count: btcZeroBalActiveCount,
      epoch_churn_audit: epochChurnAudit,
      nc10_live_residue: nc10LiveResidue,
      nc10_five_chain_coverage: nc10FiveChainCoverage,
      max_evm_tx_count_observed: maxEvmTxCount,
      zero_eth_token_bait_addresses: Object.freeze(zeroEthTokenBaitAddresses),
      plain_english_summary: plainEnglishSummary,
    }),
    fadt_audit: evaluateBaitDetectionFadtAudit(),
  });
}

/**
 * Multi-epoch EIP-7702 delegate churn & authority non-stationarity analyzer (NC-10 candidate witness).
 * Compares chronological snapshots `{ observed_at_utc, address, nonce, code_hex }` to measure live
 * competing-bot delegate mutation and transaction velocity.
 */
export function compareEip7702DelegateEpochs(snapshots = []) {
  const clean = (Array.isArray(snapshots) ? snapshots : [])
    .filter((s) => s && typeof s === 'object')
    .map((s, idx) => {
      const parsedDel = parseEip7702DelegationPrefix(s.code_hex);
      const validDel = parsedDel && parsedDel.toLowerCase() !== ZERO_ADDRESS_EIP7702_CLEAR ? parsedDel : null;
      return {
        orig_index: idx,
        observed_at_utc: String(s.observed_at_utc || ''),
        timestamp_ms: Date.parse(String(s.observed_at_utc || '')),
        block_number: s.block_number !== undefined && s.block_number !== null ? Number(s.block_number) : null,
        address: String(s.address || '').trim(),
        nonce: Number(s.nonce ?? 0),
        delegate_target: validDel || s.delegate_target || null,
      };
    })
    .sort((a, b) => {
      const aFin = Number.isFinite(a.timestamp_ms);
      const bFin = Number.isFinite(b.timestamp_ms);
      if (aFin && bFin && a.timestamp_ms !== b.timestamp_ms) return a.timestamp_ms - b.timestamp_ms;
      if (aFin !== bFin) return aFin ? -1 : 1;
      return a.orig_index - b.orig_index;
    });

  const uniqueDelegates = [...new Set(clean.map((s) => s.delegate_target).filter(Boolean))];
  const first = clean[0] || null;
  const last = clean.at(-1) || null;
  let nonceDecreased = false;
  for (let i = 1; i < clean.length; i += 1) {
    if (Number.isFinite(clean[i].nonce) && Number.isFinite(clean[i - 1].nonce) && clean[i].nonce < clean[i - 1].nonce) {
      nonceDecreased = true;
    }
  }
  const nonceDelta = first && last && Number.isFinite(first.nonce) && Number.isFinite(last.nonce)
    ? last.nonce - first.nonce
    : 0;
  const elapsedHours = first && last && Number.isFinite(first.timestamp_ms) && Number.isFinite(last.timestamp_ms) && last.timestamp_ms > first.timestamp_ms
    ? Number(((last.timestamp_ms - first.timestamp_ms) / 3_600_000).toFixed(4))
    : null;
  const txsPerHour = !nonceDecreased && elapsedHours && elapsedHours > 0 ? Number((nonceDelta / elapsedHours).toFixed(2)) : null;
  const staleIdentical = clean.length >= 2
    && !nonceDecreased
    && nonceDelta === 0
    && uniqueDelegates.length <= 1
    && first?.block_number !== null && last?.block_number !== null && first.block_number === last.block_number;
  const delegateMutated = uniqueDelegates.length >= 2;
  const authorityRegime = nonceDecreased
    ? 'NONCE_DECREASE_SKEW_DETECTED'
    : (staleIdentical
      ? 'STALE_IDENTICAL_SNAPSHOTS'
      : (delegateMutated
        ? 'NON_STATIONARY_MULTI_BOT_DELEGATE_CHURN'
        : (uniqueDelegates.length === 1 ? 'STATIONARY_DELEGATED' : 'UNDELEGATED')));

  return Object.freeze({
    schema: 'td613.hma.eip7702-delegate-epoch-churn/v1',
    snapshot_count: clean.length,
    address: first?.address || null,
    delegate_mutated: delegateMutated,
    nonce_decreased_skew: nonceDecreased,
    stale_identical_snapshots: staleIdentical,
    unique_delegates: Object.freeze(uniqueDelegates),
    first_delegate: first?.delegate_target || null,
    latest_delegate: last?.delegate_target || null,
    nonce_delta: nonceDelta,
    elapsed_hours: elapsedHours,
    txs_per_hour: txsPerHour,
    authority_regime: authorityRegime,
  });
}

/**
 * RPB-B-0.XXVIII — Atomic Private-Bundle EIP-7702 Clear-and-Rescue Planner &
 * Non-Exposable Intermediate-State Logic Gate.
 *
 * Strictly non-signing and non-broadcasting: structures an ordered private-relay
 * `eth_sendBundle` packetization plan supporting both:
 *   - `SPONSOR_SUBMITTED_SET_CODE` (default): sponsor submits Type-0x04 tx carrying
 *     target's signed authorization (auth_nonce = nLatest, target receives 0 ETH
 *     while delegated; Leg 2 executes at tx_nonce = nLatest + 1), AND
 *   - `TARGET_SELF_SUBMITTED_SET_CODE`: exact Pectra EIP-7702 self-sponsored
 *     double-nonce rule (Leg 1 tx_nonce = nLatest, auth_nonce = nLatest + 1,
 *     Leg 2 tx_nonce = nLatest + 2).
 * Refuses live dispatch on unconfirmed ownership or publicly compromised / high-tx
 * bot-monitored mainnet seeds.
 */
export function planAtomicEip7702ClearAndRescueBundle({
  chainId = 11155111,
  targetEoa = '',
  sponsorAddress = '',
  safeSinkAddress = '',
  targetCodeHex = '0x',
  sinkCodeHex = '0x',
  targetNonceLatest = 0,
  targetNoncePending = 0,
  targetTxCount = 0,
  isKnownPubliclyCompromisedSeed = false,
  operatorConfirmedSoleOwnership = false,
  humanAcknowledgedBotConsequence = false,
  relayUrl = 'https://relay-sepolia.flashbots.net',
  submissionMode = 'SPONSOR_SUBMITTED_SET_CODE',
  targetBlockNumber = null,
  maxBlockSpan = 2,
  baseFeePerGasWei = '1000000000',
  priorityFeePerGasWei = '2000000000',
  gasLimitClearDelegation = EIP7702_MIN_CLEAR_GAS_LIMIT,
  gasLimitRescueTransfer = 70_000,
  rescueAssetKind = 'ERC20_TRANSFER',
  erc20Contract = null,
  erc20AmountBaseUnits = null,
  legOrder = undefined,
  preCallExtcodehashGuard = true,
  preExistingAllowanceSpenders = [],
  atomicAllowanceRevokeEnabled = true,
  delegateStorageIsolation = 'ERC7201_AND_EIP1153_TSTORE',
  perLegGasStipendCap = 120_000,
  rescueDelegateBytecodeHex = null,
  expectedRescueDelegateCodeHash = null,
  allowanceScanReceipt = null,
  requireLiveBytecodeAndAllowanceWitnesses = false,
} = {}) {
  const dryRunBlockers = [];
  const liveBlockers = [];

  const cid = Number(chainId);
  const chainIdValid = Number.isInteger(cid) && cid > 0;
  if (!chainIdValid) dryRunBlockers.push('MISSING_OR_INVALID_CHAIN_ID');

  const modeNorm = String(submissionMode || 'SPONSOR_SUBMITTED_SET_CODE').trim().toUpperCase();
  const submissionModeValid = EIP7702_BUNDLE_SUBMISSION_MODES.includes(modeNorm);
  if (!submissionModeValid) dryRunBlockers.push('INVALID_SUBMISSION_MODE');
  const isL2SingleTx = modeNorm === 'L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE';
  const isNonPbsL2 = chainIdValid && L2_NON_PBS_EIP7702_CHAIN_IDS.includes(cid);

  const isAddr = (a) => /^0x[0-9a-fA-F]{40}$/.test(String(a || '').trim());
  const cleanTarget = String(targetEoa || '').trim();
  const cleanSponsor = String(sponsorAddress || '').trim();
  const cleanSink = String(safeSinkAddress || '').trim();

  if (!isAddr(cleanTarget) || cleanTarget.toLowerCase() === ZERO_ADDRESS_EIP7702_CLEAR) {
    dryRunBlockers.push('INVALID_TARGET_EOA');
  }
  if (!isAddr(cleanSponsor) || cleanSponsor.toLowerCase() === ZERO_ADDRESS_EIP7702_CLEAR) {
    dryRunBlockers.push('INVALID_SPONSOR_ADDRESS');
  }
  if (!isAddr(cleanSink) || cleanSink.toLowerCase() === ZERO_ADDRESS_EIP7702_CLEAR) {
    dryRunBlockers.push('INVALID_OR_ZERO_SAFE_SINK');
  } else if (cleanSink !== toEip55Address(Buffer.from(cleanSink.slice(2), 'hex'))) {
    dryRunBlockers.push('SAFE_SINK_EIP55_CHECKSUM_MISMATCH');
  }
  if (isAddr(cleanTarget) && isAddr(cleanSink) && cleanTarget.toLowerCase() === cleanSink.toLowerCase()) {
    dryRunBlockers.push('SAFE_SINK_EQUALS_TARGET_EOA');
  }
  if (isAddr(cleanTarget) && isAddr(cleanSponsor) && cleanTarget.toLowerCase() === cleanSponsor.toLowerCase()) {
    dryRunBlockers.push('SPONSOR_EQUALS_COMPROMISED_TARGET');
  }

  const targetDelegatedTo = parseEip7702DelegationPrefix(targetCodeHex);
  const sinkDelegatedTo = parseEip7702DelegationPrefix(sinkCodeHex);
  if (sinkDelegatedTo) dryRunBlockers.push('SAFE_SINK_IS_EIP7702_DELEGATED');
  if (!targetDelegatedTo) dryRunBlockers.push('NO_EIP7702_DELEGATION_OBSERVED_ON_TARGET');

  let relayCheck = isPrivateBundleRelayUrl(relayUrl, chainIdValid ? cid : null);
  if (isL2SingleTx) {
    const rawR = String(relayUrl || '').trim();
    if (!relayCheck.ok && rawR) {
      try {
        const u = new URL(rawR);
        const isHttpsOrLoopback = u.protocol === 'https:'
          || (u.protocol === 'http:' && (u.hostname === '127.0.0.1' || u.hostname === 'localhost'));
        if (isHttpsOrLoopback) {
          relayCheck = { ok: true, host: u.hostname.toLowerCase(), reason: null, chain_coherent: true };
        }
      } catch {}
    }
    if (!relayCheck.ok) dryRunBlockers.push(relayCheck.reason || 'L2_SEQUENCER_RPC_URL_INVALID');
  } else if (!relayCheck.ok) {
    if (isNonPbsL2) {
      dryRunBlockers.push('NC15_NON_PBS_L2_REQUIRES_SINGLE_TX_RESCUE_DELEGATE');
    } else {
      dryRunBlockers.push(relayCheck.reason || 'PUBLIC_MEMPOOL_RELAY_REJECTED');
    }
  }

  const expectedLegOrder = isL2SingleTx ? CANONICAL_L2_SINGLE_TX_RESCUE_LEG_ORDER : CANONICAL_ATOMIC_RESCUE_LEG_ORDER;
  const effectiveLegOrder = legOrder === undefined ? expectedLegOrder : legOrder;
  const order = Array.isArray(effectiveLegOrder) ? effectiveLegOrder.map((x) => String(x)) : [];
  const exactOrderMatch = order.length === expectedLegOrder.length
    && expectedLegOrder.every((leg, idx) => order[idx] === leg);
  if (!exactOrderMatch) dryRunBlockers.push('NC7_HOLONOMY_ORDER_VIOLATION');

  // NC-20: Pre-call EXTCODEHASH silent-skip guard & pre-existing ERC-20/Permit2 allowance backdoor closure
  const nc20ExtcodehashEnabled = preCallExtcodehashGuard === true;
  if (!nc20ExtcodehashEnabled) {
    dryRunBlockers.push('NC20_PRE_CALL_EXTCODEHASH_GUARD_DISABLED');
  }
  const allowanceSpendersList = Array.isArray(preExistingAllowanceSpenders)
    ? preExistingAllowanceSpenders.map((s) => String(s || '').trim()).filter(Boolean)
    : [];
  const nc20AllowanceBackdoorClosed = allowanceSpendersList.length === 0 || atomicAllowanceRevokeEnabled === true;
  if (!nc20AllowanceBackdoorClosed) {
    dryRunBlockers.push('NC20_UNREVOKED_PREEXISTING_ALLOWANCE_BACKDOOR');
  }

  // NC-18: ERC-7201 / EIP-1153 delegate storage isolation & bounded per-leg sponsor gas-griefing cap
  const storageIsoNorm = String(delegateStorageIsolation || '').trim().toUpperCase();
  let nc18StorageIsolated = VALID_NC18_STORAGE_ISOLATIONS.includes(storageIsoNorm);
  if (!nc18StorageIsolated) {
    dryRunBlockers.push('NC18_UNNAMESPACED_SLOT0_COLLISION_RISK');
  }
  const stipendCapNum = Number(perLegGasStipendCap);
  const nc18GasCapValid = Number.isInteger(stipendCapNum) && stipendCapNum >= 21_000 && stipendCapNum <= 500_000;
  if (!nc18GasCapValid) {
    dryRunBlockers.push('NC18_SPONSOR_GAS_GRIEFING_CAP_VIOLATION');
  }

  // Fail-closed live bytecode & allowance witness inspection (eliminating silent self-declaration conflation)
  let bytecodeWitnessStatus = 'SELF_DECLARED_UNWITNESSED';
  let verifiedByStaticBytecode = false;
  let rescueDelegateCodehash = null;
  let extcodehashWitnessed = false;
  const rawDelegateCode = typeof rescueDelegateBytecodeHex === 'string' ? rescueDelegateBytecodeHex.trim() : '';
  if (rawDelegateCode && /^0x[0-9a-fA-F]+$/.test(rawDelegateCode) && rawDelegateCode.length > 2) {
    const codeBytes = Buffer.from(rawDelegateCode.slice(2), 'hex');
    rescueDelegateCodehash = `0x${Buffer.from(keccak256(codeBytes)).toString('hex')}`;
    const staticAudit = analyzeEvmBytecodeStatic(rawDelegateCode);
    const opFlags = staticAudit?.opcode_flags || {};
    const hasSload = Boolean(opFlags.uses_sload_0x54);
    const hasSstore = Boolean(opFlags.uses_sstore_0x55);
    if (hasSload || hasSstore) {
      bytecodeWitnessStatus = 'REJECTED_SLOAD_SSTORE_PRESENT';
      verifiedByStaticBytecode = false;
      nc18StorageIsolated = false;
      dryRunBlockers.push('NC18_RESCUE_DELEGATE_BYTECODE_CONTAINS_SLOAD_OR_SSTORE');
    } else {
      bytecodeWitnessStatus = 'WITNESSED_ZERO_SLOAD_SSTORE';
      verifiedByStaticBytecode = true;
    }
    if (typeof expectedRescueDelegateCodeHash === 'string' && expectedRescueDelegateCodeHash.trim()) {
      const expectedNorm = expectedRescueDelegateCodeHash.trim().toLowerCase();
      if (rescueDelegateCodehash.toLowerCase() === expectedNorm) {
        extcodehashWitnessed = true;
      } else {
        extcodehashWitnessed = false;
        dryRunBlockers.push('NC20_RESCUE_DELEGATE_EXTCODEHASH_MISMATCH');
      }
    }
  } else if (typeof expectedRescueDelegateCodeHash === 'string' && expectedRescueDelegateCodeHash.trim() && requireLiveBytecodeAndAllowanceWitnesses === true) {
    dryRunBlockers.push('NC18_LIVE_BYTECODE_WITNESS_REQUIRED');
  }

  const allowanceScanWitnessed = Boolean(
    allowanceScanReceipt
    && typeof allowanceScanReceipt === 'object'
    && (allowanceScanReceipt.scanned === true || Array.isArray(allowanceScanReceipt.spenders) || Array.isArray(allowanceScanReceipt.approvals)),
  );
  const allowanceScanStatus = allowanceScanWitnessed ? 'WITNESSED_LIVE_SCAN' : 'SELF_DECLARED_UNWITNESSED';
  if (requireLiveBytecodeAndAllowanceWitnesses === true) {
    if (!verifiedByStaticBytecode) dryRunBlockers.push('NC18_LIVE_BYTECODE_WITNESS_REQUIRED');
    if (!extcodehashWitnessed) dryRunBlockers.push('NC20_LIVE_EXTCODEHASH_WITNESS_REQUIRED');
    if (!allowanceScanWitnessed) dryRunBlockers.push('NC20_LIVE_ALLOWANCE_SCAN_WITNESS_REQUIRED');
  }

  const nLatest = Number(targetNonceLatest);
  const nPending = Number(targetNoncePending);
  const pendingNonceGap = Number.isFinite(nLatest) && Number.isFinite(nPending) && nPending > nLatest;
  if (pendingNonceGap) dryRunBlockers.push('PENDING_NONCE_GAP_DETECTED');

  let rescueCalldata = null;
  let parsedAmount = null;
  let nonStandardErc20Advisory = null;
  if (rescueAssetKind === 'ERC20_TRANSFER') {
    if (!isAddr(erc20Contract)) dryRunBlockers.push('INVALID_ERC20_CONTRACT');
    parsedAmount = parseExactUint256BaseUnits(erc20AmountBaseUnits);
    if (!parsedAmount.valid || parsedAmount.value_bigint <= 0n) {
      dryRunBlockers.push('INVALID_RESCUE_AMOUNT_UINT256');
    } else if (isAddr(cleanSink)) {
      rescueCalldata = encodeErc20Calldata('transfer', { to: cleanSink, amount: parsedAmount.value_decimal });
    }
    if (isAddr(erc20Contract) && String(erc20Contract).trim().toLowerCase() === MAINNET_USDT_CONTRACT_LOWER) {
      nonStandardErc20Advisory = 'MAINNET_USDT_VOID_RETURN_TRANSFER: Direct EOA transfer() succeeds without boolean return check; any Solidity contract relay wrapper MUST use SafeERC20.';
    }
  }

  const safeClearGas = Math.max(EIP7702_MIN_CLEAR_GAS_LIMIT, Math.floor(Number(gasLimitClearDelegation) || EIP7702_MIN_CLEAR_GAS_LIMIT));
  const safeRescueGas = Math.max(21_000, Math.floor(Number(gasLimitRescueTransfer) || 70_000));
  const isSponsorSubmitted = modeNorm === 'SPONSOR_SUBMITTED_SET_CODE';

  let feeSchedule = null;
  let sponsorExactGasWei = '0';
  let sponsorDirectClearGasWei = '0';
  try {
    const baseFee = BigInt(String(baseFeePerGasWei));
    const prioFee = BigInt(String(priorityFeePerGasWei));
    if (baseFee < 0n || prioFee < 0n) throw new Error('NEGATIVE_FEE');
    feeSchedule = computeEip1559SafeFeeSchedule({ baseFeeWei: baseFee, maxPriorityFeeWei: prioFee });
    const maxFeeWei = BigInt(feeSchedule.max_fee_per_gas_wei);
    sponsorDirectClearGasWei = (BigInt(safeClearGas) * maxFeeWei).toString();
    const targetNeededGasUnits = isL2SingleTx
      ? 0n
      : (isSponsorSubmitted ? BigInt(safeRescueGas) : (BigInt(safeClearGas) + BigInt(safeRescueGas)));
    sponsorExactGasWei = (targetNeededGasUnits * maxFeeWei).toString();
  } catch {
    dryRunBlockers.push('INVALID_FEE_SCHEDULE_INPUT');
  }

  const txCountNum = Number(targetTxCount) || 0;
  const isTestnet = [11155111, 17000, 84532, 421614, 11155420].includes(cid);
  const botMonitoredPublicMainnet = !isTestnet && (Boolean(isKnownPubliclyCompromisedSeed) || txCountNum >= DEFAULT_BOT_MONITORED_TX_THRESHOLD);
  const pedagogueAdvisories = [];
  if (operatorConfirmedSoleOwnership !== true) pedagogueAdvisories.push('SOLE_OWNERSHIP_HUMAN_ATTESTATION_PENDING');
  if ((isKnownPubliclyCompromisedSeed === true || botMonitoredPublicMainnet) && humanAcknowledgedBotConsequence !== true) {
    pedagogueAdvisories.push('BOT_MONITORED_CONSEQUENCE_ACKNOWLEDGMENT_PENDING');
  }
  if (isL2SingleTx && relayCheck.ok && !isLoopbackRpcUrl(relayUrl)) {
    pedagogueAdvisories.push('L2_SINGLE_TX_PUBLIC_SEQUENCER_B_RPC_WARNING');
  }
  const stoppingConditionState = dryRunBlockers.length > 0
    ? 'CLEAR_PROTOCOL_INVARIANTS_FAILED'
    : (pedagogueAdvisories.length > 0
      ? 'PAUSED_FOR_CONSEQUENCE_INFORMED_HUMAN_DECISION'
      : 'HUMAN_CONSEQUENCE_ACKNOWLEDGED_PLAN_READY');
  void liveBlockers;

  const startBlock = Number.isInteger(Number(targetBlockNumber)) && Number(targetBlockNumber) > 0
    ? Number(targetBlockNumber)
    : null;
  const span = Math.max(1, Math.min(5, Math.floor(Number(maxBlockSpan) || 2)));

  const leg1TxNonce = Number.isFinite(nLatest) ? (isSponsorSubmitted ? null : nLatest) : null;
  const leg1AuthNonce = Number.isFinite(nLatest) ? (isSponsorSubmitted ? nLatest : nLatest + 1) : null;
  const leg2TargetTxNonce = Number.isFinite(nLatest) ? (isSponsorSubmitted ? nLatest + 1 : nLatest + 2) : null;

  const firstAlertAssessment = detectBotMonitoringFirstAlerts({
    evmRows: isAddr(cleanTarget) ? [{
      chain_id: chainIdValid ? `evm:${cid}` : 'evm:unknown',
      address: cleanTarget,
      balance_wei: '0',
      tx_count: txCountNum,
      code_hex: targetCodeHex,
      eip7702_delegated: Boolean(targetDelegatedTo),
      eip7702_delegate_target: targetDelegatedTo,
      token_balances: parsedAmount?.valid && parsedAmount.value_bigint > 0n
        ? [{ token: erc20Contract || 'ERC20', raw_balance: parsedAmount.value_decimal, nonzero: true }]
        : [],
    }] : [],
    simulations: pendingNonceGap ? [{
      chain_id: chainIdValid ? `evm:${cid}` : 'evm:unknown',
      from: cleanTarget,
      nonce_latest: nLatest,
      nonce_pending: nPending,
      pending_nonce_gap: nPending - nLatest,
      from_eip7702_delegated: Boolean(targetDelegatedTo),
      from_eip7702_delegate_target: targetDelegatedTo,
    }] : [],
  });

  const nc15Witness = verifyNC15SingleTxZeroEthL2RescueAtomicity();
  const nc18Witness = verifyNC18Eip7702StorageCollisionAndSponsorGriefing({
    intendedSafeSink: cleanSink || undefined,
    perLegGasCap: nc18GasCapValid ? stipendCapNum : 120_000,
  });
  const nc20Witness = verifyNC20Eip7702SilentSkipAndAllowanceBackdoor({
    signedAuthNonce: 0,
    liveOnChainNonce: 1,
    codehashGuardEnabled: nc20ExtcodehashEnabled,
    preExistingAllowanceActive: true,
    atomicSweepAndRevoke: atomicAllowanceRevokeEnabled === true,
  });

  // Pectra EIP-7702 upfront intrinsic gas floor: 21,000 base + 25,000 PER_EMPTY_ACCOUNT_COST per auth tuple
  // + calldata cost + multi-leg sweep/revoke gas stipend budget + post-leg reserve gas
  const calldataBytesLen = rescueCalldata ? Math.floor((rescueCalldata.length - 2) / 2) : 0;
  const effectiveAuthTupleCount = 1;
  const effectiveLegCount = 1 + allowanceSpendersList.length;
  const effectiveStipendCap = nc18GasCapValid ? stipendCapNum : 120_000;
  const eip7702IntrinsicFloor = 21_000 + (effectiveAuthTupleCount * 25_000) + (calldataBytesLen * 16);
  const l2OuterGasLimit = Math.max(
    eip7702IntrinsicFloor + (effectiveLegCount * effectiveStipendCap) + 40_000,
    eip7702IntrinsicFloor + safeRescueGas,
    safeClearGas + safeRescueGas,
  );

  const orderedLegs = isL2SingleTx
    ? Object.freeze([
        Object.freeze({
          index: 0,
          role: 'SINGLE_TX_SPONSOR_EIP7702_RESCUE_DELEGATE_ATOMIC',
          tx_type: EIP7702_SET_CODE_TX_TYPE,
          auth_magic_byte: EIP7702_AUTH_MAGIC_BYTE,
          tx_sender: cleanSponsor || null,
          from: cleanSponsor || null,
          to: cleanTarget || null,
          authority: cleanTarget || null,
          value_wei: '0',
          tx_nonce: null,
          auth_nonce: Number.isFinite(nLatest) ? nLatest : null,
          interleaving_windows: 0,
          asset_kind: rescueAssetKind,
          erc20_contract: rescueAssetKind === 'ERC20_TRANSFER' ? (erc20Contract || null) : null,
          safe_sink: cleanSink || null,
          calldata_hex: rescueCalldata,
          amount_base_units: parsedAmount?.valid ? parsedAmount.value_decimal : null,
          clear_delegation_target: ZERO_ADDRESS_EIP7702_CLEAR,
          storage_isolation: storageIsoNorm || null,
          pre_call_extcodehash_guard: nc20ExtcodehashEnabled,
          atomic_allowance_revoke_spenders: Object.freeze(allowanceSpendersList),
          eip7702_intrinsic_gas_floor: eip7702IntrinsicFloor,
          per_leg_gas_stipend_cap: nc18GasCapValid ? stipendCapNum : null,
          gas_limit: l2OuterGasLimit,
          exposure_rule: 'SINGLE_TX_ZERO_ETH_SPONSOR_GATED_RESCUE_DELEGATE_ATOMIC_FRAME',
          precondition: 'EXTERNAL_SPONSOR_WRAPPER_EXTCODEHASH_MATCH_AND_MSG_SENDER_EQUALS_SPONSOR',
        }),
      ])
    : Object.freeze([
        Object.freeze({
          index: 0,
          role: 'SPONSOR_GAS_FUNDING',
          from: cleanSponsor || null,
          to: cleanTarget || null,
          value_wei: sponsorExactGasWei,
          covers: isSponsorSubmitted ? 'LEG_2_RESCUE_TRANSFER_ONLY_SPONSOR_PAYS_LEG_1' : 'LEG_1_CLEAR_PLUS_LEG_2_RESCUE_EXACT',
          exposure_rule: 'PRIVATE_BUNDLE_ONLY_NO_PUBLIC_MEMPOOL',
        }),
        Object.freeze({
          index: 1,
          role: 'EIP7702_CLEAR_DELEGATION',
          tx_type: EIP7702_SET_CODE_TX_TYPE,
          auth_magic_byte: EIP7702_AUTH_MAGIC_BYTE,
          tx_sender: isSponsorSubmitted ? (cleanSponsor || null) : (cleanTarget || null),
          authority: cleanTarget || null,
          tx_nonce: leg1TxNonce,
          auth_nonce: leg1AuthNonce,
          eip7702_double_nonce_rule_applied: !isSponsorSubmitted,
          target_nonce_after_leg_1: leg2TargetTxNonce,
          clear_delegation_target: ZERO_ADDRESS_EIP7702_CLEAR,
          gas_limit: safeClearGas,
        }),
        Object.freeze({
          index: 2,
          role: 'ERC20_OR_ASSET_RESCUE_TRANSFER',
          asset_kind: rescueAssetKind,
          from: cleanTarget || null,
          tx_nonce: leg2TargetTxNonce,
          to: rescueAssetKind === 'ERC20_TRANSFER' ? (erc20Contract || null) : (cleanSink || null),
          safe_sink: cleanSink || null,
          calldata_hex: rescueCalldata,
          amount_base_units: parsedAmount?.valid ? parsedAmount.value_decimal : null,
          gas_limit: safeRescueGas,
          precondition: 'MUST_EXECUTE_STRICTLY_AFTER_LEG_1_DELEGATION_CLEAR',
        }),
      ]);

  return Object.freeze({
    schema: 'td613.hma.eip7702-atomic-bundle-plan/v2',
    redpen_id: 'RPB-B-0.XXVIII',
    submission_mode: modeNorm,
    laboratory_study_unobstructed: true,
    autonomous_veto_imposed: false,
    stopping_condition_state: stoppingConditionState,
    plan_admissible_for_dry_run: dryRunBlockers.length === 0,
    human_closure_ready_for_relay_plan: dryRunBlockers.length === 0 && pedagogueAdvisories.length === 0,
    public_mempool_broadcast_permitted: false,
    intermediate_funded_state_exposed: dryRunBlockers.length === 0 ? false : null,
    atomic_bundle_method: isL2SingleTx ? 'eth_sendRawTransaction_type04_single_tx' : 'eth_sendBundle',
    signed_raw_txs_generated: false,
    live_broadcast_performed: false,
    non_standard_erc20_void_return_advisory: nonStandardErc20Advisory,
    gate_checks: Object.freeze({
      chain_id_valid: chainIdValid,
      submission_mode_valid: submissionModeValid,
      is_non_pbs_l2_chain: isNonPbsL2,
      nc15_l2_single_tx_mode_active: isL2SingleTx,
      nc18_storage_isolation_verified: nc18StorageIsolated,
      nc18_per_leg_gas_stipend_cap_verified: nc18GasCapValid,
      nc20_pre_call_extcodehash_guard_enabled: nc20ExtcodehashEnabled,
      nc20_unrevoked_allowance_backdoor_blocked: nc20AllowanceBackdoorClosed,
      target_eip7702_delegated: Boolean(targetDelegatedTo),
      target_delegate_address: targetDelegatedTo,
      sink_eip7702_delegated: Boolean(sinkDelegatedTo),
      private_relay_verified: relayCheck.ok,
      private_relay_host: relayCheck.host,
      relay_chain_id_coherent: relayCheck.chain_coherent,
      nc7_leg_order_exact: exactOrderMatch,
      pending_nonce_gap: pendingNonceGap,
      is_testnet: isTestnet,
      bot_monitored_threshold_exceeded: txCountNum >= DEFAULT_BOT_MONITORED_TX_THRESHOLD,
      bot_monitored_mainnet_consequence_detected: botMonitoredPublicMainnet,
      human_acknowledged_bot_consequence: humanAcknowledgedBotConsequence === true,
      operator_confirmed_sole_ownership: operatorConfirmedSoleOwnership === true,
    }),
    dry_run_blockers: Object.freeze(dryRunBlockers),
    pedagogue_consequence_advisories: Object.freeze(pedagogueAdvisories),
    first_alert_assessment: firstAlertAssessment,
    zeta_bo_grounding: Object.freeze({
      ns03_destructive_interference_prevented: dryRunBlockers.length === 0,
      nc5_order_a_code_lift_applied: true,
      nc7_non_abelian_bundle_ordering_locked: exactOrderMatch && !pendingNonceGap,
      nc15_l2_zero_eth_single_tx_atomicity: isL2SingleTx && dryRunBlockers.length === 0,
      nc18_storage_and_gas_griefing_bounded: nc18StorageIsolated && nc18GasCapValid,
      nc20_silent_skip_and_allowance_backdoor_closed: nc20ExtcodehashEnabled && nc20AllowanceBackdoorClosed,
      fadt_fiber_discrepancy_lifted: Boolean(targetDelegatedTo),
    }),
    nc5_delegation_audit: evaluateLiveNc5Eip7702DelegationLift({
      fromAddress: cleanTarget,
      fromCodeHex: targetCodeHex,
    }),
    nc15_l2_single_tx_atomicity: Object.freeze({
      mode_active: isL2SingleTx,
      is_non_pbs_l2_chain: isNonPbsL2,
      interleaving_windows: isL2SingleTx ? 0 : (isNonPbsL2 ? 2 : 0),
      eoa_receives_eth_wei: isL2SingleTx ? '0' : sponsorExactGasWei,
      formal_witness: nc15Witness,
    }),
    nc18_storage_and_gas_griefing_guard: Object.freeze({
      delegate_storage_isolation: storageIsoNorm || null,
      storage_isolation_verified: nc18StorageIsolated,
      bytecode_witness_status: bytecodeWitnessStatus,
      verified_by_static_bytecode: verifiedByStaticBytecode,
      rescue_delegate_codehash: rescueDelegateCodehash,
      per_leg_gas_stipend_cap: nc18GasCapValid ? stipendCapNum : null,
      gas_stipend_cap_verified: nc18GasCapValid,
      formal_witness: nc18Witness,
    }),
    nc20_silent_skip_and_allowance_guard: Object.freeze({
      pre_call_extcodehash_guard: nc20ExtcodehashEnabled,
      extcodehash_witnessed: extcodehashWitnessed,
      pre_existing_allowance_spenders: Object.freeze(allowanceSpendersList),
      allowance_scan_status: allowanceScanStatus,
      observed_target_nonce_latest: Number.isFinite(nLatest) ? nLatest : null,
      observed_target_nonce_pending: Number.isFinite(nPending) ? nPending : null,
      live_nonce_drift_detected: Number.isFinite(nLatest) && Number.isFinite(nPending) && nPending !== nLatest,
      atomic_allowance_revoke_enabled: atomicAllowanceRevokeEnabled === true,
      allowance_backdoor_closed: nc20AllowanceBackdoorClosed,
      formal_witness: nc20Witness,
    }),
    bundle_spec: Object.freeze({
      chain_id: chainIdValid ? cid : null,
      relay_url: relayCheck.ok ? relayUrl : null,
      submission_mode: modeNorm,
      interleaving_windows: isL2SingleTx ? 0 : (isNonPbsL2 ? 2 : 0),
      target_block_number: startBlock,
      max_block_number: startBlock !== null ? startBlock + span : null,
      reverting_tx_hashes: Object.freeze([]),
      sponsor_exact_gas_wei: sponsorExactGasWei,
      sponsor_direct_clear_gas_wei: isSponsorSubmitted ? sponsorDirectClearGasWei : '0',
      surplus_eth_left_on_target_wei: '0',
      eip1559_safe_schedule: feeSchedule,
      ordered_legs: orderedLegs,
    }),
  });
}

// ============================================================================
// RPB-B-0.XXVIII — TD613 Atomic Packetization Engine (Safe Harbor Phase 5
// TD613-CJ-1 + NonceRegistry + Ash-Keep ORDERED_ROUTE_SEQUENCE + Portable
// Loom v0.2 CAS Head Lock + Dollhouse FADT Exact-Descent Audit)
// ============================================================================

export const TD613_ATOMIC_RESCUE_PACKET_SCHEMA = 'td613.thoma.atomic-rescue-packet/v1';
export const TD613_ATOMIC_RESCUE_CONFIRMATION_SCHEMA = 'td613.thoma.atomic-rescue-confirmation/v1';
export const TD613_ATOMIC_RESCUE_DOMAINS = Object.freeze({
  envelope: 'TD613:THOMA:ATOMIC-RESCUE-PACKET:v1',
  step: 'TD613:THOMA:ATOMIC-RESCUE-STEP:v1',
  transition: 'TD613:THOMA:ATOMIC-RESCUE-TRANSITION:v1',
  sequence: 'TD613:THOMA:ATOMIC-RESCUE-SEQUENCE:v1',
  confirmation: 'TD613:THOMA:ATOMIC-RESCUE-CONFIRMATION:v1',
});

function evaluateAtomicPacketFadtAudit() {
  const unpacketizedSplitFiber = [
    {
      id: 'SPLIT_NO_SWEEPER_INTERCEPTION',
      coordinates: { private_relay_atomic: false, sweeper_present: false },
      support: ['READ_ONLY_STUDY', 'PUBLIC_SPLIT_FUND_THEN_CLEAR'],
    },
    {
      id: 'SPLIT_ACTIVE_SWEEPER_INTERCEPTION',
      coordinates: { private_relay_atomic: false, sweeper_present: true },
      support: ['READ_ONLY_STUDY'],
    },
  ];
  const atomicPacketFiber = [
    {
      id: 'ATOMIC_NO_SWEEPER_EXPOSURE',
      coordinates: { private_relay_atomic: true, sweeper_present: false },
      support: ['READ_ONLY_STUDY', 'ATOMIC_PRIVATE_BUNDLE_ORDER_0_1_2'],
    },
    {
      id: 'ATOMIC_SWEEPER_BYPASSED_PRIVATE_BUNDLE',
      coordinates: { private_relay_atomic: true, sweeper_present: true },
      support: ['READ_ONLY_STUDY', 'ATOMIC_PRIVATE_BUNDLE_ORDER_0_1_2'],
    },
  ];
  const unpacketizedBounds = computeFadtFiberBounds(unpacketizedSplitFiber);
  const atomicBounds = computeFadtFiberBounds(atomicPacketFiber);
  const unpacketizedDiscrepancy = evaluateFadtDiscrepancyIdentity(
    ['READ_ONLY_STUDY', 'PUBLIC_SPLIT_FUND_THEN_CLEAR'],
    unpacketizedSplitFiber,
  );
  return Object.freeze({
    schema: 'td613.thoma.fadt-atomic-packet-audit/v1',
    unpacketized_public_split_bounds: unpacketizedBounds,
    unpacketized_public_split_discrepancy: unpacketizedDiscrepancy,
    atomic_private_packet_bounds: atomicBounds,
    packetization_restores_exact_ordering_descent: !unpacketizedBounds.exact_descent_exists && atomicBounds.exact_descent_exists,
  });
}

function buildCanonicalStepPayload(leg, index) {
  const stepId = `step_${index}_${String(leg.role || 'UNKNOWN')}`;
  return {
    position: index,
    step_id: stepId,
    role: String(leg.role || 'UNKNOWN'),
    from: leg.from ?? leg.tx_sender ?? null,
    to: leg.to ?? leg.authority ?? null,
    tx_nonce: Number.isSafeInteger(leg.tx_nonce) ? leg.tx_nonce : null,
    auth_nonce: Number.isSafeInteger(leg.auth_nonce) ? leg.auth_nonce : null,
    gas_limit: Number.isSafeInteger(leg.gas_limit) ? leg.gas_limit : null,
    value_wei: leg.value_wei !== undefined && leg.value_wei !== null ? String(leg.value_wei) : null,
    calldata_hex: leg.calldata_hex ?? null,
    clear_delegation_target: leg.clear_delegation_target ?? null,
    precondition: leg.precondition ?? leg.exposure_rule ?? null,
  };
}

function buildPacketEnvelopeDigestSubject(packet) {
  return {
    schema: packet.schema,
    redpen_id: packet.redpen_id,
    state: packet.state,
    context_nonce: packet.context_nonce,
    created_at_utc: packet.created_at_utc,
    submission_mode: packet.submission_mode,
    cas_head_lock: packet.cas_head_lock,
    ordered_route_sequence: {
      sequence_digest: packet.ordered_route_sequence.sequence_digest,
      step_count: packet.ordered_route_sequence.step_count,
      step_ids: packet.ordered_route_sequence.steps.map((s) => s.step_id),
      step_digests: packet.ordered_route_sequence.steps.map((s) => s.step_receipt_digest),
      transition_digests: packet.ordered_route_sequence.steps.map((s) => s.transition_receipt_digest),
    },
    dry_run_blockers: [...packet.dry_run_blockers],
    pedagogue_consequence_advisories: [...packet.pedagogue_consequence_advisories],
    weakening_permitted: false,
    signed_raw_txs_generated: false,
    live_broadcast_performed: false,
  };
}

/**
 * Compiles a canonical TD613 Atomic Rescue Packet (RPB-B-0.XXVIII) composing:
 *  - Safe Harbor Phase 5 TD613-CJ-1 canonical JSON + SHA-256 domain-separated digest + 128-bit NonceRegistry nonce,
 *  - Ash-Keep Ordered Route Sequence predecessor-chained step & transition SHA-256 digests,
 *  - Portable Loom v0.2 Compare-and-Swap (CAS) head/delegate/nonce/block-span lock,
 *  - Dollhouse FADT exact-descent audit & ZETA-BO (NS-03 / NC-5 / NC-7) grounding.
 * Strictly non-signing and non-broadcasting; laboratory study remains unobstructed.
 */
export async function compileTd613AtomicRescuePacket(planArgs = {}, {
  contextNonce = null,
  createdAtUtc = null,
  cryptoImpl = globalThis.crypto,
  TextEncoderImpl = globalThis.TextEncoder,
} = {}) {
  const plan = planAtomicEip7702ClearAndRescueBundle(planArgs);
  const nonce = contextNonce == null
    ? generateContextNonce({ cryptoImpl })
    : validateContextNonce(contextNonce);
  const createdAt = createdAtUtc || new Date().toISOString();

  const legs = plan.bundle_spec.ordered_legs;
  const steps = [];
  for (let i = 0; i < legs.length; i += 1) {
    const payload = buildCanonicalStepPayload(legs[i], i);
    const stepDigest = await canonicalDigest(TD613_ATOMIC_RESCUE_DOMAINS.step, payload, { cryptoImpl, TextEncoderImpl });
    let transitionId = null;
    let fromStepId = null;
    let toStepId = payload.step_id;
    let transitionDigest = null;
    if (i > 0) {
      const prev = steps[i - 1];
      fromStepId = prev.step_id;
      transitionId = `transition_${i - 1}_to_${i}`;
      transitionDigest = await canonicalDigest(
        TD613_ATOMIC_RESCUE_DOMAINS.transition,
        {
          transition_id: transitionId,
          from_step_id: fromStepId,
          from_step_digest: prev.step_receipt_digest,
          to_step_id: toStepId,
          to_step_digest: stepDigest,
        },
        { cryptoImpl, TextEncoderImpl },
      );
    }
    steps.push(Object.freeze({
      position: i,
      step_id: payload.step_id,
      role: payload.role,
      payload: Object.freeze(payload),
      step_receipt_digest: stepDigest,
      transition_id: transitionId,
      from_step_id: fromStepId,
      to_step_id: toStepId,
      transition_receipt_digest: transitionDigest,
    }));
  }

  const sequenceDigest = await canonicalDigest(
    TD613_ATOMIC_RESCUE_DOMAINS.sequence,
    {
      submission_mode: plan.submission_mode,
      steps: steps.map((s) => ({
        position: s.position,
        step_id: s.step_id,
        step_receipt_digest: s.step_receipt_digest,
        transition_id: s.transition_id,
        from_step_id: s.from_step_id,
        to_step_id: s.to_step_id,
        transition_receipt_digest: s.transition_receipt_digest,
      })),
    },
    { cryptoImpl, TextEncoderImpl },
  );

  const expectedNonceLatest = Number.isSafeInteger(Number(planArgs.targetNonceLatest))
    ? Number(planArgs.targetNonceLatest)
    : null;
  const casHeadLock = Object.freeze({
    chain_id: Number.isSafeInteger(plan.bundle_spec.chain_id) ? plan.bundle_spec.chain_id : null,
    target_eoa: String(planArgs.targetEoa || '').trim() || null,
    expected_delegate_hex: plan.gate_checks.target_delegate_address
      ? `0xef0100${plan.gate_checks.target_delegate_address.slice(2).toLowerCase()}`
      : null,
    expected_delegate_address: plan.gate_checks.target_delegate_address || null,
    expected_nonce_latest: expectedNonceLatest,
    target_block_number: Number.isSafeInteger(plan.bundle_spec.target_block_number) ? plan.bundle_spec.target_block_number : null,
    max_block_number: Number.isSafeInteger(plan.bundle_spec.max_block_number) ? plan.bundle_spec.max_block_number : null,
    weakening_permitted: false,
  });

  const fadtPacketAudit = evaluateAtomicPacketFadtAudit();
  const basePacket = {
    schema: TD613_ATOMIC_RESCUE_PACKET_SCHEMA,
    redpen_id: 'RPB-B-0.XXVIII',
    state: 'PROPOSED',
    context_nonce: nonce,
    created_at_utc: createdAt,
    submission_mode: plan.submission_mode,
    laboratory_study_unobstructed: true,
    autonomous_veto_imposed: false,
    weakening_permitted: false,
    signed_raw_txs_generated: false,
    live_broadcast_performed: false,
    public_mempool_broadcast_permitted: false,
    td613_packetization_ancestry: Object.freeze({
      canonical_json_profile: 'td613.ash.canonical-json/v0.1',
      nonce_registry_source: 'app/engine/phase5-relation-crypto.js',
      ordered_route_source: 'app/engine/ash-keep-ordered-route-sequence.js',
      cas_head_lock_source: 'app/engine/portable-loom-reentry.js',
      fadt_engine_source: 'app/engine/dollhouse-fadt-reparative-assistance.js',
    }),
    cas_head_lock: casHeadLock,
    ordered_route_sequence: Object.freeze({
      schema: 'td613.aperture.ordered-route-sequence/v0.1',
      step_count: steps.length,
      steps: Object.freeze(steps),
      sequence_digest: sequenceDigest,
    }),
    dry_run_blockers: plan.dry_run_blockers,
    pedagogue_consequence_advisories: plan.pedagogue_consequence_advisories,
    stopping_condition_state: plan.stopping_condition_state,
    first_alert_assessment: plan.first_alert_assessment,
    fadt_packet_audit: fadtPacketAudit,
    zeta_bo_grounding: plan.zeta_bo_grounding,
    nc15_l2_single_tx_atomicity: plan.nc15_l2_single_tx_atomicity,
    nc18_storage_and_gas_griefing_guard: plan.nc18_storage_and_gas_griefing_guard,
    nc20_silent_skip_and_allowance_guard: plan.nc20_silent_skip_and_allowance_guard,
    bundle_plan: plan,
  };
  const digestSubject = buildPacketEnvelopeDigestSubject(basePacket);
  const packetDigest = await canonicalDigest(TD613_ATOMIC_RESCUE_DOMAINS.envelope, digestSubject, { cryptoImpl, TextEncoderImpl });

  return Object.freeze({
    ...basePacket,
    canonical_subject_json: canonicalJson(digestSubject),
    packet_digest: packetDigest,
  });
}

/**
 * Portable Loom v0.2 Compare-and-Swap (CAS) head verification against live observed chain state.
 * Fails closed (`STALE_CHAIN_HEAD_CAS_MISMATCH`) if competing bots mutated the EIP-7702 delegate,
 * advanced the target nonce, or if the target block window expired.
 */
function parseStrictNonNegInt(v) {
  if (typeof v === 'number') {
    return Number.isSafeInteger(v) && v >= 0 ? v : null;
  }
  if (typeof v === 'string') {
    const s = v.trim();
    if (/^\d+$/.test(s)) {
      const n = Number(s);
      return Number.isSafeInteger(n) && n >= 0 ? n : null;
    }
    if (/^0x[0-9a-fA-F]+$/.test(s)) {
      const b = BigInt(s);
      return b <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(b) : null;
    }
  }
  return null;
}

export function verifyPacketCasAgainstLiveHead(packet, liveHead = {}) {
  const lock = packet?.cas_head_lock || {};
  const mismatches = [];
  if (liveHead.chain_id !== undefined && lock.chain_id !== null) {
    const liveCid = parseStrictNonNegInt(liveHead.chain_id);
    const lockCid = parseStrictNonNegInt(lock.chain_id);
    if (liveCid === null || lockCid === null || liveCid !== lockCid) {
      mismatches.push('CHAIN_ID_CAS_MISMATCH');
    }
  }
  if (liveHead.target_eoa && lock.target_eoa && String(liveHead.target_eoa).toLowerCase() !== String(lock.target_eoa).toLowerCase()) {
    mismatches.push('TARGET_EOA_CAS_MISMATCH');
  }
  if (typeof liveHead.observed_code_hex !== 'string') {
    mismatches.push('LIVE_HEAD_CODE_MISSING_CAS_HOLD');
  } else if (isCorruptZeroEip7702DelegationPrefix(liveHead.observed_code_hex)) {
    mismatches.push('CORRUPT_ZERO_EIP7702_PREFIX_CAS_MISMATCH');
  } else {
    const obsDelegate = parseEip7702DelegationPrefix(liveHead.observed_code_hex);
    const obsNorm = obsDelegate ? `0xef0100${obsDelegate.slice(2).toLowerCase()}` : null;
    if (obsNorm !== lock.expected_delegate_hex) {
      mismatches.push('DELEGATE_MUTATED_CAS_MISMATCH');
    }
  }
  const obsNonceLatest = parseStrictNonNegInt(liveHead.observed_nonce_latest);
  if (liveHead.observed_nonce_latest === undefined || liveHead.observed_nonce_latest === null) {
    mismatches.push('LIVE_HEAD_NONCE_MISSING_CAS_HOLD');
  } else if (obsNonceLatest === null) {
    mismatches.push('LIVE_HEAD_NONCE_MALFORMED_CAS_HOLD');
  } else if (lock.expected_nonce_latest !== null) {
    const expNonce = parseStrictNonNegInt(lock.expected_nonce_latest);
    if (expNonce === null || obsNonceLatest !== expNonce) {
      mismatches.push('NONCE_ADVANCED_CAS_MISMATCH');
    }
  }
  if (liveHead.observed_nonce_pending !== undefined && liveHead.observed_nonce_pending !== null) {
    const obsNoncePending = parseStrictNonNegInt(liveHead.observed_nonce_pending);
    if (obsNoncePending === null) {
      mismatches.push('LIVE_HEAD_PENDING_NONCE_MALFORMED_CAS_HOLD');
    } else if (obsNonceLatest !== null && obsNoncePending > obsNonceLatest) {
      mismatches.push('PENDING_NONCE_GAP_CAS_MISMATCH');
    }
  }
  if (lock.max_block_number !== null && lock.max_block_number !== undefined) {
    const maxBlk = parseStrictNonNegInt(lock.max_block_number);
    const curBlk = parseStrictNonNegInt(liveHead.current_block_number);
    if (liveHead.current_block_number === undefined || liveHead.current_block_number === null) {
      mismatches.push('LIVE_HEAD_BLOCK_NUMBER_MISSING_CAS_HOLD');
    } else if (curBlk === null || maxBlk === null) {
      mismatches.push('LIVE_HEAD_BLOCK_NUMBER_MALFORMED_CAS_HOLD');
    } else if (curBlk > maxBlk) {
      mismatches.push('BLOCK_SPAN_EXPIRED_CAS_MISMATCH');
    }
  }
  return Object.freeze({
    schema: 'td613.thoma.atomic-rescue-cas-check/v1',
    cas_matched: mismatches.length === 0,
    status: mismatches.length === 0 ? 'CAS_HEAD_MATCHED' : 'STALE_CHAIN_HEAD_CAS_MISMATCH',
    mismatches: Object.freeze(mismatches),
  });
}

/**
 * Re-verifies every Ash-Keep step/transition digest, Safe Harbor TD613-CJ-1 packet digest,
 * Portable Loom CAS head lock, Safe Harbor Phase 5 NonceRegistry single-use claim, and explicit
 * Pedagogue human consequence acknowledgment. Strictly non-signing and non-broadcasting.
 */
export async function verifyAndConfirmTd613AtomicRescuePacket(packet, {
  explicitOperatorAction = false,
  humanAcknowledgedConsequences = false,
  liveHead = null,
  nonceRegistry = null,
  confirmationId = null,
  createdAtUtc = null,
  cryptoImpl = globalThis.crypto,
  TextEncoderImpl = globalThis.TextEncoder,
} = {}) {
  if (!packet || packet.schema !== TD613_ATOMIC_RESCUE_PACKET_SCHEMA) {
    return Object.freeze({ ok: false, status: 'TAMPER_HOLD', failures: Object.freeze(['INVALID_PACKET_SCHEMA']) });
  }
  const steps = Array.isArray(packet.ordered_route_sequence?.steps) ? packet.ordered_route_sequence.steps : [];
  const expectedLegOrder = packet.submission_mode === 'L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE'
    ? CANONICAL_L2_SINGLE_TX_RESCUE_LEG_ORDER
    : CANONICAL_ATOMIC_RESCUE_LEG_ORDER;
  const seqFailures = [];
  if (steps.length !== expectedLegOrder.length) {
    seqFailures.push('TRUNCATED_OR_EXTRA_STEPS');
  }
  for (let i = 0; i < steps.length; i += 1) {
    const s = steps[i];
    if (s.position !== i) seqFailures.push(`POSITION_MISMATCH:${i}`);
    if (expectedLegOrder[i] && s.role !== expectedLegOrder[i]) {
      seqFailures.push(`REORDERED_ROLE_AT:${i}`);
    }
    const expectedStepDigest = await canonicalDigest(TD613_ATOMIC_RESCUE_DOMAINS.step, s.payload, { cryptoImpl, TextEncoderImpl });
    if (expectedStepDigest !== s.step_receipt_digest) {
      seqFailures.push(`STEP_DIGEST_TAMPER:${i}`);
    }
    if (i > 0) {
      const prev = steps[i - 1];
      if (s.from_step_id !== prev.step_id || s.to_step_id !== s.step_id) {
        seqFailures.push(`TRANSITION_CHAIN_MISMATCH:${i}`);
      } else {
        const expectedTransDigest = await canonicalDigest(
          TD613_ATOMIC_RESCUE_DOMAINS.transition,
          {
            transition_id: s.transition_id,
            from_step_id: s.from_step_id,
            from_step_digest: prev.step_receipt_digest,
            to_step_id: s.to_step_id,
            to_step_digest: s.step_receipt_digest,
          },
          { cryptoImpl, TextEncoderImpl },
        );
        if (expectedTransDigest !== s.transition_receipt_digest) {
          seqFailures.push(`TRANSITION_DIGEST_TAMPER:${i}`);
        }
      }
    }
  }
  if (seqFailures.length > 0) {
    const hasSeqErr = seqFailures.some((f) => f.startsWith('TRUNCATED') || f.startsWith('REORDERED') || f.startsWith('POSITION') || f.startsWith('TRANSITION_CHAIN'));
    return Object.freeze({
      ok: false,
      status: hasSeqErr ? 'SEQUENCE_INTEGRITY_HOLD' : 'TAMPER_HOLD',
      failures: Object.freeze(seqFailures),
      signed_raw_txs_generated: false,
      live_broadcast_performed: false,
    });
  }

  const expectedSeqDigest = await canonicalDigest(
    TD613_ATOMIC_RESCUE_DOMAINS.sequence,
    {
      submission_mode: packet.submission_mode,
      steps: steps.map((s) => ({
        position: s.position,
        step_id: s.step_id,
        step_receipt_digest: s.step_receipt_digest,
        transition_id: s.transition_id,
        from_step_id: s.from_step_id,
        to_step_id: s.to_step_id,
        transition_receipt_digest: s.transition_receipt_digest,
      })),
    },
    { cryptoImpl, TextEncoderImpl },
  );
  if (expectedSeqDigest !== packet.ordered_route_sequence.sequence_digest) {
    return Object.freeze({
      ok: false,
      status: 'TAMPER_HOLD',
      failures: Object.freeze(['SEQUENCE_DIGEST_MISMATCH']),
      signed_raw_txs_generated: false,
      live_broadcast_performed: false,
    });
  }

  const expectedPacketDigest = await canonicalDigest(
    TD613_ATOMIC_RESCUE_DOMAINS.envelope,
    buildPacketEnvelopeDigestSubject(packet),
    { cryptoImpl, TextEncoderImpl },
  );
  if (expectedPacketDigest !== packet.packet_digest) {
    return Object.freeze({
      ok: false,
      status: 'TAMPER_HOLD',
      failures: Object.freeze(['PACKET_ENVELOPE_DIGEST_MISMATCH']),
      signed_raw_txs_generated: false,
      live_broadcast_performed: false,
    });
  }

  let casResult = null;
  if (liveHead && typeof liveHead === 'object') {
    casResult = verifyPacketCasAgainstLiveHead(packet, liveHead);
    if (!casResult.cas_matched) {
      return Object.freeze({
        ok: false,
        status: 'STALE_CHAIN_HEAD_CAS_MISMATCH',
        cas_check: casResult,
        failures: casResult.mismatches,
        signed_raw_txs_generated: false,
        live_broadcast_performed: false,
      });
    }
  }

  if (Array.isArray(packet.dry_run_blockers) && packet.dry_run_blockers.length > 0) {
    return Object.freeze({
      ok: false,
      status: 'CLEAR_PROTOCOL_INVARIANTS_FAILED',
      failures: packet.dry_run_blockers,
      signed_raw_txs_generated: false,
      live_broadcast_performed: false,
    });
  }

  if (explicitOperatorAction !== true || humanAcknowledgedConsequences !== true) {
    return Object.freeze({
      ok: false,
      status: 'PAUSED_FOR_CONSEQUENCE_INFORMED_HUMAN_DECISION',
      laboratory_study_unobstructed: true,
      autonomous_veto_imposed: false,
      failures: Object.freeze([
        ...(explicitOperatorAction !== true ? ['EXPLICIT_OPERATOR_ACTION_REQUIRED'] : []),
        ...(humanAcknowledgedConsequences !== true ? ['HUMAN_CONSEQUENCE_ACKNOWLEDGMENT_REQUIRED'] : []),
      ]),
      signed_raw_txs_generated: false,
      live_broadcast_performed: false,
    });
  }

  if (nonceRegistry != null) {
    if (!(nonceRegistry instanceof NonceRegistry)) {
      throw new TypeError('nonceRegistry must be a TD613 Phase 5 NonceRegistry instance.');
    }
    const claimed = await nonceRegistry.claim(packet.context_nonce, {
      relationId: packet.packet_digest,
      state: 'HUMAN_CONFIRMED_PACKET',
      createdAt: createdAtUtc || new Date().toISOString(),
    });
    if (!claimed) {
      return Object.freeze({
        ok: false,
        status: 'HOLD_NONCE_REUSE',
        failures: Object.freeze(['CONTEXT_NONCE_ALREADY_CLAIMED']),
        signed_raw_txs_generated: false,
        live_broadcast_performed: false,
      });
    }
  }

  const confirmedAt = createdAtUtc || new Date().toISOString();
  const receiptBody = {
    schema: TD613_ATOMIC_RESCUE_CONFIRMATION_SCHEMA,
    confirmation_id: confirmationId || `thoma_pkt_conf_${packet.packet_digest.slice(7, 19)}`,
    packet_digest: packet.packet_digest,
    sequence_digest: packet.ordered_route_sequence.sequence_digest,
    context_nonce: packet.context_nonce,
    prior_state: 'PROPOSED',
    new_state: 'HUMAN_CONFIRMED_PACKET',
    action_posture: 'human-gesture-after-visible-proposal-and-audit',
    explicit_operator_action: true,
    human_acknowledged_consequences: true,
    confirmed_at_utc: confirmedAt,
    signed_raw_txs_generated: false,
    live_broadcast_performed: false,
  };
  const confirmationDigest = await canonicalDigest(TD613_ATOMIC_RESCUE_DOMAINS.confirmation, receiptBody, { cryptoImpl, TextEncoderImpl });

  return Object.freeze({
    ok: true,
    status: 'HUMAN_CONFIRMED_PACKET',
    laboratory_study_unobstructed: true,
    autonomous_veto_imposed: false,
    cas_check: casResult,
    confirmation_receipt: Object.freeze({
      ...receiptBody,
      confirmation_digest: confirmationDigest,
    }),
    signed_raw_txs_generated: false,
    live_broadcast_performed: false,
  });
}
