import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
const out = [];
for (let j = 0; j < 3; j++)
  for (const g of unpack('AN622-' + j)) {
    const trial = g.branches.guarded.at(-1);
    if (!g.repair.length || !trial.pass) continue;
    const s = await start(g.code, 1);
    const path = trial.events.map((e) => e.i);
    const tests = [];
    let calls = 0;
    for (const [k, e] of trial.events.entries()) {
      const shorter = await follow(s, path.toSpliced(k, 1));
      calls += shorter.edges.length;
      const controls = [];
      for (const i of s.commands.keys()) {
        if (i === e.i) continue;
        const other = await follow(s, path.with(k, i));
        calls += other.edges.length;
        if (!other.edges[k]) continue;
        assert.equal(other.edges[k].before, e.state);
        controls.push({ i, pass: other.pass });
      }
      tests.push({ k, shorter: shorter.pass, controls });
    }
    out.push({ code: g.code, path, calls, tests });
  }
publish('AN624-repair.json', out);
console.log(out.map((g) => [g.code, g.calls, g.tests.map((t) => t.controls.filter((e) => e.pass).length)]));
