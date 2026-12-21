// Finite contingent planning. A command must have a bounded continuation
// in every surviving hypothesis. Actions partition models by public outcome.
export function policy(worlds, state, goal, budget, { sense = true } = {}) {
  if (!worlds.length) return null;
  if (state === goal) return { cost: 0 };
  if (budget <= 0) return null;
  const options = [];
  const actions = Object.keys(worlds[0][state] ?? {});
  for (const action of actions) {
    const branches = new Map();
    let safe = true;
    for (const w of worlds) {
      const next = w[state]?.[action];
      if (next == null) {
        safe = false;
        break;
      }
      if (!branches.has(next)) branches.set(next, []);
      branches.get(next).push(w);
    }
    if (!safe || (!sense && branches.size > 1)) continue;
    const futures = [];
    for (const [next, subset] of branches) {
      if (next === state && subset.length === worlds.length) {
        safe = false;
        break;
      }
      const plan = policy(subset, next, goal, budget - 1, { sense });
      if (!plan) {
        safe = false;
        break;
      }
      futures.push({ next, plan });
    }
    if (safe) options.push({ action, cost: 1 + Math.max(...futures.map((b) => b.plan.cost)), futures });
  }
  return options.sort((a, b) => a.cost - b.cost || a.futures.length - b.futures.length)[0] ?? null;
}
export function execute(plan, initial, goal, step) {
  let state = initial;
  const log = [];
  while (plan?.action) {
    const actual = step(state, plan.action);
    log.push({ action: plan.action, actual });
    plan = plan.futures.find((f) => f.next === actual)?.plan;
    state = actual;
  }
  return { log, state, reached: goal === state, unexpected: plan == null };
}
