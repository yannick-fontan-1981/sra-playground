import type { Lease } from '../search-coordinator.ts';
import { Run, type Session, type Outcome } from './run.ts';
import type { Shift, World } from './world.ts';
import type { Resolved } from './options.ts';
import type { EventTrial, eventSearch } from './fa2.ts';
import type { EventOrder, Plan } from './placement.ts';
import { FourSearch } from './plan-four.ts';

/** One ring may run in several workers over its lifetime. Turns belong to
 * the whole search, including slices spent generating alternate plans. */
export type RingPhase = { single: boolean; used: number };
export interface TeamTrial extends EventTrial {
  eventPhase?: RingPhase;
  listen?: boolean;
  receivePlan?: () => EventOrder | undefined;
  onSlot?: (name: string, expanded: number, planning: boolean) => void;
}
export function unavailablePlan(name: string, duplicate = false) {
  if (name.startsWith('stream:')) return 'fa2: stream plan ' + name.slice(7) + ' incomplete or duplicate';
  if (name === 'fest') return duplicate ? 'fa2: festival plan duplicate' : 'fa2: festival plan incomplete';
  return 'fa2: plan4 incomplete';
}

export const streams = ['b', 'bf', 'fsbf'] as const;
type Search = typeof eventSearch;
type Slot = {
  index: number;
  name: string;
  lease: Lease<Shift>;
  live: boolean;
  planning: boolean;
  rounds: number;
  used: number;
  stored: number;
  credit: number;
  stale: number;
  memory: number;
  work: number;
  job?: Session;
  reason?: Outcome['end'];
  counters?: Outcome['stats']['extra'];
};
function identity(p: EventOrder) {
  return p.initial + '|' + p.entries.map((e) => [e.from, e.to, e.until].join(',')).join('/');
}
export function streamOptions(cfg: Resolved, kind: string): Resolved {
  if (kind !== 'stream:b') return cfg;
  return {
    ...cfg,
    'plan4-bestpast': true,
    'plan4-newcell': true,
    'plan4-conn-adv': true,
    'plan4-nonull': true,
    'plan4-revplay': true,
    'plan4-pulldead': true,
  };
}
/** Sliced search over placement orders. Fixed lanes alternate with the
 * pool of generators. A new plan earns two trials, then doubling rounds
 * ordered by the best feasible progress so far. */
