/**
 * @fileoverview Cross-Stack Interoperability & Reconciliation Verification Suite
 * (`01_Recon_Salon_THOMA_V4.1` <-> `02_ZETA_BO_PR1868` across PRs `#1868`, `#1865`, `#1872`).
 *
 * Verifies all 12 deep mathematical, cryptographic, runtime, and export-boundary repairs:
 *   1. `evaluateExperimentDCorrelatedErrorHypergraph` rejects single-set cover `B = [U]`.
 *   2. `verifyNC12MalkhiReiterCorrelatedRpcQuorum` rejects `B = [U]`, strict `Q3 \ Q2`, and `m = 3, t = 1`; accepts 4+ independent RPCs.
 *   3. `evaluateLiveNc12EmpiricalRpcCorrelation` normalizes `client_version` (`Geth/v1.14.0`, etc.) without false `unknown_client` collapse.
 *   4. `auditRpcQuorumProvenance` probes `web3_clientVersion` and fails `q3_byzantine_masking_satisfied` + flags `client_monoculture_detected` on 3 distinct domains all running Geth.
 *   5. `evaluateDualApertureStealthDuality` catches `PA-01` whitened Mahalanobis SNR (`0.50` on `Sigma_A = [[1e-18,0],[0,1e-10]]`) AND fails closed when `secretDirection` is omitted on non-zero `O_A`.
 *   6. `auditPedagogueAssayAgainstZetaBo` fails closed on explicit `NC-3` Byzantine insufficiency and object-style `{from, to}` cyclic `NC-6` graphs.
 *   7. `planAtomicEip7702ClearAndRescueBundle` rejects `SLOAD`/`SSTORE` bytecode, rejects `EXTCODEHASH` mismatch, and enforces `requireLiveBytecodeAndAllowanceWitnesses: true`.
 *   8. `assayLiveThomaRescuePlan` drives real non-mutating CEGIS over live THOMA outputs (`rpcAudit`, `firstAlert`, `bundlePlan`, `bytecodeAudit`).
 *   9. Room 2 `calibrateSpyglassAperture` runs `nonGaussianNoiseConfig`, `antiHeterodyneConfig`, and `PA-01` whitened `dualApertureStealth` live.
 *  10. `runUnbraidedArchive613MutantBattery` executes live `45/45` from `dollhouse-zeta-bo-unbraided-chambers.js` while `dollhouse-zeta-bo-predator.js` stays strictly export-dollhouse-compliant.
 *  11. Room 5 `live-operator-workbench.js` has zero hardcoded `'45/45 (29/29 Predator'` string and collects non-zero `NC-1..NC-21` propositions (`>= 21`).
 *  12. Room 4 `house-of-many-addresses-rooms.js` invokes `runExecutableCrosswalkV3Verification` alongside legacy V2 crosswalk.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  evaluateExperimentDCorrelatedErrorHypergraph,
} from '../app/engine/td613-zeta-bo-universal-theorem.js';
import {
  verifyNC12MalkhiReiterCorrelatedRpcQuorum,
  evaluateLiveNc12EmpiricalRpcCorrelation,
  runPredatorZetaBoNC1ToNC21Suite,
} from '../app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js';
import {
  auditPedagogueAssayAgainstZetaBo,
} from '../app/engine/pedagogue-zeta-bo-guard.js';
import {
  evaluateDualApertureStealthDuality,
  assayLiveThomaRescuePlan,
} from '../app/engine/dollhouse-zeta-bo-predator.js';
import {
  runUnbraidedArchive613MutantBattery,
} from '../app/engine/dollhouse-zeta-bo-unbraided-chambers.js';
import {
  auditRpcQuorumProvenance,
  planAtomicEip7702ClearAndRescueBundle,
} from '../native/house-secret-boundary/live-chain-analyzer.mjs';
import { keccak256 } from '../native/house-secret-boundary/crypto-profiles.mjs';
import {
  calibrateSpyglassAperture,
} from '../app/engine/recon-salon-v3/observatory/aperture-dual-recon.js';
import { createStandaloneEngine } from '../app/wild-field/recon-salon/standalone/standalone-engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

test('Interop 1-3: Exp-D single-set B=[U] & NC-12 strict Q1/Q2/Q3 + client_version normalization', () => {
  const expD = evaluateExperimentDCorrelatedErrorHypergraph({
    universe: ['e0', 'e1', 'e2', 'e3', 'e4'],
    failProneSets: [['e0', 'e1', 'e2', 'e3', 'e4']],
  });
  assert.equal(expD.q1_condition_holds, false);
  assert.equal(expD.q2_condition_holds, false);
  assert.equal(expD.q3_condition_holds, false);

  const singleCluster = verifyNC12MalkhiReiterCorrelatedRpcQuorum({
    endpoints: [
      { id: 'r1', domain_root: 'a.io', backend_cluster: 'aws', client: 'geth' },
      { id: 'r2', domain_root: 'b.io', backend_cluster: 'aws', client: 'reth' },
      { id: 'r3', domain_root: 'c.io', backend_cluster: 'aws', client: 'besu' },
      { id: 'r4', domain_root: 'd.io', backend_cluster: 'aws', client: 'erigon' },
    ],
  });
  assert.equal(singleCluster.q1_violating_set, 'backend:aws');
  assert.equal(singleCluster.correlated_quorum_safe, false);

  const strictQ3 = verifyNC12MalkhiReiterCorrelatedRpcQuorum({
    endpoints: [
      { id: 'r1', domain_root: 'a.io', backend_cluster: 'b1', client: 'geth' },
      { id: 'r2', domain_root: 'b.io', backend_cluster: 'b1', client: 'reth' },
      { id: 'r3', domain_root: 'c.io', backend_cluster: 'b2', client: 'besu' },
      { id: 'r4', domain_root: 'd.io', backend_cluster: 'b2', client: 'erigon' },
      { id: 'r5', domain_root: 'e.io', backend_cluster: 'b3', client: 'nethermind' },
      { id: 'r6', domain_root: 'f.io', backend_cluster: 'b3', client: 'nimbus' },
    ],
  });
  assert.equal(strictQ3.q2_safe, true);
  assert.equal(strictQ3.q3_safe, false);
  assert.equal(strictQ3.correlated_quorum_safe, false);

  const threeOnly = verifyNC12MalkhiReiterCorrelatedRpcQuorum({
    endpoints: [
      { id: 'r1', domain_root: 'a.io', backend_cluster: 'b1', client: 'geth' },
      { id: 'r2', domain_root: 'b.io', backend_cluster: 'b2', client: 'reth' },
      { id: 'r3', domain_root: 'c.io', backend_cluster: 'b3', client: 'besu' },
    ],
  });
  assert.equal(threeOnly.correlated_quorum_safe, false);

  const live4 = evaluateLiveNc12EmpiricalRpcCorrelation({
    observations: [
      { rpc_url: 'https://r1.a.io', upstream_root: 'a.io', inferred_backend_cluster: 'b1', client_version: 'Geth/v1.14.0' },
      { rpc_url: 'https://r2.b.io', upstream_root: 'b.io', inferred_backend_cluster: 'b2', client_version: 'Reth/v1.1.0' },
      { rpc_url: 'https://r3.c.io', upstream_root: 'c.io', inferred_backend_cluster: 'b3', client_version: 'Besu/24.10' },
      { rpc_url: 'https://r4.d.io', upstream_root: 'd.io', inferred_backend_cluster: 'b4', client_version: 'Nethermind/1.29' },
    ],
  });
  assert.equal(live4.correlated_quorum_safe, true);
  assert.equal(live4.status, 'CORRELATED_QUORUM_SAFE');
});

test('Interop 4: auditRpcQuorumProvenance probes web3_clientVersion and flags 3-Geth monoculture Q3 failure', async () => {
  const mkFetch = (clientByUrl) => async (url, init) => {
    const body = JSON.parse(init?.body || '{}');
    let result = '0x1';
    if (body.method === 'eth_blockNumber') result = '0x100';
    if (body.method === 'web3_clientVersion') result = clientByUrl[url];
    return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: body.id ?? 1, result }) };
  };

  const mono = await auditRpcQuorumProvenance({
    rpcUrls: ['https://rpc1.alpha.io', 'https://rpc2.beta.io', 'https://rpc3.gamma.io'],
    expectedChainId: 1,
    maxByzantineFaultsT: 1,
    fetchImpl: mkFetch({
      'https://rpc1.alpha.io': 'Geth/v1.14.0',
      'https://rpc2.beta.io': 'Geth/v1.14.0',
      'https://rpc3.gamma.io': 'Geth/v1.14.0',
    }),
  });
  assert.equal(mono.client_monoculture_detected, true);
  assert.equal(mono.q3_byzantine_masking_satisfied, false);
  assert.equal(mono.q3_flight_ready, false);

  const diverse4 = await auditRpcQuorumProvenance({
    rpcUrls: ['https://rpc1.alpha.io', 'https://rpc2.beta.io', 'https://rpc3.gamma.io', 'https://rpc4.delta.io'],
    expectedChainId: 1,
    maxByzantineFaultsT: 1,
    fetchImpl: mkFetch({
      'https://rpc1.alpha.io': 'Geth/v1.14.0',
      'https://rpc2.beta.io': 'Reth/v1.1.0',
      'https://rpc3.gamma.io': 'Besu/24.10',
      'https://rpc4.delta.io': 'Nethermind/1.29',
    }),
  });
  assert.equal(diverse4.client_monoculture_detected, false);
  assert.equal(diverse4.q3_byzantine_masking_satisfied, true);
  assert.equal(diverse4.q3_flight_ready, true);
});

test('Interop 5-6: PA-01 whitened SNR, omitted-secretDirection fail-closed & Pedagogue guard NC-3/NC-6', () => {
  const pa01 = evaluateDualApertureStealthDuality({
    defenderOperator: [[1, 0], [0, 1]],
    defenderNoiseCov: [[1, 0], [0, 1]],
    adversaryPublicChannel: [[1, 5e-10, 0], [0, 0, 0]],
    adversaryNoiseCov: [[1e-18, 0], [0, 1e-10]],
    secretDirection: [0, 1, 0],
  });
  assert.equal(pa01.dual_aperture_stealth_satisfied, false);
  assert.ok(pa01.target_subspace_whitened_projection_norm > 0.49);

  const noSecret = evaluateDualApertureStealthDuality({
    defenderOperator: [[1, 0], [0, 1]],
    adversaryPublicChannel: [[0, 1], [0, 0]],
  });
  assert.equal(noSecret.secret_direction_missing_hold, true);
  assert.equal(noSecret.dual_aperture_stealth_satisfied, false);

  const guard = auditPedagogueAssayAgainstZetaBo({
    assay_id: 'INTEROP-NC3-NC6',
    hypotheses: ['h0', 'h1'],
    probes: ['p1', 'p2'],
    observations: { p1: { h0: 0, h1: 1 }, p2: { h0: 0, h1: 1 } },
    upstream_roots: { p1: 'r1', p2: 'r2' },
    max_byzantine_faults_t: 1,
    nc6_graph: {
      nodes: ['0xA', '0xB', '0xC'],
      edges: [{ from: '0xA', to: '0xB' }, { from: '0xB', to: '0xA' }, { from: '0xB', to: '0xC' }],
    },
  });
  assert.equal(guard.admissible, false);
  assert.ok(guard.violations.includes('NC3_BYZANTINE_PROVENANCE_QUORUM_INSUFFICIENT'));
  assert.ok(guard.violations.includes('NC6_CYCLIC_SCC_OBSTRUCTION_DETECTED'));
});

test('Interop 7-8: Fail-closed live bytecode/EXTCODEHASH/allowance witnessing + live Predator THOMA adapter + /local-api/nc/live-audit', async () => {
  const cleanBytecode = '0x5c5d00'; // TLOAD, TSTORE, STOP (zero SLOAD/SSTORE!)
  const dirtyBytecode = '0x545500'; // SLOAD, SSTORE, STOP
  const cleanHash = `0x${Buffer.from(keccak256(Buffer.from(cleanBytecode.slice(2), 'hex'))).toString('hex')}`;
  const wrongHash = `0x${'ff'.repeat(32)}`;

  const baseArgs = {
    chainId: 8453,
    submissionMode: 'L2_SINGLE_TX_SPONSOR_RESCUE_DELEGATE',
    relayUrl: 'https://mainnet.base.org',
    targetEoa: '0x1111111111111111111111111111111111111111',
    sponsorAddress: '0x3333333333333333333333333333333333333333',
    safeSinkAddress: '0x5555555555555555555555555555555555555555',
    targetCodeHex: `0xef0100${'22'.repeat(20)}`,
    erc20Contract: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    erc20AmountBaseUnits: '1000000',
    operatorConfirmedSoleOwnership: true,
    humanAcknowledgedBotConsequence: true,
  };

  const dirtyPlan = planAtomicEip7702ClearAndRescueBundle({
    ...baseArgs,
    rescueDelegateBytecodeHex: dirtyBytecode,
    expectedRescueDelegateCodeHash: wrongHash,
    requireLiveBytecodeAndAllowanceWitnesses: true,
  });
  assert.equal(dirtyPlan.plan_admissible_for_dry_run, false);
  assert.ok(dirtyPlan.dry_run_blockers.includes('NC18_RESCUE_DELEGATE_BYTECODE_CONTAINS_SLOAD_OR_SSTORE'));
  assert.ok(dirtyPlan.dry_run_blockers.includes('NC20_RESCUE_DELEGATE_EXTCODEHASH_MISMATCH'));
  assert.ok(dirtyPlan.dry_run_blockers.includes('NC20_LIVE_ALLOWANCE_SCAN_WITNESS_REQUIRED'));

  const cleanPlan = planAtomicEip7702ClearAndRescueBundle({
    ...baseArgs,
    rescueDelegateBytecodeHex: cleanBytecode,
    expectedRescueDelegateCodeHash: cleanHash,
    allowanceScanReceipt: { scanned: true, spenders: [] },
    requireLiveBytecodeAndAllowanceWitnesses: true,
  });
  assert.equal(cleanPlan.plan_admissible_for_dry_run, true);
  assert.equal(cleanPlan.nc18_storage_and_gas_griefing_guard.bytecode_witness_status, 'WITNESSED_ZERO_SLOAD_SSTORE');
  assert.equal(cleanPlan.nc20_silent_skip_and_allowance_guard.extcodehash_witnessed, true);
  assert.equal(cleanPlan.nc20_silent_skip_and_allowance_guard.allowance_scan_status, 'WITNESSED_LIVE_SCAN');

  // Feed cleanPlan directly into Predator's non-mutating live THOMA adapter & standalone-engine
  const livePredator = assayLiveThomaRescuePlan({
    rpcAudit: { q3_byzantine_masking_satisfied: true, client_monoculture_detected: false },
    firstAlert: cleanPlan.first_alert_assessment,
    bundlePlan: cleanPlan,
  });
  assert.equal(livePredator.ready_for_human_signing_review, true);
  assert.equal(livePredator.live_defect_count, 0);

  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE' });
  const ncRes = await eng.handle('POST', '/local-api/nc/live-audit', {
    bundle_plan: cleanPlan,
    rpc_audit: { q3_byzantine_masking_satisfied: true, client_monoculture_detected: false },
    first_alert: cleanPlan.first_alert_assessment,
  });
  assert.equal(ncRes.json.ok, true);
  assert.equal(ncRes.json.data.predator_live_thoma_assay.ready_for_human_signing_review, true);
  assert.equal(ncRes.json.data.predator_battery_summary.mutants_killed, 29);
});

test('Interop 9-12: Room 2 Spyglass Dual-Aperture, Split-Core 45/45 + export purity, Room 5 live NC/Predator & Room 4 V3 crosswalk', () => {
  const spy = calibrateSpyglassAperture({
    currentOperator: [[1, 0], [0, 1]],
    uncertaintyStatus: 'VALID_DECLARED',
    covarianceSpace: 'OBSERVATION_NOISE',
    observationNoiseCovariance: [[1, 0], [0, 1]],
    nonGaussianNoiseConfig: { rho: 0.546 },
    adversaryPublicChannel: [[1, 5e-10, 0], [0, 0, 0]],
    adversaryNoiseCov: [[1e-18, 0], [0, 1e-10]],
    secretDirection: [0, 1, 0],
    antiHeterodyneConfig: { yProtectedLeakage: 5e-13, carrierCorrelationRho: 0.9999, sharedKvCache: true },
  });
  assert.equal(spy.nonGaussianAudit.valid, true);
  assert.equal(spy.dualApertureStealth.dual_aperture_stealth_satisfied, false);
  assert.equal(spy.antiHeterodyneGuard.hold_triggered, true);

  // Split-core 45/45 live execution
  const ub = runUnbraidedArchive613MutantBattery();
  assert.equal(ub.total_mutants_tested, 45);
  assert.equal(ub.total_mutants_killed, 45);
  assert.equal(ub.zero_survived_mutants, true);

  // Verify dollhouse-zeta-bo-predator.js imports ONLY allowed export-dollhouse paths
  const predSrc = fs.readFileSync(path.join(REPO_ROOT, 'app/engine/dollhouse-zeta-bo-predator.js'), 'utf8');
  assert.equal(predSrc.includes('runUnbraidedArchive613MutantBattery'), false);
  assert.equal(predSrc.includes('td613-unbraided-archive-613-constitution'), false);

  // Room 5 workbench zero hardcoded '45/45 (29/29 Predator' and non-zero NC-1..21 suite structure
  const wbSrc = fs.readFileSync(path.join(REPO_ROOT, 'app/wild-field/recon-salon/live-operator-workbench.js'), 'utf8');
  assert.equal(wbSrc.includes('45/45 (29/29 Predator + 16/16 Unbraided Archive Chambers I-XII)'), false);
  assert.ok(wbSrc.includes('runUnbraidedArchive613MutantBattery'));

  const fullSuite = runPredatorZetaBoNC1ToNC21Suite();
  const ids = new Set();
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(walk); return; }
    const pid = n.id || n.proposition_id;
    if (typeof pid === 'string' && /^NC-\d/i.test(pid)) ids.add(pid);
    for (const v of Object.values(n)) if (v && typeof v === 'object') walk(v);
  };
  walk(fullSuite);
  assert.ok(ids.size >= 21, `expected >= 21 NC propositions, got ${ids.size}`);

  // Room 4 V3 crosswalk wired
  const roomsSrc = fs.readFileSync(path.join(REPO_ROOT, 'app/wild-field/recon-salon/house-of-many-addresses-rooms.js'), 'utf8');
  assert.ok(roomsSrc.includes('runExecutableCrosswalkV3Verification'));
});
