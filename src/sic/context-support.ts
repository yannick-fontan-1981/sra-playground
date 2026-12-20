import { stanceExpansion } from './stance-requirements.ts';
import { cooperativeSuffix } from './inner-voice-viability.ts';
import { minimumAssignment } from './minimum-assignment.ts';
import { pushDistances } from './push-assignment.ts';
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

// Relax movable supports and temporary obstructions only for ranking.
// Each reverse push needs a stance. Distinct goals still need distinct
// loads. A concealed load can reappear, so a missing match is not a veto.
function estimateSupportProgress(board: Board) {
  const { targets, arrivals } = board.delivery!;
  const cells = Object.keys(board.cells).map(Number),
    possible = new Set(cells);
  const obligations = targets.flatMap((sites, i) =>
    sites.length
      ? [
          {
            material: board.grid.roles[i]!.load,
            distances: sites.map((n) => pushDistances(possible, n)),
          },
        ]
      : [],
  );
  const cache = new WeakMap<Board['cells'], number>();
  return (s: Board) => {
    let pushes = cache.get(s.cells);
    if (pushes === undefined) {
      pushes = 0;
      for (const { material, distances } of obligations) {
        const cost = minimumAssignment(
          cells.filter((n) => s.cells[n] === material),
          distances,
        );
        pushes += Number.isFinite(cost) ? cost : cells.length * distances.length;
      }
      cache.set(s.cells, pushes);
    }
    return pushes + arrivals.filter((i) => s.positions[i] !== s.grid.roles[i]!.goal).length;
  };
}
function deliveryGoal(b: Board) {
  const { targets, arrivals } = b.delivery!;
  return (s: Board) =>
    arrivals.every((i) => s.positions[i] === b.grid.roles[i]!.goal) &&
    targets.every((ns, i) => ns.every((n) => s.cells[n] === b.grid.roles[i]!.load));
}

// Alternative to the single-gesture beam. A physical contact includes the
// approach and the change of focus, both charged at their full cost.
export async function planStances(
  b: Board,
  advance: (b: Board, i: Intent) => Board | undefined,
  host?: NativeExecution,
) {
  if (!b.delivery || host?.signal?.aborted) return;
  const expand = stanceExpansion(b, advance);
  if (!expand) return;
  const result = await cooperativeSuffix<Board, Intent[]>(
    b,
    {
      key: poseKey,
      goal: deliveryGoal(b),
      rank: estimateSupportProgress(b),
      expand,
    },
    { gestures: 128, nodes: 9216, width: 112 },
    host,
  );
  if (result?.status !== 'witness') return;
  const steps = result.path.flatMap((edge) => edge.command);
  if (!steps.length) return;
  const preparations = steps.filter((step, i) => step.actor !== (steps[i - 1]?.actor ?? b.active)).length;
  return {
    steps,
    diagnosis: { kind: 'interleaved' as const, preparations, partial: 0 },
    stance: { cost: result.cost, expanded: result.expanded, contacts: result.path.length },
  };
}

export async function planSupports(
  b: Board,
  advance: (b: Board, i: Intent) => Board | undefined,
  host?: NativeExecution,
) {
  const roles = b.grid.roles;
  const goal = deliveryGoal(b);
  const result = await cooperativeSuffix<Board, Intent>(
    b,
    {
      key: poseKey,
      goal,
      rank: estimateSupportProgress(b),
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
    // Reserve enough expansions to reach deeper layers under the same cap.
    { gestures: 128, nodes: 4096, width: 64 },
    host,
  );
  if (result?.status !== 'witness')
    return { diagnosis: { kind: 'unresolved' as const, stage: 'replay' as const } };
  const steps = result.path.map((edge) => edge.command);
  const preparations = steps.filter((step, i) => step.actor !== (steps[i - 1]?.actor ?? b.active)).length;
  return { diagnosis: { kind: 'interleaved' as const, preparations, partial: 0 }, steps };
}
