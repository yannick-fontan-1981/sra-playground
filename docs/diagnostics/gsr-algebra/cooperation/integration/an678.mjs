import assert from 'node:assert/strict';
import { start, games, step, progress } from './an469-native.mjs';
import { publish, read } from './an316-io.mjs';
import { lesson } from '../../../../../src/gsa/role-cues.mjs';
const data = [];
for (const { idx, level, points } of read('AN653-seeds.json').examples) {
  const { code, fold, split } = games[idx];
  assert.equal(split, 'development');
  const s = await start(code, level),
    differences = [];
  let d,
    b = s.b;
  for (const point of points) {
    const row = lesson(b.frame, point);
    if (row) differences.push(row);
    const c = { id: 6, data: point };
    if (!d) {
      const t = await s.run(c);
      d = t.d;
      b = t.end;
    } else b = await step(d, c);
  }
  assert.ok(progress(s.b, b));
  data.push({ idx, level, fold, split, differences });
}
publish('AN678.json', data);
console.log(
  data.length,
  data.reduce((n, r) => n + r.differences.length, 0),
);
