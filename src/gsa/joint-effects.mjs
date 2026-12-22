import { policy } from './contingent-plan.mjs';
// Exclusive writes form partial assignments. Their union is a proposed
// simultaneous goal. Persistence is a hypothesis tested by independent forks.
export function jointGoal(frame, successors) {
  const valid = successors.flatMap((a, i) => (a ? [i] : []));
  if (valid.length < 2) return null;
  const effects = successors.map(() => []);
  const changes = successors.map(() => new Set());
  for (let y = 0; y < frame.length; y++)
    for (let x = 0; x < frame[y].length; x++) {
      const modified = valid.filter((i) => successors[i][y][x] !== frame[y][x]);
      if (
        modified.length === valid.length &&
        modified.every((i) => successors[i][y][x] === successors[modified[0]][y][x])
      )
        continue;
      for (const i of modified) changes[i].add(y * frame[0].length + x);
      if (modified.length === 1) {
        const i = modified[0];
        effects[i].push([x, y, successors[i][y][x]]);
      }
    }
  const candidates = [];
  for (const i of valid)
    for (const j of valid) {
      if (j <= i || !effects[i].length || !effects[j].length) continue;
      const overlap = [...changes[i]].filter((k) => changes[j].has(k)).length;
      candidates.push({ i, j, overlap, coverage: Math.min(effects[i].length, effects[j].length) });
    }
  if (!candidates.length) return null;
  const { i, j, overlap } = candidates.sort((x, y) => x.overlap - y.overlap || y.coverage - x.coverage)[0];
  const actions = [i, j],
    domains = [effects[i], effects[j]];
  const world = {};
  for (let mask = 0; mask < 4; mask++) {
    const state = (world[mask] = {});
    for (let k = 0; k < 2; k++) state['set' + k] = String(mask | (1 << k));
  }
  const plan = policy([world], '0', '3', 2);
  const seq = [plan.action, plan.futures[0].plan.action].map((a) => actions[Number(a.at(-1))]);
  return { seq, domains, overlap };
}
export const satisfaction = (frame, domains) =>
  domains.map((p) => p.every(([x, y, c]) => frame[y]?.[x] === c));
export function attribution(pair, left, right) {
  return {
    both: pair.every(Boolean),
    necessary: pair.every(Boolean) && !right[0] && !left[1],
    selective: pair.every(Boolean) && !right[0] && !left[1] && left[0] && right[1],
  };
}
