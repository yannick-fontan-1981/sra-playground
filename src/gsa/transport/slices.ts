import type { Lease, Search } from '../search-coordinator.ts';
import { fess, type FessTrial } from './fess.ts';
import type { TransportPolicy } from './policy.ts';
import type { SearchTree } from './tree.ts';
import type { Shift, Endpoint } from './world.ts';
import type { Run, Session, Outcome } from './run.ts';
import { Perimeter, exchange } from './perimeter.ts';

export type Segment = Search<Shift, Outcome | undefined>;

/** A resumable frontier. Its lease only includes space left over after
 * charging all suspended frontiers. Control returns before selecting the
 * next ticket, so changing targets cannot accidentally play an old one. */
export class Slice {
  readonly run: Run;
  readonly lease: Lease<Shift>;
  readonly trial: FessTrial;
  readonly session: Session;
  readonly perimeter: Perimeter;
  tree?: SearchTree;
  policy?: TransportPolicy;
  end?: Outcome;
  work = 0;
  used = 0;
  ms = 0;
  lastImprovement = 0;
  lastTime = 0;
  bestOn = 0;
  bestCost = Infinity;
  private scanned = 0;
  private stopAt = Infinity;
  constructor(run: Run, trial: FessTrial, peers: Perimeter[] = []) {
    this.run = run;
    this.lease = { bytes: 0, mail: [], proofs: run.lease.proofs };
    const perimeter = (this.perimeter = new Perimeter(!!trial.pull, Math.floor(run.lease.bytes / 1024)));
    const settings: FessTrial = (this.trial = {
      ...trial,
      local: run.verdicts,
      deadline: run.deadline,
      stopped: run.trial.stopped,
      lease: this.lease,
      pauseAt: () => this.stopAt,
      // A timed slice can have an unbounded handoff while the engine
      // itself still has a finite expansion budget.
      horizon: () => Math.min(this.stopAt, trial.maxNodes || Infinity),
      onTree: (tree, policy) => {
        this.tree = tree;
        this.policy = policy;
        trial.onTree?.(tree, policy);
      },
      reserved: () => perimeter.refs.size * 232 + (trial.reserved?.() ?? 0),
    });
    const meet = !run.cfg['no-meet'] && (run.cfg.strategy === 'all' || run.cfg.strategy === 'hf');
    this.session = fess(run.w, run.cfg, meet ? exchange(run.w, perimeter, peers, settings) : settings);
  }
  /** The commitment policy measures the latest improvement in the
   * observed window, including non-best descendants on other cells. */
  private progress() {
    if (!this.tree || !this.trial.hf || !this.run.cfg['hf-fest-sched']) return;
    const nodes = this.tree.nodes;
    for (; this.scanned < nodes.length; this.scanned++) {
      const { actual, own } = nodes[this.scanned]!;
      const cost = own.rank[4]!;
      if (
        actual.packed > this.bestOn ||
        (actual.packed === this.bestOn && cost < 65535 && cost < this.bestCost)
      ) {
        this.bestOn = actual.packed;
        this.bestCost = cost;
        this.lastImprovement = this.work;
        this.lastTime = this.ms;
      }
    }
  }
  *advance(quota: number, until: number, reserved = 0, interrupt?: () => boolean): Segment {
    if (this.end) return this.end;
    const { run } = this;
    this.trial.history?.begin(this.work);
    this.stopAt = this.work + Math.min(quota, run.limit - run.stats.work);
    let now = performance.now();
    while (this.work < this.stopAt && now < until) {
      const stopped = run.stop(true);
      if (stopped) return run.end(stopped);
      this.lease.bytes = Math.max(0, run.lease.bytes - reserved - run.verdicts.bytes);
      if (this.used > this.lease.bytes) return (this.end = run.end('memory'));
      const step = this.session.next();
      this.ms += performance.now() - now;
      const n = step.done ? step.value.stats.work : step.value.expanded;
      const delta = n - this.work;
      run.stats.work += delta;
      run.stats.nodes += delta;
      this.work = n;
      this.used = step.done ? step.value.stats.bytes : step.value.stored;
      run.stats.bytes = reserved + this.used + run.verdicts.bytes;
      if (step.done) {
        this.end = step.value;
        break;
      }
      if (run.trial.lease) {
        yield {
          stored: run.stats.bytes,
          request: reserved + step.value.request + run.verdicts.bytes,
          expanded: run.stats.work,
          witnesses: step.value.witnesses,
        };
        this.lease.mail.push(...run.lease.mail.splice(0));
      }
      now = performance.now();
      if (interrupt?.()) break;
    }
    this.progress();
    return this.end;
  }
  close() {
    if (!this.end) this.session.return({ end: 'canceled', stats: this.run.stats });
    this.perimeter.clear();
  }
}
export function sameGoal(a: Endpoint | undefined, b: Endpoint) {
  return (
    a?.state.player === b.state.player &&
    a.state.boxes.length === b.state.boxes.length &&
    a.state.boxes.every((x, i) => b.state.boxes[i] === x)
  );
}
export function approach(
  run: Run,
  target: Endpoint,
  options: FessTrial = {},
  peers: Perimeter[] = [],
  prior?: Slice,
) {
  const reuse =
    run.cfg['retarget-reuse'] &&
    prior?.end?.end !== 'memory' &&
    prior?.tree?.nodes.length &&
    prior.tree.nodes.length <= 16384
      ? prior.tree
      : undefined;
  if (reuse) run.count('retarget_active_nodes', reuse.nodes.length);
  prior?.close();
  return new Slice(run, { ...options, reuse, hf: true, target, engine: run.stats.engine }, peers);
}
