// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title Td613SponsorWrapperV1 & Td613RescueDelegateV1
 * @notice TD613 Recon Salon / House of Many Addresses (THOMA V4.1 · RPB-B-0.XXXIV)
 *         Audited reference EIP-7702 Rescue Delegate + External EXTCODEHASH Sponsor Wrapper
 *         implementing late-2026 Predator defenses:
 *           - NC-15: Single-transaction zero-ETH sponsor-mediated L2 rescue atomicity
 *                    (msg.sender == SPONSOR_WRAPPER; 0 wei sent to compromised victim EOA)
 *           - NC-18: Zero persistent SLOAD/SSTORE (immune to dirty prior-epoch slot 0..k
 *                    contamination) + real ERC-7201 EIP-1153 transient storage reentrancy lock
 *                    + bounded per-leg gas stipend & 32-byte capped return-copy defeating
 *                    10 MB return-bomb and gas-griefing malicious tokens
 *           - NC-20: External pre-call EXTCODEHASH check in Td613SponsorWrapperV1 verifying
 *                    victim.codehash == keccak256(0xef0100 || RESCUE_DELEGATE) BEFORE calling
 *                    victim (defeating EIP-7702 silent-skip nonce invalidation) + atomic
 *                    sweep-first -> ERC-20 approve(0) -> Permit2 lockdown -> Permit2
 *                    invalidateUnorderedNonces revocation ordering + USDT void-return / strict
 *                    bool==1 SafeERC20 verification.
 *
 * @dev Reference engineering artifact — deployment, signing, and broadcast remain strictly
 *      reserved to explicit Human Operator authorization (HUMAN_CLOSURE_RESERVED).
 */

/// @notice External sponsor-invoked wrapper enforcing NC-20 pre-call EXTCODEHASH and CAS freshness
///         BEFORE any execution enters the victim EOA (because an internal check cannot run if
///         EIP-7702 silently skips a stale authorization tuple and leaves an old malicious delegate).
contract Td613SponsorWrapperV1 {
    error UnauthorizedSponsor();
    error ChainIdMismatch(uint256 expected, uint256 actual);
    error BlockWindowExpired(uint256 maxBlock, uint256 currentBlock);
    error DeadlineExpired(uint256 deadline, uint256 currentTimestamp);
    error InvalidVictimAddress();
    error SilentSkipDelegationCodehashMismatch(bytes32 expectedCodehash, bytes32 actualCodehash);
    error RescueCallFailed(bytes32 truncatedReturnWord);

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

    /// @notice Verifies sponsor authority, chain ID, block/timestamp CAS freshness, and victim's
    ///         exact 23-byte EIP-7702 delegation designator codehash BEFORE calling victim.
    function executeGuardedRescue(
        address victim,
        uint256 maxBlockNumber,
        uint256 deadline,
        bytes calldata rescueCalldata
    ) external {
        if (msg.sender != SPONSOR) revert UnauthorizedSponsor();
        if (block.chainid != EXPECTED_CHAIN_ID) revert ChainIdMismatch(EXPECTED_CHAIN_ID, block.chainid);
        if (maxBlockNumber != 0 && block.number > maxBlockNumber) {
            revert BlockWindowExpired(maxBlockNumber, block.number);
        }
        if (deadline != 0 && block.timestamp > deadline) {
            revert DeadlineExpired(deadline, block.timestamp);
        }
        if (victim == address(0) || victim == SPONSOR || victim == address(this)) {
            revert InvalidVictimAddress();
        }

        // NC-20: External pre-call EXTCODEHASH guard against EIP-7702 silent-skip nonce invalidation
        bytes32 observedCodehash;
        assembly {
            observedCodehash := extcodehash(victim)
        }
        if (observedCodehash != EXPECTED_DELEGATION_CODEHASH) {
            revert SilentSkipDelegationCodehashMismatch(EXPECTED_DELEGATION_CODEHASH, observedCodehash);
        }

        // Bounded 32-byte return copy prevents return-data OOG griefing even if victim fails
        bool ok;
        bytes32 firstReturnWord;
        assembly {
            let inPtr := mload(0x40)
            let inLen := rescueCalldata.length
            calldatacopy(inPtr, rescueCalldata.offset, inLen)
            mstore(0x00, 0)
            ok := call(gas(), victim, 0, inPtr, inLen, 0x00, 0x20)
            firstReturnWord := mload(0x00)
        }
        if (!ok) revert RescueCallFailed(firstReturnWord);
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

    struct RescueExecutionSummary {
        uint256 sweptCount;
        uint256 sweepFailedCount;
        uint256 erc20RevokedCount;
        bool permit2LockdownSucceeded;
        uint256 permit2NoncesBurnedCount;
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
     *            & 32-byte bounded return copy (void-return USDT OK; strict bool == 1 only).
     *         2) ERC-20 approve(spender, 0) revocations for pre-existing backdoor spenders.
     *         3) Permit2 lockdown((address,address)[]) (selector 0xcc53287f).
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
            }
        }

        // Phase 3: Permit2 batch lockdown((address,address)[]) -> selector 0xcc53287f
        if (permit2Lockdowns.length > 0 && CANONICAL_PERMIT2.code.length > 0) {
            if (gasleft() < perLegGasCap + POST_LEG_RESERVE_GAS) revert InsufficientReserveGas();
            bytes memory lockdownData = abi.encodeWithSelector(bytes4(0xcc53287f), permit2Lockdowns);
            summary.permit2LockdownSucceeded = _callVoidBounded(CANONICAL_PERMIT2, lockdownData, perLegGasCap);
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
    ///      accepts void-return (USDT) OR strict uint256 == 1 (rejects non-1 truthy words like 2).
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
            ok := and(success, or(iszero(rd), and(iszero(lt(rd, 0x20)), eq(mload(0x00), 1))))
        }
    }

    /// @dev Gas-capped SafeERC20 approve(spender, 0) with 32-byte bounded return copy.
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
            ok := and(success, or(iszero(rd), and(iszero(lt(rd, 0x20)), eq(mload(0x00), 1))))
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
