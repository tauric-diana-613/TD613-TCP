/**
 * ◆ NEW CAPABILITY · τ-GATE — exact cut-and-project floor renderer.
 *
 * Identity: wildfield.same-floor.tau-gate/v1 (introduced by "The Same Floor Twice").
 * Genealogy:
 *   - Original design & implementation: Claude Opus (interrupted encounter, preserved
 *     byte-for-byte in antecedent/opus-interrupted-encounter/src/tau-gate/tau-gate.mjs).
 *   - Successor mathematical qualification & repairs: Gemini / Kenough recovery
 *     (exact parNorm2 cross-term factor of 2; exact Parseval-bounded Z^5 enumeration
 *     replacing BFS; proven IEEE-754 forward error bound on uncancelled Z[tau]
 *     magnitudes; uncorrupted naive-float shadow and true partial-W_k boundary-tie
 *     classification; explicit phason-domain certification and tiling integrity checks).
 *
 * What it is
 *   The rhombic Penrose P3 floor obtained by cutting Z⁵ with the 2-plane E∥ and
 *   accepting a lattice point n when its internal image π⊥(n) lies in the
 *   acceptance window W_k shifted by a phason coordinate σ, where k = Σnⱼ is
 *   the index layer (gamma_0 = 0). W_k = π⊥ of the hypersimplex section
 *   {t ∈ [0,1]⁵, Σt = k}; for k = 1..4 these are regular pentagons of circumradius
 *   1, τ, τ, 1 (alternating orientation); k = 0, 5 are degenerate point windows {0}.
 *
 * What is new
 *   1. Every acceptance decision is a *proof*: a certified IEEE-754 float64 filter
 *      using an explicit forward error bound over uncancelled Z[τ] magnitudes,
 *      escalating unconditionally to exact Z[τ] arithmetic (zt.mjs) whenever the
 *      bound is not cleared or coefficients exceed safe-float range. Internal Y
 *      coordinates are carried in units of sin 72°, keeping every window test in
 *      Q(τ) while preserving 2D orientation signs (det diag(1, 1/sin 72°) > 0).
 *   2. Ties (points strictly on the closed boundary ∂W_k — singular phason positions)
 *      are named, never guessed. They are resolved by a declared rule:
 *        APPROACH     – the limit floor along the visitor's direction of arrival
 *                       (symbolic perturbation σ + εv, then σ + εv + ε²g where
 *                       g = (2,1) is provably non-parallel to every pentagon edge)
 *        INCLUDE_ALL  – symmetric inclusion  (an impossible form: over-tiled)
 *        EXCLUDE_ALL  – symmetric exclusion  (an impossible form: fractured holes)
 *   3. A naive float64 shadow (plain cf > 0 across all edges) is computed beside each
 *      decision without early-break corruption so float disagreements (phantoms and
 *      contested vertices) remain truthfully inspectable.
 *   4. Floors carry a SHA-256 digest of their exact vertex set inside an exactly
 *      decided disk (‖π∥(n)‖² < R² in Z[τ]). Candidate enumeration uses the exact
 *      Parseval identity Σnⱼ² = (2/5)‖π∥(n)‖² + (2/5)‖π⊥(n)‖² + (1/5)k² to prove
 *      completeness across the declared phason domain ‖σ‖ ≤ phasonDomainRadius.
 *
 * Limits (declared)
 *   - Drawing coordinates are float64 (display only; never used for decisions).
 *   - 2D Penrose P3 from Z⁵ only. The 6D→3D icosahedral cupola remains a horizon.
 *   - Completeness holds strictly within ‖σ‖ ≤ field.phasonDomainRadius.
 *   - empirical_credit: 0. A mathematical model, not a physical measurement.
 */
import * as Z from './zt.mjs';
import { sha256Hex } from './sha256.mjs';

export const TAU_GATE_SCHEMA = 'wildfield.same-floor.tau-gate/v1';
export const TAU = Z.TAU_FLOAT;
export const SIN72 = Math.sin(2 * Math.PI / 5);
export const CERT_SAFETY_ULPS = 512; // 512 * Number.EPSILON = 1024 * u (>4x worst-case forward error)
export const TIE_MODES = Object.freeze(['APPROACH', 'INCLUDE_ALL', 'EXCLUDE_ALL']);

export const TAU_GATE_CONTRACT = Object.freeze({
  schema: TAU_GATE_SCHEMA,
  lattice: 'Z^5',
  physical_space: 'E_par (2D)',
  internal_space: 'E_perp (2D) + index layer (gamma_0 = 0)',
  decision_field: 'Q(tau) exact via BigInt Z[tau], certified IEEE-754 forward-bound filter',
  candidate_completeness: 'PROVEN_BY_PARSEVAL_SPHERE_ENUMERATION_WITHIN_PHASON_DOMAIN',
  tie_policy: 'NAMED_ON_CLOSED_BOUNDARY_AND_RESOLVED_BY_DECLARED_RULE',
  float_role: 'CERTIFIED_FILTER_AND_DISPLAY_ONLY',
  digest: 'SHA-256 of sorted exact vertex keys inside an exactly decided Z[tau] disk',
  icosahedral_6d: 'HORIZON_NOT_IMPLEMENTED',
  empirical_credit: 0
});

