# Dome-World Preregistration — Program 1A (`PREREG_P1A_CLAIM_RELATIVE_IDENTIFIABILITY`)

- **Status:** `FROZEN_BEFORE_EXECUTION` (`2026-12-06T20:24:30-05:00`)
- **Territory:** *Geometry of Acquisition — Claim, Relation & Sequential Observation* (Independent Exploratory Estate)
- **Frozen Module (`v0.4`) SHA-256:** `80e2216bcd56fb55e4adaf233f025dc65c07251ec341b9469f6c1412aca49a3f`
- **Frozen Harness (`run_program_1a_claim_relative.mjs`) SHA-256:** `0fa9210c1e81015443b8a144b2669576c074a6be7f2d75569e5271b0f8f12d54`
- **Preserved Predecessors (Untouched):** `v0.1` (`59c70b27...`), `v0.2` (`1937ddf9...`), `v0.3` (`75cf0455...`)

## Design, Controls & Falsifiers
1. **CLAIM-02 Sweep:** Evaluate $M = [[1, 0]]$, $c = [1, \varepsilon]$ across $\varepsilon \in \{10^{-2}, 10^{-4}, 10^{-6}, 10^{-8}, 10^{-9}, 10^{-10}, 10^{-12}, 10^{-14}, 10^{-16}\}$ under five distinct strata (exact $\mathbb{Q}$, numerical retention at tolerance $10^{-9}$, exact-claim practical estimability, approximate estimability under bounded deterministic $\|x_\perp\|_2 \le B$ vs. Gaussian prior $\tau^2$, and explicitly substituted observable projection $c_\parallel$).
2. **Bound vs. Prior Separation Grid:** Sweep $B \in \{1, 10^3, 10^6, 10^9, 10^{12}, 10^{15}\}$ with matched scale $\tau = B$ on exact CLAIM-02 ($\varepsilon = 10^{-12}$) while keeping exact Stratum 3 worst-case error $=\infty$.
3. **Simultaneous Physical Scale Sweep:** Rescale $M \mapsto \alpha M$, $\Sigma \mapsto \alpha^2 \Sigma$ across $\alpha \in [10^{-12}, 10^{12}]$.
4. **Controls & Falsifiers:** Estimable claim under rank deficiency (invariant to $x_3 = 10^9$), nonzero kernel negative control $c=[0,0,1]$, proxy-vs-actual-SNR decoupling ($10^8\times$ signal swing), numerical rank eclipse $M=[[1,0],[1,10^{-13}]]$, indefinite covariance rejection, and undeclared-noise abstention.

*Non-authority boundary: offline synthetic mathematical qualification only; zero empirical replication credit; zero canonical Aperture mutation; human closure required.*
