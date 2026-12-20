import { fact, witnesses } from './algebra/inference.ts';
import type { Board, Intent } from './context-board.ts';
import { permitted } from './context-material.ts';
import { relayAxes } from './observed-relay-plan.ts';

// Which missing permissions could a mobile support supply? Close only
// the explicit access table of this hypothesis, never the observation.
export function stanceRequirements(board: Board) {
  const roles = board.grid.roles;
  const rider = { variable: 'rider' },
    carrier = { variable: 'carrier' },
    surface = { variable: 'surface' };
  const result = witnesses(
    [
      ...(board.delivery?.support?.pairs ?? []).map(([rider, carrier]) =>
        fact('supports', { rider, carrier }, 'observed-pair/' + rider + '/' + carrier),
      ),
      ...roles.flatMap((r, carrier) =>
        [...new Set([r.floor, ...(r.surfaces ?? []), ...(r.pass === undefined ? [] : [r.pass])])].map(
          (surface) => fact('access', { carrier, surface }, 'role-key/' + carrier),
        ),
      ),
    ],
    [
      { predicate: 'supports', pattern: { rider, carrier } },
      { predicate: 'access', pattern: { carrier, surface } },
      { predicate: 'access', pattern: { carrier: rider, surface }, absent: true },
    ],
    4096,
    { closed: ['access'], distinct: ['rider', 'carrier'] },
  );
  if (result.status !== 'complete') return;
  return result.value;
}

type Step = (b: Board, i: Intent) => Board | undefined;

// Search across changes to the problem: a push, a final arrival, or
// making a new stance available. Approach paths contain only walks.
export function stanceExpansion(initial: Board, advance: Step) {
  const needs = stanceRequirements(initial);
  if (!needs) return;
  const { roles } = initial.grid;
  const { arrivals } = initial.delivery!;
  return function* expand(b: Board) {
    for (let gap = 0; gap < roles.length; gap++) {
      const actor = (b.active + gap) % roles.length;
      const seen = new Set([b.positions[actor]!]);
      const queue: { state: Board; steps: Intent[] }[] = [{ state: b, steps: [] }];
      for (const { state, steps } of queue) {
        for (const axis of relayAxes) {
          const intent = { actor, axis };
          const entry = state.positions[actor]! + axis;
          const site = b.delivery?.links?.exits[entry] ?? entry;
          const pulling =
            state.delivery?.pulls?.includes(actor) &&
            state.cells[state.positions[actor]! - axis] === roles[actor]!.load;
          if (!pulling && seen.has(site)) continue;
          const after = advance(state, intent);
          if (!after) continue;
          const command = [...steps, intent];
          if (after.cells === state.cells) {
            seen.add(site);
            queue.push({ state: after, steps: command });
            const goal = arrivals.includes(actor) && roles[actor]!.goal === site;
            const support = needs.some(
              ({ values: v }) =>
                v.carrier === actor &&
                v.surface === b.cells[site] &&
                relayAxes.some(
                  (d) =>
                    permitted(roles[Number(v.rider)]!, b.cells[site + d]) ||
                    b.cells[site + d] === roles[Number(v.rider)]!.load,
                ),
            );
            if (!goal && !support && b.delivery?.links?.plate !== site) continue;
          }
          yield { after, command, cost: gap + command.length };
        }
      }
    }
  };
}
