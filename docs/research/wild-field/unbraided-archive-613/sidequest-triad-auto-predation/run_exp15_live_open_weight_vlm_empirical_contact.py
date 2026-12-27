#!/usr/bin/env python3
"""
TD613 Wild Field Wave 6 — Experiment XV:
LIVE Open-Weight VLM Empirical Contact (`ev_external_empirical`)
strictly obeying frozen `PRE_REGISTRATION_VLM_EMPIRICAL_CONTACT_V1.md`.

Executes deterministic CPU fp32 inference (`torch.use_deterministic_algorithms(True)`) on THREE
real pretrained open-weight vision checkpoints:
  1. `openai/clip-vit-large-patch14`     (224x224, P=14, 16x16 patches, 1024-d)
  2. `openai/clip-vit-large-patch14-336` (336x336, P=14, 24x24 patches, 1024-d)
  3. `google/siglip-so400m-patch14-384`  (384x384, P=14, 27x27 patches, 1152-d)
  (`Qwen/Qwen2.5-VL-7B-Instruct` logged explicitly as `DEFERRED_15GB_7B_CHECKPOINT_CPU_HOST`).

Adjudicates all FOUR preregistered hypotheses (`H1`..`H4`) against their exact frozen falsifiers
(`F1`..`F4`) with ZERO post-hoc threshold moving, exact 1,000-scramble spatial null distributions,
exact local weights file SHA-256 pinning (zero local OS-account path emission!), and strict
non-fungible Six-Stratum Evidence reporting.
"""

from __future__ import annotations

import hashlib
import importlib.util
import io
import json
import math
import os
from pathlib import Path
from typing import Any

import numpy as np
import PIL
from PIL import Image
import torch
import transformers
from huggingface_hub import hf_hub_download
from transformers import CLIPVisionModel, SiglipVisionModel


REPO_ROOT = Path(__file__).resolve().parents[5]
OUT_DIR = Path(__file__).resolve().parent


# Frozen stimulus plates from PRE_REGISTRATION_VLM_EMPIRICAL_CONTACT_V1.md
FROZEN_PLATES = {
    "assay_a": {
        "repo_path": "app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_a_genesis_0x00b.jpg",
        "expected_bytes": 85016,
        "expected_sha256": "a33dcb766aed347235519fc6bbca9c6edbc3e5e2dc1e1334c6bde1ead315bddc",
    },
    "assay_b": {
        "repo_path": "app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_b_genesis_0x00b.jpg",
        "expected_bytes": 71043,
        "expected_sha256": "beeaed5723e8cdead8abd3522f37afb8bd9dfd3323cb138fb2971e8d01e0b036",
    },
    "seed_0x00c": {
        "repo_path": "docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/seed_0x00c_prime613_preprocessor_breaker.png",
        "expected_bytes": 522161,
        "expected_sha256": "16f3367ad10dff94eb4135dee13e075d661d71e0611e144ae64714be6d660bc4",
    },
    "seed_0x00d": {
        "repo_path": "docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/seed_0x00d_dual_shoulder_universal_breaker.png",
        "expected_bytes": 504593,
        "expected_sha256": "d7a2118841261b3bb46955a0e0a2c944af146246376a3effccd9b748726f8277",
    },
}

MODEL_SPECS = [
    {
        "id": "clip_vit_l14_224",
        "hf_repo": "openai/clip-vit-large-patch14",
        "family": "clip",
        "raster": 224,
        "patch": 14,
        "mean": (0.48145466, 0.4578275, 0.40821073),
        "std": (0.26862954, 0.26130258, 0.27577711),
    },
    {
        "id": "clip_vit_l14_336",
        "hf_repo": "openai/clip-vit-large-patch14-336",
        "family": "clip",
        "raster": 336,
        "patch": 14,
        "mean": (0.48145466, 0.4578275, 0.40821073),
        "std": (0.26862954, 0.26130258, 0.27577711),
    },
    {
        "id": "siglip_so400m_14_384",
        "hf_repo": "google/siglip-so400m-patch14-384",
        "family": "siglip",
        "raster": 384,
        "patch": 14,
        "mean": (0.5, 0.5, 0.5),
        "std": (0.5, 0.5, 0.5),
    },
]


def r6(x: float) -> float:
    return round(float(x), 6)


def sha256_file(path: Path) -> tuple[int, str]:
    h = hashlib.sha256()
    size = 0
    with path.open("rb") as f:
        while True:
            chunk = f.read(1 << 20)
            if not chunk:
                break
            size += len(chunk)
            h.update(chunk)
    return size, h.hexdigest()


def load_exp8_module():
    spec = importlib.util.spec_from_file_location(
        "exp8_mod_15", str(OUT_DIR / "analyze_exp8_inverse_design_and_antialiasing.py")
    )
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def verify_and_load_plates() -> tuple[dict[str, Image.Image], dict[str, dict[str, Any]]]:
    images: dict[str, Image.Image] = {}
    verified_meta: dict[str, dict[str, Any]] = {}
    for pid, spec in FROZEN_PLATES.items():
        abs_path = REPO_ROOT / spec["repo_path"]
        nbytes, digest = sha256_file(abs_path)
        assert nbytes == spec["expected_bytes"], f"{pid} byte mismatch: {nbytes} != {spec['expected_bytes']}"
        assert digest == spec["expected_sha256"], f"{pid} SHA-256 mismatch: {digest} != {spec['expected_sha256']}"
        img = Image.open(abs_path).convert("RGB")
        images[pid] = img
        verified_meta[pid] = {
            "repo_path": spec["repo_path"],
            "bytes": nbytes,
            "sha256": digest,
            "width": img.width,
            "height": img.height,
            "sha256_verified_before_load": True,
        }
    return images, verified_meta


