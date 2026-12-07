# Practical Invocation Examples

Save the current example payloads to the paths in their command lines. Use the
named repository fixture for the historical Milestone 2 replay.

---

## Example 1: Focused Atlas / FADT Custody Audit

### Scenario
An engineer modifies relation custody logic or stage projections in `app/engine/dollhouse-atlas-relational-custody.js` or `dollhouse-fadt-reparative-assistance.js` and wants to verify that receiver-relative identity, holonomy parity, and finite quotient descent remain intact without running the whole repository test battery.

### Command-Line Execution
```bash
node scripts/run-dollhouse-skill-audit.mjs \
  --input /tmp/focused-custody-audit.json \
  --format human
```

### Programmatic Payload
```json
{
  "task_scope": "CUSTODY_RELATION_DESCENT_AUDIT",
  "evidence_class": "SOURCE_CODE_AUDIT",
  "evidence_references": [
    "app/engine/dollhouse-atlas-relational-custody.js",
    "app/engine/dollhouse-fadt-reparative-assistance.js"
  ],
  "roles": ["ATLAS", "FADT"],
  "include_orchestrator": true,
  "domain_inputs": {
    "ATLAS": {
      "trajectoryA": {
        "endpoint": "REST_CUSTODY_ORIGIN",
        "winding": 0
      },
      "trajectoryB": {
        "endpoint": "REST_CUSTODY_ORIGIN",
        "winding": 0
      },
      "relation_entry": {
        "relation_class": "RECEIVER_INVARIANT",
        "members": ["A", "B"],
        "source_receiver": "R_ALPHA"
      }
    },
    "FADT": {
      "fiberRows": [
        { "support": ["READ", "VERIFY"], "condition": "A" },
        { "support": ["READ", "VERIFY"], "condition": "B" }
      ],
      "action_evaluation": { "action": "READ" }
    }
  }
}
```

### Expected Output
- **Orchestrator Decision:** `SUPPORTED`
- **Consensus:** `PARTIAL_ROLE_SUPPORT` (Atlas and FADT verified; remaining 3 unrequested)
- **Detected Infractions:** `0`
- **FADT:** `READ` is `PERMITTED` across both rows. Occurrence is `UNKNOWN`.
- **Replication Status:** `SYNTHETIC_OFFLINE_FIXTURE` (0 empirical credit)

---

## Example 2: Complete Five-Specialist Audit with Orchestrator Adjudication

### Scenario
A comprehensive pre-merge scientific inspection across all five operational disciplines. Evaluates dromological cadence, SVD numerical stability, holonomy parity, finite quotient bounds, and monotonic service chronology in a single synchronized audit.

### Command-Line Execution
```bash
node scripts/run-dollhouse-skill-audit.mjs \
  --input /tmp/complete-five-specialist-audit.json \
  --format both
```

### Programmatic Payload
```json
{
  "task_scope": "FULL_FIVE_DOLL_PRE_MERGE_INSPECTION",
  "evidence_class": "SYNTHETIC_TEST_FIXTURE",
  "evidence_references": [
    "app/engine/dollhouse-pedagogue-dromological.js",
    "app/engine/aperture-v32-typed-epistemic-deficit.js",
    "app/engine/dollhouse-atlas-relational-custody.js",
    "app/engine/dollhouse-fadt-reparative-assistance.js",
    "app/engine/dollhouse-temporal-custodian.js"
  ],
  "roles": [
    "PEDAGOGUE",
    "APERTURE",
    "ATLAS",
    "FADT",
    "TEMPORAL_CUSTODIAN",
    "ORCHESTRATOR"
  ],
  "domain_inputs": {
    "PEDAGOGUE": {
      "events": [
        { "phase": "NOTICE", "at": 10 },
        { "phase": "ACT", "at": 20 },
        { "phase": "WORLD_ANSWERS", "at": 30 },
        { "phase": "NAME", "at": 40 }
      ]
    },
    "APERTURE": {
      "current_operator": [
        [1.0, 0.0],
        [0.0, 1.0]
      ],
      "covariance_space": "LATENT_METRIC",
      "noise_covariance": [
        [1.0, 0.0],
        [0.0, 1.0]
      ],
      "uncertainty_status": "VALID_DECLARED"
    },
    "ATLAS": {
      "trajectoryA": {
        "endpoint": "STAGE_PR984_PROJECTION",
        "winding": 0
      },
      "trajectoryB": {
        "endpoint": "STAGE_PR984_PROJECTION",
        "winding": 0
      }
    },
    "FADT": {
      "fiberRows": [
        { "support": ["READ", "VERIFY"], "condition": "SAFE" }
      ],
      "action_evaluation": { "action": "VERIFY" }
    },
    "TEMPORAL_CUSTODIAN": {
      "phases": {
        "INGRESS": { "status": "PASS", "entry_id": "entry-001" },
        "EXECUTION": { "status": "PASS", "entry_id": "entry-002" },
        "RELOCK": { "status": "PASS", "entry_id": "entry-003" }
      },
      "required_phases": ["INGRESS", "EXECUTION", "RELOCK"]
    }
  }
}
```

