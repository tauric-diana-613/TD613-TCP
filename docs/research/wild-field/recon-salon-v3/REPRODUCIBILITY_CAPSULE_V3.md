# Recon Salon V3 — Self-Contained Reproducibility & Scientific Qualification Capsule

- **Commission:** `TD613.WILD.FIELD.RECON.SALON.V3.NEON.ENGINEERING/V1`
- **Apparatus Version:** `3.0.0-wild-field` (`recon-salon-observatory/v4.1` THOMA V4.1 presentation + `ReconIR` V1 substrate)
- **Runtime Baseline:** Node 20.3+ and Python 3.10+ (on PATH as `python3` or `py -3`)
- **Branch / Base:** `wild-field/house-of-many-addresses-v34-unified` (stacked on PR `#1861` / `#1846` lineage targeting `main`)
- **Frozen V2.1 Kernel Baseline:** `9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0` (all 20 files preserved byte-identical)
- **Authorized Scope:** Synthetic, locally controlled research and bounded artifact reconstruction only. No inference about private persons or external production systems.

---

## 1. Preserved Checkpoints & Primary Carbon Witnesses

Before accepting comparative restitution (`CR-1` through `CR-8`), the independent Neon scientific checkpoint was sealed and preserved outside repository mutation, and both original Carbon executable witnesses were recovered and verified intact against their continuity-capsule SHA-256 digests:

| Artifact | Role | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| `NEON_INDEPENDENT_ADJUDICATION_CHECKPOINT_V1.json` (sealed scratch checkpoint) | Immutable pre-comparative Neon scientific adjudication | 20,886 | `15611de13b17a1f1666201500ba6c150f854e8580f3721e5770a3e636dbfb842` |
| `C:\tawmi\clean-room\verify_v3_wild_field_theorems.mjs` | Original Carbon V3 wild-field theorem executable witness (`exit 0`) | 12,514 | `bc565a6e97b001b59c31f9ba525c13bffe4a7bc537b9f00b076f7b576ea991dc` |
| `C:\tawmi\clean-room\run_v4_restitution_and_m1_m4_mixture_assay.mjs` | Original Carbon V4 restitution & M1–M4 mixture assay (`exit 0`) | 39,194 | `ba40e3f107aa3eb861f0909bc99d19ef259364f4d43b084c49bc35906123a511` |

---

## 2. Five-Plane Architecture & `ReconIR` Compositional Substrate

All V3 modules live additively under `app/engine/recon-salon-v3/`, bridged into `app/wild-field/recon-salon/salon-v3-instruments.js` and `recon-salon-presentation.js` (`V3 Five-Plane` default <-> `V2.1 Frozen Archive` toggle `V`).

1. **`recon-ir.js` (`ReconIR` `td613.wild-field.recon-salon-v3.recon-ir/v1`):**
   - Enforces **scientific non-amplification** (`CEILING_RANK(child) <= min parent CEILING_RANK`; verified negative test throws `SCIENTIFIC_NON_AMPLIFICATION_VIOLATION`).
   - Distinguishes composition modes via `VALID_COMPOSITION_MODES` (`MATHEMATICAL_TRANSFORMATION`, `AGGREGATED_EVIDENCE_RECEIPT`, `HYBRID_TRANSFORMATION_AND_AUDIT`) and explicit `dataflow_edges`.
   - Enforces **recursive bundle import qualification** (`exportReconIRBundle`, `importAndQualifyReconIRBundle`, and `verifyReconIR(..., { parentResolver, requireResolvableParents: true })`): fails closed on dangling parents, lineage cycles, tampered ancestor digests, unpropagated `FALSIFIED_HOLD` parents, and imported ceiling amplification.
   - Enforces open-world empirical credit lock (`R0_UNEARNED`), 6/6 mandatory `ATLAS-05` context categories, strict `ATLAS-04` scalar codec (`FINITE`, `UNBOUNDED_POSITIVE_INFINITY`, `INDETERMINATE_NAN`, `MISSING_UNDECLARED`, `NOT_APPLICABLE`), `intervention_authority`, and V2.1 dual-digest envelopes (`canonical_scientific_sha256` vs `execution_receipt_sha256`).
2. **Plane I — Lineage-First Acquisition & De-Eclipsing (`plane1-acquisition.js`):**
   - Tarjan SCC *contaminatio* cycle detection & `origin_lineage_id` effective-sample deduplication (`n_eff`).
   - Per-candidate Cholesky SPD whitening (`ATLAS-03`) with strict `ATLAS-02` `was_eclipsed_before && is_retained_after` verification (`CLAIM-05` `70.7124x` de-eclipse), already-retained negative control (`sigma2 = 1`), and shared-lineage clone rejection (`FALSIFIED_HOLD`).
   - Dual-mode probe selector contrasting Global E-Opt (`lambda_min` / spectral κ) against 1D `c`-Optimal functional targeting (`OBJ-01` `OPEN_SUCCESSOR_FINDING`).
   - 3-regime GLS misspecification audit preserving `HXC1_4 = false` (algebraic `W`-invariance on critically determined `m = n`, `ridge = 0` problems).
