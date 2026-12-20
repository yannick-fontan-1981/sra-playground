import { backwardPlan } from './algebra/regression.ts';
import type { Step } from './gsa-composition.ts';

// A question names a result. Facts are local to one observation or one explicit query.
// No ambient facts, hidden callbacks or execution of unrelated methods.
export type Recipe = {
  id: string;
  needs: readonly string[];
  gives: string;
  apply: (...values: unknown[]) => unknown;
};
export type Route = {
  status: 'answer' | 'missing' | 'budget' | 'abstain';
  steps: string[];
  refused: string[];
  expanded: number;
  value?: unknown;
};
export function via<I, O>(needs: string, gives: string, step: Step<I, O>): Recipe {
  if (step.ids.length !== 1) throw TypeError('Use elementary steps');
  return { id: step.ids[0]!, needs: [needs], gives, apply: (x) => step.run(x as I) };
}
export function router(recipes: readonly Recipe[]) {
  const available = new Map<string, Recipe>(),
    producers = new Map<string, Recipe[]>();
  for (const r of recipes) {
    if (!r.id || !r.gives || r.needs.some((n) => !n) || available.has(r.id))
      throw Error('Invalid or repeated recipe ' + r.id);
    const op = Object.freeze({ ...r, needs: Object.freeze([...r.needs]) });
    available.set(op.id, op);
    const prior = producers.get(op.gives) ?? [];
    prior.push(op);
    producers.set(op.gives, prior);
  }
  return function resolve(facts: ReadonlyMap<string, unknown>, question: string, limit = 64): Route {
    if (!question || !Number.isSafeInteger(limit) || limit < 1 || limit > 100000)
      throw RangeError('Invalid question or budget');
    const known = new Map([...facts].filter(([, v]) => v !== undefined));
    const steps: string[] = [],
      refused: string[] = [];
    let expanded = 0;
    const stop = (status: Route['status']): Route => ({ status, steps, refused, expanded });
    while (!known.has(question)) {
      const remaining = limit - expanded;
      if (!remaining) return stop('budget');
      // Restrict the backward search to this goal's cone. Replan only on abstention.
      const wanted = new Set([question]),
        ops = [];
      for (const need of wanted) {
        if (known.has(need)) continue;
        for (const recipe of producers.get(need) ?? []) {
          if (refused.includes(recipe.id)) continue;
          for (const input of recipe.needs) wanted.add(input);
          ops.push({ id: recipe.id, needs: recipe.needs, adds: [need] });
        }
      }
      const plan = backwardPlan([...known.keys()], [question], ops, remaining);
      if (!plan) throw Error('Invalid routing graph');
      expanded += plan.expanded;
      if (plan.status === 'incomplete') return stop('budget');
      if (plan.status !== 'plan') return stop(refused.length ? 'abstain' : 'missing');
      for (const { operator } of plan.chain) {
        const op = available.get(operator.id)!;
        if (known.has(op.gives)) continue;
        if (!op.needs.every((k) => known.has(k))) throw Error('Unproven routing dependency');
        const result = op.apply(...op.needs.map((k) => known.get(k)));
        if (result === undefined) {
          refused.push(op.id);
          break;
        }
        known.set(op.gives, result);
        steps.push(op.id);
      }
    }
    return { ...stop('answer'), value: known.get(question) };
  };
}
