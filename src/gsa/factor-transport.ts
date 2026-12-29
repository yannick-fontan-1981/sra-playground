import type { PushSpace, Push } from './push-portfolio.ts';
import type { State } from './push-step.ts';

// Search valid interleavings of independent plans. The resource that can
// still couple two plans is access to their next precondition.
export function interleave<S, A>(
  initial: S,
  plans: readonly A[][],
  apply: (s: S, a: A) => S | undefined,
  key: (s: S) => string,
  limit: number,
) {
  const index = plans.map(() => 0),
    path: A[] = [],
    seen = new Set<string>();
  const total = plans.reduce((n, p) => n + p.length, 0);
  let expanded = 0;
  function visit(s: S): boolean {
    if (path.length === total) return true;
    if (expanded >= limit) return false;
    const k = index.join(',') + '/' + key(s);
    if (seen.has(k)) return false;
    seen.add(k);
    expanded++;
    for (const [i, plan] of plans.entries()) {
      const j = index[i]!;
      if (j >= plan.length) continue;
      const a = plan[j]!,
        next = apply(s, a);
      if (next === undefined) continue;
      index[i] = j + 1;
      path.push(a);
      if (visit(next)) return true;
      index[i] = j;
      path.pop();
    }
    return false;
  }
  return { actions: total <= 2048 && visit(initial) ? path : undefined, expanded };
}

type Subsolve = (b: PushSpace, start: State, n: number) => { actions?: Push[]; expanded: number };
export function factorTransport(
  b: PushSpace,
  start: State,
  sites: number[],
  limit: number,
  access: (s: State) => { anchor: number; parent: Map<number, number> },
  solve: Subsolve,
) {
  const remaining = new Set(sites),
    groups: Set<number>[] = [];
  for (const root of remaining) {
    const group = new Set([root]);
    for (const p of group) {
      remaining.delete(p);
      for (const d of b.directions)
        if (remaining.has(p + d) && (b.floor.has(p - d) || b.floor.has(p + 2 * d))) group.add(p + d);
    }
    groups.push(group);
  }
  let expanded = 0;
  const active = groups.filter((g) => start.boxes.some((p) => g.has(p) && !b.goals.includes(p)));
  if (active.length < 2) return { expanded };
  const parts = (g: Set<number>) => ({
    goals: b.goals.filter((p) => g.has(p)),
    boxes: start.boxes.filter((p) => g.has(p)),
  });
  const apply = (s: State, a: Push) => {
    const { from, delta } = a;
    if (
      !s.boxes.includes(from) ||
      !access(s).parent.has(from - delta) ||
      s.boxes.includes(from + delta) ||
      !b.floor.has(from + delta)
    )
      return;
    return { player: from, boxes: s.boxes.map((p) => (p === from ? p + delta : p)) };
  };
  // If a relaxed solution blocks access, retry with other loads as walls.
  // Any remaining conflicts are handed to the full joint search.
  for (const lock of [false, true]) {
    const plans: Push[][] = [];
    for (const g of active) {
      const { boxes, goals } = parts(g);
      if (goals.length !== boxes.length || expanded >= limit) return { expanded };
      const floor = lock
        ? new Set([...b.floor].filter((p) => !start.boxes.includes(p) || g.has(p)))
        : b.floor;
      const result = solve(
        { ...b, floor, goals, solved: (s) => s.boxes.every((x) => goals.includes(x)) },
        { player: start.player, boxes },
        Math.floor((limit - expanded) / (active.length - plans.length + 1)),
      );
      expanded += result.expanded;
      if (!result.actions) break;
      plans.push(result.actions);
    }
    if (plans.length !== active.length) continue;
    const schedule = interleave(start, plans, apply, (s) => String(access(s).anchor), limit - expanded);
    expanded += schedule.expanded;
    if (schedule.actions) return { actions: schedule.actions, expanded };
  }
  return { expanded };
}
