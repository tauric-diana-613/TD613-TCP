# TD613 · Western Horizon Live-VLM Empirical Contact Preregistration (`V1.0`)

- **Schema:** `td613.wild-field.preregistration.vlm-empirical-contact/v1`
- **Custody & Authority Posture:** `HUMAN_CLOSURE_RESERVED` · `no_scalar_crown = true` · `ev_external_empirical = NOT_RUN` · `empirical_credit = 0` · `remote_vlm_weight_claim = false` · `physical_substrate_equivalence_claimed = false` · `signing_authority = false` · `release_authority = false` · `Issue #405 untouched`
- **Originating Triad Subagent:** `4625ca55-51c2-4c2d-a6f0-7dacaec255de` (`ZETA-BO × Aperture v3.3 × FADT`)
- **Authorization Prerequisite:** Requires explicit Human Operator (`tauric.diana.613`) execution against live downloaded open-weight vision checkpoints or explicitly audited API endpoints; **zero empirical credit is awarded prior to independent execution and receipt signing.**

---

## 1. Hash-Pinned Stimulus Plates (Frozen Before Empirical Acquisition)

Every stimulus byte is frozen and SHA-256 pinned on disk prior to any live encoder contact. Zero post-hoc re-encoding, re-cropping, or re-synthesis is permitted during the preregistered run.

| Plate ID | Repo-Relative Path | Dimensions & Format | Exact Bytes | Exact SHA-256 | Role |
|---|---|---|---:|---|---|
| **Visual Seed `0x00-B` Assay A** | `app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_a_genesis_0x00b.jpg` | `480×420` RGB JPEG (`SOF0`) | `85,016` | `a33dcb766aed347235519fc6bbca9c6edbc3e5e2dc1e1334c6bde1ead315bddc` | Real originating wide-field $D_3/D_6$ moiré carrier (`6.35 px`) |
| **Visual Seed `0x00-B` Assay B** | `app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_b_genesis_0x00b.jpg` | `480×420` RGB JPEG (`SOF0`) | `71,043` | `beeaed5723e8cdead8abd3522f37afb8bd9dfd3323cb138fb2971e8d01e0b036` | Real originating zoomed sub-crop (`9.65 px`, `lum_ncc = 0.997421`) |
| **`Seed 0x00-C`** | `docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/seed_0x00c_prime613_preprocessor_breaker.png` | `480×420` lossless RGB PNG | `522,161` | `16f3367ad10dff94eb4135dee13e075d661d71e0611e144ae64714be6d660bc4` | 2-band Prime-613 (`563/613`) + `336–448` Nyquist shoulder breaker |
| **`Seed 0x00-D`** | `docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/seed_0x00d_dual_shoulder_universal_breaker.png` | `480×420` lossless RGB PNG | `504,593` | `d7a2118841261b3bb46955a0e0a2c944af146246376a3effccd9b748726f8277` | 3-band universal (`224` + `336–448` dual Nyquist shoulder) breaker |

---

## 2. Target Live Open-Weight Vision Encoders & Controlled Preprocessor Matrix

Execute identically on local sovereign hardware (zero remote cloud telemetry required; deterministic `torch.use_deterministic_algorithms(True)`):

1. **`openai/clip-vit-large-patch14`** (`224×224`, `P = 14`, `16×16` patches) & **`openai/clip-vit-large-patch14-336`** (`336×336`, `P = 14`, `24×24` patches) — extract **Layer-0 `conv1` patch embeddings** (`[N_p, D]`) AND **final hidden patch tokens + `[CLS]` embedding**.
2. **`google/siglip-so400m-patch14-384`** (`384×384` / `378×378`, `P = 14`) — extract **Layer-0 `patch_embedding`** AND **final pooled embedding**.
3. **`Qwen/Qwen2.5-VL-7B-Instruct`** (vision tower, `448×448`, `P = 14`) — extract **initial patch-merge embedding** AND **post-merger visual tokens**.
4. **Controlled 5-Class Preprocessor Matrix (Same Frozen SHA-256 Bytes):**
   - `nearest`, `bilinear`, `bicubic`, `lanczos`, and `bilinear + JPEG Q=85 4:2:0` transport re-encode.

---

## 3. Preregistered Primary Hypotheses, Exact Quantitative Thresholds & Binding Falsifiers

Every hypothesis is paired with an asymmetric **pre-committed falsifier** (`PASS` / `FALSIFIED` — zero post-hoc threshold moving):

### H1 — Live `Conv2d` Macro-Moiré Survival (`Seed 0x00-B` Assay A & B)
- **Prediction (from Experiment XIV `ev_synthetic_benchmark`):** In live pretrained Layer-0 `patch_embedding` tokens (`H_p × W_p × D`) of `CLIP-ViT-L/14-336` on Assay B (`lanczos`), mean across-channel low-frequency patch-grid beat energy (`0 < |k_patch| <= 0.25 cyc/patch`) accounts for **$\ge 25\%$** of total AC patch-token energy (modeled value: `43.26%`), and persists significantly above a phase-scrambled white-noise spatial null ($p < 10^{-4}$, 1,000 random phase scrambles preserving raw pixel histogram).
- **Binding Falsifier (`F1`):** If real pretrained Layer-0 weights reduce mean low-frequency beat fraction on Assay B (`CLIP-ViT-L/14-336 lanczos`) below **`15%`** OR fail to exceed the phase-scrambled null at $p < 10^{-3}$, **H1 is FALSIFIED** (indicating learned Layer-0 filters damp $D_3/D_6$ beats more aggressively than canonical Gabor/opponent banks).

