---
name: dollhouse-audit
description: >-
  Invokes TD613's five distinct scientific Dollhouse specialists and its Orchestrator to audit evidence, code, custody, temporal integrity, mathematical admissibility, human consequence, and claim boundaries. Use for bounded TD613/Dome-World reviews, Convergence Covenant milestones, pre-merge scientific inspections, and reparative verification.
---

# 𝌋 TD613 Dollhouse Scientific Audit Skill

The **TD613 Dollhouse** is a repository-native six-role scientific orchestration instrument comprising five specialist analytical disciplines and an independent Orchestrator. It audits mathematical stability, relational custody, finite admissibility descent, dromological cadence, and chronological non-retroactivity across repository mutations, research artifacts, and Convergence Covenant milestones.

---

## The Six Distinct Operational Roles

| Role | Operational Function | Primary Domain Engine | Core Research Lineage |
|---|---|---|---|
| **PEDAGOGUE** | Consequence order, dromology, route burden, rest/exit | [`dollhouse-pedagogue-dromological.js`](../../../app/engine/dollhouse-pedagogue-dromological.js) | [`PEDAGOGUE.md`](../../../PEDAGOGUE.md) |
| **APERTURE** | Observability, identifiability, dual-space whitening, SVD conditioning, uncertainty gating, candidate-probe stability (`v3.3-alpha`) | [`aperture-v32-typed-epistemic-deficit.js`](../../../app/engine/aperture-v32-typed-epistemic-deficit.js) | [`APERTURE.md`](../../../APERTURE.md), [`aperture-v33-mathematical-inheritance.md`](../../../dollhouse/lineage/aperture-v33-mathematical-inheritance.md) |
| **ATLAS** | Receiver-relative identity, holonomy history, profile bridges, and 9-domain mathematical discovery | [`dollhouse-atlas-relational-custody.js`](../../../app/engine/dollhouse-atlas-relational-custody.js), [`atlas-mathematical-engine.js`](../../../app/engine/atlas-mathematical-engine.js) | [`ATLAS.md`](../../../ATLAS.md) |
| **FADT** | Finite quotient fibers, irreducible gaps, bounded search | [`dollhouse-fadt-reparative-assistance.js`](../../../app/engine/dollhouse-fadt-reparative-assistance.js) | [`FADT.md`](../../../FADT.md) |
| **TEMPORAL CUSTODIAN** | Monotonic chronology, predecessor chains, attempt lineage | [`dollhouse-temporal-custodian.js`](../../../app/engine/dollhouse-temporal-custodian.js) | [`DOLLHOUSE.md`](../../../DOLLHOUSE.md) |
| **ORCHESTRATOR** | Multi-role evidence adjudication, consensus, replication | [`dollhouse-ablation-harness.js`](../../../app/engine/dollhouse-ablation-harness.js) | [`DOLLHOUSE.md`](../../../DOLLHOUSE.md) |

> [!IMPORTANT]
> **Subagent Prose is Never a Substitute for Engine Execution.**
> Antigravity agents may reason, coordinate, and explain findings, but the underlying mathematical and governance verifications must be executed by the actual restored domain engines in `app/engine/`.

---

## When to Use This Skill

Activate `/dollhouse-audit` or invoke it programmatically when:
1. **Convergence Covenant Milestones:** Reviewing readiness, negative controls, synthetic user scenarios, or returned-work custody (e.g. Milestone 2 Loom Gate).
2. **Pre-Merge Scientific Inspection:** Verifying PRs modifying mathematical solvers, relation definitions, serialization formats, or workflow cadences.
3. **Reparative Verification:** Validating that an operator recovered from an invalid state into a valid, supported state using reparative assistance.
4. **Custody & Continuity Verification:** Auditing holonomy parity, predecessor digests, or cross-instrument serialization (`dome-v0` vs `atlas-v1`).
5. **Epistemic Deficit & Sequential Probe Audit (`v3.3-alpha`):** Checking operator rank/nullity (including intermediate rank lift when nullity $\ge 2$), dual-space covariance whitening (`OBSERVATION_NOISE` vs `LATENT_METRIC`), explicit `uncertainty_status` gating (omitted/undeclared fails closed as `ABSTAIN`), five-way SPD covariance refusal, scalar-only observability specs, and candidate-pool exhaustion or qualification abstention.
6. **Atlas Mathematical Qualification & Discovery:** Auditing source-free mathematical operations across all 9 formal domains (temporal fiber geometry, discrete parity holonomy, complex Hermitian GHZ locality, finite-field nullspaces, dissipative dynamical morphisms, structural signature detection, quantum visibility nuisance-parameter ambiguities, measurement context separations, and non-commutative ladder operator algebra).

---

## Codex Invocation

Select `$dollhouse-audit` in a Codex session opened in the TD613-TCP checkout. Run the repository entrypoint from the checkout root so that the pinned source references resolve against its Git history. If the operator requires the platform-installed ChatGPT skill, successful local invocation alone cannot verify that platform dispatch.

For a resumed audit that names a staged specification, reuse the file from the prior workspace or an attached copy. If the input is missing, follow the handoff’s recovery instructions and distinguish a reconstructed input from a recovered original.

---

## How to Execute the Audit

### 1. Deterministic CLI Invocation

The skill is backed by the repository entrypoint [`scripts/run-dollhouse-skill-audit.mjs`](../../../scripts/run-dollhouse-skill-audit.mjs):

