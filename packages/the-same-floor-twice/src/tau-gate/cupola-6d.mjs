/**
 * ◆ NEW CAPABILITY EXTENSION · 6D → 3D EXACT ICOSAHEDRAL CUPOLA
 * (`wildfield.same-floor.cupola-6d/v1`)
 *
 * Brings the exact algebraic icosahedral 6D → 3D cut-and-project geometry of
 * `companions/exact-6d-python/bridge/phason_gate_exact.py` natively into JavaScript
 * using `zt.mjs` exact BigInt Z[τ] arithmetic (zero float in any acceptance-window decision!).
 *
 * Exact algebraic identities verified in Z[τ]:
 *   τ  = (1 + √5)/2 = [0, 1]
 *   τ' = 1 − τ      = [1, -1]
 *   B_par_raw  = [[1, -1, 0,  0, τ,  τ ],
 *                 [τ,  τ, 1, -1, 0,  0 ],
 *                 [0,  0, τ,  τ, 1, -1 ]]
 *   B_perp_raw = [[1, -1, 0,  0, τ', τ'],
 *                 [τ', τ',1, -1, 0,  0 ],
 *                 [0,  0, τ', τ',1, -1 ]]
 *
 *   Row norm²(B_par_raw)  = 2 + 2τ² = 2(2 + τ)  = [4, 2]
 *   Row norm²(B_perp_raw) = 2 + 2τ'²= 2(2 + τ') = [6, -2]
 *   B_par_raw · B_perp_raw^T = 0_3×3  (exact orthogonal cut E_par ⊥ E_perp)
 *   c_par  = 1 / √(2(2+τ))  ≈ 0.3717480344601845
 *   c_perp = 1 / √(2(2+τ')) ≈ 0.6015009550075457
 *
 * Declared Scope & Limits (`TSFT-06`):
 *   - Finite-shell lattice enumeration (`‖m‖² ≤ maxNorm2`, coordinates in `[-7, 7]⁶`) around origin.
 *   - Supports exact `Q(τ)` internal coordinates OR explicitly tagged float quantization `Q/1024`.
 *   - Implements BOTH spherical/box normalized acceptance windows AND the exact `phason_gate_exact.py`
 *     rational custody box test (`c_perp * (B_perp_raw · n)_i + w_i ∈ [lo_i, hi_i]`).
 *   - Canonical infinite Ammann–Kramer rhombic-triacontahedron / supermoiré closure is explicitly
 *     NOT claimed from finite-shell construction (`canonical_supermoire_closure: false`).
 *   - empirical_credit: 0.
 */
import * as Z from './zt.mjs';
import { sha256Hex } from './sha256.mjs';

export const CUPOLA_6D_SCHEMA = 'wildfield.same-floor.cupola-6d/v1';
export const TAU = Z.TAU_FLOAT;
export const TAU_CONJ = 1 - TAU;
export const C_PAR = 1 / Math.sqrt(2 * (2 + TAU));       // 0.37174803446...
export const C_PERP = 1 / Math.sqrt(2 * (2 + TAU_CONJ)); // 0.60150095501...

export const CUPOLA_6D_CONTRACT = Object.freeze({
  schema: CUPOLA_6D_SCHEMA,
  projection_space: 'Z^6 -> E_par(R^3) (+) E_perp(R^3)',
  decision_arithmetic: 'EXACT_BIGINT_Z_TAU',
  max_coord_bound: 7,
  max_norm2_bound: 49,
  supports_exact_q_tau_shift: true,
  supports_custody_box_exact: true,
  canonical_supermoire_closure: false,
  display_projection_uses_float64_only_for_view: true,
  empirical_credit: 0
});

const Z0 = [0n, 0n], Z1 = [1n, 0n], ZM1 = [-1n, 0n];
const ZTAU = [0n, 1n];
const ZTP = [1n, -1n]; // τ' = 1 - τ

export const B_PAR_RAW = Object.freeze([
  Object.freeze([Z1, ZM1, Z0, Z0, ZTAU, ZTAU]),
  Object.freeze([ZTAU, ZTAU, Z1, ZM1, Z0, Z0]),
  Object.freeze([Z0, Z0, ZTAU, ZTAU, Z1, ZM1])
]);

