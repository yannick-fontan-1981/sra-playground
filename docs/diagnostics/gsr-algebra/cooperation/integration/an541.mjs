import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { start, digest, step, comparable } from './an469-native.mjs';
import { scene, edits } from '../../../../../src/gsa/effect-laws.mjs';
import assert from 'node:assert/strict';
const j = Number(process.argv.find((k) => k.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(j));
const rows = [];
for (const { code, split, branches } of unpack('AN538-' + j)) {
  const s = await start(code, 1),
    traces = [];
  for (const run of branches.recall) {
    let d,
      b = s.b;
    const trace = [];
    for (const e of run.events) {
      assert.equal(digest(b), e.state);
      const before = scene(b.frame),
        cmd = s.commands[e.i];
      if (!d) {
        const launch = await s.run(cmd);
        d = launch.d;
        b = launch.end;
      } else b = await step(d, cmd);
      assert.equal(digest(b), e.after);
      const w = comparable(s.b, b) ? [...edits(before, scene(b.frame))] : null;
      assert.equal(!!w, !!e.measure);
      trace.push({ state: e.state, i: e.i, w });
    }
    traces.push(trace);
  }
  rows.push({ code, split, traces });
}
const id = 'AN541-' + j;
publish(id + '.json', { games: rows.length, digest: store(id, rows) });
console.log(id, rows.length);
