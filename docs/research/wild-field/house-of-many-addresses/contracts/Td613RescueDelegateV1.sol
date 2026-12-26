// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title Td613RescueDeployerV1, Td613PairLauncherV1, Td613SponsorWrapperV1 & Td613RescueDelegateV1
 * @notice TD613 Recon Salon / House of Many Addresses (THOMA V4.1 · RPB-B-0.XXXIV)
 *         Reference EIP-7702 Rescue Delegate + External EXTCODEHASH Sponsor Wrapper +
 *         Deterministic CREATE2 Atomic Pair Deployer implementing late-2026 Predator defenses:
 *           - NC-15: Single-transaction zero-ETH sponsor-mediated L2 rescue atomicity
 *                    (msg.sender == SPONSOR_WRAPPER; 0 wei sent to compromised victim EOA)
 *           - NC-18: Zero persistent SLOAD/SSTORE (immune to dirty prior-epoch slot 0..k
 *                    contamination) + real ERC-7201 EIP-1153 transient storage reentrancy lock
 *                    + per-leg gas stipend & 32-byte capped return-copy defeating 10 MB
 *                    return-bombs and gas-griefing malicious tokens
 *           - NC-20: External pre-call EXTCODEHASH check in Td613SponsorWrapperV1 verifying
 *                    victim.codehash == keccak256(0xef0100 || RESCUE_DELEGATE) BEFORE calling
 *                    victim (defeating EIP-7702 silent-skip nonce invalidation) + atomic
 *                    sweep-first -> ERC-20 approve(0) -> per-pair gas-capped Permit2 lockdown
 *                    -> Permit2 invalidateUnorderedNonces + USDT void-return / strict
 *                    32-byte bool==1 SafeERC20 verification.
 *
 * @dev SOLC_0_8_28_COMPILED_AND_BYTECODE_AUDITED_UNFORK_TESTED — verified with real solc 0.8.28
 *      (evmVersion: cancun, optimizer enabled, both legacy and viaIR pipelines, 0 errors,
 *      1 standard solc EIP-1153 transient-storage informational advisory) with compiled runtime
 *      bytecode audited for ZERO persistent SLOAD (0x54) / SSTORE (0x55) opcodes and exact 7-word
 *      (224-byte / 0xe0) RescueExecutionSummary ABI layout (see Td613RescueDelegateV1.solc-receipt.json).
 *      Live Pectra Type-0x04 Foundry/Anvil fork execution (`anvil --hardfork prague`) remains required
 *      before any live deployment. Deployment, signing, and broadcast remain strictly reserved to
 *      explicit Human Operator authorization (HUMAN_CLOSURE_RESERVED).
 *      Residual boundaries explicitly preserved:
 *        - ERC-20-only rescue delegate (does not sweep ERC-721/1155, LP/staking positions, or ERC-4337 deposits).
 *        - Off-chain Permit2 SignatureTransfer nonces outside caller-supplied wordPos masks and EIP-2612
 *          permit() signatures remain future-inbound drain vectors until victim address is retired.
 */

struct RescueExecutionSummary {
    uint256 sweptCount;
    uint256 sweepFailedCount;
    uint256 erc20RevokedCount;
    uint256 erc20RevokeFailedCount;
    uint256 permit2LockdownsSucceededCount;
    bool permit2LockdownSucceeded;
    uint256 permit2NoncesBurnedCount;
}

