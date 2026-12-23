import { games, start, progress, comparable, digest } from './an469-native.mjs';
import { anchors, changes } from '../../../../../src/gsa/interaction-conditions.mjs';
import { publish } from './an316-io.mjs';
import { store } from './an352-io.mjs';
import assert from 'node:assert/strict';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const data = [];
for (const [idx, { code, fold, split }] of games.entries()) {
  if (idx % 3 !== shard || split !== 'development') continue;
  const s = await start(code, 1);
  if (!s.b.availableActionIds.includes(6)) continue;
  const probes = [],
    outcomes = new Map();
  for (const p of anchors(s.b.frame)) {
    const { end } = await s.run({ id: 6, data: p.point });
    const id = digest(end);
    if (!outcomes.has(id)) outcomes.set(id, outcomes.size);
    const delta = comparable(s.b, end) ? changes(s.b.frame, end.frame) : null;
    probes.push({
      shape: p.shape,
      group: outcomes.get(id),
      pass: progress(s.b, end),
      size: delta?.length ?? null,
      near:
        delta?.some((t) => Math.abs(t.x - p.point.x) <= p.width && Math.abs(t.y - p.point.y) <= p.height) ??
        null,
    });
  }
  data.push({ idx, fold, split, probes });
}
const id = 'AN664-' + shard;
publish(id + '.json', {
  digest: store(id, data),
  games: data.length,
  probes: data.reduce((n, r) => n + r.probes.length, 0),
});
console.log(
  id,
  data.length,
  data.reduce((n, r) => n + r.probes.length, 0),
);
