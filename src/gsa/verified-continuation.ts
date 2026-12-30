/** A plan projected in a simpler world is a candidate. Replay it under
 * the current transition law, charging the command cost at each step.
 * An invalid, overlong or incomplete suffix is not a deadlock proof.
 * The projector is pure, with undefined denoting an inadmissible step.
 * Optional satisfaction counts are diagnostic, never a pruning rule.
 */
export function verifyContinuation<S, A>(
  start: S,
  actions: readonly A[],
  remaining: number,
  advance: (state: S, action: A, index: number) => S | undefined,
  terminal: (state: S) => boolean,
  options?: {
    price?: (state: S, action: A, index: number) => number;
    satisfied?: (state: S) => number;
  },
) {
  if (!Number.isSafeInteger(remaining) || remaining < actions.length) return;
  const pending: { step: number; paid: number; count: number }[] = [];
  const recovered: { step: number; after: number; cost: number }[] = [];
  let state = start, spent = 0;
  for (const [index, action] of actions.entries()) {
    if (terminal(state)) return;
    const price = options?.price?.(state, action, index) ?? 1;
    if (!Number.isSafeInteger(price) || price < 1 || price > remaining - spent) return;
    const next = advance(state, action, index);
    if (next === undefined) return;
    spent += price;
    if (options?.satisfied) {
      const count = options.satisfied(state), after = options.satisfied(next);
      if (!Number.isSafeInteger(count) || !Number.isSafeInteger(after)) return;
      if (after < count) pending.push({ step: index, paid: spent, count });
      while (pending.length && pending.at(-1)!.count <= after) {
        const loss = pending.pop()!;
        recovered.push({ step: loss.step, after: index, cost: spent - loss.paid });
      }
    }
    state = next;
  }
  return terminal(state) ? { state, spent, recovered, pending } : undefined;
}