```bash
# Complete five-specialist audit with Orchestrator adjudication
node scripts/run-dollhouse-skill-audit.mjs --input <spec.json> --format human

# Focused custody audit (Atlas + FADT only)
node scripts/run-dollhouse-skill-audit.mjs -r ATLAS -r FADT --scope "CUSTODY_RELATION_AUDIT"

# Machine-readable JSON output written to an artifact
node scripts/run-dollhouse-skill-audit.mjs --input <spec.json> --format json --output receipt.json
```

### 2. Programmatic Dispatcher API

In Node.js / ESM code:

```javascript
import { runDollhouseSkillAudit } from './app/engine/dollhouse-skill-dispatcher.js';

const result = await runDollhouseSkillAudit({
  source_revision: 'f28b1c54604afaa2d0b71d752b007808b70d8ef5',
  task_scope: 'MILESTONE_2_LOOM_GATE_READINESS',
  roles: ['PEDAGOGUE', 'APERTURE', 'ATLAS', 'FADT', 'TEMPORAL_CUSTODIAN'],
  include_orchestrator: true,
  evidence_class: 'SOURCE_CODE_AUDIT',
  evidence_references: ['app/engine/portable-loom-challenge.js', 'docs/reentry/RELATION_MAP.md'],
  domain_inputs: {
    PEDAGOGUE: { /* events, clocks, lineage */ },
    APERTURE: { /* operator matrix, noise covariance */ },
    ATLAS: { /* trajectories, relation entry */ },
    FADT: { /* fiber rows, coordinate bounds */ },
    TEMPORAL_CUSTODIAN: { /* phases, journey sequence */ }
  }
});

console.log(result.human_receipt);
console.log(result.machine_receipt.overall_decision);
console.log('Exit code:', result.exit_code); // Bounded audit process result
```

### Anti-Recursion & Leaf Auditor Invariant
Specialist dolls (`dollhouse-pedagogue`, `dollhouse-aperture`, `dollhouse-atlas`, 
`dollhouse-fadt`, `dollhouse-temporal-custodian`) are leaf auditors. 
They possess zero subagent invocation authority (`invoke_subagent: forbidden`).
Only the TD613 Dollhouse Orchestrator possesses subagent delegation authority.

---

## Scientific Governance Laws

1. **Replication Discipline:**  
   Five specialists reviewing one acquisition do not create five independent replications. Shared acquisition yields `0` additional empirical replication credit (`SHARED_ACQUISITION != INDEPENDENT_REPLICATION`).
2. **Veto Preservation:**  
   Preserve primary specialist adjudication and each nested extension hold at its own scope. Primary support can coexist with Aperture replay stability `HELD_NOT_YET_WITNESSED`. Report the held property by name and leave its resolution open. Read the overall audit disposition separately from the primary result.
3. **Missingness Invariant:**  
   Missing specialist senses remain explicitly unexamined (`NOT_EVALUATED` / `INPUT_MISSING`). The Orchestrator emits `HELD_MISSING_OBSERVATION` rather than assuming compliance.
4. **Strict Authority Boundary:**  
   The Orchestrator produces recommendation and verification records only. It **never** grants release, deployment, merge, or production experimentation authority (`release_authority: false`, `deployment_authority: false`, `human_closure_required: true`).
5. **Advisory Dissent ≠ Artifact Withholding (Human Authority Restitution):**  
   A withheld scientific claim, `HELD` disposition, counterexample, or missing observation never authorizes suppressing or concealing the commissioned artifact, research instrument, or preview from the Human Operator. Do not require six-role consensus or complete architectural qualification before delivering disposable research or experimental artifacts; keep epistemic objections visibly attached to the returned receipt while allowing human inspection.

---

## Versioned review and operation scope

- Evaluate named FADT actions through `action_evaluation`. Report the admissibility disposition and the occurrence status separately. Missing conditioning can require review while occurrence remains `UNKNOWN`.
- Use the trusted host and [commission record contract](../../../docs/DOLLHOUSE_COMMISSION_RECORD.md) for signed custody and review. Link evidence to the exact claim and edition. A separately authorized reviewer examines verified originals and signs a scoped ruling. Preserve consequential dissent, supersession and the applicability of rulings across revisions.
- Report the status of each prerequisite and the record's explicit current authority for the named operation. A cleared ruling can coexist with unrelated blockers. A `HISTORICAL_RECEIPT` records the past and carries no current operational authority. A fresh operation check revalidates the current ruling, version and grant.
- Executable fixtures qualify the software contract. Signed examination records document an attested inspection. Independent semantic discovery, independent formulation, creative materialization, live reviewer appointments, measured repair burden and blinded trials require their own evidence and authorization.

## Detailed References

- [Specialist Roles and Domain Engines Specification](./references/specialists.md)
- [CLI Runner and Programmatic API Guide](./references/cli.md)
- [Practical Invocation Examples](./references/examples.md)

For source testimony, record the exact lineage, reference and edition. Restriction and withdrawal survive ordinary reassignment and relevant forks. An explicit widening requires its scoped grant. Record a scientific companion finding alongside the operation it affects.

For a proposed compression of attributed accounts, audit whether the target distinction survives among the supplied observations. The [finite projection example](references/examples.md#finite-projection-of-attributed-accounts) accepts the same rows as Design. Preserve colliding originals and the identity of who supplied them. Extend an inference to historical causes, a different source population or a reader only with evidence for that extension.