export const B_PERP_RAW = Object.freeze([
  Object.freeze([Z1, ZM1, Z0, Z0, ZTP, ZTP]),
  Object.freeze([ZTP, ZTP, Z1, ZM1, Z0, Z0]),
  Object.freeze([Z0, Z0, ZTP, ZTP, Z1, ZM1])
]);

export const ROW_NORM2_PAR = Object.freeze([4n, 2n]);   // 2(2 + τ)
export const ROW_NORM2_PERP = Object.freeze([6n, -2n]); // 2(2 + τ')

function dot6Z(row, m) {
  let acc = Z.ZERO;
  for (let j = 0; j < 6; j++) {
    if (m[j] !== 0) acc = Z.add(acc, Z.scale(row[j], m[j]));
  }
  return acc;
}

/** Exact verification in Z[τ] matching `phason_gate_exact.py`: B_par·B_par^T = 2(2+τ)I, B_perp·B_perp^T = 2(2+τ')I, B_par·B_perp^T = 0. */
export function verifyIcosahedralCutExact() {
  const matMulT = (A, B) => Array.from({ length: 3 }, (_, i) =>
    Array.from({ length: 3 }, (_, j) => {
      let s = Z.ZERO;
      for (let k = 0; k < 6; k++) s = Z.add(s, Z.mul(A[i][k], B[j][k]));
      return s;
    }));
  const pp = matMulT(B_PAR_RAW, B_PAR_RAW);
  const qq = matMulT(B_PERP_RAW, B_PERP_RAW);
  const pq = matMulT(B_PAR_RAW, B_PERP_RAW);

  let parOrtho = true, perpOrtho = true, cleanCut = true;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const expP = i === j ? ROW_NORM2_PAR : Z.ZERO;
    const expQ = i === j ? ROW_NORM2_PERP : Z.ZERO;
    if (!Z.isZero(Z.sub(pp[i][j], expP))) parOrtho = false;
    if (!Z.isZero(Z.sub(qq[i][j], expQ))) perpOrtho = false;
    if (!Z.isZero(pq[i][j])) cleanCut = false;
  }
  return Object.freeze({
    schema: CUPOLA_6D_SCHEMA,
    par_orthonormal_exact: parOrtho,
    perp_orthonormal_exact: perpOrtho,
    clean_orthogonal_cut_exact: cleanCut,
    c_par: C_PAR,
    c_perp: C_PERP,
    all_pass: parOrtho && perpOrtho && cleanCut
  });
}

/** Exact raw parallel & perpendicular 3-vectors in Z[τ]³ for m ∈ Z⁶. */
export function project6Dto3DExact(m) {
  if (!Array.isArray(m) || m.length !== 6 || !m.every((v) => Number.isInteger(v))) {
    throw new TypeError('CUPOLA_COORD_MUST_BE_INT6');
  }
  return {
    parRaw: [dot6Z(B_PAR_RAW[0], m), dot6Z(B_PAR_RAW[1], m), dot6Z(B_PAR_RAW[2], m)],
    perpRaw: [dot6Z(B_PERP_RAW[0], m), dot6Z(B_PERP_RAW[1], m), dot6Z(B_PERP_RAW[2], m)]
  };
}

/** Quantizes a float 3-vector in normalized E_perp explicitly to Q/1024 raw shift coordinates. */
export function shiftFromFloat(sx = 0, sy = 0, sz = 0) {
  const arr = [sx, sy, sz].map((v) => {
    const n = Number.isFinite(+v) ? +v : 0;
    return [BigInt(Math.round((n / C_PERP) * 1024)), 0n];
  });
  return { raw: arr, den: 1024n, mode: 'FLOAT_QUANTIZED_TO_Q_1024', actual: [sx, sy, sz] };
}

/**
 * Exact Z[τ] acceptance-window test in normalized E_perp:
 *   Tests whether c_perp * (r_perp_raw − shiftRaw/shiftDen) lands inside sphere or box of radius winNum/winDen
 *   using exact Z[τ] algebra:
 *     (winDen * (shiftDen * r_perp_raw_i − shift_i))² <= (winNum * shiftDen)² * 2(2 + τ').
 */
