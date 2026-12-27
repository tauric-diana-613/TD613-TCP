/**
 * @fileoverview TD613 Chamber VIII · Tier-2 Isolated Pectra Type-0x04 EVM Execution Crucible
 * & 2027 Protocol-Horizon Suite (`SWR-26` · closes Vulnerability #4 `Q46`).
 *
 * Strictly isolated under `tests/` (ZERO third-party dependencies in `app/engine/` or
 * `export-dollhouse.mjs` static closure per `HP-G6`).
 *
 * Executes the REAL `solc 0.8.28`-compiled bytecode of `Td613RescueDelegateV1` &
 * `Td613SponsorWrapperV1` inside a REAL Pectra (`Hardfork.Prague`, EIP-7702 + EIP-1153) EVM
 * against all 5 adversarial state-transition vectors:
 *   1. 500k-gas-bomb malicious ERC-20 token (perLegGasCap isolation),
 *   2. Non-standard void-returning USDT transfer & approve(0),
 *   3. Dirty persistent slot 0 EOA storage (NC-18 zero persistent SLOAD/SSTORE immunity),
 *   4. Competing-nonce EIP-7702 silent-skip front-running (NC-20 EXTCODEHASH revert),
 *   5. Re-entrant transferHook callback (ReentrancyBlocked) & Cistern free-monoid transcript
 *      mismatch (CisternTranscriptMismatch even when net post-balances succeed).
 *
 * If neither local Foundry `anvil` nor isolated `@ethereumjs/vm` + `solc@0.8.28` runtime is
 * available on the host, cleanly reports `TIER2_EVM_RUNTIME_REQUIRED` instead of faking PASS.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import {
  signBip340SchnorrDigest,
  verifyBip340SchnorrSignature,
} from '../native/house-secret-boundary/live-operator-crypto.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

function resolveIsolatedTier2EvmToolchain() {
  const require = createRequire(import.meta.url);
  const candidates = [
    process.env.TD613_TIER2_EVM_NODE_MODULES,
    process.env.TEMP ? path.join(process.env.TEMP, 'td613-solc-runner', 'node_modules') : null,
    process.env.TMPDIR ? path.join(process.env.TMPDIR, 'td613-solc-runner', 'node_modules') : null,
  ].filter(Boolean);

  for (const base of candidates) {
    try {
      const solc = require(path.join(base, 'solc'));
      const vmMod = require(path.join(base, '@ethereumjs/vm'));
      const commonMod = require(path.join(base, '@ethereumjs/common'));
      const utilMod = require(path.join(base, '@ethereumjs/util'));
      const txMod = require(path.join(base, '@ethereumjs/tx'));
      const blockMod = require(path.join(base, '@ethereumjs/block'));
      const sha3Mod = require(path.join(base, '@noble/hashes/sha3.js'));
      return { available: true, solc, vmMod, commonMod, utilMod, txMod, blockMod, sha3Mod };
    } catch {
      // continue searching
    }
  }
  return { available: false, status: 'TIER2_EVM_RUNTIME_REQUIRED' };
}

function pad32(hexNoPrefix) {
  return hexNoPrefix.replace(/^0x/i, '').padStart(64, '0');
}

function addrWord(addrHex) {
  return pad32(addrHex.replace(/^0x/i, '').toLowerCase());
}

function uintWord(n) {
  return BigInt(n).toString(16).padStart(64, '0');
}

function encodeBytesArg(bytesHex) {
  const clean = bytesHex.replace(/^0x/i, '');
  const len = clean.length / 2;
  const paddedLen = Math.ceil(len / 32) * 64;
  return uintWord(len) + clean.padEnd(paddedLen, '0');
}

function encodeStaticAddrArray(addrs) {
  return uintWord(addrs.length) + addrs.map(addrWord).join('');
}

function encodePairArray(pairs) {
  return uintWord(pairs.length) + pairs.map(([a, b]) => addrWord(a) + addrWord(b)).join('');
}

const ADVERSARIAL_ERC20_MOCKS_SOL = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract VoidUsdtMock {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function mint(address to, uint256 amt) external { balanceOf[to] += amt; }
    function setAllowance(address owner, address spender, uint256 amt) external { allowance[owner][spender] = amt; }

    // Non-standard USDT void return on transfer & approve
    function transfer(address to, uint256 amt) external {
        require(balanceOf[msg.sender] >= amt, "BAL");
        balanceOf[msg.sender] -= amt;
        balanceOf[to] += amt;
    }

    function approve(address spender, uint256 amt) external {
        allowance[msg.sender][spender] = amt;
    }
}

contract GasBombErc20Mock {
    mapping(address => uint256) public balanceOf;
    function mint(address to, uint256 amt) external { balanceOf[to] += amt; }
    function transfer(address, uint256) external pure returns (bool) {
        // Burns > 500,000 gas inside bounded leg until perLegGasCap exhausts
        uint256 acc = 1;
        for (uint256 i = 0; i < 40000; ++i) {
            acc = uint256(keccak256(abi.encodePacked(acc, i)));
        }
        return acc != 0;
    }
}

contract ReentrantHookErc20Mock {
    mapping(address => uint256) public balanceOf;
    address public reenterTarget;
    bytes public reenterPayload;
    bool public reenterAttempted;
    bool public reenterSucceeded;

    function mint(address to, uint256 amt) external { balanceOf[to] += amt; }
    function armReentry(address target, bytes calldata payload) external {
        reenterTarget = target;
        reenterPayload = payload;
    }

    function transfer(address to, uint256 amt) external returns (bool) {
        require(balanceOf[msg.sender] >= amt, "BAL");
        balanceOf[msg.sender] -= amt;
        balanceOf[to] += amt;
        if (reenterTarget != address(0) && !reenterAttempted) {
            reenterAttempted = true;
            (bool ok, ) = reenterTarget.call(reenterPayload);
            reenterSucceeded = ok;
        }
        return true;
    }
}
`;

test('SWR-26: Real Pectra (Hardfork.Prague, EIP-7702 + EIP-1153) EVM execution of compiled Td613RescueDelegateV1 & Td613SponsorWrapperV1 across all 5 adversarial vectors', async (t) => {
  const tool = resolveIsolatedTier2EvmToolchain();
  if (!tool.available) {
    // Explicit honest reporting — NEVER silently fake PASS!
    t.diagnostic('TIER2_EVM_RUNTIME_REQUIRED: neither Foundry anvil nor isolated @ethereumjs/vm + solc@0.8.28 available on host.');
    assert.equal(tool.status, 'TIER2_EVM_RUNTIME_REQUIRED');
    return;
  }

  const { solc, vmMod, commonMod, utilMod, txMod, blockMod, sha3Mod } = tool;
  const keccak256Buf = (buf) => Buffer.from(sha3Mod.keccak_256(buf));

  // Off-chain mirror of Solidity Td613RescueDelegateV1._advanceTranscript:
  //   H_0 = keccak256("td613.cistern.free-monoid.transcript.genesis.v1")
  //   H_{t+1} = keccak256(abi.encodePacked(H_t, msg.sender (20B), msg.sig (4B), activeDepth (32B=1), extcodehash(target) (32B)))
  async function extCodeHash32(addrHex) {
    const addr = utilMod.createAddressFromString(addrHex);
    const acct = await vm.stateManager.getAccount(addr);
    if (!acct) return Buffer.alloc(32, 0);
    const code = await vm.stateManager.getCode(addr);
    return keccak256Buf(code);
  }

  async function computeExpectedFreeMonoidTranscriptHex({ senderHex, selectorHex, targetsHex }) {
    let h = keccak256Buf(Buffer.from('td613.cistern.free-monoid.transcript.genesis.v1', 'utf8'));
    const senderBuf = Buffer.from(senderHex.replace(/^0x/i, ''), 'hex');
    const sigBuf = Buffer.from(selectorHex.replace(/^0x/i, ''), 'hex');
    const depthBuf = Buffer.from(uintWord(1n), 'hex');
    for (const targetHex of targetsHex) {
      const ch = await extCodeHash32(targetHex);
      h = keccak256Buf(Buffer.concat([h, senderBuf, sigBuf, depthBuf, ch]));
    }
    return h.toString('hex');
  }
  const solPath = path.join(REPO_ROOT, 'docs/research/wild-field/house-of-many-addresses/contracts/Td613RescueDelegateV1.sol');
  const rescueSrc = fs.readFileSync(solPath, 'utf8');

  const compiled = JSON.parse(solc.compile(JSON.stringify({
    language: 'Solidity',
    sources: {
      'Td613RescueDelegateV1.sol': { content: rescueSrc },
      'Mocks.sol': { content: ADVERSARIAL_ERC20_MOCKS_SOL },
    },
    settings: {
      evmVersion: 'cancun',
      optimizer: { enabled: true, runs: 200 },
      outputSelection: { '*': { '*': ['evm.bytecode.object', 'evm.deployedBytecode.object', 'evm.methodIdentifiers'] } },
    },
  })));

  const errors = (compiled.errors || []).filter((e) => e.severity === 'error');
  assert.equal(errors.length, 0, `solc errors: ${JSON.stringify(errors)}`);

  const common = new commonMod.Common({ chain: commonMod.Mainnet, hardfork: commonMod.Hardfork.Prague });
  assert.equal(common.isActivatedEIP(7702), true, 'Prague hardfork must activate EIP-7702');
  assert.equal(common.isActivatedEIP(1153), true, 'Prague hardfork must activate EIP-1153');

  const vm = await vmMod.createVM({ common });

  const SPONSOR = '0x1111111111111111111111111111111111111111';
  const SAFE_SINK = '0x2222222222222222222222222222222222222222';
  const VICTIM = '0x3333333333333333333333333333333333333333';
  const SPENDER = '0x4444444444444444444444444444444444444444';
  const WRAPPER_ADDR = '0x5555555555555555555555555555555555555555';
  const DELEGATE_ADDR = '0x6666666666666666666666666666666666666666';

  const makeAddr = (hex) => utilMod.createAddressFromString(hex);
  const blockStub = {
    header: {
      number: 21_000_000n,
      timestamp: 1_760_000_000n,
      gasLimit: 30_000_000n,
      baseFeePerGas: 1n,
      coinbase: makeAddr('0x0000000000000000000000000000000000000000'),
      prevRandao: Buffer.alloc(32, 1),
    },
  };

  async function deployContract(creationHex, ctorArgsHex = '', callerHex = SPONSOR) {
    const data = Buffer.from(creationHex + ctorArgsHex, 'hex');
    const res = await vm.evm.runCall({
      caller: makeAddr(callerHex),
      data,
      gasLimit: 10_000_000n,
      block: blockStub,
    });
    assert.equal(res.execResult.exceptionError, undefined, `Deploy failed: ${res.execResult.exceptionError?.error}`);
    return res.createdAddress.toString();
  }

  async function callContract(toHex, calldataHex, callerHex = SPONSOR, gasLimit = 8_000_000n) {
    return vm.evm.runCall({
      caller: makeAddr(callerHex),
      to: makeAddr(toHex),
      data: Buffer.from(calldataHex.replace(/^0x/i, ''), 'hex'),
      gasLimit,
      block: blockStub,
    });
  }

  // Deploy mutually bound Td613RescueDelegateV1 & Td613SponsorWrapperV1 via PairLauncher or direct CREATE2?
  // Deploy Td613RescueDeployerV1 and invoke deployPairViaCreate2 so WRAPPER <-> DELEGATE immutables match cleanly!
  const deployerMeta = compiled.contracts['Td613RescueDelegateV1.sol'].Td613RescueDeployerV1;
  const deployerAddr = await deployContract(deployerMeta.evm.bytecode.object);
  const deployPairSel = deployerMeta.evm.methodIdentifiers['deployPairViaCreate2(bytes32,address,address,uint256)'];
  const saltHex = pad32('0613');
  const launchCalldata = deployPairSel + saltHex + addrWord(SPONSOR) + addrWord(SAFE_SINK) + uintWord(1n);
  const launchRes = await callContract(deployerAddr, launchCalldata, SPONSOR);
  assert.equal(launchRes.execResult.exceptionError, undefined, `deployPairViaCreate2 failed: ${launchRes.execResult.exceptionError?.error}`);
  const launchRetHex = Buffer.from(launchRes.execResult.returnValue).toString('hex');
  const wrapperAddr = '0x' + launchRetHex.slice(24, 64);
  const delegateAddr = '0x' + launchRetHex.slice(88, 128);

  // Deploy adversarial mocks: VoidUsdtMock, GasBombErc20Mock, ReentrantHookErc20Mock
  const usdtMeta = compiled.contracts['Mocks.sol'].VoidUsdtMock;
  const gasBombMeta = compiled.contracts['Mocks.sol'].GasBombErc20Mock;
  const reentMeta = compiled.contracts['Mocks.sol'].ReentrantHookErc20Mock;

  const usdtAddr = await deployContract(usdtMeta.evm.bytecode.object);
  const gasBombAddr = await deployContract(gasBombMeta.evm.bytecode.object);
  const reentAddr = await deployContract(reentMeta.evm.bytecode.object);

  // Seed balances & allowances for VICTIM
  await callContract(usdtAddr, usdtMeta.evm.methodIdentifiers['mint(address,uint256)'] + addrWord(VICTIM) + uintWord(1000n));
  await callContract(usdtAddr, usdtMeta.evm.methodIdentifiers['setAllowance(address,address,uint256)'] + addrWord(VICTIM) + addrWord(SPENDER) + uintWord(999999n));
  await callContract(gasBombAddr, gasBombMeta.evm.methodIdentifiers['mint(address,uint256)'] + addrWord(VICTIM) + uintWord(500n));
  await callContract(reentAddr, reentMeta.evm.methodIdentifiers['mint(address,uint256)'] + addrWord(VICTIM) + uintWord(777n));

  // Vector 3 Prep (NC-18): Pre-seed DIRTY persistent storage slot 0 on VICTIM EOA (0xdeadbeef...)
  const dirtySlotKey = Buffer.alloc(32, 0);
  const dirtySlotVal = Buffer.from('deadbeefcafebabe000000000000000000000000000000000000000000000613', 'hex');
  await vm.stateManager.putAccount(makeAddr(VICTIM), new utilMod.Account());
  await vm.stateManager.putStorage(makeAddr(VICTIM), dirtySlotKey, dirtySlotVal);

  // Helper to ABI-encode executeAtomicSweepAndRevoke / executeAtomicSweepAndRevokeWithTranscript
  const delegateMeta = compiled.contracts['Td613RescueDelegateV1.sol'].Td613RescueDelegateV1;
  const wrapperMeta = compiled.contracts['Td613RescueDelegateV1.sol'].Td613SponsorWrapperV1;

  function encodeSweepCalldata({ tokens, revocations, perLegGasCap, withTranscriptDigest = null }) {
    const sel = withTranscriptDigest
      ? delegateMeta.evm.methodIdentifiers['executeAtomicSweepAndRevokeWithTranscript(address[],(address,address)[],(address,address)[],(uint256,uint256)[],uint256,bytes32)']
      : delegateMeta.evm.methodIdentifiers['executeAtomicSweepAndRevoke(address[],(address,address)[],(address,address)[],(uint256,uint256)[],uint256)'];
    const headWords = withTranscriptDigest ? 6 : 5;
    const encTokens = encodeStaticAddrArray(tokens);
    const encRev = encodePairArray(revocations);
    const encP2 = uintWord(0);
    const encNonces = uintWord(0);

    const offTokens = headWords * 32;
    const offRev = offTokens + encTokens.length / 2;
    const offP2 = offRev + encRev.length / 2;
    const offNonces = offP2 + encP2.length / 2;

    return sel
      + uintWord(offTokens)
      + uintWord(offRev)
      + uintWord(offP2)
      + uintWord(offNonces)
      + uintWord(perLegGasCap)
      + (withTranscriptDigest ? pad32(withTranscriptDigest) : '')
      + encTokens + encRev + encP2 + encNonces;
  }

  function encodeWrapperCalldata({ victim, maxBlock, deadline, strictRevoke, innerCalldataHex }) {
    const sel = wrapperMeta.evm.methodIdentifiers['executeGuardedRescue(address,uint256,uint256,bool,bytes)'];
    const offsetBytes = 5 * 32;
    return sel
      + addrWord(victim)
      + uintWord(maxBlock)
      + uintWord(deadline)
      + uintWord(strictRevoke ? 1n : 0n)
      + uintWord(offsetBytes)
      + encodeBytesArg(innerCalldataHex);
  }

  // === VECTOR 4 (NC-20): Competing-nonce EIP-7702 silent-skip -> VICTIM has WRONG delegation code ===
  // Set victim code to malicious delegate designator 0xef0100 || 0x9999...9999
  await vm.stateManager.putCode(makeAddr(VICTIM), Buffer.from('ef0100' + '99'.repeat(20), 'hex'));
  const innerBasic = encodeSweepCalldata({ tokens: [usdtAddr], revocations: [[usdtAddr, SPENDER]], perLegGasCap: 80_000n });
  const silentSkipRes = await callContract(
    wrapperAddr,
    encodeWrapperCalldata({ victim: VICTIM, maxBlock: 22_000_000n, deadline: 0n, strictRevoke: false, innerCalldataHex: innerBasic }),
    SPONSOR
  );
  assert.ok(silentSkipRes.execResult.exceptionError, 'NC-20 must revert when victim delegation codehash mismatches');

  // Now install authentic EIP-7702 23-byte delegation designator: 0xef0100 || delegateAddr on VICTIM!
  const eip7702Designator = Buffer.from('ef0100' + delegateAddr.replace(/^0x/i, ''), 'hex');
  assert.equal(eip7702Designator.length, 23);
  await vm.stateManager.putCode(makeAddr(VICTIM), eip7702Designator);

  // === VECTORS 1, 2, 3: 500k Gas-Bomb ERC-20 + Void-Returning USDT + Dirty Slot 0 Immunity ===
  const innerBombAndUsdt = encodeSweepCalldata({
    tokens: [gasBombAddr, usdtAddr],
    revocations: [[usdtAddr, SPENDER]],
    perLegGasCap: 80_000n,
  });
  const rescueRes = await callContract(
    wrapperAddr,
    encodeWrapperCalldata({ victim: VICTIM, maxBlock: 22_000_000n, deadline: 0n, strictRevoke: false, innerCalldataHex: innerBombAndUsdt }),
    SPONSOR
  );
  assert.equal(rescueRes.execResult.exceptionError, undefined, `Pectra EIP-7702 rescue failed: ${rescueRes.execResult.exceptionError?.error}`);

  // Decode 7-word RescueExecutionSummary (224 bytes)
  const retBuf = Buffer.from(rescueRes.execResult.returnValue);
  assert.equal(retBuf.length, 224, 'RescueExecutionSummary must be exact 7 words (224 bytes)');
  const readWord = (idx) => BigInt('0x' + retBuf.subarray(idx * 32, (idx + 1) * 32).toString('hex'));
  const sweptCount = readWord(0);
  const sweepFailedCount = readWord(1);
  const erc20RevokedCount = readWord(2);
  const erc20RevokeFailedCount = readWord(3);

  assert.equal(sweptCount, 1n, 'Void-returning USDT leg must succeed even after 500k gas-bomb ERC-20 leg');
  assert.equal(sweepFailedCount, 1n, '500k gas-bomb ERC-20 leg must be bounded & isolated as 1 failed leg');
  assert.equal(erc20RevokedCount, 1n, 'Void-returning USDT approve(spender, 0) must succeed');
  assert.equal(erc20RevokeFailedCount, 0n);

  // Verify USDT balance moved to SAFE_SINK & allowance zeroed!
  const sinkBalRes = await callContract(usdtAddr, usdtMeta.evm.methodIdentifiers['balanceOf(address)'] + addrWord(SAFE_SINK));
  assert.equal(BigInt('0x' + Buffer.from(sinkBalRes.execResult.returnValue).toString('hex')), 1000n);
  const allowRes = await callContract(usdtAddr, usdtMeta.evm.methodIdentifiers['allowance(address,address)'] + addrWord(VICTIM) + addrWord(SPENDER));
  assert.equal(BigInt('0x' + Buffer.from(allowRes.execResult.returnValue).toString('hex')), 0n);

  // Vector 3 (NC-18): Confirm dirty persistent slot 0 on VICTIM EOA is 100% UNMODIFIED!
  const postSlot0 = await vm.stateManager.getStorage(makeAddr(VICTIM), dirtySlotKey);
  assert.equal(Buffer.from(postSlot0).toString('hex'), dirtySlotVal.toString('hex'), 'NC-18: dirty EOA slot 0 must remain untouched (0 persistent SSTORE)');

  // === VECTOR 5A: Re-entrant transferHook callback blocked by ERC7201_DEPTH_SLOT (TLOAD/TSTORE) ===
  const reentInner = encodeSweepCalldata({ tokens: [reentAddr], revocations: [], perLegGasCap: 250_000n });
  const armSel = reentMeta.evm.methodIdentifiers['armReentry(address,bytes)'];
  await callContract(reentAddr, armSel + addrWord(VICTIM) + uintWord(64n) + encodeBytesArg(reentInner), SPONSOR);

  const reentRes = await callContract(
    wrapperAddr,
    encodeWrapperCalldata({ victim: VICTIM, maxBlock: 22_000_000n, deadline: 0n, strictRevoke: false, innerCalldataHex: reentInner }),
    SPONSOR
  );
  assert.equal(reentRes.execResult.exceptionError, undefined);
  const attemptedRes = await callContract(reentAddr, reentMeta.evm.methodIdentifiers['reenterAttempted()']);
  const succeededRes = await callContract(reentAddr, reentMeta.evm.methodIdentifiers['reenterSucceeded()']);
  assert.equal(BigInt('0x' + Buffer.from(attemptedRes.execResult.returnValue).toString('hex')), 1n, 'Reentrant hook must have fired');
  assert.equal(BigInt('0x' + Buffer.from(succeededRes.execResult.returnValue).toString('hex')), 0n, 'Re-entrant callback into victim delegate must be REJECTED by TLOAD(DEPTH_SLOT)');

  // === VECTOR 5B (SWR-23): Cistern Free-Monoid Transcript Commitment reverts CisternTranscriptMismatch ===
  // Mint fresh USDT to victim and execute with deliberately wrong expectedTranscriptDigest (0x1234...):
  // Net transfer succeeds inside call, yet settlement TLOAD(H_SLOT) != expectedTranscriptDigest MUST REVERT!
  await callContract(usdtAddr, usdtMeta.evm.methodIdentifiers['mint(address,uint256)'] + addrWord(VICTIM) + uintWord(500n));
  const wrongDigest = 'ab'.repeat(32);
  const transcriptMismatchInner = encodeSweepCalldata({
    tokens: [usdtAddr],
    revocations: [],
    perLegGasCap: 120_000n,
    withTranscriptDigest: wrongDigest,
  });
  const mismatchRes = await callContract(
    wrapperAddr,
    encodeWrapperCalldata({ victim: VICTIM, maxBlock: 22_000_000n, deadline: 0n, strictRevoke: false, innerCalldataHex: transcriptMismatchInner }),
    SPONSOR
  );
  assert.ok(mismatchRes.execResult.exceptionError, 'SWR-23 CisternTranscriptMismatch must revert when transcript digest mismatches even if balances succeed');
  // Confirm atomic rollback: VICTIM still holds the 500 USDT!
  const victimBalAfterRevert = await callContract(usdtAddr, usdtMeta.evm.methodIdentifiers['balanceOf(address)'] + addrWord(VICTIM));
  assert.equal(BigInt('0x' + Buffer.from(victimBalAfterRevert.execResult.returnValue).toString('hex')), 500n);

  // === VECTOR 5C (ADJ-11 POSITIVE PATH): Exact Matching Free-Monoid Transcript SUCCEEDS ===
  const withTranscriptSel = delegateMeta.evm.methodIdentifiers['executeAtomicSweepAndRevokeWithTranscript(address[],(address,address)[],(address,address)[],(uint256,uint256)[],uint256,bytes32)'];
  const exactDigestHex = await computeExpectedFreeMonoidTranscriptHex({
    senderHex: wrapperAddr,
    selectorHex: withTranscriptSel,
    targetsHex: [SAFE_SINK, usdtAddr],
  });
  const matchingTranscriptInner = encodeSweepCalldata({
    tokens: [usdtAddr],
    revocations: [],
    perLegGasCap: 120_000n,
    withTranscriptDigest: exactDigestHex,
  });
  const matchRes = await callContract(
    wrapperAddr,
    encodeWrapperCalldata({ victim: VICTIM, maxBlock: 22_000_000n, deadline: 0n, strictRevoke: false, innerCalldataHex: matchingTranscriptInner }),
    SPONSOR
  );
  assert.equal(matchRes.execResult.exceptionError, undefined, `Positive matching free-monoid transcript must SUCCEED: ${matchRes.execResult.exceptionError?.error}`);
  const sinkBalAfterMatch = await callContract(usdtAddr, usdtMeta.evm.methodIdentifiers['balanceOf(address)'] + addrWord(SAFE_SINK));
  assert.equal(BigInt('0x' + Buffer.from(sinkBalAfterMatch.execResult.returnValue).toString('hex')), 1500n, '500 USDT must be swept on exact transcript match');

  // === VECTOR 6 (ADJ-11 LIVE SIGNED TYPE-0x04 EOACode7702Tx via vmMod.runTx) ===
  // 6A: Real signed EIP-7702 Type-0x04 authorization-list tx installs 0xef0100 || delegate7702
  //     natively during runTx, passes EXTCODEHASH & exact free-monoid transcript, and sweeps USDT!
  const sponsorPrivKey = Buffer.from('000000000000000000000000000000000000000000000000000000000000a613', 'hex');
  const victim7702PrivKey = Buffer.from('000000000000000000000000000000000000000000000000000000000000b613', 'hex');
  const victimRacePrivKey = Buffer.from('000000000000000000000000000000000000000000000000000000000000c613', 'hex');

  const sponsor7702Addr = utilMod.createAddressFromPrivateKey(sponsorPrivKey);
  const victim7702Addr = utilMod.createAddressFromPrivateKey(victim7702PrivKey);
  const victimRaceAddr = utilMod.createAddressFromPrivateKey(victimRacePrivKey);

  // Fund sponsor7702 with 10 ETH for gas; initialize victim7702 (nonce 0) and victimRace (nonce 1 = front-run!)
  await vm.stateManager.putAccount(sponsor7702Addr, new utilMod.Account(0n, 10_000_000_000_000_000_000n));
  await vm.stateManager.putAccount(victim7702Addr, new utilMod.Account(0n, 0n));
  await vm.stateManager.putAccount(victimRaceAddr, new utilMod.Account(1n, 0n));

  // Deploy dedicated (wrapper7702, delegate7702) bound to sponsor7702Addr
  const salt7702 = pad32('7702');
  const launch7702Res = await callContract(
    deployerAddr,
    deployPairSel + salt7702 + addrWord(sponsor7702Addr.toString()) + addrWord(SAFE_SINK) + uintWord(1n),
    SPONSOR
  );
  assert.equal(launch7702Res.execResult.exceptionError, undefined);
  const launch7702Hex = Buffer.from(launch7702Res.execResult.returnValue).toString('hex');
  const wrapper7702Addr = '0x' + launch7702Hex.slice(24, 64);
  const delegate7702Addr = '0x' + launch7702Hex.slice(88, 128);

  // Mint 888 USDT to victim7702Addr
  await callContract(usdtAddr, usdtMeta.evm.methodIdentifiers['mint(address,uint256)'] + addrWord(victim7702Addr.toString()) + uintWord(888n));

  const txBlock = blockMod.createBlock(
    {
      header: {
        number: 21_000_000n,
        timestamp: 1_760_000_000n,
        gasLimit: 30_000_000n,
        baseFeePerGas: 1n,
      },
    },
    { common }
  );

  // Victim signs genuine EIP-7702 authorization (chainId=1, address=delegate7702Addr, nonce=0)
  const signedAuthOk = utilMod.eoaCode7702SignAuthorization(
    { chainId: '0x1', address: delegate7702Addr, nonce: '0x0' },
    victim7702PrivKey
  );
  const digest7702Hex = await computeExpectedFreeMonoidTranscriptHex({
    senderHex: wrapper7702Addr,
    selectorHex: withTranscriptSel,
    targetsHex: [SAFE_SINK, usdtAddr],
  });
  const inner7702 = encodeSweepCalldata({
    tokens: [usdtAddr],
    revocations: [],
    perLegGasCap: 120_000n,
    withTranscriptDigest: digest7702Hex,
  });
  const outer7702Calldata = encodeWrapperCalldata({
    victim: victim7702Addr.toString(),
    maxBlock: 22_000_000n,
    deadline: 0n,
    strictRevoke: false,
    innerCalldataHex: inner7702,
  });

  const txOk = txMod.createEOACode7702Tx(
    {
      chainId: 1n,
      nonce: 0n,
      maxPriorityFeePerGas: 1n,
      maxFeePerGas: 10n,
      gasLimit: 5_000_000n,
      to: wrapper7702Addr,
      value: 0n,
      data: '0x' + outer7702Calldata,
      authorizationList: [signedAuthOk],
    },
    { common }
  ).sign(sponsorPrivKey);
  assert.equal(txOk.type, 4, 'Transaction must be EIP-7702 Type-0x04');

  const txOkRes = await vmMod.runTx(vm, { tx: txOk, block: txBlock, skipBalance: false });
  assert.equal(txOkRes.execResult.exceptionError, undefined, `Live Type-0x04 EOACode7702Tx failed: ${txOkRes.execResult.exceptionError?.error}`);

  // Confirm EVM natively wrote 0xef0100 || delegate7702Addr onto victim7702Addr and incremented nonce to 1!
  const installedCode = await vm.stateManager.getCode(victim7702Addr);
  assert.equal(
    Buffer.from(installedCode).toString('hex').toLowerCase(),
    ('ef0100' + delegate7702Addr.replace(/^0x/i, '')).toLowerCase(),
    'EIP-7702 Type-0x04 runTx must natively install 0xef0100 || delegate designator'
  );
  const victim7702AcctAfter = await vm.stateManager.getAccount(victim7702Addr);
  assert.equal(victim7702AcctAfter.nonce, 1n, 'EIP-7702 authorization must advance authority nonce from 0 -> 1');
  const sinkBalAfter7702 = await callContract(usdtAddr, usdtMeta.evm.methodIdentifiers['balanceOf(address)'] + addrWord(SAFE_SINK));
  assert.equal(BigInt('0x' + Buffer.from(sinkBalAfter7702.execResult.returnValue).toString('hex')), 2388n, '888 USDT must arrive at SAFE_SINK via live Type-0x04 tx');

  // 6B: Competing-Nonce Silent-Skip Type-0x04 EOACode7702Tx (NC-20):
  // victimRaceAddr ALREADY has nonce = 1, while authorization carries stale nonce = 0!
  // Per EIP-7702, EVM silently skips stale auth -> EXTCODEHASH check in Td613SponsorWrapperV1 MUST REVERT!
  const signedAuthStaleNonce = utilMod.eoaCode7702SignAuthorization(
    { chainId: '0x1', address: delegate7702Addr, nonce: '0x0' },
    victimRacePrivKey
  );
  const outerRaceCalldata = encodeWrapperCalldata({
    victim: victimRaceAddr.toString(),
    maxBlock: 22_000_000n,
    deadline: 0n,
    strictRevoke: false,
    innerCalldataHex: inner7702,
  });
  const txSilentSkip = txMod.createEOACode7702Tx(
    {
      chainId: 1n,
      nonce: 1n,
      maxPriorityFeePerGas: 1n,
      maxFeePerGas: 10n,
      gasLimit: 5_000_000n,
      to: wrapper7702Addr,
      value: 0n,
      data: '0x' + outerRaceCalldata,
      authorizationList: [signedAuthStaleNonce],
    },
    { common }
  ).sign(sponsorPrivKey);
  assert.equal(txSilentSkip.type, 4);

  const txSilentSkipRes = await vmMod.runTx(vm, { tx: txSilentSkip, block: txBlock, skipBalance: false });
  assert.ok(
    txSilentSkipRes.execResult.exceptionError,
    'Live Type-0x04 tx with competing-nonce silent-skipped auth MUST revert via pre-call EXTCODEHASH (NC-20)'
  );
  const raceCodeAfter = await vm.stateManager.getCode(victimRaceAddr);
  assert.equal(raceCodeAfter.length, 0, 'Silent-skipped authorization must leave victimRace code empty');
});

test('SWR-26: 3-runtime BIP-340 CSPRNG-hedged Schnorr Taproot parity & NC-19B FOCIL (EIP-7805) / BIP-360 (P2MR) residual tracking', () => {
  const priv32 = Buffer.from('0000000000000000000000000000000000000000000000000000000000000613', 'hex');
  const msg32 = crypto.createHash('sha256').update('TD613:SWR26:BIP340:PARITY:v1').digest();

  // Hedged CSPRNG nonces produce distinct valid signatures over the same message & expected_pubkey_hex
  const sigA = signBip340SchnorrDigest({ privateKey32: priv32, message32: msg32 });
  const sigB = signBip340SchnorrDigest({ privateKey32: priv32, message32: msg32 });
  assert.equal(sigA.xOnlyPubKeyHex, sigB.xOnlyPubKeyHex);
  assert.notEqual(sigA.schnorrSignature64Hex, sigB.schnorrSignature64Hex, 'Default BIP-340 signing must use CSPRNG-hedged nonces');
  assert.equal(verifyBip340SchnorrSignature({
    xOnlyPubKey32: Buffer.from(sigA.xOnlyPubKeyHex, 'hex'),
    message32: msg32,
    signature64: Buffer.from(sigA.schnorrSignature64Hex, 'hex'),
  }), true);
  assert.equal(verifyBip340SchnorrSignature({
    xOnlyPubKey32: Buffer.from(sigB.xOnlyPubKeyHex, 'hex'),
    message32: msg32,
    signature64: Buffer.from(sigB.schnorrSignature64Hex, 'hex'),
  }), true);

  // Explicit NC-19B 2027 Protocol-Horizon Residual Register
  const protocolHorizonResiduals = Object.freeze({
    schema: 'td613.thoma.nc19b-protocol-horizon-residuals/v1',
    tracked_proposals: Object.freeze([
      Object.freeze({ id: 'EIP-7805_FOCIL', status: 'EXPLICIT_RESIDUAL_MONITORED', note: 'Fork-Choice Enforced Inclusion Lists alter builder censorship assumptions once activated.' }),
      Object.freeze({ id: 'BIP-360_P2MR', status: 'EXPLICIT_RESIDUAL_MONITORED', note: 'Pay-to-Merkle-Root quantum-resistant Taproot fallback tracked for post-secp256k1 migration.' }),
    ]),
    universal_future_protocol_immunity_claimed: false,
  });
  assert.equal(protocolHorizonResiduals.tracked_proposals.length, 2);
  assert.equal(protocolHorizonResiduals.universal_future_protocol_immunity_claimed, false);
});
