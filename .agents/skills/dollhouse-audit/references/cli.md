# TD613 Dollhouse Skill CLI & Programmatic API Guide

This document describes the CLI entrypoint and programmatic ESM interface for the `/dollhouse-audit` skill.

---

## 1. Command-Line Interface (`scripts/run-dollhouse-skill-audit.mjs`)

### Synopsis

```bash
node scripts/run-dollhouse-skill-audit.mjs [options]
```

### Options

| Flag | Short | Description | Default |
|---|---|---|---|
| `--input <path>` | `-i` | Path to JSON audit specification file (or stream via stdin) | `null` |
| `--role <name>` | `-r` | Specialist role to execute (repeatable or comma-separated) | All 5 + Orchestrator |
| `--no-orchestrator` | | Skip Orchestrator adjudication and run specialists standalone | `false` |
| `--source <rev>` | `-s` | Target source revision / git commit SHA | `git rev-parse HEAD` |
| `--scope <task>` | | Declared task and evaluation scope | `'GENERAL_SCIENTIFIC_AUDIT'` |
| `--class <class>` | | Evidence class (`SYNTHETIC_TEST_FIXTURE`, `SOURCE_CODE_AUDIT`, etc.) | `'SYNTHETIC_TEST_FIXTURE'` |
| `--evidence <ref>` | `-e` | Evidence reference path / artifact name (repeatable) | `[]` |
| `--output <path>` | `-o` | Output file path for receipt artifact (`.md`, `.json`, or base) | `null` |
| `--allow-overwrite` | `-w` | Authorize overwriting existing artifact file | `false` |
| `--strict-provenance` | | Enforce strict local git history check on source revision | `false` |
| `--format <mode>` | | Console output mode: `human` (default), `json`, or `both` | `'human'` |
| `--help` | `-h` | Display usage instructions and examples | |

### Exit Codes

- `0`: The bounded overall audit is **SUPPORTED**. An extension property can still be held, and a signed ruling can record an adverse disposition without failing the execution that records it.
- `1`: The overall audit is held, the invocation failed, or writing the requested receipt failed. Read the receipt for the scope and reason.
- `2`: Invalid CLI invocation arguments or missing input file.

---

## 2. Input JSON Specification Schema

When passing `--input <file.json>`, the JSON file adheres to the following structure:

```json
{
  "source_revision": "f28b1c54604afaa2d0b71d752b007808b70d8ef5",
  "task_scope": "MILESTONE_2_LOOM_GATE_READINESS",
  "evidence_class": "SOURCE_CODE_AUDIT",
  "evidence_references": [
    "app/engine/portable-loom-challenge.js",
    "docs/reentry/RELATION_MAP.md"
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
      "events": [
        { "phase": "NOTICE", "at": 10 },
        { "phase": "ACT", "at": 20 },
        { "phase": "WORLD_ANSWERS", "at": 30 },
        { "phase": "NAME", "at": 40 }
      ]
    },
    "APERTURE": {
      "current_operator": [[1.0, 0.0], [0.0, 1.0]],
      "covariance_space": "LATENT_METRIC",
      "noise_covariance": [[1.0, 0.0], [0.0, 1.0]],
      "uncertainty_status": "VALID_DECLARED"
    },
    "ATLAS": {
      "trajectoryA": { "endpoint": "REST_CUSTODY_ORIGIN", "winding": 0 },
      "trajectoryB": { "endpoint": "REST_CUSTODY_ORIGIN", "winding": 0 }
    },
    "FADT": {
      "fiberRows": [{ "support": ["READ", "VERIFY"], "condition": "A" }],
      "action_evaluation": { "action": "READ" }
    },
    "TEMPORAL_CUSTODIAN": {
      "phases": {
        "INGRESS": {
          "status": "COMPLETED",
          "entry_id": "service-entry-001",
          "sequence_counter": 1,
          "recorded_at": "2026-10-24T10:00:00.000Z"
        },
        "EXECUTION": {
          "status": "COMPLETED",
          "sequence_counter": 2,
          "recorded_at": "2026-10-24T10:05:00.000Z"
        },
        "RELOCK": {
          "status": "COMPLETED",
          "sequence_counter": 3,
          "recorded_at": "2026-10-24T10:10:00.000Z"
        }
      },
      "required_phases": ["INGRESS", "EXECUTION", "RELOCK"]
    }
  },
  "options": {
    "allow_synthetic_fault_injection": false
  }
}
```

---

### Aperture v3.3-alpha Input & Disposition Semantics

