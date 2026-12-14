# TD613 · Wild Field — Reciprocal Reconstruction Salon Participant Operating Procedure (V2.1)

- **Audience:** Tawanna C. Miller, O'Malley, Atilla, and expressly authorized voluntary collaborators
- **Apparatus Version:** `2.1.0-wild-field`
- **Authority Notice:** This packet defines the operating procedure ONLY. **Zero concealed qualification challenges have been generated on participants' behalf.** No participant is required to disclose personal communications, private model histories, or sensitive third-party material.
- **Unresolved Scientific Hold (Visible):** Canonical Aperture `classification_replay_stability = HELD_NOT_YET_WITNESSED` remains open and does **not** block voluntary Salon pilot execution provided all packets record this hold transparently and do not claim canonical Aperture replay closure.

---

## 1. Lawful Material & Confidentiality Rules

1. Author challenges exclusively from **synthetic** or **expressly self-authored / licensed experimental material** (`lawfulMaterialLicense`).
2. Never include personal communications, private model histories, credentials, donor PII, or unconsented third-party records.
3. Keep the **Custodian Local Vault Envelope** (`custodianLocalVaultEnvelope`, containing `groundTruthPayload`, `custodianOpeningSecret.saltHex`, `parametersOpeningSecret.saltHex`, and any private ECDSA signing key `private_key_jwk`) strictly **offline on the Custodian's local machine** until Stage 5 (Revelation).
4. **Trust-Boundary Notice (`L3_CROSS_PARTY_OFFLINE_CUSTODY`):** Internal SHA-256 hashes and packet state strings verify byte consistency only; they do **not** independently establish external historical chronology or participant identity. For blind qualification, participants SHOULD:
   - generate local ECDSA P-256 identities (`createAuthenticatedParticipantIdentity`) and exchange public key JWKs out-of-band before the round begins; and
   - attach an independently witnessed pre-revelation anchor (`externalWitnessAnchor`, e.g., a Git commit hash, signed email timestamp, or shared out-of-band hash post) to the Stage 2 `COMMITTED` digest before releasing the Stage 3 observation packet.

---

## 2. Step-by-Step 7-State Lifecycle Procedure

```text
DRAFT -> COMMITTED -> ADMITTED -> RECONSTRUCTION_COMMITTED (Phase 1 digest -> Phase 2 disclose)
      -> REVEALED -> SCORED -> ARCHIVED
      (or terminal WITHDRAWN / INVALIDATED at any pre-terminal stage)
```

### Stage 1 & 2 · Challenge Creation & Salted Commitment (Author + Custodian)

1. Choose an unused `challengeId` (e.g., `SALON-2026-TAWANNA-01`), set `estate: EXPERIMENTAL_ESTATES.FRESH_COLLABORATOR`, declare the exact `targetProperty` (from the 9 `RECONSTRUCTION_TARGETS`) or open-candidate property target specification, and record preregistered scoring criteria.
2. Call `createSalonChallengeDraft(...)` followed by `commitSalonChallenge(draft, { groundTruthPayload, experimentalParameters, permittedEvidenceManifest, evaluationMethodology, custodianPrivateKeyJwk, externalWitnessAnchor })`.
3. Save TWO separate files:
   - **Local Custodian Secret Vault (DO NOT SHARE):** `custodianLocalVaultEnvelope` (contains both 256-bit salts `custodianOpeningSecret` and `parametersOpeningSecret`).
   - **Portable Committed Packet (SHAREABLE):** `exportSalonPacketJson(packet)`. Confirm `validateSalonPacketStructure(packet).valid === true` and confirm ZERO secrets appear in the portable JSON.
4. Post the public `ground_truth.digest` and `parameters.digest` to an independent witness anchor before admitting the observation.

### Stage 3 · Authorized Observation Packet Admission (Aperture Controller)

1. Construct the sanitized observation `observationZ` (e.g., transformed text $Y$ and any explicitly declared `authorizedSideInfoB`). Never include raw ground truth, answer-key filenames, salts, or metadata leaks.
2. Call `admitSalonObservation(committedPacket, { apertureController, observationZ, authorizedSideInfoB, aperturePrivateKeyJwk })`.
3. Distribute ONLY the sanitized portable observation packet (`extractPortableObservationPacket(admittedPacket)` or `exportSalonPacketJson(admittedPacket)`) to participating Reconstruction Operators.