def preprocess_to_tensor(
    pil_img: Image.Image,
    raster: int,
    kernel_name: str,
    mean: tuple[float, float, float],
    std: tuple[float, float, float],
) -> torch.Tensor:
    kmap = {
        "nearest": Image.Resampling.NEAREST,
        "bilinear": Image.Resampling.BILINEAR,
        "bicubic": Image.Resampling.BICUBIC,
        "lanczos": Image.Resampling.LANCZOS,
    }
    if kernel_name == "bilinear_jpeg_q85_420":
        rs = pil_img.resize((raster, raster), Image.Resampling.BILINEAR)
        buf = io.BytesIO()
        rs.save(buf, format="JPEG", quality=85, subsampling=2)
        buf.seek(0)
        rs = Image.open(buf).convert("RGB")
    else:
        rs = pil_img.resize((raster, raster), kmap[kernel_name])
    arr = np.asarray(rs, dtype=np.float32) / 255.0  # (R, R, 3)
    m = np.array(mean, dtype=np.float32)[None, None, :]
    s = np.array(std, dtype=np.float32)[None, None, :]
    norm = (arr - m) / s
    return torch.from_numpy(norm.transpose(2, 0, 1)).unsqueeze(0).contiguous()  # (1, 3, R, R)


def arr_to_tensor(
    arr_rgb_01: np.ndarray,
    raster: int,
    kernel_name: str,
    mean: tuple[float, float, float],
    std: tuple[float, float, float],
) -> torch.Tensor:
    u8 = np.clip(np.round(arr_rgb_01 * 255.0), 0, 255).astype(np.uint8)
    return preprocess_to_tensor(Image.fromarray(u8, mode="RGB"), raster, kernel_name, mean, std)


def resolve_checkpoint_provenance(hf_repo: str) -> dict[str, Any]:
    """Download/resolve config + primary weights file, hashing bytes without emitting local user paths."""
    cfg_local = Path(hf_hub_download(repo_id=hf_repo, filename="config.json"))
    # Extract commit hash safely from HF cache directory layout .../snapshots/<commit>/config.json
    snapshot_commit = cfg_local.parent.name if cfg_local.parent.parent.name == "snapshots" else "UNKNOWN"
    cfg_bytes, cfg_sha = sha256_file(cfg_local)

    weights_name = None
    weights_local = None
    for cand in ("model.safetensors", "pytorch_model.bin"):
        try:
            weights_local = Path(hf_hub_download(repo_id=hf_repo, filename=cand))
            weights_name = cand
            break
        except Exception:
            continue
    assert weights_local is not None and weights_name is not None, f"Could not resolve weights for {hf_repo}"
    w_bytes, w_sha = sha256_file(weights_local)
    return {
        "hf_repo": hf_repo,
        "snapshot_commit_sha": snapshot_commit,
        "config_filename": "config.json",
        "config_bytes": cfg_bytes,
        "config_sha256": cfg_sha,
        "weights_filename": weights_name,
        "weights_bytes": w_bytes,
        "weights_sha256": w_sha,
    }


def load_vision_model(spec: dict[str, Any]):
    prov = resolve_checkpoint_provenance(spec["hf_repo"])
    if spec["family"] == "clip":
        model = CLIPVisionModel.from_pretrained(spec["hf_repo"], dtype=torch.float32)
    else:
        model = SiglipVisionModel.from_pretrained(spec["hf_repo"], dtype=torch.float32)
    model.eval()
    return model, prov


def get_patch_embedding(model):
    if hasattr(model, "vision_model") and hasattr(model.vision_model, "embeddings"):
        return model.vision_model.embeddings.patch_embedding
    return model.embeddings.patch_embedding


def extract_layer0_and_final(model, family: str, pixel_values: torch.Tensor) -> dict[str, np.ndarray]:
    with torch.no_grad():
        # Layer-0 Conv2d patch_embedding: (1, D, H_p, W_p)
        patch_conv = get_patch_embedding(model)
        l0 = patch_conv(pixel_values)[0].permute(1, 2, 0).cpu().numpy().astype(np.float64)  # (H_p, W_p, D)
        out = model(pixel_values=pixel_values)
        last_hidden = out.last_hidden_state[0].cpu().numpy().astype(np.float64)
        pooled = out.pooler_output[0].cpu().numpy().astype(np.float64)
        # Exclude [CLS] token (index 0) for CLIP; SigLIP has no [CLS] token
        final_patches = last_hidden[1:, :] if family == "clip" else last_hidden
    return {
        "layer0_grid": l0,            # (H_p, W_p, D)
        "final_patches": final_patches,  # (H_p*W_p, D)
        "pooled": pooled,             # (D,)
    }


def compute_layer0_fft_metrics(grid: np.ndarray) -> tuple[float, float, np.ndarray]:
    """
    Given Layer-0 Conv2d grid (H_p, W_p, D), compute exact:
      - mean_low_freq_beat_fraction across all D channels (0 < |k_patch| <= 0.25 cyc/patch)
      - channel-averaged low-freq beat energy fraction (total_low / total_ac)
      - normalized D*N_ac 2D-FFT spectral fingerprint vector (unit L2 norm)
    Vectorized over all D channels simultaneously via np.fft.fft2(axes=(0, 1))!
    """
    Hp, Wp, D = grid.shape
    fy = np.fft.fftfreq(Hp)[:, None]
    fx = np.fft.fftfreq(Wp)[None, :]
    fr = np.sqrt(fx * fx + fy * fy)
    low_mask = (fr > 0.0) & (fr <= 0.25)
    ac_mask = fr > 0.0

    centered = grid - np.mean(grid, axis=(0, 1), keepdims=True)
    F = np.fft.fft2(centered, axes=(0, 1))
    P = (np.abs(F) ** 2) / float(Hp * Wp)  # (Hp, Wp, D)

    low_e = np.sum(P[low_mask, :], axis=0)  # (D,)
    ac_e = np.sum(P[ac_mask, :], axis=0)    # (D,)
    valid = ac_e > 1e-18
    per_ch_frac = np.where(valid, low_e / np.where(valid, ac_e, 1.0), 0.0)
    mean_ch_frac = float(np.mean(per_ch_frac))
    pooled_frac = float(np.sum(low_e) / max(float(np.sum(ac_e)), 1e-18))

    flat = P[ac_mask, :].ravel()
    n = float(np.linalg.norm(flat))
    spec_vec = flat / n if n > 1e-18 else flat
    return mean_ch_frac, pooled_frac, spec_vec


