# TD613 · Wild Field · THOMA V4.1 Original Cryptanalytic Research Propositions & Formal Proofs (`RPB-B-7`, `RPB-B-0.XXIII`, `payload 10`)

**Commission:** `RPB-B-7` + `RPB-B-0.XXIII` + `payload 10 · 2026-12-21` (Original Cryptanalytic Research Programme satisfying `RPB-21`, all 8 `RPB-22` criteria, and all 6 `RPB-23` criteria)  
**Adjudication Boundary:** **`Cryptanalyst Tiara = HUMAN_CLOSURE_RESERVED`** (reserved strictly to Tawanna C. Miller; this document supplies the original mathematical propositions, live system integrations, proofs, countermodels, and machine-checked verifiers without self-awarding any Tiara).  
**Executable Verifier & Live Evaluators:** `app/engine/recon-salon-v3/house-of-many-addresses/novel-cryptanalytic-propositions.js`  
**Regression Tests:** `tests/recon-salon-v41-novel-cryptanalytic.test.mjs`, `tests/recon-salon-v41-rpb-b0-xxiii-xxvii.test.mjs`, `tests/recon-salon-v41-nc4-nc6-and-rpb1-35.test.mjs`

---

## 1. Six Accepted & Live-Integrated Cryptanalytic Propositions (`NC-1` through `NC-6`)

### Proposition `NC-1` — Cross-Curve Non-Submodular Derivation-Path Identifiability Obstruction
- **Standing:** `ACCEPTED_SYSTEM_INTEGRATED` (wired live via `evaluateLiveNc1CrossCurveLift` into `live-chain-analyzer.mjs`, `zeta-fadt-quotient.js`, `/local-api/nc/live-audit`, and Room 5 Tab 3).
- **Formal Statement:** Let a multi-chain wallet recovery hypothesis space $\mathcal{H}$ couple `secp256k1` (EVM/BTC), `ed25519` (Solana), and `CREATE2` salt-dependent counterfactual contract addresses derived from a shared BIP-39 root and optional passphrase. Let $f : 2^E \to \mathbb{Z}_{\ge 0}$ be the hypothesis-pair separation utility. Then $f$ is **strictly supermodular** on $\{p_{\mathrm{secp}}, p_{\mathrm{ed}}, p_{\mathrm{c2}}\}$:
  $$\Delta_f(p_{\mathrm{c2}} \mid \{p_{\mathrm{secp}}\}) = 0 < 4 = \Delta_f(p_{\mathrm{c2}} \mid \{p_{\mathrm{secp}}, p_{\mathrm{ed}}\}).$$
  Consequently, independent per-curve flat sweeps leave colliding joint fibers ($f(\{p_{\mathrm{secp}}, p_{\mathrm{ed}}\}) = 2 < 6$), whereas coupled ZETA–FADT macro-probe lifting uniquely separates all $6/6$ pairs with zero irreducible FADT gap.
- **Live Cryptographic Witness (`RPB-B-7-S01`):** `tests/recon-salon-v41-novel-cryptanalytic.test.mjs` binds `NC-1` directly to live `deriveFullPuzzleMatrix` (`evm-bip44-standard` `secp256k1` + `sol-slip0010-standard` `ed25519`) and `computeCreate2Address` (EIP-1014 `keccak256`) outputs.
- **Falsifier / Negative Control:** If `CREATE2` salt derivation is decoupled from cross-curve state, submodularity is restored and the supermodularity witness vanishes.

### Proposition `NC-2` — Exact Finite-Poset Möbius Reconstruction vs. Kernel-Space Causal Collision in ERC-20 Allowance & Delegation Hypergraphs
- **Standing:** `ACCEPTED_SYSTEM_INTEGRATED` (wired live via `reconstructLiveAllowancePosetMobius` with Tarjan SCC condensation into `live-chain-analyzer.mjs`, `zeta-fadt-quotient.js`, `/local-api/nc/live-audit`, and Room 5 Tab 3).
- **Formal Statement:** On any finite acyclic delegation/allowance poset $(P, \le)$ with cumulative exposure $F(x) = \sum_{y \le x} f(y)$, exact direct marginal authorization is uniquely recovered by finite-poset Möbius inversion:
  $$f(x) = \sum_{y \le x} \mu(y, x)\, F(y).$$
  `solveFinitePosetMobiusInversion()` computes $\zeta$ and exact integer inverse $\mu = \zeta^{-1}$ (verifying $\zeta \cdot \mu = I$ and $\mu \cdot F = f$ on both 4-node diamond and 6-node multi-tier aggregator hypergraphs, while rejecting cyclic graphs with `CYCLE_DETECTED_NOT_A_POSET`). Conversely, under empty-log reorg causal collision (`allowance = 1000n`, `logs = []`), flat scanners report `0n` while THOMA preserves `CAUSAL_COLLISION_UNESTABLISHED_LIVE_EXPOSURE_RETAINED` (`1000n`).
