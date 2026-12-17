import { contingentPlan } from './contingent.ts';
import { advanceBelief, type Belief } from './hidden-states.ts';
import { checkBudget } from './relations.ts';

// Each law can have a different unobserved successor even when all
// predictions have the same visible value. Keep these alternatives together.
export type Dynamics<S> = {
  key: (state: S) => string;
  inputs: readonly string[];
  step: (state: S, input: string) => { state: S; projection: string | null };
  safe?: (state: S, input: string) => boolean;
};
const legal = <S>(worlds: Belief<S>['worlds'], model: Dynamics<S>) =>
  model.inputs.filter((input) => worlds.every((w) => model.safe?.(w.state, input) ?? true));

export function inquire<S>(
  prior: Belief<S>,
  model: Dynamics<S>,
  remaining: number,
  limit: number,
  achieved: (worlds: Belief<S>['worlds']) => boolean = (worlds) => worlds.length === 1,
) {
  if (!prior.worlds.length) return { status: 'outside' } as const;
  type Worlds = Belief<S>['worlds'];
  const key = (s: Worlds) => JSON.stringify(s.map((w) => [w.id, model.key(w.state)]));
  // contingentPlan asks for one successor per law. Share all simulations of a
  // question, and group only on visible responses (never on hidden state).
  const projected = new WeakMap<Worlds, Map<string, Map<string, { state: Worlds; value: string }>>>();
  const initial = new Map<string, Map<S, ReturnType<typeof model.step>>>();
  const proposal = contingentPlan<Worlds>({
    source: prior.source,
    subject: prior.subject,
    start: prior.worlds,
    key,
    remaining,
    limit,
    models: prior.worlds.map((w) => w.id),
    available: (ws) => legal(ws, model),
    achieved: (s) => achieved(s),
    project(ws, id, input) {
      let cached = projected.get(ws);
      if (!cached) {
        cached = new Map();
        projected.set(ws, cached);
      }
      let responses = cached.get(input);
      if (!responses) {
        const groups = new Map<string, { id: string; state: S }[]>();
        responses = new Map();
        cached.set(input, responses);
        for (const w of ws) {
          const next = model.step(w.state, input);
          if (ws === prior.worlds) {
            const predicted = initial.get(input) ?? new Map<S, ReturnType<typeof model.step>>();
            predicted.set(w.state, next);
            initial.set(input, predicted);
          }
          if (next.projection === null) continue;
          const value = next.projection;
          const group = groups.get(value) ?? [];
          group.push({ id: w.id, state: next.state });
          groups.set(value, group);
          responses.set(w.id, { value, state: group });
        }
      }
      return responses.get(id);
    },
  });
  if (!proposal) return { status: 'invalid' } as const;
  if (proposal.status !== 'plan') return proposal;
  const receipt = proposal.choice.forecasts;
  return {
    ...proposal,
    accept: (result: Parameters<typeof advanceBelief<S>>[1]) => {
      if (result.input !== receipt.input) return;
      return advanceBelief(prior, result, (state) => initial.get(receipt.input)!.get(state)!);
    },
  };
}

// Breadth-first product of two finite machines. Exhausting the full
// reachable product proves observational equivalence for these controls
// only. A cutoff or missing prediction cannot prove it.
export function distinguish<S>(left: S, right: S, model: Dynamics<S>, limit: number) {
  checkBudget(limit);
  const key = (a: S, b: S) => JSON.stringify([model.key(a), model.key(b)]);
  const queue = [{ left, right, path: [] as string[] }],
    seen = new Set([key(left, right)]);
  let examined = 0,
    missing = false;
  for (const pair of queue) {
    const inputs = legal(
      [
        { id: 'left', state: pair.left },
        { id: 'right', state: pair.right },
      ],
      model,
    );
    for (const input of inputs) {
      if (examined === limit) return { status: 'incomplete', examined } as const;
      examined++;
      const a = model.step(pair.left, input),
        b = model.step(pair.right, input);
      if (a.projection === null || b.projection === null) {
        missing = true;
        continue;
      }
      const path = [...pair.path, input];
      if (a.projection !== b.projection)
        return { status: 'contrast', path, examined, answers: [a.projection, b.projection] } as const;
      const label = key(a.state, b.state);
      if (!seen.has(label)) {
        queue.push({ left: a.state, right: b.state, path });
        seen.add(label);
      }
    }
  }
  return { status: missing ? 'unknown' : 'equivalent', examined, pairs: seen.size } as const;
}
