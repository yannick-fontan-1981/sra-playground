import { finish } from '../search-coordinator.ts';
import { Run, type Outcome, type Session, type Route } from './run.ts';
import type { Resolved } from './options.ts';
import { World, replay, type Shift } from './world.ts';
import { cooperative, concurrent, type ParallelOptions } from './scheduler.ts';
import type { PortfolioOptions } from './portfolio-state.ts';
import { shorten } from './refinement.ts';

export { selectedLanes } from './portfolio-state.ts';
export type { PortfolioOptions, ParallelOptions };
export interface Constraints {
  /** Maximum physical commands, including walking between transfers. */
  maxCommands?: number;
  /** Separate work allowance for shortening a solution. */
  refinement?: number;
}
type Options = PortfolioOptions & Constraints;
type Request = { w: World; cfg: Resolved; opts: PortfolioOptions };

/** A solved initial configuration requires a nonempty round trip. Visit
 * sites in label order and cover all legal first pushes, including pushes
 * into leaves removed by ordinary one-way preprocessing. */
export function departures(w: World) {
  const raw = new World(w.problem, false),
    s = raw.start;
  const order = w.stride && w.degree === 4 ? [2, 3, 0, 1] : Array.from({ length: w.degree }, (_, d) => d);
  const occupied = raw.mask(s.boxes),
    paths = new Map<number, number[]>([[s.player, []]]);
  for (const [p, path] of paths)
    for (const d of order) {
      const q = raw.next(p, d);
      if (q >= 0 && !occupied[q] && !paths.has(q)) paths.set(q, path.concat(d + 1));
    }
  const offers: { prefix: number[]; action: Shift; start: World['start'] }[] = [];
  for (const from of s.boxes.slice().sort((p, q) => raw.labels[p]! - raw.labels[q]!))
    for (const dir of order) {
      const to = raw.next(from, dir),
        at = raw.back(from, dir);
      const walk = paths.get(at);
      if (to < 0 || occupied[to] || !walk) continue;
      const prefix = walk.concat(dir + 1);
      const step = replay(w.problem, prefix, true);
      if (step && !step.solved) offers.push({ prefix, action: { from, dir }, start: step.state });
    }
  return offers;
}
function* tasks(w: World, cfg: Resolved, opts: Options): Generator<Request, Outcome, Outcome> {
  for (const n of [opts.maxCommands, opts.refinement, opts.ceiling])
    if (n !== undefined && (!Number.isSafeInteger(n) || n < 0)) throw RangeError('Invalid search constraint');
  const from = performance.now();
  const deadline = Math.min(opts.deadline ?? Infinity, cfg.t ? from + cfg.t * 1000 : Infinity);
  const stopped = () => !!(opts.stopped?.() || opts.signal?.aborted);
  if (!w.problem.start.boxes.length || !w.solved(w.start.boxes)) {
    let candidate: Route | undefined;
    let before = 0,
      work = 0;
    const best = opts.maxCommands;
    const budget = opts.refinement ?? 48000;
    const routes = new Set<string>();
    const accept =
      best === undefined
        ? opts.accept
        : (route: Route) => {
            const key = route.commands.join(',');
            if (routes.has(key)) return false;
            routes.add(key);
            let reduced = route;
            if (route.commands.length > best && work < budget) {
              const trial = finish(
                shorten(w, route, {
                  budget: budget - work,
                  target: Math.trunc(best * 0.7),
                  deadline,
                  stopped,
                }),
              );
              work += trial.expanded;
              reduced = trial.route;
            }
            if (reduced.commands.length > best || (opts.accept && !opts.accept(reduced))) return false;
            before = route.commands.length;
            candidate = reduced;
            return true;
          };
    const result = yield { w, cfg, opts: { ...opts, deadline, accept } };
    if (candidate && result.route) {
      result.route = candidate;
      result.stats.extra.commands_before_refinement = before;
    }
    if (work) result.stats.extra.refinement_work = work;
    return result;
  }
  const jobs = departures(w);
  const tracker = new Run(w, cfg, cfg.strategy, { deadline, stopped });
  let duration = 1000,
    round = 0;
  if (!jobs.length) return tracker.end('unreachable');
  for (;;) {
    let retry = false;
    for (const { start, prefix, action } of jobs) {
      if (stopped()) return tracker.end('canceled');
      const left = deadline - performance.now();
      if (left < 200) return tracker.end('timeout');
      const shifted = new World({ ...w.problem, start }, cfg['close-holes']);
      const answer = yield {
        w: shifted,
        cfg: { ...cfg, t: Math.min(left, duration) / 1000 },
        opts: { ...opts, deadline, seed: undefined, accept: undefined },
      };
      const { stats, route } = answer;
      tracker.stats.nodes += stats.nodes;
      tracker.stats.work += stats.extra.portfolio_work ?? stats.work;
      tracker.stats.bytes = Math.max(tracker.stats.bytes, stats.bytes);
      tracker.count('circular_trials');
      if (!route) {
        if (answer.end === 'timeout' || answer.end === 'memory' || answer.end === 'stalled') retry = true;
        continue;
      }
      const commands = prefix.concat(route.commands);
      if (!replay(w.problem, commands, true)?.solved) throw Error('Invalid circular route');
      const full = { commands, actions: [action, ...route.actions] };
      if (
        (opts.maxCommands !== undefined && commands.length > opts.maxCommands) ||
        (opts.accept && !opts.accept(full))
      )
        continue;
      tracker.stats.engine = stats.engine;
      tracker.stats.details = {
        ...stats.details,
        winner: 'circular:' + (stats.details?.winner ?? stats.engine),
        round,
      };
      return tracker.end('solved', full);
    }
    if (!retry || (!Number.isFinite(deadline) && cfg.nodes && round > 0)) return tracker.end('exhausted');
    duration *= 2;
    round++;
  }
}

export function* portfolio(w: World, cfg: Resolved, opts: Options = {}): Session {
  const jobs = tasks(w, cfg, opts);
  let job = jobs.next();
  while (!job.done) {
    const task = job.value;
    const out = yield* cooperative(task.w, task.cfg, task.opts);
    job = jobs.next(out);
  }
  return job.value;
}

export async function parallelPortfolio(
  w: World,
  cfg: Resolved,
  opts: ParallelOptions & Constraints,
): Promise<Outcome> {
  const jobs = tasks(w, cfg, opts);
  let job = jobs.next();
  while (!job.done) {
    const task = job.value;
    const out = await concurrent(task.w, task.cfg, { ...opts, ...task.opts });
    job = jobs.next(out);
  }
  return job.value;
}
