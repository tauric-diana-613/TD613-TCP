/**
 * TD613 Wild Field — Recon Salon V3
 * Plane 2: Exact BigInt Algebraic, Pell-Normalized, Quotient & 4-Valued Mahler Engine
 *
 * Implements:
 *   2A. Exact Rat & Q(sqrt5) (QS5) arithmetic + K1 indefinite trace vs q-normalized Pell metric family
 *   2B. Strict 3-coordinate separation: rational projection closure, parity over-capture, encoder faithfulness
 *   2C. Independent 4-valued float-free Mahler certifier (unit M=1, < phi, >= phi, budget/bit exhaustion)
 *       closing plastic-cubic, negated-Salem, repeated-root, and equality-boundary cases
 *   2D. Relational path-join Mobius engine (Socket E6 x e_6) & 4-coordinate quotient geometry
 *       (Boolean compatibility, cardinality multiplicity, probability weighting, unfolding cost / NESS curl)
 */

import {
  RECON_PLANES,
  createReconIR,
  defaultHeldFirebreaks,
  encodeMathScalar,
  deepFreeze,
} from './recon-ir.js';

// ============================================================================
// Exact Rat (BigInt Q) and QS5 (Q(sqrt5)) Primitives — Zero Floats on Gates
// ============================================================================

export function bigGcd(a, b) {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export class Rat {
  constructor(n, d = 1n) {
    const bn = BigInt(n);
    const bd = BigInt(d);
    if (bd === 0n) throw new Error('RAT_ZERO_DENOMINATOR');
    const sn = bd < 0n ? -bn : bn;
    const sd = bd < 0n ? -bd : bd;
    const g = bigGcd(sn, sd);
    this.n = sn / g;
    this.d = sd / g;
  }
  add(o) { return new Rat(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new Rat(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Rat(this.n * o.n, this.d * o.d); }
  div(o) { return new Rat(this.n * o.d, this.d * o.n); }
  neg() { return new Rat(-this.n, this.d); }
  eq(o) { return this.n === o.n && this.d === o.d; }
  lt(o) { return this.n * o.d < o.n * this.d; }
  le(o) { return this.n * o.d <= o.n * this.d; }
  gt(o) { return this.n * o.d > o.n * this.d; }
  ge(o) { return this.n * o.d >= o.n * this.d; }
  isZero() { return this.n === 0n; }
  maxBitLength() {
    const nb = this.n < 0n ? (-this.n).toString(2).length : this.n.toString(2).length;
    const db = this.d.toString(2).length;
    return Math.max(nb, db);
  }
  toFloatDisplay() { return Number(this.n) / Number(this.d); }
  toString() { return this.d === 1n ? `${this.n}` : `${this.n}/${this.d}`; }
}

export const Q = (n, d = 1n) => new Rat(n, d);

export function signQsqrt5(a, b) {
  if (a === 0n && b === 0n) return 0;
  if (b === 0n) return a > 0n ? 1 : -1;
  if (a === 0n) return b > 0n ? 1 : -1;
  if (a > 0n && b > 0n) return 1;
  if (a < 0n && b < 0n) return -1;
  const lhs = a * a;
  const rhs = 5n * b * b;
  if (a > 0n) return lhs > rhs ? 1 : lhs < rhs ? -1 : 0;
  return rhs > lhs ? 1 : rhs < lhs ? -1 : 0;
}

export class QS5 {
  constructor(a, b = Q(0n)) {
    this.a = a instanceof Rat ? a : Q(a);
    this.b = b instanceof Rat ? b : Q(b);
  }
  add(o) { return new QS5(this.a.add(o.a), this.b.add(o.b)); }
  sub(o) { return new QS5(this.a.sub(o.a), this.b.sub(o.b)); }
  mul(o) {
    return new QS5(
      this.a.mul(o.a).add(Q(5n).mul(this.b.mul(o.b))),
      this.a.mul(o.b).add(this.b.mul(o.a))
    );
  }
  div(o) {
    const den = o.a.mul(o.a).sub(Q(5n).mul(o.b.mul(o.b)));
    if (den.isZero()) throw new Error('QS5_ZERO_DIVISOR');
    const num = this.mul(new QS5(o.a, o.b.neg()));
    return new QS5(num.a.div(den), num.b.div(den));
  }
  neg() { return new QS5(this.a.neg(), this.b.neg()); }
  isZero() { return this.a.isZero() && this.b.isZero(); }
  isRational() { return this.b.isZero(); }
  eq(o) { return this.a.eq(o.a) && this.b.eq(o.b); }
  sign() { return signQsqrt5(this.a.n * this.b.d, this.b.n * this.a.d); }
  maxBitLength() { return Math.max(this.a.maxBitLength(), this.b.maxBitLength()); }
  toFloatDisplay() { return this.a.toFloatDisplay() + this.b.toFloatDisplay() * Math.sqrt(5); }
  toString() { return this.b.isZero() ? this.a.toString() : `${this.a} + (${this.b})*sqrt5`; }
}

// ============================================================================
// 2A & 2B. Exact K1 Number-Field Geometry, q-Normalized Pell Metrics,
//          Galois Parity IFF Theorem & 3-Coordinate Separation
// ============================================================================

const G0_DIAG = [4n, 8n, 12n, 24n];

export const K1_METRIC_SPECS = Object.freeze({
  PELL_LOWER_17_38: Object.freeze({ q: 17n, p: 38n, kind: 'PELL_LOWER_CONVERGENT', distortion_display: 1.0003462 }),
  PELL_UPPER_4_9: Object.freeze({ q: 4n, p: 9n, kind: 'PELL_UPPER_CONVERGENT', distortion_display: 1.0062306 }),
  PELL_LOWER_305_682: Object.freeze({ q: 305n, p: 682n, kind: 'PELL_LOWER_CONVERGENT', distortion_display: 1.00000107 }),
  PELL_UPPER_72_161: Object.freeze({ q: 72n, p: 161n, kind: 'PELL_UPPER_CONVERGENT', distortion_display: 1.00001929 }),
  EVELYN_1_2_5_11: Object.freeze({ q: 1n, weights: [1n, 2n, 5n, 11n], kind: 'LEGACY_FLOOR_NON_PELL', distortion_display: 1.118034 }),
  T2_CANONICAL_QS5: Object.freeze({ kind: 'CANONICAL_MINKOWSKI_QSQRT5', distortion_display: 1.0 }),
  NAIVE_INDEFINITE_TRACE: Object.freeze({ kind: 'WITHDRAWN_INDEFINITE_12_4_TRACE', distortion_display: Infinity }),
});

/**
 * Build exact q-normalized Pell diagonal metric over Rat (or QS5 for T2, or 16x16 naive trace).
 * Normalization by q ensures G_norm(x) <= T2(x) for lower convergents and >= T2(x) for upper
 * convergents directly on the canonical T2 scale without scale inflation.
 */
export function buildK1MetricDiagonalQS5(metricMode = 'PELL_LOWER_17_38') {
  const spec = K1_METRIC_SPECS[metricMode];
  if (!spec) throw new Error(`UNKNOWN_K1_METRIC_MODE: ${metricMode}`);
  const diag = [];
  if (metricMode === 'T2_CANONICAL_QS5') {
    const scales = [new QS5(Q(1n)), new QS5(Q(0n), Q(1n)), new QS5(Q(5n)), new QS5(Q(0n), Q(5n))];
    for (let j = 0; j < 4; j += 1) {
      for (let r = 0; r < 4; r += 1) {
        diag.push(scales[j].mul(new QS5(Q(4n * G0_DIAG[r]))));
      }
    }
    return diag;
  }
  const weights = spec.weights
    ? spec.weights.map((w) => Q(w, spec.q))
    : [Q(1n), Q(spec.p, spec.q), Q(5n), Q(5n * spec.p, spec.q)];
  for (let j = 0; j < 4; j += 1) {
    for (let r = 0; r < 4; r += 1) {
      diag.push(new QS5(Q(4n * G0_DIAG[r]).mul(weights[j])));
    }
  }
  return diag;
}

export function buildK1NaiveTraceMatrix() {
  const Gf = [
    [4n, 0n, 0n, 0n],
    [0n, 0n, 0n, 20n],
    [0n, 0n, 20n, 0n],
    [0n, 20n, 0n, 0n],
  ];
  const G = Array.from({ length: 16 }, () => Array.from({ length: 16 }, () => Q(0n)));
  for (let j1 = 0; j1 < 4; j1 += 1) {
    for (let j2 = 0; j2 < 4; j2 += 1) {
      for (let r = 0; r < 4; r += 1) {
        G[4 * j1 + r][4 * j2 + r] = Q(Gf[j1][j2] * G0_DIAG[r]);
      }
    }
  }
  return G;
}

function invertMatrixQS5(M) {
  const n = M.length;
  const one = new QS5(Q(1n));
  const zero = new QS5(Q(0n));
  const A = M.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? one : zero))]);
  for (let col = 0; col < n; col += 1) {
    let piv = -1;
    for (let r = col; r < n; r += 1) {
      if (!A[r][col].isZero()) {
        piv = r;
        break;
      }
    }
    if (piv === -1) return null;
    [A[col], A[piv]] = [A[piv], A[col]];
    const invP = one.div(A[col][col]);
    A[col] = A[col].map((x) => x.mul(invP));
    for (let r = 0; r < n; r += 1) {
      if (r !== col && !A[r][col].isZero()) {
        const f = A[r][col];
        A[r] = A[r].map((x, j) => x.sub(f.mul(A[col][j])));
      }
    }
  }
  return A.map((row) => row.slice(n));
}

