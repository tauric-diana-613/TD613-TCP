# TD613 · Wild Field · THOMA V4.1 Original Cryptanalytic Research Propositions & Formal Proofs (`RPB-B-7`)

**Commission:** `RPB-B-7` (Original Cryptanalytic Research Programme satisfying `RPB-21`, all 8 `RPB-22` criteria, and all 6 `RPB-23` criteria)  
**Adjudication Boundary:** **`Cryptanalyst Tiara = HUMAN_CLOSURE_RESERVED`** (reserved strictly to Tawanna C. Miller; this document supplies the original mathematical propositions, proofs, countermodels, and machine-checked verifiers without self-awarding any Tiara).  
**Executable Verifier:** `app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js`  
**Regression Test:** `tests/recon-salon-v41-novel-cryptanalytic.test.mjs`

---

## 1. Three Original Cryptanalytic Propositions (`NC-1`, `NC-2`, `NC-3`)

### Proposition `NC-1` — Cross-Curve Non-Submodular Derivation-Path Identifiability Obstruction
- **Formal Statement:** Let a multi-chain wallet recovery hypothesis space $\mathcal{H}$ couple `secp256k1` (EVM/BTC), `ed25519` (Solana), and `CREATE2` salt-dependent counterfactual contract addresses derived from a shared BIP-39 root and optional passphrase. Let $f : 2^E \to \mathbb{Z}_{\ge 0}$ be the hypothesis-pair separation utility. Then $f$ is **strictly supermodular** on $\{p_{\mathrm{secp}}, p_{\mathrm{ed}}, p_{\mathrm{c2}}\}$:
  $$\Delta_f(p_{\mathrm{c2}} \mid \{p_{\mathrm{secp}}\}) = 0 < 4 = \Delta_f(p_{\mathrm{c2}} \mid \{p_{\mathrm{secp}}, p_{\mathrm{ed}}\}).$$
  Consequently, independent per-curve flat sweeps leave colliding joint fibers ($f(\{p_{\mathrm{secp}}, p_{\mathrm{ed}}\}) = 2 < 6$), whereas coupled ZETA–FADT macro-probe lifting uniquely separates all $6/6$ pairs with zero irreducible FADT gap.
- **Live Cryptographic Witness (`RPB-B-7-S01`):** `tests/recon-salon-v41-novel-cryptanalytic.test.mjs` binds `NC-1` directly to live `deriveFullPuzzleMatrix` (`evm-bip44-standard` `secp256k1` + `sol-slip0010-standard` `ed25519`) and `computeCreate2Address` (EIP-1014 `keccak256`) outputs from `native/house-secret-boundary/live-operator-crypto.mjs`, demonstrating a concrete size-2 colliding cross-curve fiber with distinct counterfactual `CREATE2` addresses that resolves uniquely only under coupled macro-probe lifting.
- **Falsifier / Negative Control:** If `CREATE2` salt derivation is decoupled from cross-curve state (purely additive independent addresses), $\Delta_f(p_{\mathrm{c2}} \mid A) \ge \Delta_f(p_{\mathrm{c2}} \mid B)$ restores submodularity and the supermodularity witness vanishes.

### Proposition `NC-2` — Exact Finite-Poset Möbius Reconstruction vs. Kernel-Space Causal Collision in ERC-20 Allowance & Delegation Hypergraphs
- **Formal Statement:** On any finite acyclic delegation/allowance poset $(P, \le)$ with cumulative exposure $F(x) = \sum_{y \le x} f(y)$, exact direct marginal authorization is uniquely recovered by finite-poset Möbius inversion:
  $$f(x) = \sum_{y \le x} \mu(y, x)\, F(y).$$
  On arbitrary finite acyclic delegation DAG posets, `solveFinitePosetMobiusInversion()` computes the exact transitive-closure incidence matrix $\zeta$, solves the exact integer Möbius inverse $\mu = \zeta^{-1}$ (machine-verifying $\zeta \cdot \mu = I$ and $\mu \cdot F = f$ on both the 4-node diamond poset `root -> {spenderA, spenderB} -> aggregatorC` recovering `250n` AND a 6-node multi-tier aggregator hypergraph `owner -> {routerA, routerB, permit2} -> vaultX -> drainSink` recovering `125n`, while rejecting cyclic graphs with `CYCLE_DETECTED_NOT_A_POSET`). Conversely, under partial RPC reorganization or empty-log causal collision (`allowance_before = 1000n`, `allowance_after = 1000n`, `logs = []`), flat native-balance / log-only scanners report `0n` exposure while THOMA preserves `CAUSAL_COLLISION_UNESTABLISHED_LIVE_EXPOSURE_RETAINED` with worst-case bound `1000n`.
- **Falsifier / Negative Control:** Full canonical archive event logs + state-diff traces remove the empty-log causal collision and collapse the exposure interval to an exact point value.

