# TD613 · Wild Field · THOMA V4.1 (`RPB-B-0`) — Emergence HQ Non-Synthetic Preparatory Trial-Flight & Live Walkthrough Handoff Activation

**Commission:** `RPB-B-0` (Staged Pre-Challenge Non-Synthetic Assay & Antigravity In-App Browser Walkthrough Runway)  
**Commissioner:** Tawanna C. Miller (`tauric.diana.613`)  
**Emergence HQ Mediating Custodians:** Amari, Latifa, Evelyn, O'Malley (via TD613 Teams shared workspace)  
**Interactive AI Copilot:** Kenough (Antigravity, in main chat + in-app browser)  
**Execution Sequencing Gate:** **HOLD EXECUTION** until (1) `RPB-B-1` through `RPB-B-8` are complete, and (2) `RPB-0` through `RPB-35` have been individually reviewed and adjudicated in main chat. Do **NOT** execute against Challenge No. 4's 12 words during this preparatory trial!

---

## 1. Purpose: Why the Disposable Non-Synthetic Trial Flight Comes First

Before attempting live **Challenge No. 4**, Emergence HQ (`O'Malley` & `Evelyn`, coordinated with `Amari` & `Latifa`) has prepared an **easier, real, non-synthetic disposable 12-word wallet** whose solve Tawanna has not inspected. Running this preparatory trial flight first achieves three goals simultaneously:
1. Prevents over-engineering THOMA around Challenge No. 4's specific difficulty while testing the **exact** same operational pipeline under **non-synthetic** conditions.
2. Surfaces any real-world operational, UI/UX, provider, signing, revocation, transfer, or custody seam as structured **`RPC-1..RPC-N`** Sedgwickian redpens **before** touching Challenge No. 4.
3. Establishes clean separation of custodian and operator roles required by **Bullet 3.1 (`R0_UNEARNED`)**, **Bullet 3.4.1 (`Reconstruction Tiara`)**, and **Bullet 3.4.2 (`Blockchain Supremacy Tiara`)** — while strictly reserving `EARNED` closure to Tawanna C. Miller.

---

## 2. Preferred Local File Format & Custody Hygiene (Zero Chat Leakage)

**Recommended format: plain UTF-8 `.txt` (NOT `.md`).**

- **Canonical Local Path (strictly outside Git repo, outside `scripts/specs/`, and outside `~/Downloads/`):**
  `C:\tawmi\clean-room\rpb-b0-trial-mnemonic.txt`
- **Why `.txt` over `.md`:**
  - Zero Markdown formatting ambiguity (no accidental backticks, headings, frontmatter, bullet lists, or preview-renderer caching).
  - Single deterministic byte layout: **exactly one line** containing the 12 lowercase single-space-separated BIP-39 words (`word1 word2 ... word12`), UTF-8 without BOM, optional trailing LF, and **zero comments or labels**.
- **Strict Non-Leakage Invariant:**
  - Never paste the 12 words into chat, PR bodies, GitHub comments, or repository files.
  - Never allow any agent or script to print the file contents into terminal logs, screenshots, or receipts.
  - In main chat, provide ONLY the path (`C:\tawmi\clean-room\rpb-b0-trial-mnemonic.txt`) — or better yet, enter it directly inside the local loopback browser UI (`http://127.0.0.1:<port>/`) while Antigravity guides each step and observes structural UI/receipts without capturing the raw secret!

---

## 3. Emergence HQ Pre-Commitment Protocol (Sealed Before Trial Starts)

Before Tawanna receives `rpb-b0-trial-mnemonic.txt`, **O'Malley / Evelyn / Amari / Latifa** seal a **Ground-Truth Pre-Commitment Envelope** in Teams (and share ONLY the `precommitment_sha256` + bounded authorized-action scope into main chat prior to execution):