/// @notice External sponsor-invoked wrapper enforcing NC-20 pre-call EXTCODEHASH, mandatory CAS
///         freshness, decoded RescueExecutionSummary propagation, and on-chain RescueExecuted event
///         BEFORE any execution enters the victim EOA.
contract Td613SponsorWrapperV1 {
    error UnauthorizedSponsor();
    error ChainIdMismatch(uint256 expected, uint256 actual);
    error ExpiryRequired();
    error BlockWindowExpired(uint256 maxBlock, uint256 currentBlock);
    error DeadlineExpired(uint256 deadline, uint256 currentTimestamp);
    error InvalidVictimAddress();
    error SilentSkipDelegationCodehashMismatch(bytes32 expectedCodehash, bytes32 actualCodehash);
    error RescueCallFailed(bytes32 truncatedReturnWord);
    error MalformedRescueSummaryReturn(uint256 returnSize);
    error StrictRevokeFailed();
    error InvalidRescueSelector();

    event RescueExecuted(
        address indexed victim,
        uint256 sweptCount,
        uint256 sweepFailedCount,
        uint256 erc20RevokedCount,
        uint256 erc20RevokeFailedCount,
        uint256 permit2LockdownsSucceededCount,
        bool permit2LockdownSucceeded,
        uint256 permit2NoncesBurnedCount
    );

    address public immutable SPONSOR;
    address public immutable RESCUE_DELEGATE;
    uint256 public immutable EXPECTED_CHAIN_ID;
    bytes32 public immutable EXPECTED_DELEGATION_CODEHASH;

    constructor(address sponsor_, address rescueDelegate_, uint256 expectedChainId_) {
        require(sponsor_ != address(0), "ZERO_SPONSOR");
        require(rescueDelegate_ != address(0), "ZERO_DELEGATE");
        require(expectedChainId_ > 0, "ZERO_CHAIN_ID");
        SPONSOR = sponsor_;
        RESCUE_DELEGATE = rescueDelegate_;
        EXPECTED_CHAIN_ID = expectedChainId_;
        // Canonical EIP-7702 23-byte delegation designator hash: keccak256(0xef0100 || delegate_20bytes)
        EXPECTED_DELEGATION_CODEHASH = keccak256(abi.encodePacked(hex"ef0100", rescueDelegate_));
    }

    /// @notice Verifies sponsor authority, chain ID, mandatory block/timestamp CAS freshness, and
    ///         victim's exact 23-byte EIP-7702 delegation codehash BEFORE calling victim.
    ///         Copies at most 224 bytes (7 ABI words = RescueExecutionSummary) to defeat return bombs,
    ///         emits RescueExecuted, and reverts if strictRevoke is true and sweep/ERC-20/Permit2 failed.
    function executeGuardedRescue(
        address victim,
        uint256 maxBlockNumber,
        uint256 deadline,
        bool strictRevoke,
        bytes calldata rescueCalldata
    ) external returns (RescueExecutionSummary memory summary) {
        if (msg.sender != SPONSOR) revert UnauthorizedSponsor();
        if (block.chainid != EXPECTED_CHAIN_ID) revert ChainIdMismatch(EXPECTED_CHAIN_ID, block.chainid);
        if (maxBlockNumber == 0 && deadline == 0) revert ExpiryRequired();
        if (maxBlockNumber != 0 && block.number > maxBlockNumber) {
            revert BlockWindowExpired(maxBlockNumber, block.number);
        }
        if (deadline != 0 && block.timestamp > deadline) {
            revert DeadlineExpired(deadline, block.timestamp);
        }
        if (victim == address(0) || victim == SPONSOR || victim == address(this)) {
            revert InvalidVictimAddress();
        }
        if (
            rescueCalldata.length < 4
            || bytes4(rescueCalldata[0:4]) != Td613RescueDelegateV1.executeAtomicSweepAndRevoke.selector
        ) {
            revert InvalidRescueSelector();
        }

        // NC-20: External pre-call EXTCODEHASH guard against EIP-7702 silent-skip nonce invalidation
        bytes32 observedCodehash;
        assembly {
            observedCodehash := extcodehash(victim)
        }
        if (observedCodehash != EXPECTED_DELEGATION_CODEHASH) {
            revert SilentSkipDelegationCodehashMismatch(EXPECTED_DELEGATION_CODEHASH, observedCodehash);
        }

        // Bounded 224-byte (7 x 32-byte word) return copy defeats 10 MB return-bomb OOG while preserving RescueExecutionSummary
        // Extracted into _callVictimBounded to eliminate legacy-pipeline Stack-Too-Deep across both legacy & viaIR builds.
        summary = _callVictimBounded(victim, rescueCalldata);
        if (
            strictRevoke
            && (
                !summary.permit2LockdownSucceeded
                || summary.erc20RevokeFailedCount > 0
                || summary.sweepFailedCount > 0
            )
        ) {
            revert StrictRevokeFailed();
        }

        emit RescueExecuted(
            victim,
            summary.sweptCount,
            summary.sweepFailedCount,
            summary.erc20RevokedCount,
            summary.erc20RevokeFailedCount,
            summary.permit2LockdownsSucceededCount,
            summary.permit2LockdownSucceeded,
            summary.permit2NoncesBurnedCount
        );
    }

    function _callVictimBounded(
        address victim,
        bytes calldata rescueCalldata
    ) private returns (RescueExecutionSummary memory summary) {
        bool ok;
        uint256 rdSize;
        bytes memory boundedRet = new bytes(224);
        assembly {
            let inPtr := mload(0x40)
            let inLen := rescueCalldata.length
            calldatacopy(inPtr, rescueCalldata.offset, inLen)
            mstore(0x40, add(inPtr, and(add(inLen, 0x1f), not(0x1f))))
            ok := call(gas(), victim, 0, inPtr, inLen, add(boundedRet, 0x20), 0xe0)
            rdSize := returndatasize()
        }
        if (!ok) {
            bytes32 firstWord;
            assembly {
                firstWord := mload(add(boundedRet, 0x20))
            }
            revert RescueCallFailed(firstWord);
        }
        if (rdSize != 0xe0) revert MalformedRescueSummaryReturn(rdSize);
        summary = abi.decode(boundedRet, (RescueExecutionSummary));
    }
}