export function inCupolaWindowExact(perpRaw, {
  shiftRaw = [Z.ZERO, Z.ZERO, Z.ZERO],
  shiftDen = 1n,
  winNum = 13n,
  winDen = 10n,
  spherical = true
} = {}) {
  const rhsScale = (winNum * shiftDen) * (winNum * shiftDen);
  const rhs = Z.scale(ROW_NORM2_PERP, rhsScale); // (winNum*shiftDen)² * 2(2+τ')
  let sumSq = Z.ZERO;
  let tie = false;
  let boxIn = true;

  for (let axis = 0; axis < 3; axis++) {
    const diff = Z.sub(Z.scale(perpRaw[axis], shiftDen), shiftRaw[axis]);
    const scaled = Z.scale(diff, winDen);
    const sq = Z.mul(scaled, scaled);
    sumSq = Z.add(sumSq, sq);
    const cmp = Z.sign(Z.sub(rhs, sq)); // >= 0 means within [-W, W]
    if (cmp < 0) boxIn = false;
    else if (cmp === 0) tie = true;
  }

  if (spherical) {
    const cmpSphere = Z.sign(Z.sub(rhs, sumSq));
    return { inside: cmpSphere >= 0, tie: cmpSphere === 0, sumSq };
  }
  return { inside: boxIn, tie: boxIn && tie, sumSq };
}

/**
 * Exact Z[τ] correspondence to `phason_gate_exact.py`:
 * Tests axis-aligned rational custody bounds lo_i <= c_perp*(B_perp_raw · n)_i + w_i <= hi_i
 * with ZERO float division (by squaring after isolating c_perp · perpRaw_i >= bound - w_i):
 *   c_perp * perpRaw_i >= rhsRat  <=>  (sign(perpRaw_i), perpRaw_i^2 vs 2(2+τ')*rhsRat^2)
 */
export function inCustodyBoxExact(perpRaw, {
  w = [[0n, 1n], [0n, 1n], [0n, 1n]], // rational [num, den]
  lo = [[-3n, 2n], [-3n, 2n], [-3n, 2n]],
  hi = [[3n, 2n], [3n, 2n], [3n, 2n]]
} = {}) {
  const axes = [];
  let inside = true;
  let anyBoundary = false;

  const cmpPerpAgainstRational = (pRaw, num, den) => {
    // Compare c_perp * pRaw vs num / den, where c_perp = 1 / sqrt(ROW_NORM2_PERP) > 0, den > 0
    const sP = Z.sign(pRaw);
    const sR = num === 0n ? 0 : (num > 0n ? 1 : -1);
    if (sP !== sR) return sP > sR ? 1 : -1;
    if (sP === 0) return 0;
    const lhs = Z.mul(Z.scale(pRaw, den), Z.scale(pRaw, den)); // den² * pRaw²
    const rhs = Z.scale(ROW_NORM2_PERP, num * num);           // num² * 2(2+τ')
    const cmpMag = Z.sign(Z.sub(lhs, rhs));
    return sP > 0 ? cmpMag : -cmpMag;
  };

  for (let i = 0; i < 3; i++) {
    const [wN, wD] = w[i];
    const [loN, loD] = lo[i];
    const [hiN, hiD] = hi[i];
    // c_perp * pRaw_i >= loN/loD - wN/wD = (loN*wD - wN*loD) / (loD*wD)
    const minN = loN * wD - wN * loD;
    const minD = loD * wD;
    const maxN = hiN * wD - wN * hiD;
    const maxD = hiD * wD;

    const cMin = cmpPerpAgainstRational(perpRaw[i], minN, minD);
    const cMax = cmpPerpAgainstRational(perpRaw[i], maxN, maxD);
    const relation = (cMin === 0 || cMax === 0) ? 'on-boundary' : (cMin > 0 && cMax < 0 ? 'inside' : 'exterior');
    if (relation === 'on-boundary') anyBoundary = true;
    if (cMin < 0 || cMax > 0) inside = false;
    axes.push({
      axis: i,
      r_perp_approx: Z.toFloat(perpRaw[i]) * C_PERP + Number(wN) / Number(wD),
      relation
    });
  }

  return Object.freeze({
    schema: 'td613.phason-gate.exact-box-check/v1',
    inside,
    on_boundary: inside && anyBoundary,
    axes: Object.freeze(axes),
    decision_basis: 'exact-bigint-z-tau-zero-float'
  });
}

/** Encode m ∈ [-7, 7]⁶ into a bijective base-16 integer key. */
export function key6(m) {
  let k = 0;
  for (let j = 0; j < 6; j++) {
    if (!Number.isInteger(m[j]) || m[j] < -7 || m[j] > 7) {
      throw new RangeError(`CUPOLA_COORD_OUT_OF_KEY_BOUNDS:axis=${j},val=${m[j]}`);
    }
    k = k * 16 + (m[j] + 8);
  }
  return k;
}