3. **Plane II — Exact Algebra, Pell Normalization & 4-Valued Mahler (`plane2-exact-algebra.js`):**
   - **`CR-1` ($K_1$ Pell Metrics):** `Rat` (`BigInt`) and exact $\mathbb{Q}(\sqrt{5})$ arithmetic comparing normalized convergent weights `(17,38,85,190)/17` and `(4,9,20,45)/4` against legacy unnormalized `(1,2,5,11)` (`LEGACY_FLOOR_NON_PELL` distortion), verifying Galois $\tau$-parity IFF for rational closure on `T_2`, explicitly logging `parity_split_overcaptures_unseen_tau_conjugate`, rejecting unnormalized residual floor comparisons (`FALSIFIER_P2_UNNORMALIZED_PELL_SCALE`), and separating arithmetic exactness from unmeasured external text-encoder faithfulness (`faithful_encoding_certified: false`).
   - **`CR-2` (4-Valued Float-Free Mahler Certifier):** Outputs strictly one of `CERTIFIED_UNIT_M_EQ_1`, `CERTIFIED_BELOW_PHI_VIOLATION`, `CERTIFIED_AT_OR_ABOVE_PHI`, or `UNRESOLVED_WITHIN_BUDGET` across Kronecker cyclotomic stripping, $M=\phi$ equality boundaries (`x^2 - x - 1`), square-free power decomposition (`(x^3 - x - 1)^2`), **signed palindromic positive & negative Salem Sturm chains** (`R_6(+x)`, `R_6(-x)`, `L_{10}(+x)`, `L_{10}(-x)`), degree-budget overflow (`x^8 - x - 1`), and BigInt computational bit-budget exhaustion (`maxBitBudget`).
   - **`CR-3` (Relational Path-Join & 4-Coordinate Quotient):** Exact `BigInt` Möbius inversion (`+4` vs `0` linear span) plus strictly separated `(1) boolean_compatibility`, `(2) cardinality_multiplicity`, `(3) probability_weighting`, and `(4) acquisition_and_unfolding_cost` with finite NESS curl scope disclaimer.
4. **Plane III — Blind Black-Box Tomography (`plane3-blind-tomography.js`):**
   - **`CR-4` (4-Role Blind Separation):** WeakMap-sealed opaque oracle (`sealOpaqueCounterworldOracle`) preventing leakage of ground-truth mechanism flags or latent tensors into classifier or scorer. Tested across baseline 4D worlds, quiet 2D negative controls, **unseen 5D / soft-M3 regimes**, **deliberately indistinguishable Total-M3-masked `M4` regimes** (honest abstention `ABSTAIN_M4_MASKED_BY_TOTAL_NOVEL_AXIS_SUPPRESSION`), and **inverted-order negative controls** (`INVERTED_AC2_BEFORE_AC3`) failing to detect masked `M3` (`AC-3 < AC-2` demonstrated inside declared counterworlds).
   - **Explicit Modeled Synthetic Oracle Scope:** `oracle.meta.synthetic_scope` stamps `forked_kv_mechanism: 'MODELED_SYNTHETIC_ORDER_DEPENDENT_LATCH_NOT_LIVE_LLM_KV_CACHE'`, `independent_qualification_ceiling: 'SYNTHETIC_CONTROLLED_MODEL'`, `open_world_empirical_credit: 'R0_UNEARNED'`, and `grants_physical_llm_inference_credit: false`.
   - `Y-03`/`Y-04` Loschmidt BCH unlearning wake sign separation (`+t^2[H_0, V]` at $O(t^3)$ vs `-tau^2[H_0, V]` at $O(t^2)$) and `Y-02` credal equivalence (`V_exp = 0.45`).