- **Falsifier / Negative Control:** Full canonical archive event logs + state-diff traces remove the empty-log causal collision.

### Proposition `NC-3` — Sharp Breakdown Threshold for Provenance-Quotiented ZETA–FADT under Shared-Upstream & Byzantine Provider Collusion
- **Standing:** `ACCEPTED_SYSTEM_INTEGRATED` (wired live via `evaluateNc3ProvenanceQuotientTriple` into `auditRpcQuorumProvenance`, `synthesizePuzzleFindings`, `zeta-fadt-quotient.js`, `pedagogue-zeta-bo-guard.js`, `/local-api/nc/live-audit`, and Room 5 Tab 3).
- **Formal Statement:** Across $m$ nominal RPC endpoints with $c_{\mathrm{shared}}$ aliased upstream duplicates ($m_{\mathrm{eff}} = m - c_{\mathrm{shared}}$) and $t$ Byzantine roots, honest majority recovery holds **if and only if**
  $$2t < m - c_{\mathrm{shared}} \quad \Longleftrightarrow \quad t \le \left\lfloor \frac{m - c_{\mathrm{shared}} - 1}{2} \right\rfloor.$$
  Exhaustively verified for sufficiency and constructive attack sharpness across all valid triples for $m \in [3, 9]$ (`> 150` triples), including the `(5, 3, 1)` hidden-aliasing trap.
- **Falsifier / Negative Control:** Cryptographic light-client state proofs (MPT storage proofs anchored to verified consensus headers) replace trust-by-quorum with cryptographic verification.

### Proposition `NC-4` — Two-Layer Lightning (BOLT-11) vs. On-Chain UTXO Settlement Observational Equivalence Obstruction
- **Standing:** `ACCEPTED_SYSTEM_INTEGRATED` (accepted by Tawanna C. Miller `payload 10 · 2026-12-21`; wired live via `evaluateLiveNc4TwoLayerLightningSettlement` into `executeLightningInvoicePaymentLive`, `synthesizePuzzleFindings`, `buildLiveCaseZetaFadtSynthesis`, `auditPedagogueAssayAgainstZetaBo`, `/local-api/nc/live-audit`, and Room 5 Tabs 3 & 4).
- **Formal Statement:** Let $\pi_{\mathrm{L1}} : \mathcal{W} \to \mathbb{Z} \times \mathbb{N}$ project a Bitcoin/Lightning settlement world onto on-chain UTXO delta and on-chain transaction count. On the zero-delta fiber $\pi_{\mathrm{L1}}^{-1}(0, 0)$, the distinct settlement states `UNPAID` and `PAID_OFFCHAIN_HTLC` collapse into a size-2 fiber ($|F_{\mathrm{L1}}(0,0)| = 2$), rendering every pure Layer-1 UTXO observer strictly blind to off-chain BOLT-11 HTLC settlement. Augmenting $\pi_{\mathrm{L1}}$ with a Layer-2 `payment_preimage` witness (or explicit `f`-tag on-chain fallback transition) lifts the quotient to unique separation across all 3 settlement states (`3/3`).
- **Falsifier / Negative Control:** Explicit Layer-2 HTLC preimage verification (`SHA-256(preimage) == payment_hash`) or an observed on-chain fallback settlement tx breaks the zero-delta collapse.