/** 2·π⊥(e_j) in the scaled internal frame (X, Ŷ = Y / sin72°), as a + bτ integer pairs. */
export const PERP2 = Object.freeze([
  { x: [2, 0], y: [0, 0] },
  { x: [0, -1], y: [-2, 2] },
  { x: [-1, 1], y: [-2, 0] },
  { x: [-1, 1], y: [2, 0] },
  { x: [0, -1], y: [2, -2] }
]);

/** π∥(e_j): unit vectors at 72°·j (display geometry). */
export const E_PAR = Object.freeze(Array.from({ length: 5 }, (_, j) =>
  Object.freeze([Math.cos(2 * Math.PI * j / 5), Math.sin(2 * Math.PI * j / 5)])));

// ---------- integer lattice keys ----------
const OFF = 64;
export const POW = Object.freeze([1, 128, 16384, 2097152, 268435456]);
export function encodeKey(n) {
  let k = 0;
  for (let j = 0; j < 5; j++) {
    const v = n[j];
    if (!Number.isInteger(v) || v < -64 || v > 63) throw new RangeError('LATTICE_COORD_OUT_OF_KEY_RANGE');
    k += (v + OFF) * POW[j];
  }
  return k;
}
export function decodeKey(key) {
  const n = [];
  for (let j = 0; j < 5; j++) n.push(Math.floor(key / POW[j]) % 128 - OFF);
  return n;
}

const zf = (p) => (p[0] + p[1] * TAU);
const big = (p) => [BigInt(p[0]), BigInt(p[1])];
const SAFE_BIG_LIMIT = 1n << 48n;

function absBig(v) { return v < 0n ? -v : v; }

/** Upper bound on uncancelled float magnitude (|a| + 2|b|)/den; Infinity if BigInts exceed safe float range. */
function uncancelledMag(pair, den = 1n) {
  const aa = absBig(pair[0]), bb = absBig(pair[1]);
  if (aa > SAFE_BIG_LIMIT || bb > SAFE_BIG_LIMIT || den > SAFE_BIG_LIMIT) return Infinity;
  return (Number(aa) + 2 * Number(bb)) / Number(den);
}

function perp2Int(n) {
  let xa = 0, xb = 0, ya = 0, yb = 0;
  for (let j = 0; j < 5; j++) {
    xa += n[j] * PERP2[j].x[0]; xb += n[j] * PERP2[j].x[1];
    ya += n[j] * PERP2[j].y[0]; yb += n[j] * PERP2[j].y[1];
  }
  return { x: [xa, xb], y: [ya, yb] };
}

/**
 * Exact squared physical norm ‖π∥(n)‖² ∈ Z[τ] as BigInt pair [a, b].
 *   ‖Σ n_i e_i‖² = Σ n_i² + 2 Σ_{i<j} n_i n_j cos(2π(j−i)/5)
 *   2 cos(72°) = τ − 1,  2 cos(144°) = −τ.
 */
export function parNorm2(n) {
  let a = 0n, b = 0n;
  for (let i = 0; i < 5; i++) {
    const ni = BigInt(n[i]);
    a += ni * ni;
  }
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
    const d = j - i;
    const p = BigInt(n[i]) * BigInt(n[j]);
    if (d === 1 || d === 4) { a -= p; b += p; } // 2 cos(72°) = τ − 1
    else { b -= p; }                            // 2 cos(144°) = −τ
  }
  return [a, b];
}

/**
 * Exact 2‖π∥(n)‖² ∈ Z[τ] as BigInt pair [a, b]:
 *   2‖Σ n_i e_i‖² = 2 Σ n_i² + 4 Σ_{i<j} n_i n_j cos(2π(j−i)/5).
 */
export function parNorm2x2(n) {
  const [a, b] = parNorm2(n);
  return [2n * a, 2n * b];
}

// ---------- windows ----------
function hullCCW(points) {
  const pts = points.slice().sort((p, q) => p.xf - q.xf || p.yf - q.yf);
  const cross = (o, a, b) => (a.xf - o.xf) * (b.yf - o.yf) - (a.yf - o.yf) * (b.xf - o.xf);
  const lower = [], upper = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 1e-12) lower.pop();
    lower.push(p);
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 1e-12) upper.pop();
    upper.push(p);
  }
  upper.pop(); lower.pop();
  return lower.concat(upper);
}

function subsets(k) {
  const out = [];
  for (let m = 0; m < 32; m++) {
    let c = 0;
    for (let j = 0; j < 5; j++) if (m >> j & 1) c++;
    if (c === k) out.push(m);
  }
  return out;
}

