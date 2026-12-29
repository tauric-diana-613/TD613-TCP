#!/usr/bin/env python3
"""
TD613 Wild Field Sidequest — Experiment VII (Track 5):
ViT Square-D_4 Patch-Grid & Preprocessor Tomography on Real Visual Genesis Seed 0x00-B
(Assay A & Assay B 480x420 RGB JPEG Moire Stratigraphy Pair).

Deterministic pure-numerical preprocessor tomography (`ev_numerical_float64` +
`ev_synthetic_benchmark`; strictly `ev_external_empirical = NOT_RUN` — ZERO claims
about unseen remote commercial VLM weights!). Emits zero local OS paths and zero timestamps.
"""

from __future__ import annotations

import hashlib
import io
import json
import math
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image


REPO_ROOT = Path(__file__).resolve().parents[5]
OUT_DIR = Path(__file__).resolve().parent

ASSAY_SPECS = {
    "assay_a": {
        "id": "genesis_0x00b_moire_assay_a",
        "repo_path": "app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_a_genesis_0x00b.jpg",
        "expected_bytes": 85016,
        "expected_sha256": "a33dcb766aed347235519fc6bbca9c6edbc3e5e2dc1e1334c6bde1ead315bddc",
    },
    "assay_b": {
        "id": "genesis_0x00b_moire_assay_b",
        "repo_path": "app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_b_genesis_0x00b.jpg",
        "expected_bytes": 71043,
        "expected_sha256": "beeaed5723e8cdead8abd3522f37afb8bd9dfd3323cb138fb2971e8d01e0b036",
    },
}

PIPELINES = [
    {"id": "CLIP_ViT_L14_224", "raster": 224, "patch": 14},   # 16 x 16 patches
    {"id": "CLIP_ViT_L14_336", "raster": 336, "patch": 14},   # 24 x 24 patches
    {"id": "SigLIP_SO400M_14_378", "raster": 378, "patch": 14},  # 27 x 27 exact multiple of 14
    {"id": "ViT_B16_384", "raster": 384, "patch": 16},        # 24 x 24 patches
    {"id": "ViT_B16_224", "raster": 224, "patch": 16},        # 14 x 14 patches
    {"id": "QwenVL_448_p14", "raster": 448, "patch": 14},     # 32 x 32 patches
    {"id": "QwenVL_448_p16", "raster": 448, "patch": 16},     # 28 x 28 patches
]

KERNELS = [
    ("nearest", Image.Resampling.NEAREST),
    ("bilinear", Image.Resampling.BILINEAR),
    ("bicubic", Image.Resampling.BICUBIC),
    ("lanczos", Image.Resampling.LANCZOS),
]


def r6(x: float) -> float:
    return round(float(x), 6)


def load_verified_image(spec: dict[str, Any]) -> tuple[Image.Image, np.ndarray, dict[str, Any]]:
    path = REPO_ROOT / spec["repo_path"]
    raw_bytes = path.read_bytes()
    sha = hashlib.sha256(raw_bytes).hexdigest()
    if len(raw_bytes) != spec["expected_bytes"] or sha != spec["expected_sha256"]:
        raise RuntimeError(f"FAIL_CLOSED_HASH_MISMATCH on {spec['repo_path']}")
    img = Image.open(path).convert("RGB")
    arr = np.asarray(img, dtype=np.float64) / 255.0
    meta = {
        "id": spec["id"],
        "repo_path": spec["repo_path"],
        "bytes": len(raw_bytes),
        "sha256": sha,
        "width": int(arr.shape[1]),
        "height": int(arr.shape[0]),
    }
    return img, arr, meta


