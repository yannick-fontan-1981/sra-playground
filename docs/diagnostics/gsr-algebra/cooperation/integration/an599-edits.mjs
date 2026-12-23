import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const paths = new Map();
for (const n of [597, 598])
  for (let j = 0; j < 3; j++)
    for (const g of unpack('AN' + n + '-' + j)) {
      if (g.solved) continue;
      for (const [arm, runs] of Object.entries(g.branches)) {
        const r = runs[2];
        if (!r.pass) continue;
        const path = r.events.map((e) => e.i),
          key = g.code + '/' + path.join('/');
        if (!paths.has(key))
          paths.set(key, { code: g.code, path, states: r.events.map((e) => e.state), sources: [] });
        paths.get(key).sources.push({ n, arm, gaps: r.events.map((e) => e.evidence?.gap ?? null) });
      }
    }
const results = [];
for (const [j, row] of [...paths.values()].entries()) {
  if (j % 3 !== shard) continue;
  const { code, path, states } = row,
    s = await start(code, 1);
  let calls = 0;
  const effects = [];
  for (const [k, i] of path.entries()) {
    const tests = [];
    for (let alt = 0; alt < s.commands.length; alt++) {
      if (alt === i) continue;
      const reply = await follow(s, path.with(k, alt));
      calls += reply.edges.length;
      const e = reply.edges[k];
      if (!e) continue;
      assert.equal(e.before, states[k]);
      tests.push({ alt, pass: reply.pass, stopped: !reply.pass && reply.edges.length < path.length });
    }
    const drop = await follow(
      s,
      path.filter((_, idx) => idx !== k),
    );
    calls += drop.edges.length;
    effects.push({ k, i, without: drop.pass, tests });
  }
  results.push({ ...row, effects, calls });
}
const id = 'AN599-edits-' + shard;
publish(id + '.json', { digest: store(id, results), paths: results.length });
console.log(
  id,
  results.length,
  results.reduce((s, r) => s + r.calls, 0),
);
