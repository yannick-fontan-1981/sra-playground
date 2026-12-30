import type { Engine, Resolved } from './options.ts';
import { Run, type Trial, type Session, type Outcome } from './run.ts';
import type { World, Endpoint } from './world.ts';
import type { EventOrder, Plan, SavedPlan } from './placement.ts';
import { revivalSeed, hubStrata, strataSnapshot } from './strata.ts';
import { tfwd } from './hub-probe.ts';
import { hubGen } from './hub-gen.ts';
import { hubPull } from './hub-pull.ts';
import type { TargetBoard } from './hub-io.ts';
import type { RaceLedger } from './hub-pool.ts';
import { macro, novelty, type MacroTrial } from './macro.ts';
import { pull, type FessTrial } from './fess.ts';
import { interleave } from './interleave.ts';
import { dive, diveLane } from './dive.ts';
import { full } from './full.ts';
import { reverse } from './reverse.ts';
import { hf } from './hf.ts';
import { fa2 } from './fa2.ts';
import { toward } from './toward.ts';
import { factor } from './factor.ts';
import { refuteBest } from './refute.ts';
import type { SearchTree } from './tree.ts';

export interface LaneData {
  savedPlan?: SavedPlan;
  targets?: TargetBoard[];
  injections?: Endpoint[];
  manual?: Endpoint[];
}
export interface LaneTrial extends Trial, LaneData {
  shareDive?: boolean;
  idleAlternate?: boolean;
  ledger?: RaceLedger;
  publishPlan?: (p: Plan, alternative: boolean) => void;
  receivePlan?: () => EventOrder | undefined;
  report?: (type: string, data: unknown) => void;
  listen?: boolean;
}
function diversify(t: LaneTrial, cfg: Resolved): FessTrial {
  return t.phase ? { ...t, sampleSeed: revivalSeed(t.phase), types: cfg['pf-types'] } : t;
}
function* share(w: World, cfg: Resolved, t: LaneTrial): Session {
  const run = new Run(w, cfg, 'pull', t);
  const out = yield* interleave(run, [
    {
      label: 'pull',
      start: (trial) => pull(w, cfg, { ...diversify(t, cfg), ...trial, sliceMask: cfg['dive-share-mask'] }),
    },
    { label: 'dive', start: (trial) => diveLane(w, cfg, { ...t, ...trial, shared: true }) },
  ]);
  if (out.route && out.stats.extra.slot === 1) out.stats.extra.dive_shared_solved = 1;
  return out;
}
function add(out: Outcome, key: string, data: unknown) {
  (out.stats.details ??= {})[key] = data;
}

export function* nativeLane(engine: Engine, w: World, cfg: Resolved, t: LaneTrial = {}): Session {
  switch (engine) {
    case 'full':
      return yield* full(w, cfg, t);
    case 'reverse':
      return yield* reverse(w, cfg, t);
    case 'novelty':
      return yield* novelty(w, cfg, { ...t, ...diversify(t, cfg) });
    case 'pull':
      return yield* t.shareDive ? share(w, cfg, t) : pull(w, cfg, diversify(t, cfg));
    case 'dive':
      return yield* dive(w, cfg, t);
    case 'hf':
      return yield* hf(w, cfg, t);
    case 'factor':
      return yield* factor(w, cfg, { ...t, solo: cfg.strategy !== 'all' });
    case 'toward':
      return yield* toward(w, cfg, { ...t, targets: t.manual, listen: t.listen });
    case 'fa2':
      return yield* fa2(w, cfg, t);
    case 'hub':
    case 'hub-gen':
      if (t.idleAlternate || (engine === 'hub-gen' && !cfg.hub))
        return yield* hubPull(w, cfg, { ...t, shared: t.ledger, source: 'hub-gen' });
      return yield* hubGen(w, cfg, {
        ...t,
        shared: t.ledger,
        onCommit: (c, target) => t.report?.('commit', { c, target }),
      });
    case 'hub-pull':
      return yield* hubPull(w, cfg, { ...t, shared: t.ledger });
    case 'hub-strata': {
      let snapshot: ReturnType<typeof strataSnapshot> | undefined;
      const result = yield* hubStrata(w, cfg, {
        ...t,
        report: (tree, sets) => {
          snapshot = strataSnapshot(tree, sets);
        },
      });
      if (snapshot) {
        add(result, 'strata', snapshot);
        t.report?.('strata', snapshot);
      }
      return result;
    }
    case 'tfwd': {
      let probe: Record<string, unknown> | undefined;
      const result = yield* tfwd(w, cfg, {
        ...t,
        report: (data, chain) => {
          probe = data;
          t.report?.('probe', { data, chain });
        },
      });
      if (probe) add(result, 'probe', probe);
      return result;
    }
    case 'macro': {
      let tree: SearchTree | undefined;
      const opts: MacroTrial = {
        ...t,
        ...(cfg['macro-revive'] && !cfg['revive-root'] ? diversify(t, cfg) : {}),
      };
      if (cfg['refute-best'] > 0)
        opts.onTree = (search, policy) => {
          if (!policy.flavor.pull && !(search.run.trial as MacroTrial).alternative) tree = search;
        };
      const result = yield* macro(w, cfg, opts);
      if (!result.route && result.end !== 'canceled' && tree && cfg['refute-best'] > 0) {
        const data = yield* refuteBest(tree, t);
        add(result, 'refute_best', data);
        t.report?.('refute_best', data);
      }
      return result;
    }
    default:
      throw Error('Expected a single search strategy, got ' + engine);
  }
}
