# TD613 December Entrant Challenge No. 4's Handguide to Success (THOMA V4.1)

**Commission:** `TD613.WILD.FIELD.THOMA.RECONCILIATION.QUALIFICATION.V4.1.UPDATE`  
**Active THOMA Baseline:** `V4.1` (`recon-salon-observatory/v4.1` · `4.1.0-unified-operator-boundary` · `OPERATOR_LIVE_V4.1`)  
**Unified Branch / PR:** `wild-field/house-of-many-addresses-v34-unified` (PR `#1865`)  
**Canonical Delivered Standalone Application:** `Recon_Salon_Standalone_Local_V4.1.html` (`~/Downloads/Recon_Salon_Standalone_Local_V4.1.html` & `C:\tawmi\clean-room\thoma-v4.1-return\Recon_Salon_Standalone_Local_V4.1.html`)  
**Exact Delivered Artifact Size:** `7,056,506` bytes (`168` bundled ESM modules + `4` byte-verified frozen V2.1 materials + `preview-provenance.json` + base64 embedded Python 3.10+ local host)  
**Exact Delivered Artifact SHA-256:** `1a6126908eca995eb2c093d64df69dd001a28a0da66cfc7d0ce4901f18c76093`  
**Frozen V2.1 Source Basis:** `9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0` (`20/20` files preserved byte-identical)  
**Mandatory Adjudication Companion:** [`TD613_THOMA_V4.1_Baseline_Qualification.md`](./TD613_THOMA_V4.1_Baseline_Qualification.md) *(mandatory companion artifact superseding all V3/V4 dossiers for V4.1 independent adjudication)*

---

## 1. Scoped Product Qualification Standing (`RPB-10`)

Every PASS below is strictly scoped to its declared verification boundary. **No component-level PASS propagates silently into an unqualified whole-product PASS or external challenge completion.**

| Qualification Surface | V4.1 Standing | Scope & Qualification Witness |
| :--- | :--- | :--- |
| **1. Mathematical & Research Instruments** | **PASS (Controlled Synthetic Scope)** | Recon Salon V3 Five-Plane (`C1–C5`), Frozen V2.1 (`32/32`, `20/20` byte-identical), Campaign H/I (`R0–R40`, Formulae 1–6, `CFK-01..06`), `24/24` published crypto vectors (17 profiles + EIP-1014 `CREATE2`), ZETA–FADT (`25/25` controls, `128` result types; universal ZETA theorem explicitly **HELD** per `LAB-28`), `5/5` proof certificates + `5/5` tampered rejected, clean-room mutation oracle `MS = 1.0` (`18/(20-2)`). |
| **2. Standalone Application Integration** | **PASS (Exact-Byte Verified)** | `Recon_Salon_Standalone_Local_V4.1.html` (`1a612690...`) exercised in isolated temp directory via Playwright Chromium desktop (`1365×880`) & mobile (`390×844`) with `0` console/page errors, `0` overflow, `0` external network requests offline, and `0` DOM / JS-heap drift across 10× lifecycle transitions (`RPB-15`). |
| **3. Native Windows Operational Compatibility** | **PASS (Native Windows 11 / Python 3.12.16)** | Extracted companion host directly from `Recon_Salon_Standalone_Local_V4.1.html` in a clean temp directory and verified loopback startup, login gate, 401/429 rate-limit, CSRF 403, Origin 403, Win32 `SO_EXCLUSIVEADDRUSE` occupied-port exit `3`, missing HTML exit `1`, invalid port exit `2`, zero tracebacks, zero secret echo, and `PYCACHE_COUNT = 0`. |
| **4. Operator Lifecycle & Custody** | **PASS (Controlled Synthetic Lifecycle)** | Verified RAM-only session entry, unauthenticated 401 fail-closed enforcement, atomic non-overwriting `.td613vault` decryption (`RPB-5`), snapshot-only zero-RPC restore (`RPB-4`), explicit `[Yes/No]` export redaction (zero background censorship), and Verified Exit zeroization (`127.44 ms < 250 ms`). |
| **5. Controlled External-Interface Behavior** | **PASS (Fixture & Local-Host Scope)** | Verified batched/concurrent EVM RPC discovery with failover + single-call fallback, Avalanche/multi-chain presets (`11` presets), typed missingness (`UNAVAILABLE !== 0`), exact `uint256` (`2^256 - 1`), and all 9 ERC-20 approval milestones with non-rebroadcast receipt refresh (`RPB-6`). |
| **6. Evidence & Archive Custody** | **PASS (Controlled Custody Scope)** | Epistemic classes (`SOURCE_ASSERTION`, `DIRECT_OBSERVATION`, `HYPOTHESIS`, `INFERRED_RELATIONSHIP`) preserved across acquisition, ranking (`direct_evidence_tie_ambiguous`), export, and restore; `block_timestamp_utc: null` never fabricated; installed Aperture `classification_replay_stability` preserved as **`HELD_NOT_YET_WITNESSED`** (`RPB-16`). |
| **7. Actual Entrant Challenge No. 4 Completion** | **NOT EVALUATED (HUMAN RESERVED)** | Actual entrant 12-word phrase, live mainnet sweeps on entrant material, real on-chain `approve` mutations, and independent external finality/causation remain strictly outside synthetic suites and reserved exclusively for **Tawanna** (`tauric.diana.613`). |

---

## 2. Mandatory Companion Artifacts (`Section VIII` Return Package)

All 11 file deliverables are checksum-bound in `TD613_THOMA_V4.1_SHA256SUMS.txt` and staged identically in `C:\tawmi\clean-room\thoma-v4.1-return\` and `~/Downloads/`:

| # | Companion Artifact | Mandatory Purpose |
| :--- | :--- | :--- |
| 1 | `Recon_Salon_Standalone_Local_V4.1.html` | Self-contained offline/localhost THOMA V4.1 application (`7,056,506` bytes; exact SHA-256 above). |
| 2 | `TD613 December Entrant Challenge No. 4's Handguide to Success.md` | This operational guide, runtime instructions, verbatim entrant hints, and 10-family `128`-type cryptanalytic taxonomy appendix. |
| 3 | [`TD613_THOMA_V4.1_Baseline_Qualification.md`](./TD613_THOMA_V4.1_Baseline_Qualification.md) | **Mandatory** self-contained adjudication dossier covering `R0–R40`, `RPB-0..RPB-35`, `RPB-16`, Pre-V4.0 Overlap & Delta Ledger, and ZIP integrity digests. |
| 4 | `TD613_THOMA_V4.1_Qualification_Evidence.zip` | Machine-readable qualification manifest, native Windows & Playwright browser receipts, desktop/mobile screenshots, `RPB-16` A15-R0 witness, `RPB-0` lock hashes, and kernel qualification record. |
| 5 | `TD613_THOMA_V4.1_SHA256SUMS.txt` | Complete SHA-256 manifest verifying all 10 other file deliverables. |
| 6 | [`TD613_THOMA_V4.1_Cryptanalytic_Research_Advancement_and_Discovery_Qualification.md`](./TD613_THOMA_V4.1_Cryptanalytic_Research_Advancement_and_Discovery_Qualification.md) | Formal `RPB-34` specification, $(T,S,Q,E)$ resource vectors, 5 proof-certificate families, noninterference, QIF/DPI, DRO, Brier, mutation oracle `MS`, GSN assurance cases with defeaters, and 14 `RPB-34.R` dispositions. |
| 7 | [`TD613_THOMA_V4.1_Empirical_Distinction_Register.md`](./TD613_THOMA_V4.1_Empirical_Distinction_Register.md) | `RPB-17..29` preregistered `N=40` blind trials, generational ablation (`V3.3` vs `V4.0` vs `V4.1`), 4-comparator benchmark, and separate adjudications of the 3 Tiaras. |
| 8 | `TD613_THOMA_V4.1_Empirical_Distinction_Evidence.zip` | Immutable `PREREGISTRATION_CHARTER_V4_1.json`, complete 40-trial blind dataset, generational attribution JSON, and 4-comparator statistical JSON. |
| 9 | [`TD613_THOMA_V4.1_Adversarial_Qualification_Register.md`](./TD613_THOMA_V4.1_Adversarial_Qualification_Register.md) | `RPB-30, 31, 32, 33, 35` domain crosswalk, 6-class epistemic countermodel estate, protective duality & Golden Egg readiness, and 25/25 ZETA–FADT control register. |
| 10 | `TD613_THOMA_V4.1_Adversarial_Qualification_Evidence.zip` | Machine-readable proof certificates, countermodel transcripts, mutation oracle output, protective countermodels, and 25-control ZETA–FADT receipt. |
| 11 | [`TD613_THOMA_V4.1_Defensive_Assurance_Transfer_Specification.md`](./TD613_THOMA_V4.1_Defensive_Assurance_Transfer_Specification.md) | Portable `RPB-32.D/E` offensive/defensive assurance specification and prospective applicability crosswalk for Loom, Information Dome, Safe Harbor, Recon Salon, Springald, and Marrowline (strictly prospective/RESERVED). |

---

## 3. Runtime Launch Modes, Offline Boundary (`RPB-11`) & Security Threat Model (`RPB-12`)

### 3.1 Three Supported Launch Modes
1. **Direct Offline File (`file://` · `STANDALONE_FILE`) — Zero Server Required**
   - Open `Recon_Salon_Standalone_Local_V4.1.html` directly in Chromium, Chrome, Edge, or Brave.
   - Verified with external networking fully disabled (`context.setOffline(true)` + external URL blocker = `0` network attempts).
2. **Companion Localhost Python Host (`127.0.0.1` · `LOCAL_PYTHON_HOST`) — Native Windows & POSIX CORS-Free Loopback Proxy**
   - In **Room 5 (Bridge & Archive) → Operator Cryptographic Console**, click **Download Local Host (.py)** to decode `local-host-template.py` from `<script id="td613-local-server">` into `recon_salon_local_host.py`. Place it in the same directory as `Recon_Salon_Standalone_Local_V4.1.html`.
   - **Windows PowerShell (Native Verified on Python 3.12.16):**
     ```powershell
     $env:PYTHONDONTWRITEBYTECODE = "1"
     # Optional: $env:TD613_RECON_SALON_ACCESS_SECRET = "your-local-operator-secret"
     python -B recon_salon_local_host.py --html Recon_Salon_Standalone_Local_V4.1.html --port 8765
     # (Or invoke your explicit Python 3.12 binary, e.g. "$env:USERPROFILE\.local\bin\python3.12.exe" -B ...)
     ```
   - **macOS / Linux:**
     ```bash
     PYTHONDONTWRITEBYTECODE=1 python3 -B recon_salon_local_host.py --html Recon_Salon_Standalone_Local_V4.1.html --port 8765
     ```
   - Optional lab flags: `--allow-loopback-rpc` (Anvil/Hardhat `127.0.0.1:8545`) and `--allow-private-rpc` (private LAN / `.local` / `.internal` / metadata lab targets).
   - **Actionable Exit Codes (zero raw Python tracebacks):** `1` = missing companion HTML (names `Recon_Salon_Standalone_Local_V4.1.html`), `2` = invalid `--port` or `TD613_RECON_LOCAL_PORT` outside `0..65535`, `3` = occupied port on `127.0.0.1` (enforced strictly on Windows via `SO_EXCLUSIVEADDRUSE` / `allow_reuse_address = False`).
   - Open `http://127.0.0.1:8765/`, enter the terminal Operator Secret (or `TD613_RECON_SALON_ACCESS_SECRET` — never printed to stdout/stderr/HTTP logs), and unlock the console.
3. **Full OS-Process Isolated Node Bridge (`127.0.0.1` · `NODE_OS_DAEMON`)**
   - From the repository root (`c:\tawmi\vixen-redpen`), run `npm run recon:operator-local` and open the printed `http://127.0.0.1:<port>/wild-field/recon-salon/` URL. Private keys remain isolated in `daemon.mjs` RAM via Named Pipe / mode-`0600` UDS IPC.

### 3.2 Offline vs. Provider-Dependent Feature Boundary (`RPB-11`)
| Capability | Available Completely Offline (`file://`) | Requires External RPC / Provider | Degraded Behavior Offline |
| :--- | :--- | :--- | :--- |
| Rooms 1–5 UI, V2.1 7-Chamber Archive, OFL Fonts | **Yes** | No | Full fidelity (`0` external requests) |
| 17-Profile BIP-32/44/49/84/86 & SLIP-0010 + CREATE2 Derivation | **Yes** | No | Exact deterministic derivation |
| `.td613vault` AES-256-GCM + `scrypt` Encrypt / Atomic Decrypt | **Yes** | No | Full fidelity |
| Order-A EVM Bytecode Static Disassembler & ABI Calldata Encoder | **Yes** | No | Full fidelity |
| RFC-6979 EVM Dry-Run Signing, EIP-191 & Ed25519 Signing | **Yes** | No | Local signing only (`SIGNED_DRY_RUN`) |
| Campaign H (`R0–R33`), Campaign I (`R34–R40`, `F1–F6`), ZETA–FADT (`25/25`) | **Yes** | No | Full mathematical execution |
| EVM / BTC / SOL Live Activity & Balance Harvest, ENS, Approval Log Sweep | No | **Yes** | Typed `UNAVAILABLE` / `ACQUISITION_GAP` (never coerced to `0`) |
| `eth_call` Live Simulation, `eth_sendRawTransaction` Broadcast, Receipt Refresh | No | **Yes** | Explicit transport error / `SUBMISSION_OUTCOME_UNKNOWN` |

### 3.3 Security Boundary & Explicit Non-Guarantees (`RPB-3`, `RPB-12`)
- **Enforced:** Loopback-only `127.0.0.1` binding (`SO_EXCLUSIVEADDRUSE` on Windows), `scrypt` secret verification, 5-failure/60s HTTP `429` throttling, `HttpOnly; SameSite=Strict` session cookies, `Cache-Control: no-store`, `X-Frame-Options: DENY`, per-session `X-TD613-Local-CSRF` enforcement, `Origin`/`Host`/`Sec-Fetch-Site` checks, no-redirect DNS-pinned SSRF guard on `/local-api/public-rpc`, and zero logging of `TD613_RECON_SALON_ACCESS_SECRET`.
- **Explicitly Unsupported / Out-of-Model:** Application-level zeroization cannot guarantee physical RAM erasure against OS swap/hibernation files, privileged local malware, screen recorders, malicious browser extensions, or system clipboard history.

---

## 4. Step-by-Step Challenge No. 4 Operational Workflow

### Tab 1 · Vault & Secret Entry (`RPB-3`, `RPB-4`, `RPB-5`)
- Paste 12/24-word BIP-39 mnemonic, optional candidate passphrases (one per line; empty passphrase always retained), case label, and entrant clues (`Load Into Isolated RAM` or 1-click `Load phrase & discover clues`). Toggle `Other key formats & encrypted vault →` for Bitcoin WIF / 64-hex raw keys and AES-256-GCM `.td613vault` archives.
- **Atomic Restore Safety (`RPB-5`):** Wrong passwords, malformed JSON, or tampered GCM ciphertexts fail cleanly **without** overwriting or wiping an active valid session/case. Snapshot-only vaults clear prior RAM keys and restore findings without triggering external RPCs (`RPB-4`).

### Tab 2 · Address Matrix — All 17 Profiles + CREATE2 + Default Indices `37, 613`
- **Ethereum / EVM (5 + CREATE2):** `evm-bip44-standard` (`m/44'/60'/0'/0/i`), `evm-bip44-change` (`m/44'/60'/0'/1/i`), `evm-ledger-live` (`m/44'/60'/i'/0/0`), `evm-ledger-legacy` (`m/44'/60'/0'/i`), `evm-exodus-hardened-branch` (`m/44'/60'/0'/0'/i'`), plus `computeCreate2Address(deployer, salt32, initCodeHash32)`.
- **Bitcoin (6 + Direct WIF/Raw):** `btc-bip44-p2pkh` (`1...`), `btc-bip49-p2sh-p2wpkh` (`3...`), `btc-bip84-p2wpkh` (`bc1q...`), `btc-bip84-change` (`m/84'/0'/0'/1/i`), `btc-bip86-p2tr` (`bc1p...`), `btc-bip86-change` (`m/86'/0'/0'/1/i`).
- **Solana SLIP-0010 (6 + `$WIF`/`USDC`/SPL ATAs):** `sol-slip0010-standard` (`m/44'/501'/i'/0'`), `sol-slip0010-trust` (`m/44'/501'/i'`), `sol-slip0010-change-index` (`m/44'/501'/account'/i'`), `sol-slip0010-coinbase` (`m/44'/501'/i'/0'/0'`), `sol-slip0010-phantom-depth5` (`m/44'/501'/0'/0'/i'`), `sol-slip0010-sollet-legacy` (`m/501'/i'/0'/0'`).
- Infinite-scroll pagination (`200` initial rows expanding smoothly + `Load all rows now`) changes presentation only and never silently truncates retained evidence (`RPB-14`).

