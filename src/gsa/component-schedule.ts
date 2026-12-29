// A fixed component can choose among several local plans. A free component
// is constrained by its actual state only. Local plans never authorize a
// transition: the joint model checks the preconditions on every step.
export function componentSchedule<S, A>(
  start: S,
  plans: readonly (readonly (readonly A[])[])[],
  model: {
    key(s: S): string;
    solved(s: S): boolean;
    apply(s: S, a: A): S | undefined;
    free(s: S): Iterable<A>;
    blocker?(s: S, a: A): number | undefined;
  },
  limit: number,
) {
  type Node = { s: S; cursor: [number, number][]; via?: { p: Node; a: A } };
  const stack: Node[] = [{ s: start, cursor: plans.map(() => [-1, 0]) }];
  const seen = new Set<string>();
  let expanded = 0,
    conflict: [number, number] | undefined;
  while (stack.length) {
    const current = stack.pop()!;
    const { s, cursor } = current;
    if (model.solved(s)) {
      const actions: A[] = [];
      for (let p = current; p.via; p = p.via.p) actions.push(p.via.a);
      return { expanded, actions: actions.reverse() };
    }
    if (expanded >= limit) break;
    const id = cursor.join(';') + '/' + model.key(s);
    if (seen.has(id)) continue;
    seen.add(id);
    expanded++;
    const children: Node[] = [];
    for (const [group, choices] of plans.entries()) {
      const [chosen, index] = cursor[group]!;
      for (const [i, plan] of choices.entries()) {
        if ((chosen >= 0 && chosen !== i) || index >= plan.length) continue;
        const a = plan[index]!,
          next = model.apply(s, a);
        if (next === undefined) {
          const other = model.blocker?.(s, a);
          if (other !== undefined && group !== other) conflict ??= [group, other];
          continue;
        }
        const updated = cursor.slice();
        updated[group] = [i, index + 1];
        children.push({ s: next, cursor: updated, via: { p: current, a } });
      }
    }
    for (const a of model.free(s)) {
      const next = model.apply(s, a);
      if (next !== undefined) children.push({ s: next, cursor, via: { p: current, a } });
    }
    for (const child of children.reverse()) if (stack.length < limit) stack.push(child);
  }
  return { expanded, conflict };
}