def compute_chrom_vs_lum_metrics(arr: np.ndarray) -> dict[str, float]:
    """Compute scalar luminance variance vs chromatic-difference variance (R-G)^2 + (G-B)^2."""
    R = arr[..., 0]
    G = arr[..., 1]
    B = arr[..., 2]
    Y = 0.299 * R + 0.587 * G + 0.114 * B
    RG = R - G
    GB = G - B
    var_y = float(np.var(Y))
    var_rg = float(np.var(RG))
    var_gb = float(np.var(GB))
    var_chrom = var_rg + var_gb
    ratio = var_chrom / max(var_y, 1e-12)
    return {
        "var_Y": r6(var_y),
        "var_RG": r6(var_rg),
        "var_GB": r6(var_gb),
        "var_chrom_total": r6(var_chrom),
        "chrom_to_lum_var_ratio": r6(ratio),
    }


def analyze_patch_grid(resized_arr: np.ndarray, patch: int) -> tuple[dict[str, Any], np.ndarray]:
    """
    Pool a square (R x R x 3) preprocessed raster into (H_p x W_p x 3) non-overlapping
    P x P square-D_4 ViT patches and measure:
      1. Patch-token 2D-FFT emergent low-frequency moire beat energy (0 < |k_patch| <= 0.25 cyc/patch),
      2. Patch-level luminance vs chromatic-difference variance & retention vs unpooled raster,
      3. Normalized 2D-FFT spectral fingerprint vector (interpolated onto a common 16x16 canonical
         half-plane reciprocal grid so different patch grids like 14x14 vs 16x16 can also be compared!).
    """
    h, w, _ = resized_arr.shape
    hp = h // patch
    wp = w // patch
    cropped = resized_arr[: hp * patch, : wp * patch, :]
    # Exact non-overlapping P x P spatial patch mean pooling
    patches = cropped.reshape(hp, patch, wp, patch, 3).mean(axis=(1, 3))  # (hp, wp, 3)

    # Chromatic vs luminance patch energies
    patch_chrom = compute_chrom_vs_lum_metrics(patches)
    raster_chrom = compute_chrom_vs_lum_metrics(cropped)
    lum_retention = patch_chrom["var_Y"] / max(raster_chrom["var_Y"], 1e-12)
    chrom_retention = patch_chrom["var_chrom_total"] / max(raster_chrom["var_chrom_total"], 1e-12)

    # 2D-FFT on patch grid (unwindowed exact periodic DFT + Hanning-windowed DFT for clean beats)
    wy = np.hanning(hp)[:, None]
    wx = np.hanning(wp)[None, :]
    win = wy * wx
    win_norm = math.sqrt(float(np.sum(win ** 2)))

    P_rgb = np.zeros((hp, wp), dtype=np.float64)
    for c in range(3):
        ch = patches[:, :, c] - patches[:, :, c].mean()
        F = np.fft.fftshift(np.fft.fft2(ch * win)) / win_norm
        P_rgb += np.abs(F) ** 2

    Y_p = 0.299 * patches[:, :, 0] + 0.587 * patches[:, :, 1] + 0.114 * patches[:, :, 2]
    RG_p = patches[:, :, 0] - patches[:, :, 1]
    GB_p = patches[:, :, 1] - patches[:, :, 2]

    F_Y = np.fft.fftshift(np.fft.fft2((Y_p - Y_p.mean()) * win)) / win_norm
    F_RG = np.fft.fftshift(np.fft.fft2((RG_p - RG_p.mean()) * win)) / win_norm
    F_GB = np.fft.fftshift(np.fft.fft2((GB_p - GB_p.mean()) * win)) / win_norm

    P_Y = np.abs(F_Y) ** 2
    P_chrom = np.abs(F_RG) ** 2 + np.abs(F_GB) ** 2

    fx = np.fft.fftshift(np.fft.fftfreq(wp))
    fy = np.fft.fftshift(np.fft.fftfreq(hp))
    FX, FY = np.meshgrid(fx, fy)
    R_k = np.sqrt(FX ** 2 + FY ** 2)

    ac_mask = R_k > 1e-9
    low_mask = ac_mask & (R_k <= 0.25)

    total_ac_rgb = float(np.sum(P_rgb[ac_mask]))
    low_ac_rgb = float(np.sum(P_rgb[low_mask]))
    total_ac_y = float(np.sum(P_Y[ac_mask]))
    low_ac_y = float(np.sum(P_Y[low_mask]))
    total_ac_chrom = float(np.sum(P_chrom[ac_mask]))
    low_ac_chrom = float(np.sum(P_chrom[low_mask]))

    low_frac_rgb = low_ac_rgb / max(total_ac_rgb, 1e-12)
    low_frac_y = low_ac_y / max(total_ac_y, 1e-12)
    low_frac_chrom = low_ac_chrom / max(total_ac_chrom, 1e-12)

    # Dominant beat wavevector in patch-cycles/patch (upper half-plane)
    half_ac = ac_mask & ((FY > 0) | ((np.abs(FY) < 1e-12) & (FX > 0)))
    masked_p = np.where(half_ac, P_rgb, -1.0)
    peak_idx = int(np.argmax(masked_p))
    py, px = divmod(peak_idx, wp)
    dom_kx = float(fx[px])
    dom_ky = float(fy[py])
    dom_kmag = math.hypot(dom_kx, dom_ky)
    dom_power_frac = float(P_rgb[py, px] / max(total_ac_rgb, 1e-12))

    # Normalized exact AC power spectrum vector (for same-grid kernel separability)
    # Also compute a fixed 8-radial-bin x 6-angular-sector (48-D) normalized spectral descriptor
    # so cross-stride (e.g., 14x14 vs 16x16) patch grids can be compared cleanly in common feature space!
    raw_spec = np.where(ac_mask, P_rgb, 0.0)
    raw_spec_norm = raw_spec / max(float(np.linalg.norm(raw_spec)), 1e-12)

    # 48-D scale-agnostic reciprocal power descriptor (8 radial rings in (0, 0.5] x 6 angular sectors in [0, pi))
    ang = (np.degrees(np.arctan2(FY, FX)) % 180.0)
    desc = np.zeros((8, 6), dtype=np.float64)
    r_edges = np.linspace(0.0, 0.5001, 9)
    a_edges = np.linspace(0.0, 180.0001, 7)
    for ri in range(8):
        for ai in range(6):
            m = half_ac & (R_k > r_edges[ri]) & (R_k <= r_edges[ri + 1]) & (ang >= a_edges[ai]) & (ang < a_edges[ai + 1])
            desc[ri, ai] = float(np.sum(P_rgb[m]))
    desc_vec = desc.ravel()
    desc_norm = desc_vec / max(float(np.linalg.norm(desc_vec)), 1e-12)

    metrics = {
        "patch_grid": [hp, wp],
        "patch_count": int(hp * wp),
        "total_patch_rgb_ac_energy": r6(total_ac_rgb),
        "low_freq_rgb_energy_le_025": r6(low_ac_rgb),
        "low_freq_rgb_fraction_le_025": r6(low_frac_rgb),
        "low_freq_lum_fraction_le_025": r6(low_frac_y),
        "low_freq_chrom_fraction_le_025": r6(low_frac_chrom),
        "dominant_patch_beat_k": {
            "kx_cyc_per_patch": r6(dom_kx),
            "ky_cyc_per_patch": r6(dom_ky),
            "kmag_cyc_per_patch": r6(dom_kmag),
            "power_fraction": r6(dom_power_frac),
        },
        "patch_chrom_vs_lum": patch_chrom,
        "raster_chrom_vs_lum": raster_chrom,
        "patch_pooling_lum_var_retention": r6(lum_retention),
        "patch_pooling_chrom_var_retention": r6(chrom_retention),
        "chrom_to_lum_retention_ratio": r6(chrom_retention / max(lum_retention, 1e-12)),
    }
    return metrics, raw_spec_norm.ravel(), desc_norm