function projectWithDiagMetricQS5(cols, diagG) {
  const d = diagG.length;
  const k = cols.length;
  const zero = new QS5(Q(0n));
  const BtGB = Array.from({ length: k }, (_, a) =>
    Array.from({ length: k }, (__, b) => {
      let s = zero;
      for (let i = 0; i < d; i += 1) s = s.add(cols[a][i].mul(diagG[i]).mul(cols[b][i]));
      return s;
    })
  );
  const inv = invertMatrixQS5(BtGB);
  if (!inv) return null;
  return Array.from({ length: d }, (_, i) =>
    Array.from({ length: d }, (__, j) => {
      let s = zero;
      for (let a = 0; a < k; a += 1) {
        for (let b = 0; b < k; b += 1) {
          s = s.add(cols[a][i].mul(inv[a][b]).mul(cols[b][j]).mul(diagG[j]));
        }
      }
      return s;
    })
  );
}

function toQS5Vec16(vec) {
  if (!Array.isArray(vec) || vec.length !== 16) throw new Error('K1_VECTOR_MUST_HAVE_LENGTH_16');
  return vec.map((v) => {
    if (typeof v === 'number' && !Number.isInteger(v)) {
      throw new Error('G8_FLOAT_REJECTED_IN_K1_EXACT_GATE');
    }
    if (v instanceof Rat) return new QS5(v);
    if (v instanceof QS5) return v;
    return new QS5(Q(BigInt(v)));
  });
}

function applyTauInvolution16(v) {
  // tau(sum u_j alpha^j) = u_0 - u_1 alpha + u_2 alpha^2 - u_3 alpha^3
  return v.map((x, idx) => (Math.floor(idx / 4) % 2 === 1 ? x.neg() : x));
}

function paritySplitBasis16(cols) {
  const split = [];
  for (const col of cols) {
    const even = col.map((x, idx) => (Math.floor(idx / 4) % 2 === 0 ? x : new QS5(Q(0n))));
    const odd = col.map((x, idx) => (Math.floor(idx / 4) % 2 === 1 ? x : new QS5(Q(0n))));
    if (even.some((x) => !x.isZero())) split.push(even);
    if (odd.some((x) => !x.isZero())) split.push(odd);
  }
  return split;
}

function matVecQS5(M, v) {
  return M.map((row) => row.reduce((acc, mij, j) => acc.add(mij.mul(v[j])), new QS5(Q(0n))));
}

function diagNormSqQS5(v, diagG) {
  return v.reduce((acc, vi, i) => acc.add(vi.mul(vi).mul(diagG[i])), new QS5(Q(0n)));
}

function isTauInvariantSubspace(cols) {
  const diag = buildK1MetricDiagonalQS5('PELL_LOWER_17_38');
  const P = projectWithDiagMetricQS5(cols, diag);
  if (!P) return false;
  for (const col of cols) {
    const tCol = applyTauInvolution16(col);
    const proj = matVecQS5(P, tCol);
    for (let i = 0; i < 16; i += 1) {
      if (!proj[i].eq(tCol[i])) return false;
    }
  }
  return true;
}

/**
 * Exact K1 Rational / T2 Projector with strict separation of:
 *   1) rational_projection_closure
 *   2) parity_over_capture_audit
 *   3) encoder_faithfulness_boundary
 */
