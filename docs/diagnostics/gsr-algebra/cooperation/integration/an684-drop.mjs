import assert from 'node:assert/strict';
import series from './an682.mjs';
import { cat, prior } from './an670.mjs';
import { prepare, play } from './an677-world.mjs';
import { bank, command } from './an662-replay.mjs';
import { store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
const j = Number(process.argv.includes('--replicate'));
const old = cat(656 + j),
  rows = cat(680 + j),
  data = [];
for (const [i, g] of old.entries()) {
  const a = rows[i].branches;
  let branches = {},
    cost = g.tests.reduce((s, t) => s + t.events.length, 0);
  if (g.pointer) {
    const ctx = await prepare(g, !!j),
      cache = bank(ctx.s);
    for (const arm of ['guard', 'transfer']) {
      const t = arm === 'transfer' && !rows[i].grid ? branches.guard : await play(ctx, [], [], [], arm);
      assert.ok(t.trace.every((e) => !e.from.length));
      if (t.pass) {
        const r = await cache.run(t.trace.map((e) => command(ctx.s, e)));
        assert.ok(r.pass);
        assert.deepEqual(
          r.after,
          t.trace.map((e) => e.after),
        );
      }
      branches[arm] = t;
    }
  } else if (!g.tests.some((t) => t.pass)) cost += prior(g).events.length;
  data.push({ code: g.code, branches, cost });
}
const stats = {};
for (const arm of ['guard', 'transfer', 'joint']) {
  const won = [],
    held = [];
  let calls = 0;
  for (const [i, g] of old.entries()) {
    const x = data[i],
      h = rows[i].branches.hid;
    const t = arm === 'joint' ? (h?.trace.length ? h : x.branches.transfer) : x.branches[arm];
    calls += x.cost + (t?.trace.length ?? 0);
    if (t?.pass ?? prior(g).pass) {
      won.push(g.code);
      if (g.split !== 'development') held.push(g.code);
    }
  }
  const ref = series[j].stats[arm].won;
  stats[arm] = {
    won,
    held,
    calls,
    lostOnRemoval: ref.filter((c) => !won.includes(c)),
    gainedOnRemoval: won.filter((c) => !ref.includes(c)),
  };
}
const id = 'AN684-drop' + (j ? '-alt' : '');
publish(id + '.json', { digest: store(id, data), stats });
console.log(Object.entries(stats).map(([k, t]) => [k, t.won.length, t.lostOnRemoval, t.gainedOnRemoval]));
