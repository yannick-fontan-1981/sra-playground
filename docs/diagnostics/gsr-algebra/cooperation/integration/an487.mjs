import { start, digest, step, comparable, progress } from './an469-native.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import assert from 'node:assert/strict';
const rows = [];
for (const g of unpack('AN474')) {
  const { code, fold, split } = g;
  const scene = await start(code, 1);
  assert.deepEqual(
    scene.commands,
    g.rows.map((r) => r.c),
  );
  const silent = g.rows.flatMap((r, i) => (r.same ? [i] : []));
  const first = silent[0] ?? 0;
  const alt = silent.find((i) => g.rows[i].c.id !== g.rows[first].c.id) ?? silent.at(-1);
  const other = alt != null && alt !== first ? alt : g.rows.findIndex((_, i) => i !== first);
  const ids = [first, other];
  const trials = [];
  for (const pattern of other < 0 ? ['0'] : ['0', '1', '01', '1001', '00111010', '11000101']) {
    const events = [];
    let d,
      b,
      prev = scene.root;
    for (let i = 0; i < 16; i++) {
      const u = Number(pattern[i % pattern.length]),
        index = ids[u],
        c = scene.commands[index];
      if (i === 0) {
        const launch = await scene.run(c);
        d = launch.d;
        b = launch.end;
        assert.equal(digest(b), g.rows[index].next);
      } else {
        if (!b.availableActionIds.includes(c.id)) break;
        b = await step(d, c);
      }
      const after = digest(b);
      events.push({ u, before: prev, after, change: prev !== after, progress: progress(scene.b, b) });
      prev = after;
      if (!comparable(scene.b, b)) break;
    }
    trials.push({ pattern, events });
  }
  rows.push({ code, fold, split, ids, silent: silent.length, trials });
}
const stats = {
  games: rows.length,
  runs: rows.flatMap((r) => r.trials).length,
  steps: rows.flatMap((r) => r.trials.flatMap((t) => t.events)).length,
};
publish('AN487.json', { stats, digest: store('AN487', rows) });
console.log(stats);