export class EventRing {
  readonly run: Run;
  readonly t: TeamTrial;
  readonly slots: Slot[] = [];
  readonly claimed = new Set<string>();
  readonly engine: Search;
  private last = 0;
  private flip = false;
  private loaded?: EventOrder;
  private ordered?: string;
  private fest?: string;
  private readonly own: boolean;
  private readonly solo: boolean;
  private turns = 0;
  private readonly single: boolean;
  private kills: string[] = [];
  private readonly cap: number;
  constructor(run: Run, t: TeamTrial, engine: Search) {
    this.run = run;
    this.engine = engine;
    this.t = t;
    const { cfg } = run;
    this.single = !!t.eventPhase?.single;
    this.turns = t.eventPhase?.used ?? 0;
    this.solo = cfg['fa2-lane-solo'] && Number.isFinite(run.limit);
    this.own = this.solo || cfg['plan4-scope'] === 'macro';
    this.cap = this.solo ? Math.max(1, Math.floor(run.limit / 1024)) : Infinity;
    const names = cfg['fa2-stream-sources'].split(',');
    if (this.single) {
      this.add('v2', false);
      this.add('p4', true);
      this.add('fest', false);
      return;
    }
    this.add('v2', true);
    this.add('p4', this.own);
    this.add('fest', cfg['fa2-festplan']);
    if (cfg['fa2-plan-stream'])
      for (const kind of streams)
        if (!cfg['fa2-stream-sources'] || names.includes(kind)) this.add('stream:' + kind, true);
  }
  private add(name: string, live: boolean) {
    const { run } = this;
    const lease: Lease<Shift> = { bytes: run.lease.bytes, mail: [], proofs: run.lease.proofs };
    this.slots.push({
      index: this.slots.length,
      name,
      live,
      planning: this.slots.length > 0,
      rounds: 0,
      used: 0,
      stored: 0,
      lease,
      credit: 0,
      stale: 0,
      memory: 0,
      work: 0,
    });
  }
  private receive() {
    if (this.own || this.loaded) return;
    const p = this.t.receivePlan?.();
    if (!p) return;
    this.loaded = p;
    const name = (this.ordered = identity(p));
    if (this.claimed.has(name) || (this.run.cfg['fa2-festplan-dedup'] && name === this.fest)) {
      this.run.count('p4_duplicate');
      return;
    }
    this.slots[1]!.live = true;
    this.run.stats.extra.p4_at = this.slots[0]!.work;
  }
  private stream() {
    let plan: Slot | undefined, play: Slot | undefined;
    const active = this.slots.slice(3).filter((x) => x.live);
    for (const s of active) if (s.planning && (!plan || s.rounds < plan.rounds)) plan = s;
    for (let r = 0; r < 24 && !play; r++) {
      const quota = 2 * (2 ** (r + 1) - 1);
      for (const s of active)
        if (!s.planning && s.used < quota && (!play || s.credit > play.credit)) play = s;
    }
    if (plan && play) {
      this.flip = !this.flip;
      return this.flip ? plan : play;
    }
    return plan ?? play;
  }
  private next(s: Slot) {
    if (s.index < 3) {
      this.last = s.index;
      const pick = this.stream();
      if (pick) return pick;
    }
    for (let k = 1; k <= 3; k++) {
      const target = this.slots[(this.last + k) % 3]!;
      if (target.live) return target;
    }
    return this.stream();
  }
  private *makePlan(
    slot: Slot,
    kind: string,
  ): Generator<import('../search-coordinator.ts').Checkpoint<Shift>, Plan | undefined, void> {
    const { run, t } = this,
      cfg = streamOptions(run.cfg, kind);
    const festival = kind === 'fest' || kind === 'stream:fsbf';
    const bestFirst = kind === 'stream:bf' || kind === 'stream:fsbf';
    for (let retry = 0; retry <= (kind === 'stream:b' ? 1 : 0); retry++) {
      const p = new FourSearch(run.w, cfg, {
        ...t.planning,
        lane: 12,
        deadline: run.deadline,
        stopped: t.stopped,
        limit: 4096,
        maxBytes: slot.lease.bytes,
        bestFirst: bestFirst || !!retry,
        festival,
      });
      if (retry) p.weighted = p.roomSep = false;
      p.start();
      while (p.active && !p.stopped()) {
        p.step(cfg['fa2-festplan-slice'] > 0 ? cfg['fa2-festplan-slice'] : Infinity);
        yield { stored: p.bytes, request: p.bytes + 1048576, expanded: 0, witnesses: [] };
        p.t.maxBytes = slot.lease.bytes;
      }
      run.count('planned_' + slot.name, p.expanded);
      if (p.done) return p.plan();
    }
  }
  private *execute(slot: Slot): Session {
    const { run, t } = this,
      { w, cfg } = run;
    const kind = slot.index === 1 ? (this.loaded ? 'v2' : 'p4own') : slot.index ? slot.name : cfg['fa2-plan'];
    let plan: Plan | undefined;
    let order: EventOrder | undefined;
    if (slot.index === 1 && this.loaded) order = this.loaded;
    else if (slot.index && !t.savedPlan) {
      plan = yield* this.makePlan(slot, kind);
      if (!plan?.order?.entries.length) return absent();
      const key = identity(plan.order);
      if (slot.index === 1) this.ordered = key;
      else if (slot.index === 2) {
        this.fest = key;
        if (cfg['fa2-festplan-dedup'] && key === this.ordered) return absent(true);
      } else {
        if (key === this.ordered || key === this.fest || this.claimed.has(key)) return absent(true);
        this.claimed.add(key);
      }
    }
    slot.planning = false;
    const opts = {
      ...t,
      plan: plan ?? t.plan,
      order: order ?? t.order,
      kind,
      deadline: run.deadline,
      shared: true,
      lease: slot.lease,
      onCredit: (n: number, at: number, stored: number, counters: Outcome['stats']['extra']) => {
        slot.stored = stored;
        slot.counters = counters;
        t.onCredit?.(n, at, stored, counters);
        slot.credit = Math.max(slot.credit, n);
        slot.stale = slot.work + 1024 - at;
      },
    };
    // A solo budget is measured in baton hand-offs. An engine's own
    // timeout must not allow another one to consume the very same turn.
    const byTurns = this.solo || this.single;
    const settings = byTurns
      ? { ...cfg, nodes: Number.MAX_SAFE_INTEGER }
      : slot.index === 1 && this.loaded && cfg.nodes
        ? { ...cfg, nodes: Math.max(1, cfg.nodes - (run.stats.extra.p4_at ?? 0)) }
        : cfg;
    return yield* this.engine(w, settings, byTurns ? { ...opts, maxNodes: undefined } : opts);
    function absent(duplicate = false) {
      if (duplicate) run.count('duplicate_' + slot.name);
      return new Run(w, cfg, 'fa2').end('inapplicable');
    }
  }
  private release(s: Slot) {
    s.live = false;
    s.memory = 0;
    s.lease.mail.length = 0;
    s.job?.return(new Run(this.run.w, this.run.cfg, 'fa2').end('canceled'));
    s.job = undefined;
  }
  private total() {
    return this.slots.reduce((sum, s) => sum + s.memory, 0);
  }
  private reclaim() {
    const { run } = this;
    while (this.total() > run.lease.bytes) {
      const victim = this.slots
        .filter((s) => s.live && s.memory)
        .sort((a, b) => b.stale - a.stale || b.memory - a.memory)[0];
      if (!victim) break;
      if (this.kills.length < 32)
        this.kills.push(victim.index + '@' + victim.stale + '/' + Math.trunc(victim.memory / 1048576) + 'MB');
      victim.reason = 'memory';
      this.release(victim);
      run.count('evicted_' + victim.name);
    }
  }
  private annotate(out: Outcome, slot?: Slot) {
    const { stats } = out;
    // A cutoff returns the primary result even if other slots were live.
    // Preserve its counters before releasing the suspended search.
    const primary = this.slots[this.single ? 1 : 0]!;
    if (!slot && primary.counters) Object.assign(stats.extra, primary.counters);
    const details = (stats.details ??= {});
    for (const s of this.slots) {
      if (this.single || (!s.live && !s.reason)) continue;
      const key = 'fa2_' + s.name.replace(':', '_');
      stats.extra[key + '_nodes'] = s.work;
      // When the baton stops, pending generators return with no plan.
      // Only a slot that already entered search reports a search timeout.
      const reason = s.reason ?? (s.planning ? 'inapplicable' : 'timeout');
      details[key + '_end'] =
        reason === 'solved'
          ? ''
          : reason === 'inapplicable'
            ? unavailablePlan(s.name, !!this.run.stats.extra['duplicate_' + s.name])
            : reason;
    }
    if (slot) {
      stats.extra.winner = slot.index;
      stats.extra.winner_nodes = stats.nodes;
      stats.extra.winner_stored = stats.stored;
      if (out.route) details.fa2_won = slot.name;
    }
    // Like the lane recorder, report the primary engine separately from
    // the winning configuration and total work across all time slices.
    if (this.kills.length) details.fa2_ring_kills = this.kills;
    if (this.single) {
      stats.extra.ring_revive = 1;
      stats.extra.fa2_revive_nodes = this.slots[1]!.work;
      details.fa2_revive_end = out.route ? '' : out.end;
      if (out.route) details.fa2_won = 'revive';
    }
    stats.nodes = primary.work;
    stats.stored = primary.stored;
    stats.extra.fa2_turns = this.turns;
    stats.work = this.slots.reduce((v, s) => v + s.work, 0);
    if (out.stats !== this.run.stats) Object.assign(stats.extra, this.run.stats.extra);
    stats.ms = Math.trunc(performance.now() - this.run.started);
    stats.bytes += this.total();
    return out;
  }
  *solve(): Session {
    const { run, slots } = this;
    let current: Slot | undefined = slots[this.single ? 1 : 0];
    if (this.single && !this.t.original) this.loaded = this.t.receivePlan?.();
    try {
      while (current) {
        const slot: Slot = current;
        if (run.trial.stopped?.()) return this.annotate(run.end('canceled'));
        if (performance.now() >= run.deadline || this.turns >= this.cap)
          return this.annotate(run.end('timeout'));
        const live = slots.filter((s) => s.live);
        slot.lease.bytes = run.cfg['fa2-ring']
          ? run.lease.bytes
          : Math.max(1, Math.floor(run.lease.bytes / live.length));
        const step = (slot.job ??= this.execute(slot)).next();
        slot.work = step.done ? step.value.stats.work : step.value.expanded;
        this.t.onSlot?.(slot.name, slot.work, slot.planning);
        if (!this.single && (!slot.index || !slots[0]!.live)) this.receive();
        if (step.done) {
          slot.reason = step.value.end;
          slot.counters = step.value.stats.extra;
          slot.stored = step.value.stats.stored;
          this.release(slot);
          if (step.value.route || step.value.end === 'canceled') return this.annotate(step.value, slot);
        } else {
          this.turns++;
          if (slot.planning) slot.rounds++;
          else slot.used++;
          slot.memory = step.value.stored;
          if (run.trial.lease) {
            const total = this.total();
            yield {
              expanded: slots.reduce((sum, s) => sum + s.work, 0),
              stored: total,
              request: total + step.value.request - step.value.stored,
              witnesses: step.value.witnesses,
            };
            const mail = run.lease.mail.splice(0);
            for (const j of live) if (j.lease.mail.length < 128) j.lease.mail.push(...mail);
          }
          this.reclaim();
        }
        current = this.next(slot);
        // The macro search can finish its plan after the v2 search has
        // exhausted its frontier. Park without occupying a worker. A single
        // wake-up means either a plan arrived or its producer retired.
        if (
          !current &&
          !this.single &&
          !this.own &&
          !this.loaded &&
          this.t.listen &&
          run.trial.lease &&
          this.turns < this.cap &&
          run.deadline - performance.now() > 300
        ) {
          this.receive();
          if (!this.loaded) {
            const idle = {
              stored: 0,
              request: 0,
              expanded: slots.reduce((sum, s) => sum + s.work, 0),
              witnesses: [],
              idle: true,
            };
            yield idle;
            this.receive();
          }
          if (slots[1]!.live) current = slots[1];
        }
      }
      const memory = slots.some((s) => s.reason === 'memory');
      if (
        memory &&
        run.cfg['fa2-ring'] &&
        run.cfg['fa2-ring-revive'] &&
        run.cfg['lane-revive'] &&
        slots[1]!.reason !== 'exhausted' &&
        run.deadline - performance.now() > 1000 &&
        this.turns < this.cap
      ) {
        // Only the coordinator can select a verified relay root and
        // rebind the worker's proof namespace to the reduced problem.
        if (this.t.eventPhase) {
          run.count('ring_retry');
          return this.annotate(run.end('memory'));
        }
        // Stand-alone callers have a fixed lease and no relay bank. One
        // single-plan retry is possible, with no fresh turn allocation.
        const retry: TeamTrial = {
          ...this.t,
          deadline: run.deadline,
          eventPhase: { single: true, used: this.turns },
        };
        const revived = yield* new EventRing(
          new Run(run.w, run.cfg, 'fa2', retry),
          retry,
          this.engine,
        ).solve();
        revived.stats.work += slots.reduce((sum, s) => sum + s.work, 0);
        revived.stats.nodes += slots[0]!.work;
        return revived;
      }
      return this.annotate(
        run.end(memory ? 'memory' : slots.some((s) => s.reason === 'timeout') ? 'timeout' : 'exhausted'),
      );
    } finally {
      for (const s of slots) if (s.job) this.release(s);
    }
  }
}