/** Window vertices (2× scaled internal coordinates), CCW, with exact edges. */
export const WINDOWS = Object.freeze([0, 1, 2, 3, 4, 5].map((k) => {
  const sums = subsets(k).map((m) => {
    let xa = 0, xb = 0, ya = 0, yb = 0;
    for (let j = 0; j < 5; j++) if (m >> j & 1) {
      xa += PERP2[j].x[0]; xb += PERP2[j].x[1];
      ya += PERP2[j].y[0]; yb += PERP2[j].y[1];
    }
    return { x2: [xa, xb], y2: [ya, yb], xf: zf([xa, xb]) / 2, yf: zf([ya, yb]) / 2 };
  });
  if (k === 0 || k === 5) {
    return Object.freeze({ k, point: true, vertices: Object.freeze([sums[0]]), edges: Object.freeze([]), allSums: sums });
  }
  const verts = hullCCW(sums).map((v) => Object.freeze({ ...v, X2: big(v.x2), Y2: big(v.y2) }));
  const edges = verts.map((v, i) => {
    const w = verts[(i + 1) % verts.length];
    const ex2 = [w.x2[0] - v.x2[0], w.x2[1] - v.x2[1]], ey2 = [w.y2[0] - v.y2[0], w.y2[1] - v.y2[1]];
    return Object.freeze({ from: v, to: w, EX2: big(ex2), EY2: big(ey2), exf: w.xf - v.xf, eyf: w.yf - v.yf });
  });
  return Object.freeze({ k, point: false, vertices: Object.freeze(verts), edges: Object.freeze(edges), allSums: sums });
}));

// ---------- phason coordinate σ ----------
/** σ in the scaled internal frame: X = x/den, Ŷ = y/den with x, y ∈ Z[τ], den ∈ N. */
export function sigmaExact(x, y, den = 1n) {
  const X = [BigInt(x[0]), BigInt(x[1])], Y = [BigInt(y[0]), BigInt(y[1])], D = BigInt(den);
  if (D <= 0n) throw new RangeError('SIGMA_DENOMINATOR_MUST_BE_POSITIVE');
  const mX = uncancelledMag(X, D);
  const mY = uncancelledMag(Y, D);
  const xf = Z.toFloat(X) / Number(D);
  const yf = Z.toFloat(Y) / Number(D);
  return Object.freeze({ x: X, y: Y, den: D, xf, yf, mX, mY });
}

/** Quantizes an actual (x, y) internal-plane position to an exact dyadic σ. */
export function sigmaFromActual(x, y, bits = 20) {
  const D = 2 ** bits;
  return sigmaExact([Math.round(x * D), 0], [Math.round((y / SIN72) * D), 0], BigInt(D));
}

export const SIGMA_CENTER = sigmaExact([0, 0], [0, 0], 1n);
export const sigmaActual = (s) => [s.xf, s.yf * SIN72];
export function sigmaEquals(a, b) {
  return Z.isZero(Z.sub(Z.scale(a.x, b.den), Z.scale(b.x, a.den))) &&
         Z.isZero(Z.sub(Z.scale(a.y, b.den), Z.scale(b.y, a.den)));
}
export const sigmaIsCenter = (s) => Z.isZero(s.x) && Z.isZero(s.y);
export function sigmaLabel(s) {
  const f = (v) => `${Z.show(v)}${s.den === 1n ? '' : '/' + s.den}`;
  return `(${f(s.x)}, ${f(s.y)}·sin72°)`;
}

/** Exact direction from σ_to toward σ_from (the side from which a visitor arrived). */
export function approachVector(from, to) {
  if (!from) return null;
  return {
    x: Z.sub(Z.scale(from.x, to.den), Z.scale(to.x, from.den)),
    y: Z.sub(Z.scale(from.y, to.den), Z.scale(to.y, from.den))
  };
}

/**
 * Second-order fallback direction g = (2, 1) in (X, Ŷ).
 * Because every pentagon edge has slope 0 or irrational slope in Q(τ) \ Q,
 * cross(e, g) is provably nonzero for every edge of W_1..W_4.
 */
const G_FALLBACK = Object.freeze({ x: [2n, 0n], y: [1n, 0n] });

// ---------- certified forward error bound ----------
/**
 * Proven upper bound on |cf_float - cf_exact| for a pentagon edge cross product.
 * Scales with uncancelled Z[τ] magnitudes (never just post-cancellation values).
 * Returns Infinity if any operand exceeds safe IEEE-754 integer range, forcing exact Z[τ].
 */
export function certifiedCrossBound(c, sigma, dx, dy) {
  const sMX = sigma.mX ?? uncancelledMag(sigma.x, sigma.den);
  const sMY = sigma.mY ?? uncancelledMag(sigma.y, sigma.den);
  const cMX = c.mX ?? ((Math.abs(c.p2.x[0]) + 2 * Math.abs(c.p2.x[1])) / 2);
  const cMY = c.mY ?? ((Math.abs(c.p2.y[0]) + 2 * Math.abs(c.p2.y[1])) / 2);
  const scale = 1 + cMX + cMY + sMX + sMY + Math.abs(dx) + Math.abs(dy);
  if (!Number.isFinite(scale)) return Infinity;
  return CERT_SAFETY_ULPS * Number.EPSILON * scale;
}

// ---------- the decision ----------
function resolveTie(edge, approach, tieMode) {
  if (tieMode === 'INCLUDE_ALL') return { s: 1, rule: 'INCLUDE_ALL' };
  if (tieMode === 'EXCLUDE_ALL') return { s: -1, rule: 'EXCLUDE_ALL' };
  for (const [v, rule] of [[approach, 'APPROACH_FIRST_ORDER'], [G_FALLBACK, 'APPROACH_SECOND_ORDER']]) {
    if (!v || (Z.isZero(v.x) && Z.isZero(v.y))) continue;
    const c = Z.sub(Z.mul(edge.EX2, v.y), Z.mul(edge.EY2, v.x));
    const sg = Z.sign(c);
    if (sg !== 0) return { s: -sg, rule };
  }
  return { s: -1, rule: 'APPROACH_DEGENERATE_EXCLUDED' };
}

