# TD613 · Recon Salon — House of Many Addresses (THOMA V3.4 Reconciled Operator Guide)

**Supersedes:** December Challenge No. 4 Handguide (V3.3 divergence) & V3.0 standalone calculator notes  
**Unified Branch:** `wild-field/house-of-many-addresses-v34-unified`  
**Standalone Offline Deliverable:** `~/Downloads/Recon_Salon_Standalone_V34_Reconciled.html`  
**Deliverable SHA-256:** `6c7bd3ed0253da4aa255cbcb02a2fc3819aaafc870843d7c9adde633bbdfb0a6`  
**Frozen Source Basis:** `9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0` (zero mutations across all 20 frozen files)

---

## 1. Choose Your Execution Runtime (3 Supported Launch Modes)

Every button, derivation path, forensic analyzer, and signing boundary in V3.4 operates over one shared `/local-api/*` contract across three runtimes:

1. **Direct Offline File (`file://` · `STANDALONE_FILE`) — Zero Server Required**
   - Double-click `~/Downloads/Recon_Salon_Standalone_V34_Reconciled.html` directly in Chromium, Chrome, Edge, or Brave.
   - All 14 multi-chain derivation profiles, `.td613vault` AES-256-GCM encryption/decryption, Campaign H (`R0–R33`) & Campaign I (`R34–R40` / Formulae 1–6) labs, and EVM/Solana transaction simulation + signing work immediately offline inside in-tab byte buffers (`BufferShim` + `node-crypto-shim.js`).
   - *Trade-off:* Public RPC calls execute directly from the browser (`fetch()`), so third-party RPC hosts with strict CORS headers require switching RPC endpoints or launching one of the loopback hosts below.

2. **Companion Localhost Python Host (`127.0.0.1` · `LOCAL_PYTHON_HOST`) — CORS-Free Loopback Proxy**
   - Inside **Room 5 (Bridge & Archive)** → **Operator Cryptographic Console**, click **Download Local Host (.py)** (decodes the base64-embedded `local-host-template.py` script directly from `<script id="td613-local-server">` into `recon_salon_local_host.py`).
   - Save `recon_salon_local_host.py` alongside `Recon_Salon_Standalone_V34_Reconciled.html` and run:
     ```bash
     python recon_salon_local_host.py --html Recon_Salon_Standalone_V34_Reconciled.html --port 8765
     ```
   - Open `http://127.0.0.1:8765/` and enter the one-time **Operator Secret** printed in your terminal (or configured via `TD613_RECON_SALON_ACCESS_SECRET`).
   - All browser RPC traffic routes through the SSRF-guarded `/local-api/public-rpc` loopback proxy (strictly blocking private, loopback, link-local, and cloud metadata IPs).

3. **Full OS-Process Isolated Node Bridge (`127.0.0.1` · `NODE_OS_DAEMON`) — Strongest Secret Isolation**
   - From the repository root (`c:\tawmi\vixen-redpen`), run:
     ```bash
     npm run recon:operator-local
     ```
   - Open the printed loopback URL (`http://127.0.0.1:6133/wild-field/recon-salon/`).
   - Click **Operator Login** in the top bar (or navigate to **Room 5 → Bridge & Archive → Operator Cryptographic Console**) and enter the one-time terminal Operator Secret.
   - Mnemonics, WIF keys, raw 64-hex keys, and BIP-39 passphrases stay strictly inside the separate OS-authenticated `daemon.mjs` RAM process via Named Pipe / mode-0600 UDS IPC and never enter browser tab memory.

---

## 2. Step-by-Step Challenge No. 4 Workflow (Room 5 Console ↔ Rooms 1–4)

### Tab 1 · Vault & Secret Entry (Bidirectional Guided ↔ Advanced)
- **Guided Seed Entry:** Paste your 12/24-word BIP-39 mnemonic, optional candidate BIP-39 passphrases (one per line; empty passphrase is always retained), optional case label, and entrant clues note, then click **Load Into Isolated RAM**. Input fields are wiped immediately upon submission.
- **Other Key Formats & Encrypted `.td613vault` (toggleable in place with `← Back to Guided Entry`):**
  - Import standalone Bitcoin WIF keys (`5...`, `K...`, `L...`, `c...`) or 64-hex raw secp256k1 private keys.
  - Export password-protected AES-256-GCM + `scrypt` `.td613vault` archives with granular selection checkboxes (`Include mnemonic`, `Include WIF`, `Include raw key`, `Include passphrases`, `Include findings & hint snapshot`). Snapshot-only `.td613vault` files restore findings without loading secrets (`session_restored: false`).

### Tab 2 · Address Matrix (All 14 Profiles + Default Indices `37, 613`)
Derive all standard, legacy, change-branch, and frontier Challenge-4 wallet paths at once, with `Select All (14)` and `+100` sequential offset pagination (`Show next 100 indices`) and no arbitrary 512-address hard cap:
- **Ethereum / EVM:**
  - `evm-bip44-standard` (`m/44'/60'/0'/0/i` — MetaMask, Rabby, Zerion, Exodus) & branch `1` support
  - `evm-ledger-live` (`m/44'/60'/i'/0/0`)
  - `evm-ledger-legacy` (`m/44'/60'/0'/i`)
