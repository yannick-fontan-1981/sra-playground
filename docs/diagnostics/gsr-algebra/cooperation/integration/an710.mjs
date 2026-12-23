import assert from 'node:assert/strict';
import { start, games, progress, step } from './an469-native.mjs';
import { read, publish } from './an316-io.mjs';
import { store, unpack } from './an352-io.mjs';
import { describe, flatten, transition } from '../../../../../src/gsa/goal-conditions.mjs';
const i = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(i));
const tasks = [
  ...unpack('AN640-' + i).flatMap((t) => t.programs.map(({ path }) => ({ idx: t.idx, level: 1, path }))),
  ...read('AN653-seeds.json').examples.filter((t) => t.idx % 3 === i && t.points.length <= 8),
];
const samples = unpack('AN698-' + i),
  data = [];
assert.equal(samples.length, tasks.length);
for (const [j, t] of tasks.entries()) {
  const r = samples[j],
    g = games[t.idx];
  assert.equal(r.idx, t.idx);
  assert.equal(r.level, t.level);
  assert.equal(g.split, 'development');
  assert.equal(g.fold, r.fold);
  const s = await start(g.code, t.level),
    plan = t.points?.map((data) => ({ id: 6, data })) ?? t.path.map((k) => s.commands[k]);
  const history = [],
    steps = [];
  let b = s.b,
    d;
  for (const [at, c] of plan.entries()) {
    const grid = flatten(b.frame),
      f = describe(grid, b.availableActionIds, history)(c);
    if (!d) {
      const launch = await s.run(c);
      d = launch.d;
      b = launch.end;
    } else b = await step(d, c);
    const win = progress(s.b, b) && b.levelsCompleted > s.b.levelsCompleted;
    const seen = transition(grid, flatten(b.frame), c, history.at(-1)?.cmd);
    history.push(seen);
    assert.equal(win, at === plan.length - 1);
    if (win) assert.deepEqual(f.facts, r.examples[0].facts);
    const compare = r.examples.find((e) => e.method === 'replace' && e.at === at);
    const omit = r.examples.find((e) => e.method === 'remove' && e.at === at);
    const label = win ? 'win' : compare && !compare.pass ? 'sensitive' : compare ? 'exchangeable' : 'unknown';
    steps.push({ ...f, label, effect: win ? 'credit' : seen.effect, omission: omit?.pass });
  }
  data.push({ idx: r.idx, fold: r.fold, steps });
}
const id = 'AN710-' + i;
publish(id + '.json', { digest: store(id, data), programs: data.length });
console.log(id, data.length);
