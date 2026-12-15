import { viableSuffix } from '../sic/inner-voice-viability.ts';

export type SupportStep = [extent: number, source: number, destination: number];

// Search one declared traversal. A current selection or a refused command
// constrains only the first move, never a visit to a different arrangement.
export function searchOrderedSupports(
  initial: number[][],
  order: readonly number[],
  complete: (state: number[][]) => boolean,
  maxStates: number,
  maxDepth: number,
  admitFirst?: (source: number, destination: number) => boolean,
  preferFirst?: { source: number; destination: number },
) {
  type Node = { state: number[][]; depth: number };
  let depthBound = false;
  const result = viableSuffix<Node, SupportStep>(
    { state: initial, depth: 0 },
    {
      key: ({ state }) => JSON.stringify(state),
      goal: ({ state }) => complete(state),
      rank: () => 0,
      *expand({ state, depth }) {
        if (depth >= maxDepth) {
          depthBound = true;
          return;
        }
        const moves: SupportStep[] = [];
        for (const source of order) {
          const piece = state[source]!.at(-1);
          if (piece === undefined) continue;
          for (const destination of order) {
            if (source === destination || (state[destination]!.at(-1) ?? Infinity) <= piece) continue;
            if (!depth && admitFirst && !admitFirst(source, destination)) continue;
            const command: SupportStep = [piece, source, destination];
            // Only break ties between legal initial transfers.
            if (!depth && preferFirst?.source === source && preferFirst.destination === destination)
              moves.unshift(command);
            else moves.push(command);
          }
        }
        for (const command of moves)
          yield { command, cost: 1, after: { state: applySupportStep(state, command), depth: depth + 1 } };
      },
    },
    {
      gestures: Math.min(maxDepth, Number.MAX_SAFE_INTEGER),
      nodes: Math.min(maxStates, Number.MAX_SAFE_INTEGER),
      width: Number.MAX_SAFE_INTEGER,
    },
  );
  return {
    path: result.status === 'witness' ? result.path.map((edge) => edge.command) : null,
    expanded: result.expanded,
    depthBound,
    stateBound: result.status === 'truncated',
  };
}

export function applySupportStep(state: number[][], [piece, source, destination]: SupportStep) {
  const next = state.slice();
  next[source] = state[source]!.slice(0, -1);
  next[destination] = [...state[destination]!, piece];
  return next;
}
