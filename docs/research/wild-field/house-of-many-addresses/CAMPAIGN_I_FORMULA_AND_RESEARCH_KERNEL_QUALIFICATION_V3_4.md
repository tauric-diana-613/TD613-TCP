# TD613 · THOMA — Campaign I Formula and Research-Kernel Qualification (V3.4 Reconciled)

**Principal:** `tauric.diana.613`  
**Unified Branch / PR:** `wild-field/house-of-many-addresses-v34-unified` (PR `#1865`)  
**Source Module:** `app/engine/recon-salon-v3/house-of-many-addresses/cryptographic-frontier-kernel.js` (`td613.hma.cryptographic-frontier-kernel/v1`)  
**Reconciled Standalone Deliverable:** `~/Downloads/Recon_Salon_Standalone_V34_Reconciled.html` (`165` bundled ESM modules, `6,819,621 bytes`)  
**Exact V3.4 Standalone SHA-256:** `4680ef47a3a6638ab4694f3bf861e4474a29cd1bb2a1aabe25d51d1510480a52`  
**Supersedes / Reconciles Historical Record:** `Recon_Salon_Standalone_Local.html` (December 19, 2026; SHA-256 `abac8f4f0d5a4113926d84da0bde4a641fee3c487d02e1fed32a269e57393251`)  
**Reconciliation Date:** December 20, 2026  
**Frozen V2.1 Kernel Basis:** `9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0` (`20/20` files preserved byte-identical)  
**Campaign H standing:** `R0–R33` preserved; its fifteen commissioned cryptanalytic redpens remain **PASS** under unified V3.4.  
**Campaign I standing:** `R34–R40` **PASS** for controlled/delivered-product qualification across all three V3.4 runtimes (`STANDALONE_FILE`, `LOCAL_PYTHON_HOST`, `NODE_OS_DAEMON`). Actual external Challenge No. 4 remains **HUMAN RESERVED** (`R0_UNEARNED`).

---

## 1. Why Seven Successor Redpens & V3.4 Reconciliation Lineage

Campaign I opened `R34–R40` rather than silently rewriting Connor’s `R0–R33` directives. The six formulae require cross-cutting semantics shared by several existing redpens, and the 2026 cryptographic frontier mini-corpus adds a versioned source layer that the earlier register never named. Retaining explicit identifiers keeps the inheritance visible and prevents a later reader from mistaking an expanded implementation for the original acceptance text.

During **THOMA V3.4 Unified Reconciliation** (`THOMA-V34-R01` through `THOMA-V34-R89` across Passes 1–7), the Campaign I kernel was integrated directly into the five-room Recon Salon Observatory (Room 5 · Tab 3: **Run Controlled Cryptanalytic Witness (R0–R40)** and **Interactive Formulae 1–6 & R39 / CFK-03–06 Research Laboratory**), hardened for numerical stability and canonical serialization, and reconciled with single-source version automation (`RECON_SALON_PRESENTATION_VERSION = 'recon-salon-observatory/v3.4'`, `THOMA_RELEASE_VERSION = 'V3.4'`, `THOMA_STANDALONE_DEFAULT_FILENAME = 'Recon_Salon_Standalone_V34_Reconciled.html'`) ahead of the upcoming V4.1 commission.

---

## 2. Successor Redpens (`R34–R40` — Reconciled V3.4 Implementation)

### R34 — PASS

> Implement the six supplied cryptographic formulae as executable, typed security-game witnesses with explicit search domains, counterexamples, and refusal states.

The Formula Laboratory executes preimage, collision, information-boundary, signature-verification, and reachability games via recursively frozen typed JSON receipts (`schema: 'td613.hma.cryptographic-frontier-kernel/v1'`). Positive and negative controls distinguish found witnesses, finite-domain exhaustion, collisions, absent identity evidence, posterior entropy increase, unverified signatures, bounded search exhaustion (`BOUND_EXHAUSTED_INCONCLUSIVE`), and unreachable forbidden states.

### R35 — PASS

> Separate digest correspondence, artifact identity, and preimage recovery so no collision or matching digest silently supplies provenance.

`evaluateCollisionIdentityGame` keeps `digest_correspondence`, `collision`, and `identity_established` as distinct predicates, using `canonicalSerialize` (handling `BigInt`, `NaN`, `-0`, `Date`, `RegExp`, `Set`, `Map`, and sorted-key objects) to determine exact input distinctness. A controlled collision returns `COLLISION_WITNESSED` while `identity_established` remains `false` (`identity_evidence_source: 'ABSENT'`) unless separately supplied `independentIdentityEvidence` establishes identity.