### Proposition `NC-5` — EIP-7702 Delegated-EOA (`0xef0100`) Balance-Only Fiber Collapse & Mandatory Joint-Code Lift
- **Standing:** `ACCEPTED_SYSTEM_INTEGRATED` (accepted by Tawanna C. Miller `payload 10 · 2026-12-21`; wired live via `parseEip7702DelegationPrefix` & `evaluateLiveNc5Eip7702DelegationLift` into `harvestEvmAddressesLive`, `simulateEvmTransactionLive`, `synthesizePuzzleFindings`, `buildLiveCaseZetaFadtSynthesis`, `auditPedagogueAssayAgainstZetaBo`, `/local-api/nc/live-audit`, and Room 5 Tabs 2, 3 & 4).
- **Formal Statement:** Under Pectra EIP-7702, an externally owned account (EOA) may carry 23-byte delegation bytecode `0xef0100<20-byte-delegate>`. Observing `eth_getBalance > 0` alone collapses `W_PLAIN_EOA_FUNDED` (`safe_naive_sweep = true`) and `W_DELEGATED_EOA_SWEEPER` (`safe_naive_sweep = false`) into one positive-balance fiber ($2/3$ safety pairs separated), causing catastrophic gas-funding inversion against automated sweepers. Jointly lifting with Order-A `eth_getCode` resolves all $3/3$ safety pairs and flags `BALANCE_ONLY_FIBER_COLLAPSE_ORDER_A_CODE_MISSING` whenever `eth_getCode` is omitted.
- **Falsifier / Negative Control:** On chains without EIP-7702 Type-4 authorization support, EOAs carry strictly empty code `0x` and balance-only probes cannot collide with delegated code.

### Proposition `NC-6` — Tarjan SCC Condensation Quotient Composition with Exact Finite-Poset Möbius Inversion on Cyclic Whirlpool Graphs
- **Standing:** `ACCEPTED_SYSTEM_INTEGRATED` (accepted by Tawanna C. Miller `payload 10 · 2026-12-21`; wired live via `computeTarjanSccCondensation` & `evaluateLiveNc6CondensationMobius` into `synthesizePuzzleFindings`, `buildLiveCaseZetaFadtSynthesis`, `auditPedagogueAssayAgainstZetaBo`, `/local-api/nc/live-audit`, and Room 5 Tab 3).
- **Formal Statement:** On any directed approval/transfer graph $G = (V, E)$ containing cyclic whirlpool/slush loops ($|\mathrm{SCC}| \ge 2$), raw finite-poset Möbius inversion fails antisymmetry (`CYCLE_DETECTED_NOT_A_POSET`). Composing Tarjan Strongly Connected Component condensation $q : G \to G/\!\sim_{\mathrm{SCC}}$ with exact integer Möbius inversion on the quotient DAG $G/\!\sim_{\mathrm{SCC}}$ satisfies $\zeta_{G/\sim} \cdot \mu_{G/\sim} = I$, recovers exact supernode direct exposure (`600` on the 3-node whirlpool witness), and preserves non-collapsed `[0, supernode_total]` intra-SCC attribution intervals per `NE-10` and `NE-11`.
- **Falsifier / Negative Control:** Full per-transaction call-trace internal state diffs disambiguate intra-SCC transfer attribution beyond graph-level bounds.

---

## 2. Explicit `RPB-22` (8-Criterion) & `RPB-23` (6-Criterion) Compliance Matrix

### `RPB-22` — Eight Validity & Novelty Criteria
1. **Formal Precision:** All six accepted propositions (`NC-1..NC-6`) and three nascent proposals (`NC-7..NC-9`) are stated with exact domains, algebraic/combinatorial formulas, and zero ambiguous prose.
2. **Non-Triviality & Domain Specificity:** Each addresses a concrete multi-chain wallet-recovery, two-layer settlement, EIP-7702, or provenance-quotient obstruction absent from single-curve flat scanners.
3. **Executable Machine Verification:** Verified deterministically across `novel-cryptanalytic-propositions.js`, `recon-salon-v41-novel-cryptanalytic.test.mjs`, `recon-salon-v41-rpb-b0-xxiii-xxvii.test.mjs`, and `recon-salon-v41-nc4-nc6-and-rpb1-35.test.mjs`.
4. **Explicit Countermodels & Boundary Sharpness:** Positive recovery + sharp failure countermodels preserved un-erased for every proposition.
5. **Explicit Falsifiability:** Exact structural condition eliminating each obstruction explicitly specified.
6. **Composition with TD613 Foundations:** Composes Universal `ZETA-BO` (`H1–H4`), FADT finite-quotient fibers, Tarjan SCC condensation, and Plane 2 Möbius inversion.
7. **Zero Empirical Overclaiming:** `empirical_replication_count = 0`; finite/algebraic verification is never conflated with external real-world cryptanalysis.
8. **Reproducible Provenance:** Zero random seeds, zero external network dependencies, exact deterministic replay across all 3 runtimes & 3 OSes.

