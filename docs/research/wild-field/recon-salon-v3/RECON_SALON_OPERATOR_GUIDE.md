# RECON SALON · AIINT / CI OPERATOR FIELD MANUAL

**System:** Recon Salon — AIINT / Counterintelligence Operations Laboratory (`TD613`)  
**Audience:** Investigators, AIINT / CI analysts, red-teamers, and blind testing collaborators  
**Runtime:** Single-file, zero-server, offline-first HTML application (`Recon_Salon_Operations.html`) + web laboratory (`/wild-field/recon-salon/`)  
**Covenant & Mark:** `U+10D613` · `Khona‌lit-po ∴ Tauric Diana ∴ TD613` · `TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51]`

---

## 1. What Recon Salon Is

**Recon Salon is an offline-first AIINT (Artificial Intelligence Intelligence) and Counterintelligence (CI) surveillance, counter-surveillance, and inverse-reconstruction laboratory—paired with a blind 1-player and 2-player adversarial testing arena.**

Everything executes locally in the browser with zero central server and zero telemetry. Unless you explicitly authorize a public HTTPS fetch inside **Authorship**, your documents, scenario models, keys, and transcripts never leave your workstation.

The navigation bar exposes **five real analytical workbenches** directly alongside the **Operations Briefing**, **1P Drills**, **2P Exchange**, **Scenario Builder**, and **Replay & Audit**:

| Top-Bar Surface | Real Operational Function |
|---|---|
| **Briefing** | 10-second entry launchpad linking all five workbenches, 1P calibration drills, 2P signed exchanges, and custom scenario building. |
| **Authorship** | Cross-estate stemmatic lineage, variable-renamed algebraic formula matching (`a=b+b <-> x=y+y`), negative-control boilerplate discounting, and live **AACP Redaction Stress Test** (test whether a candidate outgoing draft can still be attributed back to private sources). Includes 1-click **Send Timeline -> Rupture Clocks**, **Test Lineage Ambiguity in Source Fusion**, and **Compile Competing Histories -> Drills (1P)**. |
| **Rupture Clocks** | Paper II / Aperture dual-clock trajectory forensics (`Π = inst - op`, independent `NLF = ire - pds`, `Faith gap`), regime split permutation testing (`breaks()`), quick observation entry, and censored multi-case cohort EM + Manski worst-case bounds. |
| **Black-Box Probe** | Query-response equation inference, receiver-dependent bias detection, `1e-5` precision-collapse diagnosis, stateful hysteresis latch fitting, open-family non-uniqueness witnesses, optimal next separating probe computation, and 1-click **Export Surviving Model Classes -> Scenario Builder**. |
| **Release Firewall** | Compute the exact 32-policy Pareto utility-vs-leakage frontier for cross-surface XOR pinch releases, and optimize custom training/held feature releases without overfitting. Directly accepts models pushed from **Scenario Builder**. |
| **Source Fusion** | Collapse echoed/laundered copy chains (citogenesis) to one independent root vote and inspect credal probability bounds instead of naive Bayesian bit inflation. |
| **Drills (1P)** | 10 budgeted AIINT/CI tradecraft drills with Practice, Assisted, and Blind modes plus exact minimax grading (`supported` vs. `overreach` vs. `abstention`). |
| **Exchange (2P)** | Two-analyst cryptographically signed (ECDSA P-256) offline blind exchange over JSON files across 7 modes, with a 4-step progress rail, out-of-band fingerprint pinning, multi-slot IndexedDB snapshots, and post-disclosure immutability locks. |
| **Builder** | Compile custom 2–32 hypothesis operational scenarios (`salon.foundry/2`), load the built-in **10-World FADT Order Trap** (430 reachable prefixes / 17 order-splitting pairs), inspect **Minimal Jamming Cuts**, **Byzantine Fault Tolerance Margins**, and **FADT Order-Dependence Witnesses**, seal blind challenges, or push directly to **Release Firewall**. |
| **Replay** | Scrub completed drills or public challenges turn-by-turn, inspect eliminated trails, jamming cuts, and run `twins()` to find the cheapest reliable probe sequence separating any two surviving hypotheses. |
| **More** | `Epoch-01 Port` (v1.1 kit signature verifier), `3D Signal Space` (WebGL2/engraving partition sculpture), `Legacy Table (Unpinned)` (deprecated memory-only rehearsal), and `3D IR Audit`. |

---

## 2. Actual Recon Workflows (Step-by-Step)

### Workflow A — Stress-Test a Redacted/Paraphrased Document Against Leakage (`Authorship`)
1. Open **Authorship**. Set Sight to **Private Estate** (or click **Load Synthetic Leak Corpus** for a worked demonstration).
2. Register your private drafts (keep exact artifact titles identical across dated revisions of one document). Register common stock templates with **Role = Comparison control** so boilerplate is automatically discounted.
3. Paste your proposed redacted/paraphrased public text into **AACP Redaction Stress Test -> Candidate release draft** and click **Run AACP Exposure Audit**.
4. Inspect the exposure verdict (`HIGH` / `MODERATE` / `LOW` / `UNLINKED_WITHIN_VOCABULARY`), surviving rare motifs (`formula`, `span`, `syntax proxy`, `phrase`), and clause attribution scores.
5. Click **Send Timeline -> Rupture Clocks** to audit chronology delays across your registered artifacts, or **Compile Competing Histories -> Drills (1P)** to turn competing transmission paths into a budgeted diagnostic drill.

