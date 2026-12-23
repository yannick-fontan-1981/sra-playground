import assert from 'node:assert/strict';
import { start, digest } from './an469-native.mjs';
import { publish, read } from './an316-io.mjs';
import { store } from './an352-io.mjs';
import { follow } from './an565-native.mjs';
import { identify, verify } from '../../../../../src/gsa/factorial-effects.mjs';
const shard = Number(process.argv.find((k) => k.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const controls = new Map(read('AN560-' + shard + '.json').map((t) => [t.code, t.arms.compose]));
const original = new Map(read('AN563.json').rows.map((g) => [g.code, g]));
const other = new Map(read('AN555.json').rows.map((t) => [t.code, t]));
const data = [];
for (const g of read('AN553.json').games) {
  const { code, state, prefix, split } = g;
  if (!controls.has(code)) continue;
  const s = await start(code, 1),
    prior = controls.get(code),
    fallback = other.get(code);
  const pair = prior?.seq ?? [fallback.i, fallback.j];
  const [a, b] = pair;
  const paths = [
    [a, a],
    [a, b],
    [b, a],
    [b, b],
  ].map((t) => prefix.concat(t));
  const row = { code, split, prior: !!prior, prefix, pair, paths: [], tests: [], calls: 0 };
  data.push(row);
  const cache = new Map();
  async function run(path) {
    const out = await follow(s, path);
    row.calls += out.edges.length;
    const h = [];
    for (const e of out.edges) {
      h.push(e.i);
      const k = h.join('/');
      if (cache.has(k)) assert.equal(cache.get(k), e.after);
      cache.set(k, e.after);
    }
    if (out.edges.length > prefix.length) assert.equal(out.edges[prefix.length].before, state);
    return out;
  }
  const roots = [];
  for (const [j, p] of paths.entries()) {
    const r = await run(p);
    roots.push(r);
    row.paths.push(r.edges);
    if (prior) assert.equal(digest(r.b), prior.traces[['aa', 'ab', 'ba', 'bb'][j]].after);
  }
  if (!roots.every((r) => r.valid && r.edges.length === prefix.length + 2)) continue;
  const groups = identify(roots.map((t) => t.b.frame));
  row.counts = Object.fromEntries(
    Object.entries(groups)
      .filter(([, m]) => m.size)
      .map(([k, m]) => [k, m.size]),
  );
  if (prior) assert.deepEqual(row.counts, original.get(code).counts);
  for (const [i, c] of s.commands.entries()) {
    if (!roots.every((r) => r.b.availableActionIds.includes(c.id))) continue;
    const matrix = [];
    for (const p of paths) matrix.push(await run([...p, i]));
    assert.ok(matrix.every((t) => t.edges.length === prefix.length + 3));
    const test = { i, edges: matrix.map((t) => t.edges.at(-1)) };
    if (matrix.every((t) => t.valid)) {
      const actual = identify(matrix.map((r) => r.b.frame));
      test.persistence = Object.fromEntries(
        Object.keys(row.counts).map((k) => [k, verify(groups[k], actual[k])]),
      );
    }
    row.tests.push(test);
  }
}
const id = 'AN566-' + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  data.length,
  data.reduce((n, t) => n + t.calls, 0),
  data
    .filter((g) => g.tests.some((t) => t.edges.some((e) => e.pass)))
    .map((g) => g.code)
    .join(','),
);
