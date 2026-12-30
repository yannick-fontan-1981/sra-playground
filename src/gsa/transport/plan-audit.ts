import type { World } from './world.ts';
import { ordered } from './world.ts';
import { anchored } from './known-path.ts';
import { FourSearch } from './plan-four.ts';
import {
  countOffers,
  offerAt,
  layoutKey,
  reserve,
  type Layout,
  type Proposal,
  type Priority,
} from './plan-v2.ts';
import { canonicalKey } from './run.ts';
import type { State } from '../push-step.ts';
const runKey = (s: State) => canonicalKey(ordered(s.boxes), s.player);
import type { PlanStep } from './plan-witness.ts';
import type { Resolved } from './options.ts';
import { regions } from './rooms.ts';

type Probe = {
  offers: Proposal[];
  rank: number;
  sink: boolean;
  why?: string;
  preferred: number;
  player: number;
};
function separate(a: Priority, b: Priority) {
  const i = a.findIndex((v, j) => v !== b[j]);
  return ['rem', 'regions', 'goals', 'dist'][i] ?? 'tie';
}
/** This planner can examine an edge which its own scheduler did not
 * generate. Its visited set, transpositions and callbacks are private to
 * this audit. A forced edge never becomes a proposal in a solving lane. */
class ForcedPath extends FourSearch {
  readonly roots: Layout[] = [];
  constructor(w: World, cfg: Resolved) {
    super(w, cfg, {
      lane: 12,
      onLayout: (n) => {
        if (!n.parent) this.roots.push(n);
      },
    });
    this.start();
  }
  protected override enqueue(_node: Layout) {}
  root(step: PlanStep) {
    const player = anchored(this.w, step).player;
    return this.roots.find((x) => x.player === player);
  }
  reason(n: Layout, step: PlanStep, sink: boolean, offers: Proposal[]) {
    const { from, to, remove } = step;
    if (!remove && sink && !this.keep) return 'sinkdrop';
    if (!n.boxes.includes(from)) return 'unreach';
    const { w } = this;
    const occ = w.mask(n.boxes),
      area = w.walk(n);
    const reachable = this.routes.moves(n, from, area, occ);
    const base = this.baseAt[to]!,
      earlier = offers.find((m) => m.from === from && m.remove);
    let hit = false;
    for (const x of reachable)
      if (x.to === to) {
        hit = true;
        break;
      }
    if (!hit)
      return this.weighted && remove && earlier && !this.cfg['plan4-multisink'] ? 'onesink' : 'unreach';
    if (!remove) return n.free.some((c) => this.reach[c]![to]! >= 0) ? 'beam' : 'alive';
    if (base < 0) return 'notbase';
    if (!n.free.includes(base)) return 'used';
    const before = this.stats.veto;
    const eligible = this.permitted(n, occ, area);
    if (!eligible.size) return this.stats.veto !== before ? 'veto' : 'noelig';
    if (!eligible.has(base)) return 'notlargest';
    if (earlier && earlier.to !== to && !this.cfg['plan4-multisink']) {
      const ends = Array.from(this.routes.moves(n, from, area, occ), (x) => x.to);
      if (this.weighted ? this.baseAt[earlier.to]! < base : ends.indexOf(earlier.to) < ends.lastIndexOf(to))
        return 'onesink';
    }
    if (!this.sinkOK(from, to)) return 'sep';
    if (this.matching) {
      const choices = n.boxes.map((b) => n.free.filter((i) => this.reach[i]![b]! >= 0));
      if (!reserve(choices, this.reach.length).allowed(n.boxes.indexOf(from), base)) return 'match';
    }
    return 'other';
  }
  probe(n: Layout, step: PlanStep): Probe {
    // Expanding an already observed root or a commuted step retains its advisor prefix.
    const copy: Layout = { ...n, buffer: undefined, choices: [], next: 0 };
    this.expand(copy);
    n.preferred = copy.preferred;
    const offers = Array.from({ length: countOffers(copy) }, (_, i) => offerAt(copy, i)!);
    const player = anchored(this.w, step).player;
    const rank = offers.findIndex(
      (m) => m.from === step.from && m.to === step.to && m.remove === step.remove && m.player === player,
    );
    const sink = offers.some((m) => m.remove);
    return {
      offers,
      player,
      rank,
      sink,
      preferred: copy.preferred,
      why: rank < 0 ? this.reason(n, step, sink, offers) : undefined,
    };
  }
  force(n: Layout, step: PlanStep, probe: Probe) {
    const { w } = this;
    const { from, to, remove } = step;
    const player = probe.player;
    const base = this.baseAt[to]!;
    if (remove && base < 0) return { error: 'deletion on a non-base cell' };
    const boxes = remove ? n.boxes.filter((b) => b !== from) : n.boxes.map((b) => (b === from ? to : b));
    const free = remove ? n.free.filter((i) => i !== base) : n.free;
    const id = layoutKey({ boxes, player }, free);
    if (this.visited.has(id)) return { error: 'duplicate state' };
    const key =
      probe.offers[probe.rank]?.key ??
      this.priority(
        boxes.length,
        regions(w, w.mask(boxes)),
        boxes.filter((b) => w.goal[b]).length,
        boxes.reduce((s, b) => s + this.dist[b]!, 0),
      );
    const via = { from, to, remove, player, key };
    const filtered = this.reject(n, via);
    const next: Layout = {
      boxes,
      player,
      free,
      id: this.visited.size,
      parent: n,
      via,
      weight: 0,
      preferred: 0,
      next: 0,
      choices: [],
      key,
      past: key,
    };
    this.visited.add(id);
    if (ordered(boxes).join(',') !== step.boxes.join(',')) return { error: 'box set mismatch' };
    return { next, id, filtered };
  }
}

