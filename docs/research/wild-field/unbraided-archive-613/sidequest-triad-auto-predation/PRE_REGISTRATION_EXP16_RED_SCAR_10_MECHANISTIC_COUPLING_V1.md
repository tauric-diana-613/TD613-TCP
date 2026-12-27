# TD613 · Experiment XVI Preregistration: Closing the `RED_SCAR_10` ↔ `H3` Mechanistic Coupling Mystery (`V1.0`)

- **Schema:** `td613.wild-field.preregistration.exp16-red-scar-10-mechanistic-coupling/v1`
- **Custody & Authority Posture:** `HUMAN_CLOSURE_RESERVED` · `no_scalar_crown = true` · `remote_vlm_weight_claim = false` · `physical_substrate_equivalence_claimed = false` · `signing_authority = false` · `release_authority = false` · `Issue #405 untouched`
- **Frozen Pre-Execution Status:** `PREREGISTERED_BEFORE_EXP16_INFERENCE` (all thresholds, falsifiers, model matrix, and orthonormal BT.601 decomposition frozen prior to executing `run_exp16_red_scar_10_mechanistic_coupling.py`; zero post-hoc threshold moving permitted).
- **Originating Commission:** Authorized by principal `tauric.diana.613` (`TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51]`) on `wild-field/unbraided-archive-613-symbiotic-v1` (base `c21df03c596b8e35065f13ab2e98a6c7ef6a5dd8`).

---

## 1. Scientific Motivation (Why Experiment XVI Exists)

Experiment XV (`exp15-live-vlm-empirical-contact-receipt.json`, SHA-256 `bc9a452a88216bc0073291c961f8ef4212f4a910436101af11c0234e8ece1806`) produced two juxtaposed empirical facts on real open-weight vision checkpoints:
1. **`H4` Falsification (`RED_SCAR_10`):** `google/siglip-so400m-patch14-384` flipped from `opp/lum = 0.8372` (Assay A) to **`2.052324`** (Assay B, `> 1.5` across all 3 SVD/energy filter partitions), falsifying naive universal Layer-0 luminance dominance, whereas `openai/clip-vit-large-patch14` (`0.3088 / 0.3902`) and `openai/clip-vit-large-patch14-336` (`0.2460 / 0.5893`) stayed strongly luminance-dominated (`< 1.0`).
2. **`H3` Asymmetric Gain:** The TD613 Chroma-Selective Nyquist Cushion (`fc=0.06, y=0.0`) delivered dramatically stronger live pooled-embedding restoration on `SigLIP-384` (`cos = 0.995995`, `+93.49%` unit / `+93.37%` raw drift suppression — FULL PASS) than on `CLIP-336` (`cos = 0.976600`, `+84.06%` unit / `+83.87%` raw — PARTIAL).

Experiment XVI isolates whether `RED_SCAR_10` stems from:
- **(a) Intrinsic Layer-0 weight-bank chromatic energy driven by training objective** (Softmax InfoNCE vs. Pairwise Sigmoid vs. Self-Supervised Non-Language Visual Distillation), OR
- **(b) Localized spatial-frequency / resolution phase resonance** (`384/14` vs `224/16` vs `224/14`),
AND tests whether Layer-0 chromaticity (`rho_W` and Assay B `opp/lum`) quantitatively predicts `H3` TD613 Chroma Cushion Pareto suppression gain across architectures.

---

## 2. Frozen Stimulus Plates & Controlled 5-Model × Objective × Resolution Matrix

### 2.1 Frozen Stimulus Plates (SHA-256 Verified Before Every Load)
| Plate ID | Repo-Relative Path | Bytes | Exact SHA-256 |
|---|---|---:|---|
| **Assay A (`0x00-B`)** | `app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_a_genesis_0x00b.jpg` | `85,016` | `a33dcb766aed347235519fc6bbca9c6edbc3e5e2dc1e1334c6bde1ead315bddc` |
| **Assay B (`0x00-B`)** | `app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_b_genesis_0x00b.jpg` | `71,043` | `beeaed5723e8cdead8abd3522f37afb8bd9dfd3323cb138fb2971e8d01e0b036` |
| **`doc_clean / doc_chroma_hybrid / doc_lum_vpi`** | Deterministic `analyze_exp8_inverse_design_and_antialiasing.py::build_synthetic_document_benchmarks()` | deterministic | verified in receipt |

