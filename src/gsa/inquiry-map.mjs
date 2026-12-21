// A graph of public observations within a single uninterrupted episode.
// An observed way back is provisional. Suspend when a model has no continuation.
export class InquiryMap {
  constructor() {
    this.outgoing = new Map();
  }
  record(from, action, to) {
    const table = this.outgoing.get(from) ?? new Map();
    this.outgoing.set(from, table);
    const k = JSON.stringify(action);
    const edge = table.get(k) ?? { action, ends: new Set() };
    table.set(k, edge);
    edge.ends.add(to);
  }
  routes(from) {
    return [...(this.outgoing.get(from)?.values() ?? [])]
      .filter((e) => e.ends.size === 1)
      .map((e) => ({ action: e.action, to: [...e.ends][0] }));
  }
  route(from, goal, limit) {
    const queue = [[from, []]],
      seen = new Set([from]);
    for (const [s, path] of queue) {
      if (s === goal) return path;
      if (path.length >= limit) continue;
      for (const edge of this.routes(s)) {
        if (seen.has(edge.to)) continue;
        seen.add(edge.to);
        queue.push([edge.to, [...path, edge]]);
      }
    }
    return null;
  }
  choose(from, goal, budget, { inquire = true, uncertain = false, extra = [] } = {}) {
    const direct = this.route(from, goal, budget);
    if (!direct) return { mode: 'suspend', reason: 'no continuation' };
    const baseline = { mode: 'direct', direct, cost: direct.length, margin: budget - direct.length };
    if (!direct.length || !inquire || uncertain) return baseline;
    const options = [];
    for (const probe of this.routes(from)) {
      if (probe.to === from || probe.to === goal || probe.to === direct[0].to) continue;
      // Two rival predictions: the last measured transition recurs, or it no longer acts.
      const outcomes = [...new Set([probe.to, from, ...extra])];
      const branches = outcomes.map((state) => ({
        state,
        continuation: this.route(state, goal, budget - 1),
      }));
      if (branches.some((b) => !b.continuation)) continue;
      const cost = 1 + Math.max(...branches.map((b) => b.continuation.length));
      if (cost > budget) continue;
      options.push({ mode: 'probe', probe, branches, cost, margin: budget - cost, direct });
    }
    return options.sort((a, b) => a.cost - b.cost)[0] ?? baseline;
  }
  after(plan, observed, goal, left) {
    const predicted = plan.branches.find((b) => b.state === observed);
    const path = predicted?.continuation ?? this.route(observed, goal, left);
    return {
      surprise: observed !== plan.probe.to,
      mode: !path || path.length > left ? 'suspend' : 'continue',
      path,
    };
  }
}
