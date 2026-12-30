import { Queue } from './portfolio.ts';
import type { Trial } from './relay-portfolio.ts';

// Only target-independent transitions can be retained. Rebuild the
// priorities when the target changes, never the already explored prefix.
// One instance belongs to one serial sequence of challenges.
export function retargetTrial<S, A>(
  model: {
    key(s: S): string;
    moves(s: S): Iterable<[A, S]>;
    terminal(s: S): boolean;
    measure(target: S): (s: S) => { remaining: number; distance: number };
  },
  { capacity = 16384, bytesPerNode = 1024, period = 128, maxBytes = Number.MAX_SAFE_INTEGER } = {},
): Trial<S, A> {
  if (![capacity, bytesPerNode, period, maxBytes].every((n) => Number.isSafeInteger(n) && n > 0))
    throw RangeError('Invalid retarget bounds');
  type Node = { s: S; key: string; parent?: Node; a?: A; depth: number; closed: boolean };
  const graph = new Map<string, Node>();
  let origin: string | undefined,
    stored = 0,
    full = false;
  function path(n: Node) {
    const actions: A[] = [];
    for (let p = n; p.parent; p = p.parent) actions.push(p.a!);
    return actions.reverse();
  }
  return function* (start, target, limit, lease) {
    if (target === undefined) throw Error('Missing target');
    const root = model.key(start),
      goal = model.key(target);
    if (root !== origin || stored > lease.bytes || full) {
      graph.clear();
      stored = 0;
      full = false;
      origin = root;
    }
    const score = model.measure(target);
    const distances = new Map<Node, number>();
    const open = new Queue<Node>((a, b) => distances.get(a)! - distances.get(b)! || a.depth - b.depth);
    let best: Node | undefined,
      bestRemaining = Infinity,
      bestDistance = Infinity,
      expanded = 0;
    function enqueue(n: Node) {
      const { remaining, distance } = score(n.s);
      if (!best || remaining < bestRemaining || (remaining === bestRemaining && distance < bestDistance)) {
        best = n;
        bestRemaining = remaining;
        bestDistance = distance;
      }
      distances.set(n, distance);
      open.push(n, remaining);
    }
    function insert(s: S, parent?: Node, a?: A) {
      const key = model.key(s);
      if (graph.has(key)) return true;
      const cost = bytesPerNode + 2 * key.length;
      if (graph.size >= capacity || stored + cost > Math.min(lease.bytes, maxBytes)) {
        full = true;
        return false;
      }
      const n = { s, key, parent, a, depth: parent ? parent.depth + 1 : 0, closed: false };
      graph.set(key, n);
      stored += cost;
      enqueue(n);
      return true;
    }
    for (const n of graph.values()) if (!n.closed) enqueue(n);
    if (!insert(start)) return { status: 'budget', expanded };
    for (;;) {
      const hit = graph.get(goal);
      if (hit) return { status: 'solved', expanded, actions: path(hit) };
      if (expanded >= limit || full) return { status: 'budget', expanded };
      const n = open.pop();
      if (!n) return { status: 'exhausted', expanded };
      expanded++;
      if (!model.terminal(n.s)) {
        for (const [action, next] of model.moves(n.s)) {
          if (!insert(next, n, action)) break;
        }
      }
      n.closed = !full;
      if (expanded % period === 0 && !graph.has(goal)) {
        const witnesses =
          best && best.depth > 0 && best.depth <= 512
            ? [{ key: best.key, reverse: false, actions: path(best) }]
            : [];
        yield { expanded, stored, request: lease.bytes, witnesses };
      }
    }
  };
}