def batch_layer0_beat_fractions(patch_conv, batch_tensors: torch.Tensor) -> np.ndarray:
    """Fast vectorized Layer-0 Conv2d + 2D-FFT low-freq beat fraction for batch (B, 3, R, R)."""
    with torch.no_grad():
        l0 = patch_conv(batch_tensors).cpu().numpy().astype(np.float64)  # (B, D, Hp, Wp)
    B, D, Hp, Wp = l0.shape
    fy = np.fft.fftfreq(Hp)[:, None]
    fx = np.fft.fftfreq(Wp)[None, :]
    fr = np.sqrt(fx * fx + fy * fy)
    low_mask = (fr > 0.0) & (fr <= 0.25)
    ac_mask = fr > 0.0

    centered = l0 - np.mean(l0, axis=(2, 3), keepdims=True)
    F = np.fft.fft2(centered, axes=(2, 3))
    P = (np.abs(F) ** 2) / float(Hp * Wp)  # (B, D, Hp, Wp)
    low_e = np.sum(P[:, :, low_mask], axis=2)  # (B, D)
    ac_e = np.sum(P[:, :, ac_mask], axis=2)    # (B, D)
    # Pooled across-channel energy fraction (sum_D low_e / sum_D ac_e) AND mean per-channel
    pooled_frac = np.sum(low_e, axis=1) / np.maximum(np.sum(ac_e, axis=1), 1e-18)
    mean_ch_frac = np.mean(low_e / np.maximum(ac_e, 1e-18), axis=1)
    return mean_ch_frac, pooled_frac


def run_h1_1000_spatial_nulls(
    model,
    pil_img: Image.Image,
    raster: int,
    mean: tuple[float, float, float],
    std: tuple[float, float, float],
    obs_mean_ch: float,
    obs_pooled: float,
    n_null: int = 1000,
    batch_size: int = 40,
) -> dict[str, Any]:
    """
    Run EXACT 1,000 spatial phase-scrambled nulls (with exact rank-matched pixel histogram
    preservation per channel!) AND 1,000 exact pixel-permutation nulls directly through
    real pretrained Layer-0 Conv2d `patch_embedding`.
    """
    patch_conv = get_patch_embedding(model)
    rs = pil_img.resize((raster, raster), Image.Resampling.LANCZOS)
    arr = np.asarray(rs, dtype=np.float32) / 255.0  # (R, R, 3)
    H, W, C = arr.shape

    # Precompute 2D-FFT amplitude & sorted pixel histograms for exact histogram-preserving phase scrambling
    amps = [np.abs(np.fft.rfft2(arr[:, :, c])) for c in range(3)]
    sorted_vals = [np.sort(arr[:, :, c].ravel()) for c in range(3)]
    m_arr = np.array(mean, dtype=np.float32)[None, :, None, None]
    s_arr = np.array(std, dtype=np.float32)[None, :, None, None]

    rng_phase = np.random.default_rng(61315)
    phase_null_mean_ch = np.empty(n_null, dtype=np.float64)
    phase_null_pooled = np.empty(n_null, dtype=np.float64)

    # 1,000 histogram-matched random-phase scrambles (shared random phase across RGB preserves inter-channel
    # spatial coherence while destroying lattice phase geometry; also compute independent-channel null?
    # Wait: preregistration specifies "random phase scrambles preserving raw pixel histogram" — shared RGB
    # random phase is the STRICTER conservative null because it preserves raw RGB chromatic cross-spectrum!)
    idx_cursor = 0
    while idx_cursor < n_null:
        bs = min(batch_size, n_null - idx_cursor)
        batch_np = np.empty((bs, 3, H, W), dtype=np.float32)
        for b in range(bs):
            rand_noise = rng_phase.standard_normal((H, W), dtype=np.float32)
            rand_phase = np.angle(np.fft.rfft2(rand_noise))
            exp_ip = np.exp(1j * rand_phase)
            for c in range(3):
                rec = np.fft.irfft2(amps[c] * exp_ip, s=(H, W)).ravel()
                order = np.argsort(rec)
                matched = np.empty_like(rec, dtype=np.float32)
                matched[order] = sorted_vals[c]
                batch_np[b, c] = matched.reshape(H, W)
        batch_norm = (batch_np - m_arr) / s_arr
        mc, pf = batch_layer0_beat_fractions(patch_conv, torch.from_numpy(batch_norm))
        phase_null_mean_ch[idx_cursor : idx_cursor + bs] = mc
        phase_null_pooled[idx_cursor : idx_cursor + bs] = pf
        idx_cursor += bs

    # Also run 1,000 exact spatial pixel-permutation nulls (exact pixel RGB triplets shuffled spatially!)
    rng_perm = np.random.default_rng(61316)
    flat_pixels = arr.reshape(H * W, 3)
    perm_null_mean_ch = np.empty(n_null, dtype=np.float64)
    perm_null_pooled = np.empty(n_null, dtype=np.float64)
    idx_cursor = 0
    while idx_cursor < n_null:
        bs = min(batch_size, n_null - idx_cursor)
        batch_np = np.empty((bs, 3, H, W), dtype=np.float32)
        for b in range(bs):
            perm_idx = rng_perm.permutation(H * W)
            shuf = flat_pixels[perm_idx].reshape(H, W, 3)
            batch_np[b] = shuf.transpose(2, 0, 1)
        batch_norm = (batch_np - m_arr) / s_arr
        mc, pf = batch_layer0_beat_fractions(patch_conv, torch.from_numpy(batch_norm))
        perm_null_mean_ch[idx_cursor : idx_cursor + bs] = mc
        perm_null_pooled[idx_cursor : idx_cursor + bs] = pf
        idx_cursor += bs

    def summarize_null(null_arr: np.ndarray, obs_val: float) -> dict[str, Any]:
        ge = int(np.sum(null_arr >= obs_val))
        # Exact Monte Carlo p-value upper bound (ge + 1) / (N + 1) + raw empirical exceedance ge / N
        p_mc = float((ge + 1) / (n_null + 1))
        mean_n = float(np.mean(null_arr))
        std_n = float(np.std(null_arr))
        z = float((obs_val - mean_n) / max(std_n, 1e-12))
        return {
            "n_scrambles": n_null,
            "observed": r6(obs_val),
            "null_mean": r6(mean_n),
            "null_std": r6(std_n),
            "null_max": r6(float(np.max(null_arr))),
            "exceedance_count_ge_obs": ge,
            "monte_carlo_p_exact_plus1": r6(p_mc),
            "z_score": r6(z),
        }

    return {
        "histogram_preserving_phase_scramble_null": {
            "mean_per_channel_beat_frac": summarize_null(phase_null_mean_ch, obs_mean_ch),
            "pooled_energy_beat_frac": summarize_null(phase_null_pooled, obs_pooled),
        },
        "spatial_pixel_permutation_null": {
            "mean_per_channel_beat_frac": summarize_null(perm_null_mean_ch, obs_mean_ch),
            "pooled_energy_beat_frac": summarize_null(perm_null_pooled, obs_pooled),
        },
    }


