# TD613 Aperture — Bidirectional Synchronization Lane (Cross-Environment Guide)

**Applicable Environments:** Codex, Antigravity, and plain repository-local CLI sessions (Linux, macOS, Windows).  
**Canonical Implementation:** `scripts/lib/aperture-sync-lane.mjs`, `scripts/lib/aperture-pedagogue-package.mjs`  
**CLI Entrypoints:** `aperture:compare`, `aperture:stage`, `aperture:promote-staged`, `aperture:check-sync`, `aperture:export-downloads`, `sync:aperture-release`

---

## 1. Purpose and Governing Law

Aperture exists in two complementary, structurally distinct forms connected by a deterministic, auditable bidirectional transformation:

1. **Repository Canonical Body (`app/aperture/tool.html`):** Hosted inside the stable public shim (`app/aperture/index.html` + `app/aperture/bootstrap.js` + `app/aperture/pedagogue-surface.js` + `app/aperture/counter-tool-discovery.json`) and carrying `<script id="td613-sitewide-reset-preflight" src="/site-epoch-preflight.js?v=20260927-v1"></script>` for `td613.com`.
2. **Shareable Standalone HTML (`Aperture_vX_Y-alpha.html`):** Composed from `app/aperture/tool.html` by `composeShareableApertureHtml()`, which injects `#apertureCounterToolDiscovery` (`<head>`) and `#td613AperturePedagogueSurfaceInline` (`<body>`) and strips the repo-only `/site-epoch-preflight.js` external script tag so the standalone file operates offline with zero external network dependencies.

**Core invariants:**
- Staging (`aperture:stage`) and comparison (`aperture:compare`) are strictly **non-mutating** (writing only to gitignored `.aperture-staging/`).
- Only `aperture:promote-staged` updates `app/aperture/tool.html`, `index.html`, `release.json`, `app/asset-versions.js`, and `app/engine/td613-aperture.js`, and **only** after explicit human authorization.
- **Filesystem modification time (`mtime`) never confers canonical authority.** Experimental rehabilitation editions (`-exp-*`, `-rehab-*`, or `aperture-rehab-version` meta) are distinguished from canonical release candidates and blocked from accidental canonical promotion unless explicitly packaged or overridden.
- Existing versioned Downloads files with differing digests are protected from silent overwrite.
- Frozen inherited schemas (`v2.9.4` doctrine kernel, `v3.0-alpha` Phase 4 bridge receipts, `v0.1`/`vNext` Flow-Core receipts, `v0.2` tomography/Ash schemas, `v1` counter-tool discovery, `v2.9.4-eorfd-deep-static-audit` EORFD lineage, and `classification_replay_stability = HELD_NOT_YET_WITNESSED`) must never be rewritten during version advancement.

---

## 2. Standard Commands (Codex, Antigravity, or CLI)

```bash
# 1. Inspect all Aperture HTML files in Downloads (canonical vs. experimental, versions, digests, mtimes)
npm run aperture:compare -- --discover

# 2. Compare an explicit candidate against installed app/aperture/tool.html (non-mutating)
npm run aperture:compare -- "<path-to-Aperture_v3_3-alpha.html>"

# 3. Stage a reviewed candidate into gitignored .aperture-staging/ (non-mutating)
npm run aperture:stage -- "<path-to-Aperture_v3_3-alpha.html>"
# Produces: .aperture-staging/candidate.html, .aperture-staging/manifest.json, .aperture-staging/report.md

# 4. Promote ONLY after explicit human authorization (enforces exact candidate + repo baseline SHA-256 bindings)
npm run aperture:promote-staged -- \
  --expected-candidate-sha256 <candidate-sha256> \
  --expected-repo-sha256 <repo-baseline-sha256>

# 5. Synchronize derived release artifacts & verify concordance
npm run sync:aperture-release
npm run sync:browser-diagnostics
npm run aperture:check-sync

# 6. Export shareable standalone HTML (canonical wrapper composition; protects immutable Downloads files)
npm run aperture:export-downloads -- "<output-dir>"
```

Explicit selection via positional argument or `APERTURE_CANDIDATE_PATH` is always preferred over automatic discovery when multiple versions or experimental editions coexist in Downloads.

---

## 3. Promotion Digest Bindings & Fail-Closed Guards

`promoteStagedCandidate()` refuses to mutate the repository if any of the following fail:

