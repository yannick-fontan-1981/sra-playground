// Shortest known prefix per observed configuration. With a weighted estimate
// the first feasible route need not be shortest. Hitting the cap is inconclusive.
export function bestFirst<S, T>(
  start: S,
  key: (s: S) => string,
  // Undefined declines this offer without closing the state to a later path.
  cost: (s: S) => number | undefined,
  goal: (s: S) => boolean,
  neighbors: (s: S) => { pose: S; step: T; price: number }[],
  budget: number,
  limit: number,
) {
  type Node = { pose: S; rank: number; g: number; prev?: Node; via?: T };
  const seen = new Map<string, number>(),
    q: Node[] = [];
  function offer(pose: S, g: number, via?: T, prev?: Node) {
    if (g > budget) return;
    const id = key(pose);
    if ((seen.get(id) ?? Infinity) <= g) return;
    const estimate = cost(pose);
    if (estimate === undefined) return;
    seen.set(id, g);
    const n = { pose, g, via, prev, rank: g + estimate };
    let i = q.length;
    q.push(n);
    while (i) {
      const parent = (i - 1) >> 1;
      if (q[parent]!.rank <= n.rank) break;
      q[i] = q[parent]!;
      i = parent;
    }
    q[i] = n;
  }
  offer(start, 0);
  while (q.length && seen.size <= limit) {
    const top = q[0]!,
      end = q.pop()!;
    if (q.length) {
      let i = 0;
      while (i * 2 + 1 < q.length) {
        let j = 2 * i + 1;
        if (j + 1 < q.length && q[j + 1]!.rank < q[j]!.rank) j++;
        if (q[j]!.rank >= end.rank) break;
        q[i] = q[j]!;
        i = j;
      }
      q[i] = end;
    }
    if (seen.get(key(top.pose)) !== top.g) continue;
    if (goal(top.pose)) {
      const steps: T[] = [];
      for (let n: Node | undefined = top; n?.via !== undefined; n = n.prev) steps.push(n.via);
      return steps.reverse();
    }
    if (top.g < budget)
      for (const { pose, price, step } of neighbors(top.pose)) offer(pose, top.g + price, step, top);
  }
}