export async function projectK1Exact({
  basisCols,
  targetVec,
  metricMode = 'PELL_LOWER_17_38',
  encoderMetadata = null,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  if (!Array.isArray(basisCols) || basisCols.length === 0) {
    throw new Error('BASIS_COLS_REQUIRED');
  }
  if (metricMode === 'NAIVE_INDEFINITE_TRACE') {
    throw new Error('WITHDRAWN_NAIVE_INDEFINITE_TRACE_FORBIDDEN_ON_GATE');
  }
  const cols = basisCols.map(toQS5Vec16);
  const x = toQS5Vec16(targetVec);

  const diagMetric = buildK1MetricDiagonalQS5(metricMode);
  const P = projectWithDiagMetricQS5(cols, diagMetric);
  if (!P) throw new Error('SINGULAR_BASIS_GRAM_IN_K1');

  const Px = matVecQS5(P, x);
  const residual = x.map((xi, i) => xi.sub(Px[i]));
  const residualNorm = diagNormSqQS5(residual, diagMetric);

  // Compare against canonical T2 over Q(sqrt5)
  const diagT2 = buildK1MetricDiagonalQS5('T2_CANONICAL_QS5');
  const P_T2 = projectWithDiagMetricQS5(cols, diagT2);
  const P_T2_isRational = P_T2.every((row) => row.every((cell) => cell.isRational()));
  const basisIsTauInvariant = isTauInvariantSubspace(cols);
  const matchesT2Identically = P.every((row, i) => row.every((cell, j) => cell.eq(P_T2[i][j])));
  const xNormT2 = diagNormSqQS5(residual, diagT2);

  // Parity-split over-capture audit
  const splitCols = paritySplitBasis16(cols);
  const P_split = projectWithDiagMetricQS5(splitCols, diagMetric);
  let paritySplitOvercapturesTauTarget = false;
  if (P_split) {
    const tauX = applyTauInvolution16(x);
    const projTauX = matVecQS5(P_split, tauX);
    const resTauX = tauX.map((ti, i) => ti.sub(projTauX[i]));
    const normTauX = diagNormSqQS5(resTauX, diagMetric);
    const baseProjTauX = matVecQS5(P, tauX);
    const baseNormTauX = diagNormSqQS5(tauX.map((ti, i) => ti.sub(baseProjTauX[i])), diagMetric);
    paritySplitOvercapturesTauTarget = !baseNormTauX.isZero() && normTauX.isZero();
  }

  const isQNormalized = metricMode !== 'T2_CANONICAL_QS5';
  const spec = K1_METRIC_SPECS[metricMode];
  const elapsedMs = performance.now() - t0;

  return createReconIR({
    plane: RECON_PLANES.P2_ALGEBRA,
    instrumentId: 'p2.k1_pell_normalized_exact_projector',
    epistemicCeiling: 'FORMAL_ALGEBRAIC_THEOREM',
    atlas05Context: {
      edition_provenance: {
        module: 'plane2-exact-algebra.js::projectK1Exact',
        metric_mode: metricMode,
        q_normalized: isQNormalized,
      },
      epistemic_coordinates: {
        basis_dim: cols.length,
        basis_is_tau_invariant: basisIsTauInvariant,
        t2_projector_is_rational: P_T2_isRational,
        galois_iff_verified: P_T2_isRational === basisIsTauInvariant,
      },
      covariance_and_nullity_state: {
        metric_kind: spec.kind,
        spectral_distortion_display: spec.distortion_display,
      },
      negative_control_outcomes: [],
      lineage_cluster_ids: ['k1_pell_exact_projector'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      residual_norm_exact: encodeMathScalar(residualNorm.isRational() ? residualNorm.a.toString() : null, {
        notApplicable: !residualNorm.isRational(),
      }),
      is_captured_zero: encodeMathScalar(residualNorm.isZero() ? 1 : 0),
    },
    payload: {
      metric_mode: metricMode,
      is_q_normalized: isQNormalized,
      normalization_divisor_q: spec.q ? spec.q.toString() : '1',
      rational_projection_closure: {
        projector_is_pure_Q: P.every((r) => r.every((c) => c.isRational())),
        t2_canonical_projector_is_pure_Q: P_T2_isRational,
        basis_is_tau_invariant: basisIsTauInvariant,
        galois_parity_iff_holds: P_T2_isRational === basisIsTauInvariant,
        matches_canonical_T2_identically: matchesT2Identically,
        residual_norm_str: residualNorm.toString(),
        residual_norm_float_display: residualNorm.toFloatDisplay(),
        residual_under_canonical_T2_str: xNormT2.toString(),
        residual_vec_str: residual.map((v) => v.toString()),
      },
      parity_over_capture_audit: {
        split_basis_dim: splitCols.length,
        parity_split_overcaptures_unseen_tau_conjugate: paritySplitOvercapturesTauTarget,
      },
      encoder_faithfulness_boundary: {
        encoder_quotient_loss_gamma_phi: encoderMetadata?.gamma_phi ?? 'UNMEASURED_EXTERNAL_TEXT_ENCODER',
        arithmetic_exactness_implies_faithful_encoding: false,
        faithful_encoding_certified: Boolean(encoderMetadata?.faithful_certified === true),
      },
    },
    elapsedMs,
    executedAtUtc,
  });
}

/**
 * Compare a q-normalized residual against an exact rational capacity floor,
 * failing closed if an unnormalized Pell metric is supplied.
 */
export async function compareNormalizedResidualAgainstFloor({
  residualIR,
  floorNumerator,
  floorDenominator = 1n,
  isQNormalizedFlagOverride = null,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  const isNorm = isQNormalizedFlagOverride !== null
    ? Boolean(isQNormalizedFlagOverride)
    : Boolean(residualIR?.payload?.is_q_normalized);
  const falsifiers = [];
  if (!isNorm) {
    falsifiers.push({
      id: 'FALSIFIER_P2_UNNORMALIZED_PELL_SCALE',
      passed: false,
      severity: 'BLOCK',
      message: 'Threshold comparison rejected: Pell metric residual was not normalized by convergent denominator q.',
    });
  } else {
    falsifiers.push({
      id: 'FALSIFIER_P2_UNNORMALIZED_PELL_SCALE',
      passed: true,
      severity: 'BLOCK',
      message: 'Residual verified on q-normalized canonical T2 scale.',
    });
  }
  const rStr = residualIR?.payload?.rational_projection_closure?.residual_norm_str;
  let clearsFloor = false;
  let floorRat = Q(floorNumerator, floorDenominator);
  if (rStr && /^-?\d+(\/\d+)?$/.test(rStr)) {
    const parts = rStr.split('/');
    const rRat = Q(BigInt(parts[0]), parts[1] ? BigInt(parts[1]) : 1n);
    clearsFloor = rRat.gt(floorRat);
  }
  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P2_ALGEBRA,
    instrumentId: 'p2.normalized_pell_floor_comparison',
    parents: residualIR ? [residualIR] : [],
    epistemicCeiling: 'FORMAL_ALGEBRAIC_THEOREM',
    atlas05Context: {
      edition_provenance: { module: 'plane2-exact-algebra.js::compareNormalizedResidualAgainstFloor' },
      epistemic_coordinates: {
        q_normalized: isNorm,
        clears_floor: isNorm ? clearsFloor : false,
      },
      covariance_and_nullity_state: residualIR?.atlas05_context?.covariance_and_nullity_state || { metric_kind: 'UNKNOWN' },
      negative_control_outcomes: [],
      lineage_cluster_ids: residualIR?.atlas05_context?.lineage_cluster_ids || ['k1_pell_floor'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      clears_floor: encodeMathScalar(isNorm && clearsFloor ? 1 : 0),
    },
    payload: {
      q_normalized: isNorm,
      floor_rat: floorRat.toString(),
      residual_norm_str: rStr ?? null,
      clears_floor: isNorm ? clearsFloor : null,
    },
    compositionalFalsifiers: falsifiers,
    elapsedMs,
    executedAtUtc,
  });
}

// ============================================================================
// 2C. Independent 4-Valued Float-Free Mahler-Floor Certifier
//     { CERTIFIED_UNIT_M_EQ_1, CERTIFIED_BELOW_PHI_VIOLATION,
//       CERTIFIED_AT_OR_ABOVE_PHI, UNRESOLVED_WITHIN_BUDGET }
// ============================================================================

function trimPolyB(p) {
  let i = 0;
  while (i < p.length - 1 && p[i] === 0n) i += 1;
  return p.slice(i);
}

function polyMulB(a, b) {
  const out = new Array(a.length + b.length - 1).fill(0n);
  for (let i = 0; i < a.length; i += 1) {
    for (let j = 0; j < b.length; j += 1) out[i + j] += a[i] * b[j];
  }
  return trimPolyB(out);
}

function polyDivExactMonicB(num, den) {
  const a = num.slice();
  const dLen = den.length - 1;
  if (a.length < den.length) return null;
  const q = new Array(a.length - dLen).fill(0n);
  for (let i = 0; i <= a.length - den.length; i += 1) {
    const c = a[i];
    q[i] = c;
    if (c !== 0n) {
      for (let j = 0; j <= dLen; j += 1) a[i + j] -= c * den[j];
    }
  }
  for (let i = a.length - dLen; i < a.length; i += 1) {
    if (a[i] !== 0n) return null;
  }
  return trimPolyB(q);
}

function buildCyclotomicsUpToDeg(maxDeg) {
  const phis = new Map();
  const limitN = Math.max(12, maxDeg * 6 + 10);
  for (let n = 1; n <= limitN; n += 1) {
    let poly = new Array(n + 1).fill(0n);
    poly[0] = 1n;
    poly[n] = -1n;
    for (let d = 1; d < n; d += 1) {
      if (n % d === 0 && phis.has(d)) {
        poly = polyDivExactMonicB(poly, phis.get(d));
      }
    }
    phis.set(n, poly);
  }
  return [...phis.values()].filter((p) => p.length - 1 <= maxDeg);
}

function stripMonomialAndCyclotomics(coeffsBig) {
  let p = coeffsBig.slice();
  let strippedZeroRoots = 0;
  while (p.length > 1 && p[p.length - 1] === 0n) {
    p.pop();
    strippedZeroRoots += 1;
  }
  if (p.length === 1) return { core: [1n], stripped_zero_roots: strippedZeroRoots, stripped_cyclotomics: 0 };
  const cycs = buildCyclotomicsUpToDeg(p.length - 1);
  let strippedCycs = 0;
  let changed = true;
  while (changed && p.length > 1) {
    changed = false;
    for (const phiPoly of cycs) {
      if (phiPoly.length <= p.length) {
        const q = polyDivExactMonicB(p, phiPoly);
        if (q !== null) {
          p = q;
          strippedCycs += 1;
          changed = true;
          break;
        }
      }
    }
  }
  return { core: p, stripped_zero_roots: strippedZeroRoots, stripped_cyclotomics: strippedCycs };
}

function trimPolyR(p) {
  let i = 0;
  while (i < p.length - 1 && p[i].isZero()) i += 1;
  return p.slice(i);
}

function derivPolyR(p) {
  if (p.length <= 1) return [Q(0n)];
  const d = p.length - 1;
  return trimPolyR(p.slice(0, d).map((c, i) => c.mul(Q(BigInt(d - i)))));
}

function remPolyR(a, b) {
  let r = a.slice();
  const db = b.length - 1;
  while (r.length - 1 >= db && !(r.length === 1 && r[0].isZero())) {
    const f = r[0].div(b[0]);
    for (let j = 0; j <= db; j += 1) r[j] = r[j].sub(f.mul(b[j]));
    r = trimPolyR(r);
  }
  return r;
}

function gcdPolyR(a, b) {
  let x = trimPolyR(a);
  let y = trimPolyR(b);
  while (!(y.length === 1 && y[0].isZero())) {
    const r = remPolyR(x, y);
    x = y;
    y = r;
  }
  const lead = x[0];
  return x.map((c) => c.div(lead));
}

function divPolyR(a, b) {
  let r = a.slice();
  const db = b.length - 1;
  const q = [];
  while (r.length - 1 >= db && !(r.length === 1 && r[0].isZero())) {
    const f = r[0].div(b[0]);
    q.push(f);
    for (let j = 0; j <= db; j += 1) r[j] = r[j].sub(f.mul(b[j]));
    r.shift();
  }
  return q.length ? trimPolyR(q) : [Q(0n)];
}

/**
 * Exact primitive monic integer polynomial from rational monic polynomial (Gauss's lemma over Z[x]).
 */
function ratMonicToBigInt(pR) {
  return pR.map((c) => {
    if (c.d !== 1n) throw new Error('NON_INTEGER_FACTOR_IN_SQUAREFREE_DECOMP');
    return c.n;
  });
}

/**
 * Exact Yun / iterative square-free decomposition for monic Z[x] polynomial.
 * Returns array of { factor: BigInt[], multiplicity: number }.
 */
function squareFreeDecomposeMonic(coeffsBig) {
  let f = coeffsBig.map((c) => Q(c));
  const factors = [];
  let mult = 1;
  while (f.length > 1) {
    const df = derivPolyR(f);
    const g = gcdPolyR(f, df);
    const sqfPart = g.length === 1 ? f : divPolyR(f, g);
    // Extract exact square-free component of exact multiplicity `mult` via quotient of consecutive sqfParts
    // Simpler exact iterative decomposition:
    // Let c0 = gcd(f, f'), w0 = f / c0 (product of all distinct irreducible factors once).
    // Here we compute exact repeated-factor multiplicities by dividing f by w0 iteratively!
    f = g;
    if (sqfPart.length > 1) {
      factors.push({ sqfProduct: sqfPart, atLeastMult: mult });
    }
    mult += 1;
  }
  // Convert cumulative {sqfProduct at mult>=k} into exact {factor, multiplicity}:
  // exactMult(k) = sqfProduct_k / sqfProduct_{k+1}
  const exactOut = [];
  for (let i = 0; i < factors.length; i += 1) {
    const cur = factors[i].sqfProduct;
    const next = i + 1 < factors.length ? factors[i + 1].sqfProduct : null;
    const exactFac = next ? divPolyR(cur, next) : cur;
    if (exactFac.length > 1) {
      exactOut.push({ factor: ratMonicToBigInt(exactFac), multiplicity: factors[i].atLeastMult });
    }
  }
  return exactOut;
}

function isPalindromicB(p) {
  return p.every((c, i) => c === p[p.length - 1 - i]);
}

function chebyshevNormalizedPolyB(k) {
  // p_0(t) = 2, p_1(t) = t, p_{k+1}(t) = t p_k(t) - p_{k-1}(t)
  const addB = (u, v) => {
    const L = Math.max(u.length, v.length);
    const o = new Array(L).fill(0n);
    for (let i = 0; i < u.length; i += 1) o[L - u.length + i] += u[i];
    for (let i = 0; i < v.length; i += 1) o[L - v.length + i] += v[i];
    return trimPolyB(o);
  };
  const ps = [[2n], [1n, 0n]];
  for (let i = 1; i < k; i += 1) {
    ps.push(addB([...ps[i], 0n], ps[i - 1].map((x) => -x)));
  }
  return ps[k];
}

function traceDownB(R) {
  const m = (R.length - 1) / 2;
  const addB = (u, v) => {
    const L = Math.max(u.length, v.length);
    const o = new Array(L).fill(0n);
    for (let i = 0; i < u.length; i += 1) o[L - u.length + i] += u[i];
    for (let i = 0; i < v.length; i += 1) o[L - v.length + i] += v[i];
    return trimPolyB(o);
  };
  let T = [R[m]];
  for (let k = 1; k <= m; k += 1) {
    const pk = chebyshevNormalizedPolyB(k);
    T = addB(T, pk.map((x) => R[m - k] * x));
  }
  return T;
}

function buildSturmSeq(Tbig) {
  const p0r = Tbig.map((c) => Q(c));
  const g = gcdPolyR(p0r, derivPolyR(p0r));
  const p0 = g.length > 1 ? divPolyR(p0r, g) : p0r;
  const seq = [p0, derivPolyR(p0)];
  while (seq[seq.length - 1].length > 1) {
    const r = remPolyR(seq[seq.length - 2], seq[seq.length - 1]);
    if (r.length === 1 && r[0].isZero()) break;
    seq.push(r.map((c) => c.neg()));
  }
  return seq;
}

function evalPolyRSign(p, x) {
  let acc = Q(0n);
  for (const c of p) acc = acc.mul(x).add(c);
  return acc.n > 0n ? 1 : acc.n < 0n ? -1 : 0;
}

function signAtInfR(p, pos) {
  const s = p[0].n > 0n ? 1 : -1;
  return pos ? s : ((p.length - 1) % 2 === 0 ? s : -s);
}

function countSignChanges(arr) {
  const nz = arr.filter((x) => x !== 0);
  let c = 0;
  for (let i = 1; i < nz.length; i += 1) if (nz[i] !== nz[i - 1]) c += 1;
  return c;
}

function countRealRootsOpen(Tbig, a, b) {
  const sq = buildSturmSeq(Tbig);
  const sA = sq.map((p) => (a === '-inf' ? signAtInfR(p, false) : a === '+inf' ? signAtInfR(p, true) : evalPolyRSign(p, a)));
  const sB = sq.map((p) => (b === '-inf' ? signAtInfR(p, false) : b === '+inf' ? signAtInfR(p, true) : evalPolyRSign(p, b)));
  return countSignChanges(sA) - countSignChanges(sB);
}

function evalPolyQS5(Tbig, xQS5) {
  let acc = new QS5(Q(0n));
  for (const c of Tbig) acc = acc.mul(xQS5).add(new QS5(Q(c)));
  return acc;
}

/**
 * Signed palindromic Salem check (positive AND negative Salem roots) plus exact multiplicity power check!
 * Evaluates M(R^k) vs phi cleanly without floats by testing whether |beta|^k < phi:
 *   - For k = 1: exact sign of T(sqrt5) or T(-sqrt5)
 *   - For k >= 2: builds degree-m companion matrix C_T, computes Q_k(y) = charpoly(p_k(C_T)),
 *     and checks the unique dominant root of Q_k against sqrt5!
 */
function checkPalindromicSalemPower(R, multiplicity = 1) {
  const T = traceDownB(R);
  const m = T.length - 1;
  const TRat = T.map((c) => Q(c));
  const at2 = evalPolyRSign(TRat, Q(2n)) === 0;
  const atM2 = evalPolyRSign(TRat, Q(-2n)) === 0;
  if (at2 || atM2) return { is_single_salem: false };

  const nReal = countRealRootsOpen(T, '-inf', '+inf');
  const nAbove = countRealRootsOpen(T, Q(2n), '+inf');
  const nBelow = countRealRootsOpen(T, '-inf', Q(-2n));
  const nInside = countRealRootsOpen(T, Q(-2n), Q(2n));

  const isPosSalem = nReal === m && nAbove === 1 && nInside === m - 1;
  const isNegSalem = nReal === m && nBelow === 1 && nInside === m - 1;
  if (!isPosSalem && !isNegSalem) return { is_single_salem: false };

  const s5 = new QS5(Q(0n), Q(1n));
  const negS5 = new QS5(Q(0n), Q(-1n));

  if (multiplicity === 1) {
    // At t_* (far right for pos, far left for neg):
    // T(t) > 0 for t > t_* (pos); T(t) has sign (-1)^m for t < t_* (neg)
    if (isPosSalem) {
      const sgn = evalPolyQS5(T, s5).sign();
      return {
        is_single_salem: true,
        sign_type: 'POSITIVE_SALEM',
        comparison_vs_phi: sgn > 0 ? 'STRICTLY_BELOW_PHI' : sgn === 0 ? 'EQUAL_TO_PHI' : 'STRICTLY_ABOVE_PHI',
      };
    }
    const expectedFarLeft = m % 2 === 0 ? 1 : -1;
    const valNeg = evalPolyQS5(T, negS5).sign();
    const cmp = valNeg === expectedFarLeft ? 'STRICTLY_BELOW_PHI' : valNeg === 0 ? 'EQUAL_TO_PHI' : 'STRICTLY_ABOVE_PHI';
    return {
      is_single_salem: true,
      sign_type: 'NEGATIVE_SALEM',
      comparison_vs_phi: cmp,
    };
  }

  // Multiplicity k >= 2: compute exact charpoly of p_k(C_T) (degree m = deg(R)/2)!
  // Note: for negative Salem t_* < -2, p_k(t_*) is (-1)^k * (|beta|^k + |beta|^-k), so for odd k it stays < -2
  // and for even k it flips to > +2! All other roots stay inside [-2, 2]!
  const CT = Array.from({ length: m }, () => Array.from({ length: m }, () => 0n));
  for (let i = 0; i < m - 1; i += 1) CT[i + 1][i] = 1n;
  for (let i = 0; i < m; i += 1) CT[i][m - 1] = -T[m - i];

  const pkCoeffs = chebyshevNormalizedPolyB(multiplicity);
  const pkMat = evalMatrixPolyB(pkCoeffs, CT);
  const Qk = charPolyBigInt(pkMat);
  const targetIsPositiveSide = isPosSalem || multiplicity % 2 === 0;
  if (targetIsPositiveSide) {
    // Unique root > 2 in (2, inf), leading coeff +1
    const sgn = evalPolyQS5(Qk, s5).sign();
    return {
      is_single_salem: true,
      sign_type: isPosSalem ? 'POSITIVE_SALEM_POWER' : 'NEGATIVE_SALEM_EVEN_POWER',
      comparison_vs_phi: sgn > 0 ? 'STRICTLY_BELOW_PHI' : sgn === 0 ? 'EQUAL_TO_PHI' : 'STRICTLY_ABOVE_PHI',
    };
  }
  const expectedFarLeft = m % 2 === 0 ? 1 : -1;
  const valNeg = evalPolyQS5(Qk, negS5).sign();
  return {
    is_single_salem: true,
    sign_type: 'NEGATIVE_SALEM_ODD_POWER',
    comparison_vs_phi: valNeg === expectedFarLeft ? 'STRICTLY_BELOW_PHI' : valNeg === 0 ? 'EQUAL_TO_PHI' : 'STRICTLY_ABOVE_PHI',
  };
}

function matMulBig(A, B) {
  const n = A.length;
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => {
      let s = 0n;
      for (let k = 0; k < n; k += 1) s += A[i][k] * B[k][j];
      return s;
    })
  );
}

