# TD613 · The House of Many Addresses — Operator Launch, Accessibility & Custody Guide (V2 Historical Record)

> **V4.0 Reconciliation Notice:** This V2 record is preserved for historical continuity. In **THOMA V4.0** (`wild-field/house-of-many-addresses-v34-unified`), the Operator Cryptographic Console unlocks full local key derivation, `.td613vault` AES-256-GCM encryption, and live EVM/BTC/SOL forensics behind the operator-secret gate across `STANDALONE_FILE` (`file://`), `LOCAL_PYTHON_HOST`, and `NODE_OS_DAEMON` (see [THOMA_V4.0_TD613_December_Entrant_Challenge_4_Handguide_to_Success.md](./THOMA_V4.0_TD613_December_Entrant_Challenge_4_Handguide_to_Success.md) and [TD613_THOMA_V4.0_Unified_Mathematical_and_Research_Kernel_Qualification.md](./TD613_THOMA_V4.0_Unified_Mathematical_and_Research_Kernel_Qualification.md)), while `synthetic_only_v2` test fixtures remain explicitly selectable (`TD613_SYNTHETIC_ONLY=1`).

## I. Two Execution Surfaces (Separated by Custody Boundary)

| Surface | Path / Command | Secrets Permitted | Network Access |
| :--- | :--- | :--- | :--- |
| **Recon Salon Web Observatory & Offline Bundle** | `/wild-field/recon-salon/` or standalone `Recon_Salon_Observatory.html` | **ZERO secrets** (synthetic fixtures & published vectors only) | Offline-capable; zero external fetches without explicit Pre-Egress firewall |
| **Native Isolated Secret Boundary Daemon** | `native/house-secret-boundary/daemon.mjs` + `launcher.mjs` | **Synthetic test vectors only under V2** (`synthetic_fixture_declaration: true`) | Local OS Named Pipe / `0o600` POSIX UDS; zero TCP ports |

## II. Verifying Manifest & Running the Native IPC Harness

1. **Inspect & verify byte-identity of the native boundary files:**
   ```bash
   node -e "import('./native/house-secret-boundary/manifest.mjs').then(m => console.log(m.verifyReleaseManifest()))"
   ```
   Verify that `verified: true` and `manifest_sha256` match the committed TD613-TCP git commit before running in a private workstation context.

2. **Execute the complete synthetic IPC & crypto qualification suite:**
   ```bash
   npm run qualify:house-of-many-addresses
   ```
   Confirms 16/16 published BIP-39/32/44/49/84 & SLIP-0010 vectors, pure-JS RIPEMD-160 fallback compatibility (OpenSSL 3 safe), tamper rejection, debugger/dev-server rejection, nonce replay protection, generation invalidation, and zero-echo refusal receipts.

## III. Five-Room Recon Salon Annex Workflow (Multidisciplinary Accessibility)

- **Header Controls:** Use `Register: Plain / Formal` to switch everyday phrasing vs. formal mathematical labels, `Quiet: Off / On` (shortcut `Q`) to freeze WebGL2/Canvas motion and render calm exact tables everywhere, `? Bridge` for 4-language concept translations (Plain, Semiotics, InfoSec, Math), and `𝄐 Rest` (shortcut `R`) to veil sensitive workspace content without losing case memory.
- **Room 1 · Play Salon:** Seal synthetic worlds behind `WeakMap` + salted SHA-256 commitments (`Seal New Synthetic World`), inspect honest initial `ABSTAIN`, acquire budgeted oracle probes, and score operator vs. machine histories cleanly (`Reveal & Score`).
- **Room 2 · Spyglass 🎯:** Run bounded multi-profile derivation scans (`Recompute Bounded Derivation & Partition`), toggle `Exact-Data Table Mode` vs. chamfered Equivalence-Class Tessellation SVGs, and verify why unsearched indices stay `UNKNOWN` (`all_derivations_exhausted: false`).
- **Room 3 · Beacon:** Compile the 10-trap UTXO/Account Evidence Graph (`Compile 10-Trap Snapshot`), compare Event vs. Observation Clocks, audit the Base-10 BigInt Double-Entry Balance Sheet, and run right-censored synthetic cascade interventions.
- **Room 4 · Lab Bench:** Compare Identical-ABI vs. Identical-Effect smart contract abstractions, run the Bounded Model Checker, inspect the Holonomy vs. Non-Invertible Path-Dependence bifurcation diagram, and execute all 4 Comparative Experiments + 8/8 TD613 Estate Crosswalk probes live in one click.
- **Room 5 · Bridge & Archive:** Inspect the Cumulative Multi-Receiver XOR Composition Matrix (`I(X;Y1)=I(X;Y2)=0, I(X;Y1,Y2)=1.0`), test Fallible Counterparty Oracle logs, confirm `exportHousePublicEvidencePacket` refuses `OPERATOR_SECRET_MATERIAL` even in `OPERATOR_PRIVATE_VAULT`, and preview the Four-Way Return Postconditions.

## IV. Scoped Four-Way Return & Honest Cleanup Boundaries

Selecting **Exit & Reset** -> **Execute Verified Exit** strictly separates four outcomes (`executeFourWayCustodyExit`):
1. **`localCleanup`**: Advances the monotonic lifecycle generation counter (dropping any delayed async results), revokes object URLs, scrubs scoped `td613.recon_salon.*` storage keys while leaving unrelated TD613 apps intact, and clears transient DOM inputs.
2. **`privateProcessTermination`**: Sends shutdown to registered isolated local secret boundary handles so secret Buffers are zeroized in RAM before exit.
3. **`hostedSessionReconciliation`**: Reconciles shared-origin HttpOnly operator session cookies with `/api/khonapolit?operation=recon-salon-session` (inapplicable under `file://` standalone).
4. **`residualExternalNotice`**: Explicitly declines any claim of universal physical erasure — V8 transient strings, OS swap/hibernation, browser history, or observations already sent to external RPC providers remain outside client-side software control.