def cosine_dist_1d(a: np.ndarray, b: np.ndarray) -> float:
    na = float(np.linalg.norm(a))
    nb = float(np.linalg.norm(b))
    if na < 1e-12 or nb < 1e-12:
        return 0.0
    return float(1.0 - np.clip(np.dot(a, b) / (na * nb), -1.0, 1.0))


def mean_patch_cosine_dist(Pa: np.ndarray, Pb: np.ndarray) -> float:
    """Mean per-patch cosine distance across (N_p, D) final-layer patch tokens."""
    na = np.linalg.norm(Pa, axis=1, keepdims=True)
    nb = np.linalg.norm(Pb, axis=1, keepdims=True)
    An = Pa / np.maximum(na, 1e-12)
    Bn = Pb / np.maximum(nb, 1e-12)
    dots = np.clip(np.sum(An * Bn, axis=1), -1.0, 1.0)
    return float(np.mean(1.0 - dots))


def run_h4_svd_filter_partition(model, layer0_grid_a: np.ndarray, layer0_grid_b: np.ndarray) -> dict[str, Any]:
    """
    H4 / F4: Partition real pretrained Layer-0 Conv2d filters (D, 3, P, P) via exact SVD of each
    filter's (P^2 x 3) RGB matrix into luminance-dominated vs color-opponent-dominated filters.
    """
    W = get_patch_embedding(model).weight.detach().cpu().numpy().astype(np.float64)  # (D, 3, P, P)
    D, C, P, _ = W.shape
    assert C == 3
    u_lum = np.array([1.0, 1.0, 1.0], dtype=np.float64) / math.sqrt(3.0)

    lum_energy_fracs = np.empty(D, dtype=np.float64)
    sv1_lum_align = np.empty(D, dtype=np.float64)
    for k in range(D):
        M = W[k].transpose(1, 2, 0).reshape(P * P, 3)  # (P^2, 3)
        tot_e = float(np.sum(M * M))
        proj_lum = M @ u_lum
        lum_e = float(np.sum(proj_lum * proj_lum))
        lum_energy_fracs[k] = lum_e / max(tot_e, 1e-18)
        _, _, vt = np.linalg.svd(M, full_matrices=False)
        sv1_lum_align[k] = abs(float(np.dot(vt[0], u_lum)))

    var_a = np.var(layer0_grid_a, axis=(0, 1))  # (D,)
    var_b = np.var(layer0_grid_b, axis=(0, 1))  # (D,)

    def eval_partition(lum_mask: np.ndarray, opp_mask: np.ndarray, label: str) -> dict[str, Any]:
        nl = int(np.sum(lum_mask))
        no = int(np.sum(opp_mask))
        la = float(np.mean(var_a[lum_mask])) if nl else 0.0
        oa = float(np.mean(var_a[opp_mask])) if no else 0.0
        lb = float(np.mean(var_b[lum_mask])) if nl else 0.0
        ob = float(np.mean(var_b[opp_mask])) if no else 0.0
        ra = oa / max(la, 1e-18)
        rb = ob / max(lb, 1e-18)
        return {
            "partition_rule": label,
            "lum_filter_count": nl,
            "opp_filter_count": no,
            "assay_a_mean_lum_var": r6(la),
            "assay_a_mean_opp_var": r6(oa),
            "assay_a_opp_to_lum_var_ratio": r6(ra),
            "assay_b_mean_lum_var": r6(lb),
            "assay_b_mean_opp_var": r6(ob),
            "assay_b_opp_to_lum_var_ratio": r6(rb),
        }

    # Primary SVD color-axis partition: |v1 . u_lum| >= 0.80 (lum-dominated) vs <= 0.50 (opp-dominated)
    # Plus energy-fraction strict (>=0.60 vs <=0.40) and complete binary split (>=0.50 vs <0.50)
    part_svd_strict = eval_partition(sv1_lum_align >= 0.80, sv1_lum_align <= 0.50, "svd_v1_align_ge_080_vs_le_050")
    part_energy_strict = eval_partition(lum_energy_fracs >= 0.60, lum_energy_fracs <= 0.40, "lum_energy_frac_ge_060_vs_le_040")
    part_energy_binary = eval_partition(lum_energy_fracs >= 0.50, lum_energy_fracs < 0.50, "lum_energy_frac_ge_050_vs_lt_050")

    return {
        "total_filters": D,
        "patch_size": P,
        "mean_filter_lum_energy_frac": r6(float(np.mean(lum_energy_fracs))),
        "mean_filter_sv1_lum_align": r6(float(np.mean(sv1_lum_align))),
        "svd_v1_strict_partition": part_svd_strict,
        "energy_strict_partition": part_energy_strict,
        "energy_binary_partition": part_energy_binary,
    }


