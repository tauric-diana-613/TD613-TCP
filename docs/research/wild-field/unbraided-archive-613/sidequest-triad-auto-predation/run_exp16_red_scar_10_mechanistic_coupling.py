#!/usr/bin/env python3
"""
TD613 Wild Field Final Encore — Experiment XVI:
Closing the `RED_SCAR_10` <-> `H3` Mechanistic Coupling Mystery (`ev_external_empirical`)
strictly obeying frozen `PRE_REGISTRATION_EXP16_RED_SCAR_10_MECHANISTIC_COUPLING_V1.md`.

Deterministic CPU fp32 execution (`torch.use_deterministic_algorithms(True)`) across the
controlled 5-model x objective x resolution matrix:
  1. openai/clip-vit-large-patch14        (InfoNCE,    224x224, P=14)
  2. openai/clip-vit-large-patch14-336    (InfoNCE,    336x336, P=14)
  3. google/siglip-so400m-patch14-384     (Sigmoid,    384x384, P=14)
  4. facebook/dinov2-small                (SSL DINOv2, 224x224, P=14, zero text supervision)
  5. google/siglip-base-patch16-224       (Sigmoid,    224x224, P=16, decoupled resolution)

Evaluates all four frozen preregistered hypotheses (`H16-1`..`H16-4`) against their exact
binding falsifiers (`F16-1`..`F16-4`) with ZERO post-hoc threshold retrofitting, exact
orthonormal ITU-R BT.601 Parseval weight decomposition, exact matched-RMS 14-frequency
isoluminant grating sweeps, live H3/H3-Neg Pareto curves across all loaded models, and
1,000-scramble white-noise + 1,000-scramble AAFT nulls on DINOv2.

Zero local OS-account paths emitted anywhere; only HF repo IDs, snapshot commit SHAs,
weights basenames, and exact SHA-256 hex digests.
"""

from __future__ import annotations

import hashlib
import importlib.util
import json
import math
from pathlib import Path
from typing import Any

import numpy as np
import PIL
from PIL import Image
from scipy.stats import spearmanr
import torch
import transformers
from huggingface_hub import hf_hub_download
from transformers import AutoModel, CLIPVisionModel, SiglipVisionModel


REPO_ROOT = Path(__file__).resolve().parents[5]
OUT_DIR = Path(__file__).resolve().parent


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
}

MODEL_SPECS = [
    {
        "id": "clip_vit_l14_224",
        "hf_repo": "openai/clip-vit-large-patch14",
        "family": "clip",
        "objective": "SOFTMAX_INFONCE_IMAGE_TEXT",
        "raster": 224,
        "patch": 14,
        "mean": (0.48145466, 0.4578275, 0.40821073),
        "std": (0.26862954, 0.26130258, 0.27577711),
        "optional_defer_on_error": False,
    },
    {
        "id": "clip_vit_l14_336",
        "hf_repo": "openai/clip-vit-large-patch14-336",
        "family": "clip",
        "objective": "SOFTMAX_INFONCE_IMAGE_TEXT",
        "raster": 336,
        "patch": 14,
        "mean": (0.48145466, 0.4578275, 0.40821073),
        "std": (0.26862954, 0.26130258, 0.27577711),
        "optional_defer_on_error": False,
    },
    {
        "id": "siglip_so400m_14_384",
        "hf_repo": "google/siglip-so400m-patch14-384",
        "family": "siglip",
        "objective": "PAIRWISE_SIGMOID_IMAGE_TEXT",
        "raster": 384,
        "patch": 14,
        "mean": (0.5, 0.5, 0.5),
        "std": (0.5, 0.5, 0.5),
        "optional_defer_on_error": False,
    },
    {
        "id": "dinov2_small_14_224",
        "hf_repo": "facebook/dinov2-small",
        "family": "dinov2",
        "objective": "SELF_SUPERVISED_VISUAL_DISTILLATION_ZERO_TEXT",
        "raster": 224,
        "patch": 14,
        "mean": (0.485, 0.456, 0.406),
        "std": (0.229, 0.224, 0.225),
        "optional_defer_on_error": False,
    },
    {
        "id": "siglip_base_16_224",
        "hf_repo": "google/siglip-base-patch16-224",
        "family": "siglip",
        "objective": "PAIRWISE_SIGMOID_IMAGE_TEXT",
        "raster": 224,
        "patch": 16,
        "mean": (0.5, 0.5, 0.5),
        "std": (0.5, 0.5, 0.5),
        "optional_defer_on_error": True,
    },
]

GRATING_FREQS_K = [1, 2, 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64]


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
        "exp8_mod_16", str(OUT_DIR / "analyze_exp8_inverse_design_and_antialiasing.py")
    )
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def build_bt601_orthonormal_basis() -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """
    Exact right-handed orthonormal ITU-R BT.601 RGB basis Q = [e_Y, e_RG, e_BY] in SO(3):
      - e_Y  = normalize(0.299, 0.587, 0.114)
      - e_RG = normalize((1, -1, 0) - <(1, -1, 0), e_Y> * e_Y)
      - e_BY = e_Y x e_RG
    Satisfies Q^T Q = I_3 identically (Parseval-preserving orthogonal decomposition).
    """
    w_y = np.array([0.299, 0.587, 0.114], dtype=np.float64)
    e_y = w_y / np.linalg.norm(w_y)
    rg_raw = np.array([1.0, -1.0, 0.0], dtype=np.float64)
    rg_orth = rg_raw - float(np.dot(rg_raw, e_y)) * e_y
    e_rg = rg_orth / np.linalg.norm(rg_orth)
    e_by = np.cross(e_y, e_rg)
    e_by = e_by / np.linalg.norm(e_by)
    Q = np.stack([e_y, e_rg, e_by], axis=1)  # (3, 3) columns are e_Y, e_RG, e_BY
    assert np.allclose(Q.T @ Q, np.eye(3), atol=1e-12), "BT.601 basis must be strictly orthonormal"
    assert abs(float(np.linalg.det(Q)) - 1.0) < 1e-12, "BT.601 basis must be right-handed SO(3)"
    return e_y, e_rg, e_by, Q


def verify_and_load_plates() -> tuple[dict[str, Image.Image], dict[str, dict[str, Any]]]:
    images: dict[str, Image.Image] = {}
    meta: dict[str, dict[str, Any]] = {}
    for pid, spec in FROZEN_PLATES.items():
        abs_path = REPO_ROOT / spec["repo_path"]
        nbytes, digest = sha256_file(abs_path)
        assert nbytes == spec["expected_bytes"], f"{pid} byte mismatch: {nbytes} != {spec['expected_bytes']}"
        assert digest == spec["expected_sha256"], f"{pid} SHA-256 mismatch: {digest} != {spec['expected_sha256']}"
        img = Image.open(abs_path).convert("RGB")
        images[pid] = img
        meta[pid] = {
            "repo_path": spec["repo_path"],
            "bytes": nbytes,
            "sha256": digest,
            "width": img.width,
            "height": img.height,
            "sha256_verified_before_load": True,
        }
    return images, meta