- **Bitcoin & WIF:**
  - `btc-bip44-p2pkh` (`1...`), `btc-bip49-p2sh-p2wpkh` (`3...`), `btc-bip84-p2wpkh` (`bc1q...`), `btc-bip86-p2tr` (Taproot `bc1p...`), and `btc-electrum-legacy` / direct WIF (compressed + uncompressed)
- **Solana SLIP-0010 (plus canonical `$WIF`, `USDC`, and custom SPL ATAs):**
  - `sol-slip0010-standard` (`m/44'/501'/i'/0'` — Phantom / Solflare)
  - `sol-slip0010-trust` (`m/44'/501'/0'`)
  - `sol-slip0010-ledger-flat` (`m/44'/501'/i'`)
  - `sol-slip0010-coinbase` (`m/44'/501'/i'/0'/0'` — Coinbase Wallet)
  - `sol-slip0010-change-index` (`m/44'/501'/0'/0'/i'` — Phantom/Solflare change index)
  - `sol-slip0010-sollet-legacy` (`m/501'/i'/0'/0'` — deprecated Sollet root)

### Tab 3 · Discovery, Forensic Signals, Oracle Hint Log & Campaign H/I Lab
Switch cleanly back and forth between **Findings Summary** and **Networks, Contracts & ENS Tools**:
1. **Multi-Chain Challenge Discovery (`Start Multi-Chain Discovery` + `Pause` / `Resume`):**
   - Derives the matrix, harvests EVM native/ERC-20 balances across selected EVM RPCs, scans Bitcoin Esplora history (`COUNT_MATCHES` consistency check), scans Solana + SPL/Token-2022 accounts, and sweeps bounded block ranges via adaptive log splitting (`discoverApprovalHistory`).
   - Found ERC-20 `Approval` rows expose one-click actions: **Use this approval pair** (populates Tab 4) and **Inspect Contract (Order A)** (runs bytecode/proxy slot forensics).
2. **EVM Cascade & Transfer Signals:** Detects `Approve → TransferFrom` cascades, zero-address mint/burn transfers, and multi-hop transfers among derived addresses.
3. **Bitcoin nLockTime, RBF & Script Signals:** Surfaces non-zero `nLockTime` values (distinguishing block-height `< 500,000,000` vs. Unix timestamp), active BIP-125 RBF sequences (`< 0xfffffffe`), and non-standard input scripts.
4. **Structured Oracle & Entrant Hint Log (Cross-Room Interoperable):**
   - Record categorized hints (`PATH`, `PASSPHRASE`, `TIMING`, `CONTRACT`, `OTHER`).
   - **Pipe Hints → Room 4 Clues:** Appends structured hints straight into Room 4 **One-Button Reconstruction (`local-clue-workbench.js`)** without exposing secrets.
   - **Pipe Hints → Room 5 Oracle:** Feeds structured summaries straight into Room 5 **Reciprocal Exam & Counterparty Oracle**.
5. **Campaign H (`R0–R33`) & Campaign I Frontier Kernel (`R34–R40`, Formulae 1–6):**
   - Click **Run Controlled Cryptanalytic Witness (R0–R40)** to execute all deterministic WebCrypto SHA-256 + ECDSA P-256 controls (`CONTROLLED_EXPERIMENTAL_OBSERVATION` standing preserved).
   - Expand **Interactive Formulae 1–6 & R39 Discovery-Aware Ledger Lab** to test custom preimage universes (`F1`), collision bounds (`F2`), prior/posterior KL/JS divergence (`F3/F4`), fresh vs. claimed authority (`F5`), forbidden reachability (`F6`), and two-step attack-cost erosion (`R39`).
6. **Shareable Evidence & Synthesis Export:**
   - Preview exact redacted JSON (`td613.hma.shareable-evidence/v1`) or download `.json` / readable `.md`. Secrets (`mnemonic`, `wif`, `raw_private_key_hex`, `passphrases`, `clues_note`) and embedded RPC URL credentials are always `[REDACTED]`, while Oracle Hint Log entries are selectively includable.

### Tab 4 · Approval & Signer + Room 4 Ephemeral Chain Rehearsal
- **Guided ERC-20 Approval (`Execute configured approval`):** Simulates via `eth_call` + `eth_estimateGas`, checks chain ID & target contract bytecode, signs with your chosen derivation path, and **strictly stays in `SIGNED_DRY_RUN` unless the explicit broadcast confirmation box is checked**. Once broadcast, `Refresh transaction receipt` polls and validates block-bound post-state allowance.
- **Rehearse on Room 4 Ephemeral Local Chain:** One click pre-fills your allowance amount into **Room 4 (Lab Bench) → Executable Local Approval Chain** for risk-free rehearsal before mainnet signing.
- **Advanced Tx Builder & EIP-191 / Solana Signer:** Bidirectional toggle for raw EVM transaction signing, EIP-191 messages, and Ed25519 Solana message signing.

---

## 3. Clean Exit, Zeroization & Custody Reset

- Click **Exit & Reset** (top right) → **Verified Exit** at any time to:
  1. Advance custody generation, dropping any late async exports/probes;
  2. Call `terminateLocalBoundaries('VERIFIED_EXIT')`, awaiting daemon/tab/Python key buffer zeroization + cross-tab `BroadcastChannel` logout;
  3. Clear scoped Observatory DOM & input buffers while keeping unrelated TD613 apps isolated.
