// TD613 · Recon Salon · Standalone offline engine (in-page, no server, no network except the
// public RPCs you point it at). Exposes the SAME route contract as the localhost bridge so the
// workbench UI is identical in both modes. Keys live only in this tab's memory as zeroizable
// byte buffers; Lock / Logout / Verified Exit / closing the tab clears them.
//
// Trade-off vs the localhost bridge (stated plainly): there is no separate OS process, so a
// malicious browser extension or a compromised browser profile can read page memory. Use a clean
// browser profile for real keys. The bridge remains the stronger option.

import './buffer-shim.js';
import {
  deriveBip32Path,
  deriveSlip0010Ed25519Path,
  mnemonicToSeedBuffer,
  validateMnemonicFormat,
  zeroizeBuffer,
} from '../../../../native/house-secret-boundary/crypto-profiles.mjs';
import {
  CANONICAL_SOLANA_MINTS,
  EXTENDED_PROFILE_IDS,
  decryptLocalVaultDocument,
  deriveFullPuzzleMatrix,
  encodeErc20Calldata,
  encodeWifPrivateKey,
  encryptLocalVaultDocument,
  parseWifPrivateKey,
  signEvmPersonalMessage,
  signEvmTransaction,
  signSolanaMessageBytes,
} from '../../../../native/house-secret-boundary/live-operator-crypto.mjs';
import {
  DEFAULT_RPC_PRESETS,
  analyzeEvmBytecodeStatic,
  broadcastSignedEvmTransactionLive,
  harvestBitcoinAddressesLive,
  harvestEvmAddressesLive,
  harvestSolanaAddressesLive,
  inspectEnsNameLive,
  inspectEvmContractLive,
  simulateEvmTransactionLive,
  synthesizePuzzleFindings,
} from '../../../../native/house-secret-boundary/live-chain-analyzer.mjs';

const SCHEMA = 'td613.hma.standalone-engine/v3';

