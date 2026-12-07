# Portable Investigation Packet — WILD-FIELD-ATLAS-V1.0-POST-V07-REST
- **Investigator:** Kenough (Atlas Qualification Encounter)
- **Exported:** 2026-12-07T03:39:52.377Z
- **Active Room:** room-cabinet
- **Authority:** Visiting Packet Only · Non-Mutating · `empirical_replication_credit = 0`

## Unresolved Question / Next Investigation
Investigate Territory T1 (Sequential Precision-Examination Duality) and Territory T2 (exact float64 Cholesky stability window for correlation-assisted de-eclipsing of CLAIM-05).

## Captured Entries (7)
### 1. [CARTOGRAPHY_MILESTONE] Zero-Innovation Complementarity Theorem
```json
{
  "id": "zero_innov_comp",
  "status": "QUALIFIED_MATHEMATICAL",
  "origin": "v0.7 Section IV: h_eff + lambda_ncp/(delta^2/s) === 1",
  "unlocked": "Proved zero-innovation row uniquely maximizes unconfounded row-anomaly examination power (100% residual fraction, 5.263 δ²)."
}
```
### 2. [CHAMBER_A_CLAIM] Claim Audit (PRACTICALLY_UNRECOVERABLE_SMALL_COEFFICIENT_VARIANCE_ECLIPSE)
```json
{
  "M": [
    [
      1,
      0
    ],
    [
      0,
      1e-13
    ]
  ],
  "c": [
    1,
    5e-10
  ],
  "opts": {
    "noise_model": "UNIT_ISOTROPIC",
    "exact_q_kkt_max_dim": 24,
    "nullspace_latent_l2_bound": 100,
    "nullspace_prior_variance": 4
  },
  "v07": {
    "schema": "td613.wild-field-atlas.math-kernel/v1.0",
    "stratum_1_exact_algebraic_Q": {
      "certified": true,
      "certification_method": "DENSE_EXACT_Q_RREF",
      "status": "EXACTLY_ESTIMABLE_OVER_Q",
      "exact_full_operator_rank_Q": 2,
      "exact_min_nullspace_exposure_per_unit_latent": 0,
      "component_count": 2
    },
    "stratum_2_numerical_retention_and_truncation": {
      "declared_relative_tolerance": 1e-9,
      "exact_operator_rank_Q": 2,
      "numerical_rank_float64": 1,
      "whitened_numerical_rank_float64": 1,
      "operator_numerical_truncation_detected": true,
      "claim_projection_norm_truncated": 5e-10,
      "nullspace_or_truncated_fraction": 5e-10,
      "within_retention_tolerance": true,
      "small_coefficient_truncation_exposure_detected": true
    },
    "stratum_3_exact_claim_statistical_estimability": {
      "status": "PRACTICALLY_UNRECOVERABLE_SMALL_COEFFICIENT_VARIANCE_ECLIPSE",
      "exact_algebraic_nullspace_component_norm": 0,
      "small_coefficient_variance_eclipse_detected": true,
      "exact_kkt_q_resolution": {
        "resolved": true,
        "kkt_identity_verified": true,
        "exact_blue_variance_Q": "25000001",
        "exact_blue_weights_Q": [
          "1",
          "5000"
        ]
      },
      "retained_subspace_projected_std": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "FINITE",
        "value": 1
      },
      "retained_subspace_projected_variance": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "FINITE",
        "value": 1
      },
      "truncated_direction_variance_contribution": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "FINITE",
        "value": 25000000
      },
      "omitted_variance_fraction": 0.99999996,
      "exact_claim_blue_std": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "FINITE",
        "value": 5000.000099999998
      },
      "exact_claim_blue_variance": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "FINITE",
        "value": 25000001
      },
      "exact_claim_worst_case_nullspace_error": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "NOT_APPLICABLE",
        "reason": "NOT_APPLICABLE"
      },
      "practical_recovery_refused": true
    },
    "stratum_4_approximate_estimability": {
      "bounded_deterministic_latent_model": {
        "declared": true,
        "omitted_direction_class": "FLOAT64_TRUNCATED_SINGULAR_DIRECTION",
        "bound_B": 100,
        "worst_case_omitted_bias": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 5.0000000000000004e-8
        },
        "worst_case_rmse_bound": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 1.000000000000001
        },
        "cannot_substitute_for_exact_claim_guarantee": true
      },
      "probabilistic_prior_model": {
        "declared": true,
        "omitted_direction_class": "FLOAT64_TRUNCATED_SINGULAR_DIRECTION",
        "tau2": 4,
        "prior_omitted_variance": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 1e-18
        },
        "bayes_expected_rmse": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 1
        },
        "cannot_substitute_for_exact_claim_guarantee": true
      }
    },
    "stratum_5_substituted_or_truncated_estimator": {
      "substitution_mechanism": "DELIBERATE_FLOAT64_TRUNCATED_ESTIMATOR_SUBSTITUTION",
      "float64_dropped_component_norm": 5e-10,
      "unbounded_latent_worst_case_truncation_bias": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "UNBOUNDED_POSITIVE_INFINITY",
        "sign": "+"
      },
      "omitted_exact_variance_if_substituted": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "FINITE",
        "value": 25000000
      }
    }
  },
  "v06_replay": {
    "edition": "v0.6 (HISTORICAL_DEFECT_REPLAY)",
    "stratum_1_status": "EXACTLY_ESTIMABLE_OVER_Q",
    "stratum_3_status": "PRACTICALLY_ESTIMABLE_EXACT_CLAIM_CERTIFIED",
    "reported_exact_claim_blue_std": {
      "__math_scalar": true,
      "codec": "td613.acquisition-geometry.math-scalar/v1",
      "kind": "FINITE",
      "value": 1
    },
    "practical_recovery_refused": false,
    "stratum_5_mechanism": "NONE_EXACT_CLAIM_RETAINED",
    "stratum_4_present": false
  }
}
```
### 3. [CHAMBER_F_COMPLEMENTARITY] Complementarity α=0.9, ρ=0.9
```json
{
  "alpha": 0.9,
  "rho": 0.9,
  "delta": 1.5,
  "tAlpha": 0.05,
  "res": {
    "valid": true,
    "exact_algebraic_and_statistical_geometry_Q": {
      "before": {
        "resolved": true,
        "status": "EXACT_Q_FULL_RANK_FINITE_VARIANCE",
        "rows": 2,
        "latent_dimension": 2,
        "rank_Q": 2,
        "nullity_Q": 0,
        "residual_df_Q": 0,
        "all_kkt_identities_verified": true,
        "exact_coordinate_variances_Q": [
          "1",
          "1"
        ],
        "exact_total_blue_variance_Q": "2",
        "exact_total_blue_variance_float": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 2
        }
      },
      "after": {
        "resolved": true,
        "status": "EXACT_Q_FULL_RANK_FINITE_VARIANCE",
        "rows": 3,
        "latent_dimension": 2,
        "rank_Q": 2,
        "nullity_Q": 0,
        "residual_df_Q": 1,
        "all_kkt_identities_verified": true,
        "exact_coordinate_variances_Q": [
          "1",
          "1"
        ],
        "exact_total_blue_variance_Q": "2",
        "exact_total_blue_variance_float": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 2
        }
      },
      "delta_rank_Q": 0,
      "delta_residual_df_Q": 1
    },
    "numerical_float64_retained_geometry": {
      "before": {
        "numerical_rank_float64": 2,
        "numerical_nullity_float64": 0,
        "numerical_residual_df_float64": 0,
        "kappa_eff": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 1
        },
        "retained_subspace_mse": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 2
        },
        "ols_true_mse": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 2
        }
      },
      "after": {
        "numerical_rank_float64": 2,
        "numerical_nullity_float64": 0,
        "numerical_residual_df_float64": 1,
        "numerical_rank_eclipse_detected": false,
        "full_state_float64_status": "FLOAT64_FULL_RANK_RESOLVED",
        "kappa_eff": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 1
        },
        "retained_subspace_mse": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 2
        },
        "full_state_gls_mse": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 2
        },
        "ols_true_mse": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 2.0469765880162383
        }
      },
      "truncation_distorted_rank_df": false
    },
    "schur_complement_innovation_and_examination": {
      "schur_complement_s": 0.18999999999999995,
      "noise_implied_prediction": [
        0.9,
        0
      ],
      "conditional_innovation_a_tilde": [
        0,
        0
      ],
      "zero_innovation_row_detected": true,
      "delta_J_eigenvalues": [
        0,
        0
      ],
      "estimation_leverage_h_eff": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "FINITE",
        "value": 0
      },
      "residual_examination_fraction": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "FINITE",
        "value": 1
      },
      "row_anomaly_ncp_per_unit_delta_sq": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "FINITE",
        "value": 5.263157894736843
      },
      "ncp_at_declared_delta": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "FINITE",
        "value": 11.842105263157897
      },
      "detection_power_at_alpha": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "FINITE",
        "value": 0.9307329480139019
      },
      "complementarity_verified": true
    }
  }
}
```
### 4. [COMPARATIVE_WORKBENCH_ENCOUNTER] Estimation–Examination Complementarity × Sequential Acquisition
```json
{
  "composition_id": "COMPLEMENTARITY_X_SEQUENTIAL",
  "composition_class": "EXECUTABLE_MATHEMATICAL_COMPOSITION",
  "title": "Estimation–Examination Complementarity × Sequential Acquisition",
  "new_finding_tag": "SEQUENTIAL_PRECISION_EXAMINATION_DUALITY_THEOREM",
  "inputs": {
    "rho": 0.9,
    "probe_alpha": 0.5,
    "step1_precision_gain": 2,
    "anomaly_delta": 1.5
  },
  "direct_step1": {
    "leverage_h": 0.457143,
    "examination_fraction": 0.542857,
    "ncp": {
      "__math_scalar": true,
      "codec": "td613.acquisition-geometry.math-scalar/v1",
      "kind": "FINITE",
      "value": 6.428571428571429
    },
    "detection_power_alpha05": 0.717527
  },
  "after_step1_precision_row": {
    "leverage_h": 0.144144,
    "examination_fraction": 0.855856,
    "ncp": {
      "__math_scalar": true,
      "codec": "td613.acquisition-geometry.math-scalar/v1",
      "kind": "FINITE",
      "value": 10.135135135135137
    },
    "detection_power_alpha05": 0.88945
  },
  "after_step1_zero_innovation_row": {
    "examination_fraction": 0.542857,
    "detection_power_alpha05": 0.717527
  },
  "examination_fraction_gain_from_prior_precision": 0.312999,
  "detection_power_gain_from_prior_precision": 0.171924,
  "theorem_verified": true
}
```
### 5. [COMPARATIVE_WORKBENCH_ENCOUNTER] Numerical Eclipse (CLAIM-05) × Conditional Innovation (Control Variate)
```json
{
  "composition_id": "ECLIPSE_X_INNOVATION",
  "composition_class": "EXECUTABLE_MATHEMATICAL_COMPOSITION",
  "title": "Numerical Eclipse (CLAIM-05) × Conditional Innovation (Control Variate)",
  "new_finding_tag": "CORRELATION_ASSISTED_DE_ECLIPSING_AND_INNOVATION_ECLIPSE",
  "inputs": {
    "sigma2": 1e-13,
    "alpha": 5e-10,
    "rho23": 0.9999
  },
  "claim05_before_exact_sd": {
    "__math_scalar": true,
    "codec": "td613.acquisition-geometry.math-scalar/v1",
    "kind": "FINITE",
    "value": 5000.000099999998
  },
  "claim05_after_zero_signal_control_variate_exact_sd": {
    "__math_scalar": true,
    "codec": "td613.acquisition-geometry.math-scalar/v1",
    "kind": "FINITE",
    "value": 70.71598122065478
  },
  "sd_reduction_factor": 70.7054,
  "whitened_sigma2_after": 7.071244595191452e-12,
  "de_eclipsed_above_float64_svd_threshold": true,
  "base_stratum3_status": "PRACTICALLY_UNRECOVERABLE_SMALL_COEFFICIENT_VARIANCE_ECLIPSE",
  "after_stratum3_status": "EXACT_CLAIM_CERTIFIED_ORTHOGONAL_TO_FLOAT64_TRUNCATED_DIRECTION",
  "reverse_phenomenon_note": "Conversely, as rho_13 -> 1 (s = 2.00e-14), pure noise correlation scales whitened x1 precision by 7.07e+6, which can trigger dynamic-range float64 eclipse on untouched x2 even when raw M = [[1,0],[0,1],[0,0]] has raw kappa = 1!"
}
```
### 6. [VISITING_RESEARCHER_SPECULATIVE_PROPOSITION] Sequential Precision-Examination Duality Under Correlated Step Drift
```json
{
  "speculative_only": true,
  "active_pairing": "ECLIPSE_X_INNOVATION",
  "proposition_and_falsifier": "Test whether step-1 precision acquisition still increases step-2 examination power when step-2 noise covariance drifts toward step-1 error (reducing Schur complement s_2 faster than leverage h_eff)."
}
```
### 7. [CUSTOM_COUNTEREXAMPLE_PROBE] Custom Probe: [1,5e-10]
```json
{
  "M": [
    [
      1,
      0
    ],
    [
      0,
      1e-13
    ]
  ],
  "c": [
    1,
    5e-10
  ],
  "res": {
    "evaluation_v07": {
      "schema": "td613.wild-field-atlas.math-kernel/v1.0",
      "stratum_1_exact_algebraic_Q": {
        "certified": true,
        "certification_method": "DENSE_EXACT_Q_RREF",
        "status": "EXACTLY_ESTIMABLE_OVER_Q",
        "exact_full_operator_rank_Q": 2,
        "exact_min_nullspace_exposure_per_unit_latent": 0,
        "component_count": 2
      },
      "stratum_2_numerical_retention_and_truncation": {
        "declared_relative_tolerance": 1e-9,
        "exact_operator_rank_Q": 2,
        "numerical_rank_float64": 1,
        "whitened_numerical_rank_float64": 1,
        "operator_numerical_truncation_detected": true,
        "claim_projection_norm_truncated": 5e-10,
        "nullspace_or_truncated_fraction": 5e-10,
        "within_retention_tolerance": true,
        "small_coefficient_truncation_exposure_detected": true
      },
      "stratum_3_exact_claim_statistical_estimability": {
        "status": "PRACTICALLY_UNRECOVERABLE_SMALL_COEFFICIENT_VARIANCE_ECLIPSE",
        "exact_algebraic_nullspace_component_norm": 0,
        "small_coefficient_variance_eclipse_detected": true,
        "exact_kkt_q_resolution": {
          "resolved": true,
          "kkt_identity_verified": true,
          "exact_blue_variance_Q": "25000001",
          "exact_blue_weights_Q": [
            "1",
            "5000"
          ]
        },
        "retained_subspace_projected_std": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 1
        },
        "retained_subspace_projected_variance": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 1
        },
        "truncated_direction_variance_contribution": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 25000000
        },
        "omitted_variance_fraction": 0.99999996,
        "exact_claim_blue_std": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 5000.000099999998
        },
        "exact_claim_blue_variance": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 25000001
        },
        "exact_claim_worst_case_nullspace_error": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "NOT_APPLICABLE",
          "reason": "NOT_APPLICABLE"
        },
        "practical_recovery_refused": true
      },
      "stratum_4_approximate_estimability": {
        "bounded_deterministic_latent_model": {
          "declared": false,
          "omitted_direction_class": "FLOAT64_TRUNCATED_SINGULAR_DIRECTION",
          "status": "NOT_DECLARED"
        },
        "probabilistic_prior_model": {
          "declared": false,
          "omitted_direction_class": "FLOAT64_TRUNCATED_SINGULAR_DIRECTION",
          "status": "NOT_DECLARED"
        }
      },
      "stratum_5_substituted_or_truncated_estimator": {
        "substitution_mechanism": "DELIBERATE_FLOAT64_TRUNCATED_ESTIMATOR_SUBSTITUTION",
        "float64_dropped_component_norm": 5e-10,
        "unbounded_latent_worst_case_truncation_bias": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "UNBOUNDED_POSITIVE_INFINITY",
          "sign": "+"
        },
        "omitted_exact_variance_if_substituted": {
          "__math_scalar": true,
          "codec": "td613.acquisition-geometry.math-scalar/v1",
          "kind": "FINITE",
          "value": 25000000
        }
      }
    },
    "exact_operator_geometry_Q": {
      "resolved": true,
      "status": "EXACT_Q_FULL_RANK_FINITE_VARIANCE",
      "rows": 2,
      "latent_dimension": 2,
      "rank_Q": 2,
      "nullity_Q": 0,
      "residual_df_Q": 0,
      "all_kkt_identities_verified": true,
      "exact_coordinate_variances_Q": [
        "1",
        "100000000000000000000000000"
      ],
      "exact_total_blue_variance_Q": "100000000000000000000000001",
      "exact_total_blue_variance_float": {
        "__math_scalar": true,
        "codec": "td613.acquisition-geometry.math-scalar/v1",
        "kind": "FINITE",
        "value": 1e+26
      }
    },
    "distinctions_challenged": [
      "CLAIM-05 (Small-coefficient variance eclipse on truncated direction)",
      "GEO-01 (Exact operator rank exceeds float64 retained rank)"
    ]
  }
}
```

OPERAHOUSE ≠ OPERA ≠ PERFORMER · 𝌋‌⟐