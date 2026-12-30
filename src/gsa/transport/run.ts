import type { SearchTrace } from './search-trace.ts';
import type { Journal } from './contacts.ts';
import type { RelayObserver } from './relay-observer.ts';
import { LocalVerdicts } from './local-verdicts.ts';
import type { State } from '../push-step.ts';
import type { Checkpoint, Lease, Search, Witness } from '../search-coordinator.ts';
import { ordered, replay, World, type Shift } from './world.ts';
import type { Engine, Resolved } from './options.ts';

export interface Trial {
  diagnostics?: import('./diagnostics.ts').Diagnostics;
  diagnose?: (line: string) => void;
  renewals?: import('./renewal.ts').Renewals;
  log?: (line: string) => void;
  observer?: RelayObserver;
  trace?: SearchTrace;
  contacts?: Journal;
  original?: World;
  prefix?: Shift[];
  /** A partial problem must retain the entire macro. Reaching its goals
   * halfway through a move does not end the parent problem. */
  projected?: boolean;
  phase?: number;
  local?: LocalVerdicts;
  /** In inverse search one may have to end on a specific side of the targets. */
  end?: number;
  maxNodes?: number;
  /** A renewable scoring horizon, independent of cancellation. */
  horizon?: () => number;
  deadline?: number;
  lease?: Lease<Shift>;
  /** Ask for headroom at the next yield even when a single tree allocation
   * crossed the original quota. Only the coordinator may grant the increase. */
  elastic?: boolean;
  stopped?: () => boolean;
  onMail?: (post: Witness<Shift>) => void;
  history?: SearchHistory;
  onExpand?: (state: State, h: number, k: number) => void;
}
export type End =
  | 'solved'
  | 'exhausted'
  | 'unreachable'
  | 'memory'
  | 'timeout'
  | 'canceled'
  | 'inapplicable'
  | 'stalled'
  | 'replan'
  | 'observed';
export interface Metrics {
  engine: Engine;
  phase: number;
  ms: number;
  nodes: number;
  work: number;
  stored: number;
  bytes: number;
  h0?: number;
  best_h?: number;
  best_packed?: number;
  improvements: number[][];
  samples?: number[][];
  extra: Record<string, number>;
  details?: Record<string, unknown>;
}
type Path = { commands: number[]; actions: Shift[] };
export type Route = Path & { witness?: Path };
export type Outcome = { end: End; stats: Metrics; route?: Route; best?: Witness<Shift> };
export type Session = Search<Shift, Outcome>;
export const canonicalKey = (boxes: readonly number[], anchor: number) => boxes.join(',') + '/' + anchor;

export function validated(w: World, actions: Shift[], circular = false): Route | undefined {
  const commands: number[] = [];
  const state = w.follow(w.start, actions, commands);
  if (!state || !w.solved(state.boxes)) return;
  const check = replay(w.problem, commands, circular);
  if (check?.solved) return { commands, actions };
  // A meeting can introduce a loop through an earlier terminal state.
  // Stop as soon as the game ends.
  const boxes = w.mask(w.start.boxes);
  let count = w.start.boxes.reduce((k, p) => k + w.goal[p]!, 0);
  for (const [i, a] of actions.entries()) {
    if (!boxes[a.from]) return;
    const to = w.next(a.from, a.dir);
    boxes[a.from] = 0;
    boxes[to] = 1;
    count += w.goal[to]! - w.goal[a.from]!;
    if (count === w.goals.length && i + 1 < actions.length) {
      const route = validated(w, actions.slice(0, i + 1), circular);
      if (!route || !replay(w.problem, commands, circular, 'witness')?.solved) return;
      return { ...route, witness: { commands, actions } };
    }
  }
}

type Measures = Pick<Metrics, 'improvements' | 'best_h' | 'best_packed' | 'samples'>;

/** A series of searches can report to a single recorder. Node numbers reset
 * on a new tree, while improvements and samples share the original clock. */
