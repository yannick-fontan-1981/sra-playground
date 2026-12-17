import { cooperativeSuffix } from './inner-voice-viability.ts';
import { fact, witnesses } from './algebra/inference.ts';
import { relayAxes } from './observed-relay-plan.ts';
import type { Board, Intent } from './context-board.ts';
import type { NativeExecution } from '../logos-engine/v6-native-types.ts';

export type Support = { above: number[]; pairs: [number, number][] };

// In the key a surface can denote another agent. Join on its observed
// appearance, not its ordinal or the location of its first instance.
export function supportBindings(roles: readonly { ink: number; surfaces: readonly number[] }[]) {
  const rider = { variable: 'rider' },
    carrier = { variable: 'carrier' },
    ink = { variable: 'ink' };
  const source = roles.flatMap((r, i) => [
    fact('actor', { carrier: i, ink: r.ink }, 'swatch/' + i),
    ...r.surfaces.map((value) => fact('surface', { rider: i, ink: value }, 'band/' + i)),
  ]);
  const result = witnesses(
    source,
    [
      { predicate: 'actor', pattern: { carrier, ink } },
      { predicate: 'surface', pattern: { rider, ink } },
    ],
    512,
    { distinct: ['rider', 'carrier'] },
  );
  if (result.status !== 'complete' || !result.value.length) return;
  const pairs: [number, number][] = result.value.map((p) => [
    Number(p.values.rider),
    Number(p.values.carrier),
  ]);
  return { pairs, above: roles.map((_, i) => i) };
}
export function atSite(b: Board, n: number) {
  return b.delivery?.support?.above.find((i) => b.positions[i] === n) ?? b.positions.indexOf(n);
}

// Only co-located roles have an order. Two disjoint configurations with
// opposite movement histories must coalesce in the search.
function poseKey(b: Board) {
  const d = b.delivery!;
  const occupied = b.positions.map((n) => atSite(b, n));
  return JSON.stringify([b.positions, occupied, b.active, b.cells, d.layers ?? {}]);
}
export async function planSupports(
  b: Board,
  advance: (b: Board, i: Intent) => Board | undefined,
  host?: NativeExecution,
) {
  const roles = b.grid.roles,
    { targets, arrivals } = b.delivery!;
  const goal = (s: Board) =>
    arrivals.every((i) => s.positions[i] === roles[i]!.goal) &&
    targets.every((ns, i) => ns.every((n) => s.cells[n] === roles[i]!.load));
  const result = await cooperativeSuffix<Board, Intent>(
    b,
    {
      key: poseKey,
      goal,
      rank: (s) =>
        arrivals.filter((i) => s.positions[i] !== roles[i]!.goal).length +
        targets.reduce((count, ns, i) => count + ns.filter((n) => s.cells[n] !== roles[i]!.load).length, 0),
      *expand(state) {
        for (let gap = 0; gap < roles.length; gap++) {
          const actor = (state.active + gap) % roles.length;
          for (const axis of relayAxes) {
            const command = { actor, axis },
              after = advance(state, command);
            if (after) yield { after, command, cost: 1 + gap };
          }
        }
      },
    },
    { gestures: 128, nodes: 4096, width: 256 },
    host,
  );
  if (result?.status !== 'witness')
    return { diagnosis: { kind: 'unresolved' as const, stage: 'replay' as const } };
  const steps = result.path.map((edge) => edge.command);
  const preparations = steps.filter((step, i) => step.actor !== (steps[i - 1]?.actor ?? b.active)).length;
  return { diagnosis: { kind: 'interleaved' as const, preparations, partial: 0 }, steps };
}