function evalMatrixPolyB(polyCoeffs, M) {
  const n = M.length;
  let acc = Array.from({ length: n }, () => Array.from({ length: n }, () => 0n));
  for (const c of polyCoeffs) {
    acc = matMulBig(acc, M);
    for (let i = 0; i < n; i += 1) acc[i][i] += c;
  }
  return acc;
}

function combinations(n, r) {
  const out = [];
  const rec = (start, cur) => {
    if (cur.length === r) {
      out.push(cur.slice());
      return;
    }
    for (let i = start; i < n; i += 1) {
      cur.push(i);
      rec(i + 1, cur);
      cur.pop();
    }
  };
  rec(0, []);
  return out;
}

function detBareiss(M) {
  const m = M.length;
  if (m === 1) return M[0][0];
  if (m === 2) return M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const A = M.map((r) => r.slice());
  let sign = 1n;
  let prev = 1n;
  for (let k = 0; k < m - 1; k += 1) {
    if (A[k][k] === 0n) {
      let sw = -1;
      for (let r = k + 1; r < m; r += 1) {
        if (A[r][k] !== 0n) {
          sw = r;
          break;
        }
      }
      if (sw === -1) return 0n;
      [A[k], A[sw]] = [A[sw], A[k]];
      sign = -sign;
    }
    for (let i = k + 1; i < m; i += 1) {
      for (let j = k + 1; j < m; j += 1) {
        A[i][j] = (A[i][j] * A[k][k] - A[i][k] * A[k][j]) / prev;
      }
    }
    prev = A[k][k];
  }
  return sign * A[m - 1][m - 1];
}

