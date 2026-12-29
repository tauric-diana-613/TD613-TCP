#!/usr/bin/env python3
"""
TD613 Wild Field Wave 5 — Experiment XIV:
Dual-Shoulder `Seed 0x00-D` Universal Preprocessor Breaker &
Modeled 32-Channel First-Layer ViT `Conv2d(stride=P, kernel=P)` Contact
(`ev_numerical_float64` + `ev_synthetic_benchmark`; `ev_external_empirical = NOT_RUN`).

Part A: Synthesizes deterministic lossless 480x420 RGB PNG `seed_0x00d_dual_shoulder_universal_breaker.png`
        superposing THREE spectral bands:
          - Band 0  (0.1574 cyc/px): Chamber II exact Eisenstein Prime-613 chiral bilayer (cos theta = 563/613)
          - Band 1B (0.195 & 0.218 cyc/px): 224-raster Nyquist divergence shoulder (224/480 -> Nyquist 0.233)
          - Band 2  (0.375 & 0.415 cyc/px): 336/378/384/448 Nyquist divergence shoulder
        Evaluates all 7 Track-5 VLM pipelines x 4 kernels + JPEG Q=85 4:2:0 head-to-head against
        Assay A, Assay B, and Seed 0x00-C — explicitly testing whether Seed 0x00-D simultaneously lifts
        BOTH 224 and 336-448 OR hits an explicit Parseval multi-band energy-budget conservation trade-off!

Part B: Constructs a deterministic 32-channel realistic first-layer ViT `Conv2d(stride=P, kernel=P)`
        filter bank (12 oriented luminance Gabors + 12 R-G / B-Y color-opponent Gabors + 8 isotropic DoG/LP
        kernels, matching the canonical filter taxonomy of learned CLIP/SigLIP/DINOv2 patch-embedders;
        strictly `ev_synthetic_benchmark`, zero claim about unseen pretrained weights!).
        Tests whether:
          1. Macro-scale moire beats survive realistic 32-channel Conv2d embeddings;
          2. Chromatic-vs-luminance amplification persists across oriented Gabor vs opponent channels;
          3. 5/5 preprocessor fingerprinting (Seed 0x00-C / 0x00-D) survives inside 32-ch Conv2d space;
          4. TD613 Chroma-Selective Nyquist Cushion retains Pareto dominance inside 32-ch Conv2d token space
             (crushing opponent-channel aliasing while preserving luminance-Gabor document token cosine ~1.0!).

Deterministic execution, zero external network calls, zero local OS-account paths, zero timestamps.
"""

from __future__ import annotations

import hashlib
import importlib.util
import io
import json
import math
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image


OUT_DIR = Path(__file__).resolve().parent


def load_module(filename: str, mod_name: str):
    spec = importlib.util.spec_from_file_location(mod_name, str(OUT_DIR / filename))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def r6(x: float) -> float:
    return round(float(x), 6)


# ---------------------------------------------------------------------------
# Part A: Synthesize Seed 0x00-D (3-Band Dual-Shoulder Universal Breaker)
# ---------------------------------------------------------------------------

