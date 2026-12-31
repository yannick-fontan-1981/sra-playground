import { firstGoal } from '../../factors/search.mjs';
import { step, stamp, accomplished, covered } from './pledges.mjs';

// A schedule with a single provider per layer may fail even though a
// shorter lease of a participant would let two parties assist one another.
function priority(g, s, t, style) {
  const dist = (i, j) =>
    Math.abs((i % g.w) - (j % g.w)) + Math.abs(Math.floor(i / g.w) - Math.floor(j / g.w));
  let score = 0;
  for (const [i, c] of g.cargo.entries()) {
    const left = t.agentOnly ? [] : c.sites.filter((k) => !s.boxes[i].includes(k));
    if (left.length) {
      const free = s.boxes[i].filter((k) => !c.sites.includes(k));
      const closest = (x) => Math.min(...free.map((k) => dist(x, k)));
      for (const x of left) score += closest(x) + style.reward;
      score += style.approach * closest(s.agents[i]);
    }
    if (!t.cargoOnly && g.destinations[i] != null)
      score += dist(s.agents[i], g.destinations[i]) * (left.length ? style.early : 1);
  }
  if (style.lease)
    for (const c of g.ties) {
      if (
        !covered(s, c.site) &&
        c.receivers.some((x) => s.agents[g.owners[x]] !== g.destinations[g.owners[x]])
      )
        score += style.lease;
    }
  return style.scale * score;
}
const plain = { scale: 2, reward: 1, approach: 1, early: 0, lease: 0 };
export function* publicOps(menu, s) {
  for (const d of new Set(menu)) if (d >= 1 && d <= 4) yield d;
  if (menu.includes(6) || (menu.includes(5) && s.agents.length === 2))
    for (let j = 0; j < s.agents.length; j++) if (j !== s.turn) yield -1 - j;
}

// Stronger direct search control. The frontier and the dominance table
// survive a batch limit. Debit each batch to the original level account.
// The rank is integral, ties use insertion order as in firstGoal.
export function sustainedPath(g, start, menu, remaining, budget, options = {}, refusals) {
  const width = 3 + start.agents.length;
  const goal = (s) => s.agents.every((_, i) => accomplished(g, s, { i, kind: 'finish' }, options));
  if (goal(start)) return;
  const queue = new Map(),
    best = new Map(),
    cost = [];
  let least = Infinity;
  function enqueue(node) {
    const rank = node.cost + priority(g, node.state, options, plain);
    if (!queue.has(rank)) queue.set(rank, { entries: [], head: 0 });
    queue.get(rank).entries.push(node);
    least = Math.min(least, rank);
    best.set(stamp(node.state), node.cost);
  }
  function dequeue() {
    const row = queue.get(least);
    const node = row.entries[row.head++];
    if (row.head === row.entries.length) {
      queue.delete(least);
      least = Math.min(...queue.keys());
    }
    return node;
  }
  enqueue({ state: start, cost: 0 });
  const task = { kind: 'together' };
  while (queue.size && budget.walks > 0 && budget.edges >= width && budget.search > 0) {
    const limit = Math.min(12000, budget.search, Math.floor(budget.edges / width));
    const batch = { kind: 'batch', expanded: 0, edges: 0 };
    cost.push(batch);
    budget.walks--;
    while (batch.expanded < limit && queue.size) {
      const node = dequeue(),
        s = node.state,
        key = stamp(s);
      if (best.get(key) < node.cost) continue;
      budget.search--;
      batch.expanded++;
      if (node.cost >= remaining) continue;
      for (const d of publicOps(menu, s)) {
        if (refusals?.get(key)?.has(d)) continue;
        budget.edges--;
        batch.edges++;
        const state = step(g, s, d, options);
        if (!state || best.get(stamp(state)) <= node.cost + 1) continue;
        const next = { d, state, cost: node.cost + 1, parent: node };
        if (goal(state)) {
          const program = [];
          for (let v = next; v.parent; v = v.parent) program.push({ d: v.d, state: v.state, task });
          return { program: program.reverse(), cost };
        }
        enqueue(next);
      }
    }
  }
}
export function jointPath(g, start, menu, remaining, budget, options = {}, refusals, styles = [plain]) {
  const group = start.agents.map((_, i) => ({ i, kind: 'finish' })),
    max = 3 + group.length;
  const limit = Math.min(12000, budget.search, Math.floor(budget.edges / max));
  if (limit <= 0 || !budget.walks || !remaining) return;
  const goal = (s) => group.every((task) => accomplished(g, s, task, options));
  if (goal(start)) return;
  let edges = 0;
  function* commands(s) {
    const ops = publicOps(menu, s),
      veto = refusals?.get(stamp(s));
    for (const d of ops)
      if (!veto?.has(d))
        yield {
          command: d,
          project() {
            edges++;
            const after = step(g, s, d, options);
            if (after) return { state: after };
          }
        };
  }
  const estimates = styles.map((style) => (s) => priority(g, s, options, style));
  budget.walks--;
  const r = firstGoal(goal).search(start, commands, {
    identify: stamp,
    remaining,
    limit,
    estimate: estimates.length === 1 ? estimates[0] : estimates
  });
  budget.search -= r.expanded;
  budget.edges -= edges;
  const path = r.paths[0]?.path;
  if (!path?.length) return;
  const task = { kind: 'together' };
  return {
    program: path.map((t) => ({ d: t.command, state: t.edge.state, task })),
    cost: [{ kind: task.kind, at: 0, steps: path.length, expanded: r.expanded, edges }]
  };
}
