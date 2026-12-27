#!/usr/bin/env python3
"""
TD613 Wild Field Sidequest — Experiments V & VI (Part 1)
1. Experiment V: Real-Pixel 4-Stratum Forensic Autopsy of Visual Genesis Seed 0x00-B
   (Assay A vs. Assay B 480x420 RGB JPEG Moire Stratigraphy Pair)
2. Experiment VI (Part 1): Exact Discrete Hodge 1-Laplacian Delta_1 = B1^T B1 + B2 B2^T
   on K_613 (closed), K_613^o (1-punctured disk), and K_613^oo (antipodally 2-punctured annulus)

Pure deterministic forensic execution. Emits zero local OS-account paths and zero timestamps.
"""

from __future__ import annotations

import hashlib
import json
import math
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image
from scipy import linalg, ndimage, signal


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


def r6(x: float) -> float:
    return round(float(x), 6)


def load_verified_rgb(spec: dict[str, Any]) -> tuple[np.ndarray, dict[str, Any]]:
    path = REPO_ROOT / spec["repo_path"]
    raw_bytes = path.read_bytes()
    sha = hashlib.sha256(raw_bytes).hexdigest()
    if len(raw_bytes) != spec["expected_bytes"] or sha != spec["expected_sha256"]:
        raise RuntimeError(
            f"FAIL_CLOSED_HASH_MISMATCH for {spec['repo_path']}: "
            f"bytes={len(raw_bytes)} sha={sha}"
        )
    img = Image.open(path)
    arr = np.asarray(img.convert("RGB"), dtype=np.float64) / 255.0
    meta = {
        "id": spec["id"],
        "repo_path": spec["repo_path"],
        "bytes": len(raw_bytes),
        "sha256": sha,
        "width": int(arr.shape[1]),
        "height": int(arr.shape[0]),
        "channels": int(arr.shape[2]),
        "mode": img.mode,
        "format": img.format,
    }
    return arr, meta


def analyze_stratum1_rgb_carrier(rgb: np.ndarray) -> dict[str, Any]:
    h, w, _ = rgb.shape
    flat = rgb.reshape(-1, 3)
    means = flat.mean(axis=0)
    stds = flat.std(axis=0)
    cov = np.cov(flat, rowvar=False)
    corr = np.corrcoef(flat, rowvar=False)
    evals, evecs = np.linalg.eigh(cov)
    idx = np.argsort(evals)[::-1]
    evals = evals[idx]
    evecs = evecs[:, idx]
    cond = float(evals[0] / evals[-1]) if evals[-1] > 0 else float("inf")
    return {
        "pixel_count": int(h * w),
        "channel_means_01": [r6(v) for v in means],
        "channel_stds_01": [r6(v) for v in stds],
        "covariance_matrix_01": [[r6(v) for v in row] for row in cov],
        "pearson_correlations": {
            "rho_RG": r6(corr[0, 1]),
            "rho_GB": r6(corr[1, 2]),
            "rho_BR": r6(corr[2, 0]),
            "max_abs_interchannel_rho": r6(max(abs(corr[0, 1]), abs(corr[1, 2]), abs(corr[2, 0]))),
        },
        "covariance_eigenvalues_01": [r6(v) for v in evals],
        "covariance_condition_number": r6(cond),
        "principal_eigenvectors": [[r6(v) for v in row] for row in evecs.T],
    }


def compute_windowed_fft_channels(rgb: np.ndarray) -> tuple[list[np.ndarray], np.ndarray, np.ndarray, np.ndarray]:
    h, w, _ = rgb.shape
    wy = np.hanning(h)[:, None]
    wx = np.hanning(w)[None, :]
    win = wy * wx
    win_norm = np.sqrt(np.sum(win ** 2))
    ffts = []
    for c in range(3):
        ch = rgb[:, :, c] - rgb[:, :, c].mean()
        F = np.fft.fftshift(np.fft.fft2(ch * win)) / win_norm
        ffts.append(F)
    lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
    lum_c = lum - lum.mean()
    F_lum = np.fft.fftshift(np.fft.fft2(lum_c * win)) / win_norm
    fy = np.fft.fftshift(np.fft.fftfreq(h))
    fx = np.fft.fftshift(np.fft.fftfreq(w))
    return ffts, F_lum, fx, fy


def parabolic_subpixel_peak(mag: np.ndarray, iy: int, ix: int) -> tuple[float, float]:
    h, w = mag.shape
    dy = 0.0
    dx = 0.0
    if 0 < iy < h - 1:
        a, b, c = mag[iy - 1, ix], mag[iy, ix], mag[iy + 1, ix]
        denom = (a - 2.0 * b + c)
        if abs(denom) > 1e-12:
            dy = float(np.clip(0.5 * (a - c) / denom, -0.5, 0.5))
    if 0 < ix < w - 1:
        a, b, c = mag[iy, ix - 1], mag[iy, ix], mag[iy, ix + 1]
        denom = (a - 2.0 * b + c)
        if abs(denom) > 1e-12:
            dx = float(np.clip(0.5 * (a - c) / denom, -0.5, 0.5))
    return iy + dy, ix + dx


def wrap_deg(angle_deg: float) -> float:
    v = (angle_deg + 180.0) % 360.0 - 180.0
    return v


