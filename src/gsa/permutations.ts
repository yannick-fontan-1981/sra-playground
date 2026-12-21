import {
  fitOrbit,
  orbitCycles,
  orbitValues,
  measureOrbitField,
} from '../logos-engine/v6-orbit-constraints.ts';
import {
  diagonalSlotContours,
  fitDisjointSlotCycles,
  radialSlotPermutations,
  measureBentSlotCycles,
} from '../sic/slot-field-transforms.ts';
import { click, same, path, type Board, type Prediction } from './autonomous.ts';

const transform = (v: number[], permutation: number[]) => permutation.map((i) => v[i]!);
export function consistent(previous: number[][], before: number[], after: number[]) {
  return previous.filter((p) => same(transform(before, p), after));
}
type Step = { values: number[]; via: string };
export function permutations() {
  let geometry = '',
    models = new Map<string, number[][]>(),
    rings: number[][] | undefined;
  return (b: Board): Prediction | undefined => {
    const inputs = b.o.entities.flatMap((e) => {
      if (e.rectangular || !e.mask.length || e.area < 4) return [];
      const [x, y, r, h] = e.bbox;
      const score = ([u, v]: readonly number[]) => Math.abs(2 * u! + x - r) + Math.abs(2 * v! + y - h);
      const [u, v] = e.mask.reduce((a, c) => (score(c) < score(a) ? c : a));
      return [click([u + x, v + y])];
    });
    const field = measureOrbitField(b.o, inputs);
    if (!field || field.positions.length > 128 || field.targets.size > 3) return;
    const { positions, size, targets, controls } = field;
    const signature = JSON.stringify([positions, size, [...targets], [...controls.keys()]]);
    if (signature !== geometry) {
      models.clear();
      rings = undefined;
      geometry = signature;
    }
    const values = orbitValues(b.rows, positions, size);
    if (values.length !== positions.length) return;
    const goal = (s: Step) => [...targets].every(([i, color]) => s.values[i] === color);
    const start = { values, via: '' };
    if (goal(start)) return;
    const colors = new Set(targets.values());
    const id = (s: Step) => s.values.map((v) => (colors.has(v) ? v : -1)).join();
    const steps = path(
      start,
      goal,
      (s) =>
        [...models].flatMap(([via, ps]) => {
          if (!ps.length) return [];
          const next = { values: transform(s.values, ps[0]!), via };
          return ps.every((p) => id({ values: transform(s.values, p), via }) === id(next)) ? [next] : [];
        }),
      id,
      Math.min(32, b.left),
    );
    const key =
      steps?.[0]?.via ??
      [...controls.keys()].find((k) => !models.has(k)) ??
      [...models.keys()].find(
        (k) => new Set(models.get(k)!.map((p) => transform(values, p).join())).size > 1,
      );
    if (!key) return;
    const prior = models.get(key);
    return {
      rule: steps ? 'permutation' : 'identify-cycle',
      cost: steps?.length ?? 1,
      support: 9,
      command: click(controls.get(key)!.key),
      operations: ['F02', 'S03', 'R02'],
      test(next) {
        const actual = orbitValues(next.rows, positions, size);
        if (actual.length !== values.length) return false;
        let kept: number[][];
        if (prior) kept = consistent(prior, values, actual);
        else {
          rings ??=
            positions.length <= 64 ? [...orbitCycles(positions), ...diagonalSlotContours(positions)] : [];
          const slots = [...targets.keys()];
          kept = [
            ...fitOrbit(values, actual, rings),
            ...consistent(
              [...radialSlotPermutations(positions, slots), ...measureBentSlotCycles(positions, slots)],
              values,
              actual,
            ),
          ];
          if (!kept.length && !same(values, actual))
            kept = fitDisjointSlotCycles(values, actual, positions, rings);
        }
        models.set(key, kept);
        if (!kept.length) return false;
        return steps ? same(id({ values: actual, via: key }), id(steps[0]!)) : undefined;
      },
    };
  };
}