/**
 * Decides acceptance of candidate c (from buildCandidateField) at σ.
 * Bit-packed return:
 *   1 (0b0001) inside      — accepted under exact Z[τ] + tieMode
 *   2 (0b0010) tie         — lies strictly on closed boundary ∂W_k (all rawSign >= 0, some == 0)
 *   4 (0b0100) escalated   — certified float bound did not clear on >= 1 edge; exact Z[τ] invoked
 *   8 (0b1000) naiveInside — naive float64 shadow (strict cf > 0 on all 5 edges, uncorrupted)
 */
export function decide(c, sigma, approach = null, tieMode = 'APPROACH', trace = null) {
  const W = WINDOWS[c.k];
  if (!W) return 0;
  const pxf = c.p2xf / 2 - sigma.xf;
  const pyf = c.p2yf / 2 - sigma.yf;

  if (W.point) {
    const near = Math.abs(pxf) + Math.abs(pyf);
    const naive = near === 0 ? 8 : 0;
    const ptBound = certifiedCrossBound(c, sigma, pxf, pyf);
    if (Number.isFinite(near) && near > ptBound) {
      trace?.push({ point: true, certified: true, bound: ptBound, residual: near, s: -1 });
      return naive;
    }
    const qx = Z.sub(Z.scale(big(c.p2.x), sigma.den), Z.scale(sigma.x, 2n));
    const qy = Z.sub(Z.scale(big(c.p2.y), sigma.den), Z.scale(sigma.y, 2n));
    if (!(Z.isZero(qx) && Z.isZero(qy))) {
      trace?.push({ point: true, certified: false, bound: ptBound, residual: near, s: -1 });
      return naive | 4;
    }
    const inc = tieMode === 'INCLUDE_ALL';
    trace?.push({
      point: true, certified: false, bound: ptBound, residual: near, s: 0,
      tie: true, resolved: inc ? 1 : -1,
      rule: tieMode === 'APPROACH' ? 'APPROACH_LEAVES_POINT_WINDOW' : tieMode
    });
    return (inc ? 1 : 0) | 2 | 4 | naive;
  }

  let strictlyOutside = false;
  let hasZeroEdge = false;
  let resolvedInside = true;
  let esc = false;
  let naive = true;
  let P2X = null, P2Y = null;

  for (const e of W.edges) {
    const v = e.from;
    const dx = pxf - v.xf;
    const dy = pyf - v.yf;
    const cf = e.exf * dy - e.eyf * dx;
    if (!(cf > 0)) naive = false;

    const bound = certifiedCrossBound(c, sigma, dx, dy);
    let rawSign, effSign, info = null;

    if (Number.isFinite(cf) && Math.abs(cf) > bound) {
      rawSign = cf > 0 ? 1 : -1;
      effSign = rawSign;
      if (trace) info = { certified: true, cf, bound, rawSign, s: effSign };
    } else {
      esc = true;
      if (!P2X) {
        P2X = Z.scale(big(c.p2.x), sigma.den);
        P2Y = Z.scale(big(c.p2.y), sigma.den);
      }
      const qx = Z.sub(Z.sub(P2X, Z.scale(sigma.x, 2n)), Z.scale(v.X2, sigma.den));
      const qy = Z.sub(Z.sub(P2Y, Z.scale(sigma.y, 2n)), Z.scale(v.Y2, sigma.den));
      const ce = Z.sub(Z.mul(e.EX2, qy), Z.mul(e.EY2, qx));
      rawSign = Z.sign(ce);
      effSign = rawSign;
      if (trace) info = { certified: false, cf, bound, exact: ce, proof: Z.signTrace(ce), rawSign, s: effSign };
      if (rawSign === 0) {
        hasZeroEdge = true;
        const r = resolveTie(e, approach, tieMode);
        effSign = r.s;
        if (info) { info.tie = true; info.rule = r.rule; info.resolved = r.s; info.s = r.s; }
      }
    }
    if (rawSign < 0) strictlyOutside = true;
    if (effSign < 0) resolvedInside = false;
    if (trace) trace.push(info);
  }

  // A point is a true boundary tie iff it lies on the CLOSED boundary ∂W_k
  // (no edge strictly violated, at least one edge exact zero).
  const onBoundaryTie = !strictlyOutside && hasZeroEdge;
  const inside = !strictlyOutside && resolvedInside;
  return (inside ? 1 : 0) | (onBoundaryTie ? 2 : 0) | (esc ? 4 : 0) | (naive ? 8 : 0);
}

/**
 * Pure 100%-exact Z[τ] reference oracle (bypasses float filter completely).
 * Exists so qualification suites can verify zero filter divergence against pure algebra.
 */