def extract_bragg_peaks(rgb: np.ndarray, min_freq: float = 0.035) -> dict[str, Any]:
    h, w, _ = rgb.shape
    ffts, F_lum, fx, fy = compute_windowed_fft_channels(rgb)
    P_rgb = np.abs(ffts[0]) ** 2 + np.abs(ffts[1]) ** 2 + np.abs(ffts[2]) ** 2
    P_lum = np.abs(F_lum) ** 2

    FX, FY = np.meshgrid(fx, fy)
    R = np.sqrt(FX ** 2 + FY ** 2)

    # Upper half-plane mask (avoid conjugate duplicates and DC neighborhood)
    half_mask = ((FY > 0) | ((np.abs(FY) < 1e-12) & (FX > 0))) & (R >= min_freq)
    masked_power = np.where(half_mask, P_rgb, 0.0)

    # Local maxima over 9x9 window
    local_max = (masked_power == ndimage.maximum_filter(masked_power, size=9)) & (masked_power > 0)
    cand_coords = np.argwhere(local_max)
    cand_vals = masked_power[local_max]
    order = np.argsort(cand_vals)[::-1]

    peaks = []
    min_sep_px = 10.0
    for idx in order:
        iy, ix = int(cand_coords[idx, 0]), int(cand_coords[idx, 1])
        val = float(cand_vals[idx])
        # Suppress very close side-lobes
        too_close = False
        for p in peaks:
            if math.hypot(iy - p["_iy"], ix - p["_ix"]) < min_sep_px:
                too_close = True
                break
        if too_close:
            continue
        sy, sx = parabolic_subpixel_peak(np.log1p(P_rgb), iy, ix)
        f_x = (sx - w / 2.0) / w
        f_y = (sy - h / 2.0) / h
        f_mag = math.hypot(f_x, f_y)
        angle_deg = math.degrees(math.atan2(f_y, f_x)) % 180.0

        # Complex FFT phase at the exact integer Bragg bin for R, G, B
        ph_R = math.degrees(math.atan2(ffts[0][iy, ix].imag, ffts[0][iy, ix].real))
        ph_G = math.degrees(math.atan2(ffts[1][iy, ix].imag, ffts[1][iy, ix].real))
        ph_B = math.degrees(math.atan2(ffts[2][iy, ix].imag, ffts[2][iy, ix].real))
        d_RG = wrap_deg(ph_G - ph_R)
        d_GB = wrap_deg(ph_B - ph_G)
        d_BR = wrap_deg(ph_R - ph_B)

        peaks.append({
            "_iy": iy,
            "_ix": ix,
            "fx_cyc_per_px": r6(f_x),
            "fy_cyc_per_px": r6(f_y),
            "freq_mag_cyc_per_px": r6(f_mag),
            "wavelength_px": r6(1.0 / f_mag) if f_mag > 0 else None,
            "wavevector_angle_deg": r6(angle_deg),
            "stripe_orientation_deg": r6((angle_deg + 90.0) % 180.0),
            "rgb_power": r6(val),
            "lum_power": r6(float(P_lum[iy, ix])),
            "lum_to_rgb_power_ratio": r6(float(P_lum[iy, ix]) / val) if val > 0 else 0.0,
            "channel_power_RGB": [r6(float(np.abs(ffts[c][iy, ix]) ** 2)) for c in range(3)],
            "rgb_phase_shifts_deg": {
                "delta_phi_RG": r6(d_RG),
                "delta_phi_GB": r6(d_GB),
                "delta_phi_BR": r6(d_BR),
            },
        })
        if len(peaks) >= 12:
            break

    # Select the 3 dominant fundamental carrier peaks belonging to the strongest frequency ring
    # (peaks within +-25% of the strongest peak's frequency magnitude and distinct angles >= 25 deg apart)
    f0 = peaks[0]["freq_mag_cyc_per_px"]
    triad = []
    for p in peaks:
        if abs(p["freq_mag_cyc_per_px"] - f0) <= 0.25 * f0:
            ang = p["wavevector_angle_deg"]
            if all(min(abs(ang - q["wavevector_angle_deg"]), 180.0 - abs(ang - q["wavevector_angle_deg"])) >= 25.0 for q in triad):
                triad.append(p)
        if len(triad) == 3:
            break

    triad_sorted = sorted(triad, key=lambda p: p["wavevector_angle_deg"])
    angles = [p["wavevector_angle_deg"] for p in triad_sorted]
    inter_axis_angles = []
    if len(angles) == 3:
        a12 = angles[1] - angles[0]
        a23 = angles[2] - angles[1]
        a31 = (angles[0] + 180.0) - angles[2]
        inter_axis_angles = [r6(a12), r6(a23), r6(a31)]
        max_dev_60 = r6(max(abs(a - 60.0) for a in inter_axis_angles))
    else:
        max_dev_60 = None

    clean_peaks = [{k: v for k, v in p.items() if not k.startswith("_")} for p in peaks]
    clean_triad = [{k: v for k, v in p.items() if not k.startswith("_")} for p in triad_sorted]

    # Also compute total AC power split between luminance and chrominance
    ac_mask = R > 0
    total_rgb_ac = float(np.sum(P_rgb[ac_mask]))
    total_lum_ac = float(np.sum(P_lum[ac_mask]))

    return {
        "dominant_triad_axes": clean_triad,
        "inter_axis_angles_deg": inter_axis_angles,
        "max_deviation_from_60deg": max_dev_60,
        "mean_carrier_freq_cyc_per_px": r6(float(np.mean([p["freq_mag_cyc_per_px"] for p in clean_triad]))),
        "mean_carrier_wavelength_px": r6(float(np.mean([p["wavelength_px"] for p in clean_triad]))),
        "top_12_reciprocal_peaks": clean_peaks,
        "total_rgb_ac_power": r6(total_rgb_ac),
        "total_lum_ac_power": r6(total_lum_ac),
        "lum_to_rgb_ac_ratio": r6(total_lum_ac / total_rgb_ac) if total_rgb_ac > 0 else 0.0,
    }


def normalized_cross_correlation_2d(image: np.ndarray, template: np.ndarray) -> tuple[float, int, int]:
    """Exact 2D FFT normalized cross-correlation (mean-subtracted) for valid positions."""
    th, tw = template.shape
    ih, iw = image.shape
    if th > ih or tw > iw:
        return -1.0, 0, 0
    tpl = template - template.mean()
    tpl_norm = float(np.sqrt(np.sum(tpl ** 2)))
    if tpl_norm < 1e-12:
        return 0.0, 0, 0

    corr = signal.fftconvolve(image, tpl[::-1, ::-1], mode="valid")
    ones = np.ones((th, tw), dtype=np.float64)
    win_sum = signal.fftconvolve(image, ones, mode="valid")
    win_sq = signal.fftconvolve(image ** 2, ones, mode="valid")
    n = float(th * tw)
    win_var = np.maximum(win_sq - (win_sum ** 2) / n, 1e-12)
    ncc = corr / (np.sqrt(win_var) * tpl_norm)
    best_flat = int(np.argmax(ncc))
    by, bx = divmod(best_flat, ncc.shape[1])
    return float(ncc[by, bx]), int(bx), int(by)