def resolve_checkpoint_provenance(hf_repo: str) -> dict[str, Any]:
    """Download/resolve config + primary weights file, hashing bytes without emitting local user paths."""
    cfg_local = Path(hf_hub_download(repo_id=hf_repo, filename="config.json"))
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


def load_model(spec: dict[str, Any]):
    prov = resolve_checkpoint_provenance(spec["hf_repo"])
    if spec["family"] == "clip":
        model = CLIPVisionModel.from_pretrained(spec["hf_repo"], dtype=torch.float32)
    elif spec["family"] == "siglip":
        model = SiglipVisionModel.from_pretrained(spec["hf_repo"], dtype=torch.float32)
    elif spec["family"] == "dinov2":
        model = AutoModel.from_pretrained(spec["hf_repo"], dtype=torch.float32)
    else:
        raise ValueError(f"Unsupported model family: {spec['family']}")
    model.eval()
    return model, prov


def get_patch_embedding_conv(model, family: str):
    if family == "dinov2":
        return model.embeddings.patch_embeddings.projection
    if hasattr(model, "vision_model") and hasattr(model.vision_model, "embeddings"):
        return model.vision_model.embeddings.patch_embedding
    return model.embeddings.patch_embedding


def normalize_rgb_float01_to_tensor(
    arr_rgb_01: np.ndarray,
    mean: tuple[float, float, float],
    std: tuple[float, float, float],
) -> torch.Tensor:
    m = np.array(mean, dtype=np.float32)[None, None, :]
    s = np.array(std, dtype=np.float32)[None, None, :]
    norm = (arr_rgb_01.astype(np.float32) - m) / s
    return torch.from_numpy(norm.transpose(2, 0, 1)).unsqueeze(0).contiguous()


def preprocess_pil_lanczos(
    pil_img: Image.Image,
    raster: int,
    mean: tuple[float, float, float],
    std: tuple[float, float, float],
) -> torch.Tensor:
    rs = pil_img.resize((raster, raster), Image.Resampling.LANCZOS)
    arr = np.asarray(rs, dtype=np.float32) / 255.0
    return normalize_rgb_float01_to_tensor(arr, mean, std)


def extract_layer0_and_pooled(model, family: str, pixel_values: torch.Tensor) -> tuple[np.ndarray, np.ndarray]:
    with torch.no_grad():
        conv = get_patch_embedding_conv(model, family)
        l0 = conv(pixel_values)[0].permute(1, 2, 0).cpu().numpy().astype(np.float64)  # (Hp, Wp, D)
        out = model(pixel_values=pixel_values)
        if getattr(out, "pooler_output", None) is not None:
            pooled = out.pooler_output[0].cpu().numpy().astype(np.float64)
        else:
            pooled = out.last_hidden_state[0, 0].cpu().numpy().astype(np.float64)
    return l0, pooled


# ---------------------------------------------------------------------------
# H16-1: Intrinsic Layer-0 Weight-Bank Orthonormal BT.601 SVD Analysis
# ---------------------------------------------------------------------------

def analyze_h16_1_weight_bank(
    model,
    spec: dict[str, Any],
    e_y: np.ndarray,
    e_rg: np.ndarray,
    e_by: np.ndarray,
) -> dict[str, Any]:
    conv = get_patch_embedding_conv(model, spec["family"])
    W = conv.weight.detach().cpu().numpy().astype(np.float64)  # (D, 3, P, P)
    D, C, P, _ = W.shape
    assert C == 3

    def decompose_tensor(Wt: np.ndarray) -> dict[str, Any]:
        # Project RGB axis onto orthonormal BT.601 basis [e_Y, e_RG, e_BY]
        W_lum = np.einsum("dcxy,c->dxy", Wt, e_y)   # (D, P, P)
        W_rg = np.einsum("dcxy,c->dxy", Wt, e_rg)   # (D, P, P)
        W_by = np.einsum("dcxy,c->dxy", Wt, e_by)   # (D, P, P)
        W_opp = np.stack([W_rg, W_by], axis=1)      # (D, 2, P, P)

        frob_tot = float(np.linalg.norm(Wt))
        frob_lum = float(np.linalg.norm(W_lum))
        frob_rg = float(np.linalg.norm(W_rg))
        frob_by = float(np.linalg.norm(W_by))
        frob_opp = float(np.linalg.norm(W_opp))
        parseval_rel_err = abs(frob_tot**2 - (frob_lum**2 + frob_opp**2)) / max(frob_tot**2, 1e-18)
        assert parseval_rel_err < 1e-11, f"Parseval identity violated: {parseval_rel_err}"

        rho_w = frob_opp / max(frob_lum, 1e-18)
        opp_energy_share = (frob_opp**2) / max(frob_tot**2, 1e-18)

        # Exact singular value spectra of reshaped W_lum (D, P^2) and W_opp (D, 2*P^2)
        sv_lum = np.linalg.svd(W_lum.reshape(D, P * P), compute_uv=False)
        sv_opp = np.linalg.svd(W_opp.reshape(D, 2 * P * P), compute_uv=False)

        # Effective rank (Roy-Vetterli spectral entropy rank) & condition ratio s1/s10
        def spec_summary(sv: np.ndarray) -> dict[str, Any]:
            p2 = (sv**2) / max(float(np.sum(sv**2)), 1e-18)
            p2_pos = p2[p2 > 1e-18]
            erank = float(math.exp(-float(np.sum(p2_pos * np.log(p2_pos)))))
            return {
                "sigma_max": r6(float(sv[0])),
                "sigma_top5": [r6(float(x)) for x in sv[:5]],
                "spectral_entropy_erank": r6(erank),
                "top5_energy_frac": r6(float(np.sum(sv[:5] ** 2) / max(float(np.sum(sv**2)), 1e-18))),
            }

        # Per-filter luminance vs opponent energy partitions (BT.601 e_Y) & equal-weight (1,1,1)/sqrt(3)
        u_eq = np.array([1.0, 1.0, 1.0], dtype=np.float64) / math.sqrt(3.0)
        bt601_lum_fracs = np.empty(D, dtype=np.float64)
        bt601_sv1_align = np.empty(D, dtype=np.float64)
        eq_sv1_align = np.empty(D, dtype=np.float64)
        for k in range(D):
            M = Wt[k].transpose(1, 2, 0).reshape(P * P, 3)  # (P^2, 3)
            e_tot = float(np.sum(M * M))
            bt601_lum_fracs[k] = float(np.sum((M @ e_y) ** 2)) / max(e_tot, 1e-18)
            _, _, vt = np.linalg.svd(M, full_matrices=False)
            bt601_sv1_align[k] = abs(float(np.dot(vt[0], e_y)))
            eq_sv1_align[k] = abs(float(np.dot(vt[0], u_eq)))

        return {
            "frob_total": r6(frob_tot),
            "frob_lum_bt601": r6(frob_lum),
            "frob_opp_bt601": r6(frob_opp),
            "frob_rg_bt601": r6(frob_rg),
            "frob_by_bt601": r6(frob_by),
            "parseval_rel_err": float(f"{parseval_rel_err:.3e}"),
            "rho_W": r6(rho_w),
            "opp_energy_share": r6(opp_energy_share),
            "rg_to_by_frob_ratio": r6(frob_rg / max(frob_by, 1e-18)),
            "sv_lum_summary": spec_summary(sv_lum),
            "sv_opp_summary": spec_summary(sv_opp),
            "per_filter_partitions": {
                "mean_bt601_lum_energy_frac": r6(float(np.mean(bt601_lum_fracs))),
                "bt601_energy_strict_lum_ge_060": int(np.sum(bt601_lum_fracs >= 0.60)),
                "bt601_energy_strict_opp_le_040": int(np.sum(bt601_lum_fracs <= 0.40)),
                "bt601_energy_binary_lum_ge_050": int(np.sum(bt601_lum_fracs >= 0.50)),
                "bt601_energy_binary_opp_lt_050": int(np.sum(bt601_lum_fracs < 0.50)),
                "bt601_svd_strict_lum_ge_080": int(np.sum(bt601_sv1_align >= 0.80)),
                "bt601_svd_strict_opp_le_050": int(np.sum(bt601_sv1_align <= 0.50)),
                "exp15_eq_axis_svd_lum_ge_080": int(np.sum(eq_sv1_align >= 0.80)),
                "exp15_eq_axis_svd_opp_le_050": int(np.sum(eq_sv1_align <= 0.50)),
            },
        }

    raw_res = decompose_tensor(W)
    # Also compute std-rescaled effective input weight W_eff = W / std_c (transparency check!)
    std_vec = np.array(spec["std"], dtype=np.float64)[None, :, None, None]
    W_eff = W / std_vec
    eff_res = decompose_tensor(W_eff)
    return {
        "total_filters_D": D,
        "patch_size_P": P,
        "raw_weight_bank": raw_res,
        "std_normalized_effective_weight_bank": eff_res,
    }