export class SearchHistory {
  readonly stats: Measures;
  private readonly started: number;
  private offset = 0;
  private sampleFrom = 0;
  private stepMs = 500;
  constructor(started: number, stats: Measures = { improvements: [] }) {
    this.started = started;
    this.stats = stats;
  }
  /** Each resumed FESS call starts a new expansion counter. */
  begin(completed: number) {
    this.offset = completed;
  }
  step(nodes: number, h: number, k: number) {
    const s = this.stats;
    if (s.best_h === undefined || s.best_h > h || s.best_packed === undefined || k > s.best_packed) {
      s.best_h = Math.min(s.best_h ?? Infinity, h);
      s.best_packed = Math.max(s.best_packed ?? -Infinity, k);
      const events = s.improvements;
      events.push([
        Math.trunc(performance.now() - this.started),
        nodes - this.offset,
        s.best_h,
        s.best_packed,
      ]);
      // Keep both endpoints when compacting the history of improvements.
      if (events.length > 24)
        s.improvements = events.filter((_, i) => !i || i === events.length - 1 || i % 2 === 1);
    }
  }
  sample(nodes: number, stored: number, estimate: number) {
    const ms = performance.now() - this.started;
    if (ms >= this.sampleFrom) {
      this.sampleFrom = ms + this.stepMs;
      const samples = (this.stats.samples ??= []);
      samples.push([Math.trunc(ms), nodes - this.offset, stored, Math.floor(estimate / 1048576)]);
      if (samples.length >= 48) {
        this.stats.samples = samples.filter((_, i) => i % 2 === 0);
        this.stepMs *= 2;
      }
    }
  }
  snapshot(latest: Metrics, solved: boolean): Metrics {
    const x = this.stats;
    return {
      ...latest,
      ms: Math.trunc(performance.now() - this.started),
      best_h: solved ? 0 : (x.best_h ?? latest.h0),
      best_packed: x.best_packed ?? -1,
      improvements: x.improvements.slice(),
      samples: x.samples?.slice(),
    };
  }
}

