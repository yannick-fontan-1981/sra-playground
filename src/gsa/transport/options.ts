import { defaults, integers, type Option, type Settings } from './defaults.ts';

export type { Settings, Option } from './defaults.ts';

export const engines = [
  'macro',
  'novelty',
  'fa2',
  'full',
  'reverse',
  'pull',
  'toward',
  'hub-gen',
  'hub-pull',
  'dive',
  'factor',
  'hf',
  'hub',
  'tfwd',
  'hub-strata',
  'pathdiag',
  'all',
] as const;
export type Engine = (typeof engines)[number];
export type Selection = Partial<Settings>;
export type Resolved = Settings & { strategy: Engine };
export function engineName(value: string): Engine {
  const name = value === 'festx' ? 'hub-pull' : value === 'festb' ? 'hub-gen' : value;
  if (!(engines as readonly string[]).includes(name)) throw RangeError('Unknown engine ' + value);
  return name as Engine;
}

function duration(s: string) {
  const sign = s[0] === '-' ? -1 : 1;
  s = s.replace(/^[+-]/, '');
  if (s === '0') return 0;
  if (!s) throw RangeError('Missing duration');
  const unit: Record<string, number> = {
    ns: 1e-6,
    us: 1e-3,
    µs: 1e-3,
    μs: 1e-3,
    ms: 1,
    s: 1000,
    m: 60000,
    h: 3600000,
  };
  let sum = 0;
  while (s) {
    const part = /^(\d+(?:\.\d*)?|\.\d+)(ns|us|µs|μs|ms|s|m|h)/.exec(s);
    if (!part) throw RangeError('Invalid duration ' + s);
    sum += Number(part[1]) * unit[part[2]!]!;
    s = s.slice(part[0].length);
  }
  return sign * sum;
}

export function diagonalMode(value: string) {
  if (value === 'target') return value;
  if (/^(?:true|t|1|all|)$/i.test(value)) return 'true';
  if (/^(?:false|f|0|off)$/i.test(value)) return 'false';
  throw RangeError('Invalid choice for diag-dead');
}

function unsignedSeed(token: string) {
  if (!/^(?:[1-9](?:_?\d)*|0(?:_?[0-7])*|0x(?:_?[a-f\d])+|0o(?:_?[0-7])+|0b(?:_?[01])+)$/i.test(token))
    throw RangeError('Invalid unsigned seed');
  const n = BigInt(token.replaceAll('_', '').replace(/^0(?=\d)/, '0o'));
  if (n >= 1n << 64n) throw RangeError('Seed exceeds 64 bits');
  return n > Number.MAX_SAFE_INTEGER ? n : Number(n);
}

export function readOptions(args: readonly string[]) {
  const values: Selection = {};
  let i = 0;
  while (i < args.length) {
    const token = args[i]!;
    if (token === '--') {
      i++;
      break;
    }
    if (!token.startsWith('-') || token === '-') break;
    const [raw, ...suffix] = token.replace(/^--?/, '').split('=');
    if (!raw || !Object.hasOwn(defaults, raw)) throw RangeError('Unknown option ' + raw);
    const key = raw as Option;
    const sample = defaults[key];
    const bareDiagonal =
      key === 'diag-dead' && !/^(?:true|false|all|target|off|0|1|t|f)$/i.test(args[i + 1] ?? '');
    const v = suffix.length
      ? suffix.join('=')
      : typeof sample === 'boolean' || bareDiagonal
        ? 'true'
        : args[++i];
    if (v === undefined) throw RangeError('Expected a value for ' + raw);
    let parsed: string | boolean | number | bigint;
    if (key === 'diag-dead') parsed = diagonalMode(v);
    else if (key === 'seed') parsed = unsignedSeed(v);
    else if (typeof sample === 'boolean') {
      if (!/^(?:true|t|1|false|f|0)$/i.test(v)) throw RangeError('Invalid switch ' + raw);
      parsed = /^(?:true|t|1)$/i.test(v);
    } else if (typeof sample === 'number') {
      if (!v.trim()) throw RangeError('Missing number ' + key);
      parsed = key === 'retarget-slice' || key === 'festb-unit' ? duration(v) : Number(v);
    } else parsed = v;
    Object.assign(values, { [key]: parsed });
    i++;
  }
  return { values, rest: args.slice(i) };
}

