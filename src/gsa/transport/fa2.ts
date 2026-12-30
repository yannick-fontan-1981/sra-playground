import { EventRing, streamOptions, streams, unavailablePlan, type TeamTrial } from './event-ring.ts';
import type { World } from './world.ts';
import type { Resolved } from './options.ts';
import { Run, canonicalKey, type Metrics, type Session, type Trial } from './run.ts';
import { LexQueue, compare } from './ordering.ts';
import { RouteStore } from './route-store.ts';
import { replaced } from './routes.ts';
import { EventOrder, Plan, type SavedPlan } from './placement.ts';
import { EventPolicy, type EventRank, type Edge, type Branch } from './event-policy.ts';
import { basic } from './plan-basic.ts';
import { v2 } from './plan-v2.ts';
import { four, type FourOptions } from './plan-four.ts';

export interface EventTrial extends Trial {
  order?: EventOrder;
  plan?: Plan;
  savedPlan?: SavedPlan;
  kind?: string;
  planning?: FourOptions;
  planCap?: number;
  shared?: boolean;
  onCredit?: (best: number, improved: number, stored: number, counters: Metrics['extra']) => void;
  onBranch?: (id: number, node: Branch, moves: Edge[]) => void;
  onEdge?: (id: number, edge: Edge) => void;
}
type Head = Branch & {
  id: number;
  best: EventRank;
  weight: number;
  list: Edge[];
  next: number;
  offset: number;
  total: number;
};
class Cells {
  readonly list: { rank: number[]; q: LexQueue<Head> }[] = [];
  readonly byName = new Map<string, number>();
  best = -1;
  rr = 0;
  add(node: Head) {
    const rank = [node.best[0], node.best[1], node.best[3]],
      k = rank.join(',');
    let i = this.byName.get(k);
    if (i === undefined) {
      i = this.list.length;
      this.byName.set(k, i);
      this.list.push({ rank, q: new LexQueue() });
    }
    const m = node.list[node.next]!;
    this.list[i]!.q.push(node, [node.weight + Number(!m.votes), ...m.score, node.id]);
    if (this.best < 0 || compare(rank, this.list[this.best]!.rank) < 0) this.best = i;
  }
  take(turn: number) {
    if (!(turn % 2)) {
      if (this.best >= 0 && !this.list[this.best]!.q.size) {
        this.best = -1;
        for (const [i, c] of this.list.entries())
          if (c.q.size && (this.best < 0 || compare(c.rank, this.list[this.best]!.rank) < 0)) this.best = i;
      }
      if (this.best >= 0) return this.list[this.best]!.q.pop();
    }
    for (let k = 0; k < this.list.length; k++) {
      const i = (this.rr + k) % this.list.length,
        q = this.list[i]!.q;
      if (q.size) {
        this.rr = i + 1;
        return q.pop();
      }
    }
  }
}
export function eventPlan(run: Run, t: EventTrial) {
  const { w, cfg } = run,
    kind = t.kind ?? cfg['fa2-plan'];
  if (t.order || t.savedPlan) {
    const plan = new Plan(w, []);
    plan.order = t.order ?? EventOrder.read(w, t.savedPlan!);
    return plan;
  }
  if (t.plan) return t.plan;
  const duration = run.deadline - run.started;
  const ms = cfg.nodes ? Infinity : cfg.plan4 ? duration * cfg['plan4-frac'] : Math.min(1000, duration / 10);
  const opts: FourOptions = {
    deadline: run.started + Math.min(ms, t.planCap ?? Infinity),
    limit: cfg['fa2-plan-exp'],
    lane: 12,
    maxBytes: run.lease.bytes,
    stopped: t.stopped,
    ignoreGoals: kind === 'v2ng',
    fallback: cfg['plan4-fallback'],
    ...t.planning,
  };
  if (kind === 'old') {
    const plan = cfg['plan-v2'] ? (cfg.plan4 ? four(w, cfg, opts) : v2(w, cfg, opts)) : basic(w, cfg, opts);
    if (plan) plan.order = plan.events();
    return plan;
  }
  if (streams.some((n) => kind === 'stream:' + n)) {
    const next = streamOptions(cfg, kind);
    const plan = four(
      w,
      { ...next, 'plan4-bf-retry': kind === 'stream:b' },
      {
        ...opts,
        festival: kind === 'stream:fsbf',
        bestFirst: kind !== 'stream:b',
        fallback: false,
        deadline: run.deadline,
      },
    );
    return plan?.complete ? plan : undefined;
  }
  if (kind === 'p4own' || kind === 'fest') {
    const plan = four(w, cfg, {
      ...opts,
      festival: kind === 'fest',
      fallback: false,
      deadline: run.deadline,
    });
    return plan?.complete ? plan : undefined;
  }
  return cfg.plan4 ? four(w, cfg, opts) : v2(w, cfg, opts);
}
export function* eventSearch(w: World, cfg: Resolved, t: EventTrial = {}): Session {
  const run = new Run(w, cfg, 'fa2', t),
    s = run.stats;
  if (w.solved(w.start.boxes)) return run.win([]);
  const kind = t.kind ?? cfg['fa2-plan'];
  const plan = eventPlan(run, t);
  if (!plan && (kind === 'fest' || kind === 'p4own' || kind.startsWith('stream:')))
    return run.inapplicable(unavailablePlan(kind));
  if (plan?.order) {
    const { entries, initial, parks } = plan.order;
    plan.order = new EventOrder(entries, initial);
    plan.order.parks = parks;
    plan.order.sites = w.mask(entries.map((e) => e.to));
    if (cfg['fa2-debug'])
      t.log?.(`fa2 ${kind} events ${entries.length} initial ${initial} parks ${parks.length}`);
    s.extra.plan_events = entries.length;
    s.extra.plan_expanded = plan.expanded;
    s.extra.plan_phases = plan.phases.length;
    s.extra.plan_complete = Number(plan.complete);
  }
  const observe = t.observer?.events(run);
  const policy = new EventPolicy(run, plan),
    { dist } = policy;
  if (w.start.boxes.some((b) => dist[b]! < 0)) return run.end('unreachable');
  const voteField = 3;
  const data = new RouteStore(w, dist, false, 1),
    seenDead = new Set<string>(),
    cells = new Cells();
  const win = cfg['fa2-edge-win'];
  let retained = 0,
    active = 0,
    top = -1;
  const bytes = () =>
    data.bytes +
    seenDead.size * 112 +
    retained * 292 +
    active * 368 +
    cells.list.length * 256 +
    policy.checks.local.bytes +
    policy.hot.bytes +
    policy.routes.bytes +
    policy.checks.zones.bytes +
    w.size * 512;
  function expose(node: Head, offset = 0, seen?: Uint8Array) {
    retained -= node.list.length;
    const moves = policy.expand(node, offset > 0, seen);
    t.onBranch?.(node.id, node, moves);
    node.list = win > 0 ? moves.slice(offset, offset + win + 1) : moves;
    node.total = moves.length;
    node.offset = offset;
    node.next = 0;
    retained += node.list.length;
    if (offset) run.count('refills');
  }
  function push(id: number, rank: EventRank, parent?: Head, via?: Edge, seen?: Uint8Array) {
    const state = data.state(id);
    const best = parent && compare(parent.best, rank) < 0 ? parent.best : rank;
    const head: Head = {
      state,
      id,
      rank,
      best,
      weight: (parent?.weight ?? 0) + Number(!!via && !via.votes),
      list: [],
      next: 0,
      total: 0,
      offset: 0,
    };
    expose(head, 0, seen);
    if (!head.total) return;
    const m = head.list[0]!;
    if (m.solved) {
      const votes = [m.votes & 127];
      for (let i = id; data.parent(i) >= 0; i = data.parent(i)) votes.push(data.get(i, voteField));
      run.pathVotes(votes);
      const n = data.store(id, replaced(state.boxes, m.index, m.to), m, false);
      run.step(0, w.goals.length);
      return run.win(n >= 0 ? data.transfers(n) : [...data.transfers(id), ...m.via]);
    }
    if (-rank[0] > top) {
      top = -rank[0];
      if (cfg['fa2-debug']) t.log?.(`fa2 ${kind} improved at ${s.nodes} packed ${top}`);
      s.extra.improved_at = s.nodes;
      if (!cfg['no-meet']) run.offer(false, data.key(id), data.transfers(id), true);
    }
    active++;
    cells.add(head);
  }
  try {
    const initial = { boxes: w.start.boxes, player: w.walk(w.start).anchor };
    const solved = push(data.addRoot(initial), policy.root(initial));
    if (solved) return solved;
    let lastCheck = 0;
    for (;;) {
      const stop = run.stop();
      if (stop) return run.end(stop);
      if (!t.shared && run.due(128)) {
        const halt = yield* run.checkpoint(bytes(), 1048576);
        if (halt) return run.end(halt);
        for (const key of run.inbox(false).keys()) {
          const [list, player] = key.split('/');
          if (!list || !player) continue;
          const boxes = list.split(',').map(Number);
          if (boxes.length !== w.goals.length || boxes.some((b) => !(dist[b]! >= 0))) continue;
          const id = data.find(boxes, Number(player));
          if (id >= 0) {
            const joined = run.meet(false, key, () => data.transfers(id));
            if (joined) return joined;
          }
        }
      }
      if (++lastCheck === 2048) {
        lastCheck = 0;
        const halt = run.stop(true);
        if (halt) return run.end(halt);
        if (run.bytes(bytes())) return run.end('memory');
      }
      const n = cells.take(s.nodes);
      if (!n) return run.end('exhausted');
      if (win > 0 && n.next === n.list.length - 1 && n.offset + n.list.length < n.total)
        expose(n, n.offset + n.next);
      const m = n.list[n.next++];
      if (n.next < n.list.length) cells.add(n);
      else {
        retained -= n.list.length;
        active--;
      }
      if (!m) continue;
      t.onEdge?.(n.id, m);
      const boxes = replaced(n.state.boxes, m.index, m.to),
        key = canonicalKey(boxes, m.anchor);
      if (seenDead.has(key) || data.find(boxes, m.anchor) >= 0) {
        run.count('duplicates');
        continue;
      }
      if (policy.dead(n.state, m)) {
        run.count('late_dead');
        seenDead.add(key);
        continue;
      }
      const state = { boxes, player: m.anchor };
      const h = boxes.reduce((a, x) => a + dist[x]!, 0);
      run.step(h, -m.score[0], state);
      if (t.shared && !(s.work % 1024)) {
        s.extra.pair_table_tried = policy.checks.local.pairsTried;
        s.extra.pair_table_dead = policy.checks.local.pairsDead;
        t.onCredit?.(top, s.extra.improved_at ?? 0, data.count, s.extra);
        const halt = yield* run.checkpoint(bytes(), 1048576);
        if (halt) return run.end(halt);
      }
      const id = data.store(n.id, boxes, m, false);
      if (id < 0) continue;
      // Seven votes share the edge byte with its cost classification.
      data.set(id, voteField, m.votes & 127);
      const replayed = observe?.note(id, state, h, () => data.transfers(id));
      if (run.inbox(false).size) {
        const joined = run.meet(false, key, () => data.transfers(id));
        if (joined) return joined;
      }
      const result = push(id, m.score, n, m, replayed && observe?.replayFootprint(data, replayed));
      if (result) return result;
    }
  } finally {
    s.bytes = bytes();
    s.stored = data.count;
    s.extra.cells = cells.list.length;
    s.extra.pair_table_tried = policy.checks.local.pairsTried;
    s.extra.pair_table_dead = policy.checks.local.pairsDead;
    s.extra.max_prefix = top;
    if (cfg['fa2-debug'])
      t.log?.(
        `fa2 ${kind} nodes ${s.nodes} cells ${s.extra.cells} duplicates ${s.extra.duplicates ?? 0} late dead ${s.extra.late_dead ?? 0} advisor dead ${s.extra.advisor_dead ?? 0} packed ${top}`,
      );
  }
}
export function fa2(w: World, cfg: Resolved, t: TeamTrial = {}) {
  if (cfg['fa2-lane-any'] && (cfg.strategy === 'all' || cfg['fa2-lane-solo']))
    return new EventRing(new Run(w, { ...cfg, 'fa2-wide': true }, 'fa2', t), t, eventSearch).solve();
  return eventSearch(w, cfg, t);
}
