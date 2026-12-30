import { Renewals, type RestartReply } from './renewal.ts';
import { MemoryGovernor, MiB } from './memory.ts';
import { Meetings } from './contacts.ts';
import { Sharing } from './sharing.ts';
import { RelayBank, type Delivery } from './relay-store.ts';
import { RelayBudget } from './relay-budget.ts';
import { engineShares, type Engine, type Resolved } from './options.ts';
import { Run, validated, type Route, type Outcome, type End, type Metrics } from './run.ts';
import type { World, Shift } from './world.ts';
import type { Writer } from './refute.ts';
import { maxPeel } from './dive.ts';
import { boxComponents } from './factor-schedule.ts';
import type { LaneData } from './native-lane.ts';
import { model, type Job, type Dispatch, type Response } from './lane-worker.ts';

export interface PortfolioOptions extends LaneData {
  seed?: number[];
  log?: (text: string) => void;
  write?: Writer;
  report?: (type: string, data: unknown) => void;
  signal?: AbortSignal;
  stopped?: () => boolean;
  deadline?: number;
  /** Additional cap per lane, including nested work and restarts. */
  ceiling?: number;
  /** Optional restriction on which of the selected strategies can run. */
  lanes?: readonly Engine[];
  /** Called only on a physically complete route. */
  accept?: (route: Route) => boolean;
  /** Quantities supplied by the host, excluding unrelated app storage. */
  measured?: () => number;
  collect?: () => void;
  trace?: (sample: unknown) => void;
}
type Phase = {
  phase: number;
  start: number;
  end?: string;
  root?: number;
  nodes?: number;
  work?: number;
  ms?: number;
  backoff?: number;
  alternate?: boolean;
};
export type WorkerLane = {
  name: Engine;
  id: number;
  phase: number;
  rank: number;
  begun: number;
  delay: number;
  quick: number;
  busy: boolean;
  placed?: number;
  launched: boolean;
  idle: boolean;
  wake: number;
  picked?: Delivery;
  ends: Phase[];
  idleEnds: number;
  work: number;
  current: number;
  total: number;
  pending?: Outcome;
  roots?: RestartReply[];
  eventTurns?: number;
  eventQuota?: number;
};
export interface QueueEvents {
  next: () => number;
  discard: (slot: number, id: number) => void;
}
export interface Summary {
  end: string;
  nodes: number;
  work: number;
  phases: Phase[];
  stats?: Metrics;
}
export function selectedLanes(w: World, cfg: Resolved, lanes?: readonly Engine[]) {
  const all = cfg.strategy === 'all';
  const dive = all && cfg.dive && maxPeel(w) >= cfg['dive-min-peel'];
  const factor = all && cfg.factor && boxComponents(w, cfg['factor-free']).active.length >= 2;
  const shares = engineShares(cfg, { dive, factor });
  if (lanes) for (const k of shares.keys()) if (!lanes.includes(k)) shares.delete(k);
  return { shares, dive: !!dive && cfg['dive-share'] === 'pull' };
}
const relaunchable = new Set<Engine>([
  'macro',
  'novelty',
  'pull',
  'hub',
  'hub-pull',
  'hub-gen',
  'dive',
  'reverse',
]);
const asLabel = (s: WorkerLane) => (s.name === 'full' && s.phase ? 'bridge' : s.name);

