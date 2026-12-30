import { componentCuts } from './component-cuts.ts';
import { generateHubs, type GeneratorOptions, type HubSource } from './hub-generator.ts';
import { transportGraph, type Push, type PushSpace } from './push-portfolio.ts';
import { supplyModel } from './supply-transport.ts';
import type { State } from './push-step.ts';
import type { Trial } from './relay-portfolio.ts';
import { pullOrder, type PullStyle } from './pull-order.ts';

export type HubOptions = GeneratorOptions & {
  macro?: number;
  pockets?: number;
  cycles?: boolean;
  mobilityFirst?: boolean;
  style?: PullStyle;
};

// The start affects eligibility only. Ranking rewards configurations
// which can be approached from many sides and have room for rearrangement.
export function transportHubs(b: PushSpace, options: HubOptions = {}): Trial<State, Push> {
  const { macro = 48, pockets = 4, cycles = true, mobilityFirst = false } = options;
  if (!Number.isSafeInteger(macro) || macro < 1 || !Number.isSafeInteger(pockets) || pockets < 1)
    throw RangeError('Invalid hub parameters');
  return function* (start, target, limit, lease) {
    const { floor, directions } = b,
      goals = target?.boxes ?? b.goals;
    const { reach } = transportGraph(b);
    const inverse = supplyModel(b, start, target);
    const style = options.style ? pullOrder({ ...b, goals }, options.style) : undefined;
    const distance = new Map(goals.map((g) => [g, 0]));
    for (const [p, n] of distance)
      for (const d of directions) if (floor.has(p + d) && !distance.has(p + d)) distance.set(p + d, n + 1);
    const farScale = 1 + floor.size * goals.length,
      mobScale = 1 + directions.length * goals.length;
    function measure(s: State, full: boolean) {
      if (style && full) {
        const { cost, group, regions } = style(s);
        return { cost, group, admit: regions <= pockets };
      }
      const occupied = new Set(s.boxes);
      const free = (p: number) => floor.has(p) && !occupied.has(p);
      let far = 0,
        mobility = 0,
        trapped = 0;
      for (const p of occupied) {
        const count = directions.filter((d) => free(p + d) && free(p + 2 * d)).length;
        if (!count) trapped++;
        mobility += count;
        far += distance.get(p) ?? 0;
      }
      let regions = 1,
        outside = 0;
      if (full) {
        const space = new Set([...floor].filter(free));
        const graph = componentCuts(space, (p) => directions.map((d) => p + d));
        regions = graph.count;
        if (cycles) outside = space.size - graph.cyclic.size;
      }
      const prefix = (regions * (goals.length + 1) + trapped) * (floor.size + 1) + outside;
      const cost = mobilityFirst
        ? (prefix * mobScale - mobility) * farScale - far
        : (prefix * farScale - far) * mobScale - mobility;
      return { cost, group: regions + '/' + Math.floor(trapped / 4), admit: regions <= pockets };
    }
    const source: HubSource<State, Push> = {
      roots: inverse.roots,
      key: inverse.key,
      rank: (s) => measure(s, true),
      *moves(s) {
        for (let i = 0; i < s.boxes.length; i++) {
          const frontier = [{ state: s, actions: [] as Push[] }],
            visited = new Set<string>();
          for (const node of frontier) {
            if (visited.size >= macro) break;
            const x = node.state.boxes[i]!,
              { anchor, parent } = reach(node.state);
            const code = x + '/' + anchor;
            if (visited.has(code)) continue;
            visited.add(code);
            for (const d of directions) {
              const p = x + d,
                q = p + d;
              if (!parent.has(p) || !floor.has(q) || node.state.boxes.includes(q)) continue;
              const boxes = node.state.boxes.slice();
              boxes[i] = p;
              const state = { boxes, player: q };
              if (!inverse.rank(state)) continue;
              const actions = [{ from: p, delta: -d }, ...node.actions];
              yield { state, actions, estimate: measure(state, false).cost };
              if (macro > 1) frontier.push({ state, actions });
            }
          }
        }
      },
    };
    return yield* generateHubs(source, start, limit, lease, options);
  };
}