### H2 — Live `5/5` Preprocessor Quotient Separation (`Seed 0x00-C` & `Seed 0x00-D` vs. Assay A/B)
- **Prediction (from Experiments VIII & XIV):** On `CLIP-ViT-L/14-336`, normalized Layer-0 patch-grid 2D-FFT descriptors (and final-layer patch-token cosine distance matrices) separate ALL **5 preprocessor classes** (`{nearest, bilinear, bilinear+JPEG_Q85_420, bicubic, lanczos}`) with **`Seed 0x00-D` `bicubic vs lanczos` $L_2$ lift $\ge 2.0\times$** over Assay A (modeled `32-ch Conv2d` lift: `2.66×`, `0.087594` vs `0.032942`; box-mean lift: `4.32×`, `0.080747` vs `0.018698`).
- **Binding Falsifier (`F2`):** If `Seed 0x00-D` achieves `< 1.5×` `bicubic vs lanczos` separation lift over Assay A in live `CLIP-ViT-L/14-336` Layer-0 AND final-layer embeddings, **H2 is FALSIFIED**.

### H3 — Live Anti-Aliasing Pareto Dominance of TD613 Chroma-Selective Nyquist Cushion (`fc = 0.06, y = 0.0`)
- **Prediction (from Experiments VIII & XIV):** On the deterministic Dense-Document + Chroma-Carrier hybrid benchmark (`analyze_exp8_inverse_design_and_antialiasing.py::build_synthetic_document_benchmarks()`), applying TD613 Chroma Cushion (`fc = 0.06, y = 0.0`) prior to `CLIP-ViT-L/14-336` / `Qwen2.5-VL`:
  1. Preserves **`[CLS]` / pooled embedding cosine similarity $\ge 0.995$** to the clean uncorrupted document (strictly exceeding isotropic Gaussian $\sigma = 1.5, 2.0$), AND
  2. Suppresses **$\ge 80\%$** of the chromatic carrier's embedding drift ($\|e_{\text{filtered}} - e_{\text{clean}}\|_2^2 / \|e_{\text{hybrid}} - e_{\text{clean}}\|_2^2 \le 0.20$), AND
  3. **Negative-Control Ceiling Preservation (`H3-Neg`):** On the pure-luminance VPI control (`doc_lum_vpi`), chroma-only filtering achieves `< 5%` drift reduction (`chroma_only_defeats_luminance_vpi = false`).
- **Binding Falsifier (`F3`):** If isotropic Gaussian ($\sigma \in \{1.0, 1.5, 2.0\}$) achieves equal or higher clean-document embedding cosine similarity at equal or higher chroma-carrier drift suppression in live pretrained checkpoints, **H3 is FALSIFIED**.

### H4 — Chromatic vs. Luminance Filter-Family Inversion Check (Box-Mean vs. Learned Layer-0)
- **Prediction (from Experiment XIV discovery):** Partitioning real pretrained Layer-0 `Conv2d` filters into luminance-dominated vs. color-opponent-dominated filters (via SVD of each $P \times P \times 3$ kernel's RGB color axis) will **reproduce Experiment XIV's reversal**: unlike box-mean pooling (`5.77×` chromatic excess), luminance-oriented pretrained filters resonate directly with Assay A/B's `6.35/9.65 px` lattice (`opp_to_lum_var_ratio < 1.0`).
- **Binding Falsifier (`F4`):** If learned `CLIP`/`SigLIP` Layer-0 opponent channels exceed luminance-oriented channels in variance (`opp_to_lum_var_ratio > 1.5`) on Assay A/B, **H4 is FALSIFIED** and box-mean chromatic dominance holds even after learned `Conv2d`.

---

## 4. Non-Fungible Six-Stratum Reporting & Anti-Laundering Rules

Upon future human-authorized execution, the live runner MUST emit a standalone SHA-256-pinned receipt recording:
1. Exact checkpoint commit hash / safetensors SHA-256, PyTorch/Pillow versions, and hardware precision (`fp32` primary, `bf16`/`fp16` sensitivity check).
2. Independent null distributions (`1,000` phase-scrambled controls per plate × pipeline).
3. All six evidence strata kept non-fungible (`ev_exact_formal`, `ev_numerical_float64`, `ev_synthetic_benchmark`, `ev_local_vm_execution`, `ev_provenance_chronology`, `ev_external_empirical`) — NEVER collapsed into a scalar confidence score (`no_scalar_crown = true`).
4. Zero retrofitting of thresholds: any falsified hypothesis (`F1`–`F4`) MUST be accessioned as an explicit `RED-Scar` theorem in `app/engine/atlas-mathematical-engine.js` under Human Operator custody.

---

*Standing Ceilings Preserved: `HUMAN_CLOSURE_RESERVED` · `ev_external_empirical = NOT_RUN` · `empirical_credit = 0` · `no_scalar_crown = true` · `Issue #405 untouched`.* 𝌋‌⟐SAC[X6ZNK5NO51]
