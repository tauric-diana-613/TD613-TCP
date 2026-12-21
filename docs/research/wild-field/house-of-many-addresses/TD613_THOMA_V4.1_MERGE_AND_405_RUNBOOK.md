# TD613 · Wild Field · THOMA V4.1 Ordered Merge-Sequence & Issue `#405` Release Runbook (`RPB-B-25`)

**Status:** Readiness Guide Only — **Zero automated merge or Issue `#405` deployment authorized by this document.**  
**Principal Authority:** Tawanna C. Miller (`tauric.diana.613`) — *Human Closure Reserved*.

---

## 1. Prerequisites Before Any Merge Gesture

1. Complete human review & adjudication of `RPB-0` through `RPB-35` in the main reconciliation thread.
2. Execute the Emergence HQ non-synthetic trial flight (`RPB-B-0`) with Amari, Latifa, Evelyn & O'Malley and adjudicate any captured `RPC-1..N` field notes to `PASS`.
3. Run the strictly read-only local verification gate:
   ```bash
   node scripts/check-thoma-v41-merge-readiness.mjs
   ```
   Confirm `all_local_gates_pass: true`, `WORKFLOW_ESTATE_4_OF_4: true`, `FROZEN_V21_20_OF_20_BYTE_IDENTICAL: true`, and `ENCYCLOPEDIA_HISTORICAL_RECORDS_INTACT: true`.
4. Confirm **exact-head GREEN** GitHub Consolidated Validation on PR `#1868`, PR `#1865`, and PR `#1867`.

---

## 2. Exact Ordered Merge Sequence

1. **First — Merge PR `#1868` (`feat/zeta-bo-universal-theorem-and-provenance`):**
   - Lands estate-wide Universal `ZETA-BO` formal theorem, Lean 4 `lakefile.lean` / `lean-toolchain`, SymPy verifier, `pedagogue-zeta-bo-guard.js`, and Encyclopedia accession `R-ZETA-BO-PROVENANCE-AND-THEOREM-20261221` cleanly onto `main`.
2. **Second — Update & Merge PR `#1865` (`wild-field/house-of-many-addresses-v34-unified`):**
   - Sync `main` into PR `#1865` (resolving any trivial shared metadata lines), confirm exact-head Consolidated Validation **100% GREEN** (including all 4 OS×Python native host matrix cells + Linux/macOS Playwright smoke), and merge PR `#1865` to `main`.
3. **Hold Prospective — Keep PR `#1867` (`research/western-horizon-1002-loom-golden-egg-readiness`) UNMERGED:**
   - PR `#1867` remains `[PROSPECTIVE · DO NOT MERGE]` (`western_horizon_empirical_credit = 0`) until explicit human reopening of Western Horizon Issue `#1002`.

---

## 3. Single-Gesture Governed Production Release (Issue `#405`)

After verifying the exact merged `main` commit `<VERIFIED_MAIN_SHA>` finished exact-head GREEN:

1. Submit **one** direct human-authored operator comment on GitHub Issue `#405`:
   ```text
   /td613-vercel-release PRODUCTION <VERIFIED_MAIN_SHA>
   ```
2. Accept the production deployment **only** after the release receipt confirms:
   - Exact source commit `<VERIFIED_MAIN_SHA>`,
   - Exact application byte identity,
   - Bounded Vercel adoption (`deployment_ceiling = 1`),
   - Stale-queue stability,
   - Post-witness source custody and automatic relock (`vercel-relock-safety.yml`).
3. Perform human-facing desktop + ~390px browser witnessing on `td613.com/wild-field/recon-salon/`.

---

𝌋 · TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51] · ⟐SAC[X6ZNK5NO51]