export class Run {
  readonly w: World;
  readonly cfg: Resolved;
  readonly trial: Trial;
  readonly lease: Lease<Shift>;
  readonly started = performance.now();
  readonly deadline: number;
  readonly limit: number;
  readonly stats: Metrics;
  private readonly mail = [new Map<string, Shift[]>(), new Map<string, Shift[]>()] as const;
  private pending: Witness<Shift>[] = [];
  private lastWork = 0;
  private readonly progress: SearchHistory;
  private local?: LocalVerdicts;
  get verdicts() {
    return (this.local ??= this.trial.local?.w === this.w ? this.trial.local : new LocalVerdicts(this.w));
  }
  ending?: End;
  best?: Witness<Shift>;
  constructor(w: World, cfg: Resolved, engine: Engine, trial: Trial = {}) {
    this.w = w;
    this.cfg = cfg;
    this.trial = trial;
    this.deadline = trial.deadline ?? (cfg.t ? this.started + cfg.t * 1000 : Infinity);
    this.lease = trial.lease ?? { bytes: cfg.mem * 1048576, mail: [] };
    this.limit = Math.min(cfg.nodes || Infinity, trial.maxNodes || Infinity);
    this.stats = {
      engine,
      phase: trial.phase ?? 0,
      ms: 0,
      nodes: 0,
      work: 0,
      stored: 0,
      bytes: 0,
      improvements: [],
      extra: {},
    };
    this.progress = new SearchHistory(this.started, this.stats);
  }
  count(name: string, n = 1) {
    const e = this.stats.extra;
    e[name] = (e[name] ?? 0) + n;
  }
  /** Count votes only on the final ancestry, including any reparenting.
   * Candidate paths sent to other workers never contribute here. */
  pathVotes(masks: number[]) {
    const advisors = Array<number>(8).fill(0);
    for (const mask of masks)
      for (let j = 0; j < advisors.length; j++) if (mask & (1 << j)) advisors[j] = advisors[j]! + 1;
    this.stats.extra.path_moves = masks.length;
    (this.stats.details ??= {}).path_advisors = advisors;
  }
  scale(ms: number) {
    return this.cfg['stall-scale'] && this.cfg.t > 0 && this.cfg.t < 600 ? (ms * this.cfg.t) / 600 : ms;
  }
  step(h: number, k: number, state?: State, work = 1) {
    const s = this.stats;
    s.nodes++;
    s.work += work;
    if (state) this.trial.onExpand?.(state, h, k);
    this.progress.step(s.nodes, h, k);
    this.trial.history?.step(s.nodes, h, k);
  }
  /** Work includes exploratory walks or nested searches even when they
   * have their own expansion counters. */
  stop(time = false, beforeApply = false): End | undefined {
    if (!beforeApply && this.stats.work >= this.limit) return 'timeout';
    if (time) {
      if (this.trial.stopped?.()) return 'canceled';
      if (performance.now() >= this.deadline) return 'timeout';
    }
  }
  bytes(estimate: number) {
    this.stats.bytes = estimate;
    return estimate > this.lease.bytes;
  }
  due(interval = 256) {
    return this.stats.work - this.lastWork >= interval;
  }
  sample(estimate: number) {
    const { nodes, stored } = this.stats;
    this.progress.sample(nodes, stored, estimate);
    this.trial.history?.sample(nodes, stored, estimate);
  }
  *checkpoint(
    estimate: number,
    reserve: number,
    beforeApply = false,
    wakeAt?: number,
  ): Generator<Checkpoint<Shift> & { wakeAt?: number }, End | undefined, void> {
    this.lastWork = this.stats.work;
    if (this.cfg.trace) {
      this.sample(estimate);
    }
    if (this.bytes(estimate) && !(this.trial.elastic && this.trial.lease)) return 'memory';
    // A baton can pass after the expansion was counted and before it was
    // applied. Finish that last paid expansion if the clock permits it.
    const reason = this.stop(true, beforeApply);
    if (reason) return reason;
    if (this.trial.lease) {
      yield {
        stored: estimate,
        request: Math.max(estimate, estimate + reserve),
        expanded: this.stats.work,
        witnesses: this.pending.splice(0, 8),
        ...(wakeAt === undefined ? {} : { wakeAt }),
      };
      this.pending = [];
      if (this.trial.elastic && estimate > this.lease.bytes) return 'memory';
      for (const post of this.lease.mail.splice(0)) {
        this.trial.onMail?.(post);
        const book = this.mail[post.reverse ? 1 : 0];
        if (book.size >= 4096) book.delete(book.keys().next().value!);
        book.set(post.key, post.actions);
      }
    }
    return this.stop(true, beforeApply);
  }
  offer(reverse: boolean, key: string, actions: Shift[], best = false) {
    if (!best && !this.trial.lease) return;
    const item = { reverse, key, actions };
    if (best) {
      this.best = item;
      this.pending[0] = item;
    } else if (this.pending.length < 8) this.pending.push(item);
  }
  inbox(reverse: boolean) {
    return this.mail[reverse ? 0 : 1];
  }
  meet(reverse: boolean, key: string, moves: () => Shift[]): Outcome | undefined {
    const book = this.inbox(reverse),
      peer = book.get(key);
    if (!peer) return;
    book.delete(key);
    const route = validated(this.w, reverse ? [...peer, ...moves()] : [...moves(), ...peer]);
    if (!route) {
      this.count('meeting_rejected');
      return;
    }
    this.count('meeting_accepted');
    return this.end('solved', route);
  }
  win(actions: Shift[], circular = false): Outcome {
    if (this.trial.projected) {
      const commands: number[] = [];
      const end = this.w.follow(this.w.start, actions, commands);
      if (!end || !this.w.solved(end.boxes)) throw Error('Invalid projected route');
      return this.end('solved', { actions, commands });
    }
    const route = validated(this.w, actions, circular);
    if (!route) throw Error('Unreplayable route in ' + this.stats.engine);
    return this.end('solved', route);
  }
  /** Preserve a diagnostic for external reports without changing the
   * typed status used by the scheduler. */
  inapplicable(reason: string) {
    (this.stats.details ??= {}).endReason = reason;
    return this.end('inapplicable');
  }
  end(end: End, route?: Route): Outcome {
    this.ending = end;
    const s = this.stats;
    s.ms = Math.trunc(performance.now() - this.started);
    // Packed is the largest value on a selected node. Phases may outnumber
    // goals, and a winning successor may never have been selected itself.
    if (route) s.best_h = 0;
    s.best_packed ??= -1;
    return { end, stats: s, ...(route ? { route } : this.best ? { best: this.best } : {}) };
  }
}

export function stateOf(w: World, s: State) {
  return { boxes: ordered(s.boxes), player: w.walk(s).anchor };
}
