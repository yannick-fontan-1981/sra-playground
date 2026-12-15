import type { Scene, Model } from './conditional-choice.ts';
import { viableSuffix, type Limits } from './inner-voice-viability.ts';

type State = { values: number[]; available: number[] };
const key = (s: State) => JSON.stringify([s.values, s.available]);
const goal = (scene: Scene, s: State) => scene.capacity.every((c, i) => s.values[i] === c);
function take(scene: Scene, s: State, index: number, model: Model): State {
  const values = [...s.values];
  for (const i of scene.offers[index]!.effects[model])
    values[i] = (values[i]! + 1) % (scene.capacity[i]! + 1);
  return { values, available: s.available.filter((x) => x !== index) };
}

// A usable reserve must cover every remaining deficit. Count each offer
// only once in the remaining energy. This bound alone does not prove that
// the deficits can be met together. Verify each projected transition.
function rank(scene: Scene, s: State, model: Model, remaining: number, guided: boolean) {
  const needs = scene.capacity.map((x, i) => x - s.values[i]!);
  const total = needs.reduce((a, b) => a + b, 0);
  if (!guided || !total) return total;
  const offers = s.available.map((i) => scene.offers[i]!.effects[model]);
  const capacity = (nums: number[]) =>
    nums
      .sort((a, b) => b - a)
      .slice(0, remaining)
      .reduce((a, b) => a + b, 0);
  if (capacity(offers.map((a) => a.length)) < total) return Infinity;
  if (needs.some((n, i) => capacity(offers.map((a) => a.filter((x) => x === i).length)) < n)) return Infinity;
  return total;
}

export function stockWitness(scene: Scene, limits: Limits, guided: boolean) {
  const start = { values: scene.values, available: scene.offers.map((_, i) => i) };
  const max = Math.min(scene.energy, limits.gestures);
  const proposals = [];
  let expanded = 0,
    trimmed = 0;
  if (!max || !limits.nodes || !limits.width) return { expanded, trimmed, status: 'truncated' as const };
  // Enumerate the same public opening. This reader deliberately defers
  // non-separating openings, unless the first action settles both goals.
  for (const i of start.available) {
    if (expanded >= limits.nodes) break;
    expanded++;
    const worlds = ([0, 1] as const).map((m) => take(scene, start, i, m));
    if (key(worlds[0]!) === key(worlds[1]!) && !goal(scene, worlds[0]!)) continue;
    const branches = [];
    for (const model of [0, 1] as const) {
      const before = worlds[model]!;
      const r = viableSuffix(
        before,
        {
          key,
          goal: (s) => goal(scene, s),
          rank: (s) => rank(scene, s, model, max - (start.available.length - s.available.length), guided),
          expand: function* (s) {
            for (const index of s.available)
              yield { command: index, cost: 1, after: take(scene, s, index, model) };
          },
        },
        { ...limits, nodes: limits.nodes - expanded, gestures: max - 1 },
      );
      expanded += r.expanded;
      trimmed += r.trimmed;
      if (r.status !== 'witness') break;
      branches.push({
        observed: before.values,
        suffix: r.path.map((e) => ({ index: e.command, expected: e.after.values })),
      });
    }
    if (branches.length === 2)
      proposals.push({ first: i, branches, worst: 1 + Math.max(...branches.map((b) => b.suffix.length)) });
  }
  const plan = proposals.sort((a, b) => a.worst - b.worst)[0];
  return {
    expanded,
    trimmed,
    status: plan
      ? ('witness' as const)
      : expanded >= limits.nodes || trimmed
        ? ('truncated' as const)
        : ('unknown' as const),
    plan,
  };
}
