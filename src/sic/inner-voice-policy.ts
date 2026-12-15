// Policies are evaluated over finite, explicitly supplied transition models.
// They can branch only on public results. Model indices never enter a policy.
export type Option = {
  command: string;
  observation?: string; // absent when the discriminant is unreadable
  cost: number; // paid once, including preparation and restoration
  uses?: number;
  outcome: 'credit' | 'local-goal' | 'lost' | readonly Option[];
};
type Live = { options: readonly Option[]; spent: number; resource: number };
export type Plan = { command: string; worstCost: number; branches: Map<string, Plan> };
export type Budget = { steps: number; nodes: number; resource: number; closed: boolean };
export function observablePolicies(models: readonly (readonly Option[])[], budget: Budget) {
  if ([budget.steps, budget.nodes, budget.resource].some((n) => !Number.isSafeInteger(n) || n < 0))
    throw Error('Invalid search bounds');
  let expanded = 0,
    truncated = false,
    incomplete = false;
  function visit(states: Live[], steps: number): Plan[] {
    if (!steps || expanded >= budget.nodes) {
      truncated = true;
      return [];
    }
    expanded++;
    const commands = new Set(states[0]?.options.map((o) => o.command));
    const choices: Plan[] = [];
    for (const command of commands) {
      // Include all possible effects, including nondeterministic outcomes.
      if (!command || !states.every((s) => s.options.some((o) => o.command === command))) continue;
      const groups = new Map<string, Live[]>();
      let worstCost = 0,
        failed = false;
      for (const s of states)
        for (const o of s.options) {
          if (o.command !== command) continue;
          const uses = o.uses ?? 0;
          if (!(Number.isFinite(o.cost) && o.cost >= 0 && Number.isSafeInteger(uses) && uses >= 0))
            throw Error('Invalid option');
          const spent = s.spent + o.cost;
          if (o.outcome === 'lost' || s.resource < uses) {
            failed = true;
            break;
          }
          // Terminate only at the declared public target of this comparison.
          if (o.outcome === 'credit' || o.outcome === 'local-goal') {
            worstCost = Math.max(worstCost, spent);
            continue;
          }
          const key = o.observation ?? '';
          const group = groups.get(key) ?? [];
          group.push({ options: o.outcome, spent, resource: s.resource - uses });
          groups.set(key, group);
        }
      if (failed) continue;
      const branches = new Map<string, Plan>();
      for (const [key, group] of groups) {
        const best = visit(group, steps - 1)[0];
        if (!best) {
          failed = true;
          break;
        }
        branches.set(key, best);
        worstCost = Math.max(worstCost, best.worstCost);
      }
      if (!failed) choices.push({ command, branches, worstCost });
    }
    return choices.sort((a, b) => a.worstCost - b.worstCost);
  }
  incomplete = !budget.closed || !models.length;
  const options = models.length
    ? visit(
        models.map((options) => ({ options, spent: 0, resource: budget.resource })),
        budget.steps,
      )
    : [];
  const status = truncated
    ? 'truncated'
    : options.length
      ? 'witness'
      : incomplete
        ? 'unknown'
        : 'no-policy-in-closed-scope';
  return {
    status,
    options,
    expanded,
    truncated,
    closed: !incomplete,
    residual: 'outside-models-unknown' as const,
  };
}

export function compareProbe(r: ReturnType<typeof observablePolicies>, command: string) {
  const test = r.options.find((o) => o.command === command);
  const without = r.options.find((o) => o.command !== command);
  if (r.truncated || !r.closed || !test || !without) return { status: 'unknown' } as const;
  return { status: 'compared', test, without, netSaving: without.worstCost - test.worstCost } as const;
}

type Restoration = {
  image: string;
  functionalTests: ReadonlyMap<string, string>;
  obligations: readonly string[];
};
export function comparableRestoration(before: Restoration, after: Restoration) {
  const measured =
    before.obligations.length > 0 &&
    before.obligations.every(
      (k) => before.functionalTests.has(k) && before.functionalTests.get(k) === after.functionalTests.get(k),
    );
  return measured &&
    before.image === after.image &&
    after.obligations.every((k) => before.obligations.includes(k)) &&
    before.obligations.every((k) => after.obligations.includes(k))
    ? 'matched-in-scope'
    : 'incomparable';
}