def synthesize_seed_0x00d_plate() -> tuple[Image.Image, np.ndarray, dict[str, Any]]:
    H, W = 420, 480
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float64)
    xc = xx - W / 2.0
    yc = yy - H / 2.0

    theta_613 = math.acos(563.0 / 613.0)  # Exact Eisenstein N(19,9)=613 twist = 23.301803 deg

    # Band 0: Prime-613 chiral bilayer @ 0.1574 cyc/px
    f0 = 0.1574
    d3_angles = [math.radians(30.0), math.radians(90.0), math.radians(150.0)]
    chirality = [1.0, -1.0, 1.0]
    band0 = np.zeros((H, W, 3), dtype=np.float64)
    for m, ang in enumerate(d3_angles):
        ang_c = ang + theta_613
        p1 = math.cos(ang) * xc + math.sin(ang) * yc
        p2 = math.cos(ang_c) * xc + math.sin(ang_c) * yc
        for c in range(3):
            phi = chirality[m] * c * (math.pi / 3.0)
            band0[:, :, c] += 0.55 * np.cos(2.0 * math.pi * f0 * p1 + phi) + 0.45 * np.cos(2.0 * math.pi * f0 * p2 - phi)
    band0 /= 3.0

    # Band 1B: 224-raster Nyquist divergence shoulder (0.195 & 0.218 cyc/px; dest Nyquist = 224/(2*480) = 0.2333)
    f1b_a, f1b_b = 0.195, 0.218
    band1b = np.zeros((H, W, 3), dtype=np.float64)
    specs_1b = [
        (f1b_a, math.radians(15.0), 0.0, 1.0),
        (f1b_a, math.radians(105.0), 2.0 * math.pi / 3.0, -1.0),
        (f1b_b, math.radians(45.0), 4.0 * math.pi / 3.0, 1.0),
        (f1b_b, math.radians(135.0), math.pi / 2.0, -1.0),
    ]
    for freq, ang, bphi, sgn in specs_1b:
        proj = math.cos(ang) * xc + math.sin(ang) * yc
        for c in range(3):
            band1b[:, :, c] += np.cos(2.0 * math.pi * freq * proj + bphi + sgn * c * (2.0 * math.pi / 3.0))
    band1b /= float(len(specs_1b))

    # Band 2: 336/378/384/448 Nyquist divergence shoulder (0.375 & 0.415 cyc/px)
    f2_a, f2_b = 0.375, 0.415
    band2 = np.zeros((H, W, 3), dtype=np.float64)
    specs_2 = [
        (f2_a, math.radians(0.0), 0.0, 1.0),
        (f2_a, math.radians(90.0), 2.0 * math.pi / 3.0, -1.0),
        (f2_b, theta_613, 4.0 * math.pi / 3.0, 1.0),
        (f2_b, theta_613 + math.radians(90.0), math.pi / 2.0, -1.0),
    ]
    for freq, ang, bphi, sgn in specs_2:
        proj = math.cos(ang) * xc + math.sin(ang) * yc
        for c in range(3):
            band2[:, :, c] += np.cos(2.0 * math.pi * freq * proj + bphi + sgn * c * (2.0 * math.pi / 3.0))
    band2 /= float(len(specs_2))

    # Parseval-bounded 3-band superposition inside [0, 1]^3 (equal shoulder weights, zero saturation clipping)
    w0, w1b, w2 = 0.16, 0.19, 0.19
    img_float = 0.50 + w0 * band0 + w1b * band1b + w2 * band2
    clipped_frac = float(np.mean((img_float < 0.0) | (img_float > 1.0)))
    img_u8 = np.clip(np.round(img_float * 255.0), 0, 255).astype(np.uint8)
    pil_img = Image.fromarray(img_u8, mode="RGB")

    out_png = OUT_DIR / "seed_0x00d_dual_shoulder_universal_breaker.png"
    pil_img.save(out_png, format="PNG", optimize=False, compress_level=6)
    raw_bytes = out_png.read_bytes()
    sha = hashlib.sha256(raw_bytes).hexdigest()

    arr = np.asarray(pil_img, dtype=np.float64) / 255.0
    # Empirical band energy fractions (Parseval accounting)
    e0 = float(np.mean((w0 * band0) ** 2))
    e1b = float(np.mean((w1b * band1b) ** 2))
    e2 = float(np.mean((w2 * band2) ** 2))
    etot = e0 + e1b + e2

    meta = {
        "id": "seed_0x00d_dual_shoulder_universal_breaker",
        "repo_path": "docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/seed_0x00d_dual_shoulder_universal_breaker.png",
        "bytes": len(raw_bytes),
        "sha256": sha,
        "width": W,
        "height": H,
        "eisenstein_twist_cos_exact": "563/613",
        "eisenstein_twist_deg": r6(math.degrees(theta_613)),
        "band_weights": {"w0_prime613": w0, "w1b_224_shoulder": w1b, "w2_highres_shoulder": w2},
        "band_frequencies_cyc_per_px": {
            "band0": [f0],
            "band1b_224_shoulder": [f1b_a, f1b_b],
            "band2_highres_shoulder": [f2_a, f2_b],
        },
        "parseval_band_energy_shares": {
            "band0_share": r6(e0 / etot),
            "band1b_share": r6(e1b / etot),
            "band2_share": r6(e2 / etot),
            "total_ac_power_pre_quant": r6(etot),
            "clipped_pixel_fraction": r6(clipped_frac),
        },
    }
    return pil_img, arr, meta


# ---------------------------------------------------------------------------
# Part B: Realistic 32-Channel First-Layer ViT Conv2d(stride=P, kernel=P) Bank
# ---------------------------------------------------------------------------