# ---------------------------------------------------------------------------
# H16-2: Matched-RMS 14-Frequency Isoluminant Grating Sweep + Assay A/B H4
# ---------------------------------------------------------------------------

def evaluate_h4_assay_ab_opp_lum(
    model,
    spec: dict[str, Any],
    plates_pil: dict[str, Image.Image],
    e_y: np.ndarray,
) -> dict[str, Any]:
    """Evaluate Layer-0 Assay A & B opp/lum under BOTH Exp XV equal-weight SVD AND BT.601 SVD."""
    conv = get_patch_embedding_conv(model, spec["family"])
    W = conv.weight.detach().cpu().numpy().astype(np.float64)
    D, _, P, _ = W.shape
    u_eq = np.array([1.0, 1.0, 1.0], dtype=np.float64) / math.sqrt(3.0)

    eq_align = np.empty(D, dtype=np.float64)
    bt_align = np.empty(D, dtype=np.float64)
    bt_efrac = np.empty(D, dtype=np.float64)
    for k in range(D):
        M = W[k].transpose(1, 2, 0).reshape(P * P, 3)
        bt_efrac[k] = float(np.sum((M @ e_y) ** 2)) / max(float(np.sum(M * M)), 1e-18)
        _, _, vt = np.linalg.svd(M, full_matrices=False)
        eq_align[k] = abs(float(np.dot(vt[0], u_eq)))
        bt_align[k] = abs(float(np.dot(vt[0], e_y)))

    tv_a = preprocess_pil_lanczos(plates_pil["assay_a"], spec["raster"], spec["mean"], spec["std"])
    tv_b = preprocess_pil_lanczos(plates_pil["assay_b"], spec["raster"], spec["mean"], spec["std"])
    with torch.no_grad():
        l0_a = conv(tv_a)[0].permute(1, 2, 0).cpu().numpy().astype(np.float64)
        l0_b = conv(tv_b)[0].permute(1, 2, 0).cpu().numpy().astype(np.float64)
    var_a = np.var(l0_a, axis=(0, 1))
    var_b = np.var(l0_b, axis=(0, 1))

    def ratio_for(lum_m: np.ndarray, opp_m: np.ndarray) -> dict[str, Any]:
        la = float(np.mean(var_a[lum_m])) if np.any(lum_m) else 0.0
        oa = float(np.mean(var_a[opp_m])) if np.any(opp_m) else 0.0
        lb = float(np.mean(var_b[lum_m])) if np.any(lum_m) else 0.0
        ob = float(np.mean(var_b[opp_m])) if np.any(opp_m) else 0.0
        return {
            "lum_count": int(np.sum(lum_m)),
            "opp_count": int(np.sum(opp_m)),
            "assay_a_opp_to_lum": r6(oa / max(la, 1e-18)),
            "assay_b_opp_to_lum": r6(ob / max(lb, 1e-18)),
            "assay_a_mean_lum_var": r6(la),
            "assay_a_mean_opp_var": r6(oa),
            "assay_b_mean_lum_var": r6(lb),
            "assay_b_mean_opp_var": r6(ob),
        }

    return {
        "exp15_equal_axis_svd_strict": ratio_for(eq_align >= 0.80, eq_align <= 0.50),
        "bt601_axis_svd_strict": ratio_for(bt_align >= 0.80, bt_align <= 0.50),
        "bt601_energy_strict": ratio_for(bt_efrac >= 0.60, bt_efrac <= 0.40),
        "bt601_energy_binary": ratio_for(bt_efrac >= 0.50, bt_efrac < 0.50),
    }


