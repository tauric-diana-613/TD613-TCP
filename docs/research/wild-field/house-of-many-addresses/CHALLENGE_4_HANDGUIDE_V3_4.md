# TD613 · Recon Salon — House of Many Addresses (THOMA V3.4 Reconciled Operator Guide)

**Supersedes:** December Challenge No. 4 Handguide (V3.3 divergence) & V3.0 standalone calculator notes  
**Unified Branch:** `wild-field/house-of-many-addresses-v34-unified`  
**Standalone Offline Deliverable:** `~/Downloads/Recon_Salon_Standalone_V34_Reconciled.html`  
**Deliverable SHA-256:** `2d8c55e2adb475536e6c2eba0dd9ffc2f2c480642a236a5827a4af128050268e`  
**Frozen Source Basis:** `9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0` (zero mutations across all 20 frozen files)

---

## 1. Choose Your Execution Runtime (3 Supported Launch Modes)

Every button, derivation path, forensic analyzer, and signing boundary in V3.4 operates over one shared `/local-api/*` contract across three runtimes:

1. **Direct Offline File (`file://` · `STANDALONE_FILE`) — Zero Server Required**
   - Double-click `~/Downloads/Recon_Salon_Standalone_V34_Reconciled.html` directly in Chromium, Chrome, Edge, or Brave.
   - All 13 multi-chain derivation profiles, `.td613vault` AES-256-GCM encryption/decryption, Campaign H (`R0–R33`) & Campaign I (`R34–R40` / Formulae 1–6) labs, EVM `eth_call` simulation + tx/EIP-191 signing, and Solana `simulateTransaction` (when an RPC is reachable) + Ed25519 signing work cleanly inside in-tab byte buffers (`BufferShim` + `node-crypto-shim.js`).
   - *Trade-off:* Public RPC calls execute directly from the browser (`fetch()`), so third-party RPC hosts with strict CORS headers require switching RPC endpoints or launching one of the loopback hosts below.

2. **Companion Localhost Python Host (`127.0.0.1` · `LOCAL_PYTHON_HOST`) — CORS-Free Loopback Proxy**
   - Inside **Room 5 (Bridge & Archive)** → **Operator Cryptographic Console**, click **Download Local Host (.py)** (decodes the base64-embedded `local-host-template.py` script directly from `<script id="td613-local-server">` into `recon_salon_local_host.py`).
   - Save `recon_salon_local_host.py` alongside `Recon_Salon_Standalone_V34_Reconciled.html` and run:
     ```bash
     python recon_salon_local_host.py --html Recon_Salon_Standalone_V34_Reconciled.html --port 8765
     # Optional: pass --allow-loopback-rpc for 127.0.0.1/localhost RPCs (Anvil/Hardhat)
     # Optional: pass --allow-private-rpc for private LAN, .local, .internal, or metadata lab targets
     ```
   - Open `http://127.0.0.1:8765/` and enter the one-time **Operator Secret** printed in your terminal (or configured via `TD613_RECON_SALON_ACCESS_SECRET`).
   - All browser RPC traffic routes through the `/local-api/public-rpc` loopback proxy (strictly blocking private/loopback/metadata targets by default unless `--allow-loopback-rpc` or `--allow-private-rpc` is passed for local/lab research; `npm run recon:operator-local` supports the exact same `--allow-loopback-rpc` / `--allow-private-rpc` CLI flags and `TD613_ALLOW_LOOPBACK_RPC=1` / `TD613_ALLOW_PRIVATE_RPC=1`). TD613 loopback guards protect your operator runtime while Tab 3 discovery and Contract Inspector remain available to examine target RPC/CORS/redirect/contract enforcement.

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

### Tab 2 · Address Matrix (All 13 Profiles + Uncapped Scroll + Default Indices `37, 613`)
Derive all standard, legacy, change-branch, and frontier Challenge-4 wallet paths at once, with `Select All (13)`, custom BIP-32/SLIP-0010 path overrides (strictly distinguishing EVM vs. SLIP-0010 `/501'` Solana paths), smooth infinite-scroll row expansion (`200` initial rows auto-loading `+200` per scroll + one-click `Load all rows now`), **Use in Signer** / **Pipe All Addresses → Scanner**, and `Derive next 100 indices (+100)` (merging incrementally; discovery defaults to uncapped derivation budgets):
- **Ethereum / EVM (3):**
  - `evm-bip44-standard` (`m/44'/60'/0'/0/i` — MetaMask, Rabby, Zerion, Exodus) & branch `1` support
  - `evm-ledger-live` (`m/44'/60'/i'/0/0`)
  - `evm-ledger-legacy` (`m/44'/60'/0'/i`)