def build_vit_conv2d_filter_bank(P: int) -> tuple[np.ndarray, dict[str, list[int]]]:
    """
    Build a deterministic 32-channel ViT first-layer patch-embedding filter bank of shape (32, P, P, 3):
      - Channels  0..11 (12): Oriented luminance (Y) Gabor filters (6 angles x 2 phases: cos/sin)
      - Channels 12..17 ( 6): Red-Green (R-G) opponent Gabor filters (3 angles x 2 phases)
      - Channels 18..23 ( 6): Blue-Yellow (B - 0.5*(R+G)) opponent Gabor filters (3 angles x 2 phases)
      - Channels 24..31 ( 8): Isotropic center-surround DoG (2 Y, 2 R-G, 2 B-Y) + 2 broad Gaussian (1 Y, 1 R-G)
    All filters are zero-mean (except the 2 broad Gaussian envelope channels) and unit L2-norm across (P, P, 3).
    """
    yy, xx = np.mgrid[0:P, 0:P].astype(np.float64)
    yc = (yy - (P - 1) / 2.0) / (P / 2.0)  # [-1, 1]
    xc = (xx - (P - 1) / 2.0) / (P / 2.0)
    r2 = xc * xc + yc * yc

    # Color projection weights
    w_Y = np.array([0.299, 0.587, 0.114], dtype=np.float64)
    w_RG = np.array([0.70710678, -0.70710678, 0.0], dtype=np.float64)
    w_BY = np.array([-0.40824829, -0.40824829, 0.81649658], dtype=np.float64)

    filters = []

    def norm_filter(spatial: np.ndarray, color_w: np.ndarray, zero_mean: bool = True) -> np.ndarray:
        s = spatial - np.mean(spatial) if zero_mean else spatial.copy()
        f = s[:, :, None] * color_w[None, None, :]
        n = float(np.linalg.norm(f))
        return f / n if n > 1e-12 else f

    # 12 Oriented Luminance Gabor filters (6 angles x 2 phases, ~1.5 cycles across patch)
    sigma_g = 0.52
    freq_g = 1.50
    env = np.exp(-0.5 * r2 / (sigma_g * sigma_g))
    for ang_deg in (0.0, 30.0, 60.0, 90.0, 120.0, 150.0):
        ang = math.radians(ang_deg)
        u = math.cos(ang) * xc + math.sin(ang) * yc
        filters.append(norm_filter(env * np.cos(math.pi * freq_g * u), w_Y, zero_mean=True))
        filters.append(norm_filter(env * np.sin(math.pi * freq_g * u), w_Y, zero_mean=True))

    # 6 R-G Opponent Gabor filters (3 angles x 2 phases, ~1.1 cycles across patch — slightly broader like V1/CLIP)
    freq_c = 1.15
    env_c = np.exp(-0.5 * r2 / (0.60 * 0.60))
    for ang_deg in (0.0, 60.0, 120.0):
        ang = math.radians(ang_deg)
        u = math.cos(ang) * xc + math.sin(ang) * yc
        filters.append(norm_filter(env_c * np.cos(math.pi * freq_c * u), w_RG, zero_mean=True))
        filters.append(norm_filter(env_c * np.sin(math.pi * freq_c * u), w_RG, zero_mean=True))

    # 6 B-Y Opponent Gabor filters (3 angles x 2 phases)
    for ang_deg in (30.0, 90.0, 150.0):
        ang = math.radians(ang_deg)
        u = math.cos(ang) * xc + math.sin(ang) * yc
        filters.append(norm_filter(env_c * np.cos(math.pi * freq_c * u), w_BY, zero_mean=True))
        filters.append(norm_filter(env_c * np.sin(math.pi * freq_c * u), w_BY, zero_mean=True))

    # 8 Isotropic DoG & Low-Pass kernels
    dog_fine = np.exp(-0.5 * r2 / (0.28 ** 2)) - 0.55 * np.exp(-0.5 * r2 / (0.62 ** 2))
    dog_broad = np.exp(-0.5 * r2 / (0.40 ** 2)) - 0.60 * np.exp(-0.5 * r2 / (0.85 ** 2))
    gauss_lp = np.exp(-0.5 * r2 / (0.72 ** 2))
    filters.append(norm_filter(dog_fine, w_Y, zero_mean=True))      # 24: Y DoG fine
    filters.append(norm_filter(dog_broad, w_Y, zero_mean=True))     # 25: Y DoG broad
    filters.append(norm_filter(dog_fine, w_RG, zero_mean=True))     # 26: RG DoG fine
    filters.append(norm_filter(dog_broad, w_RG, zero_mean=True))    # 27: RG DoG broad
    filters.append(norm_filter(dog_fine, w_BY, zero_mean=True))     # 28: BY DoG fine
    filters.append(norm_filter(dog_broad, w_BY, zero_mean=True))    # 29: BY DoG broad
    filters.append(norm_filter(gauss_lp, w_Y, zero_mean=False))     # 30: Y broad Gaussian LP
    filters.append(norm_filter(gauss_lp, w_RG, zero_mean=False))    # 31: RG broad Gaussian LP

    bank = np.stack(filters, axis=0)  # (32, P, P, 3)
    assert bank.shape == (32, P, P, 3)
    groups = {
        "lum_gabor": list(range(0, 12)),
        "opp_gabor": list(range(12, 24)),
        "dog_and_lp": list(range(24, 32)),
        "all_lum_channels": list(range(0, 12)) + [24, 25, 30],
        "all_opp_channels": list(range(12, 24)) + [26, 27, 28, 29, 31],
    }
    return bank, groups