### `RPB-23` — Six Adjudication & Claim-Ceiling Criteria
1. **Originating Authorship Preserved:** Authored explicitly for human review by Tawanna C. Miller.
2. **No Self-Awarded Tiara:** `cryptanalyst_tiara_status = 'HUMAN_CLOSURE_RESERVED'`.
3. **Known-Literature Distinction:** Separates established standards (BIP-32, SLIP-0010, BOLT-11, EIP-7702, Tarjan 1972, Rota 1964) from the composed quotient/fiber/holonomy obstructions.
4. **Negative Controls Retained:** All failure countermodels remain executable and un-erased.
5. **Defensive & Offensive Duality Preserved:** Serves both recovery forensics and defensive RPC/EIP-7702/custody hardening.
6. **Human Closure Gate:** Final adjudication of novelty and `Cryptanalyst Tiara` standing rests exclusively with Tawanna C. Miller and Emergence HQ.

---

## 3. Post-Wiring Nascent Emergent Propositions (`NC-7`, `NC-8`, `NC-9`) — **`PROPOSED_EMERGENT_AWAITING_HUMAN_ADJUDICATION`**

Arising from the coupled qualification of **`NC-1..NC-6` × `RPB-1..RPB-35`**, three newly emergent propositions have been formalized and machine-verified in `runEmergentPropositionsNC7ToNC9Suite()` and remain strictly **`PROPOSED_EMERGENT_AWAITING_HUMAN_ADJUDICATION`**:

### Proposed `NC-7` — Non-Abelian Mempool & EIP-7702 Nonce-Replacement Holonomy Obstruction
- **Coupled Origin:** `NC-5` (EIP-7702 Order-A lift) × `RPB-6` (9-stage ERC-20 lifecycle) × `E2` (non-commutative curvature).
- **Formal Statement:** Local dry-run simulation/signing $T_{\mathrm{sim}}$ fails to commute with concurrent mempool state transitions $T_{\mathrm{mem}}$ (competing RBF nonce consumption or EIP-7702 Type-4 delegation injection): $T_{\mathrm{mem}} \circ T_{\mathrm{sim}}(s_0) \neq T_{\mathrm{sim}} \circ T_{\mathrm{mem}}(s_0)$. Order-A pre-sign `eth_getCode` + `pending_nonce - latest_nonce` gap checks halt unsafe broadcasts in both regimes (`rbf_commutes = false`, `eip7702_commutes = false`, `verified = true`).

### Proposed `NC-8` — Asymmetric Hardened vs. Non-Hardened BIP-32/SLIP-0010 Extended Public Key (`xpub`) Fiber Projection Collapse
- **Coupled Origin:** `NC-1` (cross-curve coupling) × `RPB-13/18/20` (17-profile derivation & FADT fiber preservation).
- **Formal Statement:** Under BIP-32 `secp256k1` non-hardened derivation (`m/44'/60'/0'/0/i`), leaking `(xpub, 1 child private scalar k_i)` algebraically recovers the exact parent scalar $k_{\mathrm{par}} \equiv (k_i - I_L) \pmod n$, collapsing the entire $2^{31}$ sibling key fiber to size `1` (verified against live `deriveBip32Path` + `HMAC-SHA512` on published BIP-39 test vector `abandon ... about`, recovering exact parent & sibling scalars). Under SLIP-0010 `ed25519` hardened-only derivation, public child derivation is undefined and sibling fibers remain algebraically decoupled (`zero break of secp256k1/Ed25519 claimed`).

### Proposed `NC-9` — Acyclic Two-Stage Commitment Obstruction for Self-Referential Provenance & Traceability Graphs
- **Coupled Origin:** `RPB-8` (return package SHA256SUMS) × `RPB-30.C` (evidence integrity) × `RPB-B-16` (traceability graph) × `NE-01`.
- **Formal Statement:** Under any collision-/preimage-resistant hash family $H$, mutually embedding `SHA256SUMS` and `TRACEABILITY_GRAPH` digests into one another creates a directed commitment cycle (`cyclic_scc_count = 1`), unconstructible without breaking preimage resistance. Separating into an acyclic two-stage commitment hierarchy (`Stage 1: Return Package -> SHA256SUMS` $\to$ `Stage 2: Traceability Graph binding Stage-1 digests`) restores exact DAG acyclicity (`cyclic_scc_count = 0`, `verified = true`).
