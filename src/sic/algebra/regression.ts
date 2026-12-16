// Positive finite facts. Different producers are alternatives, each
// producer requires the whole conjunction. Facts carry no game semantics.
export type Operator = {
  id: string;
  needs: readonly string[];
  adds: readonly string[];
  removes?: readonly string[];
};

export function regress(needs: readonly string[], op: Operator) {
  const adds = new Set(op.adds);
  if (!needs.some((n) => adds.has(n)) || op.removes?.some((n) => needs.includes(n))) return;
  return [...new Set([...needs.filter((n) => !adds.has(n)), ...op.needs])].sort();
}

type Node = { needs: string[]; next?: Node; action?: Operator };

// A shortest chain in number of abstract operators. A projection of this
// chain still has to be checked against the simulator and real action budget.
export function backwardPlan(
  known: readonly string[],
  goal: readonly string[],
  operators: readonly Operator[],
  limit: number,
) {
  if (
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 100000 ||
    !goal.length ||
    new Set(operators.map((op) => op.id)).size !== operators.length ||
    operators.some((op) => !op.id || !op.adds.length || op.removes?.some((n) => op.adds.includes(n)))
  )
    return;
  const initial = new Set(known);
  const start = [...new Set(goal)].sort();
  const seen = new Set([JSON.stringify(start)]);
  const queue: Node[] = [{ needs: start }];
  let expanded = 0;
  let truncated = false;
  for (const node of queue) {
    if (node.needs.every((n) => initial.has(n))) {
      const chain: { operator: Operator; before: string[]; after: string[] }[] = [];
      for (let n = node; n.action && n.next; n = n.next)
        chain.push({ operator: n.action, before: n.needs, after: n.next.needs });
      return { status: 'plan' as const, chain, expanded };
    }
    expanded++;
    for (const op of operators) {
      const needs = regress(node.needs, op);
      if (!needs) continue;
      const key = JSON.stringify(needs);
      if (seen.has(key)) continue;
      if (queue.length >= limit) {
        truncated = true;
        continue;
      }
      seen.add(key);
      queue.push({ needs, action: op, next: node });
    }
  }
  return { status: truncated ? ('incomplete' as const) : ('unreachable' as const), expanded };
}