def apply_vit_conv2d(img_arr: np.ndarray, P: int, bank: np.ndarray) -> np.ndarray:
    """Apply non-overlapping stride=P Conv2d patch embedding -> (H_p, W_p, 32)."""
    H, W, C = img_arr.shape
    Hp, Wp = H // P, W // P
    cropped = img_arr[: Hp * P, : Wp * P, :]
    patches = cropped.reshape(Hp, P, Wp, P, C).transpose(0, 2, 1, 3, 4)  # (Hp, Wp, P, P, 3)
    # Einsum contraction: (Hp, Wp, P, P, 3) x (32, P, P, 3) -> (Hp, Wp, 32)
    return np.einsum("ijxyc,kxyc->ijk", patches, bank)


def analyze_conv2d_token_grid(tokens: np.ndarray, groups: dict[str, list[int]]) -> tuple[dict[str, Any], np.ndarray]:
    """Compute macro-scale moire beat fraction (0 < |k| <= 0.25 cyc/patch) & normalized 2D-FFT spectral vector."""
    Hp, Wp, K = tokens.shape
    fy = np.fft.fftfreq(Hp)
    fx = np.fft.fftfreq(Wp)
    fxx, fyy = np.meshgrid(fx, fy)
    fr = np.sqrt(fxx * fxx + fyy * fyy)
    low_mask = (fr > 0.0) & (fr <= 0.25)
    ac_mask = fr > 0.0

    # Per-channel 2D-FFT power
    ch_powers = np.zeros((K, Hp, Wp), dtype=np.float64)
    ch_low_e = np.zeros(K, dtype=np.float64)
    ch_ac_e = np.zeros(K, dtype=np.float64)
    ch_var = np.zeros(K, dtype=np.float64)
    for k in range(K):
        plane = tokens[:, :, k]
        ch_var[k] = float(np.var(plane))
        F = np.fft.fft2(plane - np.mean(plane))
        Pw = (np.abs(F) ** 2) / float(Hp * Wp)
        ch_powers[k] = Pw
        ch_low_e[k] = float(np.sum(Pw[low_mask]))
        ch_ac_e[k] = float(np.sum(Pw[ac_mask]))

    def group_stats(idxs: list[int]) -> dict[str, float]:
        tot_ac = float(np.sum(ch_ac_e[idxs]))
        tot_low = float(np.sum(ch_low_e[idxs]))
        mean_v = float(np.mean(ch_var[idxs]))
        return {
            "mean_channel_var": r6(mean_v),
            "low_freq_energy_le_025": r6(tot_low / len(idxs)),
            "low_freq_beat_fraction_le_025": r6(tot_low / tot_ac if tot_ac > 1e-18 else 0.0),
        }

    lum_g = group_stats(groups["lum_gabor"])
    opp_g = group_stats(groups["opp_gabor"])
    dog_g = group_stats(groups["dog_and_lp"])
    all_lum = group_stats(groups["all_lum_channels"])
    all_opp = group_stats(groups["all_opp_channels"])
    all_ch = group_stats(list(range(K)))

    # Compact normalized 2D-FFT fingerprint vector across all 32 channels (AC bins)
    flat = ch_powers[:, ac_mask].ravel()
    norm = float(np.linalg.norm(flat))
    spec_vec = flat / norm if norm > 1e-18 else flat

    opp_to_lum_gabor_ratio = (
        opp_g["mean_channel_var"] / lum_g["mean_channel_var"]
        if lum_g["mean_channel_var"] > 1e-18 else 0.0
    )
    opp_to_lum_all_ratio = (
        all_opp["mean_channel_var"] / all_lum["mean_channel_var"]
        if all_lum["mean_channel_var"] > 1e-18 else 0.0
    )

    stats = {
        "all_32_channels": all_ch,
        "lum_12_gabor": lum_g,
        "opp_12_gabor": opp_g,
        "dog_8_isotropic": dog_g,
        "opp_to_lum_gabor_var_ratio": r6(opp_to_lum_gabor_ratio),
        "opp_to_lum_all_var_ratio": r6(opp_to_lum_all_ratio),
    }
    return stats, spec_vec


def resize_pil(pil_img: Image.Image, size: int, kname: str) -> Image.Image:
    kmap = {
        "nearest": Image.Resampling.NEAREST,
        "bilinear": Image.Resampling.BILINEAR,
        "bicubic": Image.Resampling.BICUBIC,
        "lanczos": Image.Resampling.LANCZOS,
    }
    return pil_img.resize((size, size), kmap[kname])