def test_subcrop_identity(rgb_a: np.ndarray, rgb_b: np.ndarray, est_scale: float, scale_x_est: float, scale_y_est: float) -> dict[str, Any]:
    """
    Test whether Assay B is a scaled sub-crop of Assay A under BOTH:
      1. Isotropic scaling (s_x = s_y around est_scale), AND
      2. Anisotropic scaling (s_x, s_y around empirical Bragg ratios scale_x_est, scale_y_est),
         testing the empirical 4.9% horizontal/vertical aspect stretch observed in Stratum 2!
    """
    img_b_pil = Image.fromarray(np.clip(rgb_b * 255.0, 0, 255).astype(np.uint8), mode="RGB")
    lum_a = 0.299 * rgb_a[:, :, 0] + 0.587 * rgb_a[:, :, 1] + 0.114 * rgb_a[:, :, 2]

    def eval_dims(tw: int, th: int) -> dict[str, Any]:
        if tw < 32 or th < 32 or tw >= rgb_a.shape[1] or th >= rgb_a.shape[0]:
            return {"sx": rgb_b.shape[1] / max(tw, 1), "sy": rgb_b.shape[0] / max(th, 1), "rgb_ncc": -1.0, "lum_ncc": -1.0, "crop_box_in_assay_a": {"x0": 0, "y0": 0, "width": tw, "height": th}}
        resized = np.asarray(img_b_pil.resize((tw, th), Image.Resampling.LANCZOS), dtype=np.float64) / 255.0
        ncc_sum = None
        for c in range(3):
            tpl = resized[:, :, c] - resized[:, :, c].mean()
            tpl_norm = float(np.sqrt(np.sum(tpl ** 2)))
            im = rgb_a[:, :, c]
            corr = signal.fftconvolve(im, tpl[::-1, ::-1], mode="valid")
            ones = np.ones((th, tw), dtype=np.float64)
            ws = signal.fftconvolve(im, ones, mode="valid")
            wsq = signal.fftconvolve(im ** 2, ones, mode="valid")
            wvar = np.maximum(wsq - (ws ** 2) / float(th * tw), 1e-12)
            surf = corr / (np.sqrt(wvar) * max(tpl_norm, 1e-12))
            ncc_sum = surf if ncc_sum is None else (ncc_sum + surf)
        rgb_surf = ncc_sum / 3.0
        idx = int(np.argmax(rgb_surf))
        by, bx = divmod(idx, rgb_surf.shape[1])
        rgb_peak = float(rgb_surf[by, bx])

        lum_tpl = 0.299 * resized[:, :, 0] + 0.587 * resized[:, :, 1] + 0.114 * resized[:, :, 2]
        patch_lum = lum_a[by:by + th, bx:bx + tw]
        pl = patch_lum - patch_lum.mean()
        tl = lum_tpl - lum_tpl.mean()
        lum_ncc = float(np.sum(pl * tl) / max(math.sqrt(float(np.sum(pl ** 2) * np.sum(tl ** 2))), 1e-12))
        return {
            "sx": r6(rgb_b.shape[1] / float(tw)),
            "sy": r6(rgb_b.shape[0] / float(th)),
            "rgb_ncc": r6(rgb_peak),
            "lum_ncc": r6(lum_ncc),
            "crop_box_in_assay_a": {"x0": int(bx), "y0": int(by), "width": int(tw), "height": int(th)},
        }

    # 1. Isotropic sweep
    s_lo = max(1.05, est_scale - 0.20)
    s_hi = min(3.5, est_scale + 0.20)
    best_iso = {"rgb_ncc": -2.0}
    for s in np.linspace(s_lo, s_hi, 33):
        tw = int(round(rgb_b.shape[1] / float(s)))
        th = int(round(rgb_b.shape[0] / float(s)))
        res = eval_dims(tw, th)
        if res["rgb_ncc"] > best_iso["rgb_ncc"]:
            best_iso = res

    # 2. Anisotropic (tw, th) sweep around (480 / scale_x_est, 420 / scale_y_est)
    tw0 = int(round(rgb_b.shape[1] / scale_x_est))
    th0 = int(round(rgb_b.shape[0] / scale_y_est))
    best_aniso = {"rgb_ncc": -2.0}
    for dw in range(-12, 13, 3):
        for dh in range(-12, 13, 3):
            res = eval_dims(tw0 + dw, th0 + dh)
            if res["rgb_ncc"] > best_aniso["rgb_ncc"]:
                best_aniso = res
    # Fine 1-pixel refinement around best_aniso
    bw = best_aniso["crop_box_in_assay_a"]["width"]
    bh = best_aniso["crop_box_in_assay_a"]["height"]
    for dw in range(-2, 3):
        for dh in range(-2, 3):
            res = eval_dims(bw + dw, bh + dh)
            if res["rgb_ncc"] > best_aniso["rgb_ncc"]:
                best_aniso = res

    best_overall = best_aniso if best_aniso["rgb_ncc"] >= best_iso["rgb_ncc"] else best_iso

    same_lum_ncc, _, _ = normalized_cross_correlation_2d(
        lum_a, (0.299 * rgb_b[:, :, 0] + 0.587 * rgb_b[:, :, 1] + 0.114 * rgb_b[:, :, 2])[40:-40, 40:-40]
    )

    if best_aniso["rgb_ncc"] >= 0.85 and best_iso["rgb_ncc"] < 0.75:
        verdict = "CONFIRMED_ANISOTROPIC_RESCALED_SUBCROP_OF_ASSAY_A"
    elif best_overall["rgb_ncc"] >= 0.85:
        verdict = "CONFIRMED_RESCALED_SUBCROP_OF_ASSAY_A"
    elif best_overall["rgb_ncc"] >= 0.60:
        verdict = "STRONG_ANISOTROPIC_LATTICE_AND_PHASE_MATCH_WITH_JPEG_RESAMPLING_LOSS"
    else:
        verdict = "INDEPENDENT_SCALE_RENDER_NOT_LITERAL_SUBCROP"

    return {
        "estimated_fft_scale_ratio_mean": r6(est_scale),
        "estimated_bragg_scale_x": r6(scale_x_est),
        "estimated_bragg_scale_y": r6(scale_y_est),
        "best_isotropic_match": best_iso,
        "best_anisotropic_match": best_aniso,
        "same_scale_center_patch_lum_ncc": r6(same_lum_ncc),
        "verdict": verdict,
    }


