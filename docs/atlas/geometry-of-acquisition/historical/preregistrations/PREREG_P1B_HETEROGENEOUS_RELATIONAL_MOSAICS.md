# Dome-World Preregistration — Program 1B (`PREREG_P1B_HETEROGENEOUS_RELATIONAL_MOSAICS`)

- **Status:** `FROZEN_BEFORE_EXECUTION` (`2026-12-06T20:24:30-05:00`)
- **Territory:** *Geometry of Acquisition — Claim, Relation & Sequential Observation* (Independent Exploratory Estate)
- **Frozen Module (`v0.4`) SHA-256:** `80e2216bcd56fb55e4adaf233f025dc65c07251ec341b9469f6c1412aca49a3f`
- **Frozen Harness (`run_program_1b_collective_mosaics.mjs`) SHA-256:** `b3444d44cc22d7782e19f45a8de724c7e399b671089e1eb8ab98c622ee6e11e8`
- **Fixed PRNG Seed / Null Budget:** `seed = 20261206`, `N = 500` draws, $\alpha = 0.01$.

## Design, Controls & Falsifiers
1. **Five-Way Subset Accounting:** Explicitly separate computational expenditure, shared-$\emptyset$ duplicate count ($r - 1$), duplicate nonempty overlap count, unique covered subsets, and omitted global subsets across disjoint and overlapping covers.
2. **Controls F1 / F2 & Mixed Mechanisms:** Contrast diagonal scaling artifact (F1), orthonormal decoupled mosaic (F2), cross-domain rank collapse, genuine geometric blowup, and mixed scaling + collinearity.
3. **GLS $\chi^2$ Gluing Test:** Calibrate empirical Type I error under pure Gaussian noise ($N=500$, $\alpha=0.01$, $\text{df}=1$) and sweep planted Čech $H^1$ cycle holonomy contradiction $\delta \in \{0, 0.1, 0.3, 0.6, 1.0, 2.0\}$.
4. **Controlled Collective-Coupling Constructions:** (a) Registry-sensitive 3-domain closed loop across $\theta \in [\pi/2 \dots 10^{-4}]$; (b) exact planted 3-way XOR parity falsifier proving zero 1-way/2-way signal ($R^2 = 0$) and complete 3-way signal ($R^2 = 1$).

*Non-authority boundary: offline synthetic mathematical qualification only; zero empirical replication credit; zero canonical Aperture mutation; human closure required.*