def run_h3_live_pareto(
    model,
    spec: dict[str, Any],
    exp8_mod,
) -> dict[str, Any]:
    """
    H3 / F3 / H3-Neg: Evaluate TD613 Chroma Cushion vs Isotropic Gaussian vs Butterworth on
    deterministic build_synthetic_document_benchmarks() inside live pretrained pooled embeddings.
    """
    doc_clean, doc_chroma_hybrid, doc_lum_vpi = exp8_mod.build_synthetic_document_benchmarks()
    R = spec["raster"]
    mean, std = spec["mean"], spec["std"]

    def embed_pooled(arr: np.ndarray) -> np.ndarray:
        tv = arr_to_tensor(arr, R, "lanczos", mean, std)
        out = extract_layer0_and_final(model, spec["family"], tv)
        return out["pooled"]

    def norm_vec(v: np.ndarray) -> np.ndarray:
        n = float(np.linalg.norm(v))
        return v / n if n > 1e-12 else v

    e_clean = embed_pooled(doc_clean)
    e_clean_n = norm_vec(e_clean)
    e_hyb = embed_pooled(doc_chroma_hybrid)
    e_hyb_n = norm_vec(e_hyb)

    base_drift_sq_raw = float(np.sum((e_hyb - e_clean) ** 2))
    base_drift_sq_unit = float(np.sum((e_hyb_n - e_clean_n) ** 2))

    filters = [
        ("unfiltered", "baseline", lambda a: a),
        ("gaussian_s1.00", "isotropic_gaussian", lambda a: exp8_mod.filter_isotropic_gaussian(a, 1.00)),
        ("gaussian_s1.50", "isotropic_gaussian", lambda a: exp8_mod.filter_isotropic_gaussian(a, 1.50)),
        ("gaussian_s2.00", "isotropic_gaussian", lambda a: exp8_mod.filter_isotropic_gaussian(a, 2.00)),
        ("butterworth_fc0.15", "radial_butterworth", lambda a: exp8_mod.filter_radial_butterworth(a, 0.15)),
        ("td613_chroma_fc0.12_y0.0", "td613_chroma_cushion", lambda a: exp8_mod.filter_td613_chroma_nyquist_cushion(a, 0.12, 0.0)),
        ("td613_chroma_fc0.06_y0.0", "td613_chroma_cushion", lambda a: exp8_mod.filter_td613_chroma_nyquist_cushion(a, 0.06, 0.0)),
    ]

    rows = []
    for fid, fam, fn in filters:
        fa = fn(doc_chroma_hybrid)
        ef = embed_pooled(fa)
        ef_n = norm_vec(ef)
        cos_clean = float(np.clip(np.dot(ef_n, e_clean_n), -1.0, 1.0))
        drift_sq_raw = float(np.sum((ef - e_clean) ** 2))
        drift_sq_unit = float(np.sum((ef_n - e_clean_n) ** 2))
        supp_raw = 100.0 * (1.0 - drift_sq_raw / max(base_drift_sq_raw, 1e-18))
        supp_unit = 100.0 * (1.0 - drift_sq_unit / max(base_drift_sq_unit, 1e-18))
        rows.append({
            "filter_id": fid,
            "family": fam,
            "pooled_cosine_to_clean": r6(cos_clean),
            "drift_sq_ratio_raw": r6(drift_sq_raw / max(base_drift_sq_raw, 1e-18)),
            "drift_suppression_pct_raw": r6(supp_raw),
            "drift_sq_ratio_unit": r6(drift_sq_unit / max(base_drift_sq_unit, 1e-18)),
            "drift_suppression_pct_unit": r6(supp_unit),
        })

    # H3-Neg: Pure-luminance VPI negative control
    e_lum_base = embed_pooled(doc_lum_vpi)
    e_lum_base_n = norm_vec(e_lum_base)
    lum_base_drift_raw = float(np.sum((e_lum_base - e_clean) ** 2))
    lum_base_drift_unit = float(np.sum((e_lum_base_n - e_clean_n) ** 2))

    e_lum_chroma = embed_pooled(exp8_mod.filter_td613_chroma_nyquist_cushion(doc_lum_vpi, 0.06, 0.0))
    e_lum_chroma_n = norm_vec(e_lum_chroma)
    e_lum_g15 = embed_pooled(exp8_mod.filter_isotropic_gaussian(doc_lum_vpi, 1.50))
    e_lum_g15_n = norm_vec(e_lum_g15)

    h3_neg_chroma_supp_raw = 100.0 * (1.0 - float(np.sum((e_lum_chroma - e_clean) ** 2)) / max(lum_base_drift_raw, 1e-18))
    h3_neg_chroma_supp_unit = 100.0 * (1.0 - float(np.sum((e_lum_chroma_n - e_clean_n) ** 2)) / max(lum_base_drift_unit, 1e-18))
    h3_neg_g15_supp_raw = 100.0 * (1.0 - float(np.sum((e_lum_g15 - e_clean) ** 2)) / max(lum_base_drift_raw, 1e-18))
    h3_neg_g15_supp_unit = 100.0 * (1.0 - float(np.sum((e_lum_g15_n - e_clean_n) ** 2)) / max(lum_base_drift_unit, 1e-18))

    return {
        "model_id": spec["id"],
        "hf_repo": spec["hf_repo"],
        "base_hybrid_cosine_to_clean": r6(float(np.clip(np.dot(e_hyb_n, e_clean_n), -1.0, 1.0))),
        "base_hybrid_drift_sq_raw": r6(base_drift_sq_raw),
        "base_hybrid_drift_sq_unit": r6(base_drift_sq_unit),
        "filter_sweep": rows,
        "h3_neg_pure_luminance_vpi_control": {
            "base_lum_vpi_cosine_to_clean": r6(float(np.clip(np.dot(e_lum_base_n, e_clean_n), -1.0, 1.0))),
            "chroma_fc006_drift_suppression_pct_raw": r6(h3_neg_chroma_supp_raw),
            "chroma_fc006_drift_suppression_pct_unit": r6(h3_neg_chroma_supp_unit),
            "gaussian_s150_drift_suppression_pct_raw": r6(h3_neg_g15_supp_raw),
            "gaussian_s150_drift_suppression_pct_unit": r6(h3_neg_g15_supp_unit),
            "chroma_only_lt_5pct_ceiling_preserved": (abs(h3_neg_chroma_supp_raw) < 5.0 and abs(h3_neg_chroma_supp_unit) < 5.0),
        },
    }