/** The first later operation on this very load must be the same removal.
 * As a result, removing it now can only free intervening space. */
export function commute(path: PlanStep[], k: number, offers: Proposal[]) {
  for (const offer of offers) {
    if (!offer.remove) continue;
    const { from, to, player } = offer;
    const pos = path.findIndex((s, i) => i >= k && s.from === from);
    if (pos < k || !path[pos]!.remove || path[pos]!.to !== to) continue;
    const without = (s: PlanStep) => ({ ...s, boxes: s.boxes.filter((p) => p !== from) });
    const first = { ...without(path[k - 1]!), index: path[pos]!.index, player, from, to, remove: true };
    return [...path.slice(0, k), first, ...path.slice(k, pos).map(without), ...path.slice(pos + 1)];
  }
}
interface Row {
  k: number;
  del: boolean;
  gen: boolean;
  why?: string;
  rank: number;
  n: number;
  w: number;
  cumw: number;
  commuted?: boolean;
  sep?: string;
  in_tree: boolean;
}
export interface PlanReplay {
  level: string;
  fest: boolean;
  steps: number;
  search: number;
  search_expanded: number;
  search_done_at: number;
  first_miss: number;
  first_out: number;
  stop?: string;
  path: Row[];
}
export function checkPlan(w: World, cfg: Resolved, steps: PlanStep[], stopped?: () => boolean) {
  if (steps.length < 2) throw Error('Plan audit requires a root and at least one edge');
  const audit = new ForcedPath(w, cfg);
  const cap = cfg['plan4-replay-search'];
  const record: PlanReplay = {
    level: cfg['plan4-replay-name'],
    fest: audit.weighted,
    steps: steps.length - 1,
    search: cap,
    search_expanded: 0,
    search_done_at: -1,
    first_miss: -1,
    first_out: -1,
    path: [],
  };
  const filters: number[] = [],
    matched: number[] = [];
  const summary = {
    filtered: filters,
    matched,
    pulls: 0,
    removals: 0,
    premature: 0,
    missed: 0,
    atStart: false,
  };
  const seen = cap > 0 ? new Map<string, number>() : undefined;
  if (seen) {
    const probe = new FourSearch(
      w,
      { ...cfg, 'plan4-exp': cap },
      { lane: 12, stopped, onLayout: (n) => seen.set(layoutKey(n, n.free), n.id) },
    ).step();
    record.search_expanded = probe.expanded;
    if (probe.done) record.search_done_at = probe.expanded;
  }
  let path = steps,
    n = audit.root(path[0]!),
    cost = 0;
  if (!n) {
    record.stop = 'root-missing';
    return { record, summary };
  }
  for (let k = 1; k < path.length; k++) {
    if (stopped?.()) {
      record.stop = 'canceled';
      break;
    }
    let step = path[k]!,
      probe = audit.probe(n, step);
    const reordered =
      probe.rank < 0 && probe.sink && cfg['plan4-replay-commute']
        ? commute(path, k, probe.offers)
        : undefined;
    if (reordered) {
      path = reordered;
      step = path[k]!;
      probe = audit.probe(n, step);
    }
    const { rank, offers, preferred, sink, why } = probe;
    const favored = rank >= 0 && rank < preferred;
    if (!favored) cost++;
    if (step.remove) {
      summary.removals++;
      if (!sink) summary.missed++;
    } else {
      summary.pulls++;
      if (sink) summary.premature++;
    }
    if (rank < 0 && record.first_miss < 0) record.first_miss = k;
    const row: Row = {
      k,
      del: step.remove,
      gen: rank >= 0,
      why,
      rank,
      n: offers.length,
      w: Number(!favored),
      cumw: cost,
      in_tree: false,
    };
    if (reordered) row.commuted = true;
    if (rank > 0)
      row.sep =
        (audit.weighted && !favored && preferred ? 'adv:' : '') + separate(offers[rank]!.key, offers[0]!.key);
    record.path.push(row);
    const next = audit.force(n, step, probe);
    if (!next.next) {
      record.stop = 'k' + k + ' ' + next.error;
      break;
    }
    if (next.filtered) filters.push(k);
    n = next.next;
    if (seen) {
      const at = seen.get(next.id!);
      if (at !== undefined) {
        row.in_tree = true;
        matched.push(at);
      } else if (record.first_out < 0) record.first_out = k;
    }
  }
  summary.atStart = audit.complete(n);
  return { record, summary };
}

