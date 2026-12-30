import { renewable } from './renewal.ts';
import { SearchTrace, type TraceInput } from './search-trace.ts';
import { planChain } from './plan-witness.ts';
import type { PlanAuditInput } from './plan-witness.ts';
import { checkPlan, checkTree, compareCells } from './plan-audit.ts';
import { replayEvents } from './event-replay.ts';
import { EventPolicy } from './event-policy.ts';
import type { State } from '../push-step.ts';
import { diagnosePath } from './path-diagnostic.ts';
import { PlanLog } from './plan-log.ts';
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
import { fa2, eventPlan } from './fa2.ts';
import { toward } from './toward.ts';
import { factor } from './factor.ts';
import { refuteBest } from './refute.ts';
import type { FourOptions } from './plan-four.ts';
import type { SearchTree } from './tree.ts';

export interface LaneData {
  diagnostics?: import('./diagnostics.ts').Diagnostics;
  eventPhase?: import('./event-ring.ts').RingPhase;
  frames?: State[];
  inspection?: TraceInput;
  auditPlan?: PlanAuditInput;
  reference?: number[];
  savedPlan?: SavedPlan;
  targets?: TargetBoard[];
  injections?: Endpoint[];
  manual?: Endpoint[];
}
export interface LaneTrial extends Trial, LaneData {
  planning?: FourOptions;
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
  const out = yield* interleave(
    run,
    [
      {
        label: 'pull',
        start: (trial) =>
          renewable(w, cfg, trial, 'pull', true, (root, epoch) =>
            pull(root, cfg, { ...diversify({ ...t, ...epoch }, cfg), sliceMask: cfg['dive-share-mask'] }),
          ),
      },
      {
        label: 'dive',
        start: (trial) =>
          renewable(w, cfg, trial, 'dive', true, (root, epoch) =>
            diveLane(root, cfg, { ...t, ...epoch, shared: true }),
          ),
      },
    ],
    { divide: 'fixed', preferPrimary: true, finishFirstTurn: true },
  );
  if (out.route && out.stats.extra.slot === 1) out.stats.extra.dive_shared_solved = 1;
  return out;
}
function add(out: Outcome, key: string, data: unknown) {
  (out.stats.details ??= {})[key] = data;
}

export function* nativeLane(engine: Engine, w: World, cfg: Resolved, t: LaneTrial = {}): Session {
  if (t.diagnostics && t.report && !t.diagnose) {
    const send = t.report;
    t = { ...t, diagnose: (text) => send('diagnostic', text) };
  }
  if (t.inspection && t.report && !t.original) {
    const trace = new SearchTrace(w, cfg, engine, t.inspection, t.report);
    const out = yield* execute(engine, w, cfg, { ...t, trace });
    trace.finish(out);
    return out;
  }
  return yield* execute(engine, w, cfg, t);
}
function* execute(engine: Engine, w: World, cfg: Resolved, t: LaneTrial): Session {
  if (t.diagnose && (t.diagnostics?.plan || t.diagnostics?.planTrace)) {
    t = { ...t, planning: { ...t.planning, planLog: new PlanLog(t.diagnostics, t.diagnose) } };
  }
  const report = t.report;
  if (report && (cfg['plan4-out'] || t.inspection?.witness)) {
    const prior = t.planning?.inspect;
    const inspect: FourOptions['inspect'] = (search, plan) => {
      prior?.(search, plan);
      if (t.inspection?.witness && search.best) report('plan-witness', planChain(search.best));
      if (!plan.order || !cfg['plan4-out']) return;
      const { W, E, init } = plan.order.write(w);
      report('plan4', {
        plan: { W, E: E.map(([a, b]) => [a, b]), init, P: null },
        stats: {
          exp: search.expanded,
          nodes: search.visited.size,
          remaining: plan.remaining,
          complete: plan.complete,
          events: E.length,
          init,
          cells: search.cell.size,
          ...search.stats,
        },
      });
    };
    t = { ...t, planning: { ...t.planning, inspect } };
  }
  const targets = (lane: 'hub-pull' | 'hub-gen') => {
    const commit = lane === 'hub-pull' && cfg['hub-race'];
    let runs = 0;
    return (target: Endpoint, work: number, challenger: boolean) => {
      if (commit === challenger && cfg['hub-dump'])
        report?.('target', { lane, target, work, commit, runs: ++runs });
    };
  };
  switch (engine) {
    case 'pathdiag':
      if (!t.reference) throw Error('A reference path is required');
      return yield* diagnosePath(w, cfg, t.reference, t, (r) => report?.('pathdiag', r));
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
      if (t.auditPlan) {
        const run = new Run(w, cfg, 'fa2', t);
        const { kind, rows } = t.auditPlan;
        const stop = () => !!t.stopped?.() || performance.now() >= run.deadline;
        const data =
          kind === 'path'
            ? checkPlan(w, cfg, rows, stop)
            : kind === 'tree'
              ? checkTree(w, cfg, rows, stop)
              : compareCells(w, cfg, rows, stop);
        report?.('plan-audit', { kind, data });
        run.stats.details = { audit: data };
        return run.end(stop() ? 'timeout' : 'observed');
      }
      if (t.frames) {
        const run = new Run(w, cfg, 'fa2', t);
        const rows = replayEvents(new EventPolicy(run, eventPlan(run, t)), t.frames);
        report?.('fa2-replay', rows);
        run.stats.details = { replay: rows };
        return run.end('observed');
      }
      return yield* fa2(w, cfg, t);
    case 'hub':
    case 'hub-gen':
      if (t.idleAlternate || (engine === 'hub-gen' && !cfg.hub))
        return yield* hubPull(w, cfg, {
          ...t,
          shared: t.ledger,
          source: 'hub-gen',
          onTarget: targets('hub-gen'),
        });
      return yield* hubGen(w, cfg, {
        ...t,
        shared: t.ledger,
        onCommit: (c, target) => t.report?.('commit', { c, target }),
        onSelection: t.diagnostics?.hubDump ? (states) => t.report?.('hub-ranking', states) : undefined,
      });
    case 'hub-pull':
      return yield* hubPull(w, cfg, { ...t, shared: t.ledger, onTarget: targets('hub-pull') });
    case 'hub-strata': {
      let snapshot: ReturnType<typeof strataSnapshot> | undefined;
      const result = yield* hubStrata(w, cfg, {
        ...t,
        report: (tree, sets) => {
          snapshot = strataSnapshot(tree, sets);
        },
      });
      if (snapshot && !result.route) {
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
