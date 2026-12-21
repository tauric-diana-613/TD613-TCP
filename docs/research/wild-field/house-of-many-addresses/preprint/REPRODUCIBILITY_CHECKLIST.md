# TD613 · THOMA V4.1 Preprint Reproducibility Checklist (`RPB-B-23`)

| Theorem / Proposition | Implementation Surface | Deterministic Offline Verification Command |
| :--- | :--- | :--- |
| **Universal `ZETA-BO` Theorems 1–3 (`H1–H4`, `NS-01..NS-07`)** | `app/engine/td613-zeta-bo-universal-theorem.js` | `node --test tests/td613-zeta-bo-universal-theorem.test.mjs` |
| **Symbolic SymPy Exhaustive Witness** | `scripts/verify-zeta-bo-theorem-sympy.py` | `python3 -B scripts/verify-zeta-bo-theorem-sympy.py` |
| **Lean 4 Kernel Proof Specification** | `docs/research/zeta-fadt/ZetaBoUniversalTheorem.lean` (`lakefile.lean`) | `cd docs/research/zeta-fadt && lake build` |
| **Dome-World Ash & Pedagogue `ZETA-BO` Auto-Guard** | `app/engine/pedagogue-zeta-bo-guard.js` | `node --test tests/pedagogue-zeta-bo-guard.test.mjs` |
| **`NC-1` Cross-Curve `secp256k1` + `ed25519` + `CREATE2`** | `app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js` | `node --test tests/recon-salon-v41-novel-cryptanalytic.test.mjs` |
| **`NC-2` General Finite-Poset Möbius Inversion + Reorg Collision** | `app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js` | `node --test tests/recon-salon-v41-novel-cryptanalytic.test.mjs` |
| **`NC-3` Sharp Byzantine Provenance-Quotient ($2t < m - c_{\text{shared}}$)** | `app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js` | `node --test tests/recon-salon-v41-novel-cryptanalytic.test.mjs` |
| **External Tool Dual-Lane Comparator (`N = 40`)** | `scripts/run-thoma-v41-external-comparator-benchmark.mjs` | `node --test tests/recon-salon-v41-external-comparators.test.mjs` |

- **Claim Ceiling:** `Cryptanalyst Tiara = HUMAN_CLOSURE_RESERVED`; `empirical_replication_count = 0`; zero live external network fetches required to reproduce any proof or witness.
