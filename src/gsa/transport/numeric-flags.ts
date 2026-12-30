import { integers, type Option } from './defaults.ts';

// Preserve the reference command line's radix choice. In particular 010 is
// eight, and a separator after an explicit base prefix is allowed.
function integer(key: Option, token: string) {
  const unsigned = key === 'seed' || key === 'dive-mem-w';
  const digits = unsigned ? token : token.replace(/^[+-]/, '');
  if (!/^(?:[1-9](?:_?\d)*|0(?:_?[0-7])*|0x(?:_?[a-f\d])+|0o(?:_?[0-7])+|0b(?:_?[01])+)$/i.test(digits))
    throw RangeError('Invalid integer ' + key);
  const magnitude = BigInt(digits.replaceAll('_', '').replace(/^0(?=\d)/, '0o'));
  if (key === 'seed' && magnitude < 1n << 64n && magnitude > Number.MAX_SAFE_INTEGER) return magnitude;
  // Counts and array indices are numbers throughout the search. Never run
  // a different budget as a result of rounding an unrepresentable integer.
  if (magnitude > Number.MAX_SAFE_INTEGER) throw RangeError('Integer out of range for ' + key);
  return Number(token.startsWith('-') ? -magnitude : magnitude);
}

function duration(token: string) {
  const negative = token.startsWith('-');
  let rest = token.replace(/^[+-]/, '');
  if (rest === '0') return 0;
  if (!rest) throw RangeError('Missing duration');
  const units: Record<string, bigint> = {
    ns: 1n,
    us: 1000n,
    µs: 1000n,
    μs: 1000n,
    ms: 1000000n,
    s: 1000000000n,
    m: 60000000000n,
    h: 3600000000000n,
  };
  const limit = (1n << 63n) - (negative ? 0n : 1n);
  let ns = 0n;
  while (rest) {
    const part = /^(\d+(?:\.\d*)?|\.\d+)(ns|us|µs|μs|ms|s|m|h)/.exec(rest);
    if (!part) throw RangeError('Invalid duration ' + token);
    const [whole, fraction = ''] = part[1]!.split('.');
    const unit = units[part[2]!]!;
    ns += BigInt(whole!) * unit;
    // Each component is reduced to whole nanoseconds independently.
    if (fraction) {
      let digits = fraction.slice(0, 19);
      if (BigInt(digits) >= 1n << 63n) digits = digits.slice(0, 18);
      ns += BigInt(Math.trunc(Number(digits) * (Number(unit) / 10 ** digits.length)));
    }
    if (ns > limit) throw RangeError('Duration outside signed 64-bit range');
    rest = rest.slice(part[0].length);
  }
  return Number(negative ? -ns : ns) / 1e6;
}

const decimal = /^[+-]?(?:\d(?:_?\d)*(?:\.(?:\d(?:_?\d)*)?)?|\.\d(?:_?\d)*)(?:e[+-]?\d(?:_?\d)*)?$/i;
const hexFloat =
  /^([+-]?)0x((?:_?[a-f\d])+(?:\.(?:[a-f\d](?:_?[a-f\d])*)?)?|\.[a-f\d](?:_?[a-f\d])*)p([+-]?\d(?:_?\d)*)$/i;

// A hex fraction is an integer times a power of two. Round it just once,
// including the subnormal range where fewer than 53 bits are available.
function binaryValue(mantissa: string, exponent: number) {
  const [whole, fraction = ''] = mantissa.split('.');
  const bits = BigInt('0x' + whole + fraction);
  if (!bits) return 0;
  const power = exponent - 4 * fraction.length;
  const length = bits.toString(2).length;
  if (power + length < -1074) return 0;
  if (power + length > 1024) throw RangeError('Floating-point overflow');
  const drop = Math.max(0, length - 53, -1074 - power);
  if (!drop) return Number(bits) * 2 ** power;
  const shift = BigInt(drop);
  let high = bits >> shift;
  const tail = bits - (high << shift),
    half = 1n << (shift - 1n);
  if (tail > half || (tail === half && high & 1n)) high++;
  return Number(high) * 2 ** (power + drop);
}

export function numericFlag(key: Option, token: string) {
  if (integers.has(key)) return integer(key, token);
  if (key === 'retarget-slice' || key === 'festb-unit') return duration(token);
  let n: number;
  if (decimal.test(token)) n = Number(token.replaceAll('_', ''));
  else {
    const hex = hexFloat.exec(token);
    if (!hex) throw RangeError('Invalid number ' + key);
    n = binaryValue(hex[2]!.replaceAll('_', ''), Number(hex[3]!.replaceAll('_', '')));
    if (hex[1] === '-') n = -n;
  }
  if (!Number.isFinite(n)) throw RangeError('Invalid number ' + key);
  return n;
}
