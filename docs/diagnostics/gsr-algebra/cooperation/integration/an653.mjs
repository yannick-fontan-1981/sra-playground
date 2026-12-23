import assert from 'node:assert/strict';
import { games, start, step, progress, comparable } from './an469-native.mjs';
import { store } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import { anchors, nearPoint, changes } from '../../../../../src/gsa/interaction-conditions.mjs';
const data = [];
for (const { idx, level, points } of read('AN653-seeds.json').examples) {
  const { code, fold, split } = games[idx];
  assert.equal(split, 'development');
  const s = await start(code, level),
    history = [],
    moves = [];
  let b = s.b,
    d;
  for (const point of points) {
    if (!comparable(s.b, b) || !b.availableActionIds.includes(6)) break;
    const before = b.frame,
      candidates = anchors(before, history);
    const chosen =
      candidates.find((c) => c.point.x === point.x && c.point.y === point.y) ??
      candidates.find((c) => nearPoint(c.point, point));
    const negative = candidates.filter((c) => !nearPoint(c.point, point)).map((c) => [c.shape, c.condition]);
    const cmd = { id: 6, data: point };
    if (!d) {
      const t = await s.run(cmd);
      d = t.d;
      b = t.end;
    } else b = await step(d, cmd);
    if (chosen) moves.push({ shape: chosen.shape, condition: chosen.condition, negative });
    history.push({ ...chosen, point, delta: comparable(s.b, b) ? changes(before, b.frame) : [] });
  }
  const pass = progress(s.b, b) && history.length === points.length;
  data.push({ idx, fold, split, level, used: history.length, pass, moves: pass ? moves : [] });
}
const stats = {
  digest: store('AN653', data),
  levels: data.length,
  passed: data.filter((r) => r.pass).length,
  examples: data.reduce((n, r) => n + r.moves.length, 0),
};
publish('AN653.json', stats);
console.log(stats);