export function decodeKey6(k) {
  if (!Number.isSafeInteger(k) || k < 0) throw new RangeError('CUPOLA_KEY_INVALID');
  let rem = k;
  const m = new Array(6);
  for (let j = 5; j >= 0; j--) {
    const digit = rem % 16;
    const v = digit - 8;
    if (v < -7 || v > 7) throw new RangeError(`CUPOLA_KEY_DECODE_OUT_OF_BOUNDS:${v}`);
    m[j] = v;
    rem = Math.floor(rem / 16);
  }
  if (rem !== 0) throw new RangeError('CUPOLA_KEY_OVERFLOW');
  return m;
}

/**
 * Builds an exact 6D → 3D icosahedral candidate shell (m ∈ Z⁶ with ‖m‖² ≤ maxNorm2, |m_j| ≤ 7)
 * once, then filters live under any 3D phason shift in E_perp!
 */
export function buildCupola6DField({ maxNorm2 = 5 } = {}) {
  if (!Number.isInteger(maxNorm2) || maxNorm2 < 1 || maxNorm2 > 49) {
    throw new RangeError('CUPOLA_MAX_NORM2_MUST_BE_1_TO_49');
  }
  const lim = Math.min(7, Math.floor(Math.sqrt(maxNorm2)));
  const list = [];
  const byKey = new Map();
  const m = [0, 0, 0, 0, 0, 0];

  function rec(idx, rem) {
    if (idx === 6) {
      const { parRaw, perpRaw } = project6Dto3DExact(m);
      const px = Z.toFloat(parRaw[0]) * C_PAR;
      const py = Z.toFloat(parRaw[1]) * C_PAR;
      const pz = Z.toFloat(parRaw[2]) * C_PAR;
      const qx = Z.toFloat(perpRaw[0]) * C_PERP;
      const qy = Z.toFloat(perpRaw[1]) * C_PERP;
      const qz = Z.toFloat(perpRaw[2]) * C_PERP;
      const k = key6(m);
      const item = Object.freeze({
        key: k,
        m: Object.freeze(m.slice()),
        norm2: maxNorm2 - rem,
        parRaw: Object.freeze(parRaw),
        perpRaw: Object.freeze(perpRaw),
        x: px, y: py, z: pz,
        qx, qy, qz
      });
      list.push(item);
      byKey.set(k, item);
      return;
    }
    const b = Math.min(lim, Math.floor(Math.sqrt(rem)));
    for (let v = -b; v <= b; v++) {
      m[idx] = v;
      rec(idx + 1, rem - v * v);
    }
  }
  rec(0, maxNorm2);
  return Object.freeze({ maxNorm2, maxCoord: lim, list: Object.freeze(list), byKey });
}

const STEP6 = [1, 16, 256, 4096, 65536, 1048576].reverse(); // matches big-endian base-16 key6

/**
 * Generates a bounded exact 6D→3D icosahedral quasicrystal shell at 3D phason shift
 * in E_perp (supporting exact Q(τ) shift OR explicitly flagged float quantization),
 * returning exact vertices, 6-direction edges, golden rhombohedral faces, and full SHA-256 digest!
 */
