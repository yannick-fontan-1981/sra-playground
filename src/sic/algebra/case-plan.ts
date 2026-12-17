// A fragment is a locally witnessed change, never a script. The caller
// supplies the interacting facts, including unchanged requirements. All
// varying values (even the input) must be grounded by the visible context.
import { canonical } from '../../logos-engine/canonical.ts';
import { abstractEpisode, relationalMemory, type Episode } from './analogy.ts';
import { type Evidence } from './inference.ts';
import { backwardPlan, type Operator } from './regression.ts';
import { instantiate, type Fields } from './terms.ts';

export type Fragment = { event: Episode; before: readonly Evidence[]; after: readonly Evidence[] };
const key = (p: string, v: Fields) => canonical([p, v]);
const observed = (e: Evidence) =>
  !e.negative && !!e.sources.length && !e.exclusions.length && !e.rules.length;
const symbol = (e: Evidence) => key(e.predicate, e.values);
export function rememberChanges(archive: readonly Fragment[]) {
  const cases = archive.filter((c) => c.event.basis === 'observed');
  const retrieve = relationalMemory(cases.map((c) => c.event));
  const changes = new Map(
    cases
      .filter((c) => !c.event.result.negative)
      .map(({ event, before, after }) => {
        if (
          ![...before, ...after].every(observed) ||
          event.premises.some((e) => !observed(e)) ||
          !Object.hasOwn(event.result.values, 'input')
        )
          throw new TypeError('Need witnessed changes and controls');
        const transform = abstractEpisode(event).role;
        const prior = before.map(transform),
          result = after.map(transform);
        return [
          event.receipt,
          (bindings: Fields) => {
            const ground = (t: ReturnType<typeof transform>) =>
              key(t.predicate, instantiate(t.pattern, bindings));
            const needs = prior.map(ground),
              next = result.map(ground);
            return {
              needs,
              adds: next.filter((k) => !needs.includes(k)),
              removes: needs.filter((k) => !next.includes(k)),
            };
          },
        ];
      }),
  );
  const predicates = [...new Set(cases.map((c) => c.event.result.predicate))];
  return (
    context: readonly Evidence[],
    initial: readonly Evidence[],
    goals: readonly Evidence[],
    limit: number,
  ) => {
    if (
      !initial.every(observed) ||
      goals.some((g) => g.negative) ||
      context.some((e) => e.rules.length || e.exclusions.length)
    )
      return;
    // Conflicted context must not become a positive precondition. Keep
    // local negatives so that they can also veto the suggested outcome.
    const denied = new Set(context.filter((e) => e.negative).map(symbol));
    const usable = context.filter((e) => e.negative || !denied.has(symbol(e)));
    if (initial.some((e) => denied.has(symbol(e)))) return;
    const grounded = new Map<
      string,
      { op: Operator; input: string; receipts: Set<string>; sources: Set<string> }
    >();
    const effects = new Map<string, Set<string>>();
    let compared = 0;
    for (const predicate of predicates) {
      const matches = retrieve(usable, predicate, limit - compared);
      compared += matches.compared;
      if (matches.status !== 'complete') return { status: 'incomplete', compared } as const;
      for (const proposed of matches.predictions) {
        const input = proposed.values.input;
        if (typeof input !== 'string' || !input || !['hypothesis', 'confirmed'].includes(proposed.status))
          continue;
        for (const witness of proposed.matches) {
          const conclusion = changes.get(witness.receipt);
          if (!conclusion) continue;
          const { needs, adds, removes } = conclusion(witness.bindings);
          if (!adds.length) continue;
          const condition = canonical([input, needs.sort()]);
          const id = canonical([condition, adds.sort(), removes.sort()]);
          const alternatives = effects.get(condition) ?? new Set<string>();
          alternatives.add(id);
          effects.set(condition, alternatives);
          const current = grounded.get(id) ?? {
            op: { id, needs, adds, removes },
            input,
            receipts: new Set<string>(),
            sources: new Set<string>(),
          };
          current.receipts.add(witness.receipt);
          for (const s of witness.sources) current.sources.add(s);
          grounded.set(id, current);
        }
      }
    }
    const valid = [...effects.values()].filter((s) => s.size === 1).map((s) => grounded.get([...s][0]!)!.op);
    if (compared >= limit) return { status: 'incomplete', compared } as const;
    const plan = backwardPlan(initial.map(symbol), goals.map(symbol), valid, limit - compared);
    if (!plan) return;
    if (plan.status !== 'plan')
      return {
        status: plan.status === 'incomplete' ? 'incomplete' : 'no-witness',
        compared,
        expanded: plan.expanded,
      } as const;
    const steps = plan.chain.map(({ operator }) => {
      const { input, receipts, sources } = grounded.get(operator.id)!;
      return { input, receipts: [...receipts], sources: [...sources], operator };
    });
    return { status: 'proposal', steps, compared, expanded: plan.expanded } as const;
  };
}
