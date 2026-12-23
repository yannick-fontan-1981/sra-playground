import assert from 'node:assert/strict';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { start, digest } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { fromCalibration } from '../../../../../src/gsa/rival-effects.mjs';
import { hypothesize, openings, selectModel } from '../../../../../src/gsa/win-hypotheses.mjs';
import {
  relations,
  achieved,
  withContext,
  opportunities,
} from '../../../../../src/gsa/objective-relations.mjs';
const shard = Number(process.argv.find((k) => k.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const fits = read('AN582.json').models,
  rows = [];
for (const [idx, g] of unpack('AN505').entries()) {
  if (idx % 3 !== shard) continue;
  const { code, fold, split, blocks, commands } = g;
  const trial = await start(code, 1);
  assert.deepEqual(trial.commands, commands);
  const fit = selectModel(fits, fold),
    root = scene(trial.b.frame),
    belief = fromCalibration(blocks);
  const plans = openings(commands, belief, root, trial.root, fit);
  const cases = [];
  let calls = 0;
  for (const plan of plans) {
    const { path, goal } = plan;
    const model = fromCalibration(blocks);
    const c = { path, goal };
    cases.push(c);
    const route = await follow(trial, path);
    calls += route.edges.length;
    c.state = digest(route.b);
    if (!route.valid) {
      c.early = route.pass;
      continue;
    }
    const at = scene(route.b.frame),
      facts = relations(at);
    c.achieved = goal.length ? goal.every((k) => achieved(k, facts)) : null;
    const before = blocks[0].results[path[0]];
    assert.equal(before.digest, route.edges[0].after);
    const prev = scene(before.frame),
      q = model.predict(prev, path[1], before.digest, [path[0]]);
    model.train(prev, path[1], at, before.digest, [path[0]], q);
    const options = commands.map((cmd, i) =>
      route.b.availableActionIds.includes(cmd.id) ? model.predict(at, i, c.state, path) : null,
    );
    const { ranking } = hypothesize(at, options, root, path, commands, fit);
    const features = withContext(opportunities(at, options, path, commands).rows, root, at);
    c.seal = hash({ path, ranking, features });
    c.answers = [];
    for (const item of ranking) {
      const reply = await follow(trial, [...path, item.i]);
      calls += reply.edges.length;
      assert.equal(reply.edges[2].before, c.state);
      const match = reply.valid ? relations(scene(reply.b.frame)) : null;
      c.answers.push({
        ...item,
        t: features.find((t) => t.i === item.i).t,
        pass: reply.pass,
        after: digest(reply.b),
        reached: match && item.goals.length ? item.goals.every((k) => achieved(k, match)) : null,
      });
    }
  }
  rows.push({ code, split, fold, cases, calls });
}
const id = 'AN583-' + shard;
publish(id + '.json', { digest: store(id, rows), games: rows.length });
console.log(
  id,
  rows.length,
  rows.reduce((x, t) => x + t.calls, 0),
  rows
    .filter((g) => g.cases.some((t) => t.early || t.answers?.some((a) => a.pass)))
    .map((t) => t.code)
    .join(','),
);