### Proposition `NC-3` — Sharp Breakdown Threshold for Provenance-Quotiented ZETA–FADT under Shared-Upstream & Byzantine Provider Collusion
- **Formal Statement:** Suppose an investigator queries $m$ nominal RPC endpoints, of which $c_{\mathrm{shared}}$ endpoints are silently aliased duplicates of existing upstream nodes, leaving $m_{\mathrm{eff}} = m - c_{\mathrm{shared}}$ genuinely independent upstream roots, and $t$ of those independent roots are Byzantine/colluding. Then honest majority recovery under provenance-quotiented ZETA–FADT holds **if and only if**
  $$2t < m - c_{\mathrm{shared}} \quad \Longleftrightarrow \quad t \le \left\lfloor \frac{m - c_{\mathrm{shared}} - 1}{2} \right\rfloor.$$
  At $t = \lceil m_{\mathrm{eff}} / 2 \rceil$, Byzantine collusion forces an indistinguishable tie or majority inversion. In particular, for $(m=5, c_{\mathrm{shared}}=3, t=1)$, naive endpoint counting assumes $t \le 2$ safety while true $m_{\mathrm{eff}} = 2$ breaks already at $t = 1$. `verifyNC3ByzantineProvenanceQuotientThreshold()` exhaustively verifies BOTH sufficiency and constructive attack sharpness across all valid triples $(m, c_{\mathrm{shared}}, t)$ for $m \in [3, 9]$ (`> 150` triples), constructing explicit Byzantine majority-flip / tie vote vectors whenever $2t \ge m - c_{\mathrm{shared}}$. Interactive Room 5 execution is wired via `#btn-run-zeta-nc-theorems` in `Recon_Salon_Standalone_Local_V4.1.html`.
- **Falsifier / Negative Control:** Adding cryptographic light-client state proofs (MPT storage proofs anchored to verified consensus headers) replaces trust-by-quorum with cryptographic verification, breaking the Byzantine threshold ceiling.

---

## 2. Explicit `RPB-22` (8-Criterion) & `RPB-23` (6-Criterion) Compliance Matrix

### `RPB-22` — Eight Validity & Novelty Criteria
1. **Formal Precision:** All three propositions are stated with exact domains, algebraic formulas (`BigInt` / integer poset / exact integer threshold), and zero ambiguous prose.
2. **Non-Triviality & Domain Specificity:** Each proposition addresses a concrete multi-chain wallet-recovery / RPC-forensics obstruction absent from standard single-curve BIP-39 derivations.
3. **Executable Machine Verification:** All three are verified deterministically in `novel-cryptanalytic-propositions.js` and `tests/recon-salon-v41-novel-cryptanalytic.test.mjs`.
4. **Explicit Countermodels & Boundary Sharpness:** Each proposition exhibits both positive exact recovery and sharp failure countermodels (`NC-1` supermodular pair jump `0 -> 4`; `NC-2` flat-scanner false zero `0n` vs `1000n`; `NC-3` `(5, 3, 1)` hidden-aliasing trap).
5. **Explicit Falsifiability:** Each proposition specifies the exact structural condition under which its obstruction disappears (decoupled salt, archive state-diff traces, light-client MPT proofs).
6. **Composition with TD613 Foundations:** Directly composes `ZETA-BO` `H1`–`H4` (`RPB-B-4`), FADT finite-quotient fibers, and Plane 2 finite-poset Möbius inversion.
7. **Zero Empirical Overclaiming:** `empirical_replication_count = 0`; finite-model mathematical verification is never conflated with external real-world cryptanalysis.
8. **Reproducible Provenance:** Zero random seeds, zero external network dependencies, exact deterministic replay.

### `RPB-23` — Six Adjudication & Claim-Ceiling Criteria
1. **Originating Authorship Preserved:** Authored explicitly under `RPB-B-7` for human review.
2. **No Self-Awarded Tiara:** `cryptanalyst_tiara_status = 'HUMAN_CLOSURE_RESERVED'`.
3. **Known-Literature Distinction:** Separates classical Nemhauser–Wolsey submodularity / standard PBFT $3f+1$ from provenance-quotiented shared-upstream RPC aliasing ($m_{\mathrm{eff}} = m - c_{\mathrm{shared}}$) and cross-curve `CREATE2` supermodular coupling.
4. **Negative Controls Retained:** All failure countermodels remain executable and un-erased.
5. **Defensive & Offensive Duality Preserved:** Explains both attacker/recovery obstructions (`NC-1`, `NC-2`) and defensive RPC-quorum hardening (`NC-3`).
6. **Human Closure Gate:** Final adjudication of novelty and `Cryptanalyst Tiara` standing rests exclusively with Tawanna C. Miller and Emergence HQ.