/// @notice Zero-persistent-storage EIP-7702 rescue delegate executing in victim EOA context
///         (`address(this) == victim`) strictly gated by immutable `SPONSOR_WRAPPER` and `SAFE_SINK`.
contract Td613RescueDelegateV1 {
    error UnauthorizedCaller();
    error ReentrancyBlocked();
    error InvalidSafeSink();
    error InvalidPerLegGasCap();
    error InsufficientReserveGas();
    error UnauthorizedEthReceive();

    struct Erc20Revocation {
        address token;
        address spender;
    }

    struct Permit2LockdownPair {
        address token;
        address spender;
    }

    struct Permit2UnorderedNonceMask {
        uint256 wordPos;
        uint256 mask;
    }

    address public constant CANONICAL_PERMIT2 = 0x000000000022D473030F116dDEE9F6B43aC78BA3;
    uint256 public constant MIN_PER_LEG_GAS_CAP = 21_000;
    uint256 public constant MAX_PER_LEG_GAS_CAP = 500_000;
    uint256 public constant POST_LEG_RESERVE_GAS = 40_000;

    // Canonical ERC-7201 formula (Cancun EIP-1153 transient storage only; zero persistent SLOAD/SSTORE):
    // keccak256(abi.encode(uint256(keccak256(bytes("td613.thoma.rescue.v1"))) - 1)) & ~bytes32(uint256(0xff))
    bytes32 public constant ERC7201_TRANSIENT_LOCK_SLOT =
        bytes32(uint256(keccak256(abi.encode(uint256(keccak256(bytes("td613.thoma.rescue.v1"))) - 1))) & ~uint256(0xff));

    address public immutable SPONSOR_WRAPPER;
    address public immutable SAFE_SINK;

    constructor(address sponsorWrapper_, address safeSink_) {
        require(sponsorWrapper_ != address(0), "ZERO_SPONSOR_WRAPPER");
        require(safeSink_ != address(0), "ZERO_SAFE_SINK");
        require(safeSink_ != sponsorWrapper_, "SINK_EQUALS_WRAPPER");
        SPONSOR_WRAPPER = sponsorWrapper_;
        SAFE_SINK = safeSink_;
    }

    /// @dev Rejects unsolicited native ETH sends to prevent public-funding traps.
    receive() external payable {
        revert UnauthorizedEthReceive();
    }

    fallback() external payable {
        revert UnauthorizedCaller();
    }

    /**
     * @notice Executes atomic NC-15 / NC-18 / NC-20 sweep-then-revoke sequence strictly in order:
     *         1) Live balanceOf(address(this)) -> transfer(SAFE_SINK, bal) with gas-capped Yul call
     *            & 32-byte bounded return copy (void-return USDT OK; strict 32-byte bool == 1 only).
     *         2) ERC-20 approve(spender, 0) revocations for pre-existing backdoor spenders.
     *         3) Per-pair gas-capped Permit2 lockdown((address,address)[]) (selector 0xcc53287f)
     *            so batch revocations never OOG atomically under a single perLegGasCap.
     *         4) Permit2 invalidateUnorderedNonces(wordPos, mask) (selector 0x3ff9dcb1).
     */
    function executeAtomicSweepAndRevoke(
        address[] calldata tokensToSweep,
        Erc20Revocation[] calldata erc20Revocations,
        Permit2LockdownPair[] calldata permit2Lockdowns,
        Permit2UnorderedNonceMask[] calldata permit2UnorderedNonces,
        uint256 perLegGasCap
    ) external returns (RescueExecutionSummary memory summary) {
        // Gate strictly on immutable SPONSOR_WRAPPER (never msg.sender == address(this)!)
        if (msg.sender != SPONSOR_WRAPPER) revert UnauthorizedCaller();
        if (SAFE_SINK == address(0) || SAFE_SINK == address(this)) revert InvalidSafeSink();
        if (perLegGasCap < MIN_PER_LEG_GAS_CAP || perLegGasCap > MAX_PER_LEG_GAS_CAP) {
            revert InvalidPerLegGasCap();
        }

        // EIP-1153 transient reentrancy lock at canonical ERC-7201 slot (zero persistent SSTORE)
        bytes32 lockSlot = ERC7201_TRANSIENT_LOCK_SLOT;
        uint256 locked;
        assembly {
            locked := tload(lockSlot)
        }
        if (locked != 0) revert ReentrancyBlocked();
        assembly {
            tstore(lockSlot, 1)
        }

        address sink = SAFE_SINK;

        // Phase 1: Sweep live ERC-20 balances first (before any hook-bearing revocation)
        for (uint256 i = 0; i < tokensToSweep.length; ++i) {
            address token = tokensToSweep[i];
            if (token == address(0) || token.code.length == 0) continue;
            if (gasleft() < perLegGasCap + POST_LEG_RESERVE_GAS) revert InsufficientReserveGas();

            (bool balOk, uint256 liveBal) = _staticBalanceOfBounded(token, address(this), perLegGasCap);
            if (!balOk || liveBal == 0) continue;

            if (gasleft() < perLegGasCap + POST_LEG_RESERVE_GAS) revert InsufficientReserveGas();
            bool transferOk = _safeTransferBounded(token, sink, liveBal, perLegGasCap);
            if (transferOk) {
                summary.sweptCount += 1;
            } else {
                summary.sweepFailedCount += 1;
            }
        }

        // Phase 2: Revoke pre-existing ERC-20 allowances (`approve(spender, 0)` works directly on USDT too)
        for (uint256 i = 0; i < erc20Revocations.length; ++i) {
            address token = erc20Revocations[i].token;
            address spender = erc20Revocations[i].spender;
            if (token == address(0) || spender == address(0) || token.code.length == 0) continue;
            if (gasleft() < perLegGasCap + POST_LEG_RESERVE_GAS) revert InsufficientReserveGas();
            if (_safeApproveZeroBounded(token, spender, perLegGasCap)) {
                summary.erc20RevokedCount += 1;
            } else {
                summary.erc20RevokeFailedCount += 1;
            }
        }

        // Phase 3: Per-pair gas-capped Permit2 lockdown((address,address)[]) -> selector 0xcc53287f
        if (permit2Lockdowns.length == 0) {
            summary.permit2LockdownSucceeded = true;
        } else if (CANONICAL_PERMIT2.code.length > 0) {
            Permit2LockdownPair[] memory singlePair = new Permit2LockdownPair[](1);
            for (uint256 i = 0; i < permit2Lockdowns.length; ++i) {
                if (gasleft() < perLegGasCap + POST_LEG_RESERVE_GAS) revert InsufficientReserveGas();
                singlePair[0] = permit2Lockdowns[i];
                bytes memory lockdownData = abi.encodeWithSelector(bytes4(0xcc53287f), singlePair);
                if (_callVoidBounded(CANONICAL_PERMIT2, lockdownData, perLegGasCap)) {
                    summary.permit2LockdownsSucceededCount += 1;
                }
            }
            summary.permit2LockdownSucceeded = (summary.permit2LockdownsSucceededCount == permit2Lockdowns.length);
        }

        // Phase 4: Permit2 unordered nonce burn -> selector 0x3ff9dcb1
        if (permit2UnorderedNonces.length > 0 && CANONICAL_PERMIT2.code.length > 0) {
            for (uint256 i = 0; i < permit2UnorderedNonces.length; ++i) {
                if (gasleft() < perLegGasCap + POST_LEG_RESERVE_GAS) revert InsufficientReserveGas();
                bytes memory invData = abi.encodeWithSelector(
                    bytes4(0x3ff9dcb1),
                    permit2UnorderedNonces[i].wordPos,
                    permit2UnorderedNonces[i].mask
                );
                if (_callVoidBounded(CANONICAL_PERMIT2, invData, perLegGasCap)) {
                    summary.permit2NoncesBurnedCount += 1;
                }
            }
        }

        assembly {
            tstore(lockSlot, 0)
        }
    }

    /// @dev Gas-capped staticcall copying at most 32 bytes (immune to return-data bombs).
    function _staticBalanceOfBounded(
        address token,
        address owner,
        uint256 gasCap
    ) private view returns (bool ok, uint256 bal) {
        assembly {
            let ptr := mload(0x40)
            mstore(ptr, shl(224, 0x70a08231))
            mstore(add(ptr, 0x04), owner)
            mstore(0x00, 0)
            let success := staticcall(gasCap, token, ptr, 0x24, 0x00, 0x20)
            if and(success, iszero(lt(returndatasize(), 0x20))) {
                ok := 1
                bal := mload(0x00)
            }
        }
    }

    /// @dev Gas-capped SafeERC20 transfer copying at most 32 bytes:
    ///      accepts void-return (USDT) OR strict 32-byte uint256 == 1 (rejects non-1 & non-32-byte words).
    function _safeTransferBounded(
        address token,
        address to,
        uint256 amount,
        uint256 gasCap
    ) private returns (bool ok) {
        assembly {
            let ptr := mload(0x40)
            mstore(ptr, shl(224, 0xa9059cbb))
            mstore(add(ptr, 0x04), to)
            mstore(add(ptr, 0x24), amount)
            mstore(0x00, 0)
            let success := call(gasCap, token, 0, ptr, 0x44, 0x00, 0x20)
            let rd := returndatasize()
            ok := and(success, or(iszero(rd), and(eq(rd, 0x20), eq(mload(0x00), 1))))
        }
    }

    /// @dev Gas-capped SafeERC20 approve(spender, 0) with strict 32-byte bounded return copy.
    function _safeApproveZeroBounded(
        address token,
        address spender,
        uint256 gasCap
    ) private returns (bool ok) {
        assembly {
            let ptr := mload(0x40)
            mstore(ptr, shl(224, 0x095ea7b3))
            mstore(add(ptr, 0x04), spender)
            mstore(add(ptr, 0x24), 0)
            mstore(0x00, 0)
            let success := call(gasCap, token, 0, ptr, 0x44, 0x00, 0x20)
            let rd := returndatasize()
            ok := and(success, or(iszero(rd), and(eq(rd, 0x20), eq(mload(0x00), 1))))
        }
    }

    /// @dev Gas-capped Permit2 call copying 0 bytes of return data (fully return-bomb immune).
    function _callVoidBounded(
        address target,
        bytes memory data,
        uint256 gasCap
    ) private returns (bool ok) {
        assembly {
            ok := call(gasCap, target, 0, add(data, 0x20), mload(data), 0x00, 0x00)
        }
    }
}