def analyze_h16_2_broadband_gratings(
    model,
    spec: dict[str, Any],
    e_y: np.ndarray,
    e_rg: np.ndarray,
    e_by: np.ndarray,
) -> dict[str, Any]:
    """
    Matched-RMS pure-luminance (e_Y) vs isoluminant pure-opponent (e_RG, e_BY) 2D gratings across
    k in GRATING_FREQS_K (cycles per image), testing both sinusoidal (0/90 deg) and checkerboard
    (cos(kx)*cos(ky)) patterns at exact identical Euclidean RGB RMS perturbation (A = 0.25, 0% clip).
    """
    conv = get_patch_embedding_conv(model, spec["family"])
    R = spec["raster"]
    P = spec["patch"]
    mean, std = spec["mean"], spec["std"]

    # Normalized grid u, v in [0, 1)
    coords = np.arange(R, dtype=np.float64) / float(R)
    uu, vv = np.meshgrid(coords, coords)

    def l0_mean_spatial_var(pattern_2d: np.ndarray, axis_vec: np.ndarray) -> float:
        # Normalize pattern_2d to exact RMS = 0.175 inside [-0.25, 0.25] -> zero clipping in [0, 1]
        p_norm = pattern_2d / max(float(np.sqrt(np.mean(pattern_2d**2))), 1e-12)
        scale = 0.14  # max |p_norm| <= sqrt(2) ~ 1.414 (sinusoid) or 2.0 (checkerboard), so 0.14*2.0 = 0.28 < 0.5
        img = 0.5 + (scale * p_norm)[:, :, None] * axis_vec[None, None, :]
        assert float(np.min(img)) >= 0.0 and float(np.max(img)) <= 1.0, "Grating clipped outside [0,1]"
        tv = normalize_rgb_float01_to_tensor(img, mean, std)
        with torch.no_grad():
            l0 = conv(tv)[0].permute(1, 2, 0).cpu().numpy().astype(np.float64)
        return float(np.mean(np.var(l0, axis=(0, 1))))

    rows = []
    for k in GRATING_FREQS_K:
        # 1. Pure sinusoidal gratings (horizontal + vertical average)
        g_sin_h = np.cos(2.0 * math.pi * k * uu)
        g_sin_v = np.cos(2.0 * math.pi * k * vv)
        # 2. Pure 2D diagonal checkerboard grating
        g_chk = np.cos(2.0 * math.pi * k * uu) * np.cos(2.0 * math.pi * k * vv)

        var_y_sin = 0.5 * (l0_mean_spatial_var(g_sin_h, e_y) + l0_mean_spatial_var(g_sin_v, e_y))
        var_rg_sin = 0.5 * (l0_mean_spatial_var(g_sin_h, e_rg) + l0_mean_spatial_var(g_sin_v, e_rg))
        var_by_sin = 0.5 * (l0_mean_spatial_var(g_sin_h, e_by) + l0_mean_spatial_var(g_sin_v, e_by))

        var_y_chk = l0_mean_spatial_var(g_chk, e_y)
        var_rg_chk = l0_mean_spatial_var(g_chk, e_rg)
        var_by_chk = l0_mean_spatial_var(g_chk, e_by)

        r_sin = (0.5 * (var_rg_sin + var_by_sin)) / max(var_y_sin, 1e-18)
        r_chk = (0.5 * (var_rg_chk + var_by_chk)) / max(var_y_chk, 1e-18)
        # Combined broadband ratio (mean of matched-RMS sinusoidal & checkerboard activations)
        var_y_comb = 0.5 * (var_y_sin + var_y_chk)
        var_opp_comb = 0.5 * (0.5 * (var_rg_sin + var_by_sin) + 0.5 * (var_rg_chk + var_by_chk))
        r_act = var_opp_comb / max(var_y_comb, 1e-18)

        rows.append({
            "k_cycles_per_image": k,
            "cyc_per_px": r6(k / float(R)),
            "cyc_per_patch": r6((k * P) / float(R)),
            "var_y_combined": r6(var_y_comb),
            "var_opp_combined": r6(var_opp_comb),
            "R_act_combined": r6(r_act),
            "R_act_sinusoid": r6(r_sin),
            "R_act_checkerboard": r6(r_chk),
            "R_act_rg_over_y_combined": r6((0.5 * (var_rg_sin + var_rg_chk)) / max(var_y_comb, 1e-18)),
            "R_act_by_over_y_combined": r6((0.5 * (var_by_sin + var_by_chk)) / max(var_y_comb, 1e-18)),
        })

    r_vals = [r["R_act_combined"] for r in rows]
    n_gt_1 = sum(1 for v in r_vals if v > 1.0)
    n_lt_1 = sum(1 for v in r_vals if v < 1.0)
    peak_row = max(rows, key=lambda x: x["R_act_combined"])
    return {
        "raster": R,
        "patch": P,
        "n_frequencies": len(rows),
        "count_R_act_gt_1": n_gt_1,
        "frac_R_act_gt_1": r6(n_gt_1 / len(rows)),
        "count_R_act_lt_1": n_lt_1,
        "frac_R_act_lt_1": r6(n_lt_1 / len(rows)),
        "mean_R_act": r6(float(np.mean(r_vals))),
        "median_R_act": r6(float(np.median(r_vals))),
        "min_R_act": r6(min(r_vals)),
        "max_R_act": r6(max(r_vals)),
        "peak_frequency_k": peak_row["k_cycles_per_image"],
        "peak_cyc_per_patch": peak_row["cyc_per_patch"],
        "frequency_sweep": rows,
    }


# ---------------------------------------------------------------------------
# H16-3: Live H3 & H3-Neg Pareto Across All Loaded Models
# ---------------------------------------------------------------------------

def run_h3_for_model(model, spec: dict[str, Any], exp8_mod) -> dict[str, Any]:
    doc_clean, doc_chroma_hybrid, doc_lum_vpi = exp8_mod.build_synthetic_document_benchmarks()
    R = spec["raster"]
    mean, std = spec["mean"], spec["std"]

    def embed_pooled(arr_01: np.ndarray) -> np.ndarray:
        u8 = np.clip(np.round(arr_01 * 255.0), 0, 255).astype(np.uint8)
        tv = preprocess_pil_lanczos(Image.fromarray(u8, mode="RGB"), R, mean, std)
        _, pooled = extract_layer0_and_pooled(model, spec["family"], tv)
        return pooled

    def unit_vec(v: np.ndarray) -> np.ndarray:
        n = float(np.linalg.norm(v))
        return v / n if n > 1e-12 else v

    e_clean = embed_pooled(doc_clean)
    e_clean_n = unit_vec(e_clean)
    e_hyb = embed_pooled(doc_chroma_hybrid)
    e_hyb_n = unit_vec(e_hyb)

    base_drift_raw = float(np.sum((e_hyb - e_clean) ** 2))
    base_drift_unit = float(np.sum((e_hyb_n - e_clean_n) ** 2))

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
        ef = embed_pooled(fn(doc_chroma_hybrid))
        ef_n = unit_vec(ef)
        cos_clean = float(np.clip(np.dot(ef_n, e_clean_n), -1.0, 1.0))
        d_raw = float(np.sum((ef - e_clean) ** 2))
        d_unit = float(np.sum((ef_n - e_clean_n) ** 2))
        rows.append({
            "filter_id": fid,
            "family": fam,
            "pooled_cosine_to_clean": r6(cos_clean),
            "drift_suppression_pct_raw": r6(100.0 * (1.0 - d_raw / max(base_drift_raw, 1e-18))),
            "drift_suppression_pct_unit": r6(100.0 * (1.0 - d_unit / max(base_drift_unit, 1e-18))),
        })

    td = next(r for r in rows if r["filter_id"] == "td613_chroma_fc0.06_y0.0")
    gaussians = [r for r in rows if r["family"] == "isotropic_gaussian"]
    strictly_dom_all_gauss = all(
        td["pooled_cosine_to_clean"] > g["pooled_cosine_to_clean"]
        and td["drift_suppression_pct_unit"] > g["drift_suppression_pct_unit"]
        for g in gaussians
    )
    any_gauss_ties_or_beats = any(
        g["pooled_cosine_to_clean"] >= td["pooled_cosine_to_clean"]
        and g["drift_suppression_pct_unit"] >= td["drift_suppression_pct_unit"]
        for g in gaussians
    )

    # H3-Neg pure-luminance VPI ceiling
    e_lum_base = embed_pooled(doc_lum_vpi)
    e_lum_base_n = unit_vec(e_lum_base)
    lum_base_raw = float(np.sum((e_lum_base - e_clean) ** 2))
    lum_base_unit = float(np.sum((e_lum_base_n - e_clean_n) ** 2))

    e_lum_ch = embed_pooled(exp8_mod.filter_td613_chroma_nyquist_cushion(doc_lum_vpi, 0.06, 0.0))
    e_lum_ch_n = unit_vec(e_lum_ch)
    e_lum_g15 = embed_pooled(exp8_mod.filter_isotropic_gaussian(doc_lum_vpi, 1.50))
    e_lum_g15_n = unit_vec(e_lum_g15)

    neg_ch_raw = 100.0 * (1.0 - float(np.sum((e_lum_ch - e_clean) ** 2)) / max(lum_base_raw, 1e-18))
    neg_ch_unit = 100.0 * (1.0 - float(np.sum((e_lum_ch_n - e_clean_n) ** 2)) / max(lum_base_unit, 1e-18))
    neg_g15_unit = 100.0 * (1.0 - float(np.sum((e_lum_g15_n - e_clean_n) ** 2)) / max(lum_base_unit, 1e-18))

    return {
        "base_hybrid_cosine_to_clean": r6(float(np.clip(np.dot(e_hyb_n, e_clean_n), -1.0, 1.0))),
        "td613_chroma_fc006_cosine": td["pooled_cosine_to_clean"],
        "td613_chroma_fc006_drift_supp_pct_unit": td["drift_suppression_pct_unit"],
        "td613_chroma_fc006_drift_supp_pct_raw": td["drift_suppression_pct_raw"],
        "strictly_dominates_all_gaussians": strictly_dom_all_gauss,
        "any_gaussian_ties_or_beats": any_gauss_ties_or_beats,
        "filter_sweep": rows,
        "h3_neg_pure_luminance_vpi_control": {
            "base_lum_vpi_cosine_to_clean": r6(float(np.clip(np.dot(e_lum_base_n, e_clean_n), -1.0, 1.0))),
            "chroma_fc006_drift_suppression_pct_raw": r6(neg_ch_raw),
            "chroma_fc006_drift_suppression_pct_unit": r6(neg_ch_unit),
            "gaussian_s150_drift_suppression_pct_unit": r6(neg_g15_unit),
            "h3_neg_lt_5pct_preserved": (abs(neg_ch_raw) < 5.0 and abs(neg_ch_unit) < 5.0),
        },
    }


# ---------------------------------------------------------------------------
# H16-4: Self-Supervised DINOv2 H1 Macro-Moire Survival vs 1,000 Dual Nulls
# ---------------------------------------------------------------------------

def batch_l0_beat_fracs(conv, batch_tensors: torch.Tensor) -> tuple[np.ndarray, np.ndarray]:
    with torch.no_grad():
        l0 = conv(batch_tensors).cpu().numpy().astype(np.float64)  # (B, D, Hp, Wp)
    B, D, Hp, Wp = l0.shape
    fy = np.fft.fftfreq(Hp)[:, None]
    fx = np.fft.fftfreq(Wp)[None, :]
    fr = np.sqrt(fx * fx + fy * fy)
    low_mask = (fr > 0.0) & (fr <= 0.25)
    ac_mask = fr > 0.0
    centered = l0 - np.mean(l0, axis=(2, 3), keepdims=True)
    F = np.fft.fft2(centered, axes=(2, 3))
    P = (np.abs(F) ** 2) / float(Hp * Wp)
    low_e = np.sum(P[:, :, low_mask], axis=2)
    ac_e = np.sum(P[:, :, ac_mask], axis=2)
    mean_ch = np.mean(low_e / np.maximum(ac_e, 1e-18), axis=1)
    pooled = np.sum(low_e, axis=1) / np.maximum(np.sum(ac_e, axis=1), 1e-18)
    return mean_ch, pooled