export function decideExactReference(c, sigma, approach = null, tieMode = 'APPROACH') {
  const W = WINDOWS[c.k];
  if (!W) return 0;
  if (W.point) {
    const qx = Z.sub(Z.scale(big(c.p2.x), sigma.den), Z.scale(sigma.x, 2n));
    const qy = Z.sub(Z.scale(big(c.p2.y), sigma.den), Z.scale(sigma.y, 2n));
    if (!(Z.isZero(qx) && Z.isZero(qy))) return 0;
    return (tieMode === 'INCLUDE_ALL' ? 1 : 0) | 2;
  }
  const P2X = Z.scale(big(c.p2.x), sigma.den);
  const P2Y = Z.scale(big(c.p2.y), sigma.den);
  let strictlyOutside = false, hasZero = false, resolvedInside = true;
  for (const e of W.edges) {
    const v = e.from;
    const qx = Z.sub(Z.sub(P2X, Z.scale(sigma.x, 2n)), Z.scale(v.X2, sigma.den));
    const qy = Z.sub(Z.sub(P2Y, Z.scale(sigma.y, 2n)), Z.scale(v.Y2, sigma.den));
    const rawSign = Z.sign(Z.sub(Z.mul(e.EX2, qy), Z.mul(e.EY2, qx)));
    if (rawSign < 0) strictlyOutside = true;
    else if (rawSign === 0) {
      hasZero = true;
      if (resolveTie(e, approach, tieMode).s < 0) resolvedInside = false;
    }
  }
  const tie = !strictlyOutside && hasZero;
  const inside = !strictlyOutside && resolvedInside;
  return (inside ? 1 : 0) | (tie ? 2 : 0);
}

// ---------- candidate field (σ-independent, Parseval-complete) ----------
const EX_F = E_PAR.map((v) => v[0]);
const EY_F = E_PAR.map((v) => v[1]);
const PX_F = PERP2.map((v) => zf(v.x) / 2);
const PY_F = PERP2.map((v) => (zf(v.y) / 2) * SIN72);

/**
 * Exact Parseval-bounded enumeration of ALL n ∈ Z⁵ with index 0..5,
 * ‖π∥(n)‖ ≤ radius + 1.5, and ‖π⊥(n)‖ ≤ perpRadius.
 *
 * Uses Parseval's exact identity in R⁵:
 *   Σ nⱼ² = (2/5)‖π∥(n)‖² + (2/5)‖π⊥(n)‖² + (1/5)k²
 * proving 100% completeness (no disconnected BFS islands) for every phason shift
 * with ‖σ‖ ≤ phasonDomainRadius (where perpRadius ≥ τ + phasonDomainRadius + 0.05).
 * Disk membership `inDisk` is decided strictly in Z[τ]: ‖π∥(n)‖² < radius².
 */
export function buildCandidateField({ radius = 11, perpRadius = 3.2, phasonDomainRadius = null } = {}) {
  if (!Number.isInteger(radius) || radius < 2 || radius > 40) {
    throw new RangeError('RADIUS_MUST_BE_INTEGER_2_TO_40');
  }
  const domainR = phasonDomainRadius !== null
    ? Math.max(0, Number(phasonDomainRadius))
    : Math.max(0, Math.floor((perpRadius - TAU - 0.05) * 100) / 100);
  const effPerp = Math.max(perpRadius, TAU + domainR + 0.05);
  const outer = radius + 1.5;
  const outer2 = outer * outer;
  const perp2Max = effPerp * effPerp;

  const maxNorm2 = Math.floor(0.4 * (outer2 + perp2Max) + 0.2 * 25) + 1;
  const maxCoord = Math.ceil(0.4 * (outer + effPerp) + 1);
  const R2 = BigInt(radius * radius);

  const list = [];
  const byKey = new Map();

  for (let n0 = -maxCoord; n0 <= maxCoord; n0++) {
    const r0 = maxNorm2 - n0 * n0;
    if (r0 < 0) continue;
    const lim1 = Math.min(maxCoord, Math.floor(Math.sqrt(r0)));
    for (let n1 = -lim1; n1 <= lim1; n1++) {
      const r1 = r0 - n1 * n1;
      const lim2 = Math.min(maxCoord, Math.floor(Math.sqrt(r1)));
      for (let n2 = -lim2; n2 <= lim2; n2++) {
        const r2 = r1 - n2 * n2;
        const lim3 = Math.min(maxCoord, Math.floor(Math.sqrt(r2)));
        const p012 = n0 + n1 + n2;
        const x012 = n0 * EX_F[0] + n1 * EX_F[1] + n2 * EX_F[2];
        const y012 = n0 * EY_F[0] + n1 * EY_F[1] + n2 * EY_F[2];
        const u012 = n0 * PX_F[0] + n1 * PX_F[1] + n2 * PX_F[2];
        const v012 = n0 * PY_F[0] + n1 * PY_F[1] + n2 * PY_F[2];
        for (let n3 = -lim3; n3 <= lim3; n3++) {
          const r3 = r2 - n3 * n3;
          const p0123 = p012 + n3;
          const x0123 = x012 + n3 * EX_F[3];
          const y0123 = y012 + n3 * EY_F[3];
          const u0123 = u012 + n3 * PX_F[3];
          const v0123 = v012 + n3 * PY_F[3];
          for (let k = 0; k <= 5; k++) {
            const n4 = k - p0123;
            if (n4 * n4 > r3) continue;
            const x = x0123 + n4 * EX_F[4];
            const y = y0123 + n4 * EY_F[4];
            if (x * x + y * y > outer2) continue;
            const u = u0123 + n4 * PX_F[4];
            const v = v0123 + n4 * PY_F[4];
            if (u * u + v * v > perp2Max) continue;

            const n = [n0, n1, n2, n3, n4];
            const p2 = perp2Int(n);
            const p2xf = zf(p2.x);
            const p2yf = zf(p2.y);
            const mX = (Math.abs(p2.x[0]) + 2 * Math.abs(p2.x[1])) / 2;
            const mY = (Math.abs(p2.y[0]) + 2 * Math.abs(p2.y[1])) / 2;
            const inDisk = Z.sign(Z.sub([R2, 0n], parNorm2(n))) > 0;
            const key = encodeKey(n);
            const c = Object.freeze({
              key, n: Object.freeze(n), k, x, y, p2, p2xf, p2yf, mX, mY, inDisk
            });
            list.push(c);
            byKey.set(key, c);
          }
        }
      }
    }
  }
  return Object.freeze({
    radius,
    perpRadius: effPerp,
    phasonDomainRadius: domainR,
    enumeration: 'EXACT_PARSEVAL_SPHERE',
    list: Object.freeze(list),
    byKey
  });
}

