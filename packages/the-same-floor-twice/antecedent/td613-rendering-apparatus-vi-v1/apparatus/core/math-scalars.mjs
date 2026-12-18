/**
 * TD613 Portable Computational Rendering Apparatus — Thin-Waist Core
 * Lossless Typed Mathematical Quantities Codec.
 *
 * Interoperable with `td613.acquisition-geometry.math-scalar/v1` while adding
 * explicit `EXACT_RATIONAL_Q` preservation for rational quantities that must
 * never be silently coerced to IEEE-754 float64.
 */

export const MATH_SCALAR_CODEC = 'td613.rendering-apparatus.math-scalar/v1';

export const ALLOWED_SCALAR_KINDS = Object.freeze([
  'FINITE',
  'UNBOUNDED_POSITIVE_INFINITY',
  'UNBOUNDED_NEGATIVE_INFINITY',
  'INDETERMINATE_NAN',
  'MISSING_UNDECLARED',
  'NOT_APPLICABLE',
  'EXACT_RATIONAL_Q'
]);

export function encodeMathScalar(val, meta = {}) {
  if (val && typeof val === 'object' && val.__math_scalar === true) {
    return val;
  }
  if (meta.kind === 'EXACT_RATIONAL_Q') {
    const num = String(meta.numerator ?? val ?? '').trim();
    const den = String(meta.denominator ?? '1').trim();
    if (!/^-?\d+$/.test(num) || !/^[1-9]\d*$/.test(den)) {
      throw new TypeError('INVALID_EXACT_RATIONAL_Q');
    }
    return Object.freeze({
      __math_scalar: true,
      codec: MATH_SCALAR_CODEC,
      kind: 'EXACT_RATIONAL_Q',
      numerator: num,
      denominator: den,
      display: den === '1' ? num : `${num}/${den}`,
      ...(meta.reason ? { reason: String(meta.reason) } : {})
    });
  }
  if (val === null || val === undefined) {
    const kind = meta.kind === 'NOT_APPLICABLE' ? 'NOT_APPLICABLE' : 'MISSING_UNDECLARED';
    return Object.freeze({
      __math_scalar: true,
      codec: MATH_SCALAR_CODEC,
      kind,
      ...(meta.reason ? { reason: String(meta.reason) } : {})
    });
  }
  if (typeof val !== 'number') {
    throw new TypeError(`UNSUPPORTED_MATH_SCALAR_TYPE:${typeof val}`);
  }
  if (Number.isNaN(val)) {
    return Object.freeze({
      __math_scalar: true,
      codec: MATH_SCALAR_CODEC,
      kind: 'INDETERMINATE_NAN',
      ...(meta.reason ? { reason: String(meta.reason) } : {})
    });
  }
  if (val === Infinity) {
    return Object.freeze({
      __math_scalar: true,
      codec: MATH_SCALAR_CODEC,
      kind: 'UNBOUNDED_POSITIVE_INFINITY',
      sign: '+',
      ...(meta.reason ? { reason: String(meta.reason) } : {})
    });
  }
  if (val === -Infinity) {
    return Object.freeze({
      __math_scalar: true,
      codec: MATH_SCALAR_CODEC,
      kind: 'UNBOUNDED_NEGATIVE_INFINITY',
      sign: '-',
      ...(meta.reason ? { reason: String(meta.reason) } : {})
    });
  }
  return Object.freeze({
    __math_scalar: true,
    codec: MATH_SCALAR_CODEC,
    kind: 'FINITE',
    value: Object.is(val, -0) ? 0 : val,
    ...(meta.units ? { units: String(meta.units) } : {}),
    ...(meta.reason ? { reason: String(meta.reason) } : {})
  });
}

export function validateMathScalar(obj) {
  if (!obj || typeof obj !== 'object' || obj.__math_scalar !== true) {
    return { valid: false, reason: 'MISSING_MATH_SCALAR_MARKER' };
  }
  if (!ALLOWED_SCALAR_KINDS.includes(obj.kind)) {
    return { valid: false, reason: `UNKNOWN_SCALAR_KIND:${obj.kind}` };
  }
  if (obj.kind === 'FINITE' && (typeof obj.value !== 'number' || !Number.isFinite(obj.value))) {
    return { valid: false, reason: 'NONFINITE_VALUE_IN_FINITE_SCALAR' };
  }
  if (obj.kind === 'EXACT_RATIONAL_Q') {
    if (!/^-?\d+$/.test(String(obj.numerator ?? '')) || !/^[1-9]\d*$/.test(String(obj.denominator ?? ''))) {
      return { valid: false, reason: 'MALFORMED_EXACT_RATIONAL_Q' };
    }
  }
  return { valid: true, kind: obj.kind };
}

export function decodeMathScalar(obj) {
  const check = validateMathScalar(obj);
  if (!check.valid) {
    throw new TypeError(`INVALID_MATH_SCALAR:${check.reason}`);
  }
  switch (obj.kind) {
    case 'FINITE':
      return { kind: obj.kind, jsValue: obj.value, exact: false };
    case 'UNBOUNDED_POSITIVE_INFINITY':
      return { kind: obj.kind, jsValue: Infinity, exact: true };
    case 'UNBOUNDED_NEGATIVE_INFINITY':
      return { kind: obj.kind, jsValue: -Infinity, exact: true };
    case 'INDETERMINATE_NAN':
      return { kind: obj.kind, jsValue: NaN, exact: false };
    case 'EXACT_RATIONAL_Q': {
      const n = BigInt(obj.numerator);
      const d = BigInt(obj.denominator);
      return { kind: obj.kind, numerator: n, denominator: d, jsValue: Number(n) / Number(d), exact: true };
    }
    default:
      return { kind: obj.kind, jsValue: null, exact: false };
  }
}