function charPolyBigInt(M) {
  const n = M.length;
  const c = new Array(n + 1).fill(0n);
  c[0] = 1n;
  let N = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? 1n : 0n)));
  for (let k = 1; k <= n; k += 1) {
    const P = matMulBig(M, N);
    let tr = 0n;
    for (let i = 0; i < n; i += 1) tr += P[i][i];
    c[k] = -tr / BigInt(k);
    if (k < n) N = P.map((row, i) => row.map((v, j) => (i === j ? v + c[k] : v)));
  }
  return c;
}

const PHI_QS5 = new QS5(Q(1n, 2n), Q(1n, 2n));

function allRootsStrictlyInsidePhiWithBudget(intCoeffs, maxBitBudget = 2048) {
  const N = intCoeffs.length - 1;
  const phiPows = [new QS5(Q(1n))];
  for (let k = 1; k <= N; k += 1) phiPows.push(phiPows[k - 1].mul(PHI_QS5));
  let poly = intCoeffs.map((c, idx) => new QS5(Q(c)).mul(phiPows[N - idx]));
  for (let m = N; m >= 1; m -= 1) {
    for (const term of poly) {
      if (term.maxBitLength() > maxBitBudget) {
        return { status: 'BUDGET_EXHAUSTED', bits: term.maxBitLength() };
      }
    }
    const a0 = poly[0];
    const am = poly[m];
    if (a0.mul(a0).sub(am.mul(am)).sign() <= 0) {
      return { status: 'OUTSIDE_OR_ON_BOUNDARY' };
    }
    const next = [];
    for (let j = 0; j < m; j += 1) {
      next.push(a0.mul(poly[j]).sub(am.mul(poly[m - j])));
    }
    const lead = next[0];
    poly = next.map((x) => x.div(lead));
  }
  return { status: 'ALL_STRICTLY_INSIDE_PHI' };
}

