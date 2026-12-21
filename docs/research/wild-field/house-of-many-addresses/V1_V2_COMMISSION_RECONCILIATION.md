# TD613 · The House of Many Addresses — V1 vs. V2 Constitutional Reconciliation (Historical Baseline)

> **V4.0 Reconciliation Note:** This document captures the V1/V2 synthetic-only qualification regime (`fbb28e3f`). For the unified THOMA V4.0 operator-secret-gated workbench (supporting live offline `file://`, Companion Python Host, and isolated `daemon.mjs` alongside synthetic controls), see [THOMA_V4.0_TD613_December_Entrant_Challenge_4_Handguide_to_Success.md](./THOMA_V4.0_TD613_December_Entrant_Challenge_4_Handguide_to_Success.md), [TD613_THOMA_V4.0_Unified_Mathematical_and_Research_Kernel_Qualification.md](./TD613_THOMA_V4.0_Unified_Mathematical_and_Research_Kernel_Qualification.md), and [OPERATOR_LOCAL_CALCULATOR_GUIDE_V3.md](./OPERATOR_LOCAL_CALCULATOR_GUIDE_V3.md).

**Commission:** `TD613.WILD.FIELD.RECON.SALON.HOUSE.OF.MANY.ADDRESSES/V2`  
**Predecessor Baseline:** `main` commit `fbb28e3f2f287b51087d213bd094dfada08b7970` (merged PR `#1861`, Issue `#405` receipt `https://github.com/tauric-diana-613/TD613-TCP/issues/405#issuecomment-7835005974`)  
**Release Authority Status:** CLOSED / AT REST (human closure and Issue `#405` remain uninvoked)

## I. Precedence & Superseding Provisions

V1 (`TD613_Recon_Salon_Kenough_Commission_V1.md`) and V2 (`TD613_Recon_Salon_Amari_Commission_V2.md`) are reconciled jointly under V2's constitutional hierarchy:

| Dimension | V1 Provision | V2 Governing Reconciliation | Implemented Contract |
| :--- | :--- | :--- | :--- |
| **Secret Qualification Scope** | Offline operator-custody native binary supporting user-supplied local derivation | Expressly narrowed for research qualification: **synthetic test credentials & published test vectors ONLY** (`external_third_party_mnemonics_prohibited: true`, `live_signing_and_broadcast_prohibited: true`) | `native/house-secret-boundary/daemon.mjs` enforces `synthetic_fixture_declaration === true`; `RESERVED_SUCCESSOR_MODALITY` stays `authorized: false` for live/external wallets while `HOUSE_OF_MANY_ADDRESSES_ANNEX` governs authorized V2 synthetic/public research |
| **Baseline Observation Gate** | Contingent on personal observation of predecessor deployment | Receipt-verified baseline recorded distinctly from human personal observation | `baseline_deployment_receipt` verified in repo + `operator_baseline_personal_observation: 'PENDING_EXPLICIT_OPERATOR_ATTESTATION'` |
| **Separate-Process Secret Boundary** | Never hold secrets in DOM, browser workers, URL, or dev server; no secret leakage in refusal receipts | Strictly preserved | OS Named Pipe (Windows) / `0o600` Unix Domain Socket (POSIX), stdin token bootstrap, zero TCP ports, buffer zeroization, tamper/debugger rejection, zero-echo refusal sanitizer |
| **Receiver-Relative Disclosure** | Three data classes; never serialize `OPERATOR_SECRET_MATERIAL` even in Vault; forbid `WWW` relabeling | Strictly preserved + strengthened | `symbiotic-packets.js` (`HMA_DATA_CLASSES`, `auditDerivationProvenanceRelease`, `exportHousePublicEvidencePacket`) blocks `OPERATOR_SECRET_MATERIAL` even under `OPERATOR_PRIVATE_VAULT` |
| **Western Horizon Shore** | At rest | Strictly preserved | Every module, crosswalk, experiment, and receipt asserts `western_horizon_empirical_credit === 0` (`golden-egg-realization: HELD`) |
| **Giving / Safe Harbor Isolation** | Zero Giving credential sharing; zero frozen V2.1 mutation | Strictly preserved | Zero changes to Giving auth/DB tables, zero new `api/` files (preserved 11-file limit), 20/20 frozen V2.1 (`9d88e3c4`) files byte-identical |

## II. Honest Architectural & OS-Level Limitations

1. **Runtime Language Choice (`Node.js` + OpenSSL `node:crypto`):** Because local build environments vary (Rust/Cargo is not uniformly installed on every operator workstation or standard Node CI runner), the initial separate-process boundary runs in isolated Node.js with zero third-party npm packages (`node:crypto` `secp256k1`, `ed25519`, `sha256`, `sha512`, pure Keccak-256, and dual OpenSSL/pure-JS RIPEMD-160). Buffer zeroization runs deterministically on session lock/exit, while V8 GC strings, OS swap/pagefiles, hibernation images, and privileged kernel inspection remain explicitly documented residual limits (`PLATFORM_SECURITY_POSTURE`). A Rust + `zeroize` + `mlock` + `PR_SET_DUMPABLE=0` hardening port remains a straightforward drop-in behind the fixed IPC envelope schema.
2. **Claim Boundaries Preserved:** Passed synthetic qualifications establish exact finite-world, cryptographic-vector, and information-flow invariants only; they confer zero external empirical credit, zero proof of human asset ownership, and zero production release authority.