def run_h16_4_dinov2_h1_dual_nulls(
    model,
    spec: dict[str, Any],
    assay_b_pil: Image.Image,
    n_null: int = 1000,
    batch_size: int = 50,
) -> dict[str, Any]:
    conv = get_patch_embedding_conv(model, spec["family"])
    R = spec["raster"]
    rs = assay_b_pil.resize((R, R), Image.Resampling.LANCZOS)
    arr = np.asarray(rs, dtype=np.float32) / 255.0  # (R, R, 3)
    H, W, _ = arr.shape
    m_arr = np.array(spec["mean"], dtype=np.float32)[None, :, None, None]
    s_arr = np.array(spec["std"], dtype=np.float32)[None, :, None, None]

    # Observed Assay B lanczos
    obs_t = normalize_rgb_float01_to_tensor(arr, spec["mean"], spec["std"])
    obs_mc_a, obs_pl_a = batch_l0_beat_fracs(conv, obs_t)
    obs_mc, obs_pl = float(obs_mc_a[0]), float(obs_pl_a[0])

    # 1,000 AAFT power-spectrum & histogram preserving phase scrambles
    amps = [np.abs(np.fft.rfft2(arr[:, :, c])) for c in range(3)]
    sorted_vals = [np.sort(arr[:, :, c].ravel()) for c in range(3)]
    rng_phase = np.random.default_rng(613161)
    phase_mc = np.empty(n_null, dtype=np.float64)
    phase_pl = np.empty(n_null, dtype=np.float64)
    cur = 0
    while cur < n_null:
        bs = min(batch_size, n_null - cur)
        batch_np = np.empty((bs, 3, H, W), dtype=np.float32)
        for b in range(bs):
            rn = rng_phase.standard_normal((H, W), dtype=np.float32)
            ep = np.exp(1j * np.angle(np.fft.rfft2(rn)))
            for c in range(3):
                rec = np.fft.irfft2(amps[c] * ep, s=(H, W)).ravel()
                order = np.argsort(rec)
                matched = np.empty_like(rec, dtype=np.float32)
                matched[order] = sorted_vals[c]
                batch_np[b, c] = matched.reshape(H, W)
        mc, pl = batch_l0_beat_fracs(conv, torch.from_numpy((batch_np - m_arr) / s_arr))
        phase_mc[cur : cur + bs] = mc
        phase_pl[cur : cur + bs] = pl
        cur += bs

    # 1,000 white-noise pixel-permutation nulls
    rng_perm = np.random.default_rng(613162)
    flat_px = arr.reshape(H * W, 3)
    perm_mc = np.empty(n_null, dtype=np.float64)
    perm_pl = np.empty(n_null, dtype=np.float64)
    cur = 0
    while cur < n_null:
        bs = min(batch_size, n_null - cur)
        batch_np = np.empty((bs, 3, H, W), dtype=np.float32)
        for b in range(bs):
            shuf = flat_px[rng_perm.permutation(H * W)].reshape(H, W, 3)
            batch_np[b] = shuf.transpose(2, 0, 1)
        mc, pl = batch_l0_beat_fracs(conv, torch.from_numpy((batch_np - m_arr) / s_arr))
        perm_mc[cur : cur + bs] = mc
        perm_pl[cur : cur + bs] = pl
        cur += bs

    def summarize(arr_n: np.ndarray, obs_v: float) -> dict[str, Any]:
        ge = int(np.sum(arr_n >= obs_v))
        mn = float(np.mean(arr_n))
        sd = float(np.std(arr_n))
        return {
            "n_scrambles": n_null,
            "observed": r6(obs_v),
            "null_mean": r6(mn),
            "null_std": r6(sd),
            "null_max": r6(float(np.max(arr_n))),
            "exceedance_count_ge_obs": ge,
            "monte_carlo_p_exact_plus1": r6((ge + 1) / (n_null + 1)),
            "z_score": r6((obs_v - mn) / max(sd, 1e-12)),
        }

    return {
        "assay_b_lanczos_mean_ch_beat_frac": r6(obs_mc),
        "assay_b_lanczos_pooled_beat_frac": r6(obs_pl),
        "white_noise_pixel_permutation_null": {
            "mean_per_channel_beat_frac": summarize(perm_mc, obs_mc),
            "pooled_energy_beat_frac": summarize(perm_pl, obs_pl),
        },
        "aaft_phase_scramble_null": {
            "mean_per_channel_beat_frac": summarize(phase_mc, obs_mc),
            "pooled_energy_beat_frac": summarize(phase_pl, obs_pl),
        },
    }