function parseExactMonicIntPoly(coeffs) {
  if (!Array.isArray(coeffs) || coeffs.length < 2) {
    throw new Error('G10_MONIC_POLYNOMIAL_DEGREE_GE_1_REQUIRED');
  }
  const out = coeffs.map((c) => {
    if (typeof c === 'number') {
      if (!Number.isInteger(c)) {
        throw new Error(`G8_FLOAT_REJECTED_AT_MAHLER_GATE: ${c}`);
      }
      return BigInt(c);
    }
    if (typeof c === 'bigint') return c;
    if (typeof c === 'string' && /^-?\d+$/.test(c.trim())) return BigInt(c.trim());
    throw new Error(`G8_NON_INTEGER_COEFF_REJECTED: ${String(c)}`);
  });
  if (out[0] !== 1n) throw new Error('G10_NON_MONIC_POLYNOMIAL_REJECTED');
  return out;
}

/**
 * Independent 4-valued exact Mahler certifier over BigInt & Q(sqrt5).
 * Returns { verdict, method, core_degree, square_free_factors, ... }
 */
export async function certifyMahlerFloorExact(coeffs, {
  exactDegreeBudget = 6,
  maxBitBudget = 2048,
  executedAtUtc = null,
} = {}) {
  const t0 = performance.now();
  const raw = parseExactMonicIntPoly(coeffs);
  const { core, stripped_zero_roots, stripped_cyclotomics } = stripMonomialAndCyclotomics(raw);
  const dCore = core.length - 1;

  let verdict = null;
  let method = null;
  let sqfSummary = [];
  let detail = {};

  if (dCore === 0) {
    verdict = 'CERTIFIED_UNIT_M_EQ_1';
    method = 'EXACT_KRONECKER_CYCLOTOMIC_STRIP';
  } else {
    const absConst = core[dCore] < 0n ? -core[dCore] : core[dCore];
    if (absConst >= 2n) {
      verdict = 'CERTIFIED_AT_OR_ABOVE_PHI';
      method = 'EXACT_CONSTANT_TERM_LOWER_BOUND';
      detail.abs_p0 = absConst.toString();
    } else {
      const sqf = squareFreeDecomposeMonic(core);
      sqfSummary = sqf.map((f) => ({
        degree: f.factor.length - 1,
        multiplicity: f.multiplicity,
        coeffs: f.factor.map(String),
      }));

      // Fast check on individual factors (constant term >= 2 or single Salem power!)
      let resolvedByFactor = false;
      if (sqf.length === 1 && sqf[0].factor.length - 1 >= 4 && (sqf[0].factor.length - 1) % 2 === 0 && isPalindromicB(sqf[0].factor)) {
        const salemRes = checkPalindromicSalemPower(sqf[0].factor, sqf[0].multiplicity);
        if (salemRes.is_single_salem) {
          resolvedByFactor = true;
          verdict = salemRes.comparison_vs_phi === 'STRICTLY_BELOW_PHI'
            ? 'CERTIFIED_BELOW_PHI_VIOLATION'
            : 'CERTIFIED_AT_OR_ABOVE_PHI';
          method = `EXACT_SIGNED_PALINDROMIC_STURM_${salemRes.sign_type}_${salemRes.comparison_vs_phi}`;
          detail = { ...salemRes };
        }
      }

      if (!resolvedByFactor) {
        // If any individual factor alone already has M(f_i)^{m_i} >= phi (e.g. f_i is Salem/phi factor inside product),
        // certifying any single factor^{m_i} >= phi suffices because all Mahler measures of Z[x] polys are >= 1!
        for (const item of sqf) {
          const fi = item.factor;
          const mi = item.multiplicity;
          const di = fi.length - 1;
          if (di >= 4 && di % 2 === 0 && isPalindromicB(fi)) {
            const sr = checkPalindromicSalemPower(fi, mi);
            if (sr.is_single_salem && sr.comparison_vs_phi !== 'STRICTLY_BELOW_PHI') {
              resolvedByFactor = true;
              verdict = 'CERTIFIED_AT_OR_ABOVE_PHI';
              method = `EXACT_FACTOR_SALEM_AT_OR_ABOVE_PHI_${sr.sign_type}`;
              break;
            }
          }
        }
      }

      if (!resolvedByFactor) {
        if (dCore > exactDegreeBudget) {
          const landauSq = core.reduce((acc, c) => acc + c * c, 0n);
          if (landauSq <= 2n) {
            verdict = 'CERTIFIED_BELOW_PHI_VIOLATION';
            method = 'EXACT_LANDAU_UPPER_LT_PHI';
          } else {
            verdict = 'UNRESOLVED_WITHIN_BUDGET';
            method = 'DEGREE_EXCEEDS_EXACT_EXTERIOR_BUDGET_HOLD';
            detail = { degree: dCore, budget: exactDegreeBudget, landau_sq: landauSq.toString() };
          }
        } else {
          // Exact exterior-power Schur-Cohn over Q(sqrt5) with computational bit-budget guard
          const Cp = Array.from({ length: dCore }, () => Array.from({ length: dCore }, () => 0n));
          for (let i = 0; i < dCore - 1; i += 1) Cp[i + 1][i] = 1n;
          for (let i = 0; i < dCore; i += 1) Cp[i][dCore - 1] = -core[dCore - i];

          const maxR = isPalindromicB(core) ? Math.floor(dCore / 2) : Math.max(1, dCore - 1);
          let hitOutsideOrBoundary = false;
          let hitBitExhaustion = null;
          let hitR = null;

          for (let r = 1; r <= maxR; r += 1) {
            const subs = combinations(dCore, r);
            const Ext = subs.map((ra) => subs.map((cb) => detBareiss(ra.map((ri) => cb.map((ci) => Cp[ri][ci])))));
            const cpExt = charPolyBigInt(Ext);
            const sc = allRootsStrictlyInsidePhiWithBudget(cpExt, maxBitBudget);
            if (sc.status === 'BUDGET_EXHAUSTED') {
              hitBitExhaustion = { r, bits: sc.bits, maxBitBudget };
              break;
            }
            if (sc.status === 'OUTSIDE_OR_ON_BOUNDARY') {
              hitOutsideOrBoundary = true;
              hitR = r;
              break;
            }
          }

          if (hitBitExhaustion) {
            verdict = 'UNRESOLVED_WITHIN_BUDGET';
            method = 'COMPUTATIONAL_BIT_BUDGET_EXHAUSTED';
            detail = hitBitExhaustion;
          } else if (hitOutsideOrBoundary) {
            verdict = 'CERTIFIED_AT_OR_ABOVE_PHI';
            method = `EXACT_EXTERIOR_LAMBDA_${hitR}_SCHUR_COHN_QSQRT5`;
          } else {
            verdict = 'CERTIFIED_BELOW_PHI_VIOLATION';
            method = 'EXACT_EXTERIOR_ALL_R_SCHUR_COHN_QSQRT5';
          }
        }
      }
    }
  }

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P2_ALGEBRA,
    instrumentId: 'p2.four_valued_exact_mahler_certifier',
    epistemicCeiling: 'FORMAL_ALGEBRAIC_THEOREM',
    atlas05Context: {
      edition_provenance: {
        module: 'plane2-exact-algebra.js::certifyMahlerFloorExact',
        float_free_g8: true,
      },
      epistemic_coordinates: {
        verdict,
        method,
        raw_degree: raw.length - 1,
        core_degree: dCore,
      },
      covariance_and_nullity_state: {
        exact_degree_budget: exactDegreeBudget,
        max_bit_budget: maxBitBudget,
      },
      negative_control_outcomes: [],
      lineage_cluster_ids: ['mahler_4valued_certifier'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      raw_degree: encodeMathScalar(raw.length - 1),
      core_degree: encodeMathScalar(dCore),
      stripped_cyclotomics: encodeMathScalar(stripped_cyclotomics),
    },
    payload: {
      raw_coeffs: raw.map(String),
      core_coeffs: core.map(String),
      stripped_zero_roots,
      stripped_cyclotomics,
      core_degree: dCore,
      square_free_factors: sqfSummary,
      verdict,
      method,
      detail,
    },
    elapsedMs,
    executedAtUtc,
  });
}