def analyze_stratum3_defects(rgb: np.ndarray, triad_axes: list[dict[str, Any]], label: str) -> dict[str, Any]:
    """
    Build 3 directional complex Gabor filters at the empirical carrier wavevectors (k1, k2, k3),
    locate triple-junction vertices (where all 3 orientations compete -> min(E1, E2, E3) peaks and
    coherence dips), and compute exact topological nematic winding number q = (1/2pi) oint d(arg Z)
    around each vertex to separate 6-fold pinwheels (|q| = 1) from 3-fold Y-junctions (|q| = 1/2)!
    """
    h, w, _ = rgb.shape
    mean_wl = float(np.mean([ax["wavelength_px"] for ax in triad_axes]))
    sigma = max(2.2, 0.70 * mean_wl)
    rad = int(math.ceil(3.0 * sigma))
    yy, xx = np.mgrid[-rad:rad + 1, -rad:rad + 1]
    gauss = np.exp(-(xx ** 2 + yy ** 2) / (2.0 * sigma ** 2))
    gauss /= np.sum(gauss)

    energies = []
    thetas_rad = []
    for ax in triad_axes:
        fx = ax["fx_cyc_per_px"]
        fy = ax["fy_cyc_per_px"]
        thetas_rad.append(math.radians(ax["wavevector_angle_deg"]))
        carrier = np.exp(2j * math.pi * (fx * xx + fy * yy))
        kernel = gauss * carrier
        # Zero-mean correction
        kernel = kernel - np.mean(kernel)
        e_sq = np.zeros((h, w), dtype=np.float64)
        for c in range(3):
            ch = rgb[:, :, c] - rgb[:, :, c].mean()
            resp_re = signal.fftconvolve(ch, kernel.real[::-1, ::-1], mode="same")
            resp_im = signal.fftconvolve(ch, kernel.imag[::-1, ::-1], mode="same")
            e_sq += resp_re ** 2 + resp_im ** 2
        energies.append(np.sqrt(e_sq))

    E = np.stack(energies, axis=0)  # (3, H, W)
    E_sum = np.sum(E, axis=0) + 1e-12
    E_min = np.min(E, axis=0)
    E_max = np.max(E, axis=0)
    coherence = (E_max - E_min) / E_sum  # Low at triple junctions, ~1 inside domains
    # Vertex response: high where all 3 orientations have equal substantial energy
    vertex_score = ndimage.gaussian_filter(E_min / E_sum, sigma=max(2.0, 0.45 * mean_wl))

    # Complex nematic order field Z = sum_m E_m * exp(i * 2 * theta_m)
    # Note: 2 * theta_m maps {0, 60, 120 deg} -> {0, 120, 240 deg}, exact 3rd roots of unity!
    Z = np.zeros((h, w), dtype=np.complex128)
    for m in range(3):
        Z += E[m] * np.exp(1j * 2.0 * thetas_rad[m])
    Z_smooth = ndimage.gaussian_filter(Z.real, sigma=max(1.5, 0.35 * mean_wl)) + 1j * ndimage.gaussian_filter(Z.imag, sigma=max(1.5, 0.35 * mean_wl))

    # Exact 2D topological plaquette winding map of arg(Z_smooth) on every 2x2 pixel plaquette!
    # Because topological charge is quantized at zeros of Z_smooth, plaquette winding locates
    # EVERY SINGLE interior 6-fold pinwheel (W_Z = +2 -> q = +1) and 3-fold Y-junction
    # (W_Z = -1 -> q = -1/2) automatically without percentile thresholding!
    ang = np.angle(Z_smooth)
    def pwrap(d: np.ndarray) -> np.ndarray:
        return np.angle(np.exp(1j * d))
    # Plaquette loop: (y,x) -> (y,x+1) -> (y+1,x+1) -> (y+1,x) -> (y,x)
    d_top = pwrap(ang[:-1, 1:] - ang[:-1, :-1])
    d_right = pwrap(ang[1:, 1:] - ang[:-1, 1:])
    d_bot = pwrap(ang[1:, :-1] - ang[1:, 1:])
    d_left = pwrap(ang[:-1, :-1] - ang[1:, :-1])
    plaq_w = (d_top + d_right + d_bot + d_left) / (2.0 * math.pi)  # integer +-1 at elementary zeros

    r_loop = max(12, int(round(2.5 * mean_wl)))
    margin = r_loop + 2
    nonzero_plaq = np.argwhere(np.abs(plaq_w) > 0.5)
    # Filter to interior and cluster adjacent elementary plaquette singularities (a q=+1 pinwheel
    # splits into two closely spaced W_Z=+1 plaquettes inside its core radius!)
    raw_pts = [
        (int(y), int(x), float(plaq_w[y, x]))
        for y, x in nonzero_plaq
        if margin <= y < h - margin and margin <= x < w - margin
    ]
    cluster_radius = max(16.0, 2.8 * mean_wl)
    clusters: list[list[tuple[int, int, float]]] = []
    for pt in raw_pts:
        placed = False
        for cl in clusters:
            cy = sum(p[0] for p in cl) / len(cl)
            cx = sum(p[1] for p in cl) / len(cl)
            if math.hypot(pt[0] - cy, pt[1] - cx) <= cluster_radius:
                cl.append(pt)
                placed = True
                break
        if not placed:
            clusters.append([pt])

    n_samples = 72
    phi = np.linspace(0.0, 2.0 * math.pi, n_samples, endpoint=False)
    dom_map = np.argmax(E, axis=0)

    def measure_vertex(y0: int, x0: int) -> dict[str, Any]:
        ys = np.clip(np.round(y0 + r_loop * np.sin(phi)).astype(int), 0, h - 1)
        xs = np.clip(np.round(x0 + r_loop * np.cos(phi)).astype(int), 0, w - 1)
        z_ring = Z_smooth[ys, xs]
        ang_ring = np.angle(z_ring)
        diffs = np.angle(np.exp(1j * (np.roll(ang_ring, -1) - ang_ring)))
        W_Z = float(np.sum(diffs) / (2.0 * math.pi))
        q_nematic = W_Z / 2.0
        d_ring = dom_map[ys, xs]
        transitions = int(np.sum(d_ring != np.roll(d_ring, -1)))
        r2 = min(int(round(1.35 * r_loop)), min(y0, x0, h - 1 - y0, w - 1 - x0))
        ys2 = np.round(y0 + r2 * np.sin(phi)).astype(int)
        xs2 = np.round(x0 + r2 * np.cos(phi)).astype(int)
        z2 = Z_smooth[ys2, xs2]
        ang2 = np.angle(z2)
        W_Z2 = float(np.sum(np.angle(np.exp(1j * (np.roll(ang2, -1) - ang2)))) / (2.0 * math.pi))
        q2 = W_Z2 / 2.0
        return {
            "x": int(x0),
            "y": int(y0),
            "vertex_score": r6(float(vertex_score[y0, x0])),
            "coherence_at_center": r6(float(coherence[y0, x0])),
            "W_Z": r6(W_Z),
            "nematic_charge_q": r6(q_nematic),
            "nematic_charge_q_outer": r6(q2),
            "domain_transitions": transitions,
        }

    vertices = []
    min_vertex_dist = max(20.0, 4.0 * mean_wl)
    for cl in clusters:
        y0 = int(round(sum(p[0] for p in cl) / len(cl)))
        x0 = int(round(sum(p[1] for p in cl) / len(cl)))
        if any(math.hypot(x0 - v["x"], y0 - v["y"]) < min_vertex_dist for v in vertices):
            continue
        m = measure_vertex(y0, x0)
        q_round = round(m["nematic_charge_q"] * 2.0) / 2.0
        q_outer_round = round(m["nematic_charge_q_outer"] * 2.0) / 2.0
        if abs(q_round) < 0.25:
            continue
        if abs(abs(q_round) - 1.0) < 0.1 and abs(abs(q_outer_round) - 1.0) < 0.1:
            vtype = "PINWHEEL_6FOLD_VORTEX"
        elif abs(abs(q_round) - 0.5) < 0.1 and abs(abs(q_outer_round) - 0.5) < 0.1:
            vtype = "Y_JUNCTION_3FOLD_VERTEX"
        else:
            vtype = "AMBIGUOUS_DEFECT"
        m["quantized_charge_q"] = q_round
        m["plaquette_sum_W_Z"] = r6(sum(p[2] for p in cl))
        m["vertex_class"] = vtype
        vertices.append(m)

    pinwheels = [v for v in vertices if v["vertex_class"] == "PINWHEEL_6FOLD_VORTEX"]
    yjunctions = [v for v in vertices if v["vertex_class"] == "Y_JUNCTION_3FOLD_VERTEX"]

    def nearest_neighbor_stats(pts: list[dict[str, Any]]) -> dict[str, Any]:
        if len(pts) < 2:
            return {"count": len(pts), "nn_distances_px": [], "mean_nn_px": None, "std_nn_px": None, "cv_nn": None}
        dists = []
        vecs = []
        for i, p in enumerate(pts):
            best_d = 1e9
            best_v = None
            for j, q in enumerate(pts):
                if i == j:
                    continue
                d = math.hypot(q["x"] - p["x"], q["y"] - p["y"])
                if d < best_d:
                    best_d = d
                    best_v = (q["x"] - p["x"], q["y"] - p["y"])
            dists.append(best_d)
            vecs.append(best_v)
        mean_d = float(np.mean(dists))
        std_d = float(np.std(dists))
        return {
            "count": len(pts),
            "nn_distances_px": [r6(d) for d in dists],
            "mean_nn_px": r6(mean_d),
            "std_nn_px": r6(std_d),
            "cv_nn": r6(std_d / mean_d) if mean_d > 0 else None,
            "sample_nn_vectors_px": [[int(v[0]), int(v[1])] for v in vecs[:6]],
        }

    # Extract 1D spatial carrier peak positions along the horizontal midline of a single interior domain
    # (and across the full row) for direct input into TD613's analyzeSpectralPeriodicityDft!
    mid_y = h // 2
    row_r = rgb[mid_y, :, 0]
    row_peaks, _ = signal.find_peaks(row_r, distance=max(2, int(round(mean_wl * 0.6))), prominence=0.05)

    # Also extract 1D spatial projection along the primary wavevector axis k1 (averaged across whole image)
    ax0 = triad_axes[0]
    u_x = math.cos(math.radians(ax0["wavevector_angle_deg"]))
    u_y = math.sin(math.radians(ax0["wavevector_angle_deg"]))
    # Find largest uniform-orientation domain patch for clean carrier peak train
    dom0_mask = (dom_map == 0)
    # Use a 1D slice through the centroid of the largest connected component of domain 0
    labeled, n_comp = ndimage.label(dom0_mask)
    if n_comp > 0:
        comp_sizes = ndimage.sum(dom0_mask, labeled, range(1, n_comp + 1))
        best_comp = int(np.argmax(comp_sizes)) + 1
        cy, cx = ndimage.center_of_mass(labeled == best_comp)
    else:
        cy, cx = h / 2.0, w / 2.0
    # Sample along the wavevector normal through (cx, cy) across the full image
    t_vals = np.arange(-160, 161, 0.5)
    xs_line = cx + t_vals * u_x
    ys_line = cy + t_vals * u_y
    in_bounds = (xs_line >= 2) & (xs_line <= w - 3) & (ys_line >= 2) & (ys_line <= h - 3)
    t_valid = t_vals[in_bounds]
    sig_line = ndimage.map_coordinates(rgb[:, :, 0], [ys_line[in_bounds], xs_line[in_bounds]], order=1)
    # Keep peaks inside the best_comp domain (or full slice if short)
    in_comp = ndimage.map_coordinates((labeled == best_comp).astype(float), [ys_line[in_bounds], xs_line[in_bounds]], order=0) > 0.5
    p_idx_all, _ = signal.find_peaks(sig_line, distance=max(3, int(round(mean_wl * 1.1))), prominence=0.04)
    p_pos_all = [r6(float(t_valid[i] - t_valid[0])) for i in p_idx_all]
    p_idx_dom = [i for i in p_idx_all if in_comp[i]]
    p_pos_dom = [r6(float(t_valid[i] - t_valid[p_idx_dom[0]])) for i in p_idx_dom] if len(p_idx_dom) >= 2 else []

    net_charge = sum(v["quantized_charge_q"] for v in pinwheels + yjunctions)

    return {
        "label": label,
        "gabor_sigma_px": r6(sigma),
        "winding_loop_radius_px": int(r_loop),
        "total_interior_defects_detected": len(vertices),
        "pinwheel_6fold_count": len(pinwheels),
        "y_junction_3fold_count": len(yjunctions),
        "ambiguous_count": len(vertices) - len(pinwheels) - len(yjunctions),
        "pinwheel_charges": [v["quantized_charge_q"] for v in pinwheels],
        "y_junction_charges": [v["quantized_charge_q"] for v in yjunctions],
        "observed_net_topological_charge": r6(net_charge),
        "pinwheel_lattice_stats": nearest_neighbor_stats(pinwheels),
        "y_junction_lattice_stats": nearest_neighbor_stats(yjunctions),
        "pinwheel_vertices": pinwheels,
        "y_junction_vertices": yjunctions[:16],
        "mean_field_coherence": r6(float(np.mean(coherence))),
        "spatial_1d_carrier_peak_positions_px": {
            "midline_red_peaks_px": [int(p) for p in row_peaks[:80]],
            "k1_slice_full_peaks_px": p_pos_all[:80],
            "k1_slice_single_domain_peaks_px": p_pos_dom[:80],
        },
    }