### 2.2 Controlled 5-Model Open-Weight Matrix (Deterministic CPU `fp32`, `torch.use_deterministic_algorithms(True)`)
| Slot | Model ID | Hugging Face Repo | Training Objective | Raster × Patch | Official Normalization `(mean / std)` |
|---|---|---|---|---|---|
| 1 | `clip_vit_l14_224` | `openai/clip-vit-large-patch14` | Softmax InfoNCE (Image–Text) | `224×224`, `P=14` | `(0.48145, 0.45783, 0.40821)` / `(0.26863, 0.26130, 0.27578)` |
| 2 | `clip_vit_l14_336` | `openai/clip-vit-large-patch14-336` | Softmax InfoNCE (Image–Text) | `336×336`, `P=14` | `(0.48145, 0.45783, 0.40821)` / `(0.26863, 0.26130, 0.27578)` |
| 3 | `siglip_so400m_14_384` | `google/siglip-so400m-patch14-384` | Pairwise Sigmoid (Image–Text) | `384×384`, `P=14` | `(0.5, 0.5, 0.5)` / `(0.5, 0.5, 0.5)` |
| 4 | `dinov2_small_14_224` | `facebook/dinov2-small` | Self-Supervised Visual Distillation (Zero Text) | `224×224`, `P=14` | `(0.485, 0.456, 0.406)` / `(0.229, 0.224, 0.225)` |
| 5 | `siglip_base_16_224` | `google/siglip-base-patch16-224` | Pairwise Sigmoid (Image–Text, decoupled `224` res) | `224×224`, `P=16` | `(0.5, 0.5, 0.5)` / `(0.5, 0.5, 0.5)` |

*(If `google/siglip-base-patch16-224` download fails or times out, it MUST be logged explicitly as `DEFERRED_UNAVAILABLE` with zero fabrication.)*

---

## 3. Exact Mathematical Definitions & Frozen Hypotheses (`H16-1`–`H16-4`) With Binding Falsifiers (`F16-1`–`F16-4`)

### 3.1 Exact Orthonormal ITU-R BT.601 RGB Subspace Decomposition
Construct the unique right-handed orthonormal basis $Q_{\text{BT601}} = [\mathbf{e}_Y, \mathbf{e}_{RG}, \mathbf{e}_{BY}] \in SO(3)$:
$$\mathbf{e}_Y = \frac{(0.299, 0.587, 0.114)^\top}{\|(0.299, 0.587, 0.114)\|_2}, \quad \mathbf{e}_{RG} = \frac{(1,-1,0)^\top - \langle (1,-1,0)^\top, \mathbf{e}_Y\rangle \mathbf{e}_Y}{\|(1,-1,0)^\top - \langle (1,-1,0)^\top, \mathbf{e}_Y\rangle \mathbf{e}_Y\|_2}, \quad \mathbf{e}_{BY} = \mathbf{e}_Y \times \mathbf{e}_{RG}.$$
Projecting each model's raw Layer-0 weight tensor $W \in \mathbb{R}^{D \times 3 \times P \times P}$ onto $Q_{\text{BT601}}$ preserves exact Parseval energy $\|W\|_F^2 = \|W_{\text{lum}}\|_F^2 + \|W_{\text{opp}}\|_F^2$ with intrinsic Frobenius chromaticity ratio:
$$\rho_W \triangleq \frac{\|W_{\text{opp}}\|_F}{\|W_{\text{lum}}\|_F}.$$

### H16-1 / F16-1 — Intrinsic Weight-Bank Subspace SVD
- **Prediction:** `rho_W(SigLIP-384) >= 1.15 * max(rho_W(CLIP-224), rho_W(CLIP-336))`.
- **Binding Falsifier (`F16-1`):** If `rho_W(SigLIP-384) <= 1.05 * rho_W(CLIP-336)`, **`H16-1` is FALSIFIED** (establishing that `RED_SCAR_10` is driven by spatial-frequency / resolution phase coupling rather than global weight-bank chromatic energy).