// ============================================================================
// 2D. Relational Path-Join Mobius Engine & 4-Coordinate Quotient Geometry
// ============================================================================

/**
 * Compute exact BigInt Mobius inversion Delta_Mobius(T; targetEdge) over
 * relational transitive path-join closure J(S) under G0[0][0] = 4.
 */
export async function computeRelationalPathJoinMobius({
  channelEdges,
  targetEdge,
  g0Scale = 4n,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  const k = channelEdges.length;
  if (k < 1 || k > 6) throw new Error('CHANNEL_COUNT_MUST_BE_1_TO_6');

  const closeSubset = (mask) => {
    const present = new Set();
    for (let i = 0; i < k; i += 1) {
      if ((mask >> i) & 1) {
        for (const e of channelEdges[i]) present.add(e);
      }
    }
    let changed = true;
    while (changed) {
      changed = false;
      const cur = [...present];
      for (const e1 of cur) {
        const [u1, v1] = e1.split('->');
        for (const e2 of cur) {
          const [u2, v2] = e2.split('->');
          if (v1 === u2 && u1 !== v2) {
            const comp = `${u1}->${v2}`;
            if (!present.has(comp)) {
              present.add(comp);
              changed = true;
            }
          }
        }
      }
    }
    return present;
  };

  const subsetEnergies = {};
  let mobiusVal = 0n;
  const fullMask = (1 << k) - 1;
  for (let mask = 0; mask <= fullMask; mask += 1) {
    const present = closeSubset(mask);
    const val = present.has(targetEdge) ? BigInt(g0Scale) : 0n;
    const bits = [];
    for (let i = 0; i < k; i += 1) if ((mask >> i) & 1) bits.push(i + 1);
    subsetEnergies[bits.join(',') || 'empty'] = val.toString();
    const pop = bits.length;
    const sign = (k - pop) % 2 === 0 ? 1n : -1n;
    mobiusVal += sign * val;
  }

  // Compare against 1-body linear span (only direct singletons, no transitive join)
  const directHasTarget = channelEdges.some((edges) => edges.includes(targetEdge));
  const linearMobius = k === 1 && directHasTarget ? BigInt(g0Scale) : 0n;

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P2_ALGEBRA,
    instrumentId: 'p2.relational_path_join_mobius',
    epistemicCeiling: 'FORMAL_ALGEBRAIC_THEOREM',
    atlas05Context: {
      edition_provenance: { module: 'plane2-exact-algebra.js::computeRelationalPathJoinMobius' },
      epistemic_coordinates: {
        channel_count: k,
        target_edge: targetEdge,
        relational_mobius_exact: mobiusVal.toString(),
        linear_span_mobius_exact: linearMobius.toString(),
      },
      covariance_and_nullity_state: { g0_scale: String(g0Scale) },
      negative_control_outcomes: [],
      lineage_cluster_ids: ['socket_e6_x_e6_path_join'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      relational_mobius: encodeMathScalar(mobiusVal),
      linear_span_mobius: encodeMathScalar(linearMobius),
    },
    payload: {
      channel_count: k,
      target_edge: targetEdge,
      subset_captured_energies: subsetEnergies,
      relational_mobius_exact: mobiusVal.toString(),
      linear_span_mobius_exact: linearMobius.toString(),
    },
    elapsedMs,
    executedAtUtc,
  });
}

/**
 * 4-Coordinate Quotient & Multi-Release Analyzer (CR-3):
 * Keeps (1) boolean_compatibility, (2) cardinality_multiplicity,
 *       (3) probability_weighting, and (4) acquisition_and_unfolding_cost
 * strictly separate. Finite NESS curl witness is explicitly bounded and never
 * extrapolated to a universal thermodynamic correspondence theorem.
 */