export function generateCupola6D(field, {
  shift = [0, 0, 0],
  shiftExact = null,
  windowRadius = 1.25,
  windowKind = 'SPHERE',
  spherical = null
} = {}) {
  const useSphere = spherical !== null ? Boolean(spherical) : (windowKind !== 'BOX');
  const shiftInfo = shiftExact
    ? { raw: shiftExact.raw, den: BigInt(shiftExact.den || 1n), mode: 'EXACT_Q_TAU', actual: shiftExact.raw.map((r) => Z.toFloat(r) * C_PERP / Number(shiftExact.den || 1n)) }
    : shiftFromFloat(shift[0], shift[1], shift[2]);

  const winDen = 100n;
  const winNum = BigInt(Math.max(40, Math.round(windowRadius * 100)));

  const vertices = new Map();
  let ties = 0;

  for (const c of field.list) {
    const res = inCupolaWindowExact(c.perpRaw, {
      shiftRaw: shiftInfo.raw,
      shiftDen: shiftInfo.den,
      winNum,
      winDen,
      spherical: useSphere
    });
    if (res.tie) ties++;
    if (res.inside) vertices.set(c.key, c);
  }

  const keys = Array.from(vertices.keys()).sort((a, b) => a - b);
  const digest = sha256Hex(`${CUPOLA_6D_SCHEMA}|N2=${field.maxNorm2}|W=${useSphere ? 'SPHERE' : 'BOX'}|${keys.join(',')}`);

  const edges = [];
  const faces = [];
  for (const k of keys) {
    const v = vertices.get(k);
    for (let j = 0; j < 6; j++) {
      if (v.m[j] >= 7) continue;
      const b = k + STEP6[j];
      if (vertices.has(b)) edges.push({ a: k, b, j });
    }
    for (let i = 0; i < 6; i++) {
      if (v.m[i] >= 7) continue;
      for (let j = i + 1; j < 6; j++) {
        if (v.m[j] >= 7) continue;
        const k1 = k + STEP6[i], k2 = k + STEP6[j], k3 = k + STEP6[i] + STEP6[j];
        if (vertices.has(k1) && vertices.has(k2) && vertices.has(k3)) {
          faces.push({ k0: k, k1, k2, k3, i, j });
        }
      }
    }
  }

  return Object.freeze({
    schema: CUPOLA_6D_SCHEMA,
    vertices,
    keys,
    edges,
    faces,
    digest,
    shift_input_mode: shiftInfo.mode,
    shift_actual: Object.freeze(shiftInfo.actual.map((n) => +Number(n).toFixed(4))),
    window_kind: useSphere ? 'SPHERE' : 'BOX',
    window_radius: Number(winNum) / Number(winDen),
    stats: Object.freeze({
      candidates_tested: field.list.length,
      max_norm2: field.maxNorm2,
      vertices: keys.length,
      edges: edges.length,
      rhombic_faces: faces.length,
      exact_boundary_ties: ties,
      decision_field: 'EXACT_BIGINT_Z_TAU',
      canonical_supermoire_closure: false
    }),
    empirical_credit: 0
  });
}

/** Independently verifies key bijectivity, edge unit-step incidence, and face 4-cycle incidence on a generated Cupola shell. */
export function verifyCupolaIncidence(cupola) {
  let validKeys = true;
  for (const k of cupola.keys) {
    const v = cupola.vertices.get(k);
    const dec = decodeKey6(k);
    if (key6(dec) !== k || dec.some((x, idx) => x !== v.m[idx])) { validKeys = false; break; }
  }

  const edgeSet = new Set();
  let invalidEdges = 0, duplicateEdges = 0;
  for (const e of cupola.edges) {
    if (!cupola.vertices.has(e.a) || !cupola.vertices.has(e.b)) { invalidEdges++; continue; }
    const va = cupola.vertices.get(e.a).m, vb = cupola.vertices.get(e.b).m;
    let diffOk = true;
    for (let j = 0; j < 6; j++) if (vb[j] - va[j] !== (j === e.j ? 1 : 0)) diffOk = false;
    if (!diffOk) invalidEdges++;
    const ek = `${e.a}>${e.b}`;
    if (edgeSet.has(ek)) duplicateEdges++;
    edgeSet.add(ek);
  }

  const faceSet = new Set();
  let invalidFaces = 0, duplicateFaces = 0;
  for (const f of cupola.faces) {
    const reqV = [f.k0, f.k1, f.k2, f.k3];
    if (reqV.some((k) => !cupola.vertices.has(k))) { invalidFaces++; continue; }
    const reqE = [`${f.k0}>${f.k1}`, `${f.k0}>${f.k2}`, `${f.k1}>${f.k3}`, `${f.k2}>${f.k3}`];
    if (reqE.some((ek) => !edgeSet.has(ek))) invalidFaces++;
    const fk = `${f.k0}:${f.i},${f.j}`;
    if (faceSet.has(fk)) duplicateFaces++;
    faceSet.add(fk);
  }

  return Object.freeze({
    schema: 'wildfield.same-floor.cupola-incidence-check/v1',
    keys_bijective: validKeys,
    invalid_edges: invalidEdges,
    duplicate_edges: duplicateEdges,
    invalid_faces: invalidFaces,
    duplicate_faces: duplicateFaces,
    all_pass: validKeys && invalidEdges === 0 && duplicateEdges === 0 && invalidFaces === 0 && duplicateFaces === 0
  });
}
