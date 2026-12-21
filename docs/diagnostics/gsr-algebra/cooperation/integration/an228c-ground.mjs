// Check the announced route against native pixels without loading the GSA
// planner. The short counterfactual follows a shortest path on this public
// graph, without the obligation to visit repeated marks.
import assert from 'node:assert/strict';
import { geometricComponents } from '../../../../../src/logos-engine/v6-native-observer.ts';
const center = ({ bbox: [x, y, r, b] }) => [Math.ceil((x + r) / 2), Math.ceil((y + b) / 2)];
const pos = (e) => center(e).join();
const shape = (e) => JSON.stringify(e.mask);
const byPoint = (rows, point) =>
  geometricComponents(rows)
    .filter((e) => pos(e) === point)
    .sort((a, b) => b.area - a.area);
const offset = (from, to) =>
  from
    .split(',')
    .map((x, i) => Math.abs(Number(x) - Number(to.split(',')[i])))
    .sort((a, b) => a - b);
export function directPath(rows, v) {
  const origin = byPoint(rows, v.from)[0];
  const [x, y, r, b] = origin.bbox;
  const sameSize = (e) => e.bbox[2] - e.bbox[0] === r - x && e.bbox[3] - e.bbox[1] === b - y;
  const parts = geometricComponents(rows).filter(sameSize);
  const light = parts.find((e) => pos(e) === v.to).color;
  const cells = parts.filter((e) => [origin.color, light].includes(e.color));
  const queue = new Map([[v.from, []]]);
  for (const [at, path] of queue) {
    if (at === v.goal) return path;
    for (const e of cells) {
      const there = pos(e);
      if (queue.has(there) || (!path.length && e.color !== light)) continue;
      if (offset(at, there).join() === v.offsets.join()) queue.set(there, [...path, there]);
    }
  }
}
export async function compareDirect({ game, code, prefix, board, hash, visit }) {
  const direct = directPath(board.frame, visit);
  assert.equal(direct?.length, visit.direct);
  if (!direct || direct.length >= visit.distance) return;
  let result = board,
    reason = 'complete';
  const before = hash(board);
  const steps = [];
  for (const point of direct) {
    const [x, y] = point.split(',').map(Number);
    result = await game({ type: 'action', actionId: 6, data: { x, y } });
    steps.push({ point, hash: hash(result) });
    if (result.levelsCompleted !== board.levelsCompleted) {
      reason = 'credit';
      break;
    }
  }
  // Restore the same state by public replay. No state injection or backtracking
  // during the campaign. This comparison never reaches the pilot.
  let restored = await game({ type: 'load', code, level: 1 });
  for (const a of prefix) restored = await game({ type: 'action', actionId: a.id, data: a.data });
  assert.equal(hash(restored), before);
  return { before, routeLength: visit.distance, direct: steps, reason, level: board.level };
}
export function physicalVisit(before, after, input, v, review) {
  const from = byPoint(before.frame, v.from)[0];
  assert.equal(input.data.x + ',' + input.data.y, v.to);
  assert.deepEqual(offset(v.from, v.to), v.offsets);
  assert.equal(v.proof.returnPath.length, v.distance);
  assert.equal(v.proof.returnPath.at(-1), v.goal);
  for (const site of v.remaining) assert(v.proof.returnPath.includes(site));
  if (review.result === 'credit') {
    assert.equal(after.levelsCompleted, before.levelsCompleted + 1);
    assert(v.goalPredicted);
    return;
  }
  if (review.result !== 'arrived') return;
  assert(byPoint(after.frame, v.to).some((e) => shape(e) === shape(from)));
  if (review.witness?.outcome === 'consumed') {
    const site = byPoint(after.frame, review.witness.site)[0];
    const [x, y, r, b] = site.bbox;
    assert.equal(site.area, (r - x + 1) * (b - y + 1));
    assert.equal(review.witness.site, v.from);
  }
}