export function createStandaloneEngine({ fetchImpl = (...a) => globalThis.fetch(...a) } = {}) {
  let session = null;
  let generation = 0;

  function wipe() {
    if (!session) return false;
    for (const k of ['mnemonicBuf', 'wifKey32', 'rawKey32']) if (session[k]) zeroizeBuffer(session[k]);
    for (const e of session.passphrases) zeroizeBuffer(e.buf);
    session = null;
    generation += 1;
    return true;
  }

  function openSession(p) {
    const mnemonic = String(p.mnemonic || '').trim();
    const wif = String(p.wif || '').trim();
    const rawHex = String(p.raw_private_key_hex || '').trim().replace(/^0x/i, '');
    const passes = [...new Set((Array.isArray(p.candidate_passphrases) && p.candidate_passphrases.length ? p.candidate_passphrases : ['']).map((x) => String(x ?? '')))];
    if (!passes.includes('')) passes.unshift('');
    if (!mnemonic && !wif && !rawHex) return { ok: false, error_code: 'VALIDATION_FAILED' };
    let wifParsed = null;
    try {
      if (mnemonic) {
        const v = validateMnemonicFormat(mnemonic, { standard: 'BIP39_EN', passphraseProvided: passes.some((x) => x !== '') });
        if (!v.valid) return { ok: false, error_code: 'VALIDATION_FAILED', data: { validation_status: v.status } };
      }
      if (wif) wifParsed = parseWifPrivateKey(wif);
      if (rawHex && !/^[0-9a-f]{64}$/i.test(rawHex)) return { ok: false, error_code: 'VALIDATION_FAILED' };
    } catch {
      return { ok: false, error_code: 'VALIDATION_FAILED' };
    }
    wipe();
    generation += 1;
    session = {
      mnemonicBuf: mnemonic ? Buffer.from(mnemonic, 'utf8') : null,
      wifKey32: wifParsed ? wifParsed.privateKey32 : null,
      wifCompressed: wifParsed ? wifParsed.compressed : true,
      wifTestnet: wifParsed ? wifParsed.testnet : false,
      rawKey32: rawHex ? Buffer.from(rawHex, 'hex') : null,
      passphrases: passes.map((x, i) => ({ label: x === '' ? 'EMPTY_PASSPHRASE' : `CANDIDATE_PASS_${i}`, buf: Buffer.from(x, 'utf8') })),
      label: String(p.label || '').slice(0, 160),
      cluesNote: String(p.clues_note || '').slice(0, 4000),
    };
    return {
      ok: true,
      data: {
        custody_generation: generation,
        has_mnemonic: Boolean(session.mnemonicBuf),
        has_wif: Boolean(session.wifKey32),
        wif_compressed: session.wifKey32 ? session.wifCompressed : null,
        wif_testnet: session.wifKey32 ? session.wifTestnet : null,
        has_raw_key: Boolean(session.rawKey32),
        candidate_passphrase_labels: session.passphrases.map((e) => e.label),
        label: session.label,
        clues_note: session.cluesNote,
        target_contracts: [],
        target_ens: [],
        expires_at_ms: null,
      },
    };
  }

  function passFor(sel = {}) {
    if (typeof sel.passphrase === 'string') return sel.passphrase;
    const e = session.passphrases.find((x) => x.label === (sel.passphrase_label || 'EMPTY_PASSPHRASE'));
    return e ? e.buf.toString('utf8') : '';
  }

  function withSecp256k1Key(sel, fn) {
    let key = null;
    try {
      if (sel.source === 'WIF') { if (!session.wifKey32) throw new Error('NO_KEY'); key = Buffer.from(session.wifKey32); }
      else if (sel.source === 'RAW_HEX') { if (!session.rawKey32) throw new Error('NO_KEY'); key = Buffer.from(session.rawKey32); }
      else {
        if (!session.mnemonicBuf) throw new Error('NO_KEY');
        const seed = mnemonicToSeedBuffer(session.mnemonicBuf.toString('utf8'), passFor(sel));
        try { const n = deriveBip32Path(seed, String(sel.path || "m/44'/60'/0'/0/0").trim()); key = n.key; zeroizeBuffer(n.chainCode); } finally { zeroizeBuffer(seed); }
      }
      return fn(key);
    } finally {
      if (key) zeroizeBuffer(key);
    }
  }

  const ok = (data) => ({ status: 200, json: { schema: SCHEMA, ok: true, data } });
  const bad = (code, status = 400, data = null) => ({ status, json: { schema: SCHEMA, ok: false, error_code: code, data } });
  const needSession = () => (!session ? bad('INVALID_SESSION_HANDLE') : null);

  async function handle(method, route, body = {}) {
    try {
      if (method === 'GET' && route === '/local-api/status') {
        return {
          status: 200,
          json: {
            schema: SCHEMA, ok: true, local_operator_bridge: true, standalone: true, loopback_only: false,
            authenticated: true, role: 'STANDALONE', csrf_token: 'standalone', secret_source: 'NONE_STANDALONE',
            daemon_transport: 'IN_PAGE_MEMORY', daemon_pid: null, manifest_sha256: null,
            vault_session_active: Boolean(session), vault_session_has_mnemonic: Boolean(session?.mnemonicBuf),
            vault_session_has_wif: Boolean(session?.wifKey32), vault_session_has_raw_key: Boolean(session?.rawKey32),
            custody_generation: generation, rpc_presets: DEFAULT_RPC_PRESETS, profile_ids: EXTENDED_PROFILE_IDS,
            canonical_solana_mints: CANONICAL_SOLANA_MINTS,
          },
        };
      }
      switch (route) {
        case '/local-api/auth/logout': {
          const z = wipe();
          return { status: 200, json: { schema: SCHEMA, ok: true, authenticated: false, daemon_zeroized: z } };
        }
        case '/local-api/session/open': {
          const r = openSession(body);
          return r.ok ? ok(r.data) : bad(r.error_code, 400, r.data || null);
        }
        case '/local-api/session/lock':
        case '/local-api/session/close': {
          const had = wipe();
          return ok({ had_session: had, zeroized: had, best_effort_memory_zeroized: true, universal_physical_erasure_claimed: false });
        }
        case '/local-api/vault/encrypt': {
          const useActive = body.use_active_session !== false && session;
          const obj = {
            label: String(body.label ?? session?.label ?? 'TD613 Recon Vault').slice(0, 160),
            clues_note: String(body.clues_note ?? session?.cluesNote ?? '').slice(0, 4000),
            target_contracts: [], target_ens: [],
            mnemonic: body.mnemonic !== undefined ? String(body.mnemonic || '') : (useActive && session.mnemonicBuf ? session.mnemonicBuf.toString('utf8') : ''),
            wif: body.wif !== undefined ? String(body.wif || '') : (useActive && session.wifKey32 ? encodeWifPrivateKey(session.wifKey32, { compressed: session.wifCompressed, testnet: session.wifTestnet }) : ''),
            raw_private_key_hex: body.raw_private_key_hex !== undefined ? String(body.raw_private_key_hex || '') : (useActive && session.rawKey32 ? session.rawKey32.toString('hex') : ''),
            candidate_passphrases: Array.isArray(body.candidate_passphrases) ? body.candidate_passphrases.map(String) : (useActive ? session.passphrases.map((e) => e.buf.toString('utf8')) : ['']),
          };
          if (!obj.mnemonic && !obj.wif && !obj.raw_private_key_hex) return bad('VALIDATION_FAILED');
          let doc;
          try { doc = encryptLocalVaultDocument(obj, body.password); } catch { return bad('VAULT_OPERATION_FAILED'); }
          return ok({ vault_document: doc, contains_mnemonic: Boolean(obj.mnemonic), contains_wif: Boolean(obj.wif), contains_raw_key: Boolean(obj.raw_private_key_hex), candidate_passphrase_count: obj.candidate_passphrases.length });
        }
        case '/local-api/vault/decrypt': {
          let dec;
          try { dec = decryptLocalVaultDocument(body.vault_document, body.password); } catch { return bad('VAULT_OPERATION_FAILED'); }
          const r = openSession({
            mnemonic: dec.mnemonic, wif: dec.wif, raw_private_key_hex: dec.raw_private_key_hex,
            candidate_passphrases: dec.candidate_passphrases, clues_note: dec.clues_note, label: dec.label,
          });
          return r.ok ? ok(r.data) : bad(r.error_code);
        }
        case '/local-api/derive-matrix': {
          const g = needSession(); if (g) return g;
          const pass = Array.isArray(body.candidate_passphrases) && body.candidate_passphrases.length
            ? [...new Set(body.candidate_passphrases.map((x) => String(x ?? '')))]
            : session.passphrases.map((e) => e.buf.toString('utf8'));
          if (!pass.includes('')) pass.unshift('');
          const matrix = deriveFullPuzzleMatrix({
            mnemonic: session.mnemonicBuf ? session.mnemonicBuf.toString('utf8') : null,
            wif: session.wifKey32 ? encodeWifPrivateKey(session.wifKey32, { compressed: session.wifCompressed, testnet: session.wifTestnet }) : null,
            rawPrivateKeyHex: session.rawKey32 ? session.rawKey32.toString('hex') : null,
            candidatePassphrases: pass,
            profileIds: Array.isArray(body.profile_ids) && body.profile_ids.length ? body.profile_ids : EXTENDED_PROFILE_IDS,
            account: body.account ?? 0, branch: body.branch ?? 0, startIndex: body.start_index ?? 0, count: body.count ?? 10,
            extraIndices: Array.isArray(body.extra_indices) ? body.extra_indices.map(Number) : [37, 613],
            customPaths: Array.isArray(body.custom_paths) ? body.custom_paths : [],
            solanaMints: Array.isArray(body.solana_mints) && body.solana_mints.length ? body.solana_mints : [{ symbol: 'WIF', mint: CANONICAL_SOLANA_MINTS.WIF }, { symbol: 'USDC', mint: CANONICAL_SOLANA_MINTS.USDC }],
            maxTotalDerivations: Math.max(1, Math.min(1024, Number(body.max_total_derivations || 512))),
          });
          return ok(matrix);
        }
        case '/local-api/contract/inspect': {
          if (body.bytecode_hex && !body.contract_address) return ok(analyzeEvmBytecodeStatic(body.bytecode_hex));
          return ok(await inspectEvmContractLive({ rpcUrl: String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim(), contractAddress: body.contract_address, fetchImpl }));
        }
        case '/local-api/ens/inspect':
          return ok(await inspectEnsNameLive({ rpcUrl: String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim(), ensName: body.ens_name, fetchImpl }));
        case '/local-api/chain/harvest': {
          const evmAddresses = body.evm_addresses || [];
          const evmHarvests = [];
          for (const t of (body.evm_targets || [])) {
            if (!t?.rpc_url || !evmAddresses.length) continue;
            evmHarvests.push(await harvestEvmAddressesLive({ rpcUrl: String(t.rpc_url), chainId: Number(t.chain_id || 1), addresses: evmAddresses, tokenContracts: body.token_contracts || [], fetchImpl }));
          }
          const btcHarvest = (body.btc_addresses || []).length && body.scan_btc !== false
            ? await harvestBitcoinAddressesLive({ esploraUrl: String(body.btc_esplora_url || DEFAULT_RPC_PRESETS.bitcoin.esploraUrl), addresses: body.btc_addresses, fetchImpl }) : null;
          const solHarvest = (body.sol_addresses || []).length && body.scan_sol !== false
            ? await harvestSolanaAddressesLive({ rpcUrl: String(body.sol_rpc_url || DEFAULT_RPC_PRESETS.solana.rpcUrl), addresses: body.sol_addresses, fetchImpl }) : null;
          const synthesis = synthesizePuzzleFindings({ matrix: body.matrix || null, evmHarvests, btcHarvest, solHarvest, contractAudits: body.contract_audits || [], ensAudits: body.ens_audits || [], cluesNote: body.clues_note || '' });
          return ok({ evm_harvests: evmHarvests, btc_harvest: btcHarvest, sol_harvest: solHarvest, synthesis });
        }
        case '/local-api/evm/encode-erc20':
          return ok({ calldata: encodeErc20Calldata(String(body.fn || ''), body.args || {}) });
        case '/local-api/evm/simulate':
          return ok(await simulateEvmTransactionLive({ rpcUrl: String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim(), from: String(body.from || '').trim(), to: String(body.to || '').trim(), data: String(body.data || '0x').trim(), valueWei: String(body.value_wei ?? '0'), fetchImpl }));
        case '/local-api/evm/sign': {
          const g = needSession(); if (g) return g;
          const sel = body.key_selector || {};
          try {
            if (body.kind === 'personal_message') {
              const r = withSecp256k1Key(sel, (k) => signEvmPersonalMessage({ privateKey32: k, message: String(body.message ?? '') }));
              if (body.expected_from && r.signer.toLowerCase() !== String(body.expected_from).trim().toLowerCase()) return bad('EXPECTED_SIGNER_MISMATCH');
              return ok(r);
            }
            const tx = body.tx || {};
            const r = withSecp256k1Key(sel, (k) => signEvmTransaction({
              privateKey32: k, type: tx.type !== undefined ? Number(tx.type) : 2, chainId: Number(tx.chainId ?? 1), nonce: Number(tx.nonce ?? 0),
              maxPriorityFeePerGas: BigInt(tx.maxPriorityFeePerGas ?? '1500000000'), maxFeePerGas: BigInt(tx.maxFeePerGas ?? '30000000000'),
              gasPrice: BigInt(tx.gasPrice ?? '20000000000'), gasLimit: BigInt(tx.gasLimit ?? '100000'),
              to: String(tx.to || ''), value: BigInt(tx.value ?? '0'), data: String(tx.data || '0x'),
            }));
            if (body.expected_from && r.from.toLowerCase() !== String(body.expected_from).trim().toLowerCase()) return bad('EXPECTED_SIGNER_MISMATCH');
            return ok(r);
          } catch { return bad('SIGNING_FAILED'); }
        }
        case '/local-api/evm/broadcast': {
          if (body.operator_confirmed_broadcast !== true) return bad('EXPLICIT_OPERATOR_BROADCAST_CONFIRMATION_REQUIRED');
          if (!String(body.rpc_url || '').trim()) return bad('RPC_URL_REQUIRED');
          return ok(await broadcastSignedEvmTransactionLive({ rpcUrl: String(body.rpc_url).trim(), rawTransactionHex: String(body.raw_transaction_hex || '').trim(), fetchImpl }));
        }
        case '/local-api/solana/sign': {
          const g = needSession(); if (g) return g;
          if (!session.mnemonicBuf) return bad('SIGNING_KEY_UNAVAILABLE');
          const sel = body.key_selector || {};
          const seed = mnemonicToSeedBuffer(session.mnemonicBuf.toString('utf8'), passFor(sel));
          let node = null;
          try {
            node = deriveSlip0010Ed25519Path(seed, String(sel.path || "m/44'/501'/0'/0'").trim());
            const msg = body.message_hex ? Buffer.from(String(body.message_hex).replace(/^0x/i, ''), 'hex') : Buffer.from(String(body.message_base64 || ''), 'base64');
            const r = signSolanaMessageBytes({ seed32: node.key, messageBytes: msg });
            if (body.expected_signer && r.signer !== String(body.expected_signer).trim()) return bad('EXPECTED_SIGNER_MISMATCH');
            return ok(r);
          } catch { return bad('SIGNING_FAILED'); } finally {
            zeroizeBuffer(seed);
            if (node) { zeroizeBuffer(node.key); zeroizeBuffer(node.chainCode); }
          }
        }
        default:
          return bad('UNKNOWN_LOCAL_API_ROUTE', 404);
      }
    } catch (err) {
      return bad(String(err?.message || 'ENGINE_ERROR').slice(0, 120), 500);
    }
  }

  return Object.freeze({ handle, wipe });
}
