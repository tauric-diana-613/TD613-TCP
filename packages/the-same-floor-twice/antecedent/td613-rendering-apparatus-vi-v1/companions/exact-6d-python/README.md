# Optional Exact 6D→3D Projection & Phason Acceptance-Window Companion (Python)

This optional companion preserves two exact algebraic mathematical modules from canonical `516f39ad5`:

1. **`engine/projector.py`** *(Python >= 3.10 standard library ONLY — `fractions.Fraction`, zero third-party packages)*
   - Exact $G$-orthogonal subspace projector $P = B(B^T G B)^{-1} B^T G$ and exact rational residual $r = x - Px$.
   - Membership (`r == 0`) is decided strictly over $\mathbb{Q}$ with zero floating-point rounding.
2. **`bridge/phason_gate_exact.py`** *(Requires Python >= 3.10 + `sympy` — see `requirements.txt`)*
   - Exact 6D→3D icosahedral cut-and-project matrices $B_\parallel = c_\parallel B_{\parallel,\text{raw}}$ and $B_\perp = c_\perp B_{\perp,\text{raw}}$ over $\mathbb{Q}(\tau) = \mathbb{Q}(\sqrt{5})$ ($c_\parallel = 1/\sqrt{2(2+\tau)}$, $c_\perp = 1/\sqrt{2(2+\tau')}$).
   - Exact algebraic-sign phason acceptance-window membership (`in_window_exact`, `custody_coord`, `phason_event`, schema `schemas/phason-gate.schema.json`).

## Standing & Boundaries
- **No Browser Float Impersonation:** Floating-point browser visuals may display or illustrate exact receipts emitted by these modules, but must **never** recompute or impersonate exact algebraic acceptance-window proof in IEEE-754 float64.
- **Unresolved Research Horizon:** Integrated 6D phasonic supermoiré / Cupola rendering (`G-084`, `G-087`, `H-09`) remains **HELD / unrealized** and is intentionally NOT synthesized here.
- **Native Execution:** Run `python3 engine/projector.py` (stdlib) or `pip install -r requirements.txt && python3 bridge/phason_gate_exact.py` in an environment with `sympy`.