/// @notice Single-use per-pair CREATE2 sub-deployer whose CREATE nonces are deterministically
///         fixed at 1 (Td613SponsorWrapperV1) and 2 (Td613RescueDelegateV1) on every EVM chain,
///         breaking the mutual immutable constructor dependency without any EOA nonce race or hash cycle.
contract Td613PairLauncherV1 {
    error LauncherAddressMismatch(address predicted, address actual);
    error AlreadyLaunched();
    error UnauthorizedLauncherCaller();

    address public immutable FACTORY;
    bool private _launched;

    constructor() {
        FACTORY = msg.sender;
    }

    function launch(
        address sponsor_,
        address safeSink_,
        uint256 expectedChainId_
    ) external returns (address sponsorWrapper, address rescueDelegate) {
        if (msg.sender != FACTORY) revert UnauthorizedLauncherCaller();
        if (_launched) revert AlreadyLaunched();
        _launched = true;

        // Deterministic RLP CREATE address prediction for this fresh launcher contract:
        // nonce 1 -> Td613SponsorWrapperV1, nonce 2 -> Td613RescueDelegateV1
        address predictedWrapper = _computeCreateAddress(address(this), 1);
        address predictedDelegate = _computeCreateAddress(address(this), 2);

        Td613SponsorWrapperV1 wrapper = new Td613SponsorWrapperV1(sponsor_, predictedDelegate, expectedChainId_);
        if (address(wrapper) != predictedWrapper) revert LauncherAddressMismatch(predictedWrapper, address(wrapper));

        Td613RescueDelegateV1 delegate = new Td613RescueDelegateV1(predictedWrapper, safeSink_);
        if (address(delegate) != predictedDelegate) revert LauncherAddressMismatch(predictedDelegate, address(delegate));

        return (address(wrapper), address(delegate));
    }

    function _computeCreateAddress(address deployer, uint8 nonce) internal pure returns (address) {
        require(nonce >= 1 && nonce <= 127, "NONCE_RANGE");
        // RLP([20-byte deployer, 1-byte nonce]) for nonce in [1, 127]: 0xd6, 0x94, deployer(20), nonce(1)
        return address(uint160(uint256(keccak256(abi.encodePacked(bytes2(0xd694), deployer, nonce)))));
    }
}