def run_conv2d_clip336_5class_fingerprint(
    pil_img: Image.Image,
    bank14: np.ndarray,
    groups14: dict[str, list[int]],
) -> dict[str, Any]:
    """Compute 5-class preprocessor fingerprinting inside realistic 32-ch Conv2d(stride=14) @ 336x336."""
    vecs: dict[str, np.ndarray] = {}
    stats_by_class: dict[str, dict[str, Any]] = {}
    for kname in ("nearest", "bilinear", "bicubic", "lanczos"):
        rs = resize_pil(pil_img, 336, kname)
        arr = np.asarray(rs, dtype=np.float64) / 255.0
        toks = apply_vit_conv2d(arr, 14, bank14)
        st, sv = analyze_conv2d_token_grid(toks, groups14)
        vecs[kname] = sv
        stats_by_class[kname] = st

    # 5th class: bilinear @ 336 + JPEG Q=85 4:2:0 re-encode (matching Track 5 exactly!)
    rs_b = resize_pil(pil_img, 336, "bilinear")
    buf = io.BytesIO()
    rs_b.save(buf, format="JPEG", quality=85, subsampling=2)
    buf.seek(0)
    arr_j = np.asarray(Image.open(buf).convert("RGB"), dtype=np.float64) / 255.0
    toks_j = apply_vit_conv2d(arr_j, 14, bank14)
    st_j, sv_j = analyze_conv2d_token_grid(toks_j, groups14)
    vecs["bilinear_jpeg_q85_420"] = sv_j
    stats_by_class["bilinear_jpeg_q85_420"] = st_j

    names = ["nearest", "bilinear", "bicubic", "lanczos", "bilinear_jpeg_q85_420"]
    pairs = []
    for i in range(len(names)):
        for j in range(i + 1, len(names)):
            a, b = names[i], names[j]
            l2 = float(np.linalg.norm(vecs[a] - vecs[b]))
            cos_d = float(1.0 - np.dot(vecs[a], vecs[b]))
            pairs.append({"pair": f"{a}_vs_{b}", "l2_distance": r6(l2), "cosine_distance": r6(cos_d)})

    min_pair = min(pairs, key=lambda x: x["l2_distance"])
    bl_pair = next(x for x in pairs if x["pair"] == "bicubic_vs_lanczos")
    return {
        "pipeline": "CLIP_ViT_L14_336_32ch_Conv2d",
        "stats_by_class": stats_by_class,
        "all_10_pairs_5_classes": pairs,
        "bicubic_vs_lanczos_conv2d_l2": bl_pair["l2_distance"],
        "min_offdiag_pair_5_classes": min_pair,
        "five_of_five_classes_separated_gt_005": min_pair["l2_distance"] > 0.05,
    }


