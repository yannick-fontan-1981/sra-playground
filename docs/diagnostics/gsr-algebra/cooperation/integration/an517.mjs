import { start, step, digest } from './an469-native.mjs';
import { publish, read } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { conditions, diagnose, verdict } from '../../../../../src/gsa/motion-repair.mjs';
import { diff } from '../../../../../src/gsa/observable-properties.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const runs = new Map([0, 1, 2].flatMap((i) => unpack('AN514-' + i)).map((t) => [t.code, t]));
const records = [],
  prior = read('AN516-divergence.json').records;
for (const { code, fold, split, plans } of unpack('AN513')) {
  const contacts = plans.causal.flatMap((p, i) => (p.kind === 'meet' && p.route.length > 1 ? [i] : []));
  if (!contacts.length) continue;
  const s = await start(code, 1);
  for (const i of contacts) {
    const { path, slot, route, subject, target } = plans.causal[i];
    const run = runs.get(code).branches.causal[i],
      history = [];
    let d,
      b = s.b;
    for (const [tick, id] of path.entries()) {
      const c = s.commands[id],
        frame = b.frame,
        k = tick - slot;
      const stamp = digest(b);
      const u = k < 0 ? null : diff(route[k].x, route[k - 1]?.x ?? [0, 0]);
      const v = k < 0 ? null : diff(route[k].y, route[k - 1]?.y ?? [0, 0]);
      const t = k < 0 ? null : conditions(frame, new MotionTree(frame).tracks, subject, target, u, v);
      if (!d) {
        const launch = await s.run(c);
        d = launch.d;
        b = launch.end;
      } else b = await step(d, c);
      assert.equal(digest(b), run.steps[tick].next);
      if (k < 0) continue;
      const result = diagnose(frame, b.frame, subject, target),
        expected = diff(u, v);
      const label = verdict(expected, result.actual);
      history.push({
        code,
        fold,
        split,
        i,
        k,
        t,
        ref: hash([stamp, c, subject, target, expected]),
        expected,
        ...result,
        label,
      });
      if (label !== 'exact' || k === route.length - 1) break;
    }
    assert.deepEqual(
      history.map((t) => t.label),
      prior.find((t) => t.code === code && t.i === i).history,
    );
    records.push(history);
  }
}
const distinct = [...new Map(records.flatMap((a) => a.slice(1)).map((t) => [t.ref, t])).values()];
const count = (items) => Object.fromEntries([...Map.groupBy(items, (t) => t)].map(([k, a]) => [k, a.length]));
const stats = {
  plans: records.length,
  steps: records.flat().length,
  unique: distinct.length,
  outcomes: count(distinct.map((t) => t.label)),
  lost: count(
    records
      .map((a) => a.at(-1))
      .filter((e) => e.label === 'lost')
      .map((t) => t.subject + '/' + t.target),
  ),
};
publish('AN517.json', { digest: store('AN517', records), stats });
console.log(JSON.stringify(stats));