export async function analyzeFourCoordinateQuotient({
  states,
  q1,
  q2,
  p1,
  p2,
  supportK = null,
  weightsMu = null,
  harmWPlus = null,
  harmWMinus = null,
  unfoldingCostsE = null,
  maslovBetas = [0.001, 1.0, 10.0, 40.0],
  nessRates = null,
  executedAtUtc = null,
}) {
  const t0 = performance.now();
  const X = states.map(String);
  const Y1 = [...new Set(X.map((x) => q1[x]))];
  const Y2 = [...new Set(X.map((x) => q2[x]))];

  // 1. Boolean compatibility (Cartesian check + Beck-Chevalley defect + Modal Axiom D)
  const expectedFiberProd = [];
  for (const y1 of Y1) {
    for (const y2 of Y2) {
      if (p1[y1] === p2[y2]) expectedFiberProd.push([y1, y2]);
    }
  }
  const actualPairs = new Set(X.map((x) => `${q1[x]}|${q2[x]}`));
  const isWeaklyCartesian = expectedFiberProd.every(([y1, y2]) => actualPairs.has(`${y1}|${y2}`));
  const bcDefects = expectedFiberProd
    .filter(([y1, y2]) => !actualPairs.has(`${y1}|${y2}`))
    .map(([y1, y2]) => ({ y1, y2, w: p1[y1] }));

  // 2. Cardinality / multiplicity (Sigma_q, joint intersection, Pi_q uniform-section product)
  const f1Counts = Object.fromEntries(Y1.map((y1) => [y1, X.filter((x) => q1[x] === y1).length]));
  const f2Counts = Object.fromEntries(Y2.map((y2) => [y2, X.filter((x) => q2[x] === y2).length]));
  const jointFibers = [];
  for (const [y1, y2] of expectedFiberProd) {
    const members = X.filter((x) => q1[x] === y1 && q2[x] === y2);
    jointFibers.push({ y1, y2, size: members.length, members });
  }
  const minPositiveJoint = Math.min(...jointFibers.filter((f) => f.size > 0).map((f) => f.size));
  const piQProduct = supportK
    ? Y1.map((y1) => ({
        y1,
        pi_cardinality: X.filter((x) => q1[x] === y1).reduce((prod, x) => prod * (supportK[x]?.length ?? 1), 1),
      }))
    : null;

  // 3. Probability weighting & consequence-weighted harm
  let shannonEntropyY1 = null;
  let maxExpectedHarm = null;
  if (weightsMu) {
    shannonEntropyY1 = {};
    for (const y1 of Y1) {
      const members = X.filter((x) => q1[x] === y1);
      const mass = members.reduce((s, x) => s + (weightsMu[x] ?? 0), 0);
      let H = 0;
      if (mass > 0) {
        for (const x of members) {
          const p = (weightsMu[x] ?? 0) / mass;
          if (p > 0) H -= p * Math.log(p);
        }
      }
      shannonEntropyY1[y1] = Number(H.toFixed(6));
    }
    if (supportK && harmWPlus && harmWMinus) {
      const universeZ = [...new Set(Object.values(supportK).flat())];
      maxExpectedHarm = {};
      for (const y1 of Y1) {
        const members = X.filter((x) => q1[x] === y1);
        const mass = members.reduce((s, x) => s + (weightsMu[x] ?? 0), 0) || 1;
        const U = new Set(members.flatMap((x) => supportK[x] || []));
        const I = new Set(universeZ.filter((z) => members.every((x) => (supportK[x] || []).includes(z))));
        const gamma = [...U].filter((z) => !I.has(z));
        // Optimal tight rule S_y^* minimizing expected harm H(A_y; mu_y, w^+, w^-)
        let optHarm = 0;
        for (const z of gamma) {
          const ePlus = members.reduce((s, x) => s + ((supportK[x] || []).includes(z) ? 0 : (weightsMu[x] / mass) * (harmWPlus[x]?.[z] ?? 1)), 0);
          const eMinus = members.reduce((s, x) => s + ((supportK[x] || []).includes(z) ? (weightsMu[x] / mass) * (harmWMinus[x]?.[z] ?? 1) : 0), 0);
          optHarm += Math.min(ePlus, eMinus);
        }
        maxExpectedHarm[y1] = { gamma_size: gamma.length, min_expected_harm: Number(optHarm.toFixed(6)) };
      }
    }
  }

  // 4. Acquisition & unfolding cost (Lawvere tropical bounds + Maslov free-energy dequantization)
  let unfoldingCostStats = null;
  if (unfoldingCostsE) {
    unfoldingCostStats = {};
    for (const y1 of Y1) {
      const es = X.filter((x) => q1[x] === y1).map((x) => unfoldingCostsE[x] ?? 0);
      const minE = Math.min(...es);
      const maxE = Math.max(...es);
      const curve = maslovBetas.map((beta) => {
        const w = es.map((e) => Math.exp(-beta * e));
        const Z = w.reduce((a, b) => a + b, 0);
        const F = (-1 / beta) * Math.log(Z);
        const mu = w.map((x) => x / Z);
        const meanE = mu.reduce((acc, p, i) => acc + p * es[i], 0);
        const S = -mu.reduce((acc, p) => acc + (p > 0 ? p * Math.log(p) : 0), 0);
        return {
          beta,
          F_beta: Number(F.toFixed(6)),
          mean_E: Number(meanE.toFixed(6)),
          S_beta: Number(S.toFixed(6)),
        };
      });
      unfoldingCostStats[y1] = {
        lawvere_q_shriek_inf: minE,
        lawvere_q_star_sup: maxE,
        lawvere_oscillation_gap: Number((maxE - minE).toFixed(6)),
        maslov_curve: curve,
      };
    }
  }

  // Optional 3-state NESS curl countermodel (explicitly bounded scope!)
  let nessCountermodel = null;
  if (nessRates) {
    const { kAB, kBC, kCA, kBA, kCB, kAC } = nessRates;
    const cA = (kBA + kBC) * (kCA + kCB) - kBC * kCB;
    const cB = kAB * (kCA + kCB) + kAC * kCB;
    const cC = kAB * kBC + kAC * (kBA + kBC);
    const cS = cA + cB + cC;
    const pi = [cA / cS, cB / cS, cC / cS];
    const J = pi[0] * kAB - pi[1] * kBA;
    const affinity = Math.log((kAB * kBC * kCA) / (kBA * kCB * kAC));
    const sdot = J * affinity;
    nessCountermodel = {
      scope_status: 'FINITE_COUNTERMODEL_ONLY_NOT_UNIVERSAL_THERMODYNAMIC_LAW',
      stationary_pi: pi.map((x) => Number(x.toFixed(6))),
      net_cycle_current_J: Number(J.toFixed(6)),
      schnakenberg_affinity: Number(affinity.toFixed(6)),
      entropy_production_rate: Number(sdot.toFixed(6)),
      pfaffian_c1_integrable: Math.abs(sdot) < 1e-12,
    };
  }

  const elapsedMs = performance.now() - t0;
  return createReconIR({
    plane: RECON_PLANES.P2_ALGEBRA,
    instrumentId: 'p2.four_coordinate_quotient_analyzer',
    epistemicCeiling: nessCountermodel ? 'FINITE_EXACT_WITNESS' : 'FORMAL_ALGEBRAIC_THEOREM',
    atlas05Context: {
      edition_provenance: {
        module: 'plane2-exact-algebra.js::analyzeFourCoordinateQuotient',
        separates_4_coordinates: true,
      },
      epistemic_coordinates: {
        state_count: X.length,
        is_weakly_cartesian: isWeaklyCartesian,
        min_positive_joint_fiber: Number.isFinite(minPositiveJoint) ? minPositiveJoint : 0,
      },
      covariance_and_nullity_state: { status: 'DISCRETE_QUOTIENT_FIBRATION' },
      negative_control_outcomes: [],
      lineage_cluster_ids: ['four_coord_quotient'],
      held_firebreaks: defaultHeldFirebreaks(),
    },
    mathScalars: {
      min_positive_joint_fiber: encodeMathScalar(Number.isFinite(minPositiveJoint) ? minPositiveJoint : 0),
      bc_defect_count: encodeMathScalar(bcDefects.length),
    },
    payload: {
      boolean_compatibility: {
        is_weakly_cartesian: isWeaklyCartesian,
        boolean_beck_chevalley_exact: isWeaklyCartesian,
        beck_chevalley_alibi_defects: bcDefects,
        modal_axiom_d_occupied_only: true,
      },
      cardinality_multiplicity: {
        marginal_f1_sizes: f1Counts,
        marginal_f2_sizes: f2Counts,
        joint_pullback_fibers: jointFibers,
        min_positive_joint_fiber: Number.isFinite(minPositiveJoint) ? minPositiveJoint : 0,
        pi_q_uniform_sections: piQProduct,
      },
      probability_weighting: {
        conditional_shannon_entropy_y1: shannonEntropyY1,
        consequence_weighted_harm_bounds: maxExpectedHarm,
      },
      acquisition_and_unfolding_cost: {
        unfolding_cost_by_y1: unfoldingCostStats,
        ness_finite_countermodel: nessCountermodel,
      },
    },
    elapsedMs,
    executedAtUtc,
  });
}

export { buildK1MetricDiagonalQS5 as _internalMetricDiag };