### H16-2 / F16-2 — Broadband Chromatic Amplification vs. Localized Nyquist Phase Resonance
- **Stimulus Design:** Deterministic matched-RMS pure-luminance ($I_{Y,k} = 0.5 + A \cdot g_k \mathbf{e}_Y$) vs. isoluminant pure-opponent ($I_{RG,k} = 0.5 + A \cdot g_k \mathbf{e}_{RG}$ and $I_{BY,k} = 0.5 + A \cdot g_k \mathbf{e}_{BY}$) 2D sinusoidal + diagonal checkerboard gratings across all 14 frequencies $k \in \{1, 2, 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64\}$ cycles/image (identical Euclidean pixel-space RMS across $Y$, $RG$, $BY$), plus frozen Seed `0x00-B` Assay A & B.
- **Activation Ratio:** $R_{\text{act}}(k) = \frac{\frac{1}{2}(\operatorname{Var}(\text{L0}(I_{RG,k})) + \operatorname{Var}(\text{L0}(I_{BY,k})))}{\operatorname{Var}(\text{L0}(I_{Y,k}))}$.
- **Prediction:** `SigLIP-384` exhibits `R_act(k) > 1.0` across a broad spatial-frequency band (`>= 50%`, i.e., `>= 7/14` tested frequencies).
- **Binding Falsifier (`F16-2`):** If `SigLIP-384` has `R_act(k) < 1.0` on `>= 75%` (`>= 11/14`) of pure isoluminant gratings and only exceeds `1.5` near Assay B's Nyquist carrier, **`H16-2` is FALSIFIED**.

### H16-3 / F16-3 — `RED_SCAR_10` ↔ `H3` Mechanistic Coupling Law
- **Measurement:** Across ALL loaded models (`N = 5`, or `N = 4` if Slot 5 unavailable), evaluate BOTH Layer-0 Assay B `opp/lum` (and intrinsic `rho_W`) AND live final-layer pooled-embedding `H3` TD613 Chroma Cushion (`fc=0.06, y=0.0`) drift suppression gain, clean-document cosine fidelity, isotropic Gaussian (`sigma ∈ {1.0, 1.5, 2.0}`) baselines, and `H3-Neg` (`doc_lum_vpi` luminance ceiling).
- **Prediction:** Spearman rank correlation `rho_s(Assay B opp/lum, H3 Chroma Cushion suppression gain) >= 0.80` AND TD613 Chroma Cushion strictly Pareto-dominates every isotropic Gaussian on every loaded model while keeping `H3-Neg < 5%`.
- **Binding Falsifier (`F16-3`):** If `rho_s < 0.50` OR any isotropic Gaussian beats or ties TD613 Chroma Cushion on ANY loaded model, **`H16-3` is FALSIFIED**.

### H16-4 / F16-4 — Self-Supervised Non-Language `DINOv2` Control
- **Measurement:** On `facebook/dinov2-small` (`224×224`, `P=14`), run `H1` macro-moiré beat survival on Assay B (`lanczos`) vs. `1,000` white-noise pixel-permutation nulls AND `1,000` AAFT power-spectrum-preserving phase-scramble nulls, plus `H4` (`opp/lum` on Assay A/B) and `H3`/`H3-Neg`.
- **Prediction:** `DINOv2` Layer-0 macro-moiré beat fraction `>= 25%` beating BOTH nulls (`0/1000` exceedances, `p < 10^-3`).
- **Binding Falsifier (`F16-4`):** If `< 15%` OR fails the AAFT phase-scramble null (`p >= 10^-3`), **`H16-4` is FALSIFIED**.

---

## 4. Six-Stratum Non-Fungible Evidence & Mandatory `RED_SCAR_11` Accession Rule

1. Every checkpoint records exact HF repo ID, snapshot commit SHA, weights filename (basename only), exact bytes, and exact SHA-256 hex digest — ZERO local OS-account cache paths emitted anywhere.
2. Evidence classes remain strictly non-fungible (`ev_exact_formal`, `ev_numerical_float64`, `ev_synthetic_benchmark`, `ev_local_vm_execution`, `ev_provenance_chronology`, `ev_external_empirical = WITNESSED_LOCAL_OPEN_WEIGHT_CHECKPOINTS_ONLY`; `no_scalar_crown = true`).
3. **Zero Retrofitting:** If ANY binding falsifier (`F16-1`–`F16-4`) triggers, **`RED_SCAR_11`** MUST be accessioned honestly in `app/engine/atlas-mathematical-engine.js` under class `'WAVE8_EXP16_MECHANISTIC_RED_SCAR'` (keeping `v1_to_v13_red_scar_count === 9` and `wave6_empirical_vlm_red_scar_count === 1` unchanged).

---

*Standing Ceilings Binding: `HUMAN_CLOSURE_RESERVED` · `no_scalar_crown = true` · `remote_vlm_weight_claim = false` · `Issue #405 untouched`.* 𝌋‌⟐SAC[X6ZNK5NO51]