| Error Code | Condition Detected | Required Operator Action |
| :--- | :--- | :--- |
| `STAGED_MANIFEST_INVALID` | Missing `.aperture-staging/manifest.json` or required SHA-256 bindings | Run `npm run aperture:stage -- "<candidate>"` |
| `STAGED_CANDIDATE_DIGEST_MISMATCH` | `.aperture-staging/candidate.html` was modified after staging | Re-stage and re-review the candidate |
| `INTERVENING_REPO_BASELINE_DRIFT` | `app/aperture/tool.html` changed after staging baseline was recorded | Re-stage against the current repository baseline |
| `EXPECTED_CANDIDATE_SHA_MISMATCH` / `EXPECTED_REPO_SHA_MISMATCH` | Explicit operator SHA-256 pin disagrees with staged artifact or repo | Verify intended digest before retrying |
| `EXPERIMENTAL_CANDIDATE_REQUIRES_CANONICAL_PACKAGING` | Staged file carries experimental `-exp-` / `-rehab-` / `aperture-rehab-version` marker | Package a canonical release HTML (or pass `--allow-experimental` only inside disposable test harnesses) |
| `EXISTING_VERSIONED_ARTIFACT_PROTECTED` | `exportRepoApertureToDownloads()` found an existing versioned HTML with different bytes | Export to a fresh directory or pass `--overwrite-versioned` deliberately |

---

## 4. Post-Promotion Checklist (When Advancing Minor Versions Such as `v3.2-alpha` → `v3.3-alpha`)

`aperture:promote-staged` deliberately updates only the five core sync-lane targets (`app/aperture/tool.html`, `index.html`, `release.json`, `app/asset-versions.js`, `app/engine/td613-aperture.js`) and writes a pre-promotion backup copy at `.aperture-staging/tool.before-promote.html`. A complete minor-version advancement requires all four layers to converge:
1. **Release synchronization:** `npm run sync:aperture-release` (`app/aperture/release.js`, `packages/dome_world_exact/release.py`, `tests/fixtures/aperture-release.json`, `app/browser-engine.js`).
2. **Composition alignment:** `app/aperture/composition.json`, `app/aperture/composition.schema.json`, `app/engine/aperture-composition.js`, and `tests/aperture-composition/*.test.mjs`.
3. **Browser diagnostics synchronization:** `scripts/lib/annex-diagnostics.mjs` followed by `npm run sync:browser-diagnostics` (`app/browser-diagnostics.js`) and `npm run check:generated-sync`.
4. **Downstream version & surface qualification:** `tests/aperture-patch-bay.test.mjs`, `tests/aperture-v32-identity-singularity*.test.mjs`, `scripts/aperture-v32-identity-singularity-browser-witness.mjs`, `tests/aperture-v33-staging-concordance.test.mjs`, `tests/hush-outgoing-contract-packet.test.mjs`, `tests/hush-provider-log-packet.test.mjs`, and `npm run aperture:check-sync`.

---

## 5. Promotion Interruption Detection & Recovery (Codex, Antigravity, or CLI)

A partially completed promotion or interrupted synchronization run **cannot** pass as a qualified release. `scripts/aperture-check-sync.mjs` invokes `auditApertureReleaseSynchronization()` across all 13 synchronized targets (core 5 + derived release targets + composition manifests + browser diagnostics) and fails closed with exact finding codes (`PARTIAL_PROMOTION_*`, `INCOMPLETE_RELEASE_SYNC_*`, `INCOMPLETE_COMPOSITION_*`, `INCOMPLETE_DIAGNOSTICS_*`) whenever any layer lags `app/aperture/tool.html`.

**Recovery procedure if an operator session (Codex, Antigravity, or CLI) is interrupted mid-promotion:**
1. Run `git status --short` and `npm run aperture:check-sync` to inspect exactly which synchronized targets drifted.
2. **Forward recovery (complete the promotion):**
   - If `app/aperture/tool.html` already matches the authorized normalized SHA-256, run `npm run sync:aperture-release`, align composition & `scripts/lib/annex-diagnostics.mjs`, run `npm run sync:browser-diagnostics`, and confirm both `npm run aperture:check-sync` and `npm run check:generated-sync` pass.
3. **Rollback recovery (abort back to pre-promotion baseline):**
   - Restore tracked files with `git checkout -- app/ packages/ scripts/ tests/` (or compare against `.aperture-staging/tool.before-promote.html`), verify `app/aperture/tool.html` matches the pre-promotion baseline digest, and re-stage cleanly before any new attempt.

---

## 6. Disposable Qualification Procedure

Never run `aperture:promote-staged` in a canonical integration branch solely to test the promotion code path. Both `writeStage()`, `promoteStagedCandidate()`, and `exportRepoApertureToDownloads()` accept `{ repoRoot }` so automated suites (`tests/aperture-sync-lane.test.mjs` and `tests/aperture-v33-staging-concordance.test.mjs`) execute the complete standalone → stage → tamper/drift-rejection → promote → sync-check → export → round-trip loop inside an isolated disposable directory while leaving the canonical branch cleanly halted prior to promotion.

---