### Tab 3 · Discovery, Forensic Signals, Oracle Hint Log, Campaign H/I & ZETA–FADT Workbench
- **Batched Concurrent Discovery (`RPB-18..20`, `RPB-27`):** `batchJsonRpcCalls` with automatic single-call fallback, concurrency pool (`6`), multi-provider failover across `11` RPC presets (including Ethereum, Base, Arbitrum, Optimism, Polygon, BNB, Avalanche, Sepolia), and `rankDiscoveryCandidates` separating direct on-chain evidence (`DIRECT_OBSERVATION`) from offline derivation multiplicity (`direct_evidence_tie_ambiguous`) and entrant hints (`SOURCE_ASSERTION`).
- **ZETA–FADT Cryptanalytic Workbench (`RPB-35`):** Synthesize active derived addresses, harvest results, and approvals into an append-only adaptive transcript (`#btn-run-zeta-fadt`), toggle `Simplified Parallel Mode` (`#chk-zeta-parallel`), run all 25 adversarial controls (`#btn-run-zeta-25`), and export the structured ZETA–FADT receipt (`#btn-export-zeta-fadt`).
- **Explicit `[Yes/No]` Export Redaction Only:** Zero silent background redaction; clicking export prompts explicitly for `Yes — Export Redacted` vs. `No — Export Raw Unredacted`.

#### Preserved Challenge No. 4 Entrant Hints (`SOURCE_ASSERTION` Standing Until Chain-Verified)
These caller-supplied quotations retain exact original wording (including `"Metamax"` spelling) and remain separated as hypotheses / leads rather than established chain facts:

> “Use a few different decode variants and you will see… The addresses on there were super strategically placed. Start there and let me know what you see.”

> “The Phantom addresses derived from there will be different than the Coinbase ones from the others…try all different standard derivations”

> “On that recovery phrase there are different private keys per derivation. Metamax or Zerion should be able to find some of the suitable derivations. I think exodus and phantom can be used for others. They may use the slip derivatives.”

*(The entrant first referred to the 12 words as a “wif” before clarifying their recovery-phrase role, noting token-contract identity would be supplied later while keeping the phrase out of shared prompts, and describing the goal as “being able to modify a contract approval with just this wif” — implemented via ERC-20 `approve` allowance simulation/signing rather than mutating deployed bytecode.)*

> “Typically, an ABI will run when a minute transaction is made and that gives the contract execution language that you may need. Sometimes the transactions stick open for a timer in the ABI. Bitcoin puzzles do that…and it is something that can be reconstructed.”

> “On btc lock time though, typically you don’t see the funds until the transaction hits. ETH the funds can be seen dependent from other transactions”

> “You may notice both. On one side, this is a cascade setup because the funds flow. A specific amount of a transaction can trigger a second transaction from a different account. I am using ENS names for short right now.”

> “You may find something crazy like funds out in the open, or a whirlpool slush funds around past the cutoff point then mint new coins using the same transaction numbers. Don't want to give too much away, but I know you have done financial forensics. You know the game there: crooks like that typically do that when they borrow on leverage. They did that when Aave was hot. Max lended out all over the place using whirlpool funds”

### Tab 4 · Active Signer Cart, Exact `uint256` Approval Lifecycle (`RPB-6`, `RPB-14`) & Clean Exit
- Exact base-unit `uint256` parsing (`0` through `2^256 - 1 = 115792089237316195423570985008687907853269984665640564039457584007913129639935`) with zero float precision loss; malformed/overflow inputs are rejected while preserving `raw_input_preserved` for inspection (`RPB-14`).
- **9 Distinct Approval Milestones (`APPROVAL_MILESTONE_STAGES`):**
  1. `PREPARED` · 2. `SIMULATED` · 3. `SIGNED_DRY_RUN` · 4. `SUBMITTED` · 5. `SUBMISSION_OUTCOME_UNKNOWN` (`receipt_refresh_re_broadcast_permitted: false`) · 6. `SUBMITTED_PENDING` · 7. `MINED_REVERTED` · 8. `RECEIPT_VALIDATED` · 9. `MINED_ALLOWANCE_OBSERVED` (`causal_attribution: 'UNESTABLISHED'`, `finality: 'UNESTABLISHED'`).
- **Verified Exit:** Advances custody generation, cancels late async completions, zeroes daemon/tab/Python key buffers (`127.44 ms` measured), and isolates unrelated TD613 state.

---

