# Dome-World Preregistration — Companion Assay XC1 (`PREREG_XC1_UNCERTAINTY_MISSPECIFICATION_SURFACE`)

- **Status:** `FROZEN_BEFORE_EXECUTION` (`2026-12-06T20:24:30-05:00`)
- **Territory:** *Geometry of Acquisition — Claim, Relation & Sequential Observation* (Independent Exploratory Estate)
- **Frozen Module (`v0.4`) SHA-256:** `80e2216bcd56fb55e4adaf233f025dc65c07251ec341b9469f6c1412aca49a3f`
- **Frozen Harness (`run_companion_xc1_misspecification.mjs`) SHA-256:** `01227409cc88930fc55f58819b7ed7f38ac60961606da2202fb4123a1ee2f3bc`
- **Separate Preserved Historical Witnesses:** `23.3%` (`v0.1` matched $\rho = 0.9$, $N=120$) and `22.0%` (`v0.2` matched $\rho = 0.9$) remain strictly preserved historical witnesses, never merged into fresh XC1 cells.

## Design, CRN Decomposition & Classification Criteria
- **Common Random Numbers (CRN):** $N = 500$ paired Gaussian draws per cell (fixed seeds `20261206` and `20269125`).
- **Five-Estimator Comparison Per Cell:** (1) Unweighted select + OLS; (2) Assumed-cov select + OLS (selection-only); (3) Unweighted select + Assumed-cov GLS (estimator-only); (4) Assumed-cov select + Assumed-cov GLS (combined); (5) Oracle (true-cov select + true-cov GLS).
- **Two Independent Covariance Families:**
  1. 2D Equicorrelated grid: $6 \times 6 = 36$ cells over $\rho \in \{-0.8, -0.4, 0.0, 0.4, 0.8, 0.9\}$ with signed candidate bank $\{[0,1], [1,1], [-1,1]\}$.
  2. 3D Heteroscedastic AR(1) grid: $48$ cells over $\rho \in \{-0.6, 0.0, 0.6, 0.85\}$ and variance ratio $\in \{1.0, 4.0\}$ (both matched and homoscedastic-misspecified variance ratio).
- **Region Classification:** `FAVORABLE` ($>2\,\text{SE}$ RMSE decrease), `UNFAVORABLE` ($>2\,\text{SE}$ RMSE increase), `INDIFFERENT` ($|\Delta\%| \le 1\%$ and $2\,\text{SE}/\text{RMSE} \le 2.5\%$), or `UNRESOLVED_WITHIN_MC_UNCERTAINTY`.

*Non-authority boundary: offline synthetic mathematical qualification only; zero empirical replication credit; zero canonical Aperture mutation; human closure required.*
