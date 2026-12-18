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

export const DEFAULT_RPC_PRESETS = Object.freeze({
  ethereum: Object.freeze({ chainId: 1, name: 'Ethereum Mainnet', rpcUrl: 'https://ethereum-rpc.publicnode.com' }),
  base: Object.freeze({ chainId: 8453, name: 'Base Mainnet', rpcUrl: 'https://base-rpc.publicnode.com' }),
  arbitrum: Object.freeze({ chainId: 42161, name: 'Arbitrum One', rpcUrl: 'https://arbitrum-one-rpc.publicnode.com' }),
  optimism: Object.freeze({ chainId: 10, name: 'OP Mainnet', rpcUrl: 'https://optimism-rpc.publicnode.com' }),
  polygon: Object.freeze({ chainId: 137, name: 'Polygon PoS', rpcUrl: 'https://polygon-bor-rpc.publicnode.com' }),
  bsc: Object.freeze({ chainId: 56, name: 'BNB Smart Chain', rpcUrl: 'https://bsc-rpc.publicnode.com' }),
  sepolia: Object.freeze({ chainId: 11155111, name: 'Ethereum Sepolia', rpcUrl: 'https://ethereum-sepolia-rpc.publicnode.com' }),
  anvil: Object.freeze({ chainId: 31337, name: 'Local Anvil / Hardhat Fork', rpcUrl: 'http://127.0.0.1:8545' }),
  solana: Object.freeze({ name: 'Solana Mainnet-Beta', rpcUrl: 'https://api.mainnet-beta.solana.com' }),
  bitcoin: Object.freeze({ name: 'Bitcoin Mempool Esplora', esploraUrl: 'https://mempool.space/api' }),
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

async function jsonRpcCall(rpcUrl, method, params = [], { fetchImpl = globalThis.fetch, timeoutMs = 12_000 } = {}) {
  if (typeof fetchImpl !== 'function') throw new Error('FETCH_UNAVAILABLE');
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const resp = await fetchImpl(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller ? controller.signal : undefined,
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
      if (len > 0 && len <= 256) {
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

  // Check EIP-1167 Minimal Proxy pattern: 363d3d373d3d3d363d73<20B>5af43d82803e903d91602b57fd5bf3
  let minimalProxyTarget = null;
  const eip1167Match = clean.match(/363d3d373d3d3d363d73([0-9a-f]{40})5af43d82803e903d91602b57fd5bf3/);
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
    embedded_ascii_strings: Object.freeze([...asciiFragments].slice(0, 32)),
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
  const clean = String(name || '').trim().toLowerCase();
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
  fetchImpl = globalThis.fetch,
} = {}) {
  const rows = [];
  for (const addr of addresses) {
    const clean = String(addr || '').trim();
    if (!/^0x[0-9a-fA-F]{40}$/.test(clean)) continue;
    try {
      const [balHex, nonceHex, codeHex] = await Promise.all([
        jsonRpcCall(rpcUrl, 'eth_getBalance', [clean, 'latest'], { fetchImpl }),
        jsonRpcCall(rpcUrl, 'eth_getTransactionCount', [clean, 'latest'], { fetchImpl }),
        jsonRpcCall(rpcUrl, 'eth_getCode', [clean, 'latest'], { fetchImpl }),
      ]);
      const balanceWei = BigInt(balHex || '0x0');
      const txCount = Number(BigInt(nonceHex || '0x0'));
      const isContract = Boolean(codeHex && codeHex !== '0x' && codeHex.length > 2);

      const tokenBalances = [];
      for (const tok of tokenContracts) {
        if (!/^0x[0-9a-fA-F]{40}$/.test(String(tok || ''))) continue;
        try {
          const out = await jsonRpcCall(rpcUrl, 'eth_call', [{ to: tok, data: encodeErc20Calldata('balanceOf', { owner: clean }) }, 'latest'], { fetchImpl });
          const rawBal = out && out !== '0x' ? BigInt(out) : 0n;
          tokenBalances.push(Object.freeze({ token: tok, raw_balance: rawBal.toString(), nonzero: rawBal > 0n }));
        } catch {
          tokenBalances.push(Object.freeze({ token: tok, raw_balance: null, error: 'CALL_REVERTED' }));
        }
      }

      const active = balanceWei > 0n || txCount > 0 || isContract || tokenBalances.some((t) => t.nonzero);
      rows.push(Object.freeze({
        chain_id: `evm:${chainId}`,
        address: clean,
        balance_wei: balanceWei.toString(),
        tx_count: txCount,
        is_contract: isContract,
        zero_balance_with_prior_activity: balanceWei === 0n && txCount > 0,
        token_balances: Object.freeze(tokenBalances),
        active,
        error: null,
      }));
    } catch (err) {
      rows.push(Object.freeze({
        chain_id: `evm:${chainId}`,
        address: clean,
        balance_wei: null,
        tx_count: null,
        active: false,
        error: err.message || String(err),
      }));
    }
  }
  return Object.freeze({
    schema: 'td613.hma.evm-harvest/v3',
    chain_id: `evm:${chainId}`,
    rpc_url: rpcUrl,
    scanned_count: rows.length,
    active_count: rows.filter((r) => r.active).length,
    rows: Object.freeze(rows),
  });
}

export async function harvestBitcoinAddressesLive({
  esploraUrl = DEFAULT_RPC_PRESETS.bitcoin.esploraUrl,
  addresses = [],
  fetchImpl = globalThis.fetch,
} = {}) {
  const base = String(esploraUrl || '').replace(/\/+$/, '');
  const rows = [];
  for (const addr of addresses) {
    const clean = String(addr || '').trim();
    if (!clean) continue;
    try {
      const resp = await fetchImpl(`${base}/address/${encodeURIComponent(clean)}`);
      if (!resp.ok) throw new Error(`ESPLORA_HTTP_${resp.status}`);
      const info = await resp.json();
      const cs = info.chain_stats || {};
      const ms = info.mempool_stats || {};
      const funded = BigInt(cs.funded_txo_sum || 0) + BigInt(ms.funded_txo_sum || 0);
      const spent = BigInt(cs.spent_txo_sum || 0) + BigInt(ms.spent_txo_sum || 0);
      const balanceSats = funded - spent;
      const txCount = Number(cs.tx_count || 0) + Number(ms.tx_count || 0);
      rows.push(Object.freeze({
        chain_id: 'btc:mainnet',
        address: clean,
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
} = {}) {
  const rows = [];
  for (const addr of addresses) {
    const clean = String(addr || '').trim();
    if (!clean) continue;
    try {
      const [balRes, sigs, splToks, tok2022] = await Promise.all([
        jsonRpcCall(rpcUrl, 'getBalance', [clean], { fetchImpl }),
        jsonRpcCall(rpcUrl, 'getSignaturesForAddress', [clean, { limit: 10 }], { fetchImpl }),
        jsonRpcCall(rpcUrl, 'getTokenAccountsByOwner', [clean, { programId: CANONICAL_SOLANA_PROGRAMS.TOKEN_PROGRAM }, { encoding: 'jsonParsed' }], { fetchImpl }),
        jsonRpcCall(rpcUrl, 'getTokenAccountsByOwner', [clean, { programId: CANONICAL_SOLANA_PROGRAMS.TOKEN_2022_PROGRAM }, { encoding: 'jsonParsed' }], { fetchImpl }).catch(() => ({ value: [] })),
      ]);
      const lamports = BigInt(balRes?.value ?? 0);
      const txCount = Array.isArray(sigs) ? sigs.length : 0;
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
        zero_balance_with_prior_activity: lamports === 0n && txCount > 0,
        token_accounts: Object.freeze(tokens),
        active,
        error: null,
      }));
    } catch (err) {
      rows.push(Object.freeze({
        chain_id: 'sol:mainnet',
        address: clean,
        balance_lamports: null,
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
  return Object.freeze({
    schema: 'td613.hma.evm-broadcast-receipt/v3',
    rpc_url: rpcUrl,
    broadcast_accepted: true,
    tx_hash: txHash,
    broadcast_at_utc: new Date().toISOString(),
  });
}

/**
 * Clue-Driven Puzzle Unclusterfucker:
 * Correlates derived paths, active chain hits, bytecode proxy/opcode flags, and ENS findings
 * into one prioritized diagnostic board.
 */
export function synthesizePuzzleFindings({
  matrix = null,
  evmHarvests = [],
  btcHarvest = null,
  solHarvest = null,
  contractAudits = [],
  ensAudits = [],
  cluesNote = '',
} = {}) {
  const pathIndex = new Map();
  for (const idRec of (matrix?.identifiers || [])) {
    pathIndex.set(idRec.address.toLowerCase(), idRec);
    for (const ata of (idRec.solana_atas || [])) {
      pathIndex.set(ata.ata_spl.toLowerCase(), { ...idRec, matched_via_ata: `SPL:${ata.symbol}` });
      pathIndex.set(ata.ata_token2022.toLowerCase(), { ...idRec, matched_via_ata: `TOKEN2022:${ata.symbol}` });
    }
  }

  const activeHits = [];
  for (const evm of (evmHarvests || [])) {
    for (const r of (evm?.rows || [])) {
      if (!r.active) continue;
      const prov = pathIndex.get(r.address.toLowerCase());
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
    if (!r.active) continue;
    const prov = pathIndex.get(r.address.toLowerCase());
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
    if (!r.active) continue;
    const prov = pathIndex.get(r.address.toLowerCase());
    activeHits.push(Object.freeze({
      chain_id: r.chain_id,
      address: r.address,
      balance_display: `${r.balance_lamports} lamports`,
      tx_count: r.recent_signature_count,
      token_accounts: r.token_accounts,
      derivation_paths: prov?.provenance_paths || [],
    }));
  }

  const contractSignals = (contractAudits || []).flatMap((ca) => (ca.forensic_flags || []).map((f) => `${ca.contract_address}: ${f}`));

  return Object.freeze({
    schema: 'td613.hma.puzzle-synthesis/v3',
    clues_excerpt: String(cluesNote || '').slice(0, 320),
    active_address_hits_count: activeHits.length,
    active_address_hits: Object.freeze(activeHits),
    contract_signals: Object.freeze(contractSignals),
    ens_snapshots: Object.freeze(ensAudits || []),
    recommended_next_step: activeHits.length === 0
      ? 'Zero hits on current scan window: expand index range, test clue-derived BIP-39 passphrases, or verify alternative L2 chains / WIF formats.'
      : 'Active on-chain footprint located: inspect blinded contract selectors & simulate approve/transferFrom via eth_call before signing or broadcasting.',
  });
}