export function checkTree(w: World, cfg: Resolved, rows: PlanStep[], stopped?: () => boolean) {
  const audit = new ForcedPath(w, cfg);
  const tree: (Layout | undefined)[] = [];
  const counts = { pulls: 0, dels: 0, missing: {} as Record<string, number> };
  const miss = (key: string) => {
    counts.missing[key] = (counts.missing[key] ?? 0) + 1;
  };
  for (const step of rows) {
    if (stopped?.()) break;
    if (step.from < 0) {
      tree.push(audit.root(step));
      continue;
    }
    const n = tree[step.parent!];
    if (!n) {
      tree.push(undefined);
      miss('orphan');
      continue;
    }
    const probe = audit.probe(n, step);
    if (step.remove) counts.dels++;
    else counts.pulls++;
    if (probe.rank < 0) miss((step.remove ? 'D:' : 'P:') + probe.why);
    const next = audit.force(n, step, probe);
    if (!next.next) miss('dup');
    tree.push(next.next);
  }
  return counts;
}

export function compareCells(w: World, cfg: Resolved, rows: PlanStep[], stopped?: () => boolean) {
  const known = new Set<string>();
  const bins = new Map<string, { nb: number; rg: number; gl: number; fest: number; ours: number }>();
  function mark(nb: number, rg: number, gl: number, ours: boolean) {
    const key = [nb, rg, gl].join(',');
    const bin = bins.get(key) ?? { nb, rg, gl, fest: 0, ours: 0 };
    if (ours) bin.ours++;
    else bin.fest++;
    bins.set(key, bin);
  }
  let count = 0,
    hit = 0;
  for (const step of rows)
    if (step.from >= 0) {
      mark(
        step.boxes.length,
        regions(w, w.mask(step.boxes)),
        step.boxes.filter((p) => w.goal[p]).length,
        false,
      );
      known.add(runKey(anchored(w, step)));
      count++;
    }
  const q = new FourSearch(
    w,
    { ...cfg, 'plan4-exp': Math.max(1, count) },
    {
      lane: 12,
      stopped,
      onLayout: (n) => {
        mark(n.key[0], n.key[1], n.key[2], true);
        if (known.has(runKey(n))) hit++;
      },
    },
  );
  q.start();
  const overlap = [10, 4, 2, 1].map((divisor) => {
    const at = Math.floor(count / divisor);
    q.step(Math.max(0, at - q.expanded));
    return [at, hit];
  });
  return { overlap, count, nodes: q.visited.size, cells: [...bins.values()] };
}