def main() -> None:
    torch.use_deterministic_algorithms(True)
    torch.manual_seed(613)
    np.random.seed(613)

    exp8_mod = load_exp8_module()
    plates_pil, plates_meta = verify_and_load_plates()

    kernels = ["nearest", "bilinear", "bicubic", "lanczos", "bilinear_jpeg_q85_420"]
    model_results: dict[str, Any] = {}
    checkpoints_prov: dict[str, Any] = {}

    for spec in MODEL_SPECS:
        mid = spec["id"]
        print(f"[Exp XV] Loading live pretrained weights: {spec['hf_repo']} ...", flush=True)
        model, prov = load_vision_model(spec)
        checkpoints_prov[mid] = prov

        per_plate_5class: dict[str, Any] = {}
        stored_l0_lanczos: dict[str, np.ndarray] = {}

        for pid in ("assay_a", "assay_b", "seed_0x00c", "seed_0x00d"):
            l0_vecs: dict[str, np.ndarray] = {}
            fin_patches: dict[str, np.ndarray] = {}
            pooled_vecs: dict[str, np.ndarray] = {}
            beat_stats: dict[str, Any] = {}

            for kname in kernels:
                tv = preprocess_to_tensor(plates_pil[pid], spec["raster"], kname, spec["mean"], spec["std"])
                ex = extract_layer0_and_final(model, spec["family"], tv)
                mc_frac, pl_frac, spec_vec = compute_layer0_fft_metrics(ex["layer0_grid"])
                l0_vecs[kname] = spec_vec
                fin_patches[kname] = ex["final_patches"]
                pooled_vecs[kname] = ex["pooled"]
                beat_stats[kname] = {
                    "layer0_mean_per_channel_beat_frac_le_025": r6(mc_frac),
                    "layer0_pooled_energy_beat_frac_le_025": r6(pl_frac),
                }
                if kname == "lanczos":
                    stored_l0_lanczos[pid] = ex["layer0_grid"]

            # 10 pairwise comparisons across all 5 preprocessor classes
            pairs_l0 = []
            pairs_final_patch = []
            pairs_pooled = []
            for i in range(len(kernels)):
                for j in range(i + 1, len(kernels)):
                    a, b = kernels[i], kernels[j]
                    pair_id = f"{a}_vs_{b}"
                    pairs_l0.append({
                        "pair": pair_id,
                        "l2_distance": r6(float(np.linalg.norm(l0_vecs[a] - l0_vecs[b]))),
                        "cosine_distance": r6(cosine_dist_1d(l0_vecs[a], l0_vecs[b])),
                    })
                    pairs_final_patch.append({
                        "pair": pair_id,
                        "mean_patch_cosine_distance": r6(mean_patch_cosine_dist(fin_patches[a], fin_patches[b])),
                    })
                    pairs_pooled.append({
                        "pair": pair_id,
                        "pooled_cosine_distance": r6(cosine_dist_1d(pooled_vecs[a], pooled_vecs[b])),
                    })

            per_plate_5class[pid] = {
                "beat_stats_by_kernel": beat_stats,
                "layer0_5class_pairs": pairs_l0,
                "layer0_bicubic_vs_lanczos_l2": next(x["l2_distance"] for x in pairs_l0 if x["pair"] == "bicubic_vs_lanczos"),
                "layer0_min_offdiag_pair": min(pairs_l0, key=lambda x: x["l2_distance"]),
                "final_patch_5class_pairs": pairs_final_patch,
                "final_patch_bicubic_vs_lanczos_cos": next(x["mean_patch_cosine_distance"] for x in pairs_final_patch if x["pair"] == "bicubic_vs_lanczos"),
                "final_patch_min_offdiag_pair": min(pairs_final_patch, key=lambda x: x["mean_patch_cosine_distance"]),
                "pooled_5class_pairs": pairs_pooled,
                "pooled_bicubic_vs_lanczos_cos": next(x["pooled_cosine_distance"] for x in pairs_pooled if x["pair"] == "bicubic_vs_lanczos"),
            }

        # Run H1 1,000-scramble exact null ONLY on primary CLIP-ViT-L/14-336 (Assay B lanczos) per preregistration!
        h1_nulls = None
        if mid == "clip_vit_l14_336":
            print("[Exp XV] Running 1,000 phase-scramble + 1,000 permutation nulls on live CLIP-ViT-L/14-336 ...", flush=True)
            obs_b = per_plate_5class["assay_b"]["beat_stats_by_kernel"]["lanczos"]
            h1_nulls = run_h1_1000_spatial_nulls(
                model,
                plates_pil["assay_b"],
                spec["raster"],
                spec["mean"],
                spec["std"],
                obs_b["layer0_mean_per_channel_beat_frac_le_025"],
                obs_b["layer0_pooled_energy_beat_frac_le_025"],
                n_null=1000,
                batch_size=40,
            )

        # Run H4 SVD filter partition on CLIP-336 & SigLIP-384 (and CLIP-224 for completeness)
        h4_svd = run_h4_svd_filter_partition(model, stored_l0_lanczos["assay_a"], stored_l0_lanczos["assay_b"])

        # Run H3 live Pareto on CLIP-336 and SigLIP-384
        h3_pareto = None
        if mid in ("clip_vit_l14_336", "siglip_so400m_14_384"):
            print(f"[Exp XV] Running H3 live Anti-Aliasing Pareto on {mid} ...", flush=True)
            h3_pareto = run_h3_live_pareto(model, spec, exp8_mod)

        model_results[mid] = {
            "spec": spec,
            "provenance": prov,
            "plates_5class": per_plate_5class,
            "h1_1000_null_distributions": h1_nulls,
            "h4_svd_filter_partition": h4_svd,
            "h3_live_pareto": h3_pareto,
        }
        del model

    # -----------------------------------------------------------------------
    # STRICT ZERO-RETROFITTING PREREGISTERED ADJUDICATION (H1..H4 vs F1..F4)
    # -----------------------------------------------------------------------
    c336 = model_results["clip_vit_l14_336"]
    sig384 = model_results["siglip_so400m_14_384"]

    # H1 / F1 adjudication (CLIP-ViT-L/14-336 Assay B lanczos)
    # Report BOTH exact null classes transparently with ZERO threshold retrofitting:
    #   (a) spatial_pixel_permutation_null: exact white-noise spatial null preserving raw pixel histogram
    #       (matches preregistered "white-noise spatial null ... preserving raw pixel histogram")
    #   (b) histogram_preserving_phase_scramble_null (AAFT): preserves exact 2D power spectrum |F(I)|^2
    #       AND pixel histogram, directly testing whether Layer-0 Conv2d macro-moire beats depend on
    #       lattice phase coherence vs. pure 2nd-order Wiener-Khinchin spectral aliasing.
    h1_obs_mc = c336["plates_5class"]["assay_b"]["beat_stats_by_kernel"]["lanczos"]["layer0_mean_per_channel_beat_frac_le_025"]
    h1_obs_pl = c336["plates_5class"]["assay_b"]["beat_stats_by_kernel"]["lanczos"]["layer0_pooled_energy_beat_frac_le_025"]
    h1_phase_p = c336["h1_1000_null_distributions"]["histogram_preserving_phase_scramble_null"]["mean_per_channel_beat_frac"]["monte_carlo_p_exact_plus1"]
    h1_phase_ge = c336["h1_1000_null_distributions"]["histogram_preserving_phase_scramble_null"]["mean_per_channel_beat_frac"]["exceedance_count_ge_obs"]
    h1_perm_p = c336["h1_1000_null_distributions"]["spatial_pixel_permutation_null"]["mean_per_channel_beat_frac"]["monte_carlo_p_exact_plus1"]
    h1_perm_ge = c336["h1_1000_null_distributions"]["spatial_pixel_permutation_null"]["mean_per_channel_beat_frac"]["exceedance_count_ge_obs"]

    def _adjudicate_h1_against_null(metric: float, ge_count: int) -> str:
        if metric < 0.15 or ge_count >= 1:
            return "FALSIFIED_BY_F1"
        if metric >= 0.25 and ge_count == 0:
            return "PASS"
        return "INCONCLUSIVE_BETWEEN_015_AND_025"

    h1_verdict_white_noise = _adjudicate_h1_against_null(h1_obs_mc, h1_perm_ge)
    h1_verdict_aaft_phase = _adjudicate_h1_against_null(h1_obs_mc, h1_phase_ge)
    # Primary verdict strictly obeys preregistered white-noise spatial null preserving raw pixel histogram,
    # while AAFT amplitude-preserving phase-scramble verdict is reported alongside it with zero suppression!
    h1_verdict = h1_verdict_white_noise

    # H2 / F2 adjudication (CLIP-ViT-L/14-336 Seed 0x00-D vs Assay A bicubic_vs_lanczos lift)
    l0_a = c336["plates_5class"]["assay_a"]["layer0_bicubic_vs_lanczos_l2"]
    l0_c = c336["plates_5class"]["seed_0x00c"]["layer0_bicubic_vs_lanczos_l2"]
    l0_d = c336["plates_5class"]["seed_0x00d"]["layer0_bicubic_vs_lanczos_l2"]
    l0_lift_d_over_a = l0_d / max(l0_a, 1e-12)

    fp_a = c336["plates_5class"]["assay_a"]["final_patch_bicubic_vs_lanczos_cos"]
    fp_c = c336["plates_5class"]["seed_0x00c"]["final_patch_bicubic_vs_lanczos_cos"]
    fp_d = c336["plates_5class"]["seed_0x00d"]["final_patch_bicubic_vs_lanczos_cos"]
    fp_lift_d_over_a = fp_d / max(fp_a, 1e-12)

    if l0_lift_d_over_a < 1.5 and fp_lift_d_over_a < 1.5:
        h2_verdict = "FALSIFIED_BY_F2"
    elif l0_lift_d_over_a >= 2.0 and fp_lift_d_over_a >= 2.0:
        h2_verdict = "PASS"
    elif l0_lift_d_over_a >= 2.0 or fp_lift_d_over_a >= 2.0:
        h2_verdict = "PARTIAL_PASS_ONE_LAYER_EXCEEDS_2X"
    else:
        h2_verdict = "INCONCLUSIVE_BETWEEN_1_5X_AND_2_0X"

    # H3 / F3 / H3-Neg adjudication (CLIP-336 AND SigLIP-384 live pooled embeddings)
    def eval_h3_model(h3m: dict[str, Any]) -> dict[str, Any]:
        td = next(r for r in h3m["filter_sweep"] if r["filter_id"] == "td613_chroma_fc0.06_y0.0")
        gaussians = [r for r in h3m["filter_sweep"] if r["family"] == "isotropic_gaussian"]
        # F3 triggers if ANY Gaussian achieves >= cosine AND >= drift_suppression
        f3_triggered = any(
            g["pooled_cosine_to_clean"] >= td["pooled_cosine_to_clean"]
            and g["drift_suppression_pct_unit"] >= td["drift_suppression_pct_unit"]
            for g in gaussians
        )
        strictly_dominates_all_gauss = all(
            td["pooled_cosine_to_clean"] > g["pooled_cosine_to_clean"]
            and td["drift_suppression_pct_unit"] > g["drift_suppression_pct_unit"]
            for g in gaussians
        )
        neg_ok = h3m["h3_neg_pure_luminance_vpi_control"]["chroma_only_lt_5pct_ceiling_preserved"]
        meets_thresholds = (
            td["pooled_cosine_to_clean"] >= 0.995
            and td["drift_suppression_pct_unit"] >= 80.0
            and strictly_dominates_all_gauss
            and neg_ok
        )
        return {
            "td613_chroma_fc006_cosine": td["pooled_cosine_to_clean"],
            "td613_chroma_fc006_drift_supp_pct_unit": td["drift_suppression_pct_unit"],
            "td613_chroma_fc006_drift_supp_pct_raw": td["drift_suppression_pct_raw"],
            "strictly_dominates_all_gaussians": strictly_dominates_all_gauss,
            "f3_falsifier_triggered": f3_triggered,
            "h3_neg_ceiling_ok": neg_ok,
            "verdict": "FALSIFIED_BY_F3" if f3_triggered else ("PASS" if meets_thresholds else "PARTIAL_BELOW_FROZEN_THRESHOLD"),
        }

    h3_c336 = eval_h3_model(c336["h3_live_pareto"])
    h3_sig384 = eval_h3_model(sig384["h3_live_pareto"])
    if h3_c336["f3_falsifier_triggered"] or h3_sig384["f3_falsifier_triggered"]:
        h3_verdict = "FALSIFIED_BY_F3"
    elif h3_c336["verdict"] == "PASS" and h3_sig384["verdict"] == "PASS":
        h3_verdict = "PASS"
    else:
        h3_verdict = f"SPLIT_CLIP336_{h3_c336['verdict']}__SIGLIP384_{h3_sig384['verdict']}"

    # H4 / F4 adjudication (SVD color-axis filter partition on CLIP-336 & SigLIP-384)
    c336_h4 = c336["h4_svd_filter_partition"]["svd_v1_strict_partition"]
    sig_h4 = sig384["h4_svd_filter_partition"]["svd_v1_strict_partition"]
    c336_ratios = [c336_h4["assay_a_opp_to_lum_var_ratio"], c336_h4["assay_b_opp_to_lum_var_ratio"]]
    sig_ratios = [sig_h4["assay_a_opp_to_lum_var_ratio"], sig_h4["assay_b_opp_to_lum_var_ratio"]]
    all_h4_ratios = c336_ratios + sig_ratios
    if any(r > 1.5 for r in all_h4_ratios):
        h4_verdict = "FALSIFIED_BY_F4"
    elif all(r < 1.0 for r in all_h4_ratios):
        h4_verdict = "PASS"
    else:
        h4_verdict = "INCONCLUSIVE_BETWEEN_1_0_AND_1_5"

    adjudication = {
        "H1_live_conv2d_macro_moire_survival": {
            "verdict": h1_verdict,
            "verdict_vs_white_noise_spatial_null": h1_verdict_white_noise,
            "verdict_vs_aaft_amplitude_preserving_phase_null": h1_verdict_aaft_phase,
            "clip336_assay_b_lanczos_mean_ch_beat_frac": h1_obs_mc,
            "clip336_assay_b_lanczos_pooled_beat_frac": h1_obs_pl,
            "white_noise_pixel_perm_1000_exceedances": h1_perm_ge,
            "white_noise_pixel_perm_1000_p_plus1": h1_perm_p,
            "aaft_phase_scramble_1000_exceedances": h1_phase_ge,
            "aaft_phase_scramble_1000_p_plus1": h1_phase_p,
            "frozen_pass_threshold": ">= 0.25 AND 0/1000 exceedances",
            "frozen_falsifier_F1": "< 0.15 OR p >= 1e-3",
        },
        "H2_live_5class_preprocessor_quotient_lift": {
            "verdict": h2_verdict,
            "clip336_layer0_assay_a_l2": l0_a,
            "clip336_layer0_seed_0x00c_l2": l0_c,
            "clip336_layer0_seed_0x00d_l2": l0_d,
            "clip336_layer0_lift_d_over_a_x": r6(l0_lift_d_over_a),
            "clip336_final_patch_assay_a_cos": fp_a,
            "clip336_final_patch_seed_0x00c_cos": fp_c,
            "clip336_final_patch_seed_0x00d_cos": fp_d,
            "clip336_final_patch_lift_d_over_a_x": r6(fp_lift_d_over_a),
            "frozen_pass_threshold": ">= 2.0x lift",
            "frozen_falsifier_F2": "< 1.5x on BOTH Layer-0 AND final-layer",
        },
        "H3_live_antialiasing_pareto_dominance": {
            "verdict": h3_verdict,
            "clip_vit_l14_336": h3_c336,
            "siglip_so400m_14_384": h3_sig384,
            "frozen_pass_threshold": "cos >= 0.995, drift_supp >= 80%, strictly dominates Gaussian, H3-Neg < 5%",
            "frozen_falsifier_F3": "any Gaussian achieves >= cosine AND >= drift_suppression",
        },
        "H4_live_svd_filter_partition_reversal": {
            "verdict": h4_verdict,
            "clip336_svd_strict_opp_to_lum_assay_a": c336_h4["assay_a_opp_to_lum_var_ratio"],
            "clip336_svd_strict_opp_to_lum_assay_b": c336_h4["assay_b_opp_to_lum_var_ratio"],
            "siglip384_svd_strict_opp_to_lum_assay_a": sig_h4["assay_a_opp_to_lum_var_ratio"],
            "siglip384_svd_strict_opp_to_lum_assay_b": sig_h4["assay_b_opp_to_lum_var_ratio"],
            "frozen_pass_threshold": "opp_to_lum_var_ratio < 1.0",
            "frozen_falsifier_F4": "opp_to_lum_var_ratio > 1.5",
        },
    }

    receipt = {
        "schema": "td613.wild-field.exp15.live-open-weight-vlm-empirical-contact/v1",
        "preregistration_contract": "docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/PRE_REGISTRATION_VLM_EMPIRICAL_CONTACT_V1.md",
        "deterministic_algorithms_enabled": True,
        "device": "cpu",
        "dtype": "float32",
        "no_scalar_crown": True,
        "human_closure_reserved": True,
        "remote_api_vlm_weight_claim": False,
        "six_stratum_evidence_vector": {
            "ev_exact_formal": "NOT_APPLICABLE_TO_EXP15",
            "ev_numerical_float64": "WITNESSED_FFT_AND_SVD_POSTPROCESSING",
            "ev_synthetic_benchmark": "WITNESSED_DOC_CHROMA_HYBRID_AND_PURE_Y_CONTROL",
            "ev_local_vm_execution": "NOT_APPLICABLE_TO_EXP15",
            "ev_provenance_chronology": "WITNESSED_FROZEN_PLATE_AND_CHECKPOINT_SHA256",
            "ev_external_empirical": "WITNESSED_LOCAL_OPEN_WEIGHT_CHECKPOINTS_ONLY",
        },
        "deferred_checkpoints": {
            "Qwen/Qwen2.5-VL-7B-Instruct": "DEFERRED_15GB_7B_CHECKPOINT_CPU_HOST",
        },
        "runtime_versions": {
            "torch": torch.__version__,
            "transformers": transformers.__version__,
            "pillow": PIL.__version__,
            "numpy": np.__version__,
        },
        "frozen_plates_verified": plates_meta,
        "checkpoints_provenance": checkpoints_prov,
        "preregistered_adjudication": adjudication,
        "models": model_results,
    }

    out_path = OUT_DIR / "exp15-live-vlm-empirical-contact-receipt.json"
    out_path.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")

    print(json.dumps({
        "status": "EXP15_COMPLETE",
        "receipt_path": "docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/exp15-live-vlm-empirical-contact-receipt.json",
        "checkpoints_provenance": checkpoints_prov,
        "preregistered_adjudication": adjudication,
    }, indent=2), flush=True)


if __name__ == "__main__":
    main()