// ---------- floors ----------
const AREA_THICK = Math.sin(2 * Math.PI / 5);
const AREA_THIN = Math.sin(Math.PI / 5);

export function generateFloor(field, { sigma = SIGMA_CENTER, approach = null, tieMode = 'APPROACH' } = {}) {
  if (!TIE_MODES.includes(tieMode)) throw new RangeError('UNKNOWN_TIE_MODE');
  const [sx, sy] = sigmaActual(sigma);
  const sigmaRadius = Math.hypot(sx, sy);
  const withinDomain = Number.isFinite(sigmaRadius) && sigmaRadius <= field.phasonDomainRadius + 1e-12;

  const accepted = new Set();
  const vertices = new Map();
  const phantoms = [], contested = [], ties = [];
  let escalations = 0;

  for (const c of field.list) {
    const r = decide(c, sigma, approach, tieMode);
    if (r & 4) escalations++;
    const inside = (r & 1) === 1;
    const naive = (r & 8) === 8;
    if (inside) accepted.add(c.key);
    if (c.inDisk) {
      if (r & 2) ties.push(c);
      if (inside !== naive) (inside ? contested : phantoms).push(c);
      if (inside) vertices.set(c.key, c);
    }
  }

  const keys = Array.from(vertices.keys()).sort((a, b) => a - b);
  const digest = sha256Hex(`${TAU_GATE_SCHEMA}|R=${field.radius}|${keys.join(',')}`);
  const edges = [], rhombi = [];
  for (const key of keys) {
    for (let j = 0; j < 5; j++) {
      const b = key + POW[j];
      if (vertices.has(b)) edges.push({ a: key, b, j, ek: key * 5 + j });
    }
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
      const k1 = key + POW[i], k2 = key + POW[j], k3 = key + POW[i] + POW[j];
      if (vertices.has(k1) && vertices.has(k2) && vertices.has(k3)) {
        const d = j - i;
        rhombi.push({ key, i, j, k1, k2, k3, thick: d === 1 || d === 4 });
      }
    }
  }

  // Coverage inside an inner disk: Σ tile area / disk area (≈1 for a valid Penrose tiling;
  // >1 for over-tiled INCLUDE_ALL; <1 for fractured EXCLUDE_ALL).
  const rc = field.radius - 1.5;
  let area = 0;
  for (const t of rhombi) {
    const a = vertices.get(t.key), b = vertices.get(t.k3);
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    if (cx * cx + cy * cy < rc * rc) area += t.thick ? AREA_THICK : AREA_THIN;
  }

  return Object.freeze({
    schema: TAU_GATE_SCHEMA,
    radius: field.radius,
    sigma,
    tieMode,
    approach,
    vertices,
    accepted,
    keys,
    digest,
    edges,
    rhombi,
    stats: Object.freeze({
      tested: field.list.length,
      vertices: keys.length,
      rhombi: rhombi.length,
      escalations,
      ties: ties.length,
      phantoms: phantoms.length,
      contested: contested.length,
      naive_disagreements: phantoms.length + contested.length,
      coverage: area / (Math.PI * rc * rc),
      sigma_radius: sigmaRadius,
      within_certified_phason_domain: withinDomain
    }),
    ties,
    phantoms,
    contested,
    empirical_credit: 0
  });
}

export function diffFloors(a, b) {
  const appeared = [], vanished = [];
  for (const k of b.keys) if (!a.vertices.has(k)) appeared.push(k);
  for (const k of a.keys) if (!b.vertices.has(k)) vanished.push(k);
  const ea = new Set(a.edges.map((e) => e.ek)), eb = new Set(b.edges.map((e) => e.ek));
  const edgesAdded = [], edgesRemoved = [];
  for (const e of eb) if (!ea.has(e)) edgesAdded.push(e);
  for (const e of ea) if (!eb.has(e)) edgesRemoved.push(e);
  return { appeared, vanished, edgesAdded, edgesRemoved, flips: appeared.length + vanished.length };
}

