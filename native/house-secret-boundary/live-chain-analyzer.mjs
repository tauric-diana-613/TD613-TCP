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
  decodeEvmRevertData,
  encodeErc20Calldata,
} from './live-operator-crypto.mjs';
import { keccak256, toEip55Address } from './crypto-profiles.mjs';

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

const KNOWN_EVM_SELECTORS = Object.freeze({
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
  'ac9650d8': 'multicall(bytes[])',
  '4e71d92d': 'claim()',
  '2e1a7d4d': 'withdraw(uint256)',
  '3ccfd60b': 'withdraw()',
  'd0e30db0': 'deposit()',
  '40c10f19': 'mint(address,uint256)',
  '42966c68': 'burn(uint256)',
  'fe575a87': 'isBlacklisted(address)',
  'e47d6060': 'isBlackListed(address)',
  '0e136b19': 'addBlackList(address)',
  '01ffc9a7': 'supportsInterface(bytes4)',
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
      known_selectors: Object.freeze([]),
      unknown_selectors: Object.freeze([]),
      opcode_flags: Object.freeze({}),
      embedded_ascii_strings: Object.freeze([]),
    });
  }
  const bytes = Buffer.from(clean, 'hex');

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

  const implAddress = analysis.minimal_proxy_target || proxySlots.EIP1967_IMPL || proxySlots.EIP1822_UUPS || null;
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
  if (analysis.is_contract) {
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
  if (implAddress) riskNotes.push(`PROXY_DETECTED: delegates execution to implementation ${implAddress}`);
  if (active.opcode_flags?.uses_tx_origin_0x32) riskNotes.push('TX_ORIGIN_CHECK_DETECTED: bytecode uses ORIGIN (0x32), common in honeypots or relayer restrictions.');
  if (active.opcode_flags?.uses_timestamp_0x42 || active.opcode_flags?.uses_block_number_0x43) {
    riskNotes.push('TIME_OR_BLOCK_GATED_LOGIC: bytecode reads block.timestamp or block.number (matches time-window clue).');
  }
  if (active.opcode_flags?.uses_selfdestruct_0xff) riskNotes.push('SELFDESTRUCT_OPCODE_PRESENT');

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

export async function inspectEnsNameLive({
  rpcUrl = DEFAULT_RPC_PRESETS.ethereum.rpcUrl,
  ensName,
  fetchImpl = globalThis.fetch,
} = {}) {
  const nodeHex = ensNamehash(ensName);
  const nodeClean = nodeHex.slice(2);
  let owner = null;
  let resolver = null;
  let resolvedAddr = null;
  let error = null;

  try {
    const ownerRes = await jsonRpcCall(rpcUrl, 'eth_call', [{ to: ENS_REGISTRY, data: `0x02571be3${nodeClean}` }, 'latest'], { fetchImpl });
    owner = slotToAddress(ownerRes);
    const resRes = await jsonRpcCall(rpcUrl, 'eth_call', [{ to: ENS_REGISTRY, data: `0x0178b8bf${nodeClean}` }, 'latest'], { fetchImpl });
    resolver = slotToAddress(resRes);
    if (resolver) {
      const addrRes = await jsonRpcCall(rpcUrl, 'eth_call', [{ to: resolver, data: `0x3b3b57de${nodeClean}` }, 'latest'], { fetchImpl });
      resolvedAddr = slotToAddress(addrRes);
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
    error,
    historical_note: 'Current ENS owner/addr resolution does not establish historical block control without historical resolver/registry logs.',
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
  fetchImpl = globalThis.fetch,
} = {}) {
  const valHex = `0x${BigInt(valueWei || 0).toString(16)}`;
  const callObj = { from, to, data: data || '0x', value: valHex };
  let callSucceeded = false;
  let returnData = null;
  let decodedRevert = null;
  let estimatedGas = null;
  let nonce = null;
  let gasPriceWei = null;
  let chainId = null;

  try {
    const [cidHex, nonceHex, gpHex] = await Promise.all([
      jsonRpcCall(rpcUrl, 'eth_chainId', [], { fetchImpl }).catch(() => null),
      jsonRpcCall(rpcUrl, 'eth_getTransactionCount', [from, 'pending'], { fetchImpl }).catch(() => null),
      jsonRpcCall(rpcUrl, 'eth_gasPrice', [], { fetchImpl }).catch(() => null),
    ]);
    if (cidHex) chainId = Number(BigInt(cidHex));
    if (nonceHex) nonce = Number(BigInt(nonceHex));
    if (gpHex) gasPriceWei = BigInt(gpHex).toString();
  } catch {
    // partial RPC metadata ok
  }

  try {
    returnData = await jsonRpcCall(rpcUrl, 'eth_call', [callObj, 'latest'], { fetchImpl });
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
    rpc_url: rpcUrl,
    chain_id: chainId,
    from,
    to,
    value_wei: BigInt(valueWei || 0).toString(),
    nonce_pending: nonce,
    gas_price_wei: gasPriceWei,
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
  let queryFailed = false;
  let queryError = null;
  try {
    receipt = await jsonRpcCall(rpcUrl, 'eth_getTransactionReceipt', [cleanHash], { fetchImpl });
  } catch (err) {
    queryFailed = true;
    queryError = err?.message || String(err);
  }
  const txDescriptor = {
    transaction_hash: cleanHash,
    owner: expectedFrom,
    token: expectedTo,
  };
  let state = 'SUBMITTED_PENDING';
  let classification = null;
  if (queryFailed) {
    state = 'RECEIPT_UNAVAILABLE';
  } else if (!receipt) {
    state = priorMinedReceipt ? 'RECEIPT_DISAPPEARED_REORG_OR_PROVIDER_DIVERGENCE' : 'SUBMITTED_PENDING';
  } else {
    classification = classifyApprovalReceipt(txDescriptor, receipt);
    const receiptValid = ['RECEIPT_VALIDATED', 'MINED_REVERTED'].includes(classification.state);
    if (!receiptValid) {
      state = 'RECEIPT_MALFORMED_OR_MISBOUND';
    } else if (receipt.status === '0x0') {
      state = 'MINED_REVERTED';
    } else {
      state = 'MINED_CONFIRMED';
    }
  }
  return Object.freeze({
    schema: 'td613.hma.evm-broadcast-receipt-poll/v1',
    rpc_url: rpcUrl,
    tx_hash: cleanHash,
    state,
    classification,
    receipt,
    historical_mined_receipt: priorMinedReceipt || null,
    receipt_refresh_re_broadcast_permitted: false,
    query_error: queryError,
    checked_at_utc: new Date().toISOString(),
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
  contractAudits = [],
  ensAudits = [],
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
  const contractSignals = (contractAudits || []).flatMap((ca) => (ca.forensic_flags || []).map((f) => `${ca.contract_address}: ${f}`));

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
    inferred_relationships_class: EVIDENCE_CLASSES.INFERRED_RELATIONSHIP,
    summary_never_promotes_inference_to_observation: true,
    model_scope: 'Activity in the requested profiles, addresses, networks, providers and observation times only; other mechanisms and targets remain open.',
    next_actions: Object.freeze([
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