export class PortfolioState {
  readonly w: World;
  readonly cfg: Resolved;
  readonly opts: PortfolioOptions;
  readonly started: number;
  readonly deadline: number;
  readonly lanes = new Map<Engine, WorkerLane>();
  readonly memory: MemoryGovernor;
  readonly sharing: Sharing;
  readonly relay: RelayBudget;
  readonly contacts?: Meetings;
  private readonly dive: boolean;
  private readonly events: QueueEvents;
  private readonly summaries: Record<string, Summary> = {};
  private readonly bound?: number;
  private readonly misses = new Set<string>();
  private readonly seen = new Set<string>();
  private winner?: Outcome;
  private primary?: Outcome;
  private winnerName = '';
  private finishReason?: End;
  private sequence = 0;
  private sampleAt = 0;
  private rejected = 0;
  private failures: string[] = [];
  childBytes = 0;
  constructor(w: World, cfg: Resolved, opts: PortfolioOptions, events: QueueEvents, now = performance.now()) {
    this.w = w;
    this.cfg = cfg;
    this.opts = opts;
    this.events = events;
    this.started = now;
    this.deadline = Math.min(opts.deadline ?? Infinity, cfg.t ? now + cfg.t * 1000 : Infinity);
    if (cfg['relay-end'] >= 0) {
      const end = w.labels.indexOf(cfg['relay-end']);
      if (end < 0 || !w.live[end] || w.goal[end]) throw RangeError('Invalid terminal operator site');
      this.bound = end;
    }
    const { shares, dive } = selectedLanes(w, cfg, opts.lanes);
    this.dive = dive;
    this.memory = new MemoryGovernor(cfg, shares);
    this.sharing = new Sharing(w, cfg);
    if (!cfg['no-meet'] && cfg.strategy === 'all' && shares.size > 1)
      this.contacts = new Meetings(w, this.memory.limit);
    this.relay = new RelayBudget(
      new RelayBank(w, cfg, opts.write, now, opts.diagnostics?.backDump),
      this.deadline,
      opts.diagnostics?.relay ? (line) => opts.report?.('diagnostic', line) : undefined,
    );
    if (opts.seed?.length && !this.relay.bank.seed(opts.seed)) throw Error('Invalid revival prefix');
    for (const name of [...shares.keys()].sort()) {
      const id = events.next();
      const s: WorkerLane = {
        name,
        id,
        phase: 0,
        begun: now,
        delay: 0,
        quick: 0,
        rank: this.sequence++,
        busy: false,
        launched: false,
        idle: false,
        wake: 0,
        ends: [],
        idleEnds: 0,
        work: 0,
        current: 0,
        total: 0,
      };
      this.lanes.set(name, s);
      this.summaries[name] = { end: '', nodes: 0, work: 0, phases: s.ends };
    }
    this.refresh();
  }
  get done() {
    return this.finishReason !== undefined || !this.lanes.size;
  }
  get work() {
    return (
      Object.values(this.summaries).reduce((s, x) => s + x.work, 0) +
      [...this.lanes.values()].reduce((s, x) => s + x.current, 0)
    );
  }
  get peak() {
    return this.memory.report().peak;
  }
  private refresh() {
    const mandatory = this.childBytes + (this.contacts?.bytes ?? 0);
    if (mandatory > this.memory.externalCapacity) return false;
    const { history } = this.sharing;
    history.trim(this.memory.externalCapacity - mandatory);
    return this.memory.reserve(mandatory + history.bytes);
  }
  hold(bytes: number) {
    const old = this.childBytes;
    this.childBytes = bytes;
    if (this.refresh()) return true;
    this.childBytes = old;
    return false;
  }
  tick(now: number, measured: number, collect: () => void) {
    if (this.done) return;
    if (this.opts.stopped?.() || this.opts.signal?.aborted) this.finishReason = 'canceled';
    else if (now >= this.deadline) this.finishReason = 'timeout';
    else if (!this.memory.sample(now, measured, collect)) {
      this.finishReason = 'memory';
      this.failures.push('memory (fuse)');
    }
    if (this.done) return;
    if (this.opts.trace && this.sampleAt <= now) {
      this.opts.trace({
        ms: now - this.started,
        memory: this.memory.report(),
        lanes: [...this.lanes.values()].map((l) => [l.name, l.current, l.phase]),
        meet: this.contacts?.report(),
      });
      this.sampleAt = now + 250;
    }
    // Drain final replies before waking consumers. Iteration order must
    // not leave a suspended lane without a producer or a finite wake time.
    for (const s of this.lanes.values()) {
      if (!s.busy && s.pending && !this.contacts?.waiting(s.id)) this.finishLane(s, s.pending, now);
    }
    for (const s of this.lanes.values()) {
      if (s.busy || s.pending) continue;
      if (s.idle && s.name === 'fa2') {
        // Resume with an empty mailbox when the producer retired. The
        // waiting ring must finish bookkeeping and may request a revival.
        if (this.sharing.hasPlan(s.id) || !this.lanes.has('macro')) s.idle = false;
        continue;
      }
      if (s.idle && this.sharing.ready(s.id)) s.idle = false;
      if (s.idle && !this.lanes.has(this.cfg.pull ? 'pull' : 'reverse') && !this.contacts?.waiting(s.id)) {
        this.finishLane(s, this.end(s, 'exhausted'), now);
      }
    }
  }
  private end(s: WorkerLane, end: End) {
    const v = new Run(this.w, this.cfg, s.name, { phase: s.phase }).end(end);
    v.stats.nodes = v.stats.work = s.current;
    v.stats.ms = Math.trunc(performance.now() - s.begun);
    return v;
  }
  nextWake() {
    let due = this.deadline;
    for (const l of this.lanes.values())
      if (!l.busy && !l.idle && !l.pending) due = Math.min(due, Math.max(l.delay, l.wake));
    return due;
  }
  choose(slot: number, now: number) {
    let pick: WorkerLane | undefined;
    if (this.done) return;
    for (const l of this.lanes.values()) {
      if (l.busy || (l.placed !== undefined && l.placed !== slot)) continue;
      if (!this.contacts?.waiting(l.id) && (l.idle || l.pending || l.delay > now || l.wake > now)) continue;
      if (!pick || l.rank < pick.rank) pick = l;
    }
    return pick;
  }
  private open(s: WorkerLane, now: number) {
    const { cfg, opts, w, relay } = this;
    s.begun = now;
    const { name, phase } = s;
    const canPick =
      (relaunchable.has(name) && (name !== 'macro' || phase > 0)) ||
      name === 'toward' ||
      (name === 'fa2' && phase > 0);
    if (name === 'fa2' && phase > 0) s.eventQuota = this.memory.quota(name);
    const pick = canPick ? relay.bank.pick(name, phase) : undefined;
    const world = (pick && (cfg['revive-root-walls'] ? pick.residual : undefined)) ?? pick?.model ?? w;
    const prefix = pick?.post.actions;
    s.picked = pick;
    const original = this.sharing.enter(s.id, name, world, prefix);
    if (original) this.contacts?.enter(s.id);
    const bridge = name === 'full' && phase > 0;
    const alternate = cfg['hub-idle-ring'] && s.idleEnds > 0 && phase % 2 === 1;
    if (s.ends.length < 64)
      s.ends.push({
        phase,
        start: Math.trunc(now - this.started),
        root: pick?.id,
        alternate: alternate || undefined,
      });
    const active = cfg.strategy === 'all' || !!cfg['relay-dump'];
    const job: Job = {
      model: model(world),
      cfg: bridge ? { ...cfg, 'full-free': phase % 2 === 0 ? cfg['full-free'] : !cfg['full-free'] } : cfg,
      engine: name,
      phase: bridge ? Math.floor((phase - 1) / 2) : phase,
      prefix,
      original: pick ? model(w) : undefined,
      idleAlternate: alternate,
      end: this.bound,
      listen:
        name === 'toward'
          ? this.lanes.has(cfg.pull ? 'pull' : 'reverse')
          : name === 'fa2' && !phase && this.lanes.has('macro'),
      shareDive: this.dive && name === 'pull',
      contacts: original && !!this.contacts,
      proofs: (cfg['cluster-dead'] || cfg['corral-shared']) && cfg.strategy === 'all' && name !== 'factor',
      relay: active && !cfg['relay-child'] && (cfg['relay-trial'] || cfg['revive-root']),
      log: !!opts.log,
      report: !!opts.report,
      write: !!opts.write,
      data: {
        diagnostics: opts.diagnostics,
        eventPhase: name === 'fa2' ? { single: phase > 0, used: s.eventTurns ?? 0 } : undefined,
        auditPlan: opts.auditPlan,
        frames: opts.frames,
        inspection: opts.inspection,
        reference: opts.reference,
        targets: opts.targets,
        manual: opts.manual,
        injections: opts.injections,
        savedPlan: opts.savedPlan,
      },
    };
    s.launched = true;
    return job;
  }
  dispatch(s: WorkerLane, slot: number, now: number): Dispatch | undefined {
    const inspect = !!this.contacts?.waiting(s.id);
    const d: Dispatch = { id: s.id };
    if (inspect) d.queries = this.contacts?.take(s.id);
    if (!s.pending && !s.idle && now >= s.wake && now >= s.delay) {
      const bytes = this.memory.grant(s.name);
      if (!bytes) {
        this.finishLane(s, this.end(s, 'memory'), now);
        return;
      }
      if (!s.launched) d.job = this.open(s, now);
      const bank = this.relay.bank;
      d.resume = {
        bytes,
        remaining: Math.max(0, this.deadline - now),
        until: performance.timeOrigin + this.deadline,
        letters: this.sharing.take(s.id),
        roots: s.roots,
        full: bank.full(),
        backFull: bank.backFull(),
      };
      s.roots = undefined;
    } else if (!inspect) return;
    s.busy = true;
    s.placed = slot;
    s.rank = this.sequence++;
    return d;
  }
  fault(s: WorkerLane, reason: string, now: number) {
    this.failures.push(s.name + ': ' + reason);
    this.finishLane(s, this.end(s, 'canceled'), now, true);
  }
  receive(s: WorkerLane, r: Response, now: number) {
    const { opts, contacts } = this;
    if (this.done || r.id !== s.id) return;
    s.busy = false;
    if (r.error) return this.fault(s, r.error, now);
    if (r.logs) for (const line of r.logs) opts.log?.(line);
    if (r.files) for (const [file, text] of r.files) opts.write?.(file, text);
    if (r.events) for (const [key, event] of r.events) opts.report?.(key, event);
    if (r.posts) for (const p of r.posts) this.relay.bank.submit(p);
    if (r.requests?.length && r.pulse) s.roots = Renewals.respond(this.relay.bank, r.requests);
    if (r.replies && contacts) {
      const joined = contacts.accept(s.id, r.replies);
      if (joined) this.win(joined, 'meet', this.end(s, 'solved'));
    }
    if (r.keys && contacts) contacts.publish(s.id, r.keys);
    if (r.pulse || r.outcome) {
      const best = r.outcome?.best;
      this.sharing.deliver(s.id, r, r.pulse?.witnesses ?? (best ? [best] : []));
    }
    if (r.pulse) {
      const { stored, request, expanded, idle, wakeIn } = r.pulse;
      if (!Number.isSafeInteger(expanded) || expanded < 0) throw Error('Invalid search progress');
      this.memory.checkpoint(s.name, stored, request);
      s.current = expanded;
      s.idle = !!idle;
      s.wake = wakeIn ? now + wakeIn : 0;
      if (this.opts.ceiling && expanded + s.work >= this.opts.ceiling) s.pending = this.end(s, 'timeout');
    } else if (r.outcome) {
      s.pending = r.outcome;
      this.memory.checkpoint(s.name, s.pending.stats.bytes);
    }
    if ((r.keys && contacts) || r.exchange?.proofs.length || r.exchange?.hints?.length) this.refresh();
    if (s.pending && !contacts?.waiting(s.id)) this.finishLane(s, s.pending, now);
  }
  private win(route: Route, label: string, out: Outcome) {
    if (this.winner) return true;
    if (this.bound !== undefined) {
      const terminal = this.w.follow(this.w.start, route.actions);
      if (!terminal || !this.w.walk(terminal).has(this.bound)) return false;
    }
    if (this.opts.accept && !this.opts.accept(route)) {
      this.rejected++;
      return false;
    }
    this.winner = { stats: out.stats, end: 'solved', route };
    this.winnerName = label;
    if (!this.cfg['all-finish']) this.finishReason = 'solved';
    return true;
  }
  childWin(route: Route, out: Outcome) {
    this.win(route, 'relay', out);
  }
  private finishLane(s: WorkerLane, out: Outcome, now: number, fault = false) {
    const { cfg } = this;
    let invalid = false;
    if (out.route) {
      const candidate = out.route.witness ?? out.route;
      const result = s.picked
        ? this.relay.bank.compose(s.picked, candidate.actions).route
        : validated(this.w, candidate.actions);
      if (!result || !this.win(result, asLabel(s), out)) {
        invalid = !result;
        out = { stats: out.stats, end: invalid ? 'exhausted' : 'observed' };
      }
    }
    s.work += out.stats.work;
    s.current = 0;
    s.total += out.stats.nodes;
    const summary = this.summaries[s.name]!;
    const entry = s.ends.at(-1);
    const note = invalid ? 'reroot-invalid' : out.end;
    if (entry && entry.phase === s.phase) {
      Object.assign(entry, {
        nodes: out.stats.nodes,
        work: out.stats.work,
        ms: Math.trunc(now - s.begun),
        end: note,
      });
    }
    Object.assign(summary, { end: note, nodes: s.total, work: s.work, stats: out.stats });
    if (
      this.bound !== undefined &&
      out.end === 'exhausted' &&
      !invalid &&
      (s.name === 'pull' || s.name === 'reverse')
    ) {
      this.misses.add(s.name);
      if (this.misses.size === 2) this.finishReason = 'unreachable';
    }
    if (out.end === 'stalled') s.idleEnds++;
    const bridge = s.name === 'full' && cfg.strategy === 'all' && !cfg['no-meet'];
    if (s.name === 'fa2') s.eventTurns = out.stats.extra.fa2_turns ?? s.eventTurns;
    // Retire all but the independent Plan4 engine. Subsequent attempts
    // require at least 25% more non-borrowed memory than the last one.
    const eventRestart =
      cfg['fa2-ring'] &&
      cfg['fa2-ring-revive'] &&
      cfg['lane-revive'] &&
      (!!out.stats.extra.ring_retry || (invalid && s.phase > 0)) &&
      (!s.eventQuota || this.memory.quota(s.name) >= Math.floor(s.eventQuota / 4) * 5) &&
      (!cfg['fa2-lane-solo'] ||
        !cfg.nodes ||
        (s.eventTurns ?? 0) < Math.max(1, Math.floor(cfg.nodes / 1024)));
    const canRestart =
      s.name === 'fa2'
        ? eventRestart
        : bridge
          ? s.phase === 0 || out.end === 'memory'
          : s.name === 'reverse'
            ? invalid || out.end === 'memory'
            : cfg['lane-revive'] &&
              !out.stats.extra.independent_ring &&
              relaunchable.has(s.name) &&
              (s.name !== 'macro' || cfg['macro-revive'] || cfg['revive-root']) &&
              (invalid ||
                out.end === 'memory' ||
                out.end === 'stalled' ||
                (out.end === 'exhausted' && ['hub', 'hub-gen', 'hub-pull'].includes(s.name)));
    // A node-only run has no clock on which to back off. Stop if identical
    // restarts have exhausted the work allowance without a new root.
    const repeat =
      s.name + '/' + s.picked?.id + '/' + note + '/' + out.stats.work + '/' + this.memory.quota(s.name);
    const bounded = this.opts.ceiling && s.work >= this.opts.ceiling;
    const unbounded = !Number.isFinite(this.deadline);
    const duplicate =
      unbounded && (this.seen.has(repeat) || (cfg.nodes > 0 && s.work >= cfg.nodes)) && !(bridge && !s.phase);
    const restart =
      canRestart &&
      !out.route &&
      !this.done &&
      !fault &&
      !bounded &&
      !duplicate &&
      this.deadline - now > (bridge ? 500 : 1000);
    if (unbounded) this.seen.add(repeat);
    if (s.placed !== undefined) this.events.discard(s.placed, s.id);
    this.sharing.leave(s.id);
    this.contacts?.leave(s.id);
    this.memory.release(s.name, !restart);
    if (!restart) {
      if (!this.primary || s.name === 'full' || cfg.strategy !== 'all') this.primary = out;
      this.lanes.delete(s.name);
      return;
    }
    let delay = 0;
    if (cfg['restart-backoff'] && !bridge && s.name !== 'fa2' && now - s.begun < 250) {
      delay = Math.min(1000, 20 * 2 ** Math.min(6, s.quick++), this.deadline - now - 1000);
    } else s.quick = 0;
    if (entry) entry.backoff = delay;
    s.phase++;
    s.delay = now + delay;
    s.wake = 0;
    s.begun = s.delay;
    s.id = this.events.next();
    s.busy = s.launched = s.idle = false;
    s.pending = s.picked = s.placed = s.roots = undefined;
    s.rank = this.sequence++;
  }
  result(now = performance.now()): Outcome {
    const { cfg, w } = this;
    const work = this.work;
    const out = this.winner ?? this.primary ?? new Run(w, cfg, cfg.strategy).end('exhausted');
    const end = this.winner ? 'solved' : (this.finishReason ?? out.end);
    const stats = {
      ...out.stats,
      ms: Math.trunc(now - this.started),
      extra: { ...out.stats.extra },
      details: { ...out.stats.details },
    };
    for (const l of this.lanes.values()) {
      if (l.placed !== undefined) this.events.discard(l.placed, l.id);
      const row = this.summaries[l.name]!;
      row.end = 'stopped';
      row.work += l.current;
    }
    this.lanes.clear();
    Object.assign(stats.extra, {
      portfolio_work: work,
      portfolio_ms: stats.ms,
      portfolio_rejected: this.rejected,
    });
    Object.assign(stats.details, {
      winner: this.winnerName,
      portfolio: this.summaries,
      memory: this.memory.report(),
      exchange: { ...this.sharing.stats, history: this.sharing.history.stats },
      meet: this.contacts?.report(),
      relay: this.relay.report(now),
      errors: this.failures,
    });
    return { ...out, stats, end };
  }
}
