// Keep exact numbers outside the JSON evidence boundary. A certificate
// can be exported as a pair of decimal strings, never as a rounded score.
export type Rational = readonly [numerator: bigint, denominator: bigint];
export function ratio(n: bigint, d = 1n): Rational {
  if (!d) throw new RangeError('Zero denominator');
  if (d < 0n) return ratio(-n, -d);
  let a = n < 0n ? -n : n,
    b = d;
  while (b) [a, b] = [b, a % b];
  return [n / a, d / a];
}
const zero = ratio(0n),
  one = ratio(1n);
export const plus = ([a, b]: Rational, [c, d]: Rational) => ratio(a * d + c * b, b * d);
export const times = ([a, b]: Rational, [c, d]: Rational) => ratio(a * c, b * d);
export const minus = (a: Rational, [n, d]: Rational) => plus(a, [-n, d]);
const quotient = (a: Rational, [n, d]: Rational) => times(a, ratio(d, n));
export function crossing(initial: Rational, rate: Rational, threshold: Rational, duration: Rational) {
  if (duration[0] < 0n) throw new RangeError('Negative duration');
  const gap = minus(threshold, initial);
  if (!gap[0]) return zero;
  if (!rate[0]) return;
  const t = quotient(gap, rate);
  if (t[0] >= 0n && minus(duration, t)[0] >= 0n) return t;
}
export function grade(value: Rational, low: Rational, high: Rational) {
  const span = minus(high, low);
  if (span[0] <= 0n) throw new RangeError('Degenerate scale');
  const t = quotient(minus(value, low), span);
  return t[0] < 0n ? zero : t[0] > t[1] ? one : t;
}

// Coefficients in increasing degree. A zero polynomial has no terms.
type Polynomial = readonly Rational[];
function normal(p: Polynomial) {
  let n = p.length;
  while (n && !p[n - 1]![0]) n--;
  return p.slice(0, n);
}
function difference(p: Polynomial, q: Polynomial) {
  return normal(
    Array.from({ length: Math.max(p.length, q.length) }, (_, i) => minus(p[i] ?? zero, q[i] ?? zero)),
  );
}
export function valueAt(p: Polynomial, x: Rational): Rational {
  return p.reduceRight<Rational>((v, c) => plus(times(v, x), c), zero);
}
function divide(a: Polynomial, b: Polynomial) {
  const divisor = normal(b);
  if (!divisor.length) throw new RangeError('Zero polynomial');
  let remainder = normal(a);
  const result: Rational[] = Array(Math.max(0, remainder.length - divisor.length + 1)).fill(zero);
  while (remainder.length >= divisor.length) {
    const n = remainder.length - divisor.length;
    const c = quotient(remainder.at(-1)!, divisor.at(-1)!);
    result[n] = c;
    remainder = difference(remainder, [...Array<Rational>(n).fill(zero), ...divisor.map((k) => times(k, c))]);
  }
  return { result, remainder };
}
export function simplifyRatio(a: Polynomial, b: Polynomial) {
  let p = normal(a),
    q = normal(b);
  if (!q.length) throw new RangeError('Zero polynomial');
  // Cancel factors algebraically but preserve every original hole.
  const guard = q;
  while (q.length) [p, q] = [q, divide(p, q).remainder];
  const top = divide(a, p).result,
    bottom = divide(b, p).result;
  const scale = bottom.at(-1)!;
  const numerator = top.map((v) => quotient(v, scale)),
    denominator = bottom.map((v) => quotient(v, scale));
  return {
    numerator,
    denominator,
    guard,
    at: (x: Rational) =>
      valueAt(guard, x)[0] ? quotient(valueAt(numerator, x), valueAt(denominator, x)) : undefined,
  };
}

// Check the base and formal induction step for F(n)=sum(g(k), 0<=k<n).
// Horner substitution constructs F(n+1) without sampling a few integers.
export function certifySum(g: Polynomial, f: Polynomial) {
  let shifted: Rational[] = [];
  for (let i = f.length - 1; i >= 0; i--) {
    const old = shifted;
    shifted = Array.from({ length: old.length + 1 }, (_, j) => plus(old[j] ?? zero, j ? old[j - 1]! : f[i]!));
  }
  const base = valueAt(f, zero);
  const residual = difference(difference(shifted, f), g);
  return { valid: !base[0] && !residual.length, base, shifted: normal(shifted), residual };
}
