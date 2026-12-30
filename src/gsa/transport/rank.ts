import { World, ordered, type Endpoint } from './world.ts';
import { assignment, relaxedDistances } from './distances.ts';
import { Rooms } from './rooms.ts';
import type { Resolved } from './options.ts';
import type { Score, History } from './frontier.ts';

export function reframe(w: World, boxes: readonly number[], player: number, goals: readonly number[]) {
  const edges = w.problem.edges.map((_, p) => Array.from(w.ports.subarray(p * w.degree, (p + 1) * w.degree)));
  return new World(
    { ...w.problem, edges, start: { boxes: ordered(boxes), player }, goals: ordered(goals) },
    false,
  );
}
export function mirror(w: World, end?: number) {
  const roots = w.regions(w.goals);
  const player = end ?? roots[0]!;
  return reframe(w, w.goals, player, w.start.boxes);
}

/** Count sites not belonging to a cycle. A bridge's low link is
 * strictly above the discovery time of its parent. */
export function outsideCycles(w: World, occ: Uint8Array, targets: Uint8Array) {
  const order = new Int32Array(w.size).fill(-1),
    low = new Int32Array(w.size),
    cycle = new Uint8Array(w.size);
  let n = 0;
  type Frame = { p: number; from: number; d: number };
  for (const root of w.cells) {
    if (occ[root] || order[root]! >= 0) continue;
    const stack: Frame[] = [{ p: root, from: -1, d: 0 }];
    order[root] = low[root] = n++;
    while (stack.length) {
      const frame = stack.at(-1)!,
        { p, from } = frame;
      if (frame.d === w.degree) {
        stack.pop();
        if (from >= 0) {
          low[from] = Math.min(low[p]!, low[from]!);
          if (low[p]! <= order[from]!) cycle[from] = cycle[p] = 1;
        }
        continue;
      }
      const q = w.next(p, frame.d++);
      if (q < 0 || q === from || occ[q]) continue;
      if (order[q]! >= 0) {
        low[p] = Math.min(low[p]!, order[q]!);
        cycle[p] = cycle[q] = 1;
      } else {
        order[q] = low[q] = n++;
        stack.push({ p: q, from: p, d: 0 });
      }
    }
  }
  return w.cells.filter((p) => !occ[p] && !cycle[p] && !targets[p]).length;
}

export interface PullStyle {
  spread?: boolean;
  bicon?: boolean;
  bare?: boolean;
  types?: number;
}
export function pfHistory(s: Score): History {
  const bic = 4095 - (s.mobility >>> 16),
    dist = (s.mobility & 65535) - 1;
  return { rank: [s.oop, s.room, s.oop === 1 ? s.hot : 0, bic, -dist], cell: [s.oop, s.room] };
}
export function hfHistory(s: Score): History {
  const d = Math.min(s.hot, 65535);
  return { rank: [Number(d >= 65535), s.conn, -s.packed, s.room, d], cell: [s.packed, s.conn] };
}
export function targetObstacles(
  w: World,
  boxes: number[],
  occ: Uint8Array,
  sites: number[],
  targets: Uint8Array,
) {
  let n = 0;
  for (const b of boxes) {
    if (targets[b]) continue;
    for (let d = 0; d < w.degree; d++) {
      const q = w.next(b, d);
      if (q < 0 || occ[q]) {
        n++;
        break;
      }
    }
  }
  for (const p of sites) {
    if (occ[p]) continue;
    let free = false;
    for (let d = 0; d < w.degree; d++) {
      const q = w.next(w.next(p, d), d);
      if (q >= 0 && !occ[q]) {
        free = true;
        break;
      }
    }
    if (!free) n++;
  }
  return n;
}
export function targetPockets(w: World, t: Endpoint) {
  const walk = w.walk(t.state),
    sites = w.mask(t.state.boxes);
  return Uint8Array.from(w.live, (floor, p) => Number(!!floor && !sites[p] && !walk.has(p)));
}

export function spreadFrom(w: World) {
  return Int32Array.from(relaxedDistances(w, w.start.boxes, true), (d) => Math.max(0, d));
}
export class PullScores {
  private readonly w: World;
  private readonly rooms: Rooms;
  private readonly cfg: Resolved;
  private readonly style: PullStyle;
  private readonly goals: Uint8Array;
  private readonly totals: Int32Array;
  readonly prices: ReturnType<typeof assignment>;
  constructor(w: World, rooms: Rooms, cfg: Resolved, style: PullStyle) {
    this.w = w;
    this.rooms = rooms;
    this.cfg = cfg;
    this.style = style;
    this.goals = w.mask(w.start.boxes);
    this.prices = assignment(w, w.start.boxes, true, cfg['pf-exact-dist']);
    this.totals = Int32Array.from(w.live, (_, x) =>
      this.prices.maps.reduce((n, d) => n + Math.max(0, d[x]!), 0),
    );
  }
  score(boxes: number[], occ: Uint8Array, reg: number, room: number, match: number, bare = false): Score {
    const { style, w, cfg } = this;
    if (!Number.isFinite(match)) match = -1;
    if (style.spread && match >= 0) match = boxes.reduce((sum, b) => sum + this.totals[b]!, 0);
    let hot = 0,
      bic = 0;
    if (bare && style.bare) {
      reg = 1;
      room = 0;
    } else {
      if (cfg['pf-fest-rooms']) room = this.rooms.score(occ, true, cfg['pf-rooms-occ']);
      if (reg === 1) {
        for (const b of boxes) {
          let free = false;
          for (let d = 0; d < w.degree; d++) {
            const x = w.next(w.next(b, d), d);
            if (x >= 0 && !occ[x]) {
              free = true;
              break;
            }
          }
          if (!free) hot++;
        }
        if (style.bicon) bic = outsideCycles(w, occ, this.goals);
      }
    }
    const mobility = ((4095 - Math.min(bic, 4095)) << 16) | Math.min(65535, match + 1);
    return { oop: reg, conn: reg, packed: 0, hot, room, mobility };
  }
}