This redpen corrects the proposed instruction to treat matching digests as interchangeable with independently established identity. Formula 2 itself demonstrates why that instruction cannot survive: distinct inputs can share a digest.

### R36 — PASS

> Materialize the dual-use information boundary: compute finite-model $H(S)$, $H(S\mid O)$, and $I(S;O)$, preserving both Alpha minimization and Beta maximization objectives.

`evaluateDualInformationBoundary` performs max-scaled overflow-safe probability normalization over admitted finite distributions and computes:
- `prior_entropy_bits`: $H(S)$
- `conditional_entropy_bits`: $H(S\mid O)$
- `posterior_entropy_reduction_bits`: $H(S) - H(S\mid O)$ (with $|x| < 10^{-12}$ snapped cleanly to `0`; negative values emit `POSTERIOR_ENTROPY_INCREASED`)
- `kl_divergence_bits`: $\mathrm{KL}(q \| p) \ge 0$
- `mutual_information_bits`: $\max(0, H(S) - H(S\mid O))$

It carries both objectives in one receipt:

$$\text{Alpha}: \min I(S;O), \qquad \text{Beta}: \max I(S;O).$$

Its claim boundary expressly limits exactness to the admitted finite distributions and notes that pointwise posterior entropy shifts can be negative while $\mathrm{KL}(q \| p)$ and expected $I(S;O)$ remain non-negative.

### R37 — PASS

> Bind signature verification to authority provenance, message, key, and verification result; verification alone must not fabricate key recovery.

`evaluateAuthorityVerificationGame` binds `public_key`, `message_commitment`, `signature_bound`, `verified`, `authority_source`, and `independent_authority_established`. `RECOVERED_AUTHORITY_SIGNATURE_VERIFIED` requires `verified === true` **plus** `authoritySource === 'INDEPENDENTLY_RECOVERED'` and `recoveryEvidence?.established === true`; an otherwise valid tuple returns `SIGNATURE_VERIFIED_AUTHORITY_ORIGIN_UNESTABLISHED`.

- In the delivered browser (Room 5 · Tab 3), the witness generates a fresh WebCrypto ECDSA P-256 keypair, signs a fresh message, verifies it, and lets the operator toggle `INDEPENDENTLY_RECOVERED` / `CLAIMED_ONLY` / `UNKNOWN` provenance explicitly.
- In the V3.4 cryptographic boundary (`native/house-secret-boundary/live-operator-crypto.mjs`), Ed25519 verification remains strictly canonical RFC 8032 by default, with `verifyEd25519WithQualifiedOverride` available only when explicit qualified THOMA witness evidence proves recovery, defeat, or override (`THOMA-V34-R45`).

### R38 — PASS

> Represent contract/security policy as a reachability experiment with distinct defended-system invariant and encountered-system variation views.

`evaluatePolicyReachabilityGame` executes a bounded breadth-first search (`maxSteps`, default `4096`, `canonicalSerialize` visited set) over the declared finite transition system and strictly validates `systemRole ∈ {'TD613_DEFENDED_SYSTEM', 'ENCOUNTERED_SYSTEM'}` (throwing `RangeError` otherwise). The same reachable forbidden set becomes:
- `TD613_INVARIANT_VIOLATION_WITNESSED` for a defended TD613 system (`TD613_DEFENDED_SYSTEM`), or
- `ENCOUNTERED_RESTRICTION_VARIANT_WITNESSED` for an encountered system (`ENCOUNTERED_SYSTEM`).

When no forbidden state is reached within `maxSteps` while unexplored frontier states remain (or `maxSteps < 1`), the engine emits `BOUND_EXHAUSTED_INCONCLUSIVE` (`bound_exhausted: true`) rather than misreporting unreachability.

### R39 — PASS

> Create a temporally versioned discovery-aware security ledger that preserves known attack cost, theoretical baseline, observation history, and confidence changes without retroactive rewriting.

`evaluateDiscoveryAwareSecurity` validates strict ISO-8601 `observedAt` (`VALID_ISO_OBSERVED_AT_REQUIRED`), enforces `knownAttackCost >= optimalAttackCost`, records base-2 security levels (`known_security_bits`, `optimal_security_bits`, `discovery_gap_bits`), and enforces strictly monotonic chronology against `predecessor.observed_at` (a non-advancing or backwards timestamp throws `DISCOVERY_LEDGER_TIME_MUST_ADVANCE`). Later discoveries append rather than rewriting prior epistemic states.

