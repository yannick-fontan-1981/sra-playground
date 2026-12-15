import { jointAssignments } from './inner-voice-joint-assignments.ts';
import { adjudicate, type Trial } from './inner-voice-refutations.ts';

// Solve for distinct destinations before testing a move. A single occupied
// end can move into a vacancy. Two occupied ends must vacate together.
// Role indices, rather than board locations, are the only invariant.
function layouts(count: number) {
  const result = jointAssignments(
    Array.from({ length: count }, () => [0, 1]),
    [],
    [
      { id: 'capacity', holds: (state) => new Set(state).size === state.length },
      { id: 'displace', holds: (state) => state.every((end, i) => end !== i) },
    ],
    16,
  );
  if (result.status !== 'supported' || result.possible.length !== 1) throw Error('Invalid pair layout');
  return result.possible[0]!.values;
}
const one = layouts(1),
  both = layouts(2);

// Followers retain their offsets. Incoming positions are checked together,
// after all sources have been freed. The caller checks terrain and bystanders.
export function pairedMovement(
  a: number,
  b: number,
  first: readonly number[] = [],
  second?: readonly number[],
) {
  if (a === b) return;
  const sites = [a, b],
    roles = second ? [first, second] : [first],
    destinations = second ? both : one;
  const moves = new Map<number, number>();
  for (const [i, followers] of roles.entries()) {
    const source = sites[i]!,
      target = sites[destinations[i]!]!;
    for (const at of [source, ...followers]) {
      if (moves.has(at)) return;
      moves.set(at, target + (at - source));
    }
  }
  if (new Set(moves.values()).size !== moves.size) return;
  return moves;
}

// The two projections need distinguishable observations. Failure to read a
// pose does not count as evidence that the transaction was blocked.
export function movementTrial(context: Trial) {
  return { ...context, predictions: ['movement', 'blocked'].map((model) => ({ model, values: [model] })) };
}
export function pairedVerdict(
  test: Parameters<typeof adjudicate>[0] | undefined,
  context: Trial,
  after: string,
  moved: boolean,
  unchanged: boolean,
) {
  if (!test || JSON.stringify(test) !== JSON.stringify(movementTrial(context))) return;
  return adjudicate(test, {
    ...context,
    after,
    value: moved === unchanged ? null : moved ? 'movement' : 'blocked',
  })?.unique;
}