- **Bitcoin (4 + Direct WIF / Raw Hex):**
  - `btc-bip44-p2pkh` (`1...`), `btc-bip49-p2sh-p2wpkh` (`3...`), `btc-bip84-p2wpkh` (`bc1q...`), `btc-bip86-p2tr` (Taproot `bc1p...`); direct WIF & 64-hex keys loaded in Tab 1 automatically derive P2PKH / P2SH-P2WPKH / Native SegWit / Taproot + EVM EIP-55
- **Solana SLIP-0010 (6 Variants + canonical `$WIF`, `USDC`, and custom SPL ATAs):**
  - `sol-slip0010-standard` (`m/44'/501'/i'/0'` — Phantom / Solflare)
  - `sol-slip0010-trust` (`m/44'/501'/i'` — Trust Depth-3)
  - `sol-slip0010-change-index` (`m/44'/501'/account'/i'` — Account/Index Depth-4)
  - `sol-slip0010-coinbase` (`m/44'/501'/i'/0'/0'` — Coinbase Wallet Depth-5)
  - `sol-slip0010-phantom-depth5` (`m/44'/501'/0'/0'/i'` — Phantom/Solflare Change-Sweep Depth-5)
  - `sol-slip0010-sollet-legacy` (`m/501'/i'/0'/0'` — deprecated Sollet root)

### Tab 3 · Discovery, Forensic Signals, Oracle Hint Log & Campaign H/I Lab
Switch cleanly back and forth between **Findings Summary** and **Networks, Contracts & ENS Tools** (including Custom EVM Chain ID + RPC and independent Bitcoin/Solana scan toggles):
1. **Multi-Chain Challenge Discovery (`Start Multi-Chain Discovery` + `Pause` / `Resume`):**
   - Derives the matrix (uncapped by default; optional configurable budget), harvests EVM native/ERC-20 balances across selected EVM + Custom Chain ID RPCs, scans toggleable Bitcoin Esplora history (`COUNT_MATCHES` consistency check), scans toggleable Solana + SPL/Token-2022 accounts, and sweeps bounded block ranges via adaptive log splitting (`discoverApprovalHistory`).
   - Found ERC-20 `Approval` rows expose one-click actions: **Use this approval pair** (populates Tab 4) and **Inspect Contract (Order A)** (runs bytecode/proxy slot forensics).
2. **EVM Cascade & Transfer Signals:** Detects `Approve → TransferFrom` cascades, zero-address mint/burn transfers, and multi-hop transfers among derived addresses.
3. **Bitcoin nLockTime, RBF & Script Signals:** Surfaces non-zero `nLockTime` values (distinguishing block-height `< 500,000,000` vs. Unix timestamp), active BIP-125 RBF sequences (`< 0xfffffffe`), and non-standard input scripts.
4. **Structured Oracle & Entrant Hint Log (Cross-Room Interoperable):**
   - Record categorized hints (`PATH`, `PASSPHRASE`, `TIMING`, `CONTRACT`, `FEATURE` for Room 4, `OTHER`).
   - **Pipe Hints → Room 4 Clues:** Appends structured hints straight into Room 4 **One-Button Reconstruction (`local-clue-workbench.js`)** without exposing secrets.
   - **Pipe Hints → Room 5 Oracle:** Feeds structured summaries straight into Room 5 **Reciprocal Exam & Counterparty Oracle**.
