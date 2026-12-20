import { methodEffects, type PairedCase } from './algebra/method-effect.ts';
import type { Fields } from './algebra/terms.ts';

export const protocol = 'predict-public-change/v1';
type Effect = 'change' | 'still';
type Prediction = { experts: readonly { id: string; guess: Effect }[]; guess?: Effect };
export type Conflict = { facts: Fields; control: Effect; challenger: Effect; local: Effect };
// The roles refer to agreements between predictors, not to concrete controls.
export function conflict({ experts, guess }: Prediction): Conflict | undefined {
  const control = experts.find((e) => e.id === 'control')?.guess;
  if (!control) return;
  const challenger = experts.find((e) => e.guess !== control)?.guess;
  if (!challenger) return;
  const role = (id: string) => {
    const e = experts.find((x) => x.id === id);
    return !e ? 'absent' : e.guess === control ? 'support' : 'challenge';
  };
  return {
    control,
    challenger,
    local: guess ?? control,
    facts: { expected: control, context: role('local'), sequence: role('pair') },
  };
}
// Each frozen prefix contributes one paired comparison. Only blinded,
// independently filtered training cases may be loaded by the evaluator.
export function recall(history: readonly PairedCase[]) {
  if (history.some((h) => h.version !== protocol || h.role !== 'response'))
    throw TypeError('Incompatible memory');
  const compare = methodEffects(history, protocol);
  return (q: Conflict) => {
    const result = compare({
      role: 'response',
      when: q.facts,
      baseline: 'control',
      alternative: 'challenger',
      budget: 4096,
      limit: 1,
      minGroups: 2,
    });
    const prediction =
      result.status === 'prefer' ? (result.method === 'control' ? q.control : q.challenger) : q.local;
    return { prediction, result };
  };
}
