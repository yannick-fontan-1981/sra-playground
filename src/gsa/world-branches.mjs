import { path } from './autonomous.ts';

// Search a common plan and a contingent plan from the same state. The observable
// reading is the only extra fact in a branch. No model identity reaches an action.
export function comparePlans(q, { state, goal, actions, probe, budget }) {
  const entries = Object.entries;
  const numeric = (f) =>
    f && typeof f === 'object' && !Array.isArray(f) && entries(f).every(([, v]) => Number.isFinite(v));
  if (
    !numeric(state) ||
    !numeric(goal) ||
    !Object.keys(goal).length ||
    !Number.isSafeInteger(budget) ||
    budget < 0 ||
    new Set(actions.map((a) => a.id)).size !== actions.length ||
    actions.some((a) => !a.id || !numeric(a.needs) || !numeric(a.effects))
  )
    throw Error('Invalid transition');
  const holds = (facts, needs) => entries(needs).every(([k, v]) => facts[k] === v);
  function solve(initial, left) {
    if (holds(initial, goal)) return [];
    return path(
      { facts: initial },
      (n) => holds(n.facts, goal),
      (n) =>
        actions
          .filter((a) => holds(n.facts, a.needs))
          .map((a) => ({ via: a.id, facts: { ...n.facts, ...a.effects } })),
      (n) => JSON.stringify(entries(n.facts).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))),
      left,
    )?.map((n) => n.via);
  }
  const direct = solve(state, budget);
  const skip = (reason) => ({ direct, choice: direct ? 'direct' : 'suspend', reason });
  if (!q.ready) return skip(q.reason);
  if (
    !probe ||
    !numeric(probe.needs) ||
    !numeric(probe.effects) ||
    !holds(state, probe.needs) ||
    !probe.reading
  )
    return skip('unavailable');
  const cost = q.due - q.start;
  if (cost > budget) return skip('budget');
  const branches = Object.values(q.predictions).map((value) => ({
    value,
    plan: solve({ ...state, ...probe.effects, [probe.reading]: value }, budget - cost),
  }));
  if (branches.some((b) => !b.plan)) return { ...skip('no verified return'), branches };
  if (new Set(branches.map((b) => JSON.stringify(b.plan))).size === 1)
    return { ...skip('same continuation'), branches };
  const worst = cost + Math.max(...branches.map((b) => b.plan.length));
  return { choice: !direct || worst < direct.length ? 'probe' : 'direct', direct, branches, worst };
}