def pairwise_separability(named_vecs: list[tuple[str, np.ndarray]]) -> dict[str, Any]:
    names = [n for n, _ in named_vecs]
    k = len(names)
    l2_mat = [[0.0] * k for _ in range(k)]
    cos_mat = [[0.0] * k for _ in range(k)]
    off_l2 = []
    off_cos = []
    pairs = []
    for i in range(k):
        for j in range(k):
            vi = named_vecs[i][1]
            vj = named_vecs[j][1]
            l2 = float(np.linalg.norm(vi - vj))
            dot = float(np.clip(np.dot(vi, vj), -1.0, 1.0))
            cdist = 1.0 - dot
            l2_mat[i][j] = r6(l2)
            cos_mat[i][j] = r6(cdist)
            if j > i:
                off_l2.append(l2)
                off_cos.append(cdist)
                pairs.append({
                    "pair": f"{names[i]}_vs_{names[j]}",
                    "l2_distance": r6(l2),
                    "cosine_distance": r6(cdist),
                })
    return {
        "labels": names,
        "l2_distance_matrix": l2_mat,
        "cosine_distance_matrix": cos_mat,
        "min_offdiag_l2": r6(min(off_l2)) if off_l2 else 0.0,
        "mean_offdiag_l2": r6(float(np.mean(off_l2))) if off_l2 else 0.0,
        "max_offdiag_l2": r6(max(off_l2)) if off_l2 else 0.0,
        "min_offdiag_cosine_dist": r6(min(off_cos)) if off_cos else 0.0,
        "mean_offdiag_cosine_dist": r6(float(np.mean(off_cos))) if off_cos else 0.0,
        "max_offdiag_cosine_dist": r6(max(off_cos)) if off_cos else 0.0,
        "pairwise_list": pairs,
    }