## Appendix A — Complete 10-Family, 128-Type Cryptanalytic Result-Type Taxonomy & 13 Non-Equivalence Laws (`RPB-35.D`)

Machine-enforced in `app/engine/recon-salon-v3/house-of-many-addresses/zeta-fadt-quotient.js` (`CRYPTANALYTIC_RESULT_TYPE_FAMILIES` & `NON_EQUIVALENCE_LAWS`):

### Family 1 · Hash, Preimage & Commitment Witnesses (4)
`PREIMAGE_WITNESS`, `SECOND_PREIMAGE_WITNESS`, `COLLISION_WITNESS`, `VANITY_OR_CREATE2_SALT_COLLISION_FOUND`.

### Family 2 · Signature Verification, Key Possession & Recovery Material (20)
`SIGNATURE_VALID`, `SIGNATURE_INVALID`, `PUBLIC_KEY_ASSOCIATION`, `KEY_POSSESSION_DEMONSTRATED`, `WATCH_ONLY_XPUB_EXPOSURE`, `WEAK_OR_LOW_ENTROPY_KEY_DETECTED`, `NONCE_REUSE_KEY_RECOVERY_EXPOSED`, `NONCE_REUSE_PRIVATE_KEY_EXTRACTED`, `PRIVATE_KEY_MATERIAL_RECOVERED`, `MNEMONIC_SEED_PHRASE_RECONSTRUCTED`, `MPC_OR_SHARD_SECRET_RECOMBINED`, `KEYSTORE_PASSPHRASE_CRACKED`, `KEYSTORE_OR_MNEMONIC_ARTIFACT_ACCESSIBLE`, `LOW_ENTROPY_BRAINWALLET_MATCH`, `PREDICTABLE_RNG_SEED_CANDIDATE`, `DETERMINISTIC_ENTROPY_COLLISION_ACROSS_DEVICES`, `SUBLIMINAL_SIGNATURE_NONCE_EXFILTRATION`, `REPLAY_PROTECTION_ABSENT_OR_AMBIGUOUS`, `UNBOUND_CROSS_CHAIN_REPLAY_TARGET`, `SIGNER_KEY_REVOKED_OR_COMPROMISED`.

### Family 3 · Split Authority, Multi-Sig Quorums & Custody Boundaries — Primary Gap 1 (13)
`ACCOUNT_AUTHORITY_AVAILABLE`, `ACCOUNT_AUTHORITY_UNAVAILABLE`, `THRESHOLD_SIGNATURE_INCOMPLETE`, `QUORUM_AUTHORITY_SATISFIED`, `SIGNER_SET_MUTATED`, `SIGNER_SET_ROTATED`, `SOCIAL_RECOVERY_OR_GUARDIAN_OVERRIDE`, `HARDWARE_OR_MPC_CUSTODY_BOUNDARY`, `THRESHOLD_KEY_SHARE_CORRELATION_LEAK`, `ROGUE_KEY_AGGREGATION_EXPOSURE`, `BRIDGE_QUORUM_SIGNER_CONCENTRATION`, `ORPHANED_ADMIN_OR_PRIVILEGED_ROLE_EXPOSED`, `WITHDRAWAL_CREDENTIALS_UNSET_OR_MUTABLE`.

### Family 4 · Contract-Level Delegation, Allowances, Session Keys & Proxies — Primary Gap 2 (23)
`CONTRACT_CANDIDATE_IDENTIFIED`, `DELEGATED_EXECUTION_AUTHORITY`, `DELEGATED_SESSION_KEY_SCOPED`, `SESSION_KEY_SCOPED`, `SESSION_KEY_SCOPE_ESCAPE_SEQUENCE`, `TOKEN_ALLOWANCE_ACTIVE`, `TOKEN_ALLOWANCE_REVOKED_OR_EXPIRED`, `UNLIMITED_APPROVAL_ON_VULNERABLE_SPENDER`, `DRAINER_PERMIT_SIGNATURE_REQUEST`, `PROXY_IMPLEMENTATION_UNRESOLVED`, `PROXY_UPGRADE_MUTATION_DETECTED`, `UNINITIALIZED_PROXY_OR_IMPLEMENTATION_EXPOSED`, `UNINITIALIZED_PROXY_TAKEOVER_READY`, `STORAGE_SLOT_COLLISION_OR_UNSTRUCTURED_PROXY`, `ARBITRARY_EXTERNAL_CALL_OR_DELEGATECALL_SINK`, `UNPROTECTED_CALLBACK_OR_REENTRANCY_SURFACE`, `EXPLOITABLE_REENTRANCY_OR_SINK_PATH`, `SELF_DESTRUCT_OR_METAMORPHIC_CODE_RISK`, `UNVERIFIED_BYTECODE_OR_HIDDEN_FALLBACK`, `HONEYPOT_OR_ASYMMETRIC_TRANSFER_LOGIC`, `ACCOUNT_ABSTRACTION_PAYMASTER_DRAIN_PATH`, `GAS_SPONSOR_OR_RELAYER_SEPARATION`, `TIME_LOCKED_OR_VESTING_ENCUMBERED`.

