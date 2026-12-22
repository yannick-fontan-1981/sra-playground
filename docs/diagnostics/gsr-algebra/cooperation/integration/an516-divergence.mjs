import { start, step, digest } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { diff, moves } from '../../../../../src/gsa/observable-properties.mjs';
import assert from 'node:assert/strict';
const captures = new Map([0, 1, 2].flatMap((i) => unpack('AN514-' + i)).map((g) => [g.code, g]));
const records = [];
for (const g of unpack('AN513')) {
  const contacts = g.plans.causal.flatMap((p, i) => (p.kind === 'meet' && p.route.length > 1 ? [i] : []));
  if (!contacts.length) continue;
  const s = await start(g.code, 1);
  for (const i of contacts) {
    const { path, route, slot, subject, target, stable } = g.plans.causal[i];
    const run = captures.get(g.code).branches.causal[i];
    const history = [];
    let d,
      b = s.b;
    for (const [t, j] of path.entries()) {
      const c = s.commands[j];
      const previous = b.frame;
      if (!b.availableActionIds.includes(c.id)) {
        history.push('unavailable');
        break;
      }
      if (!d) {
        const a = await s.run(c);
        d = a.d;
        b = a.end;
      } else b = await step(d, c);
      assert.equal(digest(b), run.steps[t].next);
      if (t < slot) continue;
      const k = t - slot;
      const tree = new MotionTree(previous);
      tree.forecast({ id: null });
      tree.observe(b.frame);
      const u = tree.tracks.get(subject)?.step,
        v = tree.tracks.get(target)?.step;
      if (!u || !v) {
        history.push('lost');
        break;
      }
      const actual = diff(u, v);
      const forecast = diff(diff(route[k].x, route[k].y), k ? diff(route[k - 1].x, route[k - 1].y) : [0, 0]);
      if (!equal(actual, forecast)) {
        const [x, y] = actual,
          [a, h] = forecast;
        history.push(
          !moves(actual) ? 'stalled' : x * h === y * a && x * a + y * h > 0 ? 'magnitude' : 'direction',
        );
        break;
      }
      history.push('exact');
      if (k === route.length - 1) break;
    }
    records.push({ code: g.code, i, stable, history });
  }
}
const count = (a) => Object.fromEntries([...Map.groupBy(a, (t) => t)].map(([k, b]) => [k, b.length]));
const stats = {
  n: records.length,
  first: count(records.map((t) => t.history[0])),
  reason: count(records.map((t) => t.history.at(-1))),
  at: count(records.map((t) => t.history.length)),
};
publish('AN516-divergence.json', { stats, records });
console.log(JSON.stringify(stats));
