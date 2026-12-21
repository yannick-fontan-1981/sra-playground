import {
  advance,
  compareReturns,
  freshBelief,
  readChoices,
  type Model,
  type Scene,
} from '../sic/conditional-choice.ts';
import { center, click, same, type Board, type Prediction } from './autonomous.ts';

// A finite belief is split by what the next observation can distinguish.
// Scenarios returning identical readings must share the same continuation.
export function contingency(scene: Scene, models: Model[], left: number) {
  type Rank = { index: number; wins: number; worst: number; total: number; branches: number };
  const memo = new Map<string, Rank>();
  function best(values: number[], remaining: number[], laws: Model[], steps: number): Rank {
    const done = same(values, scene.capacity);
    let top: Rank = { index: -1, wins: done ? laws.length : 0, worst: 0, total: 0, branches: 0 };
    if (done || !steps || !remaining.length) return top;
    const k = JSON.stringify([values, remaining, laws, steps]);
    const prior = memo.get(k);
    if (prior) return prior;
    for (const index of remaining) {
      const partitions = new Map<string, { state: number[]; laws: Model[] }>();
      for (const law of laws) {
        const state = advance(scene, values, index, law),
          key = state.join();
        const group = partitions.get(key) ?? { state, laws: [] as Model[] };
        group.laws.push(law);
        partitions.set(key, group);
      }
      const rest = remaining.filter((i) => i !== index);
      const score = { index, wins: 0, worst: 1, total: laws.length, branches: partitions.size };
      for (const p of partitions.values()) {
        const child = best(p.state, rest, p.laws, steps - 1);
        score.wins += child.wins;
        score.worst = Math.max(score.worst, 1 + child.worst);
        score.total += child.total;
      }
      if (
        score.wins > top.wins ||
        (score.wins === top.wins &&
          score.wins > 0 &&
          (score.worst < top.worst ||
            (score.worst === top.worst &&
              (score.total < top.total || (score.total === top.total && score.branches > top.branches)))))
      )
        top = score;
    }
    memo.set(k, top);
    return top;
  }
  return best(
    scene.values,
    scene.offers.map((_, i) => i),
    models,
    Math.max(0, Math.min(left, scene.energy)),
  );
}
export function conditions() {
  let prior = freshBelief(),
    expected: Scene | undefined;
  return (b: Board): Prediction | undefined => {
    const scene = readChoices(b.rows);
    if (!scene) return;
    if (!same(expected, scene)) prior = freshBelief();
    const rank = contingency(scene, prior.models, b.left);
    if (!rank.wins || rank.index < 0) return;
    const law = prior;
    return {
      rule: rank.branches > 1 ? 'separate' : 'conditional',
      operations: ['K04', 'R04', 'T02', 'F02'],
      command: click(center(scene.offers[rank.index]!.box)),
      support: 8 + rank.wins / law.models.length,
      cost: rank.worst,
      test: (next) => {
        const result = readChoices(next.rows);
        const checked = compareReturns(
          scene,
          rank.index,
          law,
          result,
          b.o.observation_ref,
          next.o.observation_ref,
        );
        expected = result;
        prior = checked.belief ?? freshBelief();
        return !!checked.belief;
      },
    };
  };
}