## 6. Reciprocal Aperture ↔ Dollhouse Developmental Continuity

Standalone Aperture promotion and Dollhouse inheritance are coupled through an explicit, non-retroactive developmental seam rather than informal prose drift:

```text
Standalone Aperture candidate (Downloads / staged)
  → reviewed promotion to app/aperture/tool.html (`aperture:promote-staged`)
  → release & diagnostics sync (`sync:aperture-release`, `aperture:check-sync`)
  → shared Node/ESM engine (`app/engine/aperture-v32-typed-epistemic-deficit.js`)
  → Dollhouse adapters (`dollhouse-ablation-harness.js`, `dollhouse-skill-dispatcher.js`,
      `dollhouse-witness-plan.js`, `dollhouse-design-conductor.js`)
  → intellectual reading view (`dollhouse/lineage/aperture-v33-mathematical-inheritance.md`,
      leaving `aperture-mathematical-cradle.md` and `originals/*` untouched)
  → source-only Dollhouse export kits & post-merge offline installer refresh (`td613-ci.yml`)
  → read-only inheritance verification (`npm run aperture:check-inheritance`)
```

### Forward and Reverse Continuity Discipline

1. **Forward (Aperture → Dollhouse):** Whenever canonical Aperture advances its mathematical contract (e.g., `v3.2-alpha → v3.3-alpha`: scale-safe Hestenes–Jacobi SVD, dual-space whitening, five-way strict-SPD validation, Section II uncertainty gating, rank-restricted nullity $\ge 2$ intermediate targeting), the corresponding Dollhouse adapters, witness-plan outputs, specialist references, smoke fixtures, and separately versioned mathematical reading view must inherit the updated contract without duplicating engine math or retroactively editing historical cradle records or `PHASONIC_COUNTERPOINT` (`Aperture v3.2-alpha Triple Overlay`) attribution.
2. **Reverse (Dollhouse → Aperture):** Whenever Dollhouse adversarial auditing, multi-role orchestration, or witness-plan evaluation exposes an epistemic or numerical boundary defect (such as omitted uncertainty silently defaulting to valid, outer/inner disposition divergence, candidate-pool exhaustion collapsing into `PROPOSE`, or covariance-only validation masquerading as a complete observation model), that finding feeds back into Aperture's canonical specification, fail-closed engine contract, and standalone instrument qualification before promotion.
3. **Read-Only Inheritance Verification (`npm run aperture:check-inheritance`):** Run `scripts/aperture-dollhouse-inheritance-check.mjs` after any Aperture promotion or Dollhouse adapter edit to audit ten separate evidentiary strata without collapsing them or decoupling source inspection from root-bound execution:
   1. Canonical Aperture release identity (`app/aperture/release.json` + `tool.html`);
   2. Engine identity, SHA-256 digest, and `20/20` self-test (`aperture-v32-typed-epistemic-deficit.js`, executed in a root-bound child process verified byte-identical to `--repo-root`);
   3. Specialist, adapter, agent, skill, and root-shortcut identities;
   4. Callable native operations (`auditTypedEpistemicDeficit` matrix & scalar, `evaluateCandidateProbeStability`, `validateCovarianceMatrix`, `computeMatrixSvd`) plus Design Conductor callability boundary;
   5. Live behavioral qualification across all six canonical `v3.3-alpha` conditions against `--repo-root` modules;
   6. Orchestrator & witness-plan disposition preservation (five-way candidate-pool distinction and `aperture_v33_metrics`);
   7. Preserved historical cradle vs. active `v3.3-alpha` mathematical reading view and exporter/CI wiring;
   8. Exported native runtime kit correspondence (`--exported-kit <dir>`, otherwise explicitly `NOT_WITNESSED`);
   9. Installer distribution correspondence (reporting committed pre-merge installer drift honestly as `STALE_EDITION` and verifying any isolated candidate via `--installer <zip>`);
   10. Separate-host installed qualification (`NOT_WITNESSED_SEPARATE_HOST` by default; supplied receipts under `td613.dollhouse.installed-host-qualification-receipt/v1` require structured receipt integrity, host attestation, exact `v3.3-alpha` engine/adapter SHA-256 bindings, runtime invocation evidence, and canonical behavioral checks, classifying valid uncorroborated files strictly as `SUPPLIED_HOST_ATTESTATION_UNWITNESSED` rather than `WITNESSED_SEPARATE_HOST`, and failing closed on bare `PASS`, stale, malformed, mismatched, or incomplete receipts).
4. **Non-Authority Boundary:** Passing `aperture:check-sync` and `aperture:check-inheritance` witnesses structural and behavioral alignment only. It grants zero merge authority, zero release or deployment authority, zero empirical acquisition credit, and never alters `classification_replay_stability = HELD_NOT_YET_WITNESSED`.

