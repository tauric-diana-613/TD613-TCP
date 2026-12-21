// TD613 · Recon Salon · House of Many Addresses (V3 Live Multi-Chain & Bytecode Analyzer)
// Zero external npm dependencies — uses built-in `fetch` + exact EVM bytecode selector/opcode
// disassembly, EIP-1967/1822/1167 proxy resolution, EIP-137 ENS registry/history inspection,
// EVM/Bitcoin/Solana (SPL + Token-2022 + $WIF) address harvesting, live `eth_call` simulation,
// `eth_sendRawTransaction` broadcast, and clue-driven puzzle synthesis.
//
// Never handles or receives mnemonics, WIFs, or private keys — operates strictly on public
// addresses, contract addresses, ENS names, and signed raw transaction hex!

import {
  CANONICAL_SOLANA_MINTS,
  CANONICAL_SOLANA_PROGRAMS,
  decodeAndValidateBtcAddress,
  decodeAndVerifyBolt11Invoice,
  decodeEvmRevertData,
  encodeErc20Calldata,
} from './live-operator-crypto.mjs';
import { keccak256, toEip55Address } from './crypto-profiles.mjs';
import {
  evaluateLiveNc1CrossCurveLift,
  reconstructLiveAllowancePosetMobius,
  evaluateNc3ProvenanceQuotientTriple,
  evaluateLiveNc4TwoLayerLightningSettlement,
  evaluateLiveNc5Eip7702DelegationLift,
  evaluateLiveNc6CondensationMobius,
  parseEip7702DelegationPrefix,
} from '../../app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';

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
    fallbackRpcUrls: Object.freeze(['https://eth.llamarpc.com', 'https://rpc.ankr.com/eth']),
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
  holesky: Object.freeze({
    chainId: 17000,
    name: 'Ethereum Holesky Testnet',
    rpcUrl: 'https://ethereum-holesky-rpc.publicnode.com',
    fallbackRpcUrls: Object.freeze([]),
    upstreamSourceId: 'publicnode-eth-holesky',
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
  // Permit2 / Uniswap AllowanceTransfer & SignatureTransfer
  '87517c45': 'approve(address,address,uint160,uint48)',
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
  // ERC-4337 Account Abstraction / Session Keys
  '1fad948c': 'handleOps((address,uint256,bytes,bytes,uint256,uint256,uint256,uint256,uint256,bytes,bytes)[],address)',
  '3a871cdd': 'validateUserOp((address,uint256,bytes,bytes,uint256,uint256,uint256,uint256,uint256,bytes,bytes),bytes32,uint256)',
  'b61d27f6': 'execute(address,uint256,bytes)',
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
  for (const endpoint of endpoints) {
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
      try {
        const resp = await fetchImpl(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          redirect: 'error',
          signal: mergedSignal,
          body: JSON.stringify(batchPayload),
        });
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
    uses_tx_origin_0x32: false,
    uses_delegatecall_0xf4: false,
    uses_selfdestruct_0xff: false,
    uses_create2_0xf5: false,
    uses_sstore_0x55: false,
    uses_revert_0xfd: false,
  };
  const asciiFragments = new Set();

  let i = 0;
  while (i < bytes.length) {
    const op = bytes[i];
    if (op === 0x42) flags.uses_timestamp_0x42 = true;
    else if (op === 0x43) flags.uses_block_number_0x43 = true;
    else if (op === 0x32) flags.uses_tx_origin_0x32 = true;
    else if (op === 0xf4) flags.uses_delegatecall_0xf4 = true;
    else if (op === 0xff) flags.uses_selfdestruct_0xff = true;
    else if (op === 0xf5) flags.uses_create2_0xf5 = true;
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
export async function harvestEvmAddressesLive({
  rpcUrl,
  chainId = 1,
  addresses = [],
  tokenContracts = [],
  fallbackRpcUrls = [],
  concurrency = 6,
  useBatch = true,
  upstreamSourceId = null,
  fetchImpl = globalThis.fetch,
  signal,
} = {}) {
  const cleanAddrs = (addresses || []).map((a) => String(a || '').trim()).filter((c) => /^0x[0-9a-fA-F]{40}$/.test(c));
  const cleanTokens = (tokenContracts || []).map((t) => String(t || '').trim()).filter((t) => /^0x[0-9a-fA-F]{40}$/.test(t));
  const endpoints = [rpcUrl, ...(Array.isArray(fallbackRpcUrls) ? fallbackRpcUrls : [])].filter(Boolean);
  let activeRpcUrl = rpcUrl;
  let verifiedChain = null;
  let chainError = null;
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
      chainError = 'CHAIN_ID_MISMATCH';
    } catch {
      chainError = 'CHAIN_ID_UNAVAILABLE';
    }
  }
  const resolvedUpstreamId = upstreamSourceId || inferUpstreamSourceId(activeRpcUrl);
  let batchedModeUsed = false;

  const evalAddress = async (clean) => {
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
      const balanceWei = BigInt(balHex);
      const txCount = Number(BigInt(nonceHex));
      const isContract = Boolean(codeHex && codeHex !== '0x' && codeHex.length > 2);
      const eip7702DelegateTarget = parseEip7702DelegationPrefix(codeHex);
      const eip7702Delegated = Boolean(eip7702DelegateTarget);
      const codeByteLength = codeHex && codeHex.length > 2 ? Math.floor((codeHex.length - 2) / 2) : 0;

      const tokenBalances = [];
      for (let ti = 0; ti < cleanTokens.length; ti += 1) {
        const tok = cleanTokens[ti];
        try {
          const out = tokenCallResults
            ? (tokenCallResults[ti]?.ok ? tokenCallResults[ti].result : (() => { throw new Error(tokenCallResults[ti]?.error || 'TOKEN_BALANCE_UNAVAILABLE'); })())
            : await jsonRpcCall(
                activeRpcUrl,
                'eth_call',
                [{ to: tok, data: encodeErc20Calldata('balanceOf', { owner: clean }) }, 'latest'],
                { fetchImpl, signal },
              );
          if (typeof out !== 'string' || !/^0x[0-9a-fA-F]+$/.test(out)) throw new Error('TOKEN_BALANCE_UNAVAILABLE');
          const rawBal = BigInt(out);
          tokenBalances.push(Object.freeze({ token: tok, raw_balance: rawBal.toString(), nonzero: rawBal > 0n }));
        } catch (err) {
          tokenBalances.push(Object.freeze({ token: tok, raw_balance: null, error: err.message || 'TOKEN_BALANCE_UNAVAILABLE' }));
        }
      }

      const active = balanceWei > 0n || txCount > 0 || isContract || tokenBalances.some((t) => t.nonzero);
      return Object.freeze({
        chain_id: `evm:${chainId}`,
        address: clean,
        balance_wei: balanceWei.toString(),
        tx_count: txCount,
        is_contract: isContract,
        code_observed: true,
        code_byte_length: codeByteLength,
        eip7702_delegated: eip7702Delegated,
        eip7702_delegate_target: eip7702DelegateTarget,
        nc5_order_a_code_lift: eip7702Delegated ? 'EIP7702_DELEGATED_EOA_SWEEPER_RISK' : 'ORDER_A_CODE_LIFT_VERIFIED',
        zero_balance_with_prior_activity: balanceWei === 0n && txCount > 0,
        token_balances: Object.freeze(tokenBalances),
        active,
        evidence_class: EVIDENCE_CLASSES.DIRECT_OBSERVATION,
        provider_used: activeRpcUrl,
        upstream_source_id: resolvedUpstreamId,
        block_timestamp_utc: null,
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
        provider_used: activeRpcUrl,
        upstream_source_id: resolvedUpstreamId,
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
      const resp = await fetchImpl(`${base}/address/${encodeURIComponent(clean)}`, { signal, redirect: 'error' });
      if (!resp.ok) throw new Error(`ESPLORA_HTTP_${resp.status}`);
      const info = await resp.json();
      const history = acquiredTransactions;
      const seenTx = new Set();
      let after = null;
      let pageCount = 0;
      let truncatedByCap = false;
      while (pageCount < safeMaxPages) {
        pageCount += 1;
        const pageResponse = await fetchImpl(
          `${base}/address/${encodeURIComponent(clean)}/txs/chain${after ? `/${after}` : ''}`,
          { signal, redirect: 'error' },
        );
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
            `${base}/address/${encodeURIComponent(clean)}/txs/mempool`,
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
    try {
      [balanceAttempt, signatureAttempt, splAttempt, token2022Attempt] = await Promise.allSettled([
        jsonRpcCall(rpcUrl, 'getBalance', [clean], { fetchImpl, signal }),
        jsonRpcCall(rpcUrl, 'getSignaturesForAddress', [clean, { limit: 1000 }], { fetchImpl, signal }),
        jsonRpcCall(rpcUrl, 'getTokenAccountsByOwner', [clean, { programId: CANONICAL_SOLANA_PROGRAMS.TOKEN_PROGRAM }, { encoding: 'jsonParsed' }], { fetchImpl, signal }),
        jsonRpcCall(rpcUrl, 'getTokenAccountsByOwner', [clean, { programId: CANONICAL_SOLANA_PROGRAMS.TOKEN_2022_PROGRAM }, { encoding: 'jsonParsed' }], { fetchImpl, signal }),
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
      const tokens = [...(splToks?.value || []), ...(tok2022?.value || [])].map((acc) => {
        const parsed = acc?.account?.data?.parsed?.info || {};
        return Object.freeze({
          token_account: acc.pubkey,
          mint: parsed.mint || null,
          is_canonical_wif: parsed.mint === CANONICAL_SOLANA_MINTS.WIF,
          amount_raw: parsed.tokenAmount?.amount || '0',
          ui_amount_string: parsed.tokenAmount?.uiAmountString || '0',
          decimals: parsed.tokenAmount?.decimals ?? 0,
        });
      });
      const active = lamports > 0n || txCount > 0 || tokens.length > 0;
      rows.push(Object.freeze({
        chain_id: 'sol:mainnet',
        address: clean,
        balance_lamports: lamports.toString(),
        recent_signature_count: txCount,
        signatures,
        signature_history_provider_exhausted: true,
        zero_balance_with_prior_activity: lamports === 0n && txCount > 0,
        token_accounts: Object.freeze(tokens),
        token_2022_query_error: token2022Attempt.status === 'rejected' || !Array.isArray(tok2022?.value) ? 'TOKEN_2022_QUERY_FAILED' : null,
        active,
        error: null,
      }));
    } catch (err) {
      rows.push(Object.freeze({
        chain_id: 'sol:mainnet',
        address: clean,
        balance_lamports: null,
        signatures: acquiredSignatures,
        signature_history_provider_exhausted: false,
        partial_observations: {
          balance: balanceAttempt.status === 'fulfilled' ? balanceAttempt.value : null,
          spl_tokens: splAttempt.status === 'fulfilled' ? splAttempt.value : null,
          token_2022: token2022Attempt.status === 'fulfilled' ? token2022Attempt.value : null,
        },
        active: false,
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
  fetchImpl = globalThis.fetch,
} = {}) {
  const valHex = `0x${BigInt(valueWei || 0).toString(16)}`;
  const callObj = { from, to, data: data || '0x', value: valHex };
  const hasStateOverrides = Boolean(stateOverrides && typeof stateOverrides === 'object' && Object.keys(stateOverrides).length > 0);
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
    const estHex = await jsonRpcCall(rpcUrl, 'eth_estimateGas', [callObj], { fetchImpl }).catch(() => null);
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
  for (const u of urls) {
    const hostId = inferUpstreamSourceId(u);
    // Group common hosted provider aliases by root domain (last 2 labels)
    const parts = hostId.split(':')[0].split('.');
    const upstreamRoot = parts.length >= 2 ? parts.slice(-2).join('.') : hostId;
    const t0 = Date.now();
    let ok = false;
    let chainId = null;
    let blockNumber = null;
    let error = null;
    try {
      const [cidHex, bnHex] = await Promise.all([
        jsonRpcCall(u, 'eth_chainId', [], { fetchImpl }),
        jsonRpcCall(u, 'eth_blockNumber', [], { fetchImpl }),
      ]);
      chainId = Number(BigInt(cidHex));
      blockNumber = Number(BigInt(bnHex));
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
  return Object.freeze({
    schema: 'td613.hma.rpc-quorum-provenance-audit/v1',
    total_probed: urls.length,
    healthy_m: m,
    distinct_upstream_roots_m_eff: mEff,
    shared_upstream_alias_count_c_shared: cShared,
    max_byzantine_faults_t: Number(maxByzantineFaultsT),
    nc3_byzantine_threshold_satisfied: nc3Safe,
    nc3_live_audit: nc3Audit,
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
  const sels = (bytecodeAnalysis?.known_selectors || []).map((s) => s.signature);
  if (sels.some((s) => /multicall|aggregate3/i.test(s))) vectors.push('MULTICALL_ATOMIC_SWEEP_SURFACE');
  if (sels.some((s) => /handleOps|validateUserOp/i.test(s))) vectors.push('ERC4337_ACCOUNT_ABSTRACTION_RELAY');
  if (sels.some((s) => /permitTransferFrom|permit\(address,\(\(/i.test(s))) vectors.push('PERMIT2_DELEGATED_TRANSFER_SURFACE');
  if ((cascadeSignals?.signal_count || 0) > 0) vectors.push('MULTI_ACCOUNT_CASCADE_LOG_CORRELATION');
  if (Number(pendingNonceGap || 0) > 0) vectors.push(`PENDING_NONCE_RACE_GAP(${pendingNonceGap})`);
  return Object.freeze({
    schema: 'td613.hma.transfer-automation-surface/v1',
    automation_detected: vectors.length > 0,
    vectors: Object.freeze(vectors),
    risk_tier: bytecodeAnalysis?.eip7702_delegate_target ? 'CRITICAL_DELEGATED_EOA' : (vectors.length >= 2 ? 'ELEVATED_AUTOMATION' : (vectors.length === 1 ? 'MODERATE' : 'BASELINE')),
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
  const fetchJson = async (url) => {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const mergedSignal = signal && controller && typeof AbortSignal?.any === 'function'
        ? AbortSignal.any([signal, controller.signal])
        : (signal || controller?.signal);
      const resp = await fetchImpl(url, { method: 'GET', redirect: 'error', signal: mergedSignal });
      if (!resp.ok) throw new Error(`ESPLORA_HTTP_${resp.status}`);
      return await resp.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  const [utxosRaw, feeEstRaw] = await Promise.all([
    fetchJson(`${base}/address/${encodeURIComponent(addrDec.address)}/utxo`),
    fetchJson(`${base}/fee-estimates`).catch(() => ({})),
  ]);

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
    esplora_url: base,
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
