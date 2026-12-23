import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cat } from './an670.mjs';
import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
const hid = JSON.parse(
  execFileSync('git', ['show', '60447c66:docs/hid/HID-08/results.json'], { maxBuffer: 8 * 1024 * 1024 }),
).games;
const audit = read('AN686.json');
export const historic = new Set([
  ...hid.filter((g) => Object.values(g.runs).some((r) => r.won)).map((t) => t.code),
  ...audit.audit.filter((t) => t.long).map((t) => t.code),
  ...[648, 658, 672, 682].flatMap((n) =>
    read('AN' + n + '.json').series.flatMap((s) => Object.values(s.stats).flatMap((t) => t.won)),
  ),
]);
export function compare(rows, j, arms) {
  const ref = cat(680 + j);
  assert.equal(rows.length, 137);
  assert.equal(new Set(rows.map((g) => g.code)).size, 137);
  const stats = {};
  for (const [i, r] of rows.entries()) {
    const b = ref[i];
    assert.equal(r.matched, hash(b));
    assert.equal(r.code, b.code);
    assert.equal(r.split, b.split);
    assert.equal(r.fold, b.fold);
    if (!r.template) continue;
    assert.ok(b.branches.hid && !b.branches.hid.trace.length);
    assert.notEqual(r.fold, r.source);
    for (const t of Object.values(r.arms)) {
      assert.ok(t.trace.length <= 8);
      assert.equal(t.pass, !!t.trace.at(-1)?.pass);
      for (let n = 1; n < t.trace.length; n++) assert.equal(t.trace[n - 1].after, t.trace[n].state);
    }
  }
  for (const arm of ['before', ...arms]) {
    const won = [],
      lost = [],
      gained = [],
      held = [];
    let calls = 0;
    for (const g of rows) {
      const t = g.arms[arm] ?? g.before;
      calls += g.cost + (t.trace?.length ?? t.n);
      if (t.pass) {
        won.push(g.code);
        if (g.split !== 'development') held.push(g.code);
      }
      if (t.pass && !g.before.pass) gained.push(g.code);
      if (!t.pass && g.before.pass) lost.push(g.code);
    }
    stats[arm] = { won, lost, gained, held, calls };
  }
  const b = read('AN682.json').series[j].stats.joint;
  assert.deepEqual(stats.before.won, b.won);
  assert.equal(stats.before.calls, b.calls);
  const triggered = rows.filter((g) => g.template),
    fire = triggered.map((t) => t.code);
  const possible = stats.transfer.gained.filter(
    (c) =>
      stats.transfer.held.includes(c) &&
      !historic.has(c) &&
      !arms.slice(1).some((a) => stats[a].won.includes(c)),
  );
  return { digest: hash(rows), fire, stats, possible };
}
const data = [0, 1].map((j) =>
  compare(cat(691 + j), j, ['transfer', 'local', 'order', 'reverse', 'rotated', 'empty']),
);
publish('AN693.json', data);
export default data;
