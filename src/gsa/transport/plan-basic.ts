import type { World } from './world.ts';
import type { State } from '../push-step.ts';
import { Rooms, stepsFrom, regions } from './rooms.ts';
import { Extractions } from './extraction.ts';
import { canonicalKey } from './run.ts';
import { LexQueue } from './ordering.ts';
import type { Resolved } from './options.ts';
import { replaced } from './routes.ts';
import { fromExtractions, type Extraction } from './placement.ts';

export interface Planning {
  limit?: number;
  deadline?: number;
  stopped?: () => boolean;
  lane?: number;
  rooms?: Rooms;
}
export function budget(t: Planning) {
  return () => !!t.stopped?.() || (t.deadline !== undefined && performance.now() >= t.deadline);
}

type Move = Extraction & { weight: number; score: number };
type Node = State & {
  id: number;
  queue: LexQueue<Node>;
  weight: number;
  score: number;
  parent?: Node;
  via?: Move;
  next: number;
  moves: Move[];
};
function reachable(w: World, seeds: number[], skipGoals = false) {
  const open = seeds.slice(),
    seen = w.mask(open);
  for (const b of open) {
    for (let d = 0; d < w.degree; d++) {
      const y = w.next(b, d);
      if (y >= 0 && w.back(b, d) >= 0 && !seen[y] && !(skipGoals && w.goal[y])) {
        seen[y] = 1;
        open.push(y);
      }
    }
  }
  return seen;
}

/** Basic packing guide. Search on reduced worlds with one reversible
 * extraction per transition. A parking stop may be necessary before a
 * load can enter the selected sink room. */
export function basic(w: World, cfg: Resolved, t: Planning = {}) {
  const rooms = t.rooms ?? new Rooms(w),
    basin = rooms.basin(t.deadline);
  if (!basin) return;
  const initial = w.mask(w.start.boxes),
    reach = reachable(w, w.start.boxes, true);
  const room = rooms.groups[basin.sink]!.filter((x) => !cfg['real-sink'] || reach[x]);
  const sink = w.mask(room),
    pushable = reachable(w, room),
    dist = stepsFrom(w, w.goals),
    search = new Extractions(w);
  const time = budget(t),
    seen = new Set<string>(),
    cells = new Map<string, LexQueue<Node>>(),
    queues: LexQueue<Node>[] = [];
  const stopped = () => time() || seen.size >= (t.limit ?? 4096) || generated >= 200000;
  let best: Node | undefined,
    generated = 0,
    expanded = 0;
  function children(n: Node) {
    const occ = w.mask(n.boxes),
      area = w.walk(n);
    const remove: Move[] = [],
      park: Move[] = [];
    for (const from of n.boxes) {
      if (stopped()) break;
      if (sink[from]) {
        const player = w.walk({ boxes: n.boxes.filter((b) => b !== from), player: n.player }).anchor;
        remove.push({ from, to: from, player, remove: true, score: 0, weight: 0 });
        continue;
      }
      const done = new Set<number>();
      for (const r of search.moves(n, from, area, occ)) {
        const { to } = r,
          drop = !!sink[to],
          player = drop ? r.without : r.player;
        const key = to * w.size + player;
        if (done.has(key)) continue;
        done.add(key);
        const score = (drop ? 0 : dist[to]!) - dist[from]!;
        (drop ? remove : park).push({ from, to, player, remove: drop, score, weight: drop ? 0 : 1 });
      }
    }
    if (remove.length) return remove.sort((a, b) => b.score - a.score);
    const before = regions(w, occ);
    let pick: Move | undefined;
    for (const m of park) {
      if (!w.goal[m.from] || (!initial[m.to] && !pushable[m.to]) || (pick && pick.score >= m.score)) continue;
      occ[m.from] = 0;
      occ[m.to] = 1;
      if (regions(w, occ) <= before) pick = m;
      occ[m.to] = 0;
      occ[m.from] = 1;
    }
    if (pick) pick.weight = 0;
    return park.sort((a, b) => a.weight - b.weight || b.score - a.score);
  }
  function enqueue(n: Node) {
    const m = n.moves[n.next];
    if (m) n.queue.push(n, [n.weight + m.weight, -n.score - m.score, n.id]);
  }
  function add(boxes: number[], player: number, parent?: Node, via?: Move) {
    const key = canonicalKey(boxes, player);
    if (seen.has(key)) return;
    const id = seen.size;
    seen.add(key);
    const score = boxes.reduce((n, x) => n + dist[x]!, 0);
    const category = boxes.length + ',' + boxes.filter((x) => w.goal[x]).length;
    let queue = cells.get(category);
    if (!queue) {
      queue = new LexQueue();
      cells.set(category, queue);
      queues.push(queue);
    }
    const n: Node = {
      id,
      queue,
      boxes,
      player,
      parent,
      via,
      weight: (parent?.weight ?? 0) + (via?.weight ?? 0),
      score,
      moves: [],
      next: 0,
    };
    if (
      !best ||
      boxes.length < best.boxes.length ||
      (boxes.length === best.boxes.length && score > best.score)
    )
      best = n;
    if (boxes.length && !stopped()) {
      n.moves = children(n);
      generated += n.moves.length;
      enqueue(n);
    }
  }
  for (const player of w.regions(w.goals)) {
    if (stopped()) break;
    add(w.goals, player);
  }
  let index = 0;
  while (best?.boxes.length && !stopped()) {
    let n: Node | undefined;
    for (let k = 0; k < queues.length && !n; k++) {
      n = queues[index]!.pop();
      index = (index + 1) % queues.length;
    }
    if (!n) break;
    const m = n.moves[n.next++]!;
    enqueue(n);
    expanded++;
    add(
      m.remove ? n.boxes.filter((x) => x !== m.from) : replaced(n.boxes, n.boxes.indexOf(m.from), m.to),
      m.player,
      n,
      m,
    );
  }
  if (!best) return;
  const path: Extraction[] = [];
  let root: Node = best;
  while (root.parent) {
    path.push(root.via!);
    root = root.parent;
  }
  const plan = fromExtractions(w, root.player, path.reverse(), expanded);
  if (cfg['packed-festorder']) plan.order = plan.events(false, 2);
  return plan;
}
