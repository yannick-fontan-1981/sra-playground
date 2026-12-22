import { start, digest, step, progress, comparable } from './an469-native.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { hash } from './an313-receipts.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import assert from 'node:assert/strict';
const shard = Number(process.argv.find((k) => k.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const data = unpack('AN513'),
  archive = unpack('AN505'),
  records = [];
for (const [j, g] of data.entries()) {
  if (j % 3 !== shard) continue;
  const { code, plans, seal } = g;
  assert.equal(hash(plans), seal);
  const s = await start(code, 1);
  assert.deepEqual(s.commands, archive[j].commands);
  assert.equal(s.root, archive[j].blocks[0].origin.digest);
  const traces = new Map(),
    branches = {};
  for (const [arm, group] of Object.entries(plans)) {
    const runs = [];
    for (const plan of group) {
      const key = plan.path.join('/');
      if (!traces.has(key)) {
        const frames = [],
          steps = [];
        let b = s.b,
          d;
        for (const i of plan.path) {
          const c = s.commands[i];
          if (!b.availableActionIds.includes(c.id)) break;
          if (!d) {
            const launch = await s.run(c);
            d = launch.d;
            b = launch.end;
          } else b = await step(d, c);
          steps.push({
            i,
            next: digest(b),
            status: [b.level, b.levelsCompleted, b.state],
            pass: progress(s.b, b),
          });
          frames.push(b.frame);
          if (!comparable(s.b, b)) break;
        }
        traces.set(key, { steps, frames });
      }
      const { steps, frames } = traces.get(key);
      const pass = steps.some((t) => t.pass);
      let forecast = null;
      if (plan.kind === 'meet') {
        const { slot, subject, target, route } = plan;
        const predictions = [];
        for (const [i, state] of route.entries()) {
          const tick = i + slot;
          if (!frames[tick] || steps[tick].pass) break;
          const parts = new MotionTree(frames[tick]).tracks;
          const a = parts.get(subject),
            b = parts.get(target);
          if (!a || !b) break;
          const gap = [0, 1].map((k) => b.bbox[k] + b.bbox[k + 2] - a.bbox[k] - a.bbox[k + 2]);
          predictions.push(equal(gap, state.gap));
        }
        forecast = {
          length: route.length,
          read: predictions.length,
          consistent: predictions.length === route.length && predictions.every(Boolean),
        };
      }
      runs.push({ steps, pass, forecast });
    }
    branches[arm] = runs;
  }
  records.push({
    code,
    seal,
    branches,
    physical: traces.size,
    actions: [...traces.values()].reduce((n, t) => n + t.steps.length, 0),
  });
}
const id = 'AN514-' + shard;
publish(id + '.json', { digest: store(id, records), games: records.length });
console.log(
  id,
  records.length,
  Object.keys(records[0].branches).map(
    (k) => records.filter((t) => t.branches[k].some((r) => r.pass)).length,
  ),
);