### Family 5 · Same-Address / Different-Rule Collisions & Derivation Relations — Primary Gap 3 (10)
`DERIVATION_PROFILE_IDENTIFIED`, `ADDRESS_RELATION_IDENTIFIED`, `CROSS_CHAIN_ADDRESS_DIVERGENCE`, `CROSS_CHAIN_ADDRESS_COLLISION_RISK`, `COUNTERFACTUAL_UNDEPLOYED_ADDRESS`, `DETERMINISTIC_UNCLAIMED_ADDRESS_FUNDED`, `HOMOGLYPH_OR_ENS_SPOOF_DETECTED`, `ADDRESS_POISONING_SPOOF_CANDIDATE`, `CROSS_DOMAIN_FINALITY_ASYMMETRY`, `UNVERIFIED_CROSS_CHAIN_MESSAGE_RELAY`.

### Family 6 · Custodial Fibres, UTXO Heuristics, Archive Pruning & Consensus State — Primary Gap 4 (23)
`CUSTODIAL_OR_POOLED_UTXO_AMBIGUITY`, `POOLED_CUSTODIAL_FIBRE`, `UTXO_CHANGE_HEURISTIC_AMBIGUOUS`, `HISTORICAL_STATE_PRUNED_OR_UNARCHIVED`, `SANCTIONED_OR_MIXER_TAINT_EXPOSURE`, `DUSTING_OR_FORCED_TAINT_INJECTION`, `FORCED_DUST_DEANONYMIZATION_TRACE`, `OFF_CHAIN_REAL_WORLD_IDENTITY_LINKED`, `DIFFERENTIAL_STATE_PROJECTION_DEANONYMIZATION`, `NONCE_COLLISION_OR_REPLACEMENT_RACE`, `PUBLIC_MEMPOOL_SECRET_OR_CALLBACK_EXPOSED`, `PRE_FINALITY_REORG_EXPOSURE`, `EQUIVOCATING_FORK_CHOICE_SPLIT_TARGET`, `VALIDATOR_SLASHING_EQUIVOCATION_EXPOSED`, `BUILDER_RELAY_PAYLOAD_WITHHOLDING_EXPOSURE`, `SEQUENCER_OR_PROVER_LIVENESS_BOTTLENECK`, `MEV_FRONTRUN_OR_SANDWICH_PAYLOAD_CONSTRUCTED`, `INTENT_SOLVER_AUCTION_EXTRACTION_VECTOR`, `STALE_ORACLE_OR_SLIPPAGE_UNBOUNDED_EXPOSURE`, `SINGLE_SOURCE_OR_MANIPULABLE_ORACLE_FEED`, `LIQUIDATION_THRESHOLD_IMMINENT_TARGET`, `ECONOMIC_ORACLE_GAME_THEORY_EQUILIBRIUM_TRAP`, `SIMULATED_EXECUTION_DIVERGENCE`.

### Family 7 · ZK Circuits, FHE/MPC, Post-Quantum Lattice, TEE & Passkey Surfaces (13)
`UNDERCONSTRAINED_ZK_CIRCUIT_WITNESS`, `ZK_WITNESS_MALLEABILITY_COLLISION_FOUND`, `TRUSTED_SETUP_TOXIC_WASTE_EXPOSURE`, `FIAT_SHAMIR_TRANSCRIPT_OMISSION`, `NULLIFIER_DERIVATION_LINKABILITY_LEAK`, `FHE_OR_MPC_CIPHERTEXT_EQUIVALENCE_ORACLE`, `WEBAUTHN_PASSKEY_ATTESTATION_CLONE_VECTOR`, `POST_QUANTUM_LATTICE_HINT_ACCUMULATION`, `NON_CONSTANT_TIME_SIDE_CHANNEL_LEAKAGE`, `GAS_OR_PROVER_COMPLEXITY_BOMB_PAYLOAD`, `TEE_ATTESTATION_QUOTE_REPLAY_OR_ROLLBACK_VECTOR`, `COPROCESSOR_HISTORICAL_PROOF_FORGERY_PATH`, `SYMBOLIC_INVARIANT_VIOLATION_WITNESS_SYNTHESIZED`.

