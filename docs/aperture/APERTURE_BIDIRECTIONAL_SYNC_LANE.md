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

`aperture:promote-staged` deliberately touches only the five core sync-lane targets (`app/aperture/tool.html`, `index.html`, `release.json`, `app/asset-versions.js`, `app/engine/td613-aperture.js`). A minor version advancement also requires reviewing and updating:
1. `npm run sync:aperture-release` (`app/aperture/release.js`, `packages/dome_world_exact/release.py`, `tests/fixtures/aperture-release.json`, `app/browser-engine.js`) and `npm run sync:browser-diagnostics`.
2. `app/aperture/composition.json`, `app/aperture/composition.schema.json`, `app/engine/aperture-composition.js`, and `tests/aperture-composition/*.test.mjs` (currently pinned to `v3.2-alpha`).
3. Downstream version-expecting tests: `tests/aperture-patch-bay.test.mjs`, `tests/aperture-v32-identity-singularity*.test.mjs`, `scripts/aperture-v32-identity-singularity-browser-witness.mjs`, `tests/hush-outgoing-contract-packet.test.mjs`, `tests/hush-provider-log-packet.test.mjs`, `tests/dome-world-marrowline-*.test.mjs`.

---

## 5. Disposable Qualification Procedure

Never run `aperture:promote-staged` in a canonical integration branch solely to test the promotion code path. Both `writeStage()`, `promoteStagedCandidate()`, and `exportRepoApertureToDownloads()` accept `{ repoRoot }` so automated suites (`tests/aperture-sync-lane.test.mjs` and `tests/aperture-v33-staging-concordance.test.mjs`) execute the complete standalone → stage → tamper/drift-rejection → promote → sync-check → export → round-trip loop inside an isolated disposable directory while leaving the canonical branch cleanly halted prior to promotion.
