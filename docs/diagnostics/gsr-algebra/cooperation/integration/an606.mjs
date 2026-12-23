import { start } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import assert from 'node:assert/strict';
const data = [];
for (const shard of [0, 1, 2]) {
  const reference = unpack('AN576-protected-' + shard);
  for (const g of unpack('AN605-' + shard)) {
    const prior = reference
      .find((t) => t.code === g.code)
      .branches.protected.slice(0, 2)
      .flatMap((r) => r.events);
    for (const c of g.cases) {
      const { pass, events } = c.branches.revise;
      const end = events.at(-1);
      if (!pass || prior.some((e) => e.i === end.i && e.state === end.state)) continue;
      const path = events.map((e) => e.i),
        trial = await start(g.code, 1);
      const controls = [];
      let calls = 0;
      for (const [j, i] of path.entries()) {
        const short = await follow(trial, path.toSpliced(j, 1));
        calls += short.edges.length;
        const other = [];
        for (let k = 0; k < trial.commands.length; k++) {
          if (i === k) continue;
          const r = await follow(trial, path.with(j, k));
          calls += r.edges.length;
          if (!r.edges[j]) continue;
          assert.equal(r.edges[j].before, events[j].state);
          other.push({ i: k, pass: r.pass });
        }
        controls.push({ j, drop: short.pass, other });
      }
      data.push({ code: g.code, path, controls, calls });
    }
  }
}
publish('AN606.json', { digest: store('AN606', data), paths: data.length });
console.log(
  'AN606',
  data.length,
  data.reduce((s, t) => s + t.calls, 0),
);
