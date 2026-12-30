import type { PushSpace } from './push-portfolio.ts';
import { transportGraph } from './push-portfolio.ts';
import { minimumAssignment } from '../sic/minimum-assignment.ts';
import type { State } from './push-step.ts';
import { componentCuts } from './component-cuts.ts';

export type PullStyle = 'B' | 'D' | 'E' | 'F';

// Pull one item out from a destination, retaining the reachable side
// between moves. Different initial operator components are all possible.
export function soloDistances(b: PushSpace, slot: number) {
  const { reach, edges } = transportGraph(b);
  const free = new Set(b.floor);
  free.delete(slot);
  const dist = new Map([[slot, 0]]),
    seen = new Set<string>(),
    queue: { s: State; cost: number }[] = [];
  function visit(s: State, cost: number) {
    const x = s.boxes[0]!,
      { anchor, parent } = reach(s),
      key = x + '/' + anchor;
    if (seen.has(key)) return;
    seen.add(key);
    if (!cost) for (const p of parent.keys()) free.delete(p);
    if (!dist.has(x)) dist.set(x, cost);
    queue.push({ s, cost });
  }
  for (const player of free) visit({ boxes: [slot], player }, 0);
  for (const { s, cost } of queue) for (const [, t] of edges(s, true)) visit(t, cost + 1);
  return dist;
}

export function pullOrder(b: PushSpace, style: PullStyle) {
  const { goals, floor, directions } = b;
  const costs = goals.map((p) => soloDistances(b, p));
  const spread = style === 'D' || style === 'E',
    cycles = style === 'E' || style === 'F';
  const neighbors = (p: number) => directions.map((d) => p + d);
  // Group open junctions into rooms. Loss of every free route between
  // two rooms is counted once, regardless of their number of doors.
  const rooms: number[][] = [];
  const left = new Set([...floor].filter((p) => neighbors(p).filter((q) => floor.has(q)).length >= 3));
  for (const p of left) {
    left.delete(p);
    const room = [p];
    for (const q of room) for (const r of neighbors(q)) if (left.delete(r)) room.push(r);
    rooms.push(room);
  }
  function measure(s: State) {
    const space = new Set(floor);
    for (const p of s.boxes) space.delete(p);
    const graph = componentCuts(space, neighbors);
    const regions = graph.count;
    let lost = 0,
      hot = 0;
    if (rooms.length > 1) {
      const region = new Map<number, number>();
      for (const p of space)
        if (!region.has(p)) {
          const q = [p];
          region.set(p, p);
          for (const x of q)
            for (const y of neighbors(x))
              if (space.has(y) && !region.has(y)) {
                region.set(y, p);
                q.push(y);
              }
        }
      const access = rooms.map(
        (room) => new Set(room.filter((x) => space.has(x)).map((x) => region.get(x)!)),
      );
      for (const [i, a] of access.entries())
        for (let j = 0; j < i; j++) if (![...a].some((x) => access[j]!.has(x))) lost++;
    }
    if (regions === 1)
      for (const x of s.boxes) if (!directions.some((d) => space.has(x + d) && space.has(x + 2 * d))) hot++;
    const outside = cycles && regions === 1 ? space.size - graph.cyclic.size : 0;
    let distance = minimumAssignment(s.boxes, costs);
    if (!Number.isFinite(distance)) distance = -1;
    else if (spread)
      distance = s.boxes.reduce((sum, x) => sum + costs.reduce((a, m) => a + (m.get(x) ?? 0), 0), 0);
    const scale = 2 + goals.length ** 2 * floor.size * directions.length;
    // The fractional tail has lower priority than every structural count.
    const cost =
      ((regions * (1 + rooms.length ** 2) + lost) * (goals.length + 1) + hot) * (floor.size + 1) +
      outside -
      (distance + 1) / scale;
    return { cost, group: regions + '/' + lost, regions, lost, hot, outside, distance };
  }
  return measure;
}
