import { defaults, integers, type Option, type Settings } from './defaults.ts';
import { numericFlag } from './numeric-flags.ts';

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

export function diagonalMode(value: string) {
  if (value === 'target') return value;
  if (/^(?:true|t|1|all|)$/i.test(value)) return 'true';
  if (/^(?:false|f|0|off)$/i.test(value)) return 'false';
  throw RangeError('Invalid choice for diag-dead');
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
    else if (typeof sample === 'boolean') {
      if (!/^(?:true|t|1|false|f|0)$/i.test(v)) throw RangeError('Invalid switch ' + raw);
      parsed = /^(?:true|t|1)$/i.test(v);
    } else parsed = typeof sample === 'number' ? numericFlag(key, v) : v;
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