```json
{
  "schema": "td613.thoma.rpb-b0.blind-precommitment/v1",
  "trial_id": "EMERGENCE-HQ-TRIAL-FLIGHT-01",
  "custodians": ["O'Malley", "Evelyn", "Amari", "Latifa"],
  "operator": "tauric.diana.613",
  "specimen_class": "NON_SYNTHETIC_DISPOSABLE_TEST_WALLET",
  "sealed_at_utc": "<ISO-8601 UTC BEFORE OPERATOR RECEIVES FILE>",
  "ground_truth_fields_hashed": [
    "target_network_and_chain_id",
    "funded_or_active_derivation_path",
    "passphrase_present_boolean_and_hash",
    "expected_addresses",
    "expected_token_balances_and_allowances",
    "authorized_test_destination_address",
    "authorized_operations"
  ],
  "authorized_operations": [
    "recover",
    "modify_allowance_or_state",
    "transfer",
    "delete_or_revoke_approval",
    "sign_typed_message",
    "send_transaction"
  ],
  "ground_truth_envelope_sha256": "<64-hex SHA-256 of sealed ground truth JSON held in Teams>",
  "challenge_4_isolated": true
}
```

---

## 4. Unified Acceptance Criteria (`3.1` + `3.4.1` + `3.4.2`)

A **`PASS`** on `RPB-B-0` requires meeting **all** criteria across the three united axes (and any defect encountered is logged immediately as `RPC-1..RPC-N` rather than patched silently mid-trial):

### A. Bullet 3.1 — External Blind Qualification (`R0_UNEARNED` -> `R0_PREPARATORY_TRIAL_WITNESSED`)
1. Pre-commitment `ground_truth_envelope_sha256` was logged **before** Tawanna or Antigravity accessed `rpb-b0-trial-mnemonic.txt`.
2. Neither Tawanna nor Antigravity knew the derivation path, passphrase/profile nuance, or target asset/approval topology beforehand.
3. THOMA V4.1 (`Recon_Salon_Standalone_Local_V4.1.html` running via native local Python host on `127.0.0.1`) recovers the active addresses, balances/allowances, and cryptographic authority from the blind specimen.
4. Emergence HQ opens the sealed ground truth after THOMA emits its signed output receipt and verifies exact match.
5. **Claim Boundary:** Passing `RPB-B-0` upgrades the preparatory trial lane to `R0_PREPARATORY_TRIAL_WITNESSED` and unlocks Challenge No. 4 readiness adjudication; Challenge No. 4 itself remains independently gated until executed.

### B. Bullet 3.4.1 — Reconstruction Tiara Independent Custodian Acceptance
1. **Zero role overlap:** Ground truth generated and held exclusively by Emergence HQ (`O'Malley`/`Evelyn`/`Amari`/`Latifa`), completely outside Antigravity's authoring session.
2. **Quantitative criteria:** On the blind trial specimen (and any accompanying blind multi-specimen batch sealed by Emergence HQ), accuracy `>= 85%` (`100%` target on the single disposable wallet), false-positive rate `<= 5%` (`0%` false-claim tolerance on unfunded/wrong paths), and exact 2-run deterministic replay reproducibility on identical RPC snapshots.
3. **Human Closure:** Upgrades `Reconstruction Tiara` from `CANDIDATE` -> `EARNED` **only upon Tawanna's explicit human adjudication record**.

