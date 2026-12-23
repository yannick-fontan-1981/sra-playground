import assert from 'node:assert/strict';
import { start, digest } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
import { bank, command } from './an662-replay.mjs';
import { view } from './an682.mjs';
import { cat } from './an670.mjs';
import { publish, read } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { anchors } from '../../../../../src/gsa/interaction-conditions.mjs';
const j = Number(process.argv.includes('--replicate')),
  tail = j ? '-alt' : '';
const old = cat(656 + j),
  base = cat(j ? '671-alt' : 671),
  rows = cat(680 + j),
  data = [];
for (const { code, paths } of read('AN683' + tail + '.json').confirmed) {
  const i = old.findIndex((g) => g.code === code);
  if (!old[i].pointer) continue;
  const s = await start(code, 1, j ? 'AN623/v1/' : undefined),
    cache = bank(s);
  const v = view(old[i], rows[i], base[i]),
    routes = [];
  const key = (c) => [c.id, c.data?.x, c.data?.y].join('/');
  for (const p of paths) {
    const trace = v[p.arms[0]].trace,
      path = trace.map((e) => command(s, e));
    assert.equal(hash(path), p.id);
    const r = await cache.run(path);
    assert.ok(r.pass);
    const checks = [];
    for (const [n, c] of path.entries()) {
      const { b } = await follow(
        { ...s, commands: path },
        path.slice(0, n).map((_, k) => k),
      );
      assert.equal(digest(b), trace[n].state);
      // Use a fixed menu of distinct public alternatives. Preserve timing and suffix.
      const pool = [...s.commands, ...anchors(b.frame).map((q) => ({ id: 6, data: q.point }))];
      const controls = [
        ...new Map(
          pool
            .filter((x) => b.availableActionIds.includes(x.id) && key(x) !== key(c))
            .map((x) => [key(x), x]),
        ).values(),
      ].slice(0, 6);
      const swaps = [];
      for (const q of controls) {
        const a = await cache.run(path.toSpliced(n, 1, q));
        assert.deepEqual(a.after.slice(0, n), r.after.slice(0, n));
        assert.ok(a.after.length > n);
        swaps.push({ same: a.after[n] === r.after[n], won: a.pass });
      }
      checks.push({
        n: n + 1,
        controls: swaps.length,
        changed: swaps.filter((t) => !t.same).length,
        hidden: swaps.filter((t) => t.same && !t.won).length,
        loss: swaps.filter((t) => !t.won).length,
      });
    }
    routes.push({ id: p.id, arms: p.arms, checks });
  }
  data.push({ code, routes, calls: cache.calls });
}
publish('AN684-swap' + tail + '.json', data);
console.log(
  'games',
  data.length,
  'calls',
  data.reduce((n, g) => n + g.calls, 0),
);
