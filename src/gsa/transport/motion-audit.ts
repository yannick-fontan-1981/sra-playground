import type { State } from '../push-step.ts';
import type { TransportProblem } from './world.ts';

type Location = { load: number; player: number };
type Allowed = (cell: number) => boolean;
export type AuditEdge = { from: number; to: number; multi: boolean; checked: boolean; ok: boolean };

/** Slow, independent reference for tests and diagnostics on any reversible
 * port graph. The queue stores the actual operator location. No search
 * macros, region compression, distance tables or pruning are used. */
export class MotionAudit {
  private readonly graph: TransportProblem;
  private readonly fixed: Set<number>;
  constructor(graph: TransportProblem, occupied: Iterable<number> = []) {
    this.graph = graph;
    this.fixed = new Set(occupied);
  }
  private free(p: number) {
    return p >= 0 && p < this.graph.edges.length && !this.fixed.has(p);
  }
  flood(player: number, load: number) {
    const reachable = new Set<number>();
    if (player !== load && this.free(player)) reachable.add(player);
    for (const at of reachable)
      for (const to of this.graph.edges[at]!) if (to !== load && this.free(to)) reachable.add(to);
    return reachable;
  }
  // Each result is reached by moving the chosen load at least once,
  // possibly returning it to its start with the operator on another side.
  endpoints(load: number, player: number, pull = false, allowed?: Allowed) {
    const result = new Map<number, Set<number>>();
    for (const state of this.positions(load, player, pull, allowed)) {
      if (!state.shifted) continue;
      let regions = result.get(state.load);
      if (!regions) result.set(state.load, (regions = new Set()));
      let anchor = state.player;
      for (const p of this.flood(state.player, state.load)) anchor = Math.min(p, anchor);
      regions.add(anchor);
    }
    return result;
  }
  *positions(load: number, player: number, pull = false, allowed?: Allowed) {
    if (!this.free(load) || !this.free(player) || load === player) return;
    const { edges, opposite } = this.graph;
    const queue: Location[] = [{ load, player }],
      known = new Set([load * edges.length + player]);
    for (const { load: x, player: y } of queue) {
      yield { load: x, player: y, shifted: false };
      for (const [port, step] of edges[y]!.entries()) {
        if (!this.free(step)) continue;
        if (step !== x) {
          const key = x * edges.length + step;
          if (!known.has(key)) {
            known.add(key);
            queue.push({ load: x, player: step });
          }
        }
        if (step !== x) continue;
        const arrive = pull ? y : edges[x]![port]!;
        const stop = pull ? edges[y]![opposite[port]!]! : x;
        if (!this.free(arrive) || !this.free(stop) || arrive === stop || (allowed && !allowed(arrive)))
          continue;
        yield { load: arrive, player: stop, shifted: true };
        const key = arrive * edges.length + stop;
        if (!known.has(key)) {
          known.add(key);
          queue.push({ load: arrive, player: stop });
        }
      }
    }
  }
  /** Singles that can reach any destination with no other movable loads. */
  alive() {
    const cells = new Set<number>();
    for (const target of this.graph.goals) {
      if (!this.free(target)) continue;
      cells.add(target);
      const initial = new Set<number>();
      for (const near of this.graph.edges[target]!)
        if (this.free(near) && !initial.has(near)) {
          for (const state of this.positions(target, near, true)) {
            cells.add(state.load);
            if (state.load === target) initial.add(state.player);
          }
        }
    }
    return cells;
  }
  static edge(graph: TransportProblem, a: State, b: State, pull = false): AuditEdge {
    const before = new Set(a.boxes),
      after = new Set(b.boxes);
    const removed = a.boxes.filter((p) => !after.has(p)),
      added = b.boxes.filter((p) => !before.has(p));
    const from = removed.at(-1) ?? -1,
      to = added.at(-1) ?? -1;
    const multi = removed.length > 1 || added.length > 1;
    const changes = !!(removed.length || added.length);
    const result = { from, to, multi, checked: changes, ok: !changes };
    if (!changes || multi || from < 0 || to < 0) return result;
    before.delete(from);
    const oracle = new MotionAudit(graph, before);
    const end = oracle.flood(b.player, to);
    for (const location of oracle.positions(from, a.player, pull)) {
      if (location.load === to && end.has(location.player)) return { ...result, ok: true };
    }
    return result;
  }
}
