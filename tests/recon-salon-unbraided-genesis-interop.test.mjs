/**
 * @fileoverview TD613 Recon Salon / THOMA V4.1 x Unbraided Archive Genesis (PR #1872)
 * Hostile Cross-Execution Interoperability & 1+1=3 Coupling Regression Suite.
 *
 * Covers:
 *   - U1: multi-CaMeL allow-list taint enforcement + empty-hop fail-closed rejection
 *   - U2: Unified Submission Checkpoint Order-B fail-closed CAS freshness & observedPubkeyHex
 *   - U3: Airgap UR 2.0 frame index / conflicting-duplicate guards + mandatory Cistern + CAS freshness
 *   - U4: Symbiotic Seam Router live caller ontology / protectedLiterals / liveRpcAudit / Anti-Strobe
 *   - U5: ReceiverCumulativeKnowledgeLedger fail-closed empty jointPopulationRows
 *   - E1–E4 + U6: Live /local-api/unbraided/seam-audit, /local-api/airgap/build-unsigned,
 *                 /local-api/airgap/verify-return (parity across standalone-engine & localhost bridge),
 *                 auditUnbraidedOutwardEgressGuard in symbiotic-packets.js, Room 5 UI & purge wiring.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  evaluateMultiCamelHopChain,
  CAPABILITY_ROLES,
} from '../app/engine/td613-multicamel-capability-bus.js';
import {
  evaluateUnifiedSubmissionCheckpoint,
  ORDER_CLASS,
} from '../app/engine/td613-unified-submission-checkpoints.js';
import {
  buildUnsignedOrderBAirgapEnvelope,
  reassembleUr20QrFrames,
  signAirgapOrderBEnvelopeOffline,
  verifySignedAirgapOrderBReturn,
} from '../native/house-secret-boundary/airgap-signing-envelope.mjs';
import { signBip340SchnorrDigest } from '../native/house-secret-boundary/live-operator-crypto.mjs';
import {
  runSymbioticFederatedSeamTraversal,
} from '../app/engine/td613-symbiotic-seam-router.js';
import {
  ReceiverCumulativeKnowledgeLedger,
} from '../app/engine/td613-cross-enclave-synergy-ledger.js';
import {
  auditUnbraidedOutwardEgressGuard,
} from '../app/engine/recon-salon-v3/observatory/symbiotic-packets.js';
import {
  createStandaloneEngine,
} from '../app/wild-field/recon-salon/standalone/standalone-engine.js';

test('U1: multi-CaMeL blocks unknown external origins (allow-list) & empty hop chains fail-closed', () => {
  const emptyRes = evaluateMultiCamelHopChain({ hops: [] });
  assert.equal(emptyRes.admitted, false);
  assert.equal(emptyRes.disposition, 'REJECT_EMPTY_CAPABILITY_HOP_CHAIN');

  for (const extOrigin of ['EXTERNAL_RPC_MEMPOOL', 'WEB_SCRAPE', 'untrusted_foreign', 'THIRD_PARTY_ORACLE']) {
    const res = evaluateMultiCamelHopChain({
      hops: [
        { agent_id: 'A', role: CAPABILITY_ROLES.Q_LLM_QUARANTINED, source_origin: extOrigin },
        { agent_id: 'B', role: CAPABILITY_ROLES.ORDER_B_KINETIC_GATE, source_origin: 'AGENT_SUMMARY' },
      ],
    });
    assert.equal(res.admitted, false, `Expected ${extOrigin} to taint and block Order-B`);
    assert.equal(res.final_taint_state, true);
    assert.equal(res.disposition, 'CISTERN_ROUTE_WITHHELD');
  }

  // Unanchored first-hop AGENT_SUMMARY without a trusted local ancestor also taints
  const unanchored = evaluateMultiCamelHopChain({
    hops: [
      { agent_id: 'A', role: CAPABILITY_ROLES.ORDER_B_KINETIC_GATE, source_origin: 'AGENT_SUMMARY' },
    ],
  });
  assert.equal(unanchored.admitted, false);
  assert.equal(unanchored.final_taint_state, true);

  // Trusted local custodian ingress -> internal summary forward -> Order-B gate is admitted
  const clean = evaluateMultiCamelHopChain({
    hops: [
      { agent_id: 'LocalOp', role: CAPABILITY_ROLES.P_LLM_PLANNER, source_origin: 'LOCAL_CUSTODIAN', untrusted: false },
      { agent_id: 'Gate', role: CAPABILITY_ROLES.ORDER_B_KINETIC_GATE, source_origin: 'AGENT_SUMMARY' },
    ],
  });
  assert.equal(clean.admitted, true);
  assert.equal(clean.final_taint_state, false);
});

test('U2: Unified Submission Checkpoint fails closed on omitted currentBlock/currentTimestamp/observedPubkeyHex', () => {
  const pub = 'a'.repeat(64);

  const missingBlockAndObs = evaluateUnifiedSubmissionCheckpoint({
    orderClass: ORDER_CLASS.ORDER_B_KINETIC,
    plane: 'PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION',
    expectedPubkeyHex: pub,
    extcodehashPrechecked: true,
    maxBlock: 100,
    operatorConfirmedBroadcast: true,
    intentTombstoneFresh: true,
  });
  assert.equal(missingBlockAndObs.admitted, false);
  const codes = missingBlockAndObs.blockers.map((b) => b.code);
  assert.ok(codes.includes('MISSING_OBSERVED_PUBKEY_HEX'));
  assert.ok(codes.includes('MISSING_CURRENT_BLOCK_FOR_CAS_FRESHNESS'));

  const missingTs = evaluateUnifiedSubmissionCheckpoint({
    orderClass: ORDER_CLASS.ORDER_B_KINETIC,
    plane: 'PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION',
    expectedPubkeyHex: pub,
    observedPubkeyHex: pub,
    extcodehashPrechecked: true,
    deadline: 1800000000,
    operatorConfirmedBroadcast: true,
    intentTombstoneFresh: true,
  });
  assert.equal(missingTs.admitted, false);
  assert.ok(missingTs.blockers.some((b) => b.code === 'MISSING_CURRENT_TIMESTAMP_FOR_CAS_FRESHNESS'));

  const expiredBlock = evaluateUnifiedSubmissionCheckpoint({
    orderClass: ORDER_CLASS.ORDER_B_KINETIC,
    plane: 'PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION',
    expectedPubkeyHex: pub,
    observedPubkeyHex: pub,
    extcodehashPrechecked: true,
    maxBlock: 100,
    currentBlock: 101,
    operatorConfirmedBroadcast: true,
    intentTombstoneFresh: true,
  });
  assert.equal(expiredBlock.admitted, false);
  assert.ok(expiredBlock.blockers.some((b) => b.code === 'CAS_MAX_BLOCK_EXPIRED'));

  const valid = evaluateUnifiedSubmissionCheckpoint({
    orderClass: ORDER_CLASS.ORDER_B_KINETIC,
    plane: 'PLANE_D_KINETIC_TRANSACTION_AUTHORIZATION',
    expectedPubkeyHex: pub,
    observedPubkeyHex: pub,
    extcodehashPrechecked: true,
    maxBlock: 120,
    currentBlock: 100,
    deadline: 1800000100,
    currentTimestamp: 1800000000,
    operatorConfirmedBroadcast: true,
    intentTombstoneFresh: true,
  });
  assert.equal(valid.admitted, true);
});

test('U3: Airgap UR 2.0 rejects invalid indices/conflicting duplicates, missing Cistern digest, & expired CAS', () => {
  assert.throws(() => reassembleUr20QrFrames(['ur:td613-orderb/0-1/evil', 'ur:td613-orderb/1-1/ok']), /INVALID_UR20_FRAME_INDEX/);
  assert.throws(() => reassembleUr20QrFrames(['ur:td613-orderb/3-2/overflow']), /INVALID_UR20_FRAME_INDEX/);
  assert.throws(() => reassembleUr20QrFrames(['ur:td613-orderb/1-1/good', 'ur:td613-orderb/1-1/tampered']), /CONFLICTING_DUPLICATE_UR20_FRAME/);
  assert.equal(reassembleUr20QrFrames(['ur:td613-orderb/1-1/same', 'ur:td613-orderb/1-1/same']), 'same');

  const privBytes = new Uint8Array(32).fill(0x22);
  const pubHex = signBip340SchnorrDigest({
    privateKey32: new Uint8Array(privBytes),
    message32: Buffer.alloc(32, 3),
    applyTaprootKeyPathTweak: false,
  }).xOnlyPubKeyHex;
  const cistern = 'd'.repeat(64);
  const built = buildUnsignedOrderBAirgapEnvelope({
    payloadKind: 'EIP7702_TYPE_0X04_AUTHORIZATION',
    chainId: 'eip155:11155111',
    expectedPubkeyHex: pubHex,
    cisternRouteTranscriptDigest: cistern,
    maxBlock: 500,
    deadline: 1800000500,
    payload: { nonce: 1 },
  });

  const omitCistern = signAirgapOrderBEnvelopeOffline({
    ur20QrFrames: built.ur20_qr_frames,
    privateKeyBytes32: new Uint8Array(privBytes),
    operatorPhysicalConfirm: true,
  });
  assert.equal(omitCistern.admitted, false);
  assert.equal(omitCistern.disposition, 'REJECT_MISSING_EXPECTED_CISTERN_TRANSCRIPT_DIGEST');

  const expiredBlk = signAirgapOrderBEnvelopeOffline({
    ur20QrFrames: built.ur20_qr_frames,
    expectedCisternRouteTranscriptDigest: cistern,
    privateKeyBytes32: new Uint8Array(privBytes),
    operatorPhysicalConfirm: true,
    currentBlock: 501,
  });
  assert.equal(expiredBlk.admitted, false);
  assert.equal(expiredBlk.disposition, 'REJECT_AIRGAP_CAS_MAX_BLOCK_EXPIRED');

  const expiredTs = signAirgapOrderBEnvelopeOffline({
    ur20QrFrames: built.ur20_qr_frames,
    expectedCisternRouteTranscriptDigest: cistern,
    privateKeyBytes32: new Uint8Array(privBytes),
    operatorPhysicalConfirm: true,
    currentBlock: 450,
    currentTimestamp: 1800000600,
  });
  assert.equal(expiredTs.admitted, false);
  assert.equal(expiredTs.disposition, 'REJECT_AIRGAP_CAS_DEADLINE_EXPIRED');

  const okSign = signAirgapOrderBEnvelopeOffline({
    ur20QrFrames: built.ur20_qr_frames,
    expectedCisternRouteTranscriptDigest: cistern,
    privateKeyBytes32: new Uint8Array(privBytes),
    operatorPhysicalConfirm: true,
    currentBlock: 450,
    currentTimestamp: 1800000400,
    requireFreshnessWitness: true,
  });
  assert.equal(okSign.admitted, true);
  const ver = verifySignedAirgapOrderBReturn({
    unsignedEnvelope: built.envelope,
    returnUr20QrFrames: okSign.return_ur20_qr_frames,
  });
  assert.equal(ver.verified, true);
  assert.equal(ver.bip340_signature_valid, true);
});

test('U4 & U5: Seam Router catches custom stripped protectedLiterals + Anti-Strobe; Synergy Ledger blocks empty rows', async () => {
  const customSeam = await runSymbioticFederatedSeamTraversal({
    rawNote: 'Keep SECRET-999 intact. Grief is not optimization. ⸻',
    candidateFraming: 'Completely rewritten corporate summary dropping every marker.',
    protectedLiterals: ['SECRET-999'],
    foreignIngressUntrusted: false,
    validInteractionCount: 1,
    registeredBounceCount: 1,
    observedTimingMs: Array.from({ length: 32 }, (_, i) => i * 1000),
  });
  assert.equal(customSeam.stage_summaries.stage_1_ingress_philology.ch3_ontology_preserved, false);
  assert.ok(customSeam.causal_propagation_summary.stage1_handoff.deficit_flags.includes('STAGE1_VERNACULAR_OR_LITERAL_CUSTODY_BREACH'));
  assert.equal(customSeam.live_anti_strobe_audit.strobe_periodicity_detected, true);

  const ledger = new ReceiverCumulativeKnowledgeLedger();
  const emptyRel = ledger.evaluateAndRecordRelease({
    receiverId: 'r_empty',
    releaseId: 'rel_1',
    channelKey: 'x',
    jointPopulationRows: [],
  });
  assert.equal(emptyRel.admitted, false);
  assert.equal(emptyRel.disposition, 'HOLD_EMPTY_JOINT_POPULATION_ROWS');
});

test('E1-E4 & U6: Live standalone-engine Unbraided Seam Audit, real Airgap UR 2.0 round-trip, symbiotic egress guard & bridge parity', async () => {
  const eng = createStandaloneEngine({ mode: 'STANDALONE_FILE' });

  // 1. Live /local-api/unbraided/seam-audit
  const seamResp = await eng.handle('POST', '/local-api/unbraided/seam-audit', {
    include_mutant_battery: false,
    observed_timing_ms: Array.from({ length: 24 }, (_, i) => i * 1000),
  });
  assert.equal(seamResp.status, 200);
  const seamData = seamResp.json.data;
  assert.equal(seamData.schema, 'td613.thoma.v41.unbraided-seam-audit/v1');
  assert.equal(seamData.seam_traversal.all_12_chambers_traversed, true);
  assert.equal(seamData.seam_traversal.quote_reconciliation_87.zero_drift_verified, true);
  assert.equal(seamData.quad_modal_exposure.epoch_decoupling_restores_bound, true);
  assert.equal(seamData.observed_timing_dft.strobe_periodicity_detected, true);
  assert.equal(seamData.signing_authority, false);

  // 2. Live /local-api/airgap/build-unsigned rejects tainted foreign hop
  const privKey = new Uint8Array(32).fill(0x33);
  const pubHex = signBip340SchnorrDigest({
    privateKey32: new Uint8Array(privKey),
    message32: Buffer.alloc(32, 9),
    applyTaprootKeyPathTweak: false,
  }).xOnlyPubKeyHex;

  const taintedBuild = await eng.handle('POST', '/local-api/airgap/build-unsigned', {
    capability_hops: [
      { agent_id: 'ExtRpc', role: CAPABILITY_ROLES.Q_LLM_QUARANTINED, source_origin: 'EXTERNAL_RPC_MEMPOOL' },
      { agent_id: 'Gate', role: CAPABILITY_ROLES.ORDER_B_KINETIC_GATE, source_origin: 'AGENT_SUMMARY' },
    ],
    expected_pubkey_hex: pubHex,
    extcodehash_prechecked: true,
    max_block: 21000100,
    current_block: 21000000,
    operator_confirmed_broadcast: true,
  });
  assert.equal(taintedBuild.status, 200);
  assert.equal(taintedBuild.json.data.admitted, false);
  assert.equal(taintedBuild.json.data.stage, 'PLANE_E_MULTICAMEL_BLOCKED');

  // 3. Live /local-api/airgap/build-unsigned -> offline sign -> /local-api/airgap/verify-return
  const cleanBuild = await eng.handle('POST', '/local-api/airgap/build-unsigned', {
    payload_kind: 'EVM_RESCUE_BUNDLE',
    chain_id: 'eip155:11155111',
    expected_pubkey_hex: pubHex,
    extcodehash_prechecked: true,
    max_block: 21000100,
    current_block: 21000000,
    operator_confirmed_broadcast: true,
    payload: { packet_digest: 'e'.repeat(64) },
  });
  assert.equal(cleanBuild.status, 200);
  const builtData = cleanBuild.json.data;
  assert.equal(builtData.admitted, true);
  assert.equal(builtData.online_heap_private_key_bytes, 0);
  assert.ok(builtData.ur20_qr_frames.length >= 2);

  const offlineSigned = signAirgapOrderBEnvelopeOffline({
    ur20QrFrames: builtData.ur20_qr_frames,
    expectedCisternRouteTranscriptDigest: builtData.cistern_route_transcript_digest,
    privateKeyBytes32: new Uint8Array(privKey),
    operatorPhysicalConfirm: true,
    currentBlock: 21000010,
  });
  assert.equal(offlineSigned.admitted, true);

  const verifyResp = await eng.handle('POST', '/local-api/airgap/verify-return', {
    unsigned_envelope: builtData.envelope,
    return_ur20_qr_frames: offlineSigned.return_ur20_qr_frames,
    expected_cistern_route_transcript_digest: builtData.cistern_route_transcript_digest,
  });
  assert.equal(verifyResp.status, 200);
  assert.equal(verifyResp.json.data.verified, true);
  assert.equal(verifyResp.json.data.bip340_signature_valid, true);
  assert.equal(verifyResp.json.data.online_heap_private_key_bytes, 0);
  assert.equal(verifyResp.json.data.broadcast_authority, false);

  // 4. E3: auditUnbraidedOutwardEgressGuard catches axiom collapse, missing Plane-C choice, and sequential XOR synergy
  const xorPop = [
    { secret: 0, obs: { r: 0, x: 0 }, weight: 1 },
    { secret: 0, obs: { r: 1, x: 1 }, weight: 1 },
    { secret: 1, obs: { r: 0, x: 1 }, weight: 1 },
    { secret: 1, obs: { r: 1, x: 0 }, weight: 1 },
  ];
  const badAxiom = auditUnbraidedOutwardEgressGuard({
    sourceText: 'Grief is not optimization.',
    outwardText: 'Grief is optimization.',
    exportRedactionOptInChoice: 'NO_KEEP_RAW',
    includeQuadModalTensor: false,
  });
  assert.equal(badAxiom.admitted, false);
  assert.ok(badAxiom.blockers.includes('GENESIS_0X00_AXIOM_COLLAPSE'));

  const missingChoice = auditUnbraidedOutwardEgressGuard({
    sourceText: 'Safe text.',
    outwardText: 'Safe text.',
    includeQuadModalTensor: false,
  });
  assert.equal(missingChoice.admitted, false);
  assert.ok(missingChoice.blockers.includes('PLANE_C_EXPORT_REDACTION_CHOICE_REQUIRED'));

  const rel1 = auditUnbraidedOutwardEgressGuard({
    sourceText: 'Keep EXHIBIT-613.',
    outwardText: 'Keep EXHIBIT-613.',
    protectedLiterals: ['EXHIBIT-613'],
    receiverId: 'ext_silo',
    releaseId: 'eg_1',
    channelKey: 'r',
    jointPopulationRows: xorPop,
    exportRedactionOptInChoice: 'YES_REDACT',
    includeQuadModalTensor: true,
  });
  assert.equal(rel1.admitted, true);
  assert.equal(rel1.quad_modal_audit.epoch_decoupling_restores_bound, true);

  const rel2 = auditUnbraidedOutwardEgressGuard({
    sourceText: 'Keep EXHIBIT-613.',
    outwardText: 'Keep EXHIBIT-613.',
    protectedLiterals: ['EXHIBIT-613'],
    receiverId: 'ext_silo',
    releaseId: 'eg_2',
    channelKey: 'x',
    jointPopulationRows: xorPop,
    ledgerCheckpoint: rel1.next_ledger_checkpoint,
    exportRedactionOptInChoice: 'YES_REDACT',
    includeQuadModalTensor: false,
  });
  assert.equal(rel2.admitted, false);
  assert.equal(rel2.disposition, 'HOLD_SYNERGISTIC_DISCLOSURE');

  // 5. E4 & U6: Route parity & Room 5 UI/purge wiring
  const seSrc = fs.readFileSync('app/wild-field/recon-salon/standalone/standalone-engine.js', 'utf8');
  const brSrc = fs.readFileSync('native/house-secret-boundary/operator-localhost-bridge.mjs', 'utf8');
  const wbSrc = fs.readFileSync('app/wild-field/recon-salon/live-operator-workbench.js', 'utf8');
  for (const r of ['/local-api/unbraided/seam-audit', '/local-api/airgap/build-unsigned', '/local-api/airgap/verify-return']) {
    assert.ok(seSrc.includes(r), `standalone-engine missing ${r}`);
    assert.ok(brSrc.includes(r), `operator-localhost-bridge missing ${r}`);
  }
  assert.ok(wbSrc.includes('id="btn-run-unbraided-seam-audit"'));
  assert.ok(wbSrc.includes('id="btn-build-unsigned-airgap-envelope"'));
  assert.ok(wbSrc.includes('liveOp.unbraidedSeamAuditResult = null;'));
  assert.ok(wbSrc.includes('liveOp.unsignedAirgapBuildResult = null;'));
});
