import { start, games, digest } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
import { hash } from './an313-receipts.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { describeControls } from '../../../../../src/gsa/program-transfer.mjs';
import assert from 'node:assert/strict';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const all = unpack('AN505'),
  known = unpack('AN608').sources,
  records = [];
for (const [idx, { code, fold, split }] of games.entries()) {
  if (idx % 3 !== shard || split !== 'development') continue;
  const g = all.find((g) => g.code === code);
  const src = known.find(
    (r) => r.fold === fold && hash(describeControls(g.blocks[0], g.commands)) === hash(r.controls),
  );
  const s = await start(code, 1);
  assert.deepEqual(g.commands, s.commands);
  const seeds = new Map((src?.seeds ?? []).map((p) => [p.join('/'), p]));
  const tests = [];
  let calls = 0;
  async function run(path) {
    const { edges, pass } = await follow(s, path);
    calls += edges.length;
    const seq = edges.map((e) => e.i);
    if (pass) seeds.set(seq.join('/'), seq);
    tests.push({ path, used: seq.length, pass });
    return edges;
  }
  const types = s.commands.map((c) => c.id),
    active = [];
  for (const i of types.keys()) {
    const seq = await run(Array(8).fill(i));
    if (seq[0]?.n) active.push(i);
  }
  // Switch from a sustained response to an interaction or another active command.
  for (const i of active) {
    for (const j of types.keys()) {
      if (i === j) continue;
      if (types[j] === 5 || (types[i] === 5 && types[j] <= 4)) {
        for (let n = 1; n <= 6; n++) await run([...Array(n).fill(i), j]);
      } else if (active.includes(j) && types[j] !== 6) {
        await run([i, j, i, j, i, j, i, j]);
        await run([i, i, j, j, j, j, j, j]);
      }
    }
  }
  records.push({
    idx,
    fold,
    split,
    prior: src?.seeds.length ?? 0,
    root: digest(s.b),
    seeds: [...seeds.values()],
    calls,
    tests,
  });
}
const id = 'AN638-' + shard;
const sum = (f) => records.reduce((n, r) => n + f(r), 0);
publish(id + '.json', {
  digest: store(id, records),
  games: records.length,
  calls: sum((r) => r.calls),
  found: sum((r) => Number(!!r.seeds.length)),
  paths: sum((r) => r.seeds.length),
});
console.log(
  id,
  sum((r) => r.calls),
  sum((r) => r.seeds.length),
);