def evaluate_conv2d_pareto_dominance(
    exp8_mod,
    bank14: np.ndarray,
    groups14: dict[str, list[int]],
    assay_a_arr: np.ndarray,
    assay_b_arr: np.ndarray,
) -> dict[str, Any]:
    """
    Test whether TD613 Chroma-Selective Nyquist Cushion retains Pareto dominance inside
    realistic 32-channel Conv2d token embedding space on BOTH:
      1. Synthetic Dense Document + Chroma Hybrid (measuring opponent-channel aliasing suppression
         vs luminance-Gabor document token cosine preservation against clean document!), AND
      2. Real Visual Genesis Seed 0x00-B Assay A & Assay B!
    """
    doc_clean, doc_hybrid, _doc_lum_vpi = exp8_mod.build_synthetic_document_benchmarks()
    lum_idxs = groups14["lum_gabor"]
    opp_idxs = groups14["all_opp_channels"]

    # Clean document luminance-Gabor tokens (ground-truth semantic text representation at 336/14 lanczos)
    clean_336 = np.asarray(resize_pil(Image.fromarray(np.clip(np.round(doc_clean * 255), 0, 255).astype(np.uint8)), 336, "lanczos"), dtype=np.float64) / 255.0
    clean_lum_toks = apply_vit_conv2d(clean_336, 14, bank14)[:, :, lum_idxs].ravel()

    def eval_surface(name: str, src_arr: np.ndarray, ref_lum_toks: np.ndarray | None) -> dict[str, Any]:
        u8 = np.clip(np.round(src_arr * 255.0), 0, 255).astype(np.uint8)
        rs0 = np.asarray(resize_pil(Image.fromarray(u8), 336, "lanczos"), dtype=np.float64) / 255.0
        toks0 = apply_vit_conv2d(rs0, 14, bank14)
        base_opp_var = float(np.mean(np.var(toks0[:, :, opp_idxs], axis=(0, 1))))
        base_lum_toks = toks0[:, :, lum_idxs].ravel()
        ref_vec = ref_lum_toks if ref_lum_toks is not None else base_lum_toks
        ref_n = float(np.linalg.norm(ref_vec))

        filters = [
            ("unfiltered", "baseline", lambda a: a),
            ("gaussian_s1.00", "isotropic_gaussian", lambda a: exp8_mod.filter_isotropic_gaussian(a, 1.0)),
            ("gaussian_s1.50", "isotropic_gaussian", lambda a: exp8_mod.filter_isotropic_gaussian(a, 1.5)),
            ("gaussian_s2.00", "isotropic_gaussian", lambda a: exp8_mod.filter_isotropic_gaussian(a, 2.0)),
            ("butterworth_fc0.15", "radial_butterworth", lambda a: exp8_mod.filter_radial_butterworth(a, 0.15)),
            ("td613_chroma_fc0.12_y0.0", "td613_chroma_cushion", lambda a: exp8_mod.filter_td613_chroma_nyquist_cushion(a, 0.12, 0.0)),
            ("td613_chroma_fc0.06_y0.0", "td613_chroma_cushion", lambda a: exp8_mod.filter_td613_chroma_nyquist_cushion(a, 0.06, 0.0)),
        ]
        rows = []
        for fid, fam, fn in filters:
            fa = fn(src_arr)
            fu8 = np.clip(np.round(fa * 255.0), 0, 255).astype(np.uint8)
            rs = np.asarray(resize_pil(Image.fromarray(fu8), 336, "lanczos"), dtype=np.float64) / 255.0
            toks = apply_vit_conv2d(rs, 14, bank14)
            opp_v = float(np.mean(np.var(toks[:, :, opp_idxs], axis=(0, 1))))
            lum_v = toks[:, :, lum_idxs].ravel()
            lum_n = float(np.linalg.norm(lum_v))
            cos_sim = float(np.dot(lum_v, ref_vec) / (lum_n * ref_n)) if (lum_n > 1e-12 and ref_n > 1e-12) else 0.0
            opp_supp = 100.0 * (1.0 - opp_v / base_opp_var) if base_opp_var > 1e-18 else 0.0
            rows.append({
                "filter_id": fid,
                "family": fam,
                "conv2d_lum_gabor_token_cosine": r6(cos_sim),
                "conv2d_opp_channel_var": r6(opp_v),
                "conv2d_opp_aliasing_suppression_pct": r6(opp_supp),
            })
        return {
            "surface": name,
            "baseline_conv2d_opp_var": r6(base_opp_var),
            "filters": rows,
        }

    doc_res = eval_surface("synthetic_dense_doc_plus_chroma_32ch_conv2d", doc_hybrid, clean_lum_toks)
    assay_a_res = eval_surface("real_seed_0x00b_assay_a_32ch_conv2d", assay_a_arr, None)
    assay_b_res = eval_surface("real_seed_0x00b_assay_b_32ch_conv2d", assay_b_arr, None)

    td_doc = next(r for r in doc_res["filters"] if r["filter_id"] == "td613_chroma_fc0.06_y0.0")
    g2_doc = next(r for r in doc_res["filters"] if r["filter_id"] == "gaussian_s2.00")
    bw_doc = next(r for r in doc_res["filters"] if r["filter_id"] == "butterworth_fc0.15")

    return {
        "pipeline": "CLIP_ViT_L14_336_lanczos_32ch_Conv2d",
        "doc_chroma_hybrid_conv2d": doc_res,
        "real_assay_a_conv2d": assay_a_res,
        "real_assay_b_conv2d": assay_b_res,
        "pareto_dominance_in_32ch_conv2d_space": (
            td_doc["conv2d_lum_gabor_token_cosine"] > g2_doc["conv2d_lum_gabor_token_cosine"]
            and td_doc["conv2d_opp_aliasing_suppression_pct"] > g2_doc["conv2d_opp_aliasing_suppression_pct"]
            and td_doc["conv2d_lum_gabor_token_cosine"] > bw_doc["conv2d_lum_gabor_token_cosine"]
            and td_doc["conv2d_opp_aliasing_suppression_pct"] > bw_doc["conv2d_opp_aliasing_suppression_pct"]
        ),
    }