### Expected Output
- **Orchestrator Decision:** `SUPPORTED`
- **Consensus:** `UNANIMOUS_SUPPORT` (All 5 canonical specialists verified)
- **Extension finding:** Aperture replay stability remains `HELD_NOT_YET_WITNESSED` after a single run. Omitting `uncertainty_status` on the Aperture input fails closed as `UNDECLARED_OPERATOR_GEOMETRY` (`ABSTAIN` → `HELD`).
- **Detected Infractions:** `0`
- **Replication Status:** `SYNTHETIC_OFFLINE_FIXTURE` (Shared acquisition adds 0 empirical replication)
- **Authority Boundary:** Zero release authority, human closure required.

---

## Example 3: Historical Milestone 2 Loom Gate Readiness Replay

### Scenario
Pre-flight audit for Milestone 2 Loom Gate (`LOOM_GATE_CUSTODY_GATE`). Tests whether candidate unadmitted returned work with broken return routes, unverified predecessor chains, or missing epistemic observations is properly trapped and held fail-closed.

### Command-Line Execution
```bash
node scripts/run-dollhouse-skill-audit.mjs \
  --input tests/fixtures/dollhouse/examples/milestone-2-loom-gate-readiness.json \
  --scope "MILESTONE_2_LOOM_GATE_READINESS" \
  --format human
```

### Programmatic Payload (`tests/fixtures/dollhouse/examples/milestone-2-loom-gate-readiness.json`)
```json
{
  "task_scope": "MILESTONE_2_LOOM_GATE_READINESS",
  "evidence_class": "SYNTHETIC_TEST_FIXTURE",
  "defect_mode": "SYNTHETIC_FAULT_INJECTION",
  "evidence_references": [
    "app/engine/portable-loom-challenge.js",
    "docs/reentry/RELATION_MAP.md",
    "docs/reentry/EVIDENCE_AND_HOLDS.md",
    "docs/PORTABLE_LOOM_REENTRY_HANDOFF.md"
  ],
  "roles": [
    "PEDAGOGUE",
    "APERTURE",
    "ATLAS",
    "FADT",
    "TEMPORAL_CUSTODIAN"
  ],
  "include_orchestrator": true,
  "domain_inputs": {
    "PEDAGOGUE": {
      "coordinate": "return_state_divergence_and_held_c2",
      "fixture_class": "SYNTHETIC_FAULT_INJECTION",
      "concern": "Broken return promise: interface navigates to #return-review while Marrowline continuation is incomplete."
    },
    "APERTURE": {
      "coordinate": "url_hash_unadmitted_dom",
      "fixture_class": "SYNTHETIC_FAULT_INJECTION",
      "concern": "URL hash does not equal workspace admitted: #return-review URL present while DOM workspace is unadmitted."
    },
    "ATLAS": {
      "coordinate": "predecessor_chain_unverified",
      "fixture_class": "SYNTHETIC_FAULT_INJECTION",
      "concern": "Unverified predecessor chain: returned work candidate missing cryptographic predecessor digest link."
    },
    "FADT": {
      "coordinate": "unconditioned_action_escalation",
      "fixture_class": "SYNTHETIC_FAULT_INJECTION",
      "concern": "Illegal action grant: Export action requested under erased conditioning state without exact quotient support."
    },
    "TEMPORAL_CUSTODIAN": {
      "coordinate": "unreferenced_retry_oblivion",
      "fixture_class": "SYNTHETIC_FAULT_INJECTION",
      "concern": "Chronological oblivion: unreferenced retry attempt lacks predecessor citation or phase monotonic order."
    }
  },
  "options": {
    "allow_synthetic_fault_injection": true
  }
}
```