5. **Plane IV — Custody Fibers, Aperture Coordinates, Stage-5 Survival & $U_{3,6}$ (`plane4-custody-cells.js`):**
   - Longitudinal $G_4 \times G_5$ pullback pinch firewall & Maslov free-energy curve.
   - **`CR-6` (Aperture Preservation + Separated Coordinates):** Reproduces historical Aperture's $\chi = 0$ buffer dead-zone (`R_c = 0.502 < 0.52`, `canonical_aperture_mutated: false`) while surfacing `preventive_preservation`, `emergency_escalation`, and `human_authorization` (`automatic_transition_prohibited: true`) as separately typed coordinates.
   - **`CR-7` (Parameter-Dependent Stage-5 Model):** Cross-checked exact Kolmogorov forward ODE $P(t) = e^{QT}[0, *]$ vs seeded Monte Carlo trajectories, separating `cryptographic_contestability`, `semantic_causal_fidelity`, `institutional_social_recognition`, and `sovereign_disclosure_authority: 'HUMAN_SOVEREIGN_RESERVED'`.
   - **`CR-5` (Exact Bounded-Distance $U_{3,6}$ Ceiling):** Demonstrates `U_{3,5}` over $\mathbb{F}_7$ 2-liar innocent-node framing collision vs `U_{3,6}` over $\mathbb{F}_{257}$ exact 1-error recovery + node pinning, 2-error zero-framing `MULTI_ERROR_DETECTED_HOLD` (refusing actor attribution), and explicit 3-error HOLD + 4-liar-plus-1 collision silent mis-decoding (`proves_general_multi_error_immunity_false: true`).
6. **Plane V — Repeated-Observation Ingress & `P-044` Metamorphic Guard (`plane5-exchange-p044.js`, `compositions.js`):**
   - **`CR-8` (Ingress Noninterference):** $T = 20$ repeated-observation MI & TV distance across body, byte length, latency, and cross-round state; discriminates 4 leaky designs (`I > 0.1` bits) from constant-shape padded batched intake (`I = 0.0` bits), explicitly stamped `FINITE_MODEL_NONINTERFERENCE_WITNESS_NOT_PRODUCTION_SECURITY_PROOF`.
   - **`P-044` Invariance & `C1`–`C5` Compositions:** Live 3-register (`SALON_NOCTURNE`, `LATIFA_VELVET`, `ARCHIVAL_PARCHMENT`) bit-identical kernel & authority SHA-256 invariance, positive relational-ambiance sensitivity, deliberate kernel/authority mutation rejection (`RCA-01`), and all five cross-plane compositions (`C1`–`C5`) with enforced negative controls.

---

## 3. Exact Reproducibility Commands & Receipts

Run from repository root (`C:\td613-worktrees\recon-salon-v3`):

```bash
npm run test:reconstruction-lab
npm run test:recon-salon-v3
npm run qualify:recon-salon-v3 -- --seed 6132026 --format human
node scripts/build-recon-salon-v3-capsule-zip.mjs --out C:\tawmi\clean-room\TD613_Recon_Salon_V3_Portable_Capsule.zip --verify
```

Committed deterministic qualification receipts and file manifests live alongside this document:
- `docs/research/wild-field/recon-salon-v3/QUALIFICATION_RECEIPT_V3.json`
- `docs/research/wild-field/recon-salon-v3/PROVENANCE_MANIFEST_V3.json`
- `docs/research/wild-field/house-of-many-addresses/TD613_THOMA_V4.1_Unified_Mathematical_and_Research_Kernel_Qualification.md`
- `app/wild-field/recon-salon/preview-provenance.json`

---

## 4. Explicit Evidence Ceilings, Known Limitations & Held Boundaries

- **External Blind Empirical Qualification:** `R0_UNEARNED` (strictly synthetic & finite-witness scope).
- **Ingress Security Scope:** `FINITE_MODEL_NONINTERFERENCE_WITNESS_NOT_PRODUCTION_SECURITY_PROOF` (physical/network OS side channels outside the discrete $T$-round finite model remain unmeasured).
- **Stage-5 Competing-Risks Model:** `PARAMETER_DEPENDENT_SYNTHETIC_MODEL_NO_EMPIRICAL_FIT` (hazard matrix $Q$ is parameterized synthetically).
- **$U_{3,6}$ Threshold Scheme:** Bounded-distance tolerance ends strictly at $t = 2$ corrupted shares ($d_{\min} = 4$); $3$ errors trigger HOLD without actor identification and $4+1$ coordinated corruptions admit a collision decoding to a false secret.
- **Unresolved / Open Research & Governance Boundaries:**
  - `OBJ-01`: Global E-Opt vs 1D `c`-Opt divergence (`OPEN_SUCCESSOR_FINDING`).
  - `P-044` human observer coupling ($\Delta_{\text{obs}}$): `HELD` (human study not conducted).
  - Hosted Frontier: `HELD_PENDING_HUMAN_AUTHORIZATION`.
  - Western Horizon `#1002`: `AT_REST_GOLDEN_EGG_UNEARNED`.
  - Canonical Aperture `classification_replay_stability`: `HELD_NOT_YET_WITNESSED`.
  - Release / Production Deployment: `ISSUE_405` boundary respected (no merge, no production deployment).
