import { jointAssignments } from './inner-voice-joint-assignments.ts';
import { pairedMovement } from './inner-voice-paired-movement.ts';
import { relation } from './handle-transform.ts';
import type { HandleStudy, Pose, HandleStep } from './handle-study.ts';

const occupied = (p: Pose, n: number) => p.actors.includes(n) || p.bodies.includes(n);
export function feasible(m: HandleStudy, p: Pose, q: Pose) {
  let changes = 0;
  for (const {
    link: { site, control },
  } of m.access!.network!.links) {
    if (occupied(q, site) && !occupied(q, control)) return false;
    if (occupied(p, control) !== occupied(q, control)) {
      if (
        ++changes > 1 ||
        m.access!.network!.links.some(({ link: l }) => occupied(p, l.site) || occupied(q, l.site))
      )
        return false;
    }
  }
  return true;
}
// Reverse push distances relax other loads, carriers and conditional passages.
// Every retained assignment uses each load once. A finite estimate never
// authorizes execution: each edge still needs the visible contact and clearance.
function estimate(m: HandleStudy, ground: Set<number>, pair: number[]) {
  const distances = m.goals.map((g) =>
    m.colors.map((color, i) => {
      const distance = new Map<number, number>();
      if (color !== g.ink) return distance;
      const dirs = m.marks
        .filter((t) => t.index === i && m.known[relation(t, -t.direction)]?.moves)
        .map((t) => t.direction);
      const queue = [g.at];
      distance.set(g.at, 0);
      for (const at of queue) {
        const sources = dirs.filter((d) => ground.has(at + 2 * d)).map((d) => at + d);
        if (pair.includes(at)) sources.push(...pair);
        for (const n of sources)
          if (ground.has(n) && !distance.has(n)) {
            distance.set(n, distance.get(at)! + 1);
            queue.push(n);
          }
      }
      return distance;
    }),
  );
  const choices = jointAssignments(
    distances.map((row) => row.flatMap((d, i) => (d.size ? [i] : []))),
    [],
    [{ id: 'distinct', holds: (v) => new Set(v).size === v.length }],
    512,
  );
  if (choices.status !== 'supported') return;
  return (p: Pose) => {
    let best = Infinity;
    for (const { values } of choices.possible) {
      let cost = 0;
      for (const [j, i] of values.entries()) cost += distances[j]![i]!.get(p.bodies[i]!) ?? Infinity;
      if (cost < best) best = cost;
    }
    return best;
  };
}
export function carry(
  m: HandleStudy,
  p: Pose,
  ground: Set<number>,
  pair: number[],
  transfer = m.access!.network?.transfer,
) {
  const src = pair.find((n) => occupied(p, n)),
    dst = pair.find((n) => !occupied(p, n));
  if (src === undefined || dst === undefined) return;
  if (!transfer) return;
  if (m.rejected.includes([p.active, ...p.actors, -1, ...p.bodies].join() + '/' + transfer.input)) return;
  const attached = p.actors.includes(src)
    ? []
    : p.actors.filter((a) => m.marks.some((t) => p.bodies[t.index] === src && a === src + t.direction));
  const moves = pairedMovement(src, dst, attached);
  if (!moves) return;
  const project = (n: number) => moves.get(n) ?? n;
  const after = { ...p, actors: p.actors.map(project), bodies: p.bodies.map(project) };
  const all = [...after.actors, ...after.bodies];
  if (
    !all.every((n) => ground.has(n)) ||
    new Set(all).size !== all.length ||
    (!!m.access?.network && !feasible(m, p, after)) ||
    m.marks.some((t) => after.bodies.includes(after.bodies[t.index]! + t.direction))
  )
    return;
  return {
    before: p,
    after,
    input: transfer.input,
    activation: true,
    selection: false,
    actor: p.active,
    proofs: [transfer.subject, transfer.cargo],
  };
}
type Node = { p: Pose; cost: number; parent?: Node; step?: HandleStep };
const key = (p: Pose) => [p.active, ...p.actors, ...p.bodies].join();
export function networkPath(
  m: HandleStudy,
  ground: Set<number>,
  remaining: number,
  expand: (m: HandleStudy, p: Pose, g: Set<number>) => HandleStep[],
) {
  const a = m.access!,
    pair = a.pair!,
    net = a.network!;
  if (net.route?.length && key(net.route[0]!.before) === key(m.pose)) return net.route;
  if (
    !m.transfer ||
    net.transfer.input !== m.interact ||
    m.marks.some(
      (t) => !m.known[relation(t, -t.direction)]?.moves || m.known[relation(t, t.direction)]?.moves !== false,
    )
  )
    return;
  const score = estimate(m, ground, pair);
  if (!score) return;
  const buckets = new Map<number, Node[]>(),
    seen = new Map<string, number>();
  let min = Infinity;
  function offer(n: Node) {
    const k = key(n.p);
    if ((seen.get(k) ?? Infinity) <= n.cost) return;
    const d = score!(n.p);
    if (n.cost + d > remaining) return;
    seen.set(k, n.cost);
    const f = n.cost + d * 6;
    if (!buckets.has(f)) buckets.set(f, []);
    buckets.get(f)!.push(n);
    min = Math.min(min, f);
  }
  offer({ p: m.pose, cost: 0 });
  for (let i = 0; i < 125000 && Number.isFinite(min); i++) {
    const n = buckets.get(min)!.pop()!;
    if (!buckets.get(min)!.length) {
      buckets.delete(min);
      min = Math.min(...buckets.keys());
    }
    if (n.cost !== seen.get(key(n.p))) continue;
    if (score(n.p) === 0) {
      const path = [];
      for (let cursor: Node | undefined = n; cursor?.step; cursor = cursor.parent) path.push(cursor.step);
      net.route = path.reverse();
      return net.route;
    }
    const successors = expand(m, n.p, ground);
    const exchange = carry(m, n.p, ground, pair);
    if (exchange) successors.push(exchange);
    for (const step of successors) offer({ p: step.after, cost: n.cost + 1, parent: n, step });
  }
}