def main() -> None:
    torch.use_deterministic_algorithms(True)
    torch.manual_seed(61316)
    np.random.seed(61316)

    exp8_mod = load_exp8_module()
    e_y, e_rg, e_by, Q_bt601 = build_bt601_orthonormal_basis()
    plates_pil, plates_meta = verify_and_load_plates()

    models_out: dict[str, Any] = {}
    deferred_models: dict[str, str] = {}
    checkpoints_prov: dict[str, Any] = {}

    for spec in MODEL_SPECS:
        mid = spec["id"]
        print(f"[Exp XVI] Loading {mid} ({spec['hf_repo']}) ...", flush=True)
        try:
            model, prov = load_model(spec)
        except Exception as exc:
            if spec["optional_defer_on_error"]:
                deferred_models[mid] = f"DEFERRED_UNAVAILABLE ({type(exc).__name__})"
                print(f"[Exp XVI] Optional model {mid} deferred: {type(exc).__name__}", flush=True)
                continue
            raise

        checkpoints_prov[mid] = prov
        h16_1 = analyze_h16_1_weight_bank(model, spec, e_y, e_rg, e_by)
        h4_ab = evaluate_h4_assay_ab_opp_lum(model, spec, plates_pil, e_y)
        h16_2 = analyze_h16_2_broadband_gratings(model, spec, e_y, e_rg, e_by)
        h3 = run_h3_for_model(model, spec, exp8_mod)
        h16_4 = None
        if mid == "dinov2_small_14_224":
            print("[Exp XVI] Running 1,000 white-noise + 1,000 AAFT nulls on DINOv2-small ...", flush=True)
            h16_4 = run_h16_4_dinov2_h1_dual_nulls(model, spec, plates_pil["assay_b"], n_null=1000, batch_size=50)

        models_out[mid] = {
            "spec": {k: v for k, v in spec.items() if k != "optional_defer_on_error"},
            "provenance": prov,
            "h16_1_weight_bank_bt601": h16_1,
            "h4_assay_ab_opp_to_lum": h4_ab,
            "h16_2_broadband_gratings": h16_2,
            "h16_3_live_h3_pareto": h3,
            "h16_4_dinov2_h1_dual_nulls": h16_4,
        }
        del model

    # -----------------------------------------------------------------------
    # STRICT ZERO-RETROFITTING PREREGISTERED ADJUDICATION (H16-1..H16-4)
    # -----------------------------------------------------------------------
    rho_c224 = models_out["clip_vit_l14_224"]["h16_1_weight_bank_bt601"]["raw_weight_bank"]["rho_W"]
    rho_c336 = models_out["clip_vit_l14_336"]["h16_1_weight_bank_bt601"]["raw_weight_bank"]["rho_W"]
    rho_s384 = models_out["siglip_so400m_14_384"]["h16_1_weight_bank_bt601"]["raw_weight_bank"]["rho_W"]
    max_clip_rho = max(rho_c224, rho_c336)
    ratio_s384_over_c336 = rho_s384 / max(rho_c336, 1e-18)
    ratio_s384_over_max_clip = rho_s384 / max(max_clip_rho, 1e-18)

    if rho_s384 <= 1.05 * rho_c336:
        v_h16_1 = "FALSIFIED_BY_F16_1"
    elif rho_s384 >= 1.15 * max_clip_rho:
        v_h16_1 = "PASS"
    else:
        v_h16_1 = "INCONCLUSIVE_BETWEEN_1_05X_AND_1_15X"

    # H16-2 / F16-2 (SigLIP-384 broadband gratings)
    s384_g = models_out["siglip_so400m_14_384"]["h16_2_broadband_gratings"]
    s384_assay_b_opp_lum = models_out["siglip_so400m_14_384"]["h4_assay_ab_opp_to_lum"]["exp15_equal_axis_svd_strict"]["assay_b_opp_to_lum"]
    if s384_g["frac_R_act_lt_1"] >= 0.75 and s384_assay_b_opp_lum > 1.5:
        v_h16_2 = "FALSIFIED_BY_F16_2"
    elif s384_g["frac_R_act_gt_1"] >= 0.50:
        v_h16_2 = "PASS"
    else:
        v_h16_2 = "INCONCLUSIVE_BETWEEN_25PCT_AND_50PCT"

    # H16-3 / F16-3 (Cross-model coupling + universal Gaussian Pareto dominance + H3-Neg < 5%)
    loaded_ids = list(models_out.keys())
    assay_b_vec = [
        models_out[m]["h4_assay_ab_opp_to_lum"]["exp15_equal_axis_svd_strict"]["assay_b_opp_to_lum"]
        for m in loaded_ids
    ]
    assay_b_bt601_vec = [
        models_out[m]["h4_assay_ab_opp_to_lum"]["bt601_axis_svd_strict"]["assay_b_opp_to_lum"]
        for m in loaded_ids
    ]
    rho_w_vec = [
        models_out[m]["h16_1_weight_bank_bt601"]["raw_weight_bank"]["rho_W"]
        for m in loaded_ids
    ]
    h3_supp_vec = [
        models_out[m]["h16_3_live_h3_pareto"]["td613_chroma_fc006_drift_supp_pct_unit"]
        for m in loaded_ids
    ]
    h3_cos_vec = [
        models_out[m]["h16_3_live_h3_pareto"]["td613_chroma_fc006_cosine"]
        for m in loaded_ids
    ]
    sp_ab_supp = spearmanr(assay_b_vec, h3_supp_vec)
    sp_ab_bt601_supp = spearmanr(assay_b_bt601_vec, h3_supp_vec)
    sp_rhow_supp = spearmanr(rho_w_vec, h3_supp_vec)
    rho_s_primary = float(sp_ab_supp.statistic)
    all_strictly_dom_gauss = all(models_out[m]["h16_3_live_h3_pareto"]["strictly_dominates_all_gaussians"] for m in loaded_ids)
    any_gauss_beats = any(models_out[m]["h16_3_live_h3_pareto"]["any_gaussian_ties_or_beats"] for m in loaded_ids)
    all_h3_neg_ok = all(models_out[m]["h16_3_live_h3_pareto"]["h3_neg_pure_luminance_vpi_control"]["h3_neg_lt_5pct_preserved"] for m in loaded_ids)

    if rho_s_primary < 0.50 or any_gauss_beats:
        v_h16_3 = "FALSIFIED_BY_F16_3"
    elif rho_s_primary >= 0.80 and all_strictly_dom_gauss and all_h3_neg_ok:
        v_h16_3 = "PASS"
    else:
        v_h16_3 = "PARTIAL_BETWEEN_0_50_AND_0_80_OR_DOMINANCE_SPLIT"

    # H16-4 / F16-4 (DINOv2 self-supervised non-language control)
    dino_h1 = models_out["dinov2_small_14_224"]["h16_4_dinov2_h1_dual_nulls"]
    dino_obs = dino_h1["assay_b_lanczos_mean_ch_beat_frac"]
    dino_perm_ge = dino_h1["white_noise_pixel_permutation_null"]["mean_per_channel_beat_frac"]["exceedance_count_ge_obs"]
    dino_aaft_ge = dino_h1["aaft_phase_scramble_null"]["mean_per_channel_beat_frac"]["exceedance_count_ge_obs"]
    dino_aaft_p = dino_h1["aaft_phase_scramble_null"]["mean_per_channel_beat_frac"]["monte_carlo_p_exact_plus1"]
    if dino_obs < 0.15 or dino_aaft_ge >= 1:
        v_h16_4 = "FALSIFIED_BY_F16_4"
    elif dino_obs >= 0.25 and dino_perm_ge == 0 and dino_aaft_ge == 0:
        v_h16_4 = "PASS"
    else:
        v_h16_4 = "INCONCLUSIVE_BETWEEN_015_AND_025"

    adjudication = {
        "H16_1_intrinsic_weight_bank_svd": {
            "verdict": v_h16_1,
            "rho_W_by_model": {m: models_out[m]["h16_1_weight_bank_bt601"]["raw_weight_bank"]["rho_W"] for m in loaded_ids},
            "rho_W_eff_by_model": {m: models_out[m]["h16_1_weight_bank_bt601"]["std_normalized_effective_weight_bank"]["rho_W"] for m in loaded_ids},
            "siglip384_over_clip336_ratio": r6(ratio_s384_over_c336),
            "siglip384_over_max_clip_ratio": r6(ratio_s384_over_max_clip),
            "frozen_pass_threshold": "rho_W(SigLIP-384) >= 1.15 * max(rho_W(CLIP-224), rho_W(CLIP-336))",
            "frozen_falsifier_F16_1": "rho_W(SigLIP-384) <= 1.05 * rho_W(CLIP-336)",
        },
        "H16_2_broadband_chromatic_amplification_vs_nyquist_resonance": {
            "verdict": v_h16_2,
            "siglip384_count_R_act_gt_1": s384_g["count_R_act_gt_1"],
            "siglip384_frac_R_act_gt_1": s384_g["frac_R_act_gt_1"],
            "siglip384_count_R_act_lt_1": s384_g["count_R_act_lt_1"],
            "siglip384_frac_R_act_lt_1": s384_g["frac_R_act_lt_1"],
            "siglip384_mean_R_act": s384_g["mean_R_act"],
            "siglip384_max_R_act": s384_g["max_R_act"],
            "siglip384_peak_k": s384_g["peak_frequency_k"],
            "siglip384_assay_b_opp_to_lum": s384_assay_b_opp_lum,
            "all_models_grating_summary": {
                m: {
                    "frac_R_act_gt_1": models_out[m]["h16_2_broadband_gratings"]["frac_R_act_gt_1"],
                    "mean_R_act": models_out[m]["h16_2_broadband_gratings"]["mean_R_act"],
                    "max_R_act": models_out[m]["h16_2_broadband_gratings"]["max_R_act"],
                    "peak_k": models_out[m]["h16_2_broadband_gratings"]["peak_frequency_k"],
                }
                for m in loaded_ids
            },
            "frozen_pass_threshold": "SigLIP-384 R_act(k) > 1.0 on >= 50% of 14 frequencies",
            "frozen_falsifier_F16_2": "SigLIP-384 R_act(k) < 1.0 on >= 75% of 14 frequencies while Assay B opp/lum > 1.5",
        },
        "H16_3_red_scar_10_to_h3_mechanistic_coupling": {
            "verdict": v_h16_3,
            "models_evaluated": loaded_ids,
            "n_models": len(loaded_ids),
            "spearman_rho_assay_b_opp_lum_vs_h3_supp": r6(rho_s_primary),
            "spearman_p_assay_b_opp_lum_vs_h3_supp": r6(float(sp_ab_supp.pvalue)),
            "spearman_rho_bt601_assay_b_vs_h3_supp": r6(float(sp_ab_bt601_supp.statistic)),
            "spearman_rho_intrinsic_rho_W_vs_h3_supp": r6(float(sp_rhow_supp.statistic)),
            "spearman_p_intrinsic_rho_W_vs_h3_supp": r6(float(sp_rhow_supp.pvalue)),
            "all_models_strictly_dominate_all_gaussians": all_strictly_dom_gauss,
            "any_gaussian_ties_or_beats": any_gauss_beats,
            "all_models_h3_neg_lt_5pct_preserved": all_h3_neg_ok,
            "per_model_coupling_table": [
                {
                    "model_id": m,
                    "objective": models_out[m]["spec"]["objective"],
                    "raster_patch": f"{models_out[m]['spec']['raster']}/{models_out[m]['spec']['patch']}",
                    "rho_W": models_out[m]["h16_1_weight_bank_bt601"]["raw_weight_bank"]["rho_W"],
                    "assay_a_opp_lum_exp15": models_out[m]["h4_assay_ab_opp_to_lum"]["exp15_equal_axis_svd_strict"]["assay_a_opp_to_lum"],
                    "assay_b_opp_lum_exp15": models_out[m]["h4_assay_ab_opp_to_lum"]["exp15_equal_axis_svd_strict"]["assay_b_opp_to_lum"],
                    "assay_b_opp_lum_bt601": models_out[m]["h4_assay_ab_opp_to_lum"]["bt601_axis_svd_strict"]["assay_b_opp_to_lum"],
                    "h3_td613_cos": models_out[m]["h16_3_live_h3_pareto"]["td613_chroma_fc006_cosine"],
                    "h3_td613_supp_unit_pct": models_out[m]["h16_3_live_h3_pareto"]["td613_chroma_fc006_drift_supp_pct_unit"],
                    "h3_strictly_dom_gauss": models_out[m]["h16_3_live_h3_pareto"]["strictly_dominates_all_gaussians"],
                    "h3_neg_chroma_supp_unit_pct": models_out[m]["h16_3_live_h3_pareto"]["h3_neg_pure_luminance_vpi_control"]["chroma_fc006_drift_suppression_pct_unit"],
                }
                for m in loaded_ids
            ],
            "frozen_pass_threshold": "Spearman rho_s >= 0.80 AND strict Gaussian Pareto dominance on every model AND H3-Neg < 5%",
            "frozen_falsifier_F16_3": "Spearman rho_s < 0.50 OR isotropic Gaussian beats/ties TD613 on ANY model",
        },
        "H16_4_dinov2_self_supervised_non_language_control": {
            "verdict": v_h16_4,
            "dinov2_assay_b_mean_ch_beat_frac": dino_obs,
            "dinov2_assay_b_pooled_beat_frac": dino_h1["assay_b_lanczos_pooled_beat_frac"],
            "white_noise_1000_exceedances": dino_perm_ge,
            "white_noise_1000_z_score": dino_h1["white_noise_pixel_permutation_null"]["mean_per_channel_beat_frac"]["z_score"],
            "aaft_1000_exceedances": dino_aaft_ge,
            "aaft_1000_p_plus1": dino_aaft_p,
            "aaft_1000_z_score": dino_h1["aaft_phase_scramble_null"]["mean_per_channel_beat_frac"]["z_score"],
            "dinov2_h4_assay_a_opp_lum": models_out["dinov2_small_14_224"]["h4_assay_ab_opp_to_lum"]["exp15_equal_axis_svd_strict"]["assay_a_opp_to_lum"],
            "dinov2_h4_assay_b_opp_lum": models_out["dinov2_small_14_224"]["h4_assay_ab_opp_to_lum"]["exp15_equal_axis_svd_strict"]["assay_b_opp_to_lum"],
            "frozen_pass_threshold": ">= 0.25 AND 0/1000 exceedances on BOTH white-noise and AAFT nulls",
            "frozen_falsifier_F16_4": "< 0.15 OR fails AAFT null (p >= 1e-3)",
        },
    }

    falsified_list = [k for k, v in adjudication.items() if "FALSIFIED" in v["verdict"]]

    receipt = {
        "schema": "td613.wild-field.exp16.red-scar-10-mechanistic-coupling/v1",
        "preregistration_contract": "docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/PRE_REGISTRATION_EXP16_RED_SCAR_10_MECHANISTIC_COUPLING_V1.md",
        "deterministic_algorithms_enabled": True,
        "device": "cpu",
        "dtype": "float32",
        "no_scalar_crown": True,
        "human_closure_reserved": True,
        "remote_vlm_weight_claim": False,
        "physical_substrate_equivalence_claimed": False,
        "six_stratum_evidence_vector": {
            "ev_exact_formal": "WITNESSED_BT601_SO3_PARSEVAL_DECOMPOSITION",
            "ev_numerical_float64": "WITNESSED_SVD_FFT_AND_SPEARMAN_POSTPROCESSING",
            "ev_synthetic_benchmark": "WITNESSED_MATCHED_RMS_GRATINGS_AND_DOC_CHROMA_HYBRID",
            "ev_local_vm_execution": "NOT_APPLICABLE_TO_EXP16",
            "ev_provenance_chronology": "WITNESSED_FROZEN_PLATE_AND_CHECKPOINT_SHA256",
            "ev_external_empirical": "WITNESSED_LOCAL_OPEN_WEIGHT_CHECKPOINTS_ONLY",
        },
        "runtime_versions": {
            "torch": torch.__version__,
            "transformers": transformers.__version__,
            "pillow": PIL.__version__,
            "numpy": np.__version__,
        },
        "bt601_orthonormal_basis_so3": {
            "e_Y": [r6(x) for x in e_y],
            "e_RG": [r6(x) for x in e_rg],
            "e_BY": [r6(x) for x in e_by],
        },
        "frozen_plates_verified": plates_meta,
        "checkpoints_provenance": checkpoints_prov,
        "deferred_models": deferred_models,
        "preregistered_adjudication": adjudication,
        "falsified_hypotheses": falsified_list,
        "red_scar_11_accession_required": len(falsified_list) > 0,
        "models": models_out,
    }

    out_path = OUT_DIR / "exp16-red-scar-10-mechanistic-coupling-receipt.json"
    out_path.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    nbytes, rsha = sha256_file(out_path)

    print(json.dumps({
        "status": "EXP16_COMPLETE",
        "receipt_bytes": nbytes,
        "receipt_sha256": rsha,
        "deferred_models": deferred_models,
        "falsified_hypotheses": falsified_list,
        "preregistered_adjudication": adjudication,
    }, indent=2), flush=True)


if __name__ == "__main__":
    main()