const enums: Partial<Record<Option, readonly string[]>> = {
  'diag-dead': ['true', 'false', 'target'],
  'dive-ret': ['both', 'r1', 'r2'],
  festx: ['', 'B', 'D', 'E', 'F'],
  'hub-gen-key': ['fm', 'mf'],
  'plan4-scope': ['', 'macro', 'fa2'],
  'fa2-lastkey': ['mobility', 'dist'],
  'dive-share': ['', 'pull'],
};
export function resolveOptions(values: Selection = {}): Resolved {
  for (const [k, v] of Object.entries(values)) {
    const key = k as Option;
    if (key === 'seed' && typeof v === 'bigint') {
      if (v < 0n || v >= 1n << 64n) throw RangeError('Invalid unsigned seed');
      continue;
    }
    if (!Object.hasOwn(defaults, key) || typeof v !== typeof defaults[key])
      throw TypeError('Invalid option ' + k);
    if (typeof v === 'number' && (!Number.isFinite(v) || (integers.has(key) && !Number.isSafeInteger(v))))
      throw RangeError('Invalid number ' + k);
    if (enums[key] && !enums[key]!.includes(String(v))) throw RangeError('Invalid choice for ' + k);
  }
  const cfg = { ...defaults, ...values, strategy: engineName(values.strategy ?? defaults.strategy) };
  if (
    cfg.mem < 1 ||
    !Number.isSafeInteger(cfg.mem * 1048576) ||
    cfg.nodes < 0 ||
    cfg.seed < 0 ||
    cfg.t < 0 ||
    cfg['mem-fuse'] < 0 ||
    cfg['dive-mem-w'] < 0
  )
    throw RangeError('Invalid search limits');
  function bundle(value: boolean, keys: Option[]) {
    for (const k of keys) if (!Object.hasOwn(values, k)) Object.assign(cfg, { [k]: value });
  }
  if (!cfg['fix-invariants']) bundle(false, ['stable-windows', 'transactional-open', 'root-bare-score']);
  if (!cfg['cross-synergy']) bundle(false, ['clean-perimeter', 'retain-fwd-mail', 'corral-shared']);
  if (cfg['hf-festival'])
    bundle(true, [
      'hf-no-return',
      'hf-fest-corral',
      'hf-frozen-match',
      'hf-fest-sched',
      'hf-unweighted',
      'hf-match-first',
      'hf-one-advisor',
      'hf-best-fest',
      'hf-fest-ineff',
    ]);
  cfg['hub-race-base-frac'] = Math.max(0.05, Math.min(0.95, cfg['hub-race-base-frac']));
  return cfg;
}

export function engineShares(cfg: Resolved, eligible: { dive: boolean; factor: boolean }) {
  const shares = new Map<Engine, number>();
  if (cfg.strategy !== 'all') return shares.set(cfg.strategy, 1);
  shares.set('reverse', 3);
  if (cfg['macro-lane']) shares.set('macro', 1);
  if (cfg['full-lane']) shares.set('full', 3);
  if (cfg.festb && cfg.festx) shares.set('hub-pull', 1);
  if (cfg.toward) shares.set('toward', 1);
  if (cfg['fa2-lane']) shares.set('fa2', 1);
  if (cfg['novelty-lane']) shares.set('novelty', 1);
  if (cfg.festb) shares.set('hub-gen', 1);
  if (cfg.pull) shares.set('pull', 1);
  if (cfg.dive && eligible.dive) {
    if (!cfg['dive-share']) shares.set('dive', cfg['dive-mem-w']);
    else if (cfg.pull) shares.set('pull', 1 + cfg['dive-mem-w']);
    if (cfg['dive-replace']) shares.delete(engineName(cfg['dive-replace']));
  }
  if (cfg.factor && eligible.factor) shares.set('factor', 1);
  return shares;
}