- `domain_inputs.APERTURE` accepts matrix-operator inputs (`current_operator`, optional `candidate_probes`, optional `covariance_space` + `observation_noise_covariance` or `noise_covariance`), scalar-only observability inputs (`latent_dimension`, `current_rank`, `sigma_min`, `condition_number`, `sigma_min_floor`, `condition_number_ceiling`), explicit `candidate_probe_stability`, explicit `covariance_validation` (`validateCovarianceMatrix`), and direct `matrix` SVD.
- Explicit `uncertainty_status` (`VALID_DECLARED`, `UNDECLARED`, `INCOMPLETE`, `INVALID`) is required on epistemic-deficit and candidate-probe calls; omitted `uncertainty_status` abstains fail-closed (`UNDECLARED_OPERATOR_GEOMETRY`).
- Thresholds (`sigma_min_floor`, `condition_number_ceiling`, `max_covariance_condition_number`) are local fixture/operator criteria (`OPERATOR_DECLARED_LOCAL`), never universal laws.
- Candidate-pool outcomes preserve five distinct states in `aperture_adjudication.candidate_pool_status`: no pool declared, qualified candidate found, unavailable/exhausted empty pool (`HELD`), all supplied candidates failed qualification (`HELD`), and justified `ASK_NOTHING` (preserved even when redundant candidates are supplied).
- Valid covariance matrices supplied without an operator or scalar observability model hold fail-closed (`COVARIANCE_ONLY_INCOMPLETE_OBSERVATION_MODEL`); a valid covariance alone never acquires standing as a complete observation model.

### Action and evidence semantics

Read a typed action at `specialist_findings[].extensions.action_evaluation`.
Its `disposition` answers whether the supplied premises allow the named action.
`CONDITION_REQUIRED` identifies a missing condition for an action supported in only some rows.
`REJECTED` identifies an action unsupported under the supplied premises or selected condition.
`occurrence` separately records `UNKNOWN`, `DENIED`, `REPORTED`, `DISTINCT_EVENTS`, `DISPUTED`, or `INVALID`.
An omitted observation stays `UNKNOWN`. An observation with Boolean `occurred: false` can yield `DENIED`.
Malformed fields such as a string `"false"` yield `INVALID_ACTION_INPUT`. A witnessed observation names its evidence ID.
These inputs describe a mathematical check and any reported occurrence. Authenticate originals and review decisions through custody.
The legacy boolean remains available for historical replay.

### Signed commission record

Supply an optional top-level `commission_record: { command, signature }` using the
[commission record contract](../../../../docs/DOLLHOUSE_COMMISSION_RECORD.md).
The host configures `TD613_DOLLHOUSE_COMMISSION_DIRECTORY` and
`TD613_DOLLHOUSE_OPERATOR_PUBLIC_KEY_FILE`, or supplies a trusted
`commissionStore` option to the dispatcher API. Keep original-bearing receipts and keys private.
Use Design for `PREPARE_DESIGN` and `MATERIALIZE`. Use Audit for signed challenges,
original retrieval and examination records, scoped rulings, historical inspection and
fresh `CHECK_USE`. Review grants, evidence links and supersession are edition and claim scoped.

Read `primary_decision` for primary adjudication, `overall_decision` for
the audit outcome, and `nested_extension_holds` for each unresolved extension
property. Inspect `missing_inputs` and the specialist details. With a signed command,
`commission_record` describes that exact action or ruling. Current operation
authority is explicit and scoped to the named operation and evaluation. A
`HISTORICAL_RECEIPT` includes the preserved outcome and
`authorizes_current_operation: false`. Keep human closure reserved.

## 3. Programmatic ESM API

Import the dispatcher directly in JavaScript / TypeScript:

```javascript
import { runDollhouseSkillAudit } from './app/engine/dollhouse-skill-dispatcher.js';

const { machine_receipt, human_receipt, exit_code } = await runDollhouseSkillAudit({
  source_revision: 'f28b1c54604afaa2d0b71d752b007808b70d8ef5',
  task_scope: 'PRE_MERGE_AUDIT',
  roles: ['ATLAS', 'FADT'],
  include_orchestrator: true,
  domain_inputs: {
    ATLAS: { ... },
    FADT: { ... }
  }
});
```

### Return Signature

- **`machine_receipt`** (`Object`):
  - `schema`: `'td613.dollhouse.skill-audit-receipt/v1.0'`
  - `invocation_id`: Unique invocation hash
  - `timestamp`: ISO-8601 string
  - `source_revision`: Exact git commit SHA or declared revision
  - `task_scope`: Declared scope string
  - `evidence_class`: Evidence class string
  - `roles_requested`: Array of requested roles
  - `roles_executed`: Array of executed roles
  - `missing_inputs`: Array of roles lacking input
  - `specialist_findings`: Array of per-role findings
  - `detected_infractions`: Array of unique infraction strings
  - `orchestrator`: Adjudication object (decision, consensus, replication status)
  - `primary_decision`: Orchestrator's primary adjudication before dossier and receipt-writing outcomes, or `NOT_RUN` for standalone specialists
  - `overall_decision`: Overall disposition for this audit, including provenance and receipt failures
  - `nested_extension_holds`: Named extension properties with their held status
  - `commission_record`: Result of the signed command when supplied, including any scoped authority or historical recovery
  - `unresolved_questions`: List of open questions
  - `next_permissible_action`: Actionable guidance for operator
  - `execution_duration_ms`: Execution time in milliseconds
- **`human_receipt`** (`string`): GitHub-flavored markdown summary.
- **`exit_code`** (`number`): Process result for the bounded audit.

Read each event in `event_occurrences`. A reported grant and a denied attempt can coexist. Conflict within the same predicate stays disputed. `CHECK_USE` covers registered operation prerequisites. `PREPARE_DESIGN` also checks the version and writer access to each deliverable source. A historical receipt grants no present use.
