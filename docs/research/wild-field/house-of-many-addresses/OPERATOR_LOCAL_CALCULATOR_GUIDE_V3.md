# TD613 · Recon Salon — The House of Many Addresses
## Operator Local Cryptographic Calculator & Live Chain Workbench (THOMA V4.1 Reconciled Reference)

**Unified Branch:** `wild-field/house-of-many-addresses-v34-unified` (supersedes `wild-field/house-of-many-addresses-v3-live-ops`; see [TD613 December Entrant Challenge No. 4's Handguide to Success.md](./TD613 December Entrant Challenge No. 4's Handguide to Success.md) and [TD613_THOMA_V4.1_Unified_Mathematical_and_Research_Kernel_Qualification.md](./TD613_THOMA_V4.1_Unified_Mathematical_and_Research_Kernel_Qualification.md))  
**Requirements:** Node 20.3+ and Python 3.10+ (when running the companion `LOCAL_PYTHON_HOST`)  
**Execution Surfaces:** (1) Offline Standalone `file://` (`STANDALONE_FILE`), (2) Companion Python Loopback Host (`LOCAL_PYTHON_HOST`), or (3) Strict loopback (`127.0.0.1`) Operator-Secret-Gated Node Bridge + Separate-Process OS-Authenticated Daemon (`NODE_OS_DAEMON` / `daemon.mjs`), supporting `--allow-loopback-rpc` and `--allow-private-rpc` lab flags  
**Zero external npm dependencies** · **Zero Web Storage secret persistence** · **Zero private-key export**

---

## 1. Launch Locally (One Command)

From the repository root:

```bash
# Option A: Use your Recon Salon Operator Secret (same secret as hosted Recon Salon)
# PowerShell:
$env:TD613_RECON_SALON_ACCESS_SECRET = "your-operator-secret"
npm run recon:operator-local

# Bash / macOS / Linux:
TD613_RECON_SALON_ACCESS_SECRET="your-operator-secret" npm run recon:operator-local

# Option B: Auto-generate a one-time ephemeral Operator Secret printed only to your local terminal
npm run recon:operator-local
```

Open your browser directly to:

```text
http://127.0.0.1:6133/wild-field/recon-salon/
```

Recon Salon automatically detects the strict `127.0.0.1` Operator Bridge and opens **The House of Many Addresses — Operator Cryptographic Console** inside **Room 5 (Bridge & Archive)** (also reachable directly via **Operator Login** in the top bar).

---

## 2. Four-Tab Operator Workflow

### Tab 1 · Keys & `.td613vault` (Isolated Daemon RAM)
1. Authenticate with your **Operator Secret** (`HttpOnly; SameSite=Strict` cookie + per-session CSRF token; foreign `Host`/`Origin` requests are rejected with HTTP 403 to defeat DNS rebinding and cross-tab CSRF).
2. Either:
   - **Load directly into RAM:** Enter a 12- or 24-word recovery phrase, optional clue-derived candidate passphrases (one per line; the empty passphrase is always tested too), optional Bitcoin WIF key (`5...` / `K...` / `L...`), optional raw 32-byte hex key, and puzzle clues. Browser input boxes scrub immediately on submit; secrets live strictly in the separate OS daemon process (`\\.\pipe\td613-hma-...` on Windows, `0o600` Unix Domain Socket on macOS/Linux).
   - **Or create/reopen a password-protected `.td613vault` file (`scrypt` + `AES-256-GCM`):** Click **Encrypt & Download .td613vault** to save an encrypted local document only you can unlock. Next time, drop that `.td613vault` file + password and click **Decrypt Vault & Restore** — in `NODE_OS_DAEMON` mode the daemon decrypts directly in RAM without returning plaintext words to the browser DOM (`SNAPSHOT_ONLY_VAULT` keeps an active daemon session zeroized when no phrase was stored in the vault).

### Tab 2 · Multi-Chain Derivation Matrix
Derive a deduplicated, provenance-tagged address matrix across:
- **EVM:** BIP-44 (`m/44'/60'/0'/0/i`), Ledger Live (`m/44'/60'/i'/0/0`), Ledger Legacy (`m/44'/60'/0'/i`), plus any custom paths
- **Bitcoin:** BIP-44 Legacy (`1...`), BIP-49 Nested SegWit (`3...`), BIP-84 Native SegWit (`bc1q...`), **BIP-86 Taproot (`bc1p...`)**, plus full WIF expansion (compressed & uncompressed P2PKH, P2SH-P2WPKH, P2WPKH, Taproot, and secp256k1-derived EVM EIP-55)
- **Solana:** All 6 SLIP-0010 variants (`sol-slip0010-standard` Phantom/Solflare `m/44'/501'/i'/0'`, `sol-slip0010-trust` Depth-3 `m/44'/501'/i'`, `sol-slip0010-change-index` Account/Index Depth-4 `m/44'/501'/account'/i'`, `sol-slip0010-coinbase` Coinbase Depth-5 `m/44'/501'/i'/0'/0'`, `sol-slip0010-phantom-depth5` Phantom Change-Sweep Depth-5 `m/44'/501'/0'/0'/i'`, and `sol-slip0010-sollet-legacy` `m/501'/i'/0'/0'`), **plus exact off-curve Associated Token Account (ATA) PDAs** for canonical **`$WIF` (`EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm`)**, `USDC`, `Token-2022`, and any custom SPL mint
- **High-Gap / Clue Indices:** Configurable sequential range plus sparse clue indices (default `37, 613`) and candidate passphrases

