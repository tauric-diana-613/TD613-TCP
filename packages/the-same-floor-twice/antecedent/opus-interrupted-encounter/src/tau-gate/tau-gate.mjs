/**
 * ◆ NEW CAPABILITY · τ-GATE — exact cut-and-project floor renderer.
 *
 * Identity: wildfield.same-floor.tau-gate/v1 (introduced by "The Same Floor Twice").
 *
 * What it is
 *   The rhombic Penrose floor obtained by cutting Z⁵ with the 2-plane E∥ and
 *   accepting a lattice point n when its internal image π⊥(n) lies in the
 *   acceptance window W_k shifted by a phason coordinate σ, where k = Σnⱼ is
 *   the index layer. W_k = π⊥ of the hypersimplex section {t∈[0,1]⁵, Σt = k};
 *   for k = 1..4 these are pentagons of circumradius 1, τ, τ, 1 (alternating
 *   orientation); k = 0, 5 are degenerate point windows.
 *
 * What is new
 *   1. Every acceptance decision is a *proof*: a certified float filter
 *      (|c̃| > Θ ⇒ sign(c̃) = sign(c), by a forward error bound several orders
 *      of magnitude below Θ), escalating to exact Z[τ] arithmetic (zt.mjs)
 *      whenever the float is not certified. Internal Y coordinates are carried
 *      in units of sin 72°, which keeps every window test inside Q(τ) while
 *      preserving orientation signs.
 *   2. Ties (points exactly on a window boundary — singular phason positions)
 *      are named, never guessed. They are resolved by a declared rule:
 *        APPROACH     – the limit floor along the visitor's direction of
 *                       arrival (symbolic perturbation σ + εv, then σ + εv + ε²g)
 *        INCLUDE_ALL  – symmetric inclusion  (an impossible form)
 *        EXCLUDE_ALL  – symmetric exclusion  (an impossible form)
 *   3. A naive float shadow (plain sign of c̃ at zero) is computed beside each
 *      decision so that its disagreements with the proof remain inspectable.
 *   4. Floors carry a SHA-256 digest of their exact vertex set inside a disk
 *      decided exactly (|π∥(n)|² < R² in Z[τ]). Two floors are "the same"
 *      only when their digests are equal.
 *
 * Limits (declared)
 *   - Drawing coordinates are float64 (display only; never used for decisions).
 *   - 2D Penrose from Z⁵ only. The 6D→3D icosahedral cupola remains a horizon.
 *   - empirical_credit: 0. A mathematical model, not a physical measurement.
 */
import * as Z from './zt.mjs';
import { sha256Hex } from './sha256.mjs';

export const TAU_GATE_SCHEMA = 'wildfield.same-floor.tau-gate/v1';
export const TAU = Z.TAU_FLOAT;
export const SIN72 = Math.sin(2 * Math.PI / 5);
export const THETA = 1e-9; // certification threshold (scaled by local magnitude below)
export const TIE_MODES = Object.freeze(['APPROACH', 'INCLUDE_ALL', 'EXCLUDE_ALL']);

