# TD613 · The House of Many Addresses — Executable TD613 Estate Crosswalk (V2)

**Source Module:** [estate-crosswalk.js](../../../../app/engine/recon-salon-v3/house-of-many-addresses/estate-crosswalk.js)  
**Verification Command:** `npm run qualify:house-of-many-addresses`

## I. Live Executable Probe Summary (8/8 PASS)

All 8 live cross-subsystem probes executed directly against imported TD613 modules passed (see [QUALIFICATION_RECEIPT_HMA_V2.json](./QUALIFICATION_RECEIPT_HMA_V2.json)):

1. **`fadt-reparative-assistance`**: Confirmed `computeFadtFiberBounds` detects `irreducible_gap_cardinality === 1`, `evaluateFadtCoordinateRecovery` restores exact descent via `amount_above_thresh`, and `evaluateFadtDiscrepancyIdentity` verifies equality identity.
2. **`aperture-v32-v33`**: Confirmed `auditTypedEpistemicDeficit` fails closed to `ABSTAIN` on missing geometry, `computeMatrixSvd` resolves rank-2 SPD spectra cleanly, and `estimateTemporalRoute` estimates transitions without claiming backward causation.
3. **`atlas-relational-custody`**: Confirmed `auditAtlasHolonomyHistoryParity` preserves distinct winding histories on equal endpoints (`HOLD_DISTINCT_HISTORY_NOT_ERASED`), `classifyAtlasRelationIdentity` separates `MIRROR_MATES`, and `canonicalSerialize` preserves structured vs. string identity.
4. **`temporal-custodian`**: Confirmed `auditTemporalLedgerNonRetroactivity` detects `RETROACTIVE_HISTORICAL_MUTATION` against immutable prefix logs.
5. **`flowcore-pedagogue-and-cistern`**: Confirmed `comparePedagogueRouteMemory` and `compareCisternRouteMemory` distinguish reordered inquiry paths at matching endpoints (`residue_mp = 667`), while `compileCisternLawReceipt` gates explicit bounded human intent.
6. **`hush-residue-gap-witness`**: Confirmed `buildSourceResidue` emits `status === 'detached'` with `cadenceBodyRisk = 0.07` on relational/symbolic carries — proving pointwise surface metrics miss multi-carrier XOR composition (`I(X;Y1,Y2) = 1.0` bit).
7. **`recon-salon-v3-and-v21`**: Confirmed Plane 1 `analyzeContaminatioAndLineage` deduplicates shared-upstream providers (`N=3 -> n_eff=2`), and V2.1 `analyzeFiniteWorld` witnesses zero direct mutual information `I(T;Z)=0` jumping to `I(T;B|Z)=1` when side info `B` resolves ambiguous worlds.
8. **`safe-harbor-and-western-horizon`**: Confirmed `chooseHarbor` yields explicit protective routing (`mirror.off`) and `claimCeilingSummary()` keeps `golden-egg-realization` and `hidden-retention-training-memory` strictly `HELD` (`western_horizon_empirical_credit === 0`).

## II. Excavated Cross-Estate Bugs & Interface Boundaries (Documented Without Unscoped Mutation)

- **`app/engine/dollhouse-pedagogue-dromological.js:147-156` (Route 4 Entry Adapter):** Route 4 delegates to `compilePedagogueGestureConsequenceAudit(value)`, while HMA reuses `flowcore-pedagogue-route-memory.js` and `aia-cistern-law.js` directly for dromological route-memory and Cistern-gate checks.
- **`app/engine/harbor.js`:** Emits a nominal placeholder string (`receipt_hash`) rather than runtime SHA-256; HMA binds SHA-256 strictly via WebCrypto (`types-and-custody.js`) and Node `crypto`.
- **`app/safe-harbor/app/safe-harbor-authority-verifier.js`:** v2 uses FNV-1a64 for backward compatibility vs. SHA-256 in v3; HMA commits strictly to salted SHA-256.
- **`app/engine/hush-source-residue.js` & `portable-loom-core.js`:** Single-pair surface checks miss cumulative multi-receiver relational joins (`I(X;Y1)=I(X;Y2)=0, I(X;Y1,Y2)=1`); HMA supplies the constructive prototype `ReceiverCumulativeKnowledgeLedger` in [composition-lab.js](../../../../app/engine/recon-salon-v3/house-of-many-addresses/composition-lab.js).
- **Pre-Existing Estate Reused Verbatim:** Full 15-subsystem metadata mapping (`TRANSFER_CLASSES`: `DIRECT_REUSE`, `ADAPTER`, `ANALOGY`, `CONJECTURE`, `REJECTED_TRANSFER`) is queryable programmatically via `TD613_ESTATE_CROSSWALK`.