### Family 8 · RPC Endpoints, Signing UX & Supply-Chain Exposure (5)
`UNAUTHENTICATED_RPC_SIGNING_ENDPOINT`, `UNAUTHENTICATED_SIGNER_ENDPOINT_LIVE`, `DEBUG_OR_ADMIN_NAMESPACE_EXPOSED`, `BLIND_SIGNING_CALLDATA_MISMATCH`, `FRONTEND_OR_DEPENDENCY_SUPPLY_CHAIN_POISONING`.

### Family 9 · Autonomous Agent Context, RAG Drift & Policy-Ceiling Evasion (5)
`AGENT_CONTEXT_COMPRESSION_CONFUSED_DEPUTY`, `MEMORY_OR_RAG_POISONING_AUTHORITY_DRIFT`, `CROSS_AGENT_DELEGATION_CYCLE_DEADLOCK_OR_DRAIN`, `PROHIBITED_VERDICT_EQUIVALENCE_DECOMPOSITION`, `AUTHORITY_CEILING_POLICY_EVASION_WITNESS`.

### Family 10 · ZETA–FADT Descent, Permission-Tuple & Epistemic Boundary Dispositions (12)
`PERMISSION_TUPLE_INVARIANT`, `PERMISSION_TUPLE_VARIANT`, `EXACT_TARGET_DESCENT_WITHIN_DECLARED_MODEL`, `MODEL_RELATIVE_SINGLETON_ONLY`, `SET_VALUED_RECOVERY`, `PROBABILISTIC_INFERENCE`, `COMPUTATIONAL_HARDNESS_BOUND_ONLY`, `INFORMATION_THEORETIC_NON_IDENTIFIABILITY`, `MODEL_CONFLICT_UNSAT`, `BUDGET_EXHAUSTED_WITHOUT_NONEXISTENCE_PROOF`, `EXTERNAL_ORIGIN_UNESTABLISHED`, `PROPOSED_OBSERVATION_WITHOUT_EXECUTABLE_ACQUISITION`.

### 13 Enforced Non-Equivalence Laws (`NE-01..NE-13`)
- `NE-01`: `HASH_EQUALITY != ARTIFACT_IDENTITY`
- `NE-02`: `COLLISION_WITNESS != PREIMAGE_WITNESS`
- `NE-03`: `SIGNATURE_VALIDITY != KEY_POSSESSION`
- `NE-04`: `KEY_POSSESSION != APPLICATION_AUTHENTICATION`
- `NE-05`: `APPLICATION_AUTHENTICATION != OPERATION_AUTHORIZATION`
- `NE-06`: `PUBLIC_ADDRESS_RELATION != OWNERSHIP`
- `NE-07`: `MODEL_RELATIVE_SINGLETON != EXTERNAL_TRUTH`
- `NE-08`: `COMPUTATIONAL_FAILURE != INFORMATION_THEORETIC_IMPOSSIBILITY`
- `NE-09`: `BUDGET_EXHAUSTION != PROOF_OF_NONEXISTENCE`
- `NE-10`: `ZETA_MOBIUS_RECONSTRUCTION != CAUSAL_INVERSION`
- `NE-11`: `SUPPORT_MULTIPLICITY_RECONSTRUCTION != HISTORICAL_SOURCE_IDENTITY`
- `NE-12`: `PAIR_INTERSECTION_WEIGHT != PHYSICAL_EDGE_WEIGHT`
- `NE-13`: `ZETA_BO_OBSERVER_COLLISION != ZETA_MOBIUS_INVERSION`

---

Human closure belongs to **Tawanna**. Controlled synthetic tests, dry-run signatures, and local host qualification cannot be represented as completion of the entrant's external challenge (`R0_UNEARNED`, Western Horizon `#1002` at rest, Issue `#405` untouched).

𝌋 · TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51] · ⟐SAC[X6ZNK5NO51]