/**
 * Finite-disk interior geometric tiling verifier (`TSFT-06`).
 *
 * Explicitly checks the interior patch (r < radius - 2.2), NEVER claiming an infinite-plane
 * proof from finite-shell construction:
 *   1. Pairwise SAT polygon interior overlap across nearby rhombi (`overlapping_tile_pairs`)
 *   2. Centroid-inside-other-quad check (`overlapping_tile_centroids`, retained for continuity)
 *   3. Interior edge valence === 2 (every interior tile edge borders exactly 2 rhombi)
 *   4. Interior vertex angle-sum === 2π and legal P3 vertex configuration (`outlier_vertices`)
 *   5. Area coverage inside inner disk
 */
export function verifyTilingIntegrity(floor, onOverlap = null) {
  const verts = floor.vertices;
  const innerR = Math.max(2, floor.radius - 2.2);
  const innerR2 = innerR * innerR;
  const edgePairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

  const polys = floor.rhombi.map((t, idx) => {
    const p0 = verts.get(t.key), p1 = verts.get(t.k1), p2 = verts.get(t.k3), p3 = verts.get(t.k2);
    const cx = (p0.x + p2.x) / 2, cy = (p0.y + p2.y) / 2;
    const inside = (cx * cx + cy * cy) < innerR2;
    return { idx, t, cx, cy, inside, pts: [p0, p1, p2, p3] };
  });

  const pointInConvexQuad = (px, py, pts) => {
    let pos = 0, neg = 0;
    for (let i = 0; i < 4; i++) {
      const a = pts[i], b = pts[(i + 1) % 4];
      const cr = (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
      if (cr > 1e-6) pos++;
      else if (cr < -1e-6) neg++;
      else return false;
    }
    return pos === 4 || neg === 4;
  };

  // Separating Axis Theorem (SAT) test for strict open-interior overlap between two convex quads
  const quadsOverlapInterior = (ptsA, ptsB) => {
    const axes = [
      [-(ptsA[1].y - ptsA[0].y), ptsA[1].x - ptsA[0].x],
      [-(ptsA[2].y - ptsA[1].y), ptsA[2].x - ptsA[1].x],
      [-(ptsB[1].y - ptsB[0].y), ptsB[1].x - ptsB[0].x],
      [-(ptsB[2].y - ptsB[1].y), ptsB[2].x - ptsB[1].x]
    ];
    for (const [ax, ay] of axes) {
      let minA = Infinity, maxA = -Infinity, minB = Infinity, maxB = -Infinity;
      for (let k = 0; k < 4; k++) {
        const pa = ptsA[k].x * ax + ptsA[k].y * ay;
        const pb = ptsB[k].x * ax + ptsB[k].y * ay;
        if (pa < minA) minA = pa;
        if (pa > maxA) maxA = pa;
        if (pb < minB) minB = pb;
        if (pb > maxB) maxB = pb;
      }
      if (maxA <= minB + 1e-7 || maxB <= minA + 1e-7) return false;
    }
    return true;
  };

  let overlappingCentroids = 0;
  let overlappingPairs = 0;
  for (let i = 0; i < polys.length; i++) {
    const A = polys[i];
    if (!A.inside) continue;
    let centroidHit = false;
    for (let j = 0; j < polys.length; j++) {
      if (i === j) continue;
      const B = polys[j];
      if ((A.cx - B.cx) ** 2 + (A.cy - B.cy) ** 2 > 4.5) continue;
      if (!centroidHit && pointInConvexQuad(A.cx, A.cy, B.pts)) centroidHit = true;
      if ((B.inside ? i < j : true) && quadsOverlapInterior(A.pts, B.pts)) {
        overlappingPairs++;
        onOverlap?.(A.idx, B.idx);
      }
    }
    if (centroidHit) overlappingCentroids++;
  }

  // Edge valence & vertex angle-sum inside r < innerR
  const edgeCounts = new Map();
  const angleSums = new Map();
  const quadCornerAngle = (prev, cur, next) => {
    const ax = prev.x - cur.x, ay = prev.y - cur.y;
    const bx = next.x - cur.x, by = next.y - cur.y;
    const dot = ax * bx + ay * by;
    const cr = Math.abs(ax * by - ay * bx);
    return Math.atan2(cr, dot);
  };
  for (const P of polys) {
    const keys4 = [P.t.key, P.t.k1, P.t.k3, P.t.k2];
    for (let s = 0; s < 4; s++) {
      const ka = keys4[s], kb = keys4[(s + 1) % 4];
      const ek = edgePairKey(ka, kb);
      edgeCounts.set(ek, (edgeCounts.get(ek) || 0) + 1);
      const prev = P.pts[(s + 3) % 4], cur = P.pts[s], next = P.pts[(s + 1) % 4];
      angleSums.set(ka, (angleSums.get(ka) || 0) + quadCornerAngle(prev, cur, next));
    }
  }

  let invalidInteriorEdges = 0;
  for (const e of floor.edges) {
    const va = verts.get(e.a), vb = verts.get(e.b);
    if (!va || !vb) continue;
    const mx = (va.x + vb.x) * 0.5, my = (va.y + vb.y) * 0.5;
    if (mx * mx + my * my >= innerR2) continue;
    const ek = edgePairKey(e.a, e.b);
    if ((edgeCounts.get(ek) || 0) !== 2) invalidInteriorEdges++;
  }

  let outlierVertices = 0;
  let invalidAngleSums = 0;
  for (const k of floor.keys) {
    const c = verts.get(k);
    if (c.x * c.x + c.y * c.y >= innerR2) continue;
    if (vertexTypeName(floor.accepted, k) === 'outlier') outlierVertices++;
    const sum = angleSums.get(k) || 0;
    if (Math.abs(sum - 2 * Math.PI) > 1e-4) invalidAngleSums++;
  }

  return Object.freeze({
    scope: 'FINITE_DISK_INTERIOR_PATCH_VERIFICATION',
    inner_radius: innerR,
    overlapping_tile_centroids: overlappingCentroids,
    overlapping_tile_pairs: overlappingPairs,
    invalid_interior_edges: invalidInteriorEdges,
    invalid_vertex_angle_sums: invalidAngleSums,
    outlier_vertices: outlierVertices,
    coverage: floor.stats.coverage,
    valid_penrose_patch: (
      overlappingCentroids === 0 &&
      overlappingPairs === 0 &&
      invalidInteriorEdges === 0 &&
      invalidAngleSums === 0 &&
      outlierVertices === 0 &&
      floor.stats.coverage > 0.94 &&
      floor.stats.coverage < 1.06
    )
  });
}

// ---------- vertex configurations ----------
function rot10(m, r) { return ((m << r) | (m >>> (10 - r))) & 1023; }
function rev10(m) { let o = 0; for (let i = 0; i < 10; i++) if (m >> i & 1) o |= 1 << (9 - i); return o; }

export function vertexMask(acceptedSet, key) {
  let m = 0;
  for (let j = 0; j < 5; j++) {
    if (acceptedSet.has(key + POW[j])) m |= 1 << (2 * j);
    if (acceptedSet.has(key - POW[j])) m |= 1 << ((2 * j + 5) % 10);
  }
  return m;
}

export function canonicalMask(m) {
  let best = 1024;
  const r = rev10(m);
  for (let i = 0; i < 10; i++) best = Math.min(best, rot10(m, i), rot10(r, i));
  return best;
}

const GREEK = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'theta', 'kappa'];
let TYPE_TABLE = null;

