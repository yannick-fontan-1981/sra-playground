import { branchRegions } from './articulation.ts';
import type { State } from '../push-step.ts';
import { RowReach, type Region } from './row-reach.ts';
import type { World } from './world.ts';
import type { Run } from './run.ts';
import { Routes, replaced, type RouteEnd } from './routes.ts';
import { forwardAssignment, relaxedDistances } from './distances.ts';
import { Rooms, Hotspots, regions } from './rooms.ts';
import { EventZones } from './event-zones.ts';
import { Hall } from './hall.ts';
import { inward } from './packing.ts';
import { Checks, reasons } from './checks.ts';
import { Geometry } from './geometry.ts';
import { compare } from './ordering.ts';
import type { Plan } from './placement.ts';

export type EventRank = [number, number, number, number, number, number];
export type Edge = RouteEnd & {
  score: EventRank;
  index: number;
  explores: boolean;
  checked: boolean;
  solved: boolean;
  votes: number;
};
export type Branch = { rank: EventRank; state: State };
const clamp = (v: number, cap = 255) => Math.min(cap, Math.max(0, v));

export class EventPolicy {
  readonly run: Run;
  readonly w: World;
  readonly plan?: Plan;
  readonly zones?: EventZones;
  readonly hall?: Hall;
  readonly rooms: Rooms;
  readonly prices: ReturnType<typeof forwardAssignment>;
  readonly checks: Checks;
  readonly hot: Hotspots;
  readonly routes: Routes;
  readonly dist: Int32Array;
  private readonly reverse = new Map<number, Int32Array>();
  constructor(run: Run, plan?: Plan) {
    this.run = run;
    const { w, cfg } = run;
    this.w = w;
    this.plan = plan;
    this.rooms = new Rooms(w);
    this.prices = forwardAssignment(w, w.goals, cfg['exact-reach']);
    this.dist = this.prices.nearest;
    this.hot = new Hotspots(
      w,
      false,
      cfg['hot-sides'],
      cfg['fa2-goalhot'],
      cfg['hot-sides'] ? undefined : this.prices.maps,
    );
    this.checks = new Checks(
      new Geometry(w),
      this.dist,
      cfg,
      run.lease.proofs,
      false,
      cfg['fa2-dz'],
      run.trial.local,
    );
    this.routes = new Routes(w);
    if (plan?.order) {
      this.zones = new EventZones(w, plan.order, cfg['fa2-ooptail']);
      if (cfg['fa2-hall'] || cfg['fa2-hall-diag']) this.hall = new Hall(w, plan.order.entries, cfg);
    }
  }
  private reversible(b: number, t: number) {
    let map = this.reverse.get(t);
    if (!map) {
      map = relaxedDistances(this.w, [t], false);
      this.reverse.set(t, map);
    }
    return map[b]! >= 0;
  }
  private mobility(boxes: number[], walk: Region) {
    const { w } = this;
    if (this.run.cfg['fa2-lastkey'] === 'dist') return boxes.reduce((n, b) => n + this.dist[b]!, 0);
    if (walk instanceof RowReach) return walk.occupiedSides();
    let count = 0;
    for (const p of boxes) for (let d = 0; d < w.degree; d++) if (walk.has(w.back(p, d))) count++;
    return count;
  }
  private score(
    boxes: number[],
    occ: Uint8Array,
    walk: Region,
    hot: number,
    gated?: ReturnType<Hall['parent']>,
    i = -1,
    fragments?: number,
    conn?: number,
  ): EventRank {
    const {
      w,
      run: { cfg },
      zones,
      plan,
    } = this;
    const packed = plan?.order?.count(occ) ?? boxes.filter((b) => w.goal[b]).length;
    const outside = zones?.count(boxes, packed) ?? 0;
    const adjusted = gated?.(boxes, packed, i, walk.anchor) ?? packed;
    if (adjusted !== packed) this.run.count('hall_adjusted');
    const wide = cfg['fa2-wide'] || cfg.plan4;
    const credited = cfg['fa2-hall'] ? adjusted : packed;
    const connected = cfg['fa2-rooms'] ? (fragments ?? this.rooms.score(occ, true, true)) : 0;
    return [
      -clamp(credited, wide ? 4095 : 255),
      clamp(conn ?? regions(w, occ)),
      clamp(connected),
      clamp(outside),
      clamp(hot),
      cfg['fa2-dist'] ? -clamp(this.mobility(boxes, walk), wide ? 1048575 : 16777215) : 0,
    ];
  }
  root(state: State, replay = false) {
    const { boxes, player } = state;
    const rank = this.score(
      boxes,
      this.w.mask(boxes),
      this.w.walk(state),
      this.hot.counts(boxes).filter((n) => n > 0).length,
      replay ? undefined : this.hall?.parent(boxes, player),
    );
    if (replay && this.run.cfg['fa2-dist'])
      rank[5] = -clamp(
        boxes.reduce((d, p) => d + this.dist[p]!, 0),
        this.run.cfg['fa2-wide'] || this.run.cfg.plan4 ? 1048575 : 16777215,
      );
    return rank;
  }
  // Only currently unreachable, empty stance sites can be new access
  // for a stationary load. Its opposite port can become free or occupied
  // in the child, so keep that check on the child mask.
  private openings(boxes: number[], before: Region, occupied: Uint8Array) {
    const { w } = this;
    const candidates: number[] = [];
    for (const p of boxes)
      for (let d = 0; d < w.degree; d++) {
        const q = w.next(p, d);
        if (q < 0 || occupied[q] || before.has(q)) continue;
        const to = w.back(p, d);
        if (to >= 0) candidates.push(p, q, to);
      }
    return (from: number, area: Region, occ: Uint8Array) => {
      for (let i = 0; i < candidates.length; i += 3) {
        if (from !== candidates[i] && !occ[candidates[i + 2]!] && area.has(candidates[i + 1]!)) return true;
      }
      return false;
    };
  }
  dead(parent: State, m: Edge) {
    const state = { boxes: replaced(parent.boxes, m.index, m.to), player: m.player };
    return this.checks.deferred(state, m);
  }
  expand(branch: Branch, refill = false, seen?: Uint8Array) {
    const { rank, state } = branch,
      { w, run, checks, dist } = this,
      { cfg } = run;
    const { boxes, player } = state;
    if (!this.prices.feasible(boxes)) {
      run.count('infeasible');
      return [];
    }
    const occ = w.mask(boxes),
      area = w.walk(state);
    if (seen) area.exclude(seen);
    const counts = this.hot.counts(boxes);
    const opens = cfg['fa2-explorer'] ? this.openings(boxes, area, occ) : undefined;
    const child = boxes.slice();
    const missing = boxes.reduce((n, b) => n + 1 - w.goal[b]!, 0);
    const changed = this.run.cfg['fa2-rooms'] ? this.rooms.changing(occ, true) : undefined;
    const nextRegions = branchRegions(w);
    const gate = this.hall?.parent(boxes, player);
    const barrier = cfg['fa2-corral'] ? inward(w, occ, area, (p) => dist[p]! >= 0) : undefined;
    const opener = cfg['fa2-opener'] ? (this.zones?.next(occ) ?? -1) : -1;
    const candidates: Edge[] = [];
    for (const [index, from] of boxes.entries()) {
      if (barrier && !barrier.includes(from)) continue;
      for (const end of this.routes.enumerate(state, from, false, dist, area, occ)) {
        const { to, dir, side, via, walk, anchor, player } = end;
        if (cfg['fa2-noreturn'] && from === to) continue;
        child[index] = to;
        const reason = checks.forward(child, end, false, undefined, this.plan?.required);
        if (reason) {
          run.count(reasons[reason]!);
          continue;
        }
        const score = this.score(
          child,
          end.occ,
          walk,
          this.hot.after(boxes, counts, index, to),
          gate,
          index,
          changed?.child(end.occ, from, to),
          nextRegions(end.occ, from, to, walk),
        );
        const explores =
          !!opens && score[0] <= rank[0] && this.reversible(from, to) && opens(from, walk, end.occ);
        candidates.push({
          from,
          to,
          dir,
          side,
          via,
          anchor,
          player,
          score,
          index,
          explores,
          solved: missing + w.goal[from]! === w.goal[to]!,
          votes: 0,
          checked: false,
        });
      }
      child[index] = from;
    }
    for (;;) {
      const chosen = this.advise(rank, candidates, opener);
      let rejected: Edge | undefined;
      if (cfg['fa2-verifyadv'])
        for (const c of chosen)
          if (c && !c.checked) {
            c.checked = true;
            if (this.dead(state, c)) {
              rejected = c;
              break;
            }
          }
      if (!rejected) {
        chosen.forEach((c, i) => {
          if (c) c.votes |= 1 << i;
        });
        break;
      }
      candidates.splice(candidates.indexOf(rejected), 1);
      run.count('advisor_dead');
    }
    if (!refill) {
      const solved = candidates.find((c) => c.solved);
      if (solved) return [solved];
    }
    candidates.sort((a, b) => Number(!a.votes) - Number(!b.votes) || compare(a.score, b.score));
    if (candidates.length > 1048576) candidates.length = 1048576;
    return candidates;
  }
  private advise(parent: EventRank, choices: Edge[], opener: number) {
    const { cfg } = this.run;
    const pick = new Array<Edge | undefined>(8);
    function vote(i: number, m: Edge) {
      if (!pick[i] || compare(m.score, pick[i]!.score) < 0) pick[i] = m;
    }
    const [packed, regions, rooms, outside, hot] = parent;
    for (const m of choices) {
      const [p, r, s, o, h] = m.score;
      if (p > packed) continue;
      if (p < packed) vote(0, m);
      if (r < regions) vote(1, m);
      if (s < rooms) vote(2, m);
      if (h < hot) vote(3, m);
      if (m.explores) vote(7, m);
      if (cfg['fa2-oopadv'] === 1 && o < outside && r <= regions && s <= rooms) vote(4, m);
    }
    if (cfg['fa2-oopadv'] === 2 && outside > 0) {
      const d = this.zones?.distance(-packed);
      let nearest = Infinity,
        farthest = -1;
      if (d)
        for (const m of choices) {
          const [p, r, s, o] = m.score;
          if (p > packed || r > regions || s > rooms || o > outside || !this.reversible(m.from, m.to))
            continue;
          const a = d[m.from]!,
            b = d[m.to]!;
          if (a < 0 || b <= a || a > nearest) continue;
          if (a < nearest || b > farthest) {
            nearest = a;
            farthest = b;
            pick[4] = m;
          }
        }
    }
    if (!pick[0] && opener >= 0) {
      let nearest = Infinity,
        farthest = -1;
      for (const m of choices) {
        const [p, r, s] = m.score;
        if (p !== packed || r > regions || s > rooms || (m.from === opener && m.to === opener)) continue;
        const a = this.rooms.distance(m.from, opener),
          b = this.rooms.distance(m.to, opener);
        if (a >= 0 && b >= a && (a < nearest || (a === nearest && b > farthest))) {
          nearest = a;
          farthest = b;
          pick[5] = m;
        }
      }
    }
    if (cfg['fa2-smallfree'] && choices.length <= 2) pick[6] = choices[0];
    return pick;
  }
}