5. **Campaign H (`R0–R33`) & Campaign I Frontier Kernel (`R34–R40`, Formulae 1–6 & 2026 Mini-Corpus):**
   - Click **Run Controlled Cryptanalytic Witness (R0–R40)** to execute all canonical WebCrypto SHA-256 + ECDSA P-256 controls (`CONTROLLED_EXPERIMENTAL_OBSERVATION` standing preserved) and inspect both the full serialized witness JSON (`[data-testid="cryptanalytic-research-out"]`) and the 6-paper **2026 Cryptographic Frontier Mini-Corpus (`CFK-01..CFK-06`)**.
   - Expand **Interactive Formulae 1–6 & R39 / CFK-03–06 Research Laboratory** to test honest negative-exhaustion preimage universes (`F1`), digest correspondence vs. independent identity (`F2`), configurable prior/posterior entropy & mutual information (`F3/F4`), live ECDSA P-256 verification vs. `INDEPENDENTLY_RECOVERED` / `CLAIMED_ONLY` / `UNKNOWN` (`F5`), forbidden reachability under `ENCOUNTERED_SYSTEM` vs. `TD613_DEFENDED_SYSTEM` (`F6`), configurable known/optimal two-step attack-cost erosion (`R39`), continual leakage bounds (`CFK-03`: `C`, `T`, `λ`, `n`), joint composition non-implication (`CFK-04`), conditional min-entropy (`CFK-05`), and constructive view simulation (`CFK-06`). In addition, Ed25519 signature verification stays strictly canonical RFC 8032 by default with explicit THOMA qualified research override (`verifyEd25519WithQualifiedOverride`) available when formal witness evidence proves recovery/defeat/override.
6. **Evidence & Synthesis Export (Zero Background Redaction · Explicit Yes/No Dialog on Export):**
   - Nothing is redacted in background workbench previews or case views by default (`OPERATOR_UNREDACTED_EXPORT`, retaining `passphrase_label`, `oracle_hint_log`, and raw fields without `'[REDACTED]'` placeholders). When clicking **Export evidence (exact previewed bytes)** or **Export readable synthesis (.md)**, an explicit **Yes / No** confirmation dialog asks whether to scrub sensitive credentials (`Yes — Export Redacted`) or save raw unredacted fields verbatim (`No — Export Raw Unredacted`), with export cache revision verification ensuring exact preview-to-download fidelity. When **Yes** is chosen, WIF, `0x`/bare 64-hex private keys (preserving allowlisted tx hashes/topics), and ≥12-word case-insensitive BIP-39 phrases are scrubbed while preserving `passphrase_label`, Solana `$WIF` mint metadata (`canonical_solana_mints.WIF`, `is_canonical_wif`, `wif_was_compressed`), and ordinary English prose.
   - Preview exact bytes (**Refresh preview** or opening the JSON inspector locks exact preview-to-download bytes) or export the full 6-section readable `.md` synthesis.

### Tab 4 · Active Signer Cart, Approval & Signer + Room 4 Ephemeral Chain Rehearsal
- **Active Signer Cart (One-Passphrase Turn Container):** Clicking **Use in Signer** in Tab 2 arms the shared cart with the selected `EVM` or `SOL` address, derivation path, `expected_from` / `expected_signer`, and candidate passphrase label (`activePassphraseLabel`), and exposes a 1-click **Turn Passphrase Container** selector synchronized across Guided Approval, EVM Signer, and Solana Ed25519 Signer.
- **Guided ERC-20 Approval (`Execute configured approval`):** Simulates via `eth_call` + `eth_estimateGas`, checks chain ID & target contract bytecode, signs with your chosen derivation path, and **strictly stays in `SIGNED_DRY_RUN` unless the explicit broadcast confirmation box is checked**. Once broadcast, `Refresh transaction receipt` polls and validates block-bound post-state allowance.
- **Tab 3 Advanced Tools:** Includes **Disassemble Offline Bytecode** (Order A bytecode inspector without making any RPC call) alongside live Contract & ENS inspection (also triggered directly from Tab 3 Approval cards via **Inspect Contract (Order A)**).
- **Tab 4 Guided & Advanced Signer:** Select **Key Source** (`MNEMONIC`, `WIF Direct`, or `Raw 64-Hex Key`), encode ERC-20 calldata, simulate EVM via `eth_call` or Solana serialized transactions via `simulateTransaction`, sign EVM dry-run / EIP-191 / Solana Ed25519 bytes, or broadcast EVM tx with explicit confirmation.
- **Rehearse on Room 4 Ephemeral Local Chain:** One click pre-fills your allowance amount into **Room 4 (Lab Bench) → Executable Local Approval Chain** for risk-free rehearsal before mainnet signing.

---

## 3. Clean Exit, Zeroization & Custody Reset

- Click **Exit & Reset** (top right) → **Verified Exit** at any time to:
  1. Advance custody generation, dropping any late async exports/probes;
  2. Call `terminateLocalBoundaries('VERIFIED_EXIT')`, awaiting daemon/tab/Python key buffer zeroization + cross-tab `BroadcastChannel` logout;
  3. Clear scoped Observatory DOM & input buffers while keeping unrelated TD613 apps isolated.