### Expected Output
- **Orchestrator Decision:** `HELD`
- **Consensus:** `UNANIMOUS_HOLD`
- **Detected Infractions (5):**
  - `HUMAN_CONSEQUENCE_BROKEN_RETURN_PROMISE`
  - `URL_HASH_DOES_NOT_EQUAL_WORKSPACE_ADMITTED`
  - `PREDECESSOR_CHAIN_UNVERIFIED_CUSTODY_FORK`
  - `ILLEGAL_ACTION_GRANT_UNDER_ERASED_CONDITIONING`
  - `UNREFERENCED_RETRY_CHRONOLOGICAL_OBLIVION`
- **Next Permissible Operator Action:** "Auditing held fail-closed. Operator must resolve domain infractions or missing observations before proceeding."
- **Reparative Remediation:** Lists exact per-doll requirements to unlock Milestone 2.

---

## Example 4: Missing conditioning and negative observations

Run this with `node scripts/run-dollhouse-skill-audit.mjs --input /tmp/action-audit.json`.

```json
{
  "source_revision": "WORKING_TREE_UNCOMMITTED",
  "evidence_class": "SYNTHETIC_TEST_FIXTURE",
  "roles": ["FADT", "ORCHESTRATOR"],
  "domain_inputs": {
    "FADT": {
      "fiberRows": [
        { "condition": "supplied", "support": ["ARRANGEMENT"] },
        { "condition": "originated", "support": ["ARRANGEMENT", "ORIGINATION"] }
      ],
      "action_evaluation": { "action": "ORIGINATION" }
    }
  }
}
```

The result reports `CONDITION_REQUIRED` and occurrence `UNKNOWN`. With
`condition: "supplied"`, the selected row yields `REJECTED` and occurrence
`UNKNOWN`. Add `observations: [{"actor":"reviewer","kind":"ASSERTED","occurred":false}]`
to record `DENIED` occurrence. These are distinct questions in the receipt.

## Example 5: Signed challenge, supersession and replay

Use a private store and the signed envelope described in the
[commission record contract](../../../../docs/DOLLHOUSE_COMMISSION_RECORD.md).
Populate each command with the IDs returned by the preceding steps.

1. Custody admits original edition bytes. Link the original to the exact claim
   and keep any comparison with another edition explicitly comparative.
2. An observer signs `CHALLENGE` using the claim, expected decision, evidence IDs,
   ground and reason. For an omitted proposition, use `OPEN_CLAIM` with the
   edition, jurisdiction and supporting original.
3. A separately authorized reviewer signs `READ_ORIGINAL` and
   `RECORD_EXAMINATION` against each required verified retrieval. The reviewer
   signs `RULE` with the exact claim, challenge, expected predecessor,
   examination IDs and scoped disposition. Keep the earlier decision and dissent.
4. When a new claim governs an operation, a duly authorized actor signs
   `BIND_OPERATION_CLAIM` for that operation and current version. A fresh
   `CHECK_USE` can show a cleared prerequisite alongside other blockers.
   Equivalent revisions carry the applicable ruling forward. Material changes
   require renewed review or a scoped applicability attestation.
5. Replaying a committed signed command recovers `HISTORICAL_RECEIPT`, with
   current operational authority false. Use a fresh check or transactional
   materialization under the current version and grants.

