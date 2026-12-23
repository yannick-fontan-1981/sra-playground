// Bounded best-first search over *predicted* states only. A skill can
// require several elementary actions. The limit charges the whole option.
export function plan(start, { id, goal, expand, left, limit = 12000, estimate = () => 0 }) {
  const distance = new Map(),
    queue = [];
  let nodes = 0,
    alternatives = 0,
    order = 0,
    truncated = false,
    budget = false;
  function add(state, cost, parent, edge) {
    if (cost > left) {
      budget = true;
      return;
    }
    const k = id(state);
    if ((distance.get(k) ?? Infinity) <= cost) return;
    const priority = cost + estimate(state);
    if (!Number.isFinite(priority)) return;
    distance.set(k, cost);
    const node = { state, cost, parent, edge, k, score: priority, order: order++ };
    let index = queue.length;
    while (index) {
      const next = (index - 1) >> 1;
      if (!earlier(node, queue[next])) break;
      queue[index] = queue[next];
      index = next;
    }
    queue[index] = node;
  }
  function earlier(a, b) {
    return a.score < b.score || (a.score === b.score && a.order < b.order);
  }
  function pop() {
    const first = queue[0],
      last = queue.pop();
    if (queue.length) {
      let i = 0;
      while (2 * i + 1 < queue.length) {
        let child = i * 2 + 1;
        if (child + 1 < queue.length && earlier(queue[child + 1], queue[child])) child++;
        if (!earlier(queue[child], last)) break;
        queue[i] = queue[child];
        i = child;
      }
      queue[i] = last;
    }
    return first;
  }
  add(start, 0);
  while (queue.length) {
    const node = pop();
    if (distance.get(node.k) !== node.cost) continue;
    if (goal(node.state)) {
      const path = [];
      for (let n = node; n.parent; n = n.parent) path.push(n.edge);
      return { path: path.reverse(), cost: node.cost, nodes, alternatives, status: 'reached' };
    }
    if (nodes >= limit) {
      truncated = true;
      break;
    }
    if (node.cost >= left) {
      budget = true;
      continue;
    }
    const arcs = expand(node.state, node.cost);
    if (!nodes) alternatives = arcs.length;
    nodes++;
    for (const arc of arcs) {
      const c = arc.cost ?? 1;
      if (!Number.isSafeInteger(c) || c <= 0) throw Error('Non-positive or fractional action cost');
      add(arc.state, node.cost + c, node, arc);
    }
  }
  return { nodes, alternatives, status: truncated ? 'work-limit' : budget ? 'budget' : 'exhausted' };
}
