import Lake
open Lake DSL

package «zeta_fadt» where
  -- Formal Lean 4 verification package for TD613 Universal ZETA-BO Theorem,
  -- FADT Union-Intersection Fiber Gap, H1-H4 Hypotheses & NS-01..NS-07 Refutations.

@[default_target]
lean_lib «ZetaBoUniversalTheorem» where
  srcDir := "."

@[default_target]
lean_lib «F613DisclinationBurauTheorem» where
  srcDir := "."
