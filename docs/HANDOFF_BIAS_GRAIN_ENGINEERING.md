# Handoff · Bias Grain browser witness + Salon engineering (for Hydrogen / Carbon / Neon)

Read this file only. Do not re-research. Human artistic closure reserved · no release authority · do not push or deploy.

## Context (already established, do not re-verify)
- Repo `C:\tawmi\vixen-redpen`, branch `fix/vixen-turn4-operator-reconstruction`. Local server: `node -e` static server serving `app/` on `http://127.0.0.1:6140` (restart if down; serve `app/` with path-escape guard).
- The "black and white thing" = Opus's **Bias Draft** `#bcBiasDraft` (`app/encyclopedia/vixen-estate/vixen-bias-draft.mjs`, white vellum + black night panels). NOT `#vixenDollhouseDiapason` (Phoenix Opera, dark/pink).
- Opus's second edition, the **Bias Grain**, is built and must not be redesigned: `vixen-bias-grain.mjs`, `vixen-bias-grain-edition.html`, notes in `docs/OPUS_BIAS_GRAIN_NOTEBOOK.md`.
- PowerShell: use `;` not `&&`. `rg` is not installed; search with `node -e`.
- Never print the Windows username; use `C:\tawmi\...` or `%USERPROFILE%`.

## Task A · Browser witness of the Bias Grain (no code changes)
URL: `http://127.0.0.1:6140/encyclopedia/vixen-estate/vixen-bias-grain-edition.html` at ~1440×900 and again at ~390px wide. Screenshot each step and record the SVG footer line (starts `N JOINED · N LOOSE · N RAW of 39`) plus console errors:
1. Initial load (default pair Lock-Free DSP ▷ Low-Latency DSP Tracker Engine, τ 24).
2. Click `#rev`. Expected: noticeably fewer JOINED (headless at τ 36: 29 → 14).
3. Set `#lag` to 4, then 72 (dispatch `input`).
4. `#selA` = Mixxx Tracker Engine Architecture, `#selB` = Mixxx Engine Architecture Deep Dive, τ 12. Expected ≈ 11 JOINED.
5. Click `#estate` with `#selA` = 1+1=3. Expected ≈ 24 RAW at τ 36.
6. Hover one gold thread: the native tooltip shows the term and both positions.
Report: footer lines, whether gold threads visibly cross into the black cloth, frayed fringes visible, legibility at 390px, console errors. Leave the tab parked on step 5.
If any expected count differs, report it; do not "fix" the engine.

## Task B · Salon engineering (mechanical)
1. In `app/encyclopedia/vix-cyb.html` (~lines 1696–1781): move `<figure ... id="bcBiasDraft">…</figure>` and its following `<script type="module">` (imports `mountBiasDraft`) out of `<details id="salonSourceComparison">` to right after `</details>`, still inside `#view-collection .page-pad`. Retitle the summary to `V · Two-Source Comparison Lab — Five Clocks`. First grep `tests/` for `bcBiasDraft` and update any assertion that pins it inside the details.
2. In `app/encyclopedia/vixen-estate/vixen-phoenix-opera.mjs` (~line 360) replace the append with: `const draft = salonPagePad?.querySelector('#bcBiasDraft'); if (draft) draft.before(diapason); else if (salonPagePad) salonPagePad.append(diapason); else inquiryInner.append(diapason);`
3. Below the moved figure add one plain link (no border box): `<a href="./vixen-estate/vixen-bias-grain-edition.html">The Bias Grain — second edition ↗</a>`. Do NOT embed or mount the Grain in Salon; that placement is a human decision.
4. Verify: `node --check app/encyclopedia/vixen-estate/vixen-phoenix-opera.mjs; node --test tests/vixen-phoenix-opera.test.mjs tests/vixen-synthesis-salon.test.mjs tests/vixen-redpen-rgi18.test.mjs tests/vixen-proscenium-seam.test.mjs tests/vixen-foyer.test.mjs tests/encyclopedia-reference.test.mjs` → expect 0 failures (last run 64/64).
5. Browser: `http://127.0.0.1:6140/encyclopedia/vix-cyb.html#collection`, confirm `#vixenSynthesisSalon` corset at top, `#bcBiasDraft` visible near bottom with Diapason directly above, 0 console errors. Park the tab centered on `#bcBiasDraft`.
6. Overwrite `docs/OPUS_SALON_BW_VISUAL_HANDOFF.md` so it states the B&W visual is `#bcBiasDraft` (not the Diapason) and links `docs/OPUS_BIAS_GRAIN_NOTEBOOK.md`.

## Out of scope
Redesigning either edition, adding dashboards, wiring the Grain into Podium, commits/pushes/deploys.
