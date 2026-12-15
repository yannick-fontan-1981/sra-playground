import { shortestContinuation, type ContinuationModel } from './shortest-continuation.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';

type CoverageEdge<T> = { point: NativePoint; visits: number; step: T; uses?: number; phase?: number };
const key = (point: NativePoint, visits: number, spent: number, phase: number) => [point.join(','), visits, spent, phase].join('/');

/** A position reached with different visits or available supports is a different planning state. */
export function searchCoverageRoute<T>(start: NativePoint, goal: NativePoint, acquired: number, required: number,
  edges: (position: NativePoint, first: boolean, spent: number, phase: number) => Iterable<CoverageEdge<T>>,
  limit = 8192, startPhase = 0,
): T[] | null {
  type State = { point: NativePoint; visits: number; spent: number; phase: number };
  const model: ContinuationModel<State, CoverageEdge<T>> = {
    key: s => key(s.point, s.visits, s.spent, s.phase),
    choices: (s, first) => edges(s.point, first, s.spent, s.phase),
    project: (s, edge) => ({
      point: edge.point, visits: s.visits | edge.visits, spent: s.spent | (edge.uses ?? 0), phase: edge.phase ?? s.phase,
    }),
    assess: s => s.point[0] === goal[0] && s.point[1] === goal[1]
      ? s.visits === required ? 'goal' : 'reject'
      : 'continue',
  };
  const startState = { point: start, visits: acquired, spent: 0, phase: startPhase };
  return shortestContinuation(startState, model, {states: limit}).path?.map(edge => edge.step) ?? null;
}