### R40 — PASS

> Install the 2026 cryptographic frontier mini-corpus as a provenance-bound research kernel whose papers, formulas, executable witnesses, unverified claims, and composition warnings remain separately inspectable.

`createFrontierResearchKernel` carries six frozen source records (`CFK-01..CFK-06`), prototype-safe `source_status_counts`, local formula witnesses, discovery snapshots, and a zero-independent-replication claim boundary. Each paper is linked to an executable local instrument in Room 5 · Tab 3 without claiming reproduction of that paper’s proof.

---

## 3. Formulae 1–6: Implemented V3.4 Scope

1. **Preimage game (`evaluatePreimageSecurityGame`):** $H(x) = h$. Exhausts a declared finite candidate set, returns every matching preimage (`FINITE_PREIMAGE_WITNESS_FOUND`) or reports exhaustion (`FINITE_DOMAIN_EXHAUSTED_WITHOUT_PREIMAGE`) with `universal_inversion_claim: false`.
2. **Collision game (`evaluateCollisionIdentityGame`):** $H(x) = H(x'),\; x \neq x'$. Witnesses a collision (`COLLISION_WITNESSED`) while keeping `digest_correspondence` and `identity_established` strictly separate.
3. **Information boundary (`evaluateDualInformationBoundary`):** $H(S\mid O) < H(S)$ and $I(S;O) = H(S) - H(S\mid O)$. Exact finite-distribution calculator sharing one receipt between Alpha (`min I(S;O)`) and Beta (`max I(S;O)`), alongside non-negative $\mathrm{KL}(q\|p)$.
4. **Verification game (`evaluateAuthorityVerificationGame`):** $\operatorname{Verify}(pk, m, \sigma) = 1$. Separates tuple validity from `INDEPENDENTLY_RECOVERED` authority provenance.
5. **Reachability game (`evaluatePolicyReachabilityGame`):** $\operatorname{Reach}(s_0, \pi) \cap \mathcal{S}_{\mathrm{forbidden}} \neq \varnothing$. Returns the exact finite witness path under `TD613_DEFENDED_SYSTEM` vs. `ENCOUNTERED_SYSTEM` and distinguishes `BOUND_EXHAUSTED_INCONCLUSIVE` from `FORBIDDEN_STATE_UNREACHABLE_IN_DECLARED_MODEL`.

---

## 4. 2026 Cryptographic Frontier Mini-Corpus (`CFK-01..CFK-06`)

1. **CFK-01 — Post-AI Cryptography (`eprint.iacr.org/2026/3141`, `PRIMARY_SOURCE_LOCATOR_VERIFIED`):** Implemented via `evaluateDiscoveryAwareSecurity` (discovery-aware security snapshots and monotonic non-retroactive gap ledger).
2. **CFK-02 — Adaptive Leaky LWE (`eprint.iacr.org/2026/2837`, `COMMISSION_SUPPLIED_PRIMARY_LOCATOR_NOT_INDEPENDENTLY_RETRIEVED`):** Implemented conservatively as a joint-transcript finite information boundary (`evaluateDualInformationBoundary`), not a claimed reproduction of the paper’s reduction.
3. **CFK-03 — Leakage-Resilient Computation via Matrix Refreshing (`eprint.iacr.org/2026/2741` / `arxiv.org/abs/2611.04876`, `PRIMARY_METADATA_CORROBORATED`):** Implemented via `evaluateContinualLeakageBound` for $CT\,2^{6\lambda - n/9}$ in log2-domain with exact zero handling (`C === 0 || T === 0`), overflow clamp (`log2Bound >= 1024 -> Infinity`, `probability_upper_bound = 1`), and Pass-7 extreme underflow clamping (`log2Bound <= -1074 -> bound: 0, probability_upper_bound: 0`, verified at `n = 12000`). Evaluates supplied parameters; does not reproduce the authors’ Lean 4 formalization.
4. **CFK-04 — Leakage-Resilient Incompressible Cryptography (`eprint.iacr.org/2026/2461`, `COMMISSION_SUPPLIED_PRIMARY_LOCATOR_NOT_INDEPENDENTLY_RETRIEVED`):** Implemented via `evaluateCompositionNonImplication` ($\mathsf{Security}_L \land \mathsf{Security}_C \not\Rightarrow \mathsf{Security}_{L,C}$).
5. **CFK-05 — Public Key Encryption Secure Against Quantum Leakage (`eprint.iacr.org/2026/1131`, `COMMISSION_SUPPLIED_PRIMARY_LOCATOR_NOT_INDEPENDENTLY_RETRIEVED`):** Implemented via `evaluateConditionalMinEntropy` ($H_{\min}(S\mid E) = -\log_2 p_{\mathrm{guess}}(S\mid E)$) with an explicit classical guessing-probability scope disclaimer and zero quantum-state simulation claims.
6. **CFK-06 — Pantomime (`doi:10.1145/3808340` / `zenodo.org/records/19080639`, `PEER_REVIEWED_PRIMARY_METADATA_AND_ARTIFACT_VERIFIED`):** Implemented via `evaluateConstructiveSimulationWitness` (`canonicalSerialize(realView) === canonicalSerialize(simulatedView)` distinguishing `CONSTRUCTIVE_VIEW_WITNESS_MATCHED` from `CONSTRUCTIVE_VIEW_WITNESS_DIVERGED`).

---

## 5. Executed V3.4 Qualification & Historical Inheritance

### Current V3.4 Reconciled Qualification (December 20, 2026)
- **Recon Salon V3 + Campaign H/I + Pass 1–7 Suite (`npm run test:recon-salon-v3`):** **137/137 PASS** (`0` failures), including full `R0–R40` and `THOMA-V34-R01..R89` controls in `tests/recon-salon-campaign-hi-reconciliation.test.mjs`.
- **Reconstruction Lab (`npm run test:reconstruction-lab`):** **32/32 PASS**; **Sitewide Browser Epoch:** **5/5 PASS**; **Workflow Estate:** **4/4 PASS**.
- **Frozen V2.1 Byte Integrity & Estate Crosswalk:** **20/20** frozen `9d88e3c4` files byte-identical; `15`-subsystem HMA crosswalk `qualified: true`.
- **4-Runtime Playwright Chromium QA (`NODE_OS_DAEMON`, `STANDALONE_FILE`, `LOCAL_PYTHON_HOST_CONTRACT`, `LIVE_PYTHON312_HOST`):** **PASS** across desktop (`1365×880`) and mobile (`390×844`), `0` console/page errors, `0` overflow.
- **Portable Reproducibility Capsule (`C:\tawmi\clean-room\TD613_Recon_Salon_V3_Portable_Capsule.zip`):** `PORTABLE_CAPSULE_SELF_VERIFY=PASSED` (`2,325,796` bytes, `346` entries, SHA-256 `679097dea9a07012ba2f119788aeafc015a1412f9a4504b408d3ac12234ab978` prior to adding this reconciled doc; rebuilt & re-verified on commit).
- **2026 Frontier Scope Alignment (`THOMA-V34-R73`):** Public evidence and research scope uses `FRONTIER_2026` as the 2026 frontier AIINT/CI umbrella stress-testing next-generation reconstruction against Loom and Dome-World defenses.

### Preserved December 19, 2026 Campaign I Origin Record
- Original standalone artifact `Recon_Salon_Standalone_Local.html` (SHA-256 `abac8f4f0d5a4113926d84da0bde4a641fee3c487d02e1fed32a269e57393251`) verified Campaign H + Campaign I vectors with corpus count `6` and `0` page errors after repairing the standalone import map.
- Native five-specialist audit standing: overall `SUPPORTED`, primary `SUPPORTED`, `UNANIMOUS_SUPPORT`, zero detected infractions; generic Aperture single-run extension `classification_replay_stability` remains `HELD_NOT_YET_WITNESSED` (Campaign I separately executes ordered `R39` snapshots and rejects backwards chronology without rewriting the native receipt’s narrower single-run statement).
- Design receipt counterpoint: Alpha and Beta share an evidentiary substrate while retaining non-synthesized objectives and separate claim predicates.

---

## 6. Claim Boundary

Campaign I qualifies executable mathematics, standalone/daemon/Python packaging, browser integration, negative controls, and provenance-aware research inheritance within THOMA V3.4 (see also [CHALLENGE_4_HANDGUIDE_V3_4.md](./CHALLENGE_4_HANDGUIDE_V3_4.md) and [REPRODUCIBILITY_CAPSULE_V3.md](../recon-salon-v3/REPRODUCIBILITY_CAPSULE_V3.md)). It adds zero independent replication credit for any cited paper and supplies no claim that the entrant’s hidden target, unsupplied authority, or external restriction has already been recovered. External results remain dependent on the human operator’s actual trial and retained evidence. Human closure belongs to **Tawanna**.

𝌋 · ⟐SAC[X6ZNK5NO51]
