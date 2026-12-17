import { checkBudget } from './relations.ts';

// Accessibility need not be reflexive: a mistaken observer can be certain
// of a counterfactual world. The actual world is retained separately.
type Alternatives = Readonly<Record<string, readonly string[]>>;
export type World<S> = { id: string; state: S; possible: Alternatives };
export type Event<S> = { id: string; enabled: (s: S) => boolean; apply: (s: S) => S; possible: Alternatives };
export type Perspective<S> = { actual: string; worlds: readonly World<S>[] };
export function updateViews<S>(
  view: Perspective<S>,
  events: readonly Event<S>[],
  event: string,
  budget: number,
) {
  checkBudget(budget);
  const worlds = new Map(view.worlds.map((w) => [w.id, w])),
    actions = new Map(events.map((e) => [e.id, e]));
  if (
    worlds.size !== view.worlds.length ||
    actions.size !== events.length ||
    !worlds.has(view.actual) ||
    !actions.has(event)
  )
    return;
  const key = (w: string, e: string) => JSON.stringify([w, e]);
  const states = new Map<string, { world: World<S>; change: Event<S> }>();
  let work = 0;
  for (const world of worlds.values())
    for (const change of actions.values()) {
      if (work === budget) return { status: 'incomplete', work } as const;
      work++;
      if (change.enabled(world.state)) states.set(key(world.id, change.id), { world, change });
    }
  const actual = key(view.actual, event);
  if (!states.has(actual)) return { status: 'impossible', work } as const;
  const next: World<S>[] = [];
  for (const [id, { world, change }] of states) {
    const possible: Record<string, string[]> = Object.create(null);
    for (const [agent, ws] of Object.entries(world.possible)) {
      if (!Object.hasOwn(change.possible, agent)) return;
      const ids = new Set<string>();
      for (const w of ws)
        for (const e of change.possible[agent]!) {
          if (work === budget) return { status: 'incomplete', work } as const;
          work++;
          if (!worlds.has(w) || !actions.has(e)) return;
          if (states.has(key(w, e))) ids.add(key(w, e));
        }
      possible[agent] = [...ids];
    }
    next.push({ id, state: change.apply(world.state), possible });
  }
  return { status: 'updated', work, actual, worlds: next } as const;
}

export function believes<S>(view: Perspective<S>, agent: string, claim: (s: S) => boolean) {
  const map = new Map(view.worlds.map((w) => [w.id, w]));
  const options = map.get(view.actual)?.possible[agent];
  if (!Array.isArray(options) || !options.length || options.some((id) => !map.has(id))) return;
  return options.every((id) => claim(map.get(id)!.state));
}

// A normal form game. Return pure best responses and security levels,
// without assuming that the other player's interests mirror our own.
export function strategies(matrix: readonly (readonly (readonly [number, number])[])[]) {
  const n = matrix[0]?.length;
  if (!n || matrix.some((row) => row.length !== n || row.some((pair) => !pair.every(Number.isFinite))))
    return;
  const columnBest = matrix[0]!.map((_, j) => Math.max(...matrix.map((row) => row[j]![0])));
  const floor = matrix.map((row) => Math.min(...row.map((pair) => pair[0])));
  const security = Math.max(...floor);
  const maximin = floor.flatMap((v, i) => (v === security ? [i] : []));
  const equilibria = matrix.flatMap((row, i) => {
    const rowBest = Math.max(...row.map((p) => p[1]));
    return row.flatMap(([a, b], j) => (a === columnBest[j] && b === rowBest ? [[i, j]] : []));
  });
  return { security, maximin, equilibria };
}