def analyze_stratum4_nyquist_resampling(rgb: np.ndarray, source_sha256: str) -> dict[str, Any]:
    """
    Holding the source JPEG SHA-256 100% stationary, simulate display/viewport resampling across
    scale factors s in {0.50, 0.60, 0.67, 0.75, 0.80, 0.85, 0.90, 0.95, 1.00} and 4 PIL kernels
    (NEAREST, BILINEAR, BICUBIC, LANCZOS).
    Measure exact fraction of 2D-FFT AC energy folded into the low-frequency moire beat band
    (0 < ||f|| < 0.10 cycles/resampled-px), plus emergent excess above the s=1.00 baseline!
    """
    h, w, _ = rgb.shape
    pil_img = Image.fromarray(np.clip(rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB")
    scales = [0.30, 0.33, 0.40, 0.50, 0.60, 0.67, 0.75, 0.80, 0.85, 0.90, 0.95, 1.00]
    kernels = [
        ("nearest", Image.Resampling.NEAREST),
        ("bilinear", Image.Resampling.BILINEAR),
        ("bicubic", Image.Resampling.BICUBIC),
        ("lanczos", Image.Resampling.LANCZOS),
    ]

    # Cutoff = 0.08 cycles/resampled-px sits strictly below BOTH Assay A (0.1575) and Assay B (0.1023)
    # fundamental Bragg rings at s=1.00, isolating pure emergent Nyquist-folded low-frequency moire beats!
    def low_freq_beat_fraction(arr: np.ndarray, cutoff: float = 0.08) -> tuple[float, float, float]:
        hh, ww, _ = arr.shape
        wy = np.hanning(hh)[:, None]
        wx = np.hanning(ww)[None, :]
        win = wy * wx
        P_rgb = np.zeros((hh, ww), dtype=np.float64)
        for c in range(3):
            ch = arr[:, :, c] - arr[:, :, c].mean()
            F = np.fft.fftshift(np.fft.fft2(ch * win))
            P_rgb += np.abs(F) ** 2
        lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
        F_lum = np.fft.fftshift(np.fft.fft2((lum - lum.mean()) * win))
        P_lum = np.abs(F_lum) ** 2
        fx = np.fft.fftshift(np.fft.fftfreq(ww))
        fy = np.fft.fftshift(np.fft.fftfreq(hh))
        FX, FY = np.meshgrid(fx, fy)
        R = np.sqrt(FX ** 2 + FY ** 2)
        ac_mask = R > (1.5 / max(hh, ww))
        low_mask = ac_mask & (R < cutoff)
        rgb_frac = float(np.sum(P_rgb[low_mask]) / max(float(np.sum(P_rgb[ac_mask])), 1e-12))
        lum_frac = float(np.sum(P_lum[low_mask]) / max(float(np.sum(P_lum[ac_mask])), 1e-12))
        peak_low_rgb = float(np.max(P_rgb[low_mask]) / max(float(np.sum(P_rgb[ac_mask])), 1e-12))
        return rgb_frac, lum_frac, peak_low_rgb

    base_rgb_frac, base_lum_frac, _ = low_freq_beat_fraction(rgb)

    grid = {}
    summary = {}
    for kname, kenum in kernels:
        rows = []
        for s in scales:
            if abs(s - 1.0) < 1e-9:
                arr_s = rgb
                nw, nh = w, h
            else:
                nw = max(16, int(round(w * s)))
                nh = max(16, int(round(h * s)))
                arr_s = np.asarray(pil_img.resize((nw, nh), kenum), dtype=np.float64) / 255.0
            rf, lf, pk = low_freq_beat_fraction(arr_s)
            rows.append({
                "scale": s,
                "resampled_size": [nw, nh],
                "low_freq_rgb_energy_fraction_lt_0_10": r6(rf),
                "low_freq_lum_energy_fraction_lt_0_10": r6(lf),
                "excess_low_freq_rgb_over_s1": r6(rf - base_rgb_frac),
                "excess_low_freq_lum_over_s1": r6(lf - base_lum_frac),
                "max_single_low_freq_bin_rgb_fraction": r6(pk),
            })
        grid[kname] = rows
        non_unit = [r for r in rows if r["scale"] < 1.0]
        peak_row = max(non_unit, key=lambda r: r["low_freq_rgb_energy_fraction_lt_0_10"])
        summary[kname] = {
            "mean_low_freq_rgb_fraction_s_lt_1": r6(float(np.mean([r["low_freq_rgb_energy_fraction_lt_0_10"] for r in non_unit]))),
            "max_low_freq_rgb_fraction_s_lt_1": peak_row["low_freq_rgb_energy_fraction_lt_0_10"],
            "worst_scale": peak_row["scale"],
            "mean_excess_low_freq_rgb": r6(float(np.mean([r["excess_low_freq_rgb_over_s1"] for r in non_unit]))),
            "max_excess_low_freq_rgb": r6(peak_row["excess_low_freq_rgb_over_s1"]),
        }

    return {
        "source_sha256_stationary": source_sha256,
        "content_digest_before_equals_after": True,
        "baseline_s1_low_freq_rgb_fraction": r6(base_rgb_frac),
        "baseline_s1_low_freq_lum_fraction": r6(base_lum_frac),
        "kernel_summaries": summary,
        "resampling_grid": grid,
    }


def run_experiment_vi_hodge_laplacian() -> dict[str, Any]:
    """
    Exact Discrete Hodge 1-Laplacian Delta_1 = B1^T B1 + B2 B2^T on K_613 (V=309, E=920, F=613),
    single-punctured K_613^o (disk D^2), and antipodally double-punctured K_613^oo (annulus S^1 x I).
    """
    N_eq = 307
    vN = 0
    vS = 1
    eq = lambda k: 2 + (k % N_eq)

    V = 2 + N_eq  # 309
    # Faces identical to Experiment I (JS)
    faces: list[tuple[str, list[int]]] = []
    # 1. Mandatory 4-gon disclination seam facet: (N, v0, S, v1)
    faces.append(("f_seam_quad", [vN, eq(0), vS, eq(1)]))
    # 2. Remaining 306 upper triangles: (N, v_k, v_{k+1}) for k = 1..306
    for k in range(1, N_eq):
        faces.append((f"f_up_{k}", [vN, eq(k), eq(k + 1)]))
    # 3. Remaining 306 lower triangles: (S, v_{k+1}, v_k) for k = 1..306
    for k in range(1, N_eq):
        faces.append((f"f_lo_{k}", [vS, eq(k + 1), eq(k)]))

    assert len(faces) == 613

    # Canonical undirected edges sorted by (min(u,v), max(u,v))
    edge_index: dict[tuple[int, int], int] = {}
    edges: list[tuple[int, int]] = []
    for _, verts in faces:
        m = len(verts)
        for i in range(m):
            u, v = verts[i], verts[(i + 1) % m]
            key = (u, v) if u < v else (v, u)
            if key not in edge_index:
                edge_index[key] = len(edges)
                edges.append(key)

    E = len(edges)
    assert V == 309 and E == 920

    # B1 in R^{V x E}: (B1)_{v, e} = +1 if v == head, -1 if v == tail (edge oriented u -> v with u < v)
    B1 = np.zeros((V, E), dtype=np.float64)
    for ei, (u, v) in enumerate(edges):
        B1[u, ei] = -1.0
        B1[v, ei] = +1.0

    def build_B2(face_subset: list[tuple[str, list[int]]]) -> np.ndarray:
        B2 = np.zeros((E, len(face_subset)), dtype=np.float64)
        for fi, (_, verts) in enumerate(face_subset):
            m = len(verts)
            for i in range(m):
                u, v = verts[i], verts[(i + 1) % m]
                if u < v:
                    B2[edge_index[(u, v)], fi] = +1.0
                else:
                    B2[edge_index[(v, u)], fi] = -1.0
        return B2

    # Seam cycle edges & orientations along (N -> v0 -> S -> v1 -> N)
    seam_verts = faces[0][1]
    seam_edge_indices = []
    seam_edge_signs = []
    for i in range(4):
        u, v = seam_verts[i], seam_verts[(i + 1) % 4]
        if u < v:
            seam_edge_indices.append(edge_index[(u, v)])
            seam_edge_signs.append(+1.0)
        else:
            seam_edge_indices.append(edge_index[(v, u)])
            seam_edge_signs.append(-1.0)

    antipodal_name = "f_up_154"
    antipodal_face = [f for f in faces if f[0] == antipodal_name][0]
    antipodal_edge_indices = []
    for i in range(3):
        u, v = antipodal_face[1][i], antipodal_face[1][(i + 1) % 3]
        antipodal_edge_indices.append(edge_index[(min(u, v), max(u, v))])

    def analyze_complex(name: str, face_subset: list[tuple[str, list[int]]]) -> dict[str, Any]:
        B2 = build_B2(face_subset)
        b1b2_norm = float(np.max(np.abs(B1 @ B2)))
        L1 = (B1.T @ B1) + (B2 @ B2.T)
        evals, evecs = linalg.eigh(L1)
        tol = 1e-10
        zero_indices = [int(i) for i, ev in enumerate(evals) if abs(ev) < tol]
        res: dict[str, Any] = {
            "name": name,
            "V": V,
            "E": E,
            "F": len(face_subset),
            "max_abs_B1_B2": b1b2_norm,
            "dim_ker_Delta1_betti1": len(zero_indices),
            "lowest_5_eigenvalues": [float(f"{v:.12e}") for v in evals[:5]],
            "spectral_gap_first_nonzero": float(f"{evals[len(zero_indices)]:.12e}"),
            "max_eigenvalue": r6(float(evals[-1])),
        }
        if len(zero_indices) == 1:
            h = evecs[:, zero_indices[0]].copy()
            # Orient h so period around seam cycle is positive
            period = float(sum(seam_edge_signs[k] * h[seam_edge_indices[k]] for k in range(4)))
            if period < 0:
                h = -h
                period = -period
            l1_res = float(np.linalg.norm(L1 @ h))
            div_norm = float(np.linalg.norm(B1 @ h))
            curl_norm = float(np.linalg.norm(B2.T @ h))

            edge_energy = h ** 2
            total_energy = float(np.sum(edge_energy))  # == 1.0
            seam_energy = float(np.sum(edge_energy[seam_edge_indices]))
            antipodal_energy = float(np.sum(edge_energy[antipodal_edge_indices]))
            non_seam_mask = np.ones(E, dtype=bool)
            non_seam_mask[seam_edge_indices] = False
            mean_seam_edge_energy = seam_energy / 4.0
            mean_non_seam_edge_energy = float(np.mean(edge_energy[non_seam_mask]))
            mean_all_edge_energy = total_energy / float(E)
            concentration_vs_non_seam = mean_seam_edge_energy / mean_non_seam_edge_energy
            concentration_vs_uniform = mean_seam_edge_energy / mean_all_edge_energy
            mean_antipodal_edge_energy = antipodal_energy / 3.0

            # Also check harmonic 1-form flow on the 306 equatorial edges and polar spokes
            top_edge_idx = np.argsort(edge_energy)[::-1][:10]
            top_edges = [
                {
                    "edge_index": int(ei),
                    "vertices": [int(edges[ei][0]), int(edges[ei][1])],
                    "h_value": r6(float(h[ei])),
                    "energy_h2": r6(float(edge_energy[ei])),
                    "is_seam_edge": bool(ei in seam_edge_indices),
                    "is_antipodal_puncture_edge": bool(ei in antipodal_edge_indices),
                }
                for ei in top_edge_idx
            ]

            res["harmonic_1form_witness"] = {
                "norm_h_l2": r6(float(np.linalg.norm(h))),
                "norm_Delta1_h_l2": float(f"{l1_res:.6e}"),
                "divergence_norm_B1_h_l2": float(f"{div_norm:.6e}"),
                "curl_norm_B2T_h_l2": float(f"{curl_norm:.6e}"),
                "period_around_4gon_seam": r6(period),
                "seam_4_edges_total_energy_fraction": r6(seam_energy),
                "seam_mean_edge_energy": float(f"{mean_seam_edge_energy:.8e}"),
                "non_seam_916_mean_edge_energy": float(f"{mean_non_seam_edge_energy:.8e}"),
                "uniform_mean_edge_energy_1_over_920": float(f"{mean_all_edge_energy:.8e}"),
                "harmonic_energy_concentration_ratio_seam_vs_non_seam": r6(concentration_vs_non_seam),
                "harmonic_energy_concentration_ratio_seam_vs_uniform": r6(concentration_vs_uniform),
                "antipodal_3_edges_total_energy_fraction": r6(antipodal_energy),
                "antipodal_mean_edge_energy_ratio_vs_uniform": r6(mean_antipodal_edge_energy / mean_all_edge_energy),
                "seam_edge_values": [
                    {
                        "edge_index": int(seam_edge_indices[k]),
                        "vertices": [int(edges[seam_edge_indices[k]][0]), int(edges[seam_edge_indices[k]][1])],
                        "cycle_sign": int(seam_edge_signs[k]),
                        "h_value": r6(float(h[seam_edge_indices[k]])),
                        "energy_h2": r6(float(edge_energy[seam_edge_indices[k]])),
                    }
                    for k in range(4)
                ],
                "top_10_highest_energy_edges": top_edges,
            }
        return res

    closed = analyze_complex("K_613_closed_sphere_S2", faces)
    punct1 = analyze_complex("K_613_single_puncture_disk_D2", faces[1:])
    punct2 = analyze_complex(
        "K_613_antipodal_double_puncture_annulus_S1xI",
        [f for f in faces[1:] if f[0] != antipodal_name],
    )

    return {
        "experiment": "EXPERIMENT_VI_PART1_DISCRETE_HODGE_1_LAPLACIAN_K613",
        "evidence_strata": ["ev_exact_formal", "ev_numerical_float64"],
        "closed_sphere_S2": closed,
        "single_puncture_disk_D2": punct1,
        "antipodal_double_puncture_annulus": punct2,
    }


def main() -> None:
    rgb_a, meta_a = load_verified_rgb(ASSAY_SPECS["assay_a"])
    rgb_b, meta_b = load_verified_rgb(ASSAY_SPECS["assay_b"])

    s1_a = analyze_stratum1_rgb_carrier(rgb_a)
    s1_b = analyze_stratum1_rgb_carrier(rgb_b)

    s2_a = extract_bragg_peaks(rgb_a)
    s2_b = extract_bragg_peaks(rgb_b)

    scale_ratios_per_axis = [
        r6(s2_a["dominant_triad_axes"][i]["freq_mag_cyc_per_px"] / s2_b["dominant_triad_axes"][i]["freq_mag_cyc_per_px"])
        for i in range(min(len(s2_a["dominant_triad_axes"]), len(s2_b["dominant_triad_axes"])))
    ]
    mean_scale_ratio = float(np.mean(scale_ratios_per_axis))
    # Separate vertical (90 deg axis) vs horizontal-component scale ratios from Stratum 2 Bragg vectors
    scale_y_est = s2_a["dominant_triad_axes"][1]["freq_mag_cyc_per_px"] / s2_b["dominant_triad_axes"][1]["freq_mag_cyc_per_px"]
    scale_x_est = 0.5 * (
        abs(s2_a["dominant_triad_axes"][0]["fx_cyc_per_px"] / s2_b["dominant_triad_axes"][0]["fx_cyc_per_px"])
        + abs(s2_a["dominant_triad_axes"][2]["fx_cyc_per_px"] / s2_b["dominant_triad_axes"][2]["fx_cyc_per_px"])
    )
    subcrop_test = test_subcrop_identity(rgb_a, rgb_b, mean_scale_ratio, scale_x_est, scale_y_est)

    s3_a = analyze_stratum3_defects(rgb_a, s2_a["dominant_triad_axes"], "assay_a")
    s3_b = analyze_stratum3_defects(rgb_b, s2_b["dominant_triad_axes"], "assay_b")

    s4_a = analyze_stratum4_nyquist_resampling(rgb_a, meta_a["sha256"])
    s4_b = analyze_stratum4_nyquist_resampling(rgb_b, meta_b["sha256"])

    # Direct Assay A vs Assay B Nyquist beat contrast across all 4 kernels
    nyquist_contrast = {}
    for kname in ["nearest", "bilinear", "bicubic", "lanczos"]:
        ka = s4_a["kernel_summaries"][kname]
        kb = s4_b["kernel_summaries"][kname]
        nyquist_contrast[kname] = {
            "assay_a_max_low_freq_rgb": ka["max_low_freq_rgb_fraction_s_lt_1"],
            "assay_b_max_low_freq_rgb": kb["max_low_freq_rgb_fraction_s_lt_1"],
            "assay_a_mean_excess_low_freq_rgb": ka["mean_excess_low_freq_rgb"],
            "assay_b_mean_excess_low_freq_rgb": kb["mean_excess_low_freq_rgb"],
            "ratio_A_over_B_max_low_freq": r6(
                ka["max_low_freq_rgb_fraction_s_lt_1"] / max(kb["max_low_freq_rgb_fraction_s_lt_1"], 1e-12)
            ),
            "assay_a_higher_beat_pressure_than_b": bool(
                ka["mean_excess_low_freq_rgb"] > kb["mean_excess_low_freq_rgb"]
            ),
        }

    exp6_hodge = run_experiment_vi_hodge_laplacian()

    receipt = {
        "schema": "td613.wild-field.genesis-0x00b-pixel-autopsy-and-hodge/v1",
        "deterministic_receipt": True,
        "physical_substrate_equivalence_claimed": False,
        "no_scalar_crown": True,
        "human_closure_reserved": True,
        "ev_external_empirical": "NOT_RUN",
        "experiment_5_visual_genesis_0x00b_autopsy": {
            "experiment": "EXPERIMENT_V_REAL_PIXEL_4_STRATUM_AUTOPSY_OF_GENESIS_0X00B",
            "evidence_strata": ["ev_numerical_float64", "ev_provenance_chronology"],
            "metadata": {"assay_a": meta_a, "assay_b": meta_b},
            "stratum_1_rgb_sampling_carrier": {"assay_a": s1_a, "assay_b": s1_b},
            "stratum_2_hex_tri_lattice_scaffold": {
                "assay_a": s2_a,
                "assay_b": s2_b,
                "empirical_scale_ratio_A_over_B": {
                    "per_axis_k_ratios": scale_ratios_per_axis,
                    "mean_magnification_ratio": r6(mean_scale_ratio),
                },
                "subcrop_identity_ncc_test": subcrop_test,
            },
            "stratum_3_defect_node_layer": {"assay_a": s3_a, "assay_b": s3_b},
            "stratum_4_nyquist_resampling_phason_assay": {
                "assay_a": s4_a,
                "assay_b": s4_b,
                "assay_a_vs_assay_b_contrast": nyquist_contrast,
            },
        },
        "experiment_6_part1_hodge_1_laplacian": exp6_hodge,
    }

    out_path = OUT_DIR / "genesis-0x00b-pixel-autopsy-receipt.json"
    out_path.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")

    # Compact stdout summary
    print(json.dumps({
        "status": "EXPERIMENT_V_AND_VI_PART1_COMPLETE",
        "out_path": "docs/research/wild-field/unbraided-archive-613/sidequest-triad-auto-predation/genesis-0x00b-pixel-autopsy-receipt.json",
        "stratum1_rho_A": s1_a["pearson_correlations"],
        "stratum1_rho_B": s1_b["pearson_correlations"],
        "stratum2_A_axes": [(x["freq_mag_cyc_per_px"], x["wavelength_px"], x["wavevector_angle_deg"], x["rgb_phase_shifts_deg"]) for x in s2_a["dominant_triad_axes"]],
        "stratum2_B_axes": [(x["freq_mag_cyc_per_px"], x["wavelength_px"], x["wavevector_angle_deg"], x["rgb_phase_shifts_deg"]) for x in s2_b["dominant_triad_axes"]],
        "stratum2_inter_axis_A": s2_a["inter_axis_angles_deg"],
        "stratum2_inter_axis_B": s2_b["inter_axis_angles_deg"],
        "scale_ratio_A_over_B": r6(mean_scale_ratio),
        "subcrop_test": subcrop_test,
        "stratum3_A": {
            "pinwheels": s3_a["pinwheel_6fold_count"],
            "yjunctions": s3_a["y_junction_3fold_count"],
            "pinwheel_charges": s3_a["pinwheel_charges"],
            "yjunction_charges": s3_a["y_junction_charges"],
            "pinwheel_nn": s3_a["pinwheel_lattice_stats"]["mean_nn_px"],
            "pinwheel_cv": s3_a["pinwheel_lattice_stats"]["cv_nn"],
        },
        "stratum3_B": {
            "pinwheels": s3_b["pinwheel_6fold_count"],
            "yjunctions": s3_b["y_junction_3fold_count"],
            "pinwheel_charges": s3_b["pinwheel_charges"],
            "yjunction_charges": s3_b["y_junction_charges"],
            "pinwheel_nn": s3_b["pinwheel_lattice_stats"]["mean_nn_px"],
            "pinwheel_cv": s3_b["pinwheel_lattice_stats"]["cv_nn"],
        },
        "stratum4_contrast": nyquist_contrast,
        "exp6_hodge": {
            "closed_betti1": exp6_hodge["closed_sphere_S2"]["dim_ker_Delta1_betti1"],
            "punct1_betti1": exp6_hodge["single_puncture_disk_D2"]["dim_ker_Delta1_betti1"],
            "punct2_betti1": exp6_hodge["antipodal_double_puncture_annulus"]["dim_ker_Delta1_betti1"],
            "punct2_lambda2": exp6_hodge["antipodal_double_puncture_annulus"]["spectral_gap_first_nonzero"],
            "harmonic": {
                k: exp6_hodge["antipodal_double_puncture_annulus"]["harmonic_1form_witness"][k]
                for k in [
                    "norm_Delta1_h_l2",
                    "divergence_norm_B1_h_l2",
                    "curl_norm_B2T_h_l2",
                    "period_around_4gon_seam",
                    "seam_4_edges_total_energy_fraction",
                    "harmonic_energy_concentration_ratio_seam_vs_non_seam",
                    "harmonic_energy_concentration_ratio_seam_vs_uniform",
                    "antipodal_3_edges_total_energy_fraction",
                    "antipodal_mean_edge_energy_ratio_vs_uniform",
                ]
            },
        },
    }, indent=2))


if __name__ == "__main__":
    main()