### Stage 4 · Two-Phase Blind Reconstruction Submission (Operators)

To prevent peer operators from inspecting one another's outputs before locking their own reconstructions, multi-operator rounds MUST use two-phase submission:

1. **Operator Execution (Isolated):** Each operator runs their chosen apparatus (deterministic closed-candidate baseline, open-candidate $\Psi(X)$ reconstructor, manual philological analysis, or separately authorized model) strictly against the portable observation packet. Local automated runs may isolate operator execution via:
   ```bash
   node scripts/run-reconstruction-lab-isolated-operator.mjs < observation_request.json
   ```
2. **Phase 4A (Seal Digest Only):** Call `commitSalonSubmissionDigest(admittedPacket, { collaboratorId, methodologyDescriptor, apparatusRevision, candidateReceipt, operatorPrivateKeyJwk })`. Retain `submissionOpeningSecret.saltHex` locally and share only the updated packet carrying the salted submission digest.
3. **Phase 4B (Disclose Matching Receipt):** Once every participating operator has locked their Phase 4A digest, each operator calls `discloseSalonSubmission(packet, { collaboratorId, candidateReceipt, saltHex })`. The engine verifies exact cryptographic match against the locked Phase 4A digest and refuses Stage 5 revelation if any sealed digest remains undisclosed.

### Stage 5 · Independent Ground-Truth & Parameter Revelation (Custodian)

1. Confirm all operators have completed Phase 4B disclosure and record pre-reveal `auditSalonBlindEligibility(packet)`.
2. Call `revealSalonGroundTruth(packet, { groundTruthPayload, saltHex, parametersPayload, parametersSaltHex })` using the offline Custodian vault secrets.
3. The engine verifies BOTH 256-bit salted SHA-256 commitments fail-closed and **permanently reclassifies** the challenge to `current_estate = DEV_INHERITANCE_POST_REVEAL` and `blind_evidence_exhausted = true`.

### Stage 6 & 7 · Independent Scoring, Receipt Verification & Archival (Evaluator + All Participants)

1. Evaluator executes `scoreSalonChallenge(revealedPacket, { evaluatorId, scorerFn })` using the preregistered methodology. Cross-target single-number participant leaderboards are structurally prohibited (`aggregate_participant_ranking_prohibited: true`).
2. Evaluator seals `transitionSalonTerminal(scoredPacket, SALON_LIFECYCLE_STATES.ARCHIVED, reason)`. Archival fails closed if any stage, digest, opening, or scoring record is missing or inconsistent.
3. **Independent Verification (CLI or Browser Operator UI):** Any participant verifies the final JSON packet independently:
   ```bash
   node scripts/run-reconstruction-lab-salon-cli.mjs verify-packet <archived-packet.json> \
     --ground-truth-salt <GT_SALT_HEX> \
     --parameters-salt <PARAMS_SALT_HEX> \
     --trusted-keys <participant-public-keys.json> \
     --require-archived
   ```
   Or upload/paste into **Tab 7 (Reciprocal Salon & Verifier)** in `app/wild-field/reconstruction-lab/index.html`. Non-zero CLI exit (`1`) or UI `REJECTED_FAIL_CLOSED` badge indicates an integrity failure.

---

## 3. Invalidated / Withdrawn Challenges & Post-Revelation Developmental Accession

- **Invalidation / Withdrawal:** If accidental leakage, ambiguity, or participant withdrawal occurs prior to completion, seal via `transitionSalonTerminal(packet, SALON_LIFECYCLE_STATES.INVALIDATED | WITHDRAWN, explicitReason)`. Never silently delete failed or withdrawn rounds.
- **Post-Revelation Developmental Inheritance:** Once revealed, a challenge is **permanently exhausted as blind qualification evidence** (`blind_evidence_exhausted = true`). It may be accessioned into regression or developmental suites, but **no future run of any revealed challenge receives fresh blind qualification credit** (even after apparatus modification).
- **Distinguishing Demonstrations:** Built-in UI/CLI walkthroughs run strictly under `EXPERIMENTAL_ESTATES.DEMO_SYNTHETIC_WALKTHROUGH` (`is_demonstration_only: true`, `blind_evidence_exhausted: true`) and are permanently rejected as blind evidence.