def main() -> None:
    track5_mod = load_module("analyze_track5_vit_patch_tomography.py", "track5_mod_14")
    exp8_mod = load_module("analyze_exp8_inverse_design_and_antialiasing.py", "exp8_mod_14")

    track5_receipt = json.loads((OUT_DIR / "track5-vit-patch-tomography-receipt.json").read_text(encoding="utf-8"))
    exp8_receipt = json.loads((OUT_DIR / "exp8-inverse-design-pareto-receipt.json").read_text(encoding="utf-8"))

    # Part A: Synthesize & run Seed 0x00-D across all 7 Track-5 pipelines
    pil_d, arr_d, meta_d = synthesize_seed_0x00d_plate()
    res_d = track5_mod.analyze_assay_full(pil_d, arr_d, meta_d)

    # Head-to-head comparison: Assay A vs Assay B vs Seed 0x00-C vs Seed 0x00-D
    comp_rows = []
    c_rows_by_p = {r["pipeline"]: r for r in exp8_receipt["part_a_fadt_preprocessor_quotient_breaker_seed_0x00c"]["bicubic_vs_lanczos_head_to_head"]}
    for pname in [p["id"] for p in track5_mod.PIPELINES]:
        cr = c_rows_by_p[pname]
        d_pairs = res_d["kernel_separability_by_pipeline"][pname]["pairwise_list"]
        d_bl = next(x for x in d_pairs if x["pair"] == "bicubic_vs_lanczos")
        d_min = min(d_pairs, key=lambda x: x["l2_distance"])
        comp_rows.append({
            "pipeline": pname,
            "assay_a_l2": cr["assay_a_bicubic_vs_lanczos_l2"],
            "assay_b_l2": cr["assay_b_bicubic_vs_lanczos_l2"],
            "seed_0x00c_l2": cr["seed_0x00c_bicubic_vs_lanczos_l2"],
            "seed_0x00d_l2": d_bl["l2_distance"],
            "seed_0x00d_min_all_classes": d_min,
            "d_vs_c_ratio_x": r6(d_bl["l2_distance"] / max(cr["seed_0x00c_bicubic_vs_lanczos_l2"], 1e-12)),
            "d_vs_a_ratio_x": r6(d_bl["l2_distance"] / max(cr["assay_a_bicubic_vs_lanczos_l2"], 1e-12)),
        })

    mean_d = sum(r["seed_0x00d_l2"] for r in comp_rows) / len(comp_rows)
    min_d_all7 = min(r["seed_0x00d_min_all_classes"]["l2_distance"] for r in comp_rows)
    mean_224_c = (c_rows_by_p["CLIP_ViT_L14_224"]["seed_0x00c_bicubic_vs_lanczos_l2"] + c_rows_by_p["ViT_B16_224"]["seed_0x00c_bicubic_vs_lanczos_l2"]) / 2.0
    mean_224_d = (comp_rows[0]["seed_0x00d_l2"] + comp_rows[4]["seed_0x00d_l2"]) / 2.0
    clip336_d_pairs = res_d["kernel_separability_by_pipeline"]["CLIP_ViT_L14_336"]["pairwise_list"]
    clip336_d_min = min(clip336_d_pairs, key=lambda x: x["l2_distance"])

    # Part B: Realistic 32-Channel ViT Conv2d Contact
    bank14, groups14 = build_vit_conv2d_filter_bank(14)
    bank16, groups16 = build_vit_conv2d_filter_bank(16)

    repo_root = OUT_DIR.parents[4]
    assay_a_pil = Image.open(repo_root / "app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_a_genesis_0x00b.jpg").convert("RGB")
    assay_b_pil = Image.open(repo_root / "app/safe-harbor/corpus/eclipse_omega_moire_stratigraphy_assay_b_genesis_0x00b.jpg").convert("RGB")
    seed_c_pil = Image.open(OUT_DIR / "seed_0x00c_prime613_preprocessor_breaker.png").convert("RGB")
    assay_a_arr = np.asarray(assay_a_pil, dtype=np.float64) / 255.0
    assay_b_arr = np.asarray(assay_b_pil, dtype=np.float64) / 255.0

    # Conv2d moire survival across key pipelines for Assay A & Assay B
    conv2d_survival = {}
    for label, pil_im in [("assay_a", assay_a_pil), ("assay_b", assay_b_pil), ("seed_0x00c", seed_c_pil), ("seed_0x00d", pil_d)]:
        runs = {}
        for pname, size, P, kern, bank, grp in [
            ("CLIP_ViT_L14_224_bilinear", 224, 14, "bilinear", bank14, groups14),
            ("CLIP_ViT_L14_336_lanczos", 336, 14, "lanczos", bank14, groups14),
            ("ViT_B16_384_lanczos", 384, 16, "lanczos", bank16, groups16),
        ]:
            rs = np.asarray(resize_pil(pil_im, size, kern), dtype=np.float64) / 255.0
            toks = apply_vit_conv2d(rs, P, bank)
            st, _ = analyze_conv2d_token_grid(toks, grp)
            runs[pname] = st
        conv2d_survival[label] = runs

    # Conv2d 5-class preprocessor fingerprinting on CLIP_336 for Assay A, Assay B, Seed 0x00-C, Seed 0x00-D
    conv2d_fp = {
        "assay_a": run_conv2d_clip336_5class_fingerprint(assay_a_pil, bank14, groups14),
        "assay_b": run_conv2d_clip336_5class_fingerprint(assay_b_pil, bank14, groups14),
        "seed_0x00c": run_conv2d_clip336_5class_fingerprint(seed_c_pil, bank14, groups14),
        "seed_0x00d": run_conv2d_clip336_5class_fingerprint(pil_d, bank14, groups14),
    }

    # Conv2d Pareto Dominance test
    conv2d_pareto = evaluate_conv2d_pareto_dominance(exp8_mod, bank14, groups14, assay_a_arr, assay_b_arr)

    receipt = {
        "schema": "td613.wild-field.exp14.dual-shoulder-and-conv2d-contact/v1",
        "deterministic_receipt": True,
        "evidence_strata": ["ev_numerical_float64", "ev_synthetic_benchmark"],
        "ev_external_empirical": "NOT_RUN",
        "remote_vlm_weight_claim": False,
        "physical_substrate_equivalence_claimed": False,
        "no_scalar_crown": True,
        "human_closure_reserved": True,
        "part_a_dual_shoulder_seed_0x00d": {
            "plate_metadata": meta_d,
            "head_to_head_7_pipelines": comp_rows,
            "summary": {
                "mean_bicubic_vs_lanczos_l2_seed_0x00d": r6(mean_d),
                "mean_bicubic_vs_lanczos_l2_seed_0x00c": exp8_receipt["part_a_fadt_preprocessor_quotient_breaker_seed_0x00c"]["mean_bicubic_vs_lanczos_l2_across_7_pipelines"]["seed_0x00c"],
                "mean_bicubic_vs_lanczos_l2_assay_a": exp8_receipt["part_a_fadt_preprocessor_quotient_breaker_seed_0x00c"]["mean_bicubic_vs_lanczos_l2_across_7_pipelines"]["assay_a"],
                "min_offdiag_l2_across_all_7_pipelines_seed_0x00d": r6(min_d_all7),
                "mean_224_l2_seed_0x00c": r6(mean_224_c),
                "mean_224_l2_seed_0x00d": r6(mean_224_d),
                "lift_224_d_over_c_x": r6(mean_224_d / max(mean_224_c, 1e-12)),
                "clip336_min_offdiag_pair_5_classes": clip336_d_min,
                "five_of_five_classes_separated_on_clip336_gt_005": clip336_d_min["l2_distance"] > 0.05,
                "all_7_pipelines_min_pair_gt_002": min_d_all7 > 0.02,
                "parseval_tradeoff_observed": (mean_224_d > mean_224_c) and (comp_rows[3]["seed_0x00d_l2"] < comp_rows[3]["seed_0x00c_l2"]),
            },
        },
        "part_b_modeled_32ch_vit_conv2d_contact": {
            "filter_bank_spec": {
                "channels_total": 32,
                "lum_oriented_gabor": 12,
                "color_opponent_gabor_rg_by": 12,
                "isotropic_dog_and_broad_lp": 8,
                "patch_strides_tested": [14, 16],
                "model_epistemic_ceiling": "Modeled canonical V1/CLIP-like first-layer Conv2d filter taxonomy (ev_synthetic_benchmark); NOT pretrained external VLM checkpoint weights (ev_external_empirical = NOT_RUN).",
            },
            "moire_survival_in_32ch_conv2d": conv2d_survival,
            "clip336_5class_fingerprinting_in_32ch_conv2d": {
                k: {
                    "bicubic_vs_lanczos_conv2d_l2": v["bicubic_vs_lanczos_conv2d_l2"],
                    "min_offdiag_pair_5_classes": v["min_offdiag_pair_5_classes"],
                    "five_of_five_classes_separated_gt_005": v["five_of_five_classes_separated_gt_005"],
                    "all_10_pairs_5_classes": v["all_10_pairs_5_classes"],
                }
                for k, v in conv2d_fp.items()
            },
            "pareto_dominance_in_32ch_conv2d": conv2d_pareto,
        },
    }

    out_path = OUT_DIR / "exp14-dual-shoulder-conv2d-receipt.json"
    out_path.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")

    print(json.dumps({
        "seed_0x00d_summary": receipt["part_a_dual_shoulder_seed_0x00d"]["summary"],
        "seed_0x00d_7pipelines": [{k: r[k] for k in ("pipeline", "assay_a_l2", "seed_0x00c_l2", "seed_0x00d_l2", "d_vs_c_ratio_x")} for r in comp_rows],
        "conv2d_assay_a_clip336": conv2d_survival["assay_a"]["CLIP_ViT_L14_336_lanczos"],
        "conv2d_assay_b_clip336": conv2d_survival["assay_b"]["CLIP_ViT_L14_336_lanczos"],
        "conv2d_5class_fp_summary": {
            k: {
                "bicubic_vs_lanczos": v["bicubic_vs_lanczos_conv2d_l2"],
                "min_pair": v["min_offdiag_pair_5_classes"],
                "sep_5_of_5": v["five_of_five_classes_separated_gt_005"],
            }
            for k, v in conv2d_fp.items()
        },
        "conv2d_pareto_dominance": conv2d_pareto["pareto_dominance_in_32ch_conv2d_space"],
        "conv2d_doc_filters": conv2d_pareto["doc_chroma_hybrid_conv2d"]["filters"],
    }, indent=2))


if __name__ == "__main__":
    main()