/** Neutral names for the 7 legal P3 vertex configurations, ordered by canonical mask. */
export function vertexTypeTable() {
  if (TYPE_TABLE) return TYPE_TABLE;
  const field = buildCandidateField({ radius: 9, perpRadius: 3.2 });
  const floor = generateFloor(field, { sigma: sigmaFromActual(0.2137, 0.1309) });
  const set = new Set();
  for (const k of floor.keys) {
    const c = floor.vertices.get(k);
    if (Math.hypot(c.x, c.y) < 7) set.add(canonicalMask(vertexMask(floor.accepted, k)));
  }
  TYPE_TABLE = new Map(Array.from(set).sort((a, b) => a - b).map((m, i) => [m, GREEK[i] || `type-${String.fromCharCode(97 + i)}`]));
  return TYPE_TABLE;
}

export function vertexTypeName(acceptedSet, key) {
  return vertexTypeTable().get(canonicalMask(vertexMask(acceptedSet, key))) || 'outlier';
}

// ---------- singular set (for drawing the phason dial) ----------
/** Segments in the actual internal plane where some disk vertex sits on a window edge. */
export function singularSegments(field, { within = 1.6 } = {}) {
  const segs = [], points = [];
  for (const c of field.list) {
    if (!c.inDisk) continue;
    const W = WINDOWS[c.k];
    const px = c.p2xf / 2, py = c.p2yf / 2;
    if (W.point) {
      const ax = px, ay = py * SIN72;
      if (Math.hypot(ax, ay) <= within) points.push(ax, ay);
      continue;
    }
    for (const e of W.edges) {
      const x1 = px - e.from.xf, y1 = (py - e.from.yf) * SIN72;
      const x2 = px - e.to.xf, y2 = (py - e.to.yf) * SIN72;
      const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy;
      const t = Math.max(0, Math.min(1, -(x1 * dx + y1 * dy) / L));
      if (Math.hypot(x1 + t * dx, y1 + t * dy) <= within) segs.push(x1, y1, x2, y2);
    }
  }
  return { segments: new Float32Array(segs), points: new Float32Array(points) };
}

/** Full readable proof for one candidate (the τ-Gate chamber). */
export function traceMembership(c, sigma, approach = null, tieMode = 'APPROACH') {
  const trace = [];
  const r = decide(c, sigma, approach, tieMode, trace);
  return Object.freeze({
    n: c.n,
    k: c.k,
    inside: (r & 1) === 1,
    tie: (r & 2) === 2,
    escalated: (r & 4) === 4,
    naive_float_inside: (r & 8) === 8,
    edges: trace,
    sigma: sigmaLabel(sigma),
    tieMode
  });
}
