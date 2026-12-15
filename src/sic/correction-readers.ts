import type { OrderedSupportStep } from '../logos-engine/v6-ordered-support.ts';
import {
  referencePopulationCellKey as cellKey,
  type ReferencePopulationCell as Cell,
} from '../logos-engine/v6-reference-population-observation.ts';
import type { CorrectionProblem } from './inner-voice-correction.ts';

export const stackGoal = (target: number, configuration: readonly (readonly number[])[]) =>
  JSON.stringify([target, configuration.flat().sort((a, b) => b - a)]);

export function stackCorrection(
  source: string,
  configuration: readonly (readonly number[])[],
  target: number,
  route: readonly Pick<OrderedSupportStep, 'extent' | 'source_support_index' | 'destination_support_index'>[],
  remaining: number,
  includeEmpty = false,
): CorrectionProblem | null | undefined {
  const received = configuration[target];
  if (!received) return null;
  if (!received.length && !includeEmpty) return;
  const required = configuration
    .flat()
    .sort((a, b) => b - a)
    .map(String);
  const fixed: string[] = [];
  for (const [i, n] of received.entries()) {
    if (required[i] !== String(n)) break;
    fixed.push(String(n));
  }
  const stacks = configuration.map((s) => [...s]);
  for (const { extent, source_support_index: a, destination_support_index: b } of route) {
    if (a === b || stacks[a]?.pop() !== extent || !stacks[b] || (stacks[b].at(-1) ?? Infinity) <= extent)
      return null;
    stacks[b].push(extent);
  }
  return {
    source,
    goal: stackGoal(target, configuration),
    required,
    fixed,
    remaining,
    occupants: configuration.flatMap((stack, i) =>
      stack.map((n) => ({ member: String(n), at: i === target ? String(n) : null })),
    ),
    changes: route.flatMap((step) => [
      null,
      {
        member: String(step.extent),
        at: step.destination_support_index === target ? String(step.extent) : null,
      },
    ]),
  };
}

export function placementCorrection(
  source: string,
  reference: string,
  cells: readonly Cell[],
  targets: readonly Cell[],
  route: readonly { cell: Cell; expected: Cell | null }[],
  remaining: number,
  includeEmpty = false,
): CorrectionProblem | null | undefined {
  const required = targets.map(cellKey);
  const roles = new Set(required);
  const at = (cell: string) => (roles.has(cell) ? cell : null);
  const present = new Map(cells.map((c) => [cellKey(c), cellKey(c)]));
  if (present.size !== cells.length || roles.size !== required.length) return null;
  const occupants = [...present].map(([cell, member]) => ({ member, at: at(cell) }));
  if (!includeEmpty && !occupants.some((offer) => offer.at !== null)) return;
  const changes = [];
  for (const step of route) {
    const key = cellKey(step.cell),
      member = present.get(key);
    if (!member) return null;
    if (!step.expected) {
      changes.push(null);
      continue;
    }
    const next = cellKey(step.expected);
    if (present.has(next)) return null;
    present.delete(key);
    present.set(next, member);
    changes.push({ member, at: at(next) });
  }
  return { source, goal: reference, occupants, required, fixed: [], changes, remaining };
}
