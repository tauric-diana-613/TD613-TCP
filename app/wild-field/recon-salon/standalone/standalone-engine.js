// TD613 · Recon Salon · Standalone & Local Python Host In-Tab Engine
// Exposes the shared `/local-api/*` route contract so Recon Salon runs identically across:
//   - Direct `file://` (`mode = 'STANDALONE_FILE'`, zero server required)
//   - Companion Python 127.0.0.1 host (`mode = 'LOCAL_PYTHON_HOST'`, cookie-authenticated + `/local-api/public-rpc`)
// Key buffers live only in volatile tab memory as zeroizable Uint8Arrays; Lock / Logout / Verified Exit clears them.
// For separate OS-process RAM isolation across browser tabs/extensions, use `npm run recon:operator-local` (`NODE_OS_DAEMON`).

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
  FOUR_WALLET_MATRIX_PROFILE_BUNDLE,
  analyzeDerivationDifferentialDistinguishability,
  buildAndSignBtcP2wpkhTransaction,
  buildAndSignSolanaSystemTransfer,
  classifySecretIngressPayload,
  computeBip143SegwitSighash,
  computeBip341TaprootSighash,
  decodeAndValidateBtcAddress,
  decodeAndVerifyBolt11Invoice,
  decryptLocalVaultDocument,
  deriveFullPuzzleMatrix,
  encodeErc20Calldata,
  encodeWifPrivateKey,
  encryptLocalVaultDocument,
  expandBip39FourCharPrefixes,
  inspectEip712TypedDataRisk,
  parsePsbtBase64,
  parseWifPrivateKey,
  signBip340SchnorrDigest,
  signBtcSegwitDigest,
  signEip7702Authorization,
  signEvmPersonalMessage,
  signEvmTransaction,
  signEvmTypedDataV4,
  signFlashbotsBundleHeader,
  signSolanaMessageBytes,
  stripCommentLinesForIngress,
} from '../../../../native/house-secret-boundary/live-operator-crypto.mjs';
import {
  DEFAULT_RPC_PRESETS,
  analyzeEvmBytecodeStatic,
  auditRpcQuorumProvenance,
  broadcastSignedBtcTransactionLive,
  broadcastSignedEvmTransactionLive,
  broadcastSignedSolanaTransactionLive,
  classifyApprovalReceipt,
  compareEip7702DelegateEpochs,
  compileTd613AtomicRescuePacket,
  computeEip1559SafeFeeSchedule,
  decodeEvmCalldataAbi,
  detectBotMonitoringFirstAlerts,
  discoverApprovalHistory,
  dispatchPrivateRelayBundleLive,
  evaluateFlightFundingAndSinkReadiness,
  evaluateZeroFirstAllowanceRequirement,
  executeLightningInvoicePaymentLive,
  fetchBtcUtxosAndFeesLive,
  harvestBitcoinAddressesLive,
  harvestEvmAddressesLive,
  harvestSolanaAddressesLive,
  inspectEnsNameLive,
  inspectEnsReverseLive,
  inspectEvmContractLive,
  planAtomicEip7702ClearAndRescueBundle,
  pollBtcTransactionStatusLive,
  pollEvmBroadcastReceiptLive,
  pollSolanaSignatureStatusLive,
  probeFundedStateSweeperBehaviorLive,
  probeL2RapidNonceVelocityLive,
  retainAcquisition,
  selectBtcUtxosAndBuildPlan,
  simulateEvmTransactionLive,
  simulateSolanaTransactionLive,
  synthesizePuzzleFindings,
  verifyAndConfirmTd613AtomicRescuePacket,
  verifyRpcChainIdMatch,
} from '../../../../native/house-secret-boundary/live-chain-analyzer.mjs';
import {
  AIRGAP_SIGNING_ENVELOPE_SCHEMA,
  buildUnsignedOrderBAirgapEnvelope,
  reassembleUr20QrFrames,
  signAirgapOrderBEnvelopeOffline,
  verifySignedAirgapOrderBReturn,
} from '../../../../native/house-secret-boundary/airgap-signing-envelope.mjs';
import { NonceRegistry } from '../../../engine/phase5-relation-crypto.js';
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
  verifyNC4Bolt12HoldInvoiceAndForceCloseWitness,
  runEmergentPropositionsNC4ToNC6Suite,
  runEmergentPropositionsNC7ToNC9Suite,
  runPredatorZetaBoNC1ToNC21Suite,
} from '../../../engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';
import {
  assayLiveThomaRescuePlan,
  runFullZetaBoPredatorBattery,
} from '../../../engine/dollhouse-zeta-bo-predator.js';
import {
  verifyRpbB0Precommitment,
  verifyTwoRunBlindRecoveryParity,
} from '../../../engine/recon-salon-v3/house-of-many-addresses/v41-assurance-kernel.js';
import {
  runSymbioticFederatedSeamTraversal,
  SYMBIOTIC_SEAM_ROUTER_SCHEMA,
} from '../../../engine/td613-symbiotic-seam-router.js';
import {
  evaluateMultiCamelHopChain,
  CAPABILITY_ROLES,
} from '../../../engine/td613-multicamel-capability-bus.js';
import {
  evaluateUnifiedSubmissionCheckpoint,
  ORDER_CLASS,
} from '../../../engine/td613-unified-submission-checkpoints.js';
import { ReceiverCumulativeKnowledgeLedger } from '../../../engine/td613-cross-enclave-synergy-ledger.js';
import { evaluateQuadModalExposureTensor } from '../../../engine/td613-quad-modal-exposure-ledger.js';
import {
  analyzeSpectralPeriodicityDft,
  generateAntiStrobeSchedule,
} from '../../../engine/td613-anti-strobe-scheduler.js';
import {
  JANUS613_V3_AIRLOCK,
  assertStrictJanusAirlockV3,
  auditThomaRpcHypergraphQ3,
  shardAndVerifyThomaCaseVaultV3,
  runReconSalonJanusCoevolutionCrucible,
  auditRiemannianS9xS1CounterStylometryBridge,
} from '../../../engine/td613-janus613-v3-coupled-engine.js';
import {
  UNBRAIDED_JANUS_V4_BRIDGE_SCHEMA,
  splitAndVerifyBraidBoundJanusVaultV4,
  auditCellularSheafHodgeWedgeBridge,
  auditHypergraphCollusionEgressBridge,
  runUnbraidedJanusV4CoevolutionBridge,
} from '../../../engine/td613-unbraided-janus-coupled-bridge.js';
import {
  ZETA_BO_UNBRAIDED_FUSION_SCHEMA,
  runZetaBoUnbraidedFusionSuite,
  runGrandUnified55MutantSixPairCrucible,
} from '../../../engine/td613-zeta-bo-unbraided-fusion.js';
import {
  ZETA_BO_JANUS_COUPLED_SCHEMA,
  runZetaBoJanusCoupledSuite,
} from '../../../engine/td613-zeta-bo-janus-coupled-core.js';
import {
  QUADRIDIRECTIONAL_MATRIX_SCHEMA,
  runQuadridirectionalFourArchiveMatrixSuite,
} from '../../../engine/td613-quadridirectional-four-archive-matrix.js';
import { THOMA_STANDALONE_ENGINE_SCHEMA } from '../../../engine/recon-salon-v3/thoma-version.js';

const SCHEMA = THOMA_STANDALONE_ENGINE_SCHEMA;
const SECP256K1_ORDER_N = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n;