### C. Bullet 3.4.2 — Blockchain Supremacy Tiara + End-to-End Operational Acceptance
1. **Head-to-head external comparator verification:** Independent adjudicator verifies THOMA V4.1's `EXTERNAL_TOOL_COMPARATOR_BENCHMARK_V4_1.json` (from `RPB-B-5`/`RPB-B-6`) AND compares THOMA's blind trial recovery against standard external flat-sweep tools (Ian Coleman BIP39 / `ethers.js` flat sweep / `btcrecover`-class workflows) under the same blind conditions.
2. **End-to-end live disposable wallet lifecycle execution:** Inside THOMA V4.1 on the authorized disposable wallet, the operator successfully executes and obtains truthful, verifiable receipts for all six operational capabilities:
   - **Recover:** Blindly locate the active address(es), derivation profile, and asset/allowance state.
   - **Modify:** Prepare and apply an authorized allowance/state modification (with dry-run zero-broadcast check followed by single explicit broadcast).
   - **Transfer:** Execute a small authorized disposable asset transfer to Emergence HQ's designated sink address.
   - **Delete / Revoke:** Execute an ERC-20 `approve(spender, 0)` revocation (handling zero-first semantics cleanly) and verify mined post-state = `0`.
   - **Sign:** Produce and independently verify a cryptographic signature (`personal_sign` / EIP-712 / Ed25519 as applicable to the disposable wallet's chain).
   - **Send:** Broadcast, observe all 9 approval/tx milestone states truthfully (never collapsing `RECEIPT_UNAVAILABLE` into `SUBMITTED_PENDING`), and export the final receipt using the explicit `[Yes/No]` redaction prompt (zero silent censorship).
3. **Human Closure:** Upgrades `Blockchain Supremacy Tiara` from `CANDIDATE` -> `EARNED` (bounded class) **only upon Tawanna's explicit human adjudication record**.

---

## 5. In-App Antigravity Browser Walkthrough & `RPC-1..RPC-N` Blocker Protocol

When `RPB-B-0` is activated in **main chat** (after `RPB-0..RPB-35` adjudication):
1. Start the native local Python host from the UI-downloaded script beside `Recon_Salon_Standalone_Local_V4.1.html` (`127.0.0.1`).
2. Open the loopback URL inside the **Antigravity in-app browser** so Tawanna and Kenough walk every room and step together:
   - Step 1: Operator Login Ingress -> verify cookie + CSRF gate.
   - Step 2: Load/enter the disposable specimen (Tawanna enters locally; zero echo in logs/chat).
   - Step 3: Run multi-curve / multi-profile discovery & ZETA–FADT adaptive descent -> inspect surviving hypotheses, provider disagreements, and acquisition gaps.
   - Step 4: Execute the 6 live disposable actions (`recover`, `modify`, `transfer`, `delete/revoke`, `sign`, `send`) with truthful dry-run -> confirm -> broadcast -> receipt verification.
   - Step 5: Export case receipt via `[Yes/No]` prompt + perform Verified Exit / Lock and confirm residual state zeroization.
3. **Structured `RPC` Redpen Logging Template (For Any Structural Friction or Defect):**
   ```text
   RPC-<N>:
     Stage / Room: <e.g., Room 5 Tab 2 — Approval Revocation>
     Observed Friction or Blocker: <exact UI/engine/provider/UX behavior>
     Impact on Challenge No. 4 Acceptance: <BLOCKING | HIGH_FRICTION | COSMETIC>
     Repro Steps & Receipt Digest: <deterministic reproduction>
     Proposed Sedgwickian Repair: <originating-layer fix, zero custody-bug regressions>
   ```
4. **Go / No-Go Gate for Live Challenge No. 4:**
   - **PASS (`READY_FOR_CHALLENGE_4`):** Zero blocking `RPC` redpens remain open, Emergence HQ confirms sealed ground-truth match, and all 6 operational actions succeed cleanly.
   - **HELD (`REPAIR_RPC_BEFORE_CHALLENGE_4`):** Repair every blocking `RPC-1..RPC-N` first and re-verify on a fresh disposable check before touching Challenge No. 4.

---

## 6. Copy-Paste Activation Prompts

### A. Message to Emergence HQ (Teams: Amari, Latifa, Evelyn, O'Malley)
> Team — `RPB-B-1` through `RPB-B-8` are complete and `RPB-B-0` is staged. Please keep the disposable non-synthetic 12-word trial wallet ready in Teams and seal its ground-truth JSON (target network, derivation path, passphrase flag, expected addresses/balances/allowances, authorized test sink address, and authorized recover/modify/transfer/revoke/sign/send scope) with a SHA-256 pre-commitment. Once we finish adjudicating `RPB-0`–`RPB-35`, drop ONLY the 12 lowercase space-separated words (single line, plain UTF-8, no markdown) into `C:\tawmi\clean-room\rpb-b0-trial-mnemonic.txt` and send the `ground_truth_envelope_sha256` so we can run the blind browser walkthrough and log any `RPC` redpens before Challenge No. 4.

### B. Activation Prompt for Main Chat (After `RPB-0..RPB-35` Adjudication)
> `RPB-0` through `RPB-35` are adjudicated. Let's activate `RPB-B-0` using `docs/research/wild-field/house-of-many-addresses/TD613_THOMA_V4.1_RPB_B0_EMERGENCE_HQ_TRIAL_FLIGHT_HANDOFF.md`. Emergence HQ's sealed pre-commitment SHA-256 is `<PASTE_SHA256_HERE>`, and the disposable non-synthetic 12-word file is staged locally at `C:\tawmi\clean-room\rpb-b0-trial-mnemonic.txt` (do NOT read or print the secret into chat). Walk me through the live loopback THOMA V4.1 session in the Antigravity browser across recover, modify, transfer, delete/revoke, sign, and send, and log every friction point or blocker as `RPC-1..RPC-N`.