Click **Pipe All Addresses → Scanner** to send public addresses straight into Tab 3, or click **Use in Signer** on any EVM/Solana row to pre-fill Tab 4.

### Tab 3 · Blinded-Contract, ENS & Live Chain Scanner (Order A)
1. **Contract Bytecode, Proxy & Selector Inspector (Order A):** Inspect any contract BEFORE signing or interacting. Reads `eth_getCode`, resolves EIP-1967 (`impl`/`admin`/`beacon`), EIP-1822 UUPS, and EIP-1167 minimal clones, disassembles `PUSH4` selector dispatch tables, flags `TIMESTAMP` (`0x42`), `NUMBER` (`0x43`), `ORIGIN` (`0x32`), `DELEGATECALL` (`0xf4`), and `SELFDESTRUCT` (`0xff`), extracts embedded ASCII revert strings, and probes ERC-20 metadata.
2. **EIP-137 ENS Inspector:** Computes exact EIP-137 `namehash` and queries live ENS Registry owner, resolver, and current resolved address.
3. **Live Multi-Chain Harvester & Puzzle Synthesis:** Scans selected EVM networks (Ethereum, Base, Arbitrum, Optimism, Polygon, plus optional Custom EVM Chain ID & RPC) with optional `--allow-loopback-rpc` / `--allow-private-rpc` (or `TD613_ALLOW_LOOPBACK_RPC=1` / `TD613_ALLOW_PRIVATE_RPC=1`) flags, including **zero-balance-with-prior-activity** detection and ERC-20 `balanceOf`, toggleable Bitcoin Mempool Esplora, and toggleable Solana Mainnet RPC (SPL + Token-2022 + canonical `$WIF`). Correlates every active hit back to its exact derivation path and contract signals.

### Tab 4 · Simulate (`eth_call` & Solana `simulateTransaction`), Sign Locally & Broadcast
Three explicit stages:
1. **Step 1 · Simulate:** EVM `eth_call` + `eth_estimateGas` (decoding `Error(string)`, `Panic(uint256)`, or custom error selectors and auto-filling `chainId`, pending `nonce`, gas price, and estimated gas) and Solana base64 `simulateTransaction` RPC simulation.
2. **Step 2 · Sign Locally (RFC-6979 / Ed25519):** Signs EIP-1559 (Type-2) or Legacy EIP-155 (Type-0) transactions, EIP-191 personal messages, or Solana Ed25519 bytes inside isolated daemon RAM (`NODE_OS_DAEMON`) or volatile in-tab buffers (`STANDALONE_FILE` / `LOCAL_PYTHON_HOST`), verifying `expected_from` before returning `rawTransactionHex` and zeroizing ephemeral key buffers immediately.
3. **Step 3 · Controlled Broadcast (`eth_sendRawTransaction`):** Requires explicit operator checkbox confirmation (`operator_confirmed_broadcast: true`) before sending the signed raw transaction to the selected RPC.

---

## 3. Instant Zeroization & Teardown

- **Lock & Zeroize RAM** (`POST /local-api/session/lock`): Immediately zeroizes mnemonic, seed, passphrase, WIF, and raw-key buffers inside `daemon.mjs` and increments `custody_generation`.
- **Logout & Wipe** or **Recon Salon Verified Exit**: Invalidates the loopback operator cookie, clears browser DOM state, and zeroizes daemon RAM.
- **`Ctrl+C` in terminal**: Cleanly shuts down the loopback server and terminates the separate-process daemon.

---

## 4. Boundary Separation

- **Hosted `td613.com` builds** never receive live mnemonics, WIF keys, or private keys (protected by the hosted Operator Secret gate) while preserving V2 synthetic-only qualification guarantees (`TD613_SYNTHETIC_ONLY=1` or explicit `synthetic_only_v2` test flag in `daemon.mjs`, with THOMA V4.0 defaulting to live-operator mode strictly behind local operator-secret custody).
- **Offline `file://` (`Recon_Salon_Standalone_Local_V4.1.html`) and Companion Python Host (`LOCAL_PYTHON_HOST`)** execute all THOMA V4.0 workbench operations in volatile in-tab memory (`STANDALONE_FILE` / `LOCAL_PYTHON_HOST`) with zero server-side key storage; **Strongest OS-process isolation** unlocks when `daemon.mjs` is bootstrapped by `operator-localhost-bridge.mjs` over private stdin IPC after verifying the release manifest SHA-256 across all 9 boundary artifacts (`manifest.mjs`).