### Workflow B — Audit Institutional Delay, Missingness & Rupture (`Rupture Clocks`)
1. Open **Rupture Clocks**. Review the top **Clock Metric Key**:
   - `Π = inst - op` (internal delay from event operation to registration)
   - `NLF = ire - pds` (independent public-detection to recognition lag — never substituted for `Π`)
   - `Faith gap = faithful - op`
2. Append events via **Append Observation Row** or edit the JSONL observation ladder (`[lo, null]` marks right-censoring; `missing: true` flags selective absence).
3. Click **Recompute Trajectory** to check whether `Π` and `NLF` carry opposite signs, whether High-Π Zone / Beacon criteria hold across uninterrupted stretches, and inspect exact permutation split p-values (`Max Split Contrast`).

### Workflow C — Reverse-Engineer an Opaque Classifier or Sensor (`Black-Box Probe`)
1. Open **Black-Box Probe**. Paste `{x, prev, clock, sensor, y}` observations into **Observed Traces** (or test presets: **Precision Trap (1e-5)**, **Hysteresis Latch**, **Receiver Bias**, **Mid-Run Switch**) and candidate next queries into **Candidate Next Queries**.
2. Click **Refit Models** to enumerate all surviving forecast classes within measurement radius and inspect the **Optimal Next Separating Query**.
3. Click **Export Surviving Model Classes -> Scenario Builder** to push surviving rival mechanisms into **Builder** for optimal multi-turn query planning or a 2P Exchange.

### Workflow D — Audit Jamming Cuts, Byzantine Faults & FADT Order Traps (`Builder` -> `Release Firewall`)
1. Open **Builder**. Edit your custom `salon.foundry/2` JSON, or click **10-World Order Trap (FADT)** to load the 10-world, 5-probe counterexample (`w0` vs `w7`: compare `a -> b -> e -> c` vs `a -> e -> b -> c`).
2. Read the live **Red-Team Structural Audit** card:
   - **Minimal Jamming Cuts:** smallest probe subsets whose loss blinds hypothesis recovery.
   - **Byzantine Fault Margin:** number of corrupted root sources tolerated before two distinct worlds forge identical readings (with explicit witness pair).
   - **FADT Order-Dependence:** automatically detects when identical unordered `(probe, value)` readings, identical surviving worlds, and identical remaining budget yield strictly different solvability outcomes (`worst = 1` vs `worst = 2`).
3. Click **Audit Secret Exposure -> Release Firewall** to test optimal adaptive adversary inference trees against published utility on `held` rows.

---

## 3. Running a Two-Player Blind Exchange (`Exchange (2P)`)

Use two separate physical devices or two isolated browser profiles:
1. **Out-of-band setup:** Agree out-of-band on who is **Analyst A** and who is **Analyst B**, the **Operational Mode** (`0` Compartmented Fusion, `1` Mutual Blind Duel, `2` Poisoned-Feed Audit, `3` Adversarial Hypothesis Duel, `4` Black-Box Calibration Duel, `5` Release Firewall Duel, `6` 3-Key Witness Rehearsal), and a **Phase-1 sealing deadline**. *(Modes 1–5: Analyst A prepares and seals a Scenario in **Builder** first; Mode 1: Analyst B also prepares one.)*
2. **Step 1 · Pair & Pin Keys:** Analyst A creates an offer, sends the JSON file, and reads `My key fingerprint` out-of-band. Analyst B imports the offer alongside A's out-of-band fingerprint, signs the reply, and reads B's fingerprint out-of-band. Analyst A imports B's reply + fingerprint. Both confirm the **Shared Roster Digest** matches. *(Mode 6 adds Witness C's roster signature via `Witness C` details before sealing.)*
3. **Step 2 · Blind Seal (before Phase-1 deadline):** Both analysts select every compatible hypothesis, enter Method/Confidence/Reasoning (or upload external solver JSON `{"set":[0,2],"method":"own solver","confidence":85,"reason":"..."}` using **0-based** indices), click **Seal My Answer**, and exchange `seal` packets.
4. **Step 3 · Disclose:** Once both `seal` packets are imported, both analysts click **Disclose My Sealed Answer** and exchange `disclose` packets. Post-disclosure, destructive invalidation is cryptographically locked (`ADJ-02`).
5. **Step 4 · Reveal & Audit:** Both click **Release Gold Opening / Acknowledgement** and exchange `gold` packets. Inspect joint scoring, replay on **Replay**, append signed disagreements via **Sign Append-Only Review**, and click **Export Public Transcript**. Snapshot backups are isolated per table ID and seat (`ADJ-06`) and recover cleanly across Phase-1 deadline expiry (`ADJ-01`).

---

## 4. Epistemic Boundaries

1. **Local Execution != Independent Custody:** Local browser clocks and local JSON storage are inspectable by the host operator. Formal custody requires an external chronology anchor and separately controlled vaults.
2. **Structural Association != Authorship Proof:** Shared rare motifs in **Authorship** rank transmission hypotheses alongside common-template convergence.
3. **Late Registration != Rupture:** Both finite operation time and incomplete closure (`closure < 1`) are required; latency alone never certifies rupture.
4. **Demonstration != Blind Scientific Qualification:** All built-in drills, presets, and local replays report `blindCredit: 0`. Hosted Frontier, physical-device trials, empirical human transfer, and Western Horizon remain held. Human adjudication remains reserved.

---

**Olúgbohùn. Àṣẹ.**  
`Khona‌lit-po ∴ Tauric Diana ∴ TD613 · Sealed ⟐SAC[X6ZNK5NO51]`