export const TAU_GATE_CONTRACT = Object.freeze({
  schema: TAU_GATE_SCHEMA,
  lattice: 'Z^5', physical_space: 'E_par (2D)', internal_space: 'E_perp (2D) + index layer',
  decision_field: 'Q(tau) exact, certified float filter',
  tie_policy: 'NAMED_AND_RESOLVED_BY_DECLARED_RULE',
  float_role: 'FILTER_WITH_FORWARD_ERROR_BOUND_AND_DISPLAY_ONLY',
  digest: 'SHA-256 of sorted exact vertex keys inside an exactly decided disk',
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
export function encodeKey(n) { let k = 0; for (let j = 0; j < 5; j++) k += (n[j] + OFF) * POW[j]; return k; }
export function decodeKey(key) { const n = []; for (let j = 0; j < 5; j++) n.push(Math.floor(key / POW[j]) % 128 - OFF); return n; }

const zf = (p) => (p[0] + p[1] * TAU); // float of an a+bτ pair given as numbers
const big = (p) => [BigInt(p[0]), BigInt(p[1])];

function perp2Int(n) {
  let xa = 0, xb = 0, ya = 0, yb = 0;
  for (let j = 0; j < 5; j++) {
    xa += n[j] * PERP2[j].x[0]; xb += n[j] * PERP2[j].x[1];
    ya += n[j] * PERP2[j].y[0]; yb += n[j] * PERP2[j].y[1];
  }
  return { x: [xa, xb], y: [ya, yb] };
}
function parallel(n) {
  let x = 0, y = 0;
  for (let j = 0; j < 5; j++) { x += n[j] * E_PAR[j][0]; y += n[j] * E_PAR[j][1]; }
  return [x, y];
}
/** 2|π∥(n)|² as an a+bτ integer pair: 2Σnᵢ² + Σ_{i<j} nᵢnⱼ·2cos(72°(j−i)). */
function parNorm2x2(n) {
  let a = 0, b = 0;
  for (let i = 0; i < 5; i++) a += 2 * n[i] * n[i];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
    const d = j - i, p = n[i] * n[j];
    if (d === 1 || d === 4) { a -= p; b += p; } // 2cos72 = τ − 1
    else { b -= p; }                            // 2cos144 = −τ
  }
  return [a, b];
}

// ---------- windows ----------
function hullCCW(points) {
  const pts = points.slice().sort((p, q) => p.xf - q.xf || p.yf - q.yf);
  const cross = (o, a, b) => (a.xf - o.xf) * (b.yf - o.yf) - (a.yf - o.yf) * (b.xf - o.xf);
  const lower = [], upper = [];
  for (const p of pts) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 1e-12) lower.pop(); lower.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 1e-12) upper.pop(); upper.push(p); }
  upper.pop(); lower.pop();
  return lower.concat(upper);
}
function subsets(k) {
  const out = [];
  for (let m = 0; m < 32; m++) { let c = 0; for (let j = 0; j < 5; j++) if (m >> j & 1) c++; if (c === k) out.push(m); }
  return out;
}
/** Window vertices (2× scaled internal coordinates), CCW, with exact edges. */
export const WINDOWS = Object.freeze([0, 1, 2, 3, 4, 5].map((k) => {
  const sums = subsets(k).map((m) => {
    let xa = 0, xb = 0, ya = 0, yb = 0;
    for (let j = 0; j < 5; j++) if (m >> j & 1) { xa += PERP2[j].x[0]; xb += PERP2[j].x[1]; ya += PERP2[j].y[0]; yb += PERP2[j].y[1]; }
    return { x2: [xa, xb], y2: [ya, yb], xf: zf([xa, xb]) / 2, yf: zf([ya, yb]) / 2 };
  });
  if (k === 0 || k === 5) return Object.freeze({ k, point: true, vertices: Object.freeze([sums[0]]), edges: Object.freeze([]), allSums: sums });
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
  return Object.freeze({ x: X, y: Y, den: D, xf: Z.toFloat(X) / Number(D), yf: Z.toFloat(Y) / Number(D) });
}
/** Quantizes an actual (x, y) internal-plane position to an exact dyadic σ. */
export function sigmaFromActual(x, y, bits = 20) {
  const D = 2 ** bits;
  return sigmaExact([Math.round(x * D), 0], [Math.round((y / SIN72) * D), 0], BigInt(D));
}
export const SIGMA_CENTER = sigmaExact([0, 0], [0, 0], 1n);
export const sigmaActual = (s) => [s.xf, s.yf * SIN72];
export function sigmaEquals(a, b) {
  return Z.isZero(Z.sub(Z.scale(a.x, b.den), Z.scale(b.x, a.den))) && Z.isZero(Z.sub(Z.scale(a.y, b.den), Z.scale(b.y, a.den)));
}
export const sigmaIsCenter = (s) => Z.isZero(s.x) && Z.isZero(s.y);
export function sigmaLabel(s) {
  const f = (v) => `${Z.show(v)}${s.den === 1n ? '' : '/' + s.den}`;
  return `(${f(s.x)}, ${f(s.y)}·sin72°)`;
}
/** Exact direction from σ_to toward σ_from (the side from which a visitor arrived). */
export function approachVector(from, to) {
  if (!from) return null;
  return { x: Z.sub(Z.scale(from.x, to.den), Z.scale(to.x, from.den)), y: Z.sub(Z.scale(from.y, to.den), Z.scale(to.y, from.den)) };
}
const G_FALLBACK = { x: [2n, 0n], y: [1n, 0n] };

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
 * Returns bit-packed result: 1 inside, 2 tie, 4 escalated, 8 naive-float inside.
 */
export function decide(c, sigma, approach = null, tieMode = 'APPROACH', trace = null) {
  const W = WINDOWS[c.k];
  if (!W) return 0;
  const pxf = c.p2xf / 2 - sigma.xf, pyf = c.p2yf / 2 - sigma.yf;
  const theta = THETA * (1 + Math.abs(pxf) + Math.abs(pyf));
  if (W.point) {
    const near = Math.abs(pxf) + Math.abs(pyf);
    const naive = near === 0 ? 8 : 0;
    if (near > theta) { trace?.push({ point: true, certified: true, s: -1 }); return naive; }
    const qx = Z.sub(Z.scale(big(c.p2.x), sigma.den), Z.scale(sigma.x, 2n));
    const qy = Z.sub(Z.scale(big(c.p2.y), sigma.den), Z.scale(sigma.y, 2n));
    if (!(Z.isZero(qx) && Z.isZero(qy))) { trace?.push({ point: true, certified: false, s: -1 }); return naive | 4; }
    const inc = tieMode === 'INCLUDE_ALL';
    trace?.push({ point: true, certified: false, s: 0, tie: true, rule: tieMode === 'APPROACH' ? 'APPROACH_LEAVES_POINT_WINDOW' : tieMode });
    return (inc ? 1 : 0) | 2 | 4 | naive;
  }
  let inside = true, tie = false, esc = false, naive = true;
  let P2X = null, P2Y = null;
  for (const e of W.edges) {
    const v = e.from;
    const cf = e.exf * (pyf - v.yf) - e.eyf * (pxf - v.xf);
    if (!(cf > 0)) naive = false;
    let s, info = null;
    if (Math.abs(cf) > theta) {
      s = cf > 0 ? 1 : -1;
      if (trace) info = { certified: true, cf, s };
    } else {
      esc = true;
      if (!P2X) { P2X = Z.scale(big(c.p2.x), sigma.den); P2Y = Z.scale(big(c.p2.y), sigma.den); }
      const qx = Z.sub(Z.sub(P2X, Z.scale(sigma.x, 2n)), Z.scale(v.X2, sigma.den));
      const qy = Z.sub(Z.sub(P2Y, Z.scale(sigma.y, 2n)), Z.scale(v.Y2, sigma.den));
      const ce = Z.sub(Z.mul(e.EX2, qy), Z.mul(e.EY2, qx));
      s = Z.sign(ce);
      if (trace) info = { certified: false, cf, exact: ce, proof: Z.signTrace(ce), s };
      if (s === 0) {
        tie = true;
        const r = resolveTie(e, approach, tieMode);
        s = r.s;
        if (info) { info.tie = true; info.rule = r.rule; info.resolved = r.s; }
      }
    }
    if (trace) trace.push(info);
    if (s < 0) { inside = false; if (!trace && !tie) { naive = false; break; } }
  }
  return (inside ? 1 : 0) | (tie ? 2 : 0) | (esc ? 4 : 0) | (naive ? 8 : 0);
}

// ---------- candidate field (σ-independent) ----------
/**
 * All n ∈ Z⁵ with index 0..5, |π∥(n)| ≤ R + 1.5 and |π⊥(n)| ≤ perpRadius, reached by
 * unit steps from the origin. `inDisk` is decided exactly: |π∥(n)|² < R² (R integer).
 */
export function buildCandidateField({ radius = 11, perpRadius = 3.2 } = {}) {
  if (!Number.isInteger(radius) || radius < 2 || radius > 40) throw new RangeError('RADIUS_MUST_BE_INTEGER_2_TO_40');
  const outer = radius + 1.5;
  const list = [], byKey = new Map();
  const start = [0, 0, 0, 0, 0];
  const queue = [start];
  const seen = new Set([encodeKey(start)]);
  const R2x2 = BigInt(2 * radius * radius);
  while (queue.length) {
    const n = queue.pop();
    const k = n[0] + n[1] + n[2] + n[3] + n[4];
    const [x, y] = parallel(n);
    const p2 = perp2Int(n);
    const p2xf = zf(p2.x), p2yf = zf(p2.y);
    const perpActual = Math.hypot(p2xf / 2, (p2yf / 2) * SIN72);
    if (k < 0 || k > 5 || Math.hypot(x, y) > outer || perpActual > perpRadius) continue;
    const nn = parNorm2x2(n);
    const inDisk = Z.sign(Z.sub([R2x2, 0n], big(nn))) > 0;
    const key = encodeKey(n);
    const c = Object.freeze({ key, n: Object.freeze(n.slice()), k, x, y, p2, p2xf, p2yf, inDisk });
    list.push(c); byKey.set(key, c);
    for (let j = 0; j < 5; j++) for (const d of [1, -1]) {
      const m = n.slice(); m[j] += d;
      if (Math.abs(m[j]) > 60) continue;
      const mk = encodeKey(m);
      if (!seen.has(mk)) { seen.add(mk); queue.push(m); }
    }
  }
  return Object.freeze({ radius, perpRadius, list: Object.freeze(list), byKey });
}

// ---------- floors ----------
const AREA_THICK = Math.sin(2 * Math.PI / 5), AREA_THIN = Math.sin(Math.PI / 5);

export function generateFloor(field, { sigma = SIGMA_CENTER, approach = null, tieMode = 'APPROACH' } = {}) {
  if (!TIE_MODES.includes(tieMode)) throw new RangeError('UNKNOWN_TIE_MODE');
  const accepted = new Set();
  const vertices = new Map();
  const phantoms = [], contested = [], ties = [];
  let escalations = 0;
  for (const c of field.list) {
    const r = decide(c, sigma, approach, tieMode);
    if (r & 4) escalations++;
    const inside = (r & 1) === 1, naive = (r & 8) === 8;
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
  // coverage inside an inner disk: Σ tile area / disk area (≈1 for a true tiling)
  const rc = field.radius - 1.5;
  let area = 0;
  for (const t of rhombi) {
    const a = vertices.get(t.key), b = vertices.get(t.k3);
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    if (cx * cx + cy * cy < rc * rc) area += t.thick ? AREA_THICK : AREA_THIN;
  }
  return Object.freeze({
    schema: TAU_GATE_SCHEMA, radius: field.radius, sigma, tieMode, approach,
    vertices, accepted, keys, digest, edges, rhombi,
    stats: Object.freeze({
      tested: field.list.length, vertices: keys.length, rhombi: rhombi.length,
      escalations, ties: ties.length, naive_disagreements: phantoms.length + contested.length,
      coverage: area / (Math.PI * rc * rc)
    }),
    ties, phantoms, contested, empirical_credit: 0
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
/** Neutral names for vertex configurations, ordered by canonical mask of a generic reference floor. */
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
      // distance from origin to segment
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
    n: c.n, k: c.k, inside: (r & 1) === 1, tie: (r & 2) === 2, escalated: (r & 4) === 4, naive_float_inside: (r & 8) === 8,
    edges: trace, sigma: sigmaLabel(sigma), tieMode
  });
}
