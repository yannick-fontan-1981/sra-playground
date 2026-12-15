import assert from 'node:assert/strict';
import { searchOrderedSupports } from '../../../../src/logos-engine/ordered-support-search.ts';
// Independent test oracle for the direct FIFO traversal in 9797bd2f2.
// The queue stores whole paths. It does not use the projection or transition of P11.
function direct(initial, order, done, limit, depth, allowed, priority) {
  const queue = [[initial, []]],
    seen = new Set([JSON.stringify(initial)]);
  let expanded = 0,
    depthBound = false;
  while (queue.length && expanded < limit) {
    const [state, path] = queue.shift();
    expanded++;
    if (done(state)) return { path, expanded, depthBound, stateBound: false };
    if (path.length >= depth) {
      depthBound = true;
      continue;
    }
    for (const from of order)
      for (const to of order) {
        const piece = state[from].at(-1);
        if (
          from === to ||
          !piece ||
          piece >= (state[to].at(-1) ?? Infinity) ||
          (!path.length && allowed && !allowed(from, to))
        )
          continue;
        const next = state.map((s) => s.slice());
        next[to].push(next[from].pop());
        const key = JSON.stringify(next);
        if (seen.has(key)) continue;
        seen.add(key);
        const child = [next, [...path, [piece, from, to]]];
        if (!path.length && priority?.source === from && priority.destination === to) queue.unshift(child);
        else queue.push(child);
      }
  }
  return { path: null, expanded, depthBound, stateBound: !!queue.length };
}
const stats = {
  situations: 0,
  comparisons: 0,
  solutions: 0,
  complete: 0,
  depthCuts: 0,
  stateCuts: 0,
  exhausted: 0,
  preferred: 0,
  changedStart: 0,
  earlier: 0,
  later: 0,
};
for (const n of [3, 4])
  for (const pieces of [2, 3, 4])
    for (let i = 0; i < n ** pieces; i++) {
      const stacks = Array.from({ length: n }, () => []);
      for (let p = 0; p < pieces; p++) stacks[Math.floor(i / n ** p) % n].push((pieces - p) * 3 + n);
      const snapshot = JSON.stringify(stacks);
      for (let target = 0; target < n; target++)
        for (const reverse of [true, false]) {
          stats.situations++;
          const order = Array.from({ length: n }, (_, k) => (k + target) % n);
          if (reverse) order.reverse();
          const done = (s) => s[target].length === pieces;
          const start = direct(stacks, order, done, Infinity, Infinity);
          const alt = direct(stacks, [...order].reverse(), done, Infinity, Infinity);
          const priority = { source: alt.path?.[0]?.[1] ?? 0, destination: alt.path?.[0]?.[2] ?? 1 };
          const block = (a, b) => a !== start.path?.[0]?.[1] || b !== start.path?.[0]?.[2];
          for (const [limit, depth, allowed, hint] of [
            [Infinity, Infinity],
            [12000, Infinity, block],
            [12000, Infinity, undefined, priority],
            [20, 1, block, priority],
            [1, 4],
            [0, 0],
            [12, 0],
            [12000, Infinity, () => false],
            [start.expanded - 1, Infinity, undefined, priority],
            [12000, Infinity, block, { source: target, destination: target }],
          ]) {
            const args = [stacks, order, done, limit, depth, allowed, hint],
              expected = direct(...args),
              current = searchOrderedSupports(...args);
            assert.deepEqual(current, expected);
            assert.equal(JSON.stringify(stacks), snapshot);
            stats.comparisons++;
            if (current.path) stats.solutions++;
            if (current.path?.length === 0) stats.complete++;
            if (current.depthBound) stats.depthCuts++;
            if (current.stateBound) stats.stateCuts++;
            if (!current.path && !current.depthBound && !current.stateBound) stats.exhausted++;
            if (hint && !allowed && limit === 12000) {
              stats.preferred++;
              if (JSON.stringify(current.path?.[0]) !== JSON.stringify(start.path?.[0])) stats.changedStart++;
              if (current.expanded < start.expanded) stats.earlier++;
              if (current.expanded > start.expanded) stats.later++;
            }
          }
        }
    }
console.log(JSON.stringify(stats));