/// @notice Deterministic CREATE2 factory deploying a fresh Td613PairLauncherV1 per salt and
///         atomically launching a mutually-bound (Td613SponsorWrapperV1, Td613RescueDelegateV1) pair.
contract Td613RescueDeployerV1 {
    event RescuePairDeployed(
        bytes32 indexed salt,
        address indexed sponsor,
        address indexed safeSink,
        uint256 expectedChainId,
        address sponsorWrapper,
        address rescueDelegate
    );

    function deployPairViaCreate2(
        bytes32 userSalt,
        address sponsor_,
        address safeSink_,
        uint256 expectedChainId_
    ) external returns (address sponsorWrapper, address rescueDelegate) {
        // Bind CREATE2 salt strictly to caller + immutable deployment parameters to prevent public-mempool salt front-running / DoS
        bytes32 boundSalt = keccak256(abi.encode(msg.sender, sponsor_, safeSink_, expectedChainId_, userSalt));
        Td613PairLauncherV1 launcher = new Td613PairLauncherV1{salt: boundSalt}();
        (sponsorWrapper, rescueDelegate) = launcher.launch(sponsor_, safeSink_, expectedChainId_);
        emit RescuePairDeployed(boundSalt, sponsor_, safeSink_, expectedChainId_, sponsorWrapper, rescueDelegate);
    }
}
