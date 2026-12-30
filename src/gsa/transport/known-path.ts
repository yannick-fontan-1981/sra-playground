import type { State } from '../push-step.ts';
import { ordered, replay, type World, type Shift } from './world.ts';

export type Transfer = { from: number; to: number; steps: Shift[] };
export type KnownPath = { states: State[]; moves: Transfer[] };

/** Replay on the actual graph before grouping consecutive displacements of
 * one load. The input is observational and cannot become a solver result.
 * Store the exact operator location and let each audit decide when two
 * endpoints that differ only by walking are equivalent. */
export function knownPath(w: World, commands: readonly number[], split = false): KnownPath {
  const valid = replay(w.problem, commands, w.solved(w.start.boxes), 'witness');
  if (!valid?.solved) throw Error('The reference path does not solve this world');
  const boxes = w.start.boxes.slice(),
    states: State[] = [],
    moves: Transfer[] = [];
  let player = w.start.player;
  const snapshot = () => states.push({ player, boxes: ordered(boxes) });
  snapshot();
  for (const id of commands) {
    const dir = id - 1;
    const from = w.problem.edges[player]![dir]!;
    const index = boxes.indexOf(from);
    if (index >= 0) {
      const to = w.problem.edges[from]![dir]!;
      const prior = moves.at(-1);
      if (prior && (split || prior.to !== from)) snapshot();
      const step = { from, dir };
      if (!split && prior?.to === from) {
        prior.to = to;
        prior.steps.push(step);
      } else moves.push({ from, to, steps: [step] });
      boxes[index] = to;
    }
    player = from;
  }
  if (moves.length) snapshot();
  return { states, moves };
}
export function reversedPath(path: KnownPath): KnownPath {
  return {
    states: path.states.slice().reverse(),
    moves: path.moves
      .slice()
      .reverse()
      .map(({ from, to, steps }) => ({ from: to, to: from, steps })),
  };
}
export function anchored(w: World, state: State) {
  return { boxes: state.boxes, player: w.walk(state).anchor };
}
export function positionIndex(states: readonly State[]) {
  const byBoxes = new Map(states.map(({ boxes }, i) => [boxes.join(','), i]));
  return (state: State) => byBoxes.get(state.boxes.join(',')) ?? -1;
}