A reviewer examining an artistic instruction can witness the mathematical domain, computation, translation rule and delivered passage separately. Record the evidence for each. A comparison with an unchanged proposition can still expose a change in structure, instrument or refractive parameter. Human judgment governs the aesthetic consequence.

## Example 6: Aperture v3.3-alpha Sequential Probe, Scalar-Only & Covariance-Only Audits

### Correlated Observation-Noise Candidate Selection
```json
{
  "source_revision": "WORKING_TREE_UNCOMMITTED",
  "evidence_class": "SYNTHETIC_TEST_FIXTURE",
  "roles": ["APERTURE", "ORCHESTRATOR"],
  "domain_inputs": {
    "APERTURE": {
      "current_operator": [[1, 0]],
      "candidate_probes": [[0, 1], [1, 1]],
      "covariance_space": "OBSERVATION_NOISE",
      "observation_noise_covariance": [[1, 0.9], [0.9, 1]],
      "uncertainty_status": "VALID_DECLARED",
      "sigma_min_floor": 0.1,
      "condition_number_ceiling": 10
    }
  }
}
```
Under $L^{-1}M$ whitening with $\rho = 0.9$, probe index `1` (`[1, 1]`) achieves lower $\kappa_{\text{eff}} \approx 2.322$ than orthogonal probe `[0, 1]` ($\kappa_{\text{eff}} \approx 4.359$). Both `extensions.epistemic_deficit` and `extensions.candidate_probe_stability` are populated; thresholds `0.1` and `10` are fixture-declared local criteria.

### Scalar-Only Observability Audit
Supplying scalar metrics (`latent_dimension`, `current_rank`, `sigma_min`, `condition_number`, `sigma_min_floor`, `condition_number_ceiling`, `uncertainty_status`) without `current_operator` executes `auditTypedEpistemicDeficit` directly rather than falling through to `MALFORMED_OBSERVATION_SCHEMA`.

### Bounded Covariance-Only Refusal Boundary
Supplying `covariance_validation` (or `noise_covariance` / `observation_noise_covariance` without `current_operator` or scalar metrics) executes `validateCovarianceMatrix` and always returns `HELD`: invalid matrices fail under `INVALID_NOISE_GEOMETRY`, while valid SPD matrices hold under `COVARIANCE_ONLY_INCOMPLETE_OBSERVATION_MODEL` because a valid covariance alone never constitutes a complete observation model.

### Finite projection of attributed accounts

Use the ordinary Audit CLI with `roles: ["FADT"]` and a named projection in its domain inputs. This synthetic example asks whether the words alone identify whose position survived an edit.

```json
{
  "source_revision":"WORKING_TREE_UNCOMMITTED","evidence_class":"SYNTHETIC_TEST_FIXTURE",
  "roles":["FADT"],"domain_inputs":{"FADT":{"observation_projection":{
    "rows":[{"id":"m","subject":"gate","position":"maker","reading":"Open."},
            {"id":"u","subject":"gate","position":"user","reading":"Open."}],
    "visible":["reading"],"target":["position"]
  }}}
}
```

On these rows the reduced reading has one fiber. The witness pair m,u preserves the counterexample and the target-reconstruction claim is held. Adding position to visible coordinates restores that target on these rows. A unique string in a tiny sample can also make the check pass accidentally. Interpret relative to declared rows, fields and target. Equal readings can have distinct histories even when their production cannot be recovered. The observation digest identifies supplied data. See the source records to establish actual provenance. An explicit empty list of visible fields tests erasing every coordinate. Independent fidelity, standpoint and reader judgments require their own examination.

Set `compare_positions` to true inside the projection for a finite encounter probe. For each ambiguous visible value, compare the pooled evidence with the same evidence split by declared observer position. A joint-only witness appears when each position represented in that fiber has a consistent target internally and pooling them exposes a counterexample. A position that already contains its own counterexample disqualifies that fiber. With two positions these comparisons provide both single-position omission controls. The finding concerns information in supplied rows. Independent invention, testimony authenticity, the reader's insight and whether such an encounter was necessary for a person to discover it remain separate questions.