def analyze_assay_full(img: Image.Image, raw_arr: np.ndarray, meta: dict[str, Any]) -> dict[str, Any]:
    raw_chrom = compute_chrom_vs_lum_metrics(raw_arr)
    pipeline_results = {}
    kernel_sep_by_pipeline = {}
    desc_by_pipe_bilinear = []

    for pipe in PIPELINES:
        pid = pipe["id"]
        R = pipe["raster"]
        P = pipe["patch"]
        k_results = {}
        raw_vecs_for_pipe = []
        for kname, kenum in KERNELS:
            resized_pil = img.resize((R, R), kenum)
            resized_arr = np.asarray(resized_pil, dtype=np.float64) / 255.0
            m, raw_vec, desc_vec = analyze_patch_grid(resized_arr, P)
            k_results[kname] = m
            raw_vecs_for_pipe.append((kname, raw_vec))
            if kname == "bilinear":
                desc_by_pipe_bilinear.append((pid, desc_vec))

        # JPEG Q=85 4:2:0 re-encode perturbation on bilinear CLIP_ViT_L14_336
        if pid == "CLIP_ViT_L14_336":
            resized_pil = img.resize((R, R), Image.Resampling.BILINEAR)
            buf = io.BytesIO()
            resized_pil.save(buf, format="JPEG", quality=85, subsampling=2)  # 4:2:0 chroma subsampling
            buf.seek(0)
            re_arr = np.asarray(Image.open(buf).convert("RGB"), dtype=np.float64) / 255.0
            m_q85, raw_vec_q85, _ = analyze_patch_grid(re_arr, P)
            k_results["bilinear_jpeg_q85_420"] = m_q85
            raw_vecs_for_pipe.append(("bilinear_jpeg_q85_420", raw_vec_q85))

        pipeline_results[pid] = {
            "raster_size": [R, R],
            "patch_stride": P,
            "patch_grid": [R // P, R // P],
            "kernels": k_results,
        }
        kernel_sep_by_pipeline[pid] = pairwise_separability(raw_vecs_for_pipe)

    # Patch-stride 14x14 vs 16x16 separability at fixed raster sizes (224 and 448) under bilinear
    stride_comparisons = []
    desc_map = dict(desc_by_pipe_bilinear)
    for pair_id, a_id, b_id in [
        ("raster224_p14_vs_p16", "CLIP_ViT_L14_224", "ViT_B16_224"),
        ("raster448_p14_vs_p16", "QwenVL_448_p14", "QwenVL_448_p16"),
        ("raster378p14_vs_384p16", "SigLIP_SO400M_14_378", "ViT_B16_384"),
    ]:
        va = desc_map[a_id]
        vb = desc_map[b_id]
        stride_comparisons.append({
            "comparison": pair_id,
            "pipeline_a": a_id,
            "pipeline_b": b_id,
            "l2_distance_48d_spectral_desc": r6(float(np.linalg.norm(va - vb))),
            "cosine_distance_48d_spectral_desc": r6(1.0 - float(np.clip(np.dot(va, vb), -1.0, 1.0))),
        })

    # Aggregate statistics across all 7 pipelines x 4 primary kernels (28 runs)
    all_low_frac = []
    all_low_energy = []
    all_chrom_to_lum_patch = []
    all_chrom_to_lum_ret = []
    all_kernel_min_l2 = []
    all_kernel_mean_l2 = []
    for pid, pdata in pipeline_results.items():
        for kname in ["nearest", "bilinear", "bicubic", "lanczos"]:
            km = pdata["kernels"][kname]
            all_low_frac.append(km["low_freq_rgb_fraction_le_025"])
            all_low_energy.append(km["low_freq_rgb_energy_le_025"])
            all_chrom_to_lum_patch.append(km["patch_chrom_vs_lum"]["chrom_to_lum_var_ratio"])
            all_chrom_to_lum_ret.append(km["chrom_to_lum_retention_ratio"])
        ks = kernel_sep_by_pipeline[pid]
        # Primary 4-kernel pairs only (exclude jpeg q85 for clean apples-to-apples mean)
        primary_l2s = [p["l2_distance"] for p in ks["pairwise_list"] if "jpeg" not in p["pair"]]
        all_kernel_min_l2.append(min(primary_l2s))
        all_kernel_mean_l2.append(float(np.mean(primary_l2s)))

    return {
        "metadata": meta,
        "raw_unpooled_pixel_chrom_vs_lum": raw_chrom,
        "pipelines": pipeline_results,
        "kernel_separability_by_pipeline": kernel_sep_by_pipeline,
        "patch_stride_14_vs_16_separability_bilinear": stride_comparisons,
        "aggregate_summary_28_runs": {
            "mean_low_freq_rgb_fraction_le_025": r6(float(np.mean(all_low_frac))),
            "max_low_freq_rgb_fraction_le_025": r6(float(np.max(all_low_frac))),
            "mean_low_freq_rgb_energy_le_025": r6(float(np.mean(all_low_energy))),
            "max_low_freq_rgb_energy_le_025": r6(float(np.max(all_low_energy))),
            "raw_chrom_to_lum_var_ratio": raw_chrom["chrom_to_lum_var_ratio"],
            "mean_patch_chrom_to_lum_var_ratio": r6(float(np.mean(all_chrom_to_lum_patch))),
            "mean_chrom_to_lum_retention_ratio": r6(float(np.mean(all_chrom_to_lum_ret))),
            "min_4kernel_offdiag_l2_across_pipelines": r6(float(np.min(all_kernel_min_l2))),
            "mean_4kernel_offdiag_l2_across_pipelines": r6(float(np.mean(all_kernel_mean_l2))),
            "all_4_kernels_strictly_separable_on_every_pipeline": bool(min(all_kernel_min_l2) > 0.01),
        },
    }


def main() -> None:
    img_a, arr_a, meta_a = load_verified_image(ASSAY_SPECS["assay_a"])
    img_b, arr_b, meta_b = load_verified_image(ASSAY_SPECS["assay_b"])

    res_a = analyze_assay_full(img_a, arr_a, meta_a)
    res_b = analyze_assay_full(img_b, arr_b, meta_b)

    agg_a = res_a["aggregate_summary_28_runs"]
    agg_b = res_b["aggregate_summary_28_runs"]

    # Highlight CLIP_ViT_L14_336 JPEG Q=85 4:2:0 perturbation distance vs clean bilinear
    q85_a = [
        p for p in res_a["kernel_separability_by_pipeline"]["CLIP_ViT_L14_336"]["pairwise_list"]
        if p["pair"] == "bilinear_vs_bilinear_jpeg_q85_420"
    ][0]
    q85_b = [
        p for p in res_b["kernel_separability_by_pipeline"]["CLIP_ViT_L14_336"]["pairwise_list"]
        if p["pair"] == "bilinear_vs_bilinear_jpeg_q85_420"
    ][0]

    contrast = {
        "assay_a_mean_low_freq_energy": agg_a["mean_low_freq_rgb_energy_le_025"],
        "assay_b_mean_low_freq_energy": agg_b["mean_low_freq_rgb_energy_le_025"],
        "ratio_B_over_A_mean_low_freq_energy": r6(agg_b["mean_low_freq_rgb_energy_le_025"] / max(agg_a["mean_low_freq_rgb_energy_le_025"], 1e-12)),
        "assay_a_mean_low_freq_fraction": agg_a["mean_low_freq_rgb_fraction_le_025"],
        "assay_b_mean_low_freq_fraction": agg_b["mean_low_freq_rgb_fraction_le_025"],
        "assay_a_mean_4kernel_l2": agg_a["mean_4kernel_offdiag_l2_across_pipelines"],
        "assay_b_mean_4kernel_l2": agg_b["mean_4kernel_offdiag_l2_across_pipelines"],
        "assay_a_chrom_to_lum_retention": agg_a["mean_chrom_to_lum_retention_ratio"],
        "assay_b_chrom_to_lum_retention": agg_b["mean_chrom_to_lum_retention_ratio"],
        "clip336_bilinear_vs_jpeg_q85_420": {
            "assay_a": q85_a,
            "assay_b": q85_b,
        },
        "honest_chromatic_vs_luminance_finding": (
            "CHROMATIC_DIFFERENCE_ATTENUATED_MORE_THAN_LUMINANCE"
            if agg_a["mean_chrom_to_lum_retention_ratio"] < 1.0 and agg_b["mean_chrom_to_lum_retention_ratio"] < 1.0
            else (
                "LUMINANCE_ATTENUATED_MORE_THAN_CHROMATIC_DIFFERENCE"
                if agg_a["mean_chrom_to_lum_retention_ratio"] > 1.0 and agg_b["mean_chrom_to_lum_retention_ratio"] > 1.0
                else "REGIME_DEPENDENT_SPLIT_BETWEEN_ASSAY_A_AND_ASSAY_B"
            )
        ),
    }

    receipt = {
        "schema": "td613.wild-field.track5.vit-patch-grid-tomography/v1",
        "deterministic_receipt": True,
        "physical_substrate_equivalence_claimed": False,
        "no_scalar_crown": True,
        "human_closure_reserved": True,
        "evidence_strata": ["ev_numerical_float64", "ev_synthetic_benchmark"],
        "ev_external_empirical": "NOT_RUN",
        "remote_vlm_weight_claim": False,
        "experiment": "EXPERIMENT_VII_TRACK5_VIT_D4_PATCH_GRID_PREPROCESSOR_TOMOGRAPHY",
        "assay_a": res_a,
        "assay_b": res_b,
        "assay_a_vs_assay_b_patch_transfer_contrast": contrast,
    }

    out_path = OUT_DIR / "track5-vit-patch-tomography-receipt.json"
    out_path.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")

    # Compact console digest
    print(json.dumps({
        "status": "EXPERIMENT_VII_TRACK5_COMPLETE",
        "out_path": "docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/track5-vit-patch-tomography-receipt.json",
        "assay_a_summary": agg_a,
        "assay_b_summary": agg_b,
        "assay_a_stride_14_vs_16": res_a["patch_stride_14_vs_16_separability_bilinear"],
        "assay_b_stride_14_vs_16": res_b["patch_stride_14_vs_16_separability_bilinear"],
        "assay_a_clip336_kernel_pairs": res_a["kernel_separability_by_pipeline"]["CLIP_ViT_L14_336"]["pairwise_list"],
        "assay_b_clip336_kernel_pairs": res_b["kernel_separability_by_pipeline"]["CLIP_ViT_L14_336"]["pairwise_list"],
        "contrast": contrast,
    }, indent=2))


if __name__ == "__main__":
    main()
