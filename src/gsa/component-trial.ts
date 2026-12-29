import { componentSchedule } from './component-schedule.ts';
import { pushSteps, transportGraph, type Push, type PushSpace } from './push-portfolio.ts';
import type { State } from './push-step.ts';
import type { Trial } from './relay-portfolio.ts';

// A box can move between two live cells only if they share a component
// here. Static reachability ignores all loads, so this partition can
// over-connect components but cannot split a possible path.
export function componentTrial(b: PushSpace): Trial<State, Push> {
  const { floor, directions } = b;
  const { reach, edges } = transportGraph(b);
  function extend(seed: number[], pull: boolean) {
    const group = new Set(seed);
    for (const p of group)
      for (const d of directions)
        if (floor.has(p + d) && floor.has(p + (pull ? 2 * d : -d))) group.add(p + d);
    return group;
  }
  return function* (start, target, limit, lease) {
    const goals = target?.boxes ?? b.goals;
    const sources = extend(start.boxes, false),
      destinations = extend(goals, true);
    const live = new Set([...sources].filter((p) => destinations.has(p)));
    const remaining = new Set(live),
      groups: Set<number>[] = [];
    for (const seed of remaining) {
      const component = new Set([seed]);
      for (const p of component) {
        remaining.delete(p);
        for (const d of directions)
          if (remaining.has(p + d) && (floor.has(p - d) || floor.has(p + 2 * d))) component.add(p + d);
      }
      if (start.boxes.some((p) => component.has(p))) groups.push(component);
    }
    let expanded = 0;
    const local = (g: Set<number>) => start.boxes.filter((p) => g.has(p));
    const active = (g: Set<number>) => local(g).some((p) => !goals.includes(p));
    if (groups.filter(active).length < 2) return { status: 'budget', expanded };
    while (groups.length && expanded < limit) {
      const plans: Push[][][] = groups.map(() => []);
      const free = new Set<number>();
      const id = (p: number) => groups.findIndex((g) => g.has(p));
      let conflict: [number, number] | undefined;
      for (const [i, g] of groups.entries()) {
        const boxes = local(g),
          slots = goals.filter((p) => g.has(p));
        if (boxes.length !== slots.length) return { status: 'budget', expanded };
        let combinations = 1;
        for (let n = 1; n <= boxes.length && combinations <= 16; n++)
          combinations = (combinations * (g.size - n + 1)) / n;
        if (!active(g) || combinations <= 16) {
          free.add(i);
          continue;
        }
        // Try the other loads both removed and fixed at their initial sites.
        // Each local solver has a bounded share of the remaining expansions.
        const alternatives = plans[i]!;
        for (const [index, policy] of (['macro', 'novelty', 'fa2'] as const).entries()) {
          const cap = Math.min(512 * 4 ** index, Math.floor((limit - expanded) / (groups.length - i + 1)));
          if (cap < 1) break;
          const fixed = start.boxes.filter(
            (p) => !g.has(p) && (index === 2 || !active(groups[id(p)] ?? new Set())),
          );
          const space = {
            ...b,
            floor: new Set([...floor].filter((p) => !fixed.includes(p))),
            goals: slots,
            solved: (s: State) => s.boxes.every((p) => slots.includes(p)),
          };
          const it = pushSteps(space, { player: start.player, boxes }, cap, policy, {
            lease: { bytes: Math.floor(lease.bytes / 2), mail: [] },
          });
          let step = it.next();
          while (!step.done) {
            // A local witness is not a witness for the full problem.
            yield {
              ...step.value,
              stored: lease.bytes,
              request: lease.bytes,
              expanded: expanded + step.value.expanded,
              witnesses: [],
            };
            step = it.next();
          }
          expanded += step.value.expanded;
          if (step.value.status === 'solved') {
            const route = step.value.actions;
            if (!alternatives.some((other) => JSON.stringify(other) === JSON.stringify(route)))
              alternatives.push(route);
          }
        }
        if (!alternatives.length) free.add(i);
      }
      const cap = Math.min(
        Math.floor(lease.bytes / (2048 + 128 * groups.length)),
        Math.floor((limit - expanded) / Math.max(1, groups.length - 1)),
      );
      if (cap <= 0) break;
      const trial = componentSchedule<State, Push>(
        start,
        plans,
        {
          key: (s) =>
            s.boxes
              .slice()
              .sort((a, b) => a - b)
              .join(',') +
            '/' +
            reach(s).anchor,
          solved: (s) =>
            s.boxes.every((p) => goals.includes(p)) && (!target || reach(s).parent.has(target.player)),
          apply(s, { from, delta }) {
            const dest = from + delta;
            if (
              !s.boxes.includes(from) ||
              s.boxes.includes(dest) ||
              !live.has(dest) ||
              !reach(s).parent.has(from - delta)
            )
              return;
            return { player: from, boxes: s.boxes.map((p) => (p === from ? dest : p)) };
          },
          *free(s) {
            for (const [a] of edges(s, false))
              if (free.has(id(a.from)) && live.has(a.from + a.delta)) yield a;
          },
          blocker(s, a) {
            const area = reach(s).parent;
            for (const p of s.boxes) {
              if (id(p) === id(a.from) || id(p) < 0 || !directions.some((d) => area.has(p + d))) continue;
              if (reach({ ...s, boxes: s.boxes.filter((q) => q !== p) }).parent.has(a.from - a.delta))
                return id(p);
            }
          },
        },
        cap,
      );
      expanded += trial.expanded;
      if (trial.actions) return { status: 'solved', expanded, actions: trial.actions };
      conflict = trial.conflict;
      if (!conflict) break;
      const [left, right] = conflict;
      for (const p of groups[right]!) groups[left]!.add(p);
      groups.splice(right, 1);
    }
    return { status: 'budget', expanded };
  };
}
