import { Walk, type World } from './world.ts';
import { BaseSearch, v2, type BaseOptions, type Layout, type Proposal } from './plan-v2.ts';
import { EventOrder, type Plan } from './placement.ts';
import { SinkComponents } from './sink-components.ts';
import { Geometry } from './geometry.ts';
import { Rooms, regions } from './rooms.ts';
import { compare } from './ordering.ts';
import { relaxedDistances } from './distances.ts';
import { expandedBarrier } from './corrals.ts';
import { pullFreeze } from './bottlenecks.ts';
import type { Resolved } from './options.ts';

export interface FourOptions extends BaseOptions {
  inspect?: (planner: FourSearch, plan: Plan) => void;
  festival?: boolean;
  alternative?: boolean;
  bestFirst?: boolean;
  fallback?: boolean;
  pending?: (s: FourSearch) => void;
}
function sort(a: Proposal, b: Proposal) {
  return compare(a.key, b.key);
}

export class FourSearch extends BaseSearch {
  readonly groups: SinkComponents;
  readonly rooms: Rooms;
  readonly geometry: Geometry;
  readonly goalDist: Int32Array;
  keep: number;
  roomSep: boolean;
  constructor(w: World, cfg: Resolved, t: FourOptions = {}) {
    super(w, cfg, t, true);
    this.groups = new SinkComponents(w);
    this.rooms = t.rooms ?? new Rooms(w);
    this.geometry = new Geometry(w);
    this.goalDist = relaxedDistances(w, w.goals, true);
    const scope = cfg['plan4-scope'];
    const enabled = scope === 'macro' ? (t.lane ?? 1) === 1 : scope === 'fa2' ? t.lane === 12 : true;
    this.weighted = !!(t.festival || t.alternative || (enabled && cfg['plan4-festsink'] > 0));
    this.roomSep = !!(t.festival || t.alternative || (enabled && cfg['plan4-roomsep']));
    this.single = !!(cfg['plan4-bf'] || t.bestFirst);
    this.keep = t.alternative ? 1 : enabled ? cfg['plan4-keep-parks'] : 0;
  }
  protected override permitted(n: Layout, occ: Uint8Array, area: Walk) {
    if (this.cfg['plan4-nogate']) return new Set(n.free);
    const eligible = this.groups.largest(
      n.free.map((i) => this.w.start.boxes[i]!),
      occ,
    );
    this.t.planLog?.gate(this, n, eligible, area);
    if (eligible.some((p) => !area.has(p))) {
      this.count('veto');
      return new Set<number>();
    }
    return new Set(eligible.map((p) => this.baseAt[p]!));
  }
  protected override sinkOK(from: number, to: number) {
    const { w, cfg, rooms } = this;
    if (cfg['plan4-nogate']) return true;
    if (cfg['plan4-sep'] > 0 && from !== to && rooms.distance(from, to) >= cfg['plan4-sep']) return true;
    let a = rooms.labels[from]!,
      b = rooms.labels[to]!;
    if (this.roomSep) {
      a = Math.max(-1, a);
      b = Math.max(-1, b);
    }
    if (a >= 0 && b >= 0) return a !== b;
    if (a === b) return false;
    if (this.roomSep) {
      const [r, c] = a >= 0 ? [a, to] : [b, from];
      for (let d = 0; d < w.degree; d++) if (rooms.labels[w.next(c!, d)] === r) return false;
    }
    if (w.stride) {
      const x = w.labels[from]!,
        y = w.labels[to]!;
      return x % w.stride !== y % w.stride && Math.floor(x / w.stride) !== Math.floor(y / w.stride);
    }
    // On a port graph, aligned sites lie on one repeated port.
    for (let d = 0; d < w.degree; d++) {
      let x = from;
      for (let i = 0; i < w.cells.length; i++) {
        x = w.next(x, d);
        if (x === to) return false;
        if (x < 0 || x === from) break;
      }
    }
    return true;
  }
  private favor(list: Proposal[], n: Layout, m?: Proposal) {
    if (!m) return;
    const i = list.indexOf(m);
    if (i < n.preferred) return;
    list.splice(i, 1);
    list.splice(n.preferred++, 0, m);
  }
  private select(list: Proposal[], n: Layout, occ: Uint8Array, sink: boolean) {
    const { w, dist, rooms } = this;
    let best: Proposal | undefined,
      rank: number[] = [];
    for (const m of list) {
      const { from, to } = m;
      let r = m.key[1];
      if (sink) {
        if (!w.goal[from]) return m;
        occ[from] = 0;
        occ[to] = 1;
        r = regions(w, occ);
        occ[to] = 0;
        occ[from] = 1;
      } else if (!w.goal[from] || r > n.key[1] || dist[to]! <= dist[from]!) continue;
      const trial = [r, -rooms.distance(from, to)];
      if (!best || compare(trial, rank) < 0) {
        best = m;
        rank = trial;
      }
    }
    return best;
  }
  private access(n: Layout, m: Proposal, area: Walk, occ: Uint8Array) {
    const { w } = this;
    const next = occ.slice();
    next[m.from] = 0;
    next[m.to] = 1;
    const scan = new Walk(w).visit(m.player, next);
    for (const b of n.boxes)
      if (b !== m.from)
        for (let d = 0; d < w.degree; d++) {
          const x = w.next(b, d),
            y = w.next(x, d);
          if (y >= 0 && !next[y] && !area.has(x) && scan.has(x)) return true;
        }
    return false;
  }
  protected override order(n: Layout, remove: Proposal[], park: Proposal[], area: Walk, occ: Uint8Array) {
    if (remove.length) {
      this.count('sink_nodes');
      const choice = this.weighted ? this.select(remove, n, occ, true) : undefined;
      remove.sort(sort);
      this.favor(remove, n, choice);
      n.choices = remove;
      if (!this.keep) return;
      if (this.keep === 1 && this.weighted) n.preferred = Math.min(255, remove.length);
    } else this.count('park_nodes');
    park.sort(sort);
    if (!remove.length && this.weighted) {
      this.favor(park, n, this.select(park, n, occ, false));
      if (this.cfg['plan4-conn-adv'])
        this.favor(
          park,
          n,
          park.find((x, i) => i >= n.preferred && x.key[1] < n.key[1]),
        );
      if (this.cfg['plan4-explorer'])
        this.favor(
          park,
          n,
          park.find((x, i) => i >= n.preferred && this.access(n, x, area, occ)),
        );
    }
    if (this.beam > 0 && park.length > this.beam) park.length = this.beam;
    n.choices = remove.length ? remove.concat(park) : park;
    if (remove.length && this.keep === 3) {
      const rest = n.choices.splice(n.preferred);
      rest.sort((a, b) => compare(a.key.slice(1), b.key.slice(1)));
      n.choices = n.choices.concat(rest);
    }
  }
  protected override reject(n: Layout, m: Proposal) {
    const { cfg, w, geometry } = this;
    if (!cfg['plan4-revplay'] && !cfg['plan4-pulldead']) return false;
    const occ = w.mask(n.boxes);
    occ[m.from] = 0;
    if (!m.remove) occ[m.to] = 1;
    if (!m.remove && cfg['plan4-pulldead']) {
      const safe = w.mask(n.free.map((c) => w.start.boxes[c]!));
      const dist = Int32Array.from(w.live, (_, x) => (n.free.some((c) => this.reach[c]![x]! >= 0) ? 0 : -1));
      const dead = (b: number) => !!occ[b] && pullFreeze(geometry, occ, dist, b, safe, true);
      if (dead(m.to) || w.opposite.some((_, i) => dead(w.next(m.to, i)))) {
        this.count('dead_reject');
        return true;
      }
    }
    if (cfg['plan4-revplay'] && m.key[0] && regions(w, occ) > 1) {
      const corral = expandedBarrier(geometry, occ, new Walk(w).visit(m.player, occ), this.goalDist);
      if (corral && (m.remove || !corral.includes(m.to))) {
        this.count('reverse_reject');
        return true;
      }
    }
    return false;
  }
  override plan(best = this.best) {
    const out = super.plan(best),
      fp = out?.order;
    if (out && fp && fp.mode === 1) {
      const head = fp.entries.slice(0, fp.initial);
      head.sort((a, b) => Number(a.until >= 0) - Number(b.until >= 0) || b.to - a.to);
      out.order = new EventOrder([...head, ...fp.entries.slice(fp.initial)], fp.initial);
    }
    if (out) (this.t as FourOptions).inspect?.(this, out);
    return out;
  }
}
export function four(w: World, cfg: Resolved, t: FourOptions = {}): Plan | undefined {
  const fallback = t.fallback ?? (cfg['plan-v2'] ? cfg['plan4-fallback'] : !cfg['plan4-macro-own']);
  const start = performance.now();
  const options = fallback && t.deadline ? { ...t, deadline: start + 0.8 * (t.deadline - start) } : t;
  const main = new FourSearch(w, cfg, options);
  const plan = main.step().plan();
  if (plan?.complete || t.stopped?.()) return plan;
  if (cfg['plan4-bf-retry']) {
    const retry = new FourSearch(w, cfg, options);
    retry.single = true;
    retry.weighted = retry.roomSep = false;
    const other = retry.step().plan();
    if (other?.complete) return other;
  }
  if (fallback && performance.now() < (t.deadline ?? Infinity))
    return v2(w, cfg, { ...t, limit: 4096, beam: cfg['plan3-beam'] }) ?? plan;
  return plan;
}
export function anytime(w: World, cfg: Resolved, t: FourOptions = {}) {
  const planner = new FourSearch(w, cfg, { ...t });
  planner.start();
  const initial = cfg['plan4-init-exp'];
  planner.step(initial > 0 ? Math.max(0, initial - planner.expanded) : Infinity);
  if (planner.done) return planner.plan();
  if (planner.active && !t.stopped?.()) t.pending?.(planner);
}
