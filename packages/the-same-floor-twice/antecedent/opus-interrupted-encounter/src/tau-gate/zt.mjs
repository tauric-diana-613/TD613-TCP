/**
 * ◆ NEW (The Same Floor Twice) · Z[τ] — exact golden integers in the browser.
 *
 * An element is a pair [a, b] of BigInt meaning a + bτ, τ = (1+√5)/2, τ² = τ + 1.
 * Signs are decided without any floating point:
 *   a + bτ = (u + b√5)/2 with u = 2a + b, and sign(u + b√5) is decided by
 *   comparing u² with 5b² when u and b disagree in sign.
 *
 * This is the same field Q(τ) used by the antecedent's Python phason gate
 * (companions/exact-6d-python/bridge/phason_gate_exact.py). That gate runs in
 * SymPy; this module brings the decision procedure into the browser so that a
 * float never has to impersonate an acceptance-window proof.
 */
export const ZT_SCHEMA = 'wildfield.same-floor.z-tau/v1';

const B = (v) => (typeof v === 'bigint' ? v : BigInt(v));
export const zt = (a = 0, b = 0) => [B(a), B(b)];
export const ZERO = Object.freeze([0n, 0n]);
export const add = (x, y) => [x[0] + y[0], x[1] + y[1]];
export const sub = (x, y) => [x[0] - y[0], x[1] - y[1]];
export const neg = (x) => [-x[0], -x[1]];
export const scale = (x, k) => { const K = B(k); return [x[0] * K, x[1] * K]; };
/** (a+bτ)(c+dτ) = (ac+bd) + (ad+bc+bd)τ */
export const mul = (x, y) => [x[0] * y[0] + x[1] * y[1], x[0] * y[1] + x[1] * y[0] + x[1] * y[1]];
export const isZero = (x) => x[0] === 0n && x[1] === 0n;
export const TAU_FLOAT = (1 + Math.sqrt(5)) / 2;
export const toFloat = (x) => Number(x[0]) + Number(x[1]) * TAU_FLOAT;

/** Exact sign of a + bτ ∈ {-1, 0, 1}. */
export function sign(x) {
  const a = x[0], b = x[1];
  const u = 2n * a + b;
  if (u >= 0n && b >= 0n) return (u === 0n && b === 0n) ? 0 : 1;
  if (u <= 0n && b <= 0n) return -1;
  const uu = u * u, bb = 5n * b * b; // never equal: √5 is irrational
  return u > 0n ? (uu > bb ? 1 : -1) : (bb > uu ? 1 : -1);
}

/** Same decision, returning every step so that a visitor can read the proof. */
export function signTrace(x) {
  const a = x[0], b = x[1];
  const u = 2n * a + b;
  const steps = [`value = ${a} + ${b}τ = (${u} + ${b}√5)/2`];
  let s;
  if (u >= 0n && b >= 0n) { s = (u === 0n && b === 0n) ? 0 : 1; steps.push(s === 0 ? 'both parts zero ⇒ exactly 0 (a tie)' : 'both parts ≥ 0 ⇒ positive'); }
  else if (u <= 0n && b <= 0n) { s = -1; steps.push('both parts ≤ 0 ⇒ negative'); }
  else {
    const uu = u * u, bb = 5n * b * b;
    steps.push(`parts disagree: compare u² = ${uu} with 5b² = ${bb}`);
    s = u > 0n ? (uu > bb ? 1 : -1) : (bb > uu ? 1 : -1);
    steps.push(s > 0 ? 'the positive part dominates ⇒ positive' : 'the negative part dominates ⇒ negative');
  }
  return Object.freeze({ sign: s, steps: Object.freeze(steps), float_shadow: toFloat(x) / 1 });
}

export const show = (x) => {
  const a = x[0], b = x[1];
  if (b === 0n) return `${a}`;
  if (a === 0n) return `${b === 1n ? '' : b === -1n ? '−' : b}τ`;
  return `${a} ${b < 0n ? '−' : '+'} ${b < 0n ? (-b === 1n ? '' : -b) : (b === 1n ? '' : b)}τ`;
};
