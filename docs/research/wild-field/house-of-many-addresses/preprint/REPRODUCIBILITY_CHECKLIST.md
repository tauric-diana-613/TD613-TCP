# TD613 · THOMA V4.1 Active ZETA-BO Preprint Reproducibility Checklist (`RPB-B-23`)

| Theorem / Proposition | Implementation Surface | Deterministic Offline Verification Command |
| :--- | :--- | :--- |
| **Universal & Active `ZETA-BO` Theorems 1–5 (`H1–H7`, `RBO-POSG`, `NS-01..NS-07`)** | `app/engine/td613-zeta-bo-universal-theorem.js` | `node --test tests/td613-zeta-bo-universal-theorem.test.mjs tests/recon-salon-v41-active-zeta-bo-nc10-nc14.test.mjs tests/dollhouse-zeta-bo-predator.test.mjs` |
| **Exact Rational / Symbolic Verifier (Theorems 1–5 + `NC-10..NC-21` + `NC-4-EXT`/`NC-11-EXT`)** | `scripts/verify-zeta-bo-theorem-sympy.py` | `python3 -B scripts/verify-zeta-bo-theorem-sympy.py` |
| **Lean 4.14 Constructive Kernel Proofs (100% `NC-1..NC-21`, Zero `sorry`)** | `docs/research/zeta-fadt/ZetaBoUniversalTheorem.lean` | `cd docs/research/zeta-fadt && lake build` |
| **Provisional 6th Specialist `ZETA-BO` (`FA`) Predator Engine, 3-Round Adaptive CEGIS, 29/29 Estate-Wide Paranoid Mutation Sensitivity & Live `/dollhouse-audit` Dispatcher Integration** | `app/engine/dollhouse-zeta-bo-predator.js` · `docs/research/zeta-fadt/ZETA_BO_PREDATOR_DOLL_PROVISIONAL_SPEC.md` | `node --test tests/dollhouse-zeta-bo-predator.test.mjs` |
| **Dome-World Ash & Pedagogue `ZETA-BO` Auto-Guard** | `app/engine/pedagogue-zeta-bo-guard.js` | `node --test tests/pedagogue-zeta-bo-guard.test.mjs` |
| **Reconciled `NC-1`–`NC-3` (Dependency-Gated `CREATE2`, Möbius, Quorum)** | `app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js` | `node --test tests/recon-salon-v41-novel-cryptanalytic.test.mjs` |
| **Hardened `NC-4`–`NC-9` (SHA-256 Preimage, EIP-7702, SCC, Holonomy, Closure)** | `app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js` | `node --test tests/recon-salon-v41-nc4-nc6-and-rpb1-35.test.mjs` |
| **Emergent Late-2026 Frontier `NC-10`–`NC-21` (`chain_id=0`, Tropical Max-Flow + Permit2/ERC-4626, Q3 RPC, `SLOAD->CALL/DELEGATECALL` Taint, Stackelberg, L2 Sponsor, QIF `RBO-POSG`, Loom Monoid, ERC-7201, Bounded CEGIS, Silent-Skip `EXTCODEHASH` & Allowance Backdoor, Sedgwickian Alternation Fixpoint)** | `app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js` | `node --test tests/recon-salon-v41-active-zeta-bo-nc10-nc14.test.mjs tests/dollhouse-zeta-bo-predator.test.mjs` |
| **First-Alert (`RPB-B-0.XXIX`) & Atomic Rescue Packet CAS (`RPB-B-0.XXVIII`)** | `native/house-secret-boundary/live-chain-analyzer.mjs` | `node --test tests/recon-salon-v41-bot-first-alert-and-eip7702-bundle.test.mjs` |
| **External Tool Dual-Lane Comparator (`N = 40`)** | `scripts/run-thoma-v41-external-comparator-benchmark.mjs` | `node --test tests/recon-salon-v41-external-comparators.test.mjs` |

- **Claim Ceiling:** `Cryptanalyst Tiara = HUMAN_CLOSURE_RESERVED`; `empirical_replication_count = 0`; zero live external network fetches required to reproduce any formal theorem or unit witness. Live mainnet observations in Section 6 are strictly read-only public blockchain records (zero private keys or secret phrases).