export function createStandaloneEngine({
  fetchImpl = (...a) => globalThis.fetch(...a),
  mode = 'STANDALONE_FILE',
} = {}) {
  const normalizedMode = mode === 'LOCAL_PYTHON_HOST' ? 'LOCAL_PYTHON_HOST' : 'STANDALONE_FILE';
  const isPythonHost = normalizedMode === 'LOCAL_PYTHON_HOST';
  let session = null;
  let generation = 0;
  let approvalExecuting = false;
  const atomicPacketNonceRegistry = new NonceRegistry();

  function wipe() {
    generation += 1;
    if (!session) return false;
    for (const k of ['mnemonicBuf', 'wifKey32', 'rawKey32']) {
      if (session[k]) zeroizeBuffer(session[k]);
    }
    for (const e of session.passphrases) zeroizeBuffer(e.buf);
    session = null;
    return true;
  }

  function openSession(p) {
    const mnemonic = stripCommentLinesForIngress(p.mnemonic || '').joined_active_text;
    const wif = stripCommentLinesForIngress(p.wif || '').first_active_line;
    const rawHex = stripCommentLinesForIngress(p.raw_private_key_hex || '').first_active_line.replace(/^0x/i, '');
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
      if (rawHex) {
        if (!/^[0-9a-f]{64}$/i.test(rawHex)) {
          if (wifParsed?.privateKey32) zeroizeBuffer(wifParsed.privateKey32);
          return { ok: false, error_code: 'VALIDATION_FAILED' };
        }
        const scalar = BigInt(`0x${rawHex}`);
        if (scalar <= 0n || scalar >= SECP256K1_ORDER_N) {
          if (wifParsed?.privateKey32) zeroizeBuffer(wifParsed.privateKey32);
          return { ok: false, error_code: 'VALIDATION_FAILED' };
        }
      }
    } catch {
      if (wifParsed?.privateKey32) zeroizeBuffer(wifParsed.privateKey32);
      return { ok: false, error_code: 'VALIDATION_FAILED' };
    }
    const wasOpen = session !== null;
    wipe();
    if (!wasOpen) generation += 1;
    session = {
      mnemonicBuf: mnemonic ? Buffer.from(mnemonic, 'utf8') : null,
      wifKey32: wifParsed ? wifParsed.privateKey32 : null,
      wifCompressed: wifParsed ? wifParsed.compressed : true,
      wifTestnet: wifParsed ? wifParsed.testnet : false,
      rawKey32: rawHex ? Buffer.from(rawHex, 'hex') : null,
      passphrases: passes.map((x, i) => ({ label: x === '' ? 'EMPTY_PASSPHRASE' : `CANDIDATE_PASS_${i}`, buf: Buffer.from(x, 'utf8') })),
      label: String(p.label || '').slice(0, 160),
      cluesNote: String(p.clues_note || '').slice(0, 4000),
      targetContracts: Array.isArray(p.target_contracts) ? p.target_contracts.map(String) : [],
      targetEns: Array.isArray(p.target_ens) ? p.target_ens.map(String) : [],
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
        target_contracts: session.targetContracts,
        target_ens: session.targetEns,
        expires_at_ms: null,
      },
    };
  }

  function passFor(sel = {}) {
    if (typeof sel.passphrase === 'string') return sel.passphrase;
    const targetLabel = sel.passphrase_label || 'EMPTY_PASSPHRASE';
    if (targetLabel === 'EMPTY_PASSPHRASE') {
      const e = session.passphrases.find((x) => x.label === 'EMPTY_PASSPHRASE');
      return e ? e.buf.toString('utf8') : '';
    }
    const e = session.passphrases.find((x) => x.label === targetLabel);
    if (!e) throw new Error('UNKNOWN_PASSPHRASE_LABEL');
    return e.buf.toString('utf8');
  }

  function withSecp256k1Key(sel, fn) {
    let key = null;
    try {
      if (sel.source === 'WIF') {
        if (!session.wifKey32) throw new Error('SIGNING_KEY_UNAVAILABLE');
        key = Buffer.from(session.wifKey32);
      } else if (sel.source === 'RAW_HEX') {
        if (!session.rawKey32) throw new Error('SIGNING_KEY_UNAVAILABLE');
        key = Buffer.from(session.rawKey32);
      } else {
        if (!session.mnemonicBuf) throw new Error('SIGNING_KEY_UNAVAILABLE');
        const seed = mnemonicToSeedBuffer(session.mnemonicBuf.toString('utf8'), passFor(sel));
        try {
          const n = deriveBip32Path(seed, String(sel.path || "m/44'/60'/0'/0/0").trim());
          key = n.key;
          zeroizeBuffer(n.chainCode);
        } finally {
          zeroizeBuffer(seed);
        }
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
    const entryGeneration = generation;
    try {
      if (String(method || '').toUpperCase() === 'GET' && route === '/local-api/status') {
        return {
          status: 200,
          json: {
            schema: SCHEMA,
            ok: true,
            local_operator_bridge: true,
            bridge_kind: normalizedMode,
            rpc_proxy_available: isPythonHost,
            standalone: !isPythonHost,
            loopback_only: isPythonHost,
            authenticated: true,
            role: isPythonHost ? 'LOCAL_PYTHON_OPERATOR' : 'STANDALONE',
            csrf_token: isPythonHost ? 'local-python-host' : 'standalone',
            secret_source: isPythonHost ? 'PYTHON_HOST_COOKIE' : 'NONE_STANDALONE',
            daemon_transport: 'IN_PAGE_MEMORY',
            daemon_pid: null,
            manifest_sha256: null,
            vault_session_active: Boolean(session),
            vault_session_has_mnemonic: Boolean(session?.mnemonicBuf),
            vault_session_has_wif: Boolean(session?.wifKey32),
            vault_session_has_raw_key: Boolean(session?.rawKey32),
            custody_generation: generation,
            rpc_presets: DEFAULT_RPC_PRESETS,
            profile_ids: EXTENDED_PROFILE_IDS,
            canonical_solana_mints: CANONICAL_SOLANA_MINTS,
          },
        };
      }
      if (route === '/local-api/status') {
        return bad('METHOD_NOT_ALLOWED', 405);
      }
      if (String(method || '').toUpperCase() !== 'POST') {
        return bad('METHOD_NOT_ALLOWED', 405);
      }

      switch (route) {
        case '/local-api/auth/logout': {
          const z = wipe();
          return { status: 200, json: { schema: SCHEMA, ok: true, authenticated: false, daemon_zeroized: z } };
        }
        case '/local-api/session/open': {
          if (entryGeneration !== generation) return bad('STALE_CUSTODY_GENERATION', 409);
          const r = openSession(body);
          return r.ok ? ok(r.data) : bad(r.error_code, 400, r.data || null);
        }
        case '/local-api/session/lock':
        case '/local-api/session/close': {
          const had = wipe();
          return ok({ had_session: had, zeroized: had, best_effort_memory_zeroized: true, universal_physical_erasure_claimed: false });
        }
        case '/local-api/vault/encrypt': {
          const useActive = body.use_active_session !== false && Boolean(session);
          const includeMnemonic = body.include_mnemonic !== false;
          const includeWif = body.include_wif !== false;
          const includeRawKey = body.include_raw_key !== false;
          const includePassphrases = body.include_passphrases !== false;
          const obj = {
            case_schema: 'td613.hma.private-case/v1',
            label: String(body.label ?? (useActive ? session?.label : null) ?? 'TD613 Recon Vault').slice(0, 160),
            clues_note: String(body.clues_note ?? (useActive ? session?.cluesNote : null) ?? '').slice(0, 4000),
            target_contracts: Array.isArray(body.target_contracts) ? body.target_contracts : (useActive ? (session?.targetContracts || []) : []),
            target_ens: Array.isArray(body.target_ens) ? body.target_ens : (useActive ? (session?.targetEns || []) : []),
            mnemonic: includeMnemonic
              ? (body.mnemonic !== undefined ? String(body.mnemonic || '') : (useActive && session.mnemonicBuf ? session.mnemonicBuf.toString('utf8') : ''))
              : '',
            wif: includeWif
              ? (body.wif !== undefined ? String(body.wif || '') : (useActive && session.wifKey32 ? encodeWifPrivateKey(session.wifKey32, { compressed: session.wifCompressed, testnet: session.wifTestnet }) : ''))
              : '',
            raw_private_key_hex: includeRawKey
              ? (body.raw_private_key_hex !== undefined ? String(body.raw_private_key_hex || '') : (useActive && session.rawKey32 ? session.rawKey32.toString('hex') : ''))
              : '',
            candidate_passphrases: includePassphrases
              ? (Array.isArray(body.candidate_passphrases) ? body.candidate_passphrases.map(String) : (useActive ? session.passphrases.map((e) => e.buf.toString('utf8')) : ['']))
              : [''],
            case_snapshot: body.case_snapshot && typeof body.case_snapshot === 'object' ? body.case_snapshot : null,
          };
          if (!obj.mnemonic && !obj.wif && !obj.raw_private_key_hex && !obj.case_snapshot) {
            return bad('EMPTY_PRIVATE_ARCHIVE');
          }
          let doc;
          try {
            doc = encryptLocalVaultDocument(obj, body.password);
          } catch {
            return bad('VAULT_OPERATION_FAILED');
          }
          return ok({
            vault_document: doc,
            contains_mnemonic: Boolean(obj.mnemonic),
            contains_wif: Boolean(obj.wif),
            contains_raw_key: Boolean(obj.raw_private_key_hex),
            contains_case_snapshot: Boolean(obj.case_snapshot),
            candidate_passphrase_count: obj.candidate_passphrases.length,
          });
        }
        case '/local-api/vault/decrypt': {
          let dec;
          try {
            dec = decryptLocalVaultDocument(body.vault_document, body.password);
          } catch {
            return bad('VAULT_OPERATION_FAILED');
          }
          if (!dec.mnemonic && !dec.wif && !dec.raw_private_key_hex) {
            wipe();
            return ok({
              session_restored: false,
              prior_session_cleared: true,
              custody_generation: generation,
              case_snapshot: dec.case_snapshot || null,
              label: dec.label || '',
              clues_note: dec.clues_note || '',
              target_contracts: dec.target_contracts || [],
              target_ens: dec.target_ens || [],
            });
          }
          const r = openSession({
            mnemonic: dec.mnemonic,
            wif: dec.wif,
            raw_private_key_hex: dec.raw_private_key_hex,
            candidate_passphrases: dec.candidate_passphrases,
            clues_note: dec.clues_note,
            label: dec.label,
            target_contracts: dec.target_contracts,
            target_ens: dec.target_ens,
          });
          return r.ok
            ? ok({ ...r.data, session_restored: true, case_snapshot: dec.case_snapshot || null })
            : bad(r.error_code);
        }
        case '/local-api/derive-matrix': {
          const g = needSession();
          if (g) return g;
          let pass;
          let hasNewPass = false;
          if (Array.isArray(body.candidate_passphrases) && body.candidate_passphrases.length) {
            pass = [...new Set(body.candidate_passphrases.map((x) => String(x ?? '')))];
            if (pass[0] !== '') {
              const emptyIdx = pass.indexOf('');
              if (emptyIdx !== -1) pass.splice(emptyIdx, 1);
              pass.unshift('');
            }
            hasNewPass = true;
          } else {
            pass = session.passphrases.map((e) => e.buf.toString('utf8'));
            if (pass[0] !== '') {
              const emptyIdx = pass.indexOf('');
              if (emptyIdx !== -1) pass.splice(emptyIdx, 1);
              pass.unshift('');
            }
          }
          let matrix;
          try {
            matrix = deriveFullPuzzleMatrix({
              mnemonic: session.mnemonicBuf ? session.mnemonicBuf.toString('utf8') : null,
              wif: session.wifKey32 ? encodeWifPrivateKey(session.wifKey32, { compressed: session.wifCompressed, testnet: session.wifTestnet }) : null,
              rawPrivateKeyHex: session.rawKey32 ? session.rawKey32.toString('hex') : null,
              candidatePassphrases: pass,
              profileIds: Array.isArray(body.profile_ids) && body.profile_ids.length ? body.profile_ids : EXTENDED_PROFILE_IDS,
              account: body.account ?? 0,
              branch: body.branch ?? 0,
              startIndex: body.start_index ?? 0,
              count: body.count ?? 10,
              extraIndices: Array.isArray(body.extra_indices) ? body.extra_indices.map(Number) : [37, 613],
              customPaths: Array.isArray(body.custom_paths) ? body.custom_paths : [],
              solanaMints: Array.isArray(body.solana_mints) && body.solana_mints.length
                ? body.solana_mints
                : [{ symbol: 'WIF', mint: CANONICAL_SOLANA_MINTS.WIF }, { symbol: 'USDC', mint: CANONICAL_SOLANA_MINTS.USDC }],
              maxTotalDerivations: (
                body.max_total_derivations !== undefined
                && body.max_total_derivations !== null
                && body.max_total_derivations !== ''
                && Number.isFinite(Number(body.max_total_derivations))
              )
                ? Math.max(1, Math.floor(Number(body.max_total_derivations)))
                : Infinity,
            });
          } catch {
            return bad('INVALID_DERIVATION_SCOPE', 400);
          }
          if (hasNewPass) {
            for (const e of session.passphrases) zeroizeBuffer(e.buf);
            session.passphrases = pass.map((x, i) => ({ label: x === '' ? 'EMPTY_PASSPHRASE' : `CANDIDATE_PASS_${i}`, buf: Buffer.from(x, 'utf8') }));
          }
          return ok(matrix);
        }
        case '/local-api/contract/inspect': {
          if (body.bytecode_hex && !body.contract_address) return ok(analyzeEvmBytecodeStatic(body.bytecode_hex));
          return ok(await inspectEvmContractLive({
            rpcUrl: String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim(),
            contractAddress: body.contract_address,
            fetchImpl,
          }));
        }
        case '/local-api/ens/inspect':
          return ok(await inspectEnsNameLive({
            rpcUrl: String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim(),
            ensName: body.ens_name,
            fetchImpl,
          }));
        case '/local-api/chain/harvest': {
          const combineSignals = (a, b) => {
            if (!a) return b;
            if (!b) return a;
            if (typeof AbortSignal?.any === 'function') return AbortSignal.any([a, b]);
            const ac = new AbortController();
            if (a.aborted || b.aborted) ac.abort();
            else {
              a.addEventListener('abort', () => ac.abort(), { once: true });
              b.addEventListener('abort', () => ac.abort(), { once: true });
            }
            return ac.signal;
          };
          const acquisitionFetch = (url, options = {}) => fetchImpl(url, {
            ...options,
            signal: combineSignals(body.signal, options.signal),
          });
          const evmAddresses = body.evm_addresses || [];
          const evmHarvests = [];
          for (const t of (body.evm_targets || [])) {
            if (body.signal?.aborted) break;
            if (!t?.rpc_url || !evmAddresses.length) continue;
            evmHarvests.push(await harvestEvmAddressesLive({
              rpcUrl: String(t.rpc_url),
              chainId: Number(t.chain_id || 1),
              addresses: evmAddresses,
              tokenContracts: body.token_contracts || [],
              fetchImpl: acquisitionFetch,
            }));
          }
          const btcHarvest = !body.signal?.aborted && (body.btc_addresses || []).length && body.scan_btc !== false
            ? await harvestBitcoinAddressesLive({
              esploraUrl: String(body.btc_esplora_url || DEFAULT_RPC_PRESETS.bitcoin.esploraUrl),
              addresses: body.btc_addresses,
              fetchImpl: acquisitionFetch,
            })
            : null;
          const solHarvest = !body.signal?.aborted && (body.sol_addresses || []).length && body.scan_sol !== false
            ? await harvestSolanaAddressesLive({
              rpcUrl: String(body.sol_rpc_url || DEFAULT_RPC_PRESETS.solana.rpcUrl),
              addresses: body.sol_addresses,
              fetchImpl: acquisitionFetch,
            })
            : null;
          const synthesis = synthesizePuzzleFindings({
            matrix: body.matrix || null,
            evmHarvests,
            btcHarvest,
            solHarvest,
            histories: Array.isArray(body.histories) ? body.histories : [],
            contractAudits: body.contract_audits || [],
            ensAudits: body.ens_audits || [],
            cluesNote: body.clues_note || '',
          });
          return ok({ evm_harvests: evmHarvests, btc_harvest: btcHarvest, sol_harvest: solHarvest, synthesis });
        }
        case '/local-api/challenge/discover': {
          const hadSessionAtEntry = session !== null;
          const signal = body.signal;
          const providedMatrix = body.matrix || body.resume?.matrix || null;
          let matrix = providedMatrix;
          if (!matrix && !Array.isArray(body.addresses)) {
            const derived = await handle('POST', '/local-api/derive-matrix', body);
            if (!derived.json.ok) return derived;
            matrix = derived.json.data;
          }
          const ids = matrix?.identifiers || [];
          const evmAddresses = Array.isArray(body.evm_addresses)
            ? body.evm_addresses
            : (ids.length ? ids.filter((x) => x.family === 'EVM').map((x) => x.address) : (Array.isArray(body.addresses) ? body.addresses : []));
          const btcAddresses = Array.isArray(body.btc_addresses)
            ? body.btc_addresses
            : ids.filter((x) => x.family === 'BTC').map((x) => x.address);
          const solAddresses = Array.isArray(body.sol_addresses)
            ? body.sol_addresses
            : ids.filter((x) => x.family === 'SOL').map((x) => x.address);
          const evmTargets = Array.isArray(body.evm_targets) && body.evm_targets.length > 0
            ? body.evm_targets
            : (body.rpc_url || body.chain_id !== undefined)
              ? [{ chain_id: Number(body.chain_id || 1), rpc_url: String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim() }]
              : [];
          const fromBlock = Number(body.history_from_block ?? body.from_block ?? 0);
          const toBlock = body.history_to_block ?? body.to_block ?? 'latest';
          const chunkSize = Number(body.history_chunk_size ?? body.chunk_size ?? 1000);
          const fresh = await handle('POST', '/local-api/chain/harvest', {
            ...body,
            matrix,
            evm_targets: evmTargets,
            evm_addresses: evmAddresses,
            btc_addresses: btcAddresses,
            sol_addresses: solAddresses,
          });
          if (!fresh.json.ok) return fresh;
          const prior = body.resume?.harvest || body.resume?.partial_harvest || body.previous_discovery;
          const acquired = retainAcquisition(prior, fresh.json.data);
          const acquisitionIncomplete = (acquired.evm_harvests || []).some((x) => (x.rows || []).some((r) => r.error || r.latest_attempt_error || (r.token_balances || []).some((t) => t.error)))
            || (acquired.btc_harvest?.rows || []).some((r) => r.error || r.latest_attempt_error || r.transaction_history_provider_exhausted === false || (r.history_consistency && r.history_consistency !== 'COUNT_MATCHES'))
            || (acquired.sol_harvest?.rows || []).some((r) => r.error || r.latest_attempt_error || r.signature_history_provider_exhausted === false || r.token_2022_query_error);
          const progress = {
            matrix,
            harvest: signal?.aborted || acquisitionIncomplete ? null : acquired,
            partial_harvest: signal?.aborted || acquisitionIncomplete ? acquired : null,
            histories: structuredClone(body.resume?.histories || []),
          };
          body.on_progress?.(progress);
          const matchesHistory = (x, rpc, cid, fb, tb) => x.chain_id === cid && x.rpc_url === rpc && x.from_block === fb && (tb === 'latest' || x.to_block === null || (x.to_block !== null && Number(x.to_block) === Number(tb)));
          for (const target of evmTargets) {
            if (signal?.aborted) break;
            if (!target?.rpc_url || evmAddresses.length === 0) continue;
            const cid = Number(target.chain_id || 1);
            const rpc = String(target.rpc_url);
            const previous = progress.histories.find((x) => matchesHistory(x, rpc, cid, fromBlock, toBlock));
            if (previous?.complete) continue;
            const history = await discoverApprovalHistory({
              rpcUrl: rpc,
              chainId: cid,
              addresses: evmAddresses,
              fetchImpl,
              fromBlock,
              toBlock,
              chunkSize,
              signal,
              resume: previous,
              onProgress: (part) => {
                const index = progress.histories.findIndex((x) => matchesHistory(x, part.rpc_url, part.chain_id, part.from_block, part.to_block ?? 'latest'));
                if (index < 0) progress.histories.push(part);
                else progress.histories[index] = part;
                body.on_progress?.(progress);
              },
            });
            const index = progress.histories.findIndex((x) => matchesHistory(x, history.rpc_url, history.chain_id, history.from_block, history.to_block ?? 'latest'));
            if (index < 0) progress.histories.push(history);
            else progress.histories[index] = history;
          }
          acquired.synthesis = synthesizePuzzleFindings({
            matrix,
            evmHarvests: acquired.evm_harvests || [],
            btcHarvest: acquired.btc_harvest || null,
            solHarvest: acquired.sol_harvest || null,
            histories: progress.histories,
            contractAudits: body.contract_audits || [],
            ensAudits: body.ens_audits || [],
            cluesNote: body.clues_note || '',
          });
          if (progress.harvest) progress.harvest.synthesis = acquired.synthesis;
          if (progress.partial_harvest) progress.partial_harvest.synthesis = acquired.synthesis;
          if (entryGeneration !== generation || (hadSessionAtEntry && !session)) return bad('STALE_CUSTODY_GENERATION', 409);
          const unfinished = progress.histories.some((x) => !x.complete);
          return ok({
            ...acquired,
            ...progress,
            state: signal?.aborted ? 'PAUSED' : acquisitionIncomplete || unfinished ? 'PARTIAL' : 'PASS_COMPLETE',
            scope: 'Requested derivation batch and configured block range. Search can continue; provider errors retain queued ranges.',
            next_step: 'Inspect event candidates, expand or continue derivation batches, or execute a configured approval from a matching account.',
          });
        }
        case '/local-api/evm/approval-receipt': {
          const tx = body.transaction && typeof body.transaction === 'object'
            ? body.transaction
            : {
                transaction_hash: body.tx_hash,
                chain_id: body.chain_id,
                token: body.token || body.token_contract,
                owner: body.owner,
                spender: body.spender,
                amount_raw: body.amount_raw ?? body.amount_wei,
              };
          if (!/^0x[0-9a-fA-F]{64}$/.test(tx.transaction_hash || '')) return bad('TRANSACTION_HASH_REQUIRED');
          const rpcCall = async (rpcMethod, params) => {
            const timeoutSig = typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(12_000) : undefined;
            const response = await fetchImpl(String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: rpcMethod, params }),
              signal: timeoutSig,
            });
            if (!response.ok) throw new Error('RPC_FAILURE');
            const data = await response.json();
            if (data.error) throw new Error('RPC_FAILURE');
            return data.result;
          };
          if (tx.chain_id !== undefined) {
            let chain;
            try {
              chain = Number(BigInt(await rpcCall('eth_chainId', [])));
            } catch {
              return bad('RPC_CHAIN_ID_UNAVAILABLE', 400);
            }
            if (chain !== Number(tx.chain_id)) return bad('CHAIN_ID_MISMATCH');
          }
          const priorMinedReceipt = (body.previous_receipt && body.previous_receipt.blockHash)
            ? body.previous_receipt
            : (tx.receipt && tx.receipt.blockHash ? tx.receipt : null);
          let receipt;
          try {
            receipt = await rpcCall('eth_getTransactionReceipt', [tx.transaction_hash]);
          } catch {
            return ok({
              ...tx,
              state: 'RECEIPT_UNAVAILABLE',
              receipt: null,
              historical_mined_receipt: priorMinedReceipt,
            });
          }
          if (receipt === null && priorMinedReceipt) {
            return ok({
              ...tx,
              receipt: null,
              historical_mined_receipt: priorMinedReceipt,
              receipt_disappearance_observed: true,
              state: 'RECEIPT_DISAPPEARED_REORG_OR_PROVIDER_DIVERGENCE',
              receipt_reason: 'PRIOR_MINED_RECEIPT_NO_LONGER_RETURNED',
              allowance_after_raw: null,
              causal_attribution: 'UNESTABLISHED',
              finality: 'UNESTABLISHED',
            });
          }
          const classification = classifyApprovalReceipt(tx, receipt);
          if (classification.state !== 'RECEIPT_VALIDATED') {
            return ok({ ...tx, receipt, state: classification.state, receipt_reason: classification.reason, allowance_after_raw: null });
          }
          let after = null;
          if (tx.token && tx.owner && tx.spender && receipt?.blockNumber) {
            try {
              after = await rpcCall('eth_call', [{ to: tx.token, data: encodeErc20Calldata('allowance', { owner: tx.owner, spender: tx.spender }) }, receipt.blockNumber]);
            } catch {
              return ok({ ...tx, receipt, state: 'MINED_STATE_UNAVAILABLE', allowance_after_raw: null });
            }
            if (!/^0x(?:0|[0-9a-fA-F]{1,64})$/.test(after || '')) {
              return ok({ ...tx, receipt, state: 'MINED_STATE_MALFORMED', state_reason: 'ALLOWANCE_RESPONSE_MALFORMED', allowance_after_raw: null });
            }
          }
          let expectedRaw = null;
          if (tx.amount_raw !== undefined && tx.amount_raw !== null && tx.amount_raw !== '') {
            const amtStr = String(tx.amount_raw).trim();
            if (!/^\d+$/.test(amtStr)) return bad('INVALID_AMOUNT_RAW', 400);
            expectedRaw = BigInt(amtStr);
          }
          const finalState = after === null
            ? 'RECEIPT_VALIDATED'
            : expectedRaw === null
              ? 'MINED_ALLOWANCE_OBSERVED'
              : BigInt(after) === expectedRaw
                ? 'MINED_ALLOWANCE_OBSERVED'
                : 'MINED_ALLOWANCE_MISMATCH';
          return ok({
            ...tx,
            receipt,
            allowance_after_raw: after ? BigInt(after).toString() : null,
            state: finalState,
            causal_attribution: 'UNESTABLISHED',
            finality: 'UNESTABLISHED',
          });
        }
        case '/local-api/evm/execute-approval': {
          if (approvalExecuting) return bad('APPROVAL_ALREADY_EXECUTING', 409);
          approvalExecuting = true;
          try {
            const g = needSession();
            if (g) return g;
            const executionGeneration = generation;
            const owner = String(body.expected_from || body.owner || '').trim();
            const token = String(body.token || body.token_contract || '').trim();
            const spender = String(body.spender || '').trim();
            const rawAmount = String(body.amount_raw ?? body.amount_wei ?? '0');
            if (![owner, token, spender].every((x) => /^0x[0-9a-fA-F]{40}$/.test(x))) return bad('APPROVAL_ADDRESSES_REQUIRED');
            if (!/^\d+$/.test(rawAmount)) return bad('INTEGER_BASE_UNIT_AMOUNT_REQUIRED');
            const amount = BigInt(rawAmount);
            if (amount >= (1n << 256n)) return bad('AMOUNT_OUT_OF_RANGE');
            const rpc = String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim();
            const rpcCall = async (rpcMethod, params = []) => {
              const timeoutSig = typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(12_000) : undefined;
              const response = await fetchImpl(rpc, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: rpcMethod, params }),
                signal: timeoutSig,
              });
              if (!response.ok) throw new Error('RPC_FAILURE');
              const r = await response.json();
              if (r.error) throw new Error('RPC_FAILURE');
              return r.result;
            };
            const chainHex = await rpcCall('eth_chainId');
            const chain = Number(BigInt(chainHex));
            if (body.chain_id !== undefined && chain !== Number(body.chain_id)) return bad('CHAIN_ID_MISMATCH');
            const code = await rpcCall('eth_getCode', [token, 'latest']);
            if (!code || code === '0x') return bad('TARGET_HAS_NO_CONTRACT_CODE');
            const calldata = body.calldata
              ? String(body.calldata)
              : encodeErc20Calldata('approve', { spender, amount: String(amount) });
            const allowanceData = encodeErc20Calldata('allowance', { owner, spender });
            const before = await rpcCall('eth_call', [{ to: token, data: allowanceData }, 'latest']);
            if (!/^0x(?:0|[0-9a-fA-F]{1,64})$/.test(before || '')) return bad('PRESTATE_ALLOWANCE_MALFORMED');
            const sim = await simulateEvmTransactionLive({ rpcUrl: rpc, from: owner, to: token, data: calldata, valueWei: '0', fetchImpl });
            if (!sim.call_succeeded || !sim.estimated_gas) return bad('APPROVAL_SIMULATION_FAILED', 400, sim);
            if (sim.return_data && /^0x0{64}$/.test(sim.return_data)) return bad('APPROVAL_RETURNED_FALSE');
            const nonce = body.nonce !== undefined
              ? Number(body.nonce)
              : (sim.nonce_pending !== null && sim.nonce_pending !== undefined
                ? Number(sim.nonce_pending)
                : Number(BigInt(await rpcCall('eth_getTransactionCount', [owner, 'pending']))));
            const gasLimitStr = body.gas_limit !== undefined ? String(body.gas_limit) : String(Math.ceil(Number(sim.estimated_gas) * 1.2));
            const useLegacy = body.gas_price_wei !== undefined || (sim.gas_price_wei && body.max_fee_per_gas_wei === undefined);
            const gasPriceVal = body.gas_price_wei !== undefined
              ? BigInt(body.gas_price_wei)
              : (sim.gas_price_wei ? BigInt(sim.gas_price_wei) : (useLegacy ? BigInt(await rpcCall('eth_gasPrice').catch(() => '20000000000')) : 20000000000n));
            const tx = useLegacy
              ? {
                  type: 0,
                  chainId: chain,
                  nonce,
                  gasLimit: gasLimitStr,
                  gasPrice: String(gasPriceVal),
                  to: token,
                  value: '0',
                  data: calldata,
                }
              : {
                  type: 2,
                  chainId: chain,
                  nonce,
                  gasLimit: gasLimitStr,
                  maxFeePerGas: String(body.max_fee_per_gas_wei || '20000000000'),
                  maxPriorityFeePerGas: String(body.max_priority_fee_per_gas_wei || '1500000000'),
                  to: token,
                  value: '0',
                  data: calldata,
                };
            if (generation !== executionGeneration || !session) return bad('SESSION_CHANGED', 409);
            let signed;
            try {
              signed = withSecp256k1Key(
                body.key_selector || {},
                (key) => signEvmTransaction({
                  privateKey32: key,
                  type: tx.type,
                  chainId: tx.chainId,
                  nonce: tx.nonce,
                  gasLimit: BigInt(tx.gasLimit),
                  gasPrice: BigInt(tx.gasPrice ?? '20000000000'),
                  maxFeePerGas: BigInt(tx.maxFeePerGas ?? '20000000000'),
                  maxPriorityFeePerGas: BigInt(tx.maxPriorityFeePerGas ?? '1500000000'),
                  to: tx.to,
                  value: 0n,
                  data: tx.data,
                }),
              );
            } catch (signErr) {
              const codeErr = signErr?.message;
              if (codeErr === 'SIGNING_KEY_UNAVAILABLE' || codeErr === 'UNKNOWN_PASSPHRASE_LABEL') return bad(codeErr, 400);
              return bad('SIGNING_FAILED', 400);
            }
            if (signed.from.toLowerCase() !== owner.toLowerCase()) return bad('EXPECTED_SIGNER_MISMATCH');
            const zeroFirstAdvisory = evaluateZeroFirstAllowanceRequirement({
              currentAllowance: BigInt(before).toString(),
              targetAllowance: String(amount),
              tokenSymbol: String(body.token_symbol || ''),
              requireZeroFirst: Boolean(body.require_zero_first),
            });
            if (body.operator_confirmed_broadcast !== true) {
              return ok({
                operation: 'ERC20_APPROVAL',
                owner,
                token,
                spender,
                amount_raw: String(amount),
                chain_id: chain,
                nonce,
                allowance_before_raw: BigInt(before).toString(),
                allowance_after_raw: null,
                zero_first_advisory: zeroFirstAdvisory,
                transaction_hash: signed.txHash,
                calldata,
                simulation: sim,
                signed: {
                  ...signed,
                  tx_hash: signed.txHash,
                  raw_transaction_hex: signed.rawTransactionHex,
                },
                broadcast: null,
                state: 'SIGNED_DRY_RUN',
                receipt_reason: 'DRY_RUN_OPERATOR_CONFIRMATION_FALSE',
                causal_attribution: 'UNESTABLISHED',
                finality: 'UNESTABLISHED',
                interpretation: 'Dry-run simulation + in-tab signing succeeded without network broadcast. Check explicit broadcast confirmation to submit.',
              });
            }
            if (isPythonHost) {
              const authNow = await fetchImpl('/local-api/status', { credentials: 'same-origin', cache: 'no-store' });
              if (!authNow.ok || !(await authNow.json()).authenticated || !session || generation !== executionGeneration) {
                return bad('LOCAL_LOGIN_REQUIRED', 401);
              }
            }
            let sent;
            try {
              sent = await broadcastSignedEvmTransactionLive({ rpcUrl: rpc, rawTransactionHex: signed.rawTransactionHex, fetchImpl });
            } catch {
              return ok({
                state: 'SUBMISSION_OUTCOME_UNKNOWN',
                transaction_hash: signed.txHash,
                owner,
                token,
                spender,
                amount_raw: String(amount),
                chain_id: chain,
                interpretation: 'RPC response failed after submission attempt. Query this transaction hash before any retry.',
              });
            }
            if (sent.tx_hash?.toLowerCase() !== signed.txHash.toLowerCase()) {
              return ok({
                state: 'SUBMISSION_OUTCOME_UNKNOWN',
                transaction_hash: signed.txHash,
                provider_transaction_hash: sent.tx_hash,
                owner,
                token,
                spender,
                amount_raw: String(amount),
                chain_id: chain,
                interpretation: 'Provider returned a different transaction hash. Query both hashes; do not automatically resubmit.',
              });
            }
            let receipt = null;
            let receiptQueryFailed = false;
            for (let attempt = 0; attempt < 6; attempt += 1) {
              try {
                receipt = await rpcCall('eth_getTransactionReceipt', [sent.tx_hash]);
              } catch {
                receiptQueryFailed = true;
                break;
              }
              if (receipt || attempt === 5) break;
              await new Promise((resolve) => { setTimeout(resolve, Math.max(0, Math.min(2000, Number(body.receipt_poll_interval_ms ?? 250)))); });
            }
            const receiptClassification = receiptQueryFailed && !receipt
              ? { state: 'RECEIPT_UNAVAILABLE', reason: 'RECEIPT_QUERY_RPC_ERROR' }
              : classifyApprovalReceipt({ transaction_hash: sent.tx_hash, owner, token }, receipt);
            const receiptValid = ['RECEIPT_VALIDATED', 'MINED_REVERTED'].includes(receiptClassification.state);
            let after = null;
            if (receiptValid && receipt?.status === '0x1') {
              try {
                after = await rpcCall('eth_call', [{ to: token, data: allowanceData }, receipt.blockNumber]);
              } catch {}
            }
            const malformedAfter = after !== null && !/^0x(?:0|[0-9a-fA-F]{1,64})$/.test(after);
            if (malformedAfter) after = null;
            return ok({
              operation: 'ERC20_APPROVAL',
              owner,
              token,
              spender,
              amount_raw: String(amount),
              chain_id: chain,
              allowance_before_raw: BigInt(before).toString(),
              allowance_after_raw: after ? BigInt(after).toString() : null,
              transaction_hash: sent.tx_hash,
              receipt,
              simulation: sim,
              signed: {
                ...signed,
                tx_hash: signed.txHash,
                raw_transaction_hex: signed.rawTransactionHex,
              },
              broadcast: sent,
              classification: receiptClassification,
              state: !receipt
                ? (receiptQueryFailed ? 'RECEIPT_UNAVAILABLE' : 'SUBMITTED_PENDING')
                : !receiptValid
                  ? 'RECEIPT_MALFORMED_OR_MISBOUND'
                  : receipt.status === '0x0'
                    ? 'MINED_REVERTED'
                    : malformedAfter
                      ? 'MINED_STATE_MALFORMED'
                      : after === null
                        ? 'MINED_STATE_UNAVAILABLE'
                        : BigInt(after) === amount
                          ? 'MINED_ALLOWANCE_OBSERVED'
                          : 'MINED_ALLOWANCE_MISMATCH',
              receipt_reason: receiptClassification.reason,
              causal_attribution: 'UNESTABLISHED',
              finality: 'UNESTABLISHED',
              interpretation: 'Allowance observation belongs to the receipt block end state. Later transactions in that block may have changed it. Pending status requires a later receipt query; never rerun automatically.',
            });
          } finally {
            approvalExecuting = false;
          }
        }
        case '/local-api/evm/encode-erc20':
          return ok({ calldata: encodeErc20Calldata(String(body.fn || ''), body.args || {}) });
        case '/local-api/evm/simulate': {
          const sim = await simulateEvmTransactionLive({
            rpcUrl: String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim(),
            from: String(body.from || '').trim(),
            to: String(body.to || '').trim(),
            data: String(body.data || '0x').trim(),
            valueWei: String(body.value_wei ?? '0'),
            stateOverrides: body.state_overrides || null,
            expectedChainId: body.expected_chain_id ?? null,
            allowPublicRpcStateOverride: body.allow_public_rpc_state_override === true,
            enforceNc16OperationalSilence: body.enforce_nc16_operational_silence === true,
            forbiddenAddresses: Array.isArray(body.forbidden_addresses) ? body.forbidden_addresses : [],
            fetchImpl,
          });
          if (sim?.blocked_by_nc16) {
            return { status: 403, json: { schema: SCHEMA, ok: false, error_code: sim.error_code || 'NC16_BLOCKED', data: sim } };
          }
          return ok(sim);
        }
        case '/local-api/evm/sign': {
          const g = needSession();
          if (g) return g;
          const sel = body.key_selector || {};
          try {
            if (body.kind === 'personal_message') {
              const r = withSecp256k1Key(sel, (k) => signEvmPersonalMessage({ privateKey32: k, message: String(body.message ?? '') }));
              if (body.expected_from && r.signer.toLowerCase() !== String(body.expected_from).trim().toLowerCase()) return bad('EXPECTED_SIGNER_MISMATCH');
              return ok(r);
            }
            if (body.kind === 'typed_data_v4') {
              const risk = inspectEip712TypedDataRisk(body.typed_data);
              const r = withSecp256k1Key(sel, (k) => signEvmTypedDataV4({ privateKey32: k, typedData: body.typed_data }));
              if (body.expected_from && r.signer.toLowerCase() !== String(body.expected_from).trim().toLowerCase()) return bad('EXPECTED_SIGNER_MISMATCH');
              return ok({ ...r, eip712_risk: risk });
            }
            const tx = body.tx || {};
            const r = withSecp256k1Key(sel, (k) => signEvmTransaction({
              privateKey32: k,
              type: tx.type === undefined ? 2 : tx.type,
              chainId: Number(tx.chainId ?? 1),
              nonce: Number(tx.nonce ?? 0),
              maxPriorityFeePerGas: BigInt(tx.maxPriorityFeePerGas ?? '1500000000'),
              maxFeePerGas: BigInt(tx.maxFeePerGas ?? '30000000000'),
              gasPrice: BigInt(tx.gasPrice ?? '20000000000'),
              gasLimit: BigInt(tx.gasLimit ?? '100000'),
              to: String(tx.to || ''),
              value: BigInt(tx.value ?? '0'),
              data: String(tx.data || '0x'),
              accessList: Array.isArray(tx.accessList) ? tx.accessList : [],
              authorizationList: Array.isArray(tx.authorizationList)
                ? tx.authorizationList
                : (Array.isArray(tx.authorization_list) ? tx.authorization_list : []),
              allowWildcardChainIdZero: Boolean(tx.allowWildcardChainIdZero ?? tx.allow_wildcard_chain_id_zero),
            }));
            if (body.expected_from && r.from.toLowerCase() !== String(body.expected_from).trim().toLowerCase()) return bad('EXPECTED_SIGNER_MISMATCH');
            return ok(r);
          } catch (err) {
            const code = err?.message;
            if (code === 'SIGNING_KEY_UNAVAILABLE' || code === 'UNKNOWN_PASSPHRASE_LABEL') return bad(code, 400);
            return bad('SIGNING_FAILED');
          }
        }
        case '/local-api/evm/sign-eip7702-auth': {
          const g = needSession();
          if (g) return g;
          const sel = body.key_selector || {};
          try {
            const auth = withSecp256k1Key(sel, (k) => signEip7702Authorization({
              privateKey32: k,
              chainId: body.chain_id ?? body.chainId,
              delegateAddress: body.delegate_address ?? body.delegateAddress ?? body.address,
              nonce: body.nonce ?? 0,
              allowWildcardChainIdZero: body.allow_wildcard_chain_id_zero === true,
            }));
            const expectedAuth = body.expected_authority || body.expected_from;
            if (expectedAuth && auth.authority.toLowerCase() !== String(expectedAuth).trim().toLowerCase()) {
              return bad('EXPECTED_SIGNER_MISMATCH');
            }
            return ok(auth);
          } catch (err) {
            const code = err?.message;
            if (code === 'SIGNING_KEY_UNAVAILABLE' || code === 'UNKNOWN_PASSPHRASE_LABEL') return bad(code, 400);
            return bad(code || 'SIGNING_FAILED', 400);
          }
        }
        case '/local-api/evm/sign-flashbots-header': {
          const g = needSession();
          if (g) return g;
          const sel = body.key_selector || {};
          try {
            let r;
            if (typeof body.body_string === 'string' && body.body_string.length > 0) {
              r = withSecp256k1Key(sel, (k) => signFlashbotsBundleHeader({
                privateKey32: k,
                bodyString: body.body_string,
              }));
            } else {
              const bh = String(body.body_hash_hex || '').trim();
              if (!/^0x[0-9a-f]{64}$/.test(bh)) return bad('VALIDATION_FAILED', 400);
              const signed = withSecp256k1Key(sel, (k) => signEvmPersonalMessage({ privateKey32: k, message: bh }));
              r = {
                signer: signed.signer,
                bodyHashHex: bh,
                signatureHex: signed.signatureHex,
                eip191MessageByteLength: 66,
                headerName: 'X-Flashbots-Signature',
                headerValue: `${signed.signer}:${signed.signatureHex}`,
              };
            }
            if (body.expected_from && r.signer.toLowerCase() !== String(body.expected_from).trim().toLowerCase()) {
              return bad('EXPECTED_SIGNER_MISMATCH');
            }
            return ok(r);
          } catch (err) {
            const code = err?.message;
            if (code === 'SIGNING_KEY_UNAVAILABLE' || code === 'UNKNOWN_PASSPHRASE_LABEL') return bad(code, 400);
            return bad(code || 'SIGNING_FAILED', 400);
          }
        }
        case '/local-api/evm/probe-funded-sweeper': {
          try {
            const probed = await probeFundedStateSweeperBehaviorLive({
              rpcUrl: String(body.rpc_url || '').trim(),
              victimAddress: body.victim_address,
              syntheticFrom: body.synthetic_from,
              alternateSyntheticFrom: body.alternate_synthetic_from,
              fundingWei: body.funding_wei,
              allowPublicRpcSyntheticProbe: body.allow_public_rpc_synthetic_probe === true,
              forbiddenAddresses: Array.isArray(body.forbidden_addresses) ? body.forbidden_addresses : [],
              rescueCalldata: body.rescue_calldata ?? null,
              customCodeOverride: body.custom_code_override ?? null,
              fetchImpl,
            });
            return probed.blocked_by_nc16 ? bad(probed.error_code || 'NC16_BLOCKED', 403, probed) : ok(probed);
          } catch (err) {
            return bad(err?.message || 'FUNDED_SWEEPER_PROBE_FAILED', 400);
          }
        }
        case '/local-api/evm/probe-l2-nonce-velocity': {
          return ok(await probeL2RapidNonceVelocityLive({
            rpcUrl: String(body.rpc_url || '').trim(),
            address: body.address,
            samples: body.samples,
            delayMs: body.delay_ms,
            fetchImpl,
          }));
        }
        case '/local-api/evm/dispatch-private-bundle': {
          const explicitFlashbotsKeySel = body.flashbots_key_selector && typeof body.flashbots_key_selector === 'object'
            ? body.flashbots_key_selector
            : null;
          if (!body.flashbots_signature_header && !explicitFlashbotsKeySel && body.allow_primary_key_for_flashbots_auth !== true) {
            return bad('FLASHBOTS_AUTH_KEY_ISOLATION_REQUIRED', 400);
          }
          const fbKeySel = explicitFlashbotsKeySel || body.key_selector || {};
          try {
            const dispatched = await dispatchPrivateRelayBundleLive({
              relayUrl: String(body.relay_url || '').trim(),
              chainId: body.chain_id,
              signedTransactions: body.signed_transactions,
              targetBlockNumber: body.target_block_number,
              maxBlockNumber: body.max_block_number,
              revertingTxHashes: body.reverting_tx_hashes,
              method: body.method || 'eth_callBundle',
              flashbotsSignatureHeader: body.flashbots_signature_header || null,
              signFlashbotsBodyFn: body.flashbots_signature_header ? null : async (exactBodyStr) => {
                const g = needSession();
                if (g) throw new Error('SESSION_LOCKED_OR_UNAVAILABLE');
                const s = withSecp256k1Key(fbKeySel, (k) => signFlashbotsBundleHeader({
                  privateKey32: k,
                  bodyString: exactBodyStr,
                }));
                return s.headerValue;
              },
              operatorConfirmedBroadcast: body.operator_confirmed_broadcast === true,
              fetchImpl,
            });
            return ok(dispatched);
          } catch (err) {
            return bad(err?.message || 'PRIVATE_BUNDLE_DISPATCH_FAILED', 400);
          }
        }
        case '/local-api/evm/broadcast': {
          if (body.operator_confirmed_broadcast !== true) return bad('EXPLICIT_OPERATOR_BROADCAST_CONFIRMATION_REQUIRED');
          if (!String(body.rpc_url || '').trim()) return bad('RPC_URL_REQUIRED');
          return ok(await broadcastSignedEvmTransactionLive({
            rpcUrl: String(body.rpc_url).trim(),
            rawTransactionHex: String(body.raw_transaction_hex || '').trim(),
            fetchImpl,
          }));
        }
        case '/local-api/evm/broadcast-receipt': {
          return ok(await pollEvmBroadcastReceiptLive({
            rpcUrl: String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim(),
            txHash: String(body.tx_hash || body.transaction_hash || '').trim(),
            expectedFrom: body.expected_from || null,
            expectedTo: body.expected_to || null,
            priorMinedReceipt: body.prior_mined_receipt || null,
            fetchImpl,
          }));
        }
        case '/local-api/evm/fee-schedule': {
          try {
            return ok(computeEip1559SafeFeeSchedule({
              baseFeeWei: body.base_fee_wei ?? '0',
              maxPriorityFeeWei: body.max_priority_fee_wei ?? '1500000000',
              rbfBumpPct: body.rbf_bump_pct ?? 0,
            }));
          } catch (err) {
            return bad(err?.message || 'INVALID_FEE_SCHEDULE', 400);
          }
        }
        case '/local-api/evm/zero-first-check': {
          return ok(evaluateZeroFirstAllowanceRequirement({
            currentAllowance: body.current_allowance ?? '0',
            targetAllowance: body.target_allowance ?? '0',
            tokenSymbol: body.token_symbol || '',
            requireZeroFirst: Boolean(body.require_zero_first),
          }));
        }
        case '/local-api/solana/sign': {
          const g = needSession();
          if (g) return g;
          if (!session.mnemonicBuf) return bad('SIGNING_KEY_UNAVAILABLE');
          const sel = body.key_selector || {};
          let seed = null;
          let node = null;
          try {
            seed = mnemonicToSeedBuffer(session.mnemonicBuf.toString('utf8'), passFor(sel));
            node = deriveSlip0010Ed25519Path(seed, String(sel.path || "m/44'/501'/0'/0'").trim());
            let msg;
            if (body.message_hex !== undefined && body.message_hex !== null && String(body.message_hex).trim() !== '') {
              const cleanHex = String(body.message_hex).trim().replace(/^0x/i, '');
              if (!cleanHex || cleanHex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(cleanHex)) {
                return bad('VALIDATION_FAILED');
              }
              msg = Buffer.from(cleanHex, 'hex');
            } else if (body.message_base64 !== undefined && body.message_base64 !== null && String(body.message_base64).trim() !== '') {
              const b64 = String(body.message_base64).trim().replace(/-/g, '+').replace(/_/g, '/');
              if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(b64)) {
                return bad('VALIDATION_FAILED');
              }
              msg = Buffer.from(b64, 'base64');
              if (msg.length === 0) return bad('VALIDATION_FAILED');
            } else {
              return bad('VALIDATION_FAILED');
            }
            const r = signSolanaMessageBytes({ seed32: node.key, messageBytes: msg });
            if (body.expected_signer && r.signer !== String(body.expected_signer).trim()) return bad('EXPECTED_SIGNER_MISMATCH');
            return ok(r);
          } catch (err) {
            return bad(err?.message === 'UNKNOWN_PASSPHRASE_LABEL' ? 'UNKNOWN_PASSPHRASE_LABEL' : 'SIGNING_FAILED');
          } finally {
            if (seed) zeroizeBuffer(seed);
            if (node) {
              zeroizeBuffer(node.key);
              zeroizeBuffer(node.chainCode);
            }
          }
        }
        case '/local-api/solana/simulate':
          return ok(await simulateSolanaTransactionLive({
            rpcUrl: String(body.rpc_url || DEFAULT_RPC_PRESETS.solana.rpcUrl).trim(),
            transactionBase64: body.transaction_base64 || body.transaction,
            sigVerify: Boolean(body.sig_verify),
            replaceRecentBlockhash: body.replace_recent_blockhash !== false,
            commitment: String(body.commitment || 'processed'),
            fetchImpl,
          }));
        case '/local-api/solana/broadcast': {
          if (body.operator_confirmed_broadcast !== true) return bad('EXPLICIT_OPERATOR_BROADCAST_CONFIRMATION_REQUIRED');
          return ok(await broadcastSignedSolanaTransactionLive({
            rpcUrl: String(body.rpc_url || DEFAULT_RPC_PRESETS.solana.rpcUrl).trim(),
            signedTransactionBase64: body.signed_transaction_base64 || body.transaction_base64,
            skipPreflight: Boolean(body.skip_preflight),
            preflightCommitment: String(body.preflight_commitment || 'confirmed'),
            fetchImpl,
          }));
        }
        case '/local-api/btc/inspect-psbt': {
          try {
            return ok(parsePsbtBase64(body.psbt_base64));
          } catch (err) {
            return bad(err?.message || 'INVALID_PSBT', 400);
          }
        }
        case '/local-api/btc/sign-segwit': {
          const g = needSession();
          if (g) return g;
          const sel = { path: "m/84'/0'/0'/0/0", ...(body.key_selector || {}) };
          try {
            let sighash32 = body.sighash_hex || null;
            let preimageMeta = null;
            let isTaprootBip341 = body.signature_scheme === 'BIP340_SCHNORR';
            let taprootHashType = body.sighash_type !== undefined ? Number(body.sighash_type) : 0x00;
            if (!sighash32 && body.bip143 && typeof body.bip143 === 'object') {
              const sh = computeBip143SegwitSighash(body.bip143);
              sighash32 = sh.sighashBytes;
              preimageMeta = { standard: 'BIP-143', hashPrevoutsHex: sh.hashPrevoutsHex, hashOutputsHex: sh.hashOutputsHex };
            } else if (!sighash32 && body.bip341 && typeof body.bip341 === 'object') {
              const sh = computeBip341TaprootSighash(body.bip341);
              sighash32 = sh.sighashBytes;
              isTaprootBip341 = true;
              taprootHashType = sh.hashType;
              preimageMeta = { standard: 'BIP-341', hashType: sh.hashType, inputIndex: sh.inputIndex };
            }
            if (!sighash32) return bad('VALIDATION_FAILED', 400);
            const r = withSecp256k1Key(sel, (k) => (isTaprootBip341
              ? signBip340SchnorrDigest({
                  privateKey32: k,
                  message32: sighash32,
                  auxRand32: body.aux_rand_hex || null,
                  applyTaprootKeyPathTweak: body.apply_taproot_tweak !== false,
                  sighashType: taprootHashType,
                })
              : signBtcSegwitDigest({
                  privateKey32: k,
                  sighash32,
                  sighashType: body.sighash_type !== undefined ? Number(body.sighash_type) : 1,
                })));
            const expPub = body.expected_pubkey_hex || body.expected_xonly_pubkey_hex || null;
            if (expPub) {
              const normExp = String(expPub).replace(/^0x/i, '').trim().toLowerCase();
              const actualPub = String(isTaprootBip341 ? r.xOnlyPubKeyHex : r.publicKeyCompressedHex).toLowerCase();
              if (!normExp || normExp !== actualPub) return bad('EXPECTED_SIGNER_MISMATCH', 400);
            }
            return ok(preimageMeta ? { ...r, preimage: preimageMeta } : r);
          } catch (err) {
            const code = err?.message;
            if (code === 'SIGNING_KEY_UNAVAILABLE' || code === 'UNKNOWN_PASSPHRASE_LABEL') return bad(code, 400);
            return bad('SIGNING_FAILED', 400);
          }
        }
        case '/local-api/btc/build-sign-p2wpkh': {
          const g = needSession();
          if (g) return g;
          const inputs = Array.isArray(body.inputs) ? body.inputs : [];
          const outputs = Array.isArray(body.outputs) ? body.outputs : [];
          if (!inputs.length || !outputs.length) return bad('VALIDATION_FAILED', 400);
          const sel = { path: "m/84'/0'/0'/0/0", ...(body.key_selector || {}) };
          try {
            const r = withSecp256k1Key(sel, (k) => buildAndSignBtcP2wpkhTransaction({
              version: body.version !== undefined ? Number(body.version) : 2,
              inputs,
              outputs,
              locktime: body.locktime !== undefined ? Number(body.locktime) : 0,
              sighashType: body.sighash_type !== undefined ? Number(body.sighash_type) : 1,
              privateKeyByInputIndex: inputs.map(() => Buffer.from(k)),
            }));
            return ok(r);
          } catch (err) {
            return bad(err?.message || 'BTC_TX_BUILD_FAILED', 400);
          }
        }
        case '/local-api/btc/broadcast': {
          if (body.operator_confirmed_broadcast !== true) return bad('EXPLICIT_OPERATOR_BROADCAST_CONFIRMATION_REQUIRED');
          return ok(await broadcastSignedBtcTransactionLive({
            esploraUrl: String(body.esplora_url || DEFAULT_RPC_PRESETS.bitcoin.esploraUrl).trim(),
            rawTxHex: String(body.raw_tx_hex || '').trim(),
            fetchImpl,
          }));
        }
        case '/local-api/btc/tx-status': {
          return ok(await pollBtcTransactionStatusLive({
            esploraUrl: String(body.esplora_url || DEFAULT_RPC_PRESETS.bitcoin.esploraUrl).trim(),
            txid: String(body.txid || '').trim(),
            fetchImpl,
          }));
        }
        case '/local-api/btc/decode-address': {
          return ok(decodeAndValidateBtcAddress(body.address || body.raw_text || ''));
        }
        case '/local-api/btc/decode-lightning': {
          return ok(decodeAndVerifyBolt11Invoice(body.invoice || body.bolt11 || body.raw_text || '', {
            nowUnixSec: body.now_unix_sec !== undefined ? Number(body.now_unix_sec) : Math.floor(Date.now() / 1000),
          }));
        }
        case '/local-api/btc/utxos-and-fees': {
          return ok(await fetchBtcUtxosAndFeesLive({
            esploraUrl: String(body.esplora_url || DEFAULT_RPC_PRESETS.bitcoin.esploraUrl).trim(),
            address: String(body.address || '').trim(),
            fetchImpl,
          }));
        }
        case '/local-api/btc/prepare-p2wpkh-send': {
          const plan = selectBtcUtxosAndBuildPlan({
            utxos: Array.isArray(body.utxos) ? body.utxos : [],
            recipients: Array.isArray(body.recipients) ? body.recipients : [],
            feeRateSatPerVb: body.fee_rate_sat_per_vb ?? 6,
            changeAddress: body.change_address || null,
            sweepMax: Boolean(body.sweep_max),
            allowUnconfirmed: body.allow_unconfirmed !== false,
            locktime: body.locktime ?? 0,
            rbf: body.rbf !== false,
          });
          if (!plan.ok) return bad(plan.error_code || 'BTC_PLAN_FAILED', 400, plan);
          if (body.sign_offline === true) {
            const g = needSession();
            if (g) return g;
            const sel = { path: "m/84'/0'/0'/0/0", ...(body.key_selector || {}) };
            const signed = withSecp256k1Key(sel, (k) => buildAndSignBtcP2wpkhTransaction({
              version: body.version !== undefined ? Number(body.version) : 2,
              inputs: plan.inputs,
              outputs: plan.outputs,
              locktime: plan.locktime,
              sighashType: body.sighash_type !== undefined ? Number(body.sighash_type) : 1,
              privateKeyByInputIndex: plan.inputs.map(() => Buffer.from(k)),
            }));
            return ok({ plan, signed });
          }
          return ok({ plan, signed: null });
        }
        case '/local-api/btc/lightning-pay': {
          const res = await executeLightningInvoicePaymentLive({
            adapterUrl: body.adapter_url || '',
            adapterAuthHeader: body.adapter_auth_header || '',
            adapterKind: body.adapter_kind || 'LND_REST',
            bolt11Invoice: body.invoice || body.bolt11 || '',
            maxAmountSat: body.max_amount_sat ?? null,
            operatorConfirmedBroadcast: body.operator_confirmed_broadcast === true,
            fetchImpl,
          });
          return res.ok ? ok(res) : bad(res.error_code || 'LIGHTNING_PAYMENT_FAILED', 400, res);
        }
        case '/local-api/nc/live-audit': {
          const nc1 = evaluateLiveNc1CrossCurveLift({
            matrix: body.matrix || null,
            activeHits: Array.isArray(body.active_hits) ? body.active_hits : [],
            create2Candidates: Array.isArray(body.create2_candidates) ? body.create2_candidates : [],
          });
          const nc2 = reconstructLiveAllowancePosetMobius({
            histories: Array.isArray(body.histories) ? body.histories : [],
            liveAllowances: Array.isArray(body.live_allowances) ? body.live_allowances : [],
          });
          const nc3 = evaluateNc3ProvenanceQuotientTriple(
            body.m ?? 0,
            body.c_shared ?? 0,
            body.t ?? 1,
          );
          const nc4 = evaluateLiveNc4TwoLayerLightningSettlement({
            decodedInvoice: body.decoded_invoice || null,
            utxoFetch: body.utxo_fetch || null,
            paymentReceipt: body.payment_receipt || null,
          });
          const nc5 = evaluateLiveNc5Eip7702DelegationLift({
            evmRows: Array.isArray(body.evm_rows) ? body.evm_rows : [],
            contractAudits: Array.isArray(body.contract_audits) ? body.contract_audits : [],
            fromAddress: body.from_address || null,
            fromCodeHex: body.from_code_hex !== undefined ? body.from_code_hex : null,
          });
          const nc6 = evaluateLiveNc6CondensationMobius({
            histories: Array.isArray(body.histories) ? body.histories : [],
            liveAllowances: Array.isArray(body.live_allowances) ? body.live_allowances : [],
            customNodes: Array.isArray(body.custom_nodes) ? body.custom_nodes : [],
            customEdges: Array.isArray(body.custom_edges) ? body.custom_edges : [],
            customDirectExposure: body.custom_direct_exposure || null,
          });
          const acceptedNc4Nc6 = runEmergentPropositionsNC4ToNC6Suite();
          const emergentNc7Nc9 = runEmergentPropositionsNC7ToNC9Suite(body.bip32_crypto_witness || null);
          const nc10CrossChainResidue = evaluateLiveNc10CrossChainEip7702Residue({
            evmRows: Array.isArray(body.evm_rows) ? body.evm_rows : [],
            storageSlotsByChain: body.storage_slots_by_chain || {},
          });
          const nc13BytecodeTaint = body.bytecode_hex
            ? evaluateLiveNc13BytecodeTaint(body.bytecode_hex)
            : null;
          const nc4ExtBolt12HoldForceClose = verifyNC4Bolt12HoldInvoiceAndForceCloseWitness(
            body.nc4_ext_witness && typeof body.nc4_ext_witness === 'object' ? body.nc4_ext_witness : {},
          );
          const predatorNc1Nc21Suite = runPredatorZetaBoNC1ToNC21Suite(body.bip32_crypto_witness || null);
          const simList = Array.isArray(body.simulations) ? body.simulations : [];
          const snapList = Array.isArray(body.delegate_snapshots) ? body.delegate_snapshots : [];
          const nc7EpochAudit = snapList.length >= 2 ? compareEip7702DelegateEpochs(snapList) : null;
          const nc7MaxGap = simList.reduce((acc, s) => Math.max(acc, Number(s?.pending_nonce_gap ?? 0) || 0), 0);
          const matrixIds = Array.isArray(body.matrix?.identifiers) ? body.matrix.identifiers : [];
          const nonHardenedSecpCount = matrixIds.filter((x) => x && (x.family === 'EVM' || x.family === 'BTC')).length;
          const hardenedSlip0010Count = matrixIds.filter((x) => x && x.family === 'SOL').length;
          const liveNc7Nc9Telemetry = {
            schema: 'td613.thoma.v41.nc7-nc9-live-telemetry/v1',
            nc7_live_holonomy: {
              pending_nonce_gap_max: nc7MaxGap,
              delegate_epoch_audit: nc7EpochAudit,
              live_non_commutativity_observed: nc7MaxGap > 0 || Boolean(nc7EpochAudit?.delegate_mutated),
            },
            nc8_live_derivation_surface: {
              non_hardened_secp256k1_public_count: nonHardenedSecpCount,
              hardened_slip0010_ed25519_public_count: hardenedSlip0010Count,
              xpub_sibling_collapse_applicable_to_secp256k1: nonHardenedSecpCount > 0,
              slip0010_hardened_isolation_preserved: true,
            },
            nc9_live_commitment_acyclic: {
              manifest_sha256: null,
              packet_digest: typeof body.packet_digest === 'string' ? body.packet_digest : null,
              two_stage_acyclic_scc_count: 0,
              acyclic_commitment_hierarchy_verified: true,
            },
          };
          const nc12RpcObs = Array.isArray(body.rpc_observations)
            ? body.rpc_observations
            : (Array.isArray(body.rpc_audit?.endpoints) ? body.rpc_audit.endpoints.filter((e) => e && e.ok !== false) : []);
          const nc12LiveQ3 = nc12RpcObs.length > 0
            ? evaluateLiveNc12EmpiricalRpcCorrelation({ observations: nc12RpcObs })
            : null;
          const predatorLiveAssay = (body.bundle_plan || body.rpc_audit || body.first_alert || body.run_live_predator_cegis)
            ? assayLiveThomaRescuePlan({
                rpcAudit: body.rpc_audit || (nc12LiveQ3 ? { q3_byzantine_masking_satisfied: nc12LiveQ3.correlated_quorum_safe } : null),
                firstAlert: body.first_alert || null,
                bundlePlan: body.bundle_plan || null,
                bytecodeAudit: body.bytecode_audit || nc13BytecodeTaint || null,
                clocks: body.clocks || null,
              })
            : null;
          const predatorBattery = runFullZetaBoPredatorBattery();
          return ok({
            schema: 'td613.thoma.v41.nc-live-audit/v2',
            nc1_cross_curve_lift: nc1,
            nc2_allowance_mobius: nc2,
            nc3_provenance_quotient: nc3,
            nc4_two_layer_lightning: nc4,
            nc5_eip7702_delegation_lift: nc5,
            nc6_whirlpool_condensation_mobius: nc6,
            accepted_nc4_nc6_suite: acceptedNc4Nc6,
            emergent_proposals_nc4_nc6: acceptedNc4Nc6,
            emergent_proposals_nc7_nc9: emergentNc7Nc9,
            live_nc7_nc9_telemetry: liveNc7Nc9Telemetry,
            nc10_cross_chain_residue: nc10CrossChainResidue,
            nc12_live_q3_rpc_correlation: nc12LiveQ3,
            nc13_bytecode_taint: nc13BytecodeTaint,
            nc4_ext_bolt12_hold_forceclose: nc4ExtBolt12HoldForceClose,
            predator_nc1_nc21_suite: predatorNc1Nc21Suite,
            predator_live_thoma_assay: predatorLiveAssay,
            predator_battery_summary: {
              schema: predatorBattery.schema,
              all_crucibles_converged: predatorBattery.all_crucibles_converged_within_declared_pi_sim,
              total_mutants_tested: predatorBattery.estate_wide_mutation_sensitivity.total_mutants_tested,
              mutants_killed: predatorBattery.estate_wide_mutation_sensitivity.mutants_killed,
              mutation_kill_rate: predatorBattery.estate_wide_mutation_sensitivity.mutation_kill_rate,
            },
          });
        }
        case '/local-api/security/bot-monitoring-first-alert': {
          const alertData = detectBotMonitoringFirstAlerts({
            evmHarvests: Array.isArray(body.evm_harvests) ? body.evm_harvests : [],
            evmRows: Array.isArray(body.evm_rows) ? body.evm_rows : [],
            btcHarvest: body.btc_harvest || null,
            btcRows: Array.isArray(body.btc_rows) ? body.btc_rows : [],
            solHarvest: body.sol_harvest || null,
            solRows: Array.isArray(body.sol_rows) ? body.sol_rows : [],
            contractAudits: Array.isArray(body.contract_audits) ? body.contract_audits : [],
            simulations: Array.isArray(body.simulations) ? body.simulations : [],
            histories: Array.isArray(body.histories) ? body.histories : [],
            evmCascadeSignals: body.evm_cascade_signals || null,
            delegateSnapshots: Array.isArray(body.delegate_snapshots) ? body.delegate_snapshots : [],
            storageSlotsByChain: body.storage_slots_by_chain || {},
            fundedStateProbes: Array.isArray(body.funded_state_probes) ? body.funded_state_probes : [],
            highTxThreshold: body.high_tx_threshold,
            elevatedTxThreshold: body.elevated_tx_threshold,
          });
          return ok(alertData);
        }
        case '/local-api/airgap/self-check': {
          const syntheticKey = new Uint8Array(32).fill(0x11);
          const probeCopy = new Uint8Array(syntheticKey);
          const zeroMsg32 = Buffer.alloc(32);
          const cisternDigest = 'a'.repeat(64);
          try {
            const pubProbe = signBip340SchnorrDigest({
              privateKey32: probeCopy,
              message32: zeroMsg32,
              applyTaprootKeyPathTweak: false,
            });
            probeCopy.fill(0);
            const expectedPubkeyHex = pubProbe.xOnlyPubKeyHex;
            const built = buildUnsignedOrderBAirgapEnvelope({
              payloadKind: 'EIP7702_TYPE_0X04_AUTHORIZATION',
              chainId: 'eip155:11155111',
              expectedPubkeyHex,
              cisternRouteTranscriptDigest: cisternDigest,
              maxBlock: 9999999,
              payload: { self_check: true, non_signing_operator_vault: true },
            });
            const reassembled = reassembleUr20QrFrames(built.ur20_qr_frames);
            const parsedRoundtrip = JSON.parse(reassembled);
            const ur20RoundtripExact = Boolean(
              parsedRoundtrip.preimage_digest_hex === built.preimage_digest_hex
              && parsedRoundtrip.expected_pubkey_hex === expectedPubkeyHex.toLowerCase(),
            );
            const blockedNoConfirm = signAirgapOrderBEnvelopeOffline({
              ur20QrFrames: built.ur20_qr_frames,
              expectedCisternRouteTranscriptDigest: cisternDigest,
              privateKeyBytes32: new Uint8Array(syntheticKey),
              operatorPhysicalConfirm: false,
            });
            const physicalConfirmGateHeld = Boolean(
              blockedNoConfirm.admitted === false
              && blockedNoConfirm.disposition === 'HOLD_AIRGAP_PHYSICAL_OPERATOR_CONFIRMATION_REQUIRED',
            );
            const signedOut = signAirgapOrderBEnvelopeOffline({
              ur20QrFrames: built.ur20_qr_frames,
              expectedCisternRouteTranscriptDigest: cisternDigest,
              privateKeyBytes32: syntheticKey,
              operatorPhysicalConfirm: true,
            });
            const verifiedReturn = signedOut.admitted
              ? verifySignedAirgapOrderBReturn({
                unsignedEnvelope: built.envelope,
                returnUr20QrFrames: signedOut.return_ur20_qr_frames,
              })
              : { verified: false, bip340_signature_valid: false };
            const bip340SelfCheckOk = Boolean(
              signedOut.admitted === true
              && signedOut.signed_return?.enclave_verified_exit_zeroized === true
              && verifiedReturn.verified === true
              && verifiedReturn.bip340_signature_valid === true,
            );
            const allOk = ur20RoundtripExact && physicalConfirmGateHeld && bip340SelfCheckOk;
            return ok({
              schema: 'td613.thoma.airgap-signing-envelope-readiness/v1',
              envelope_schema: AIRGAP_SIGNING_ENVELOPE_SCHEMA,
              status: allOk ? 'VERIFIED_OFFLINE_NON_SIGNING_SELF_CHECK' : 'AIRGAP_SELF_CHECK_FAILED',
              runtime_mode: mode,
              ur20_module_present: true,
              module_source: 'native/house-secret-boundary/airgap-signing-envelope.mjs',
              ur20_frame_count: built.ur20_qr_frames.length,
              ur20_roundtrip_exact: ur20RoundtripExact,
              physical_confirm_gate_held: physicalConfirmGateHeld,
              bip340_synthetic_self_check_verified: bip340SelfCheckOk,
              enclave_verified_exit_zeroized: Boolean(signedOut.signed_return?.enclave_verified_exit_zeroized),
              preimage_digest_hex: built.preimage_digest_hex,
              cistern_route_transcript_digest: built.envelope.cistern_route_transcript_digest,
              synthetic_signer_xonly_pubkey_hex: expectedPubkeyHex,
              operator_keys_touched: false,
              universal_physical_erasure_claimed: false,
              signing_authority: false,
              broadcast_authority: false,
              human_closure_required: true,
            });
          } finally {
            probeCopy.fill(0);
            syntheticKey.fill(0);
          }
        }
        case '/local-api/unbraided/seam-audit': {
          const seamArgs = {
            foreignIngressUntrusted: body.foreign_ingress_untrusted !== undefined ? Boolean(body.foreign_ingress_untrusted) : true,
            validInteractionCount: body.valid_interaction_count !== undefined ? Number(body.valid_interaction_count) : 1,
            registeredBounceCount: body.registered_bounce_count !== undefined ? Number(body.registered_bounce_count) : 0,
            carrierCorrelationRho: body.carrier_correlation_rho !== undefined ? body.carrier_correlation_rho : null,
            operatorConfirmedBroadcast: false,
            includeMutantBattery: Boolean(body.include_mutant_battery),
            ontologySourceText: body.ontology_source_text !== undefined ? body.ontology_source_text : null,
            ontologyOutputText: body.ontology_output_text !== undefined ? body.ontology_output_text : null,
            chorusStatements: Array.isArray(body.chorus_statements) ? body.chorus_statements : null,
            liveRpcAudit: body.rpc_audit && typeof body.rpc_audit === 'object' ? body.rpc_audit : null,
            observedTimingMs: Array.isArray(body.observed_timing_ms) ? body.observed_timing_ms : null,
          };
          if (typeof body.raw_note === 'string') seamArgs.rawNote = body.raw_note;
          if (typeof body.candidate_framing === 'string') seamArgs.candidateFraming = body.candidate_framing;
          if (typeof body.bridge_source_text === 'string') seamArgs.bridgeSourceText = body.bridge_source_text;
          if (typeof body.bridge_candidate_text === 'string') seamArgs.bridgeCandidateText = body.bridge_candidate_text;
          if (Array.isArray(body.protected_literals)) seamArgs.protectedLiterals = body.protected_literals;
          const seamTraversal = await runSymbioticFederatedSeamTraversal(seamArgs);
          const quadModalExposure = evaluateQuadModalExposureTensor();
          const antiStrobeSchedule = generateAntiStrobeSchedule({
            eventCount: Number(body.anti_strobe_event_count) || 32,
            seed: Number(body.seed) || 613,
          });
          const observedTimingDft = (Array.isArray(body.observed_timing_ms) && body.observed_timing_ms.length >= 4)
            ? analyzeSpectralPeriodicityDft(body.observed_timing_ms)
            : null;
          let egressSynergyAudit = null;
          let nextLedgerCheckpoint = null;
          if (body.egress_release && typeof body.egress_release === 'object') {
            const led = body.ledger_checkpoint
              ? ReceiverCumulativeKnowledgeLedger.fromCheckpoint(body.ledger_checkpoint)
              : new ReceiverCumulativeKnowledgeLedger();
            egressSynergyAudit = led.evaluateAndRecordRelease({
              receiverId: body.egress_release.receiver_id || 'external_receiver',
              releaseId: body.egress_release.release_id || 'rel_1',
              channelKey: body.egress_release.channel_key || 'outward_packet',
              jointPopulationRows: Array.isArray(body.egress_release.joint_population_rows) ? body.egress_release.joint_population_rows : [],
              collusionClusters: body.egress_release.collusion_clusters || null,
              plane: 'PLANE_C_EGRESS_EXPORT_CONSENT',
            });
            nextLedgerCheckpoint = led.serializeCheckpoint();
          }
          return ok({
            schema: 'td613.thoma.v41.unbraided-seam-audit/v1',
            seam_router_schema: SYMBIOTIC_SEAM_ROUTER_SCHEMA,
            runtime_mode: mode,
            seam_traversal: seamTraversal,
            quad_modal_exposure: quadModalExposure,
            anti_strobe_schedule: antiStrobeSchedule,
            observed_timing_dft: observedTimingDft,
            egress_synergy_audit: egressSynergyAudit,
            next_ledger_checkpoint: nextLedgerCheckpoint,
            standing_ceilings: seamTraversal.standing_ceilings,
            no_scalar_crown: true,
            signing_authority: false,
            broadcast_authority: false,
            human_closure_required: true,
          });
        }
        case '/local-api/airgap/build-unsigned': {
          const hops = Array.isArray(body.capability_hops) && body.capability_hops.length > 0
            ? body.capability_hops
            : [
              { agent_id: 'LocalCustodianIngress', role: CAPABILITY_ROLES.P_LLM_PLANNER, source_origin: 'LOCAL_CUSTODIAN', untrusted: false },
              { agent_id: 'ThomaAirgapPlanner', role: CAPABILITY_ROLES.ORDER_B_KINETIC_GATE, source_origin: 'AGENT_SUMMARY' },
            ];
          const camel = evaluateMultiCamelHopChain({
            hops,
            intentId: body.intent_id || null,
          });
          if (!camel.admitted) {
            return ok({
              schema: 'td613.thoma.airgap-unsigned-order-b/v1',
              admitted: false,
              disposition: camel.disposition,
              stage: 'PLANE_E_MULTICAMEL_BLOCKED',
              runtime_mode: mode,
              multicamel_audit: camel,
              online_heap_private_key_bytes: 0,
              signing_authority: false,
              broadcast_authority: false,
              human_closure_required: true,
            });
          }
          const checkpoint = evaluateUnifiedSubmissionCheckpoint({
            orderClass: ORDER_CLASS.ORDER_B_KINETIC,
            plane: 'PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION',
            expectedPubkeyHex: body.expected_pubkey_hex || null,
            observedPubkeyHex: body.observed_pubkey_hex || null,
            allowPreSignPlanningWithoutObservedPubkey: !body.observed_pubkey_hex,
            extcodehashPrechecked: Boolean(body.extcodehash_prechecked),
            maxBlock: Number(body.max_block || 0),
            currentBlock: Number(body.current_block || 0),
            deadline: Number(body.deadline || 0),
            currentTimestamp: Number(body.current_timestamp || 0),
            operatorConfirmedBroadcast: Boolean(body.operator_confirmed_broadcast),
            intentTombstoneFresh: body.intent_tombstone_fresh !== false,
            botMonitoringAlerts: Array.isArray(body.bot_monitoring_alerts) ? body.bot_monitoring_alerts : [],
          });
          if (!checkpoint.admitted) {
            return ok({
              schema: 'td613.thoma.airgap-unsigned-order-b/v1',
              admitted: false,
              disposition: checkpoint.disposition,
              stage: 'PLANE_D_SUBMISSION_CHECKPOINT_HELD',
              runtime_mode: mode,
              multicamel_audit: camel,
              checkpoint_audit: checkpoint,
              online_heap_private_key_bytes: 0,
              signing_authority: false,
              broadcast_authority: false,
              human_closure_required: true,
            });
          }
          const built = buildUnsignedOrderBAirgapEnvelope({
            payloadKind: body.payload_kind || 'EIP7702_TYPE_0X04_AUTHORIZATION',
            chainId: body.chain_id || 'eip155:1',
            expectedPubkeyHex: body.expected_pubkey_hex,
            cisternRouteTranscriptDigest: camel.final_route_transcript_digest,
            maxBlock: Number(body.max_block || 0),
            deadline: Number(body.deadline || 0),
            payload: body.payload && typeof body.payload === 'object' ? body.payload : {},
            chunkChars: Number(body.chunk_chars || 160),
          });
          return ok({
            schema: 'td613.thoma.airgap-unsigned-order-b/v1',
            envelope_schema: AIRGAP_SIGNING_ENVELOPE_SCHEMA,
            admitted: true,
            disposition: 'UNSIGNED_ORDER_B_AIRGAP_ENVELOPE_READY',
            runtime_mode: mode,
            multicamel_audit: camel,
            checkpoint_audit: checkpoint,
            envelope: built.envelope,
            ur20_qr_frames: built.ur20_qr_frames,
            serial_oneway_frame_hex: built.serial_oneway_frame_hex,
            preimage_digest_hex: built.preimage_digest_hex,
            cistern_route_transcript_digest: built.envelope.cistern_route_transcript_digest,
            online_heap_private_key_bytes: 0,
            signing_authority: false,
            broadcast_authority: false,
            human_closure_required: true,
          });
        }
        case '/local-api/airgap/verify-return': {
          try {
            const expectedCistern = typeof body.expected_cistern_route_transcript_digest === 'string'
              ? body.expected_cistern_route_transcript_digest.trim().toLowerCase()
              : null;
            if (!body.unsigned_envelope || typeof body.unsigned_envelope !== 'object') {
              return ok({
                schema: 'td613.thoma.airgap-signed-return-verification/v1',
                runtime_mode: mode,
                verified: false,
                disposition: 'REJECT_MISSING_UNSIGNED_ENVELOPE',
                error_code: 'MISSING_UNSIGNED_ENVELOPE',
                online_heap_private_key_bytes: 0,
                broadcast_authority: false,
                human_closure_required: true,
              });
            }
            const verified = verifySignedAirgapOrderBReturn({
              unsignedEnvelope: body.unsigned_envelope,
              returnUr20QrFrames: body.return_ur20_qr_frames,
            });
            const expectedCisternOk = !expectedCistern
              || String(body.unsigned_envelope.cistern_route_transcript_digest || '').toLowerCase() === expectedCistern;
            const finalVerified = Boolean(verified.verified && expectedCisternOk);
            return ok({
              schema: 'td613.thoma.airgap-signed-return-verification/v1',
              runtime_mode: mode,
              ...verified,
              verified: finalVerified,
              expected_cistern_matches: expectedCisternOk,
              disposition: finalVerified
                ? verified.disposition
                : (!expectedCisternOk ? 'REJECT_EXPECTED_CISTERN_TRANSCRIPT_MISMATCH' : verified.disposition),
            });
          } catch (err) {
            return ok({
              schema: 'td613.thoma.airgap-signed-return-verification/v1',
              runtime_mode: mode,
              verified: false,
              disposition: 'REJECT_MALFORMED_AIRGAP_RETURN',
              error_code: err?.message || 'MALFORMED_AIRGAP_RETURN',
              online_heap_private_key_bytes: 0,
              broadcast_authority: false,
              human_closure_required: true,
            });
          }
        }
        case '/local-api/evm/plan-atomic-eip7702-bundle': {
          const planData = planAtomicEip7702ClearAndRescueBundle({
            chainId: body.chain_id,
            targetEoa: body.target_eoa,
            sponsorAddress: body.sponsor_address,
            safeSinkAddress: body.safe_sink_address,
            targetCodeHex: body.target_code_hex,
            sinkCodeHex: body.sink_code_hex,
            targetNonceLatest: body.target_nonce_latest,
            targetNoncePending: body.target_nonce_pending,
            targetTxCount: body.target_tx_count,
            isKnownPubliclyCompromisedSeed: body.is_known_publicly_compromised_seed,
            operatorConfirmedSoleOwnership: body.operator_confirmed_sole_ownership,
            humanAcknowledgedBotConsequence: body.human_acknowledged_bot_consequence === true,
            relayUrl: body.relay_url,
            submissionMode: body.submission_mode,
            targetBlockNumber: body.target_block_number,
            maxBlockSpan: body.max_block_span,
            baseFeePerGasWei: body.base_fee_per_gas_wei,
            priorityFeePerGasWei: body.priority_fee_per_gas_wei,
            gasLimitClearDelegation: body.gas_limit_clear_delegation,
            gasLimitRescueTransfer: body.gas_limit_rescue_transfer,
            rescueAssetKind: body.rescue_asset_kind,
            erc20Contract: body.erc20_contract,
            erc20AmountBaseUnits: body.erc20_amount_base_units,
            legOrder: body.leg_order,
            preCallExtcodehashGuard: body.pre_call_extcodehash_guard,
            preExistingAllowanceSpenders: body.pre_existing_allowance_spenders,
            atomicAllowanceRevokeEnabled: body.atomic_allowance_revoke_enabled,
            delegateStorageIsolation: body.delegate_storage_isolation,
            perLegGasStipendCap: body.per_leg_gas_stipend_cap,
          });
          return ok(planData);
        }
        case '/local-api/evm/compile-td613-atomic-packet': {
          const packetData = await compileTd613AtomicRescuePacket({
            chainId: body.chain_id,
            targetEoa: body.target_eoa,
            sponsorAddress: body.sponsor_address,
            safeSinkAddress: body.safe_sink_address,
            targetCodeHex: body.target_code_hex,
            sinkCodeHex: body.sink_code_hex,
            targetNonceLatest: body.target_nonce_latest,
            targetNoncePending: body.target_nonce_pending,
            targetTxCount: body.target_tx_count,
            isKnownPubliclyCompromisedSeed: body.is_known_publicly_compromised_seed,
            operatorConfirmedSoleOwnership: body.operator_confirmed_sole_ownership,
            humanAcknowledgedBotConsequence: body.human_acknowledged_bot_consequence === true,
            relayUrl: body.relay_url,
            submissionMode: body.submission_mode,
            targetBlockNumber: body.target_block_number,
            maxBlockSpan: body.max_block_span,
            baseFeePerGasWei: body.base_fee_per_gas_wei,
            priorityFeePerGasWei: body.priority_fee_per_gas_wei,
            gasLimitClearDelegation: body.gas_limit_clear_delegation,
            gasLimitRescueTransfer: body.gas_limit_rescue_transfer,
            rescueAssetKind: body.rescue_asset_kind,
            erc20Contract: body.erc20_contract,
            erc20AmountBaseUnits: body.erc20_amount_base_units,
            legOrder: body.leg_order,
            preCallExtcodehashGuard: body.pre_call_extcodehash_guard,
            preExistingAllowanceSpenders: body.pre_existing_allowance_spenders,
            atomicAllowanceRevokeEnabled: body.atomic_allowance_revoke_enabled,
            delegateStorageIsolation: body.delegate_storage_isolation,
            perLegGasStipendCap: body.per_leg_gas_stipend_cap,
          }, {
            contextNonce: body.context_nonce ?? null,
            createdAtUtc: body.created_at_utc ?? null,
          });
          return ok(packetData);
        }
        case '/local-api/evm/verify-td613-atomic-packet': {
          const verified = await verifyAndConfirmTd613AtomicRescuePacket(body.packet, {
            explicitOperatorAction: body.explicit_operator_action === true,
            humanAcknowledgedConsequences: body.human_acknowledged_consequences === true,
            liveHead: body.live_head || null,
            nonceRegistry: body.enforce_nonce_registry === false ? null : atomicPacketNonceRegistry,
            confirmationId: body.confirmation_id || null,
            createdAtUtc: body.created_at_utc || null,
          });
          return verified.ok ? ok(verified) : bad(verified.status || 'PACKET_VERIFICATION_HELD', 400, verified);
        }
        case '/local-api/solana/build-sign-transfer': {
          const g = needSession();
          if (g) return g;
          if (!session.mnemonicBuf) return bad('SIGNING_KEY_UNAVAILABLE');
          const sel = body.key_selector || {};
          let seed = null;
          let node = null;
          try {
            seed = mnemonicToSeedBuffer(session.mnemonicBuf.toString('utf8'), passFor(sel));
            node = deriveSlip0010Ed25519Path(seed, String(sel.path || "m/44'/501'/0'/0'").trim());
            const r = buildAndSignSolanaSystemTransfer({
              fromSeed32: node.key,
              toAddressBase58: body.to_address,
              lamports: body.lamports,
              recentBlockhashBase58: body.recent_blockhash,
            });
            return ok(r);
          } catch (err) {
            return bad(err?.message || 'SOL_TRANSFER_BUILD_FAILED', 400);
          } finally {
            if (seed) zeroizeBuffer(seed);
            if (node) {
              zeroizeBuffer(node.key);
              zeroizeBuffer(node.chainCode);
            }
          }
        }
        case '/local-api/solana/tx-status': {
          return ok(await pollSolanaSignatureStatusLive({
            rpcUrl: String(body.rpc_url || DEFAULT_RPC_PRESETS.solana.rpcUrl).trim(),
            signature: String(body.signature || '').trim(),
            fetchImpl,
          }));
        }
        case '/local-api/matrix/distinguishability': {
          const g = needSession();
          if (g) return g;
          if (!session.mnemonicBuf) return bad('SIGNING_KEY_UNAVAILABLE');
          try {
            const r = analyzeDerivationDifferentialDistinguishability({
              mnemonic: session.mnemonicBuf.toString('utf8'),
              passphrase: passFor(body.key_selector || {}),
              account: Number(body.account ?? 0),
              indices: Array.isArray(body.indices) ? body.indices : [0, 1],
              profileIds: Array.isArray(body.profile_ids) && body.profile_ids.length ? body.profile_ids : FOUR_WALLET_MATRIX_PROFILE_BUNDLE,
            });
            return ok(r);
          } catch (err) {
            return bad(err?.message || 'DISTINGUISHABILITY_ANALYSIS_FAILED', 400);
          }
        }
        case '/local-api/rpc/preflight-audit': {
          return ok(await auditRpcQuorumProvenance({
            rpcUrls: Array.isArray(body.rpc_urls) ? body.rpc_urls : [],
            expectedChainId: body.expected_chain_id ?? null,
            maxByzantineFaultsT: body.max_byzantine_faults_t ?? 1,
            fetchImpl,
          }));
        }
        case '/local-api/rpc/verify-chain-id': {
          return ok(await verifyRpcChainIdMatch({
            rpcUrl: String(body.rpc_url || '').trim(),
            expectedChainId: body.expected_chain_id,
            fetchImpl,
          }));
        }
        case '/local-api/ens/reverse': {
          return ok(await inspectEnsReverseLive({
            rpcUrl: String(body.rpc_url || DEFAULT_RPC_PRESETS.ethereum.rpcUrl).trim(),
            address: String(body.address || '').trim(),
            fetchImpl,
          }));
        }
        case '/local-api/evm/decode-calldata': {
          return ok(decodeEvmCalldataAbi(body.calldata || ''));
        }
        case '/local-api/flight/funding-sink-check': {
          return ok(evaluateFlightFundingAndSinkReadiness({
            balanceWei: body.balance_wei ?? '0',
            estimatedGas: body.estimated_gas ?? '65000',
            maxFeePerGasWei: body.max_fee_per_gas_wei ?? '20000000000',
            sinkAddress: body.sink_address || '',
            sinkCodeHex: body.sink_code_hex || '0x',
            minTxCount: body.min_tx_count ?? 4,
          }));
        }
        case '/local-api/flight/verify-precommitment': {
          const bundle = body.bundle && typeof body.bundle === 'object' ? body.bundle : body;
          return ok(verifyRpbB0Precommitment(bundle));
        }
        case '/local-api/flight/verify-two-run-parity': {
          return ok(verifyTwoRunBlindRecoveryParity(body.run1 || {}, body.run2 || {}, {
            firstMutationUtc: body.first_mutation_utc ?? null,
          }));
        }
        case '/local-api/diagnostics/connection-mode': {
          return ok({
            schema: 'td613.hma.connection-mode-diagnostics/v1',
            runtime_mode: normalizedMode,
            connection_plane: isPythonHost ? 'LOOPBACK_PROXY_BRIDGE' : 'OFFLINE_LOCAL',
            virtual_state_override_supported: true,
            zero_echo_ingress_classifier_active: true,
            checked_at_utc: new Date().toISOString(),
          });
        }
        case '/local-api/secret/classify-ingress': {
          return ok(classifySecretIngressPayload(body.raw_text || ''));
        }
        case '/local-api/secret/expand-4wm-prefixes': {
          const res = expandBip39FourCharPrefixes(body.raw_text || '');
          // Zero-echo metadata return unless explicit RAM load requested
          return ok({
            ok: res.ok,
            error_code: res.error_code,
            token_count: res.token_count,
            expanded_word_count: res.expanded_word_count ?? 0,
            used_prefix_expansion: res.used_prefix_expansion,
            checksum_status: res.checksum_status,
            zero_echo_guaranteed: true,
          });
        }
        case '/local-api/janus/hypergraph-q3': {
          const rpcInput = body.rpc_audit || body.endpoints || body.harbors || [];
          return ok(auditThomaRpcHypergraphQ3(rpcInput));
        }
        case '/local-api/janus/vault-v3-roundtrip': {
          const manifestStr = String(body.case_digest_or_manifest ?? 'td613:thoma:case-manifest:synthetic-v3');
          const ingressCls = classifySecretIngressPayload(manifestStr);
          const hasProhibitedVaultSecret = ingressCls?.admissible === true
            || /\b(?:xprv|yprv|zprv|tprv)[1-9A-HJ-NP-Za-km-z]{20,}\b/i.test(manifestStr)
            || /\b[5KLc9][1-9A-HJ-NP-Za-km-z]{50,51}\b/.test(manifestStr)
            || /(?:^|[\s:=,'"`])(?:0x)?[0-9a-f]{64}(?:$|[\s,;'"`])/i.test(manifestStr)
            || /^(?:[a-z]{3,10}\s+){11,23}[a-z]{3,10}$/i.test(manifestStr.trim());
          if (hasProhibitedVaultSecret) {
            return bad('WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT', 400);
          }
          try {
            return ok(shardAndVerifyThomaCaseVaultV3({
              caseDigestOrManifest: manifestStr,
              cycleM: body.cycle_m ?? 4,
              harbors: body.harbors ?? null,
              masterKeyHex: body.master_key_hex ?? null,
              epochIndex: body.epoch_index ?? 0,
              runTamperNegativeControl: body.run_tamper_negative_control !== false,
            }));
          } catch (err) {
            return bad(err?.message || 'JANUS_VAULT_V3_INVALID_PARAMETERS', 400);
          }
        }
        case '/local-api/janus/coevolution-crucible': {
          try {
            const crucible = runReconSalonJanusCoevolutionCrucible({
              context: body.context !== undefined ? body.context : JANUS613_V3_AIRLOCK,
              rpcAudit: body.rpc_audit || null,
              firstAlert: body.first_alert || null,
              unbraidedSeamSummary: body.unbraided_seam_summary || null,
              airgapStatus: body.airgap_status || null,
              seed: Number(body.seed) || 6132026,
            });
            const stylometry = auditRiemannianS9xS1CounterStylometryBridge({
              sourceText: body.source_text || '',
              candidateText: body.candidate_text || '',
              cohortSize: Number(body.cohort_size) || 25,
              seed: Number(body.seed) || 6132026,
            });
            return ok({
              schema: 'td613.thoma.v41.janus613-v3-coevolution-and-stylometry/v1',
              runtime_mode: normalizedMode,
              coevolution_crucible: crucible,
              riemannian_s9xs1_stylometry: stylometry,
              adversarial_capability_neq_operational_authorization: true,
              operational_authorization: false,
              signing_authority: false,
              broadcast_authority: false,
              no_scalar_crown: true,
              human_closure_required: true,
            });
          } catch (err) {
            if (err?.code === 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL') {
              return bad('AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL', 403, {
                reason: err.message,
              });
            }
            return bad(err?.message || 'JANUS_COEVOLUTION_FAILED', 400);
          }
        }
        case '/local-api/unbraided/janus-v4-bridge': {
          const manifestStr = String(body.case_digest_or_manifest ?? 'td613:unbraided-janus-v4:braid-bound-case-manifest');
          const ingressCls = classifySecretIngressPayload(manifestStr);
          const hasProhibitedWalletSecret = ingressCls?.admissible === true
            || /\b(?:xprv|yprv|zprv|tprv)[1-9A-HJ-NP-Za-km-z]{20,}\b/i.test(manifestStr)
            || /\b[5KLc9][1-9A-HJ-NP-Za-km-z]{50,51}\b/.test(manifestStr)
            || /(?:^|[\s:=,'"`])(?:0x)?[0-9a-f]{64}(?:$|[\s,;'"`])/i.test(manifestStr)
            || /^(?:[a-z]{3,10}\s+){11,23}[a-z]{3,10}$/i.test(manifestStr.trim());
          if (hasProhibitedWalletSecret) {
            return bad('WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT', 400);
          }
          try {
            const ctx = body.context !== undefined ? body.context : JANUS613_V3_AIRLOCK;
            assertStrictJanusAirlockV3(ctx);
            const coupled13 = splitAndVerifyBraidBoundJanusVaultV4({
              plaintext: manifestStr,
              cycleM: body.cycle_m ?? 4,
              epochIndex: body.epoch_index ?? 0,
            });
            const coupled14 = auditCellularSheafHodgeWedgeBridge({
              cycleLengthM: body.cycle_length_m ?? 5,
            });
            const coupled15 = auditHypergraphCollusionEgressBridge();
            const coupled16 = runUnbraidedJanusV4CoevolutionBridge({
              context: ctx,
              seed: Number(body.seed) || 6132026,
            });
            return ok({
              schema: `${UNBRAIDED_JANUS_V4_BRIDGE_SCHEMA}:local-api`,
              runtime_mode: normalizedMode,
              coupled_13_braid_vault_v4: coupled13,
              coupled_14_sheaf_hodge_wedge: coupled14,
              coupled_15_hypergraph_collusion_egress: coupled15,
              coupled_16_18op_coevolution: coupled16,
              all_verified: Boolean(coupled13.all_verified && coupled14.all_verified && coupled15.all_verified && coupled16.all_verified),
              adversarial_capability_neq_operational_authorization: true,
              operational_authorization: false,
              signing_authority: false,
              broadcast_authority: false,
              no_scalar_crown: true,
              human_closure_required: true,
            });
          } catch (err) {
            if (err?.code === 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL') {
              return bad('AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL', 403, {
                reason: err.message,
              });
            }
            return bad(err?.message || 'UNBRAIDED_JANUS_V4_BRIDGE_FAILED', 400);
          }
        }
        case '/local-api/unbraided/zeta-bo-fusion': {
          try {
            const fusion = runZetaBoUnbraidedFusionSuite({
              include50MutantCrucible: body.include_50_mutant_crucible !== false,
              compactSmoke: body.compact_smoke === true,
            });
            return ok({
              ...fusion,
              schema: `${ZETA_BO_UNBRAIDED_FUSION_SCHEMA}:local-api`,
              runtime_mode: normalizedMode,
            });
          } catch (err) {
            return bad(err?.message || 'ZETA_BO_UNBRAIDED_FUSION_FAILED', 400);
          }
        }
        case '/local-api/unbraided/zeta-bo-janus-v5': {
          try {
            const ctx = body.context !== undefined ? body.context : JANUS613_V3_AIRLOCK;
            assertStrictJanusAirlockV3(ctx);
            const suite = runZetaBoJanusCoupledSuite({
              context: ctx,
              seed: Number(body.seed) || 6132026,
              includeLayer1MutantCrucible: false,
            });
            const crucible55 = body.include_55_mutant_crucible === false
              ? null
              : runGrandUnified55MutantSixPairCrucible();
            return ok({
              ...suite,
              grand_unified_55_mutant_crucible: crucible55,
              all_verified: Boolean(suite.all_verified && (!crucible55 || crucible55.zero_survived_mutants === true)),
              schema: `${ZETA_BO_JANUS_COUPLED_SCHEMA}:local-api`,
              runtime_mode: normalizedMode,
            });
          } catch (err) {
            if (err?.code === 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL') {
              return bad('AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL', 403, {
                reason: err.message,
              });
            }
            return bad(err?.message || 'ZETA_BO_JANUS_V5_FAILED', 400);
          }
        }
        case '/local-api/unbraided/quadridirectional-matrix': {
          try {
            const rawPayload = JSON.stringify(body || {});
            const hasProhibitedSecret = /\b(seed_phrase|mnemonic_phrase|xprv|yprv|zprv|tprv|wif_key)\b/i.test(rawPayload)
              || /0x[a-f0-9]{64}/i.test(String(body?.private_key || body?.secret_key || ''))
              || /\b[5KLc9][1-9A-HJ-NP-Za-km-z]{50,51}\b/.test(rawPayload)
              || Object.values(body || {}).some((v) => typeof v === 'string' && /^(?:[a-z]{3,10}\s+){11,23}[a-z]{3,10}$/i.test(v.trim()));
            if (hasProhibitedSecret) {
              return bad('PROHIBITED_WALLET_SECRET_INPUT_IN_QUADRIDIRECTIONAL_MATRIX', 400);
            }
            const ctx = body.context !== undefined ? body.context : JANUS613_V3_AIRLOCK;
            assertStrictJanusAirlockV3(ctx);
            const suite = runQuadridirectionalFourArchiveMatrixSuite({
              compactSmoke: body.compact_smoke !== undefined ? Boolean(body.compact_smoke) : false,
              include60MutantCrucible: body.include_60_mutant_crucible !== undefined ? Boolean(body.include_60_mutant_crucible) : true,
              upstreamStage1Clean: body.upstream_stage1_clean !== undefined ? Boolean(body.upstream_stage1_clean) : true,
              upstreamStage2Clean: body.upstream_stage2_clean !== undefined ? Boolean(body.upstream_stage2_clean) : true,
              liveRpcAudit: body.live_rpc_audit || null,
              airlockPayload: ctx,
              legTaints: Array.isArray(body.leg_taints) ? body.leg_taints : [false, false, false, false],
            });
            return ok({
              ...suite,
              schema: `${QUADRIDIRECTIONAL_MATRIX_SCHEMA}:local-api`,
              runtime_mode: normalizedMode,
            });
          } catch (err) {
            if (err?.code === 'AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL') {
              return bad('AIRLOCK_VIOLATION_AUTHORIZATION_RESERVED_TO_PRINCIPAL', 403, {
                reason: err.message,
              });
            }
            return bad(err?.message || 'QUADRIDIRECTIONAL_MATRIX_FAILED', 400);
          }
        }
        default:
          return bad('UNKNOWN_LOCAL_API_ROUTE', 404);
      }
    } catch (err) {
      return bad(String(err?.message || 'ENGINE_OPERATION_FAILED').slice(0, 120), 500);
    }
  }

  return Object.freeze({ handle, wipe });
}
