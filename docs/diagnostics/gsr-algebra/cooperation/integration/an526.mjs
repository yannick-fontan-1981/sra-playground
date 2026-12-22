import { start, digest, comparable, step, progress } from './an469-native.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import { WorldRevision } from '../../../../../src/gsa/world-feedback.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const shard = Number(process.argv.find((k) => k.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const data = unpack('AN513'),
  archive = unpack('AN505'),
  effects = unpack('AN510');
const models = read('AN522.json').models;
const ablate = process.argv.includes('--ablate');
const recall = process.argv.includes('--recall');
assert.ok(!(ablate && recall));
const arms = recall
  ? ['recall']
  : ablate
    ? ['counts', 'edges', 'motion', 'noMotion', 'reset']
    : ['position', 'revision'];
const records = [];
for (const [j, g] of data.entries()) {
  if (j % 3 !== shard) continue;
  const { code, plans, seal, fold, split } = g;
  assert.equal(hash(plans), seal);
  const s = await start(code, 1);
  const initial = archive[j];
  assert.equal(effects[j].code, code);
  assert.deepEqual(s.commands, initial.commands);
  assert.equal(s.root, initial.blocks[0].origin.digest);
  const model = models.find((t) => t.exclude === fold) ?? models[0];
  assert.ok(!model.folds.includes(fold));
  const branches = {};
  for (const arm of arms) {
    const learn = arm !== 'position';
    const createWorld = () =>
      new WorldRevision(
        s.commands,
        {
          lead: initial.blocks[1].lead,
          slots: effects[j].blocks,
          origins: initial.blocks.map((b) => b.origin),
        },
        model,
      );
    let world = createWorld();
    const runs = [];
    for (const plan of plans.causal) {
      const events = [];
      let d,
        b = s.b;
      if (arm === 'reset') world = createWorld();
      world.begin(plan, s.root);
      for (let t = 0; t < 8; t++) {
        const state = digest(b),
          frame = b.frame;
        const args = [frame, b.availableActionIds, state, 8 - t];
        // Preserve exact observations (including lost bindings), disable rule transfer across scenes.
        if (recall) world.knowledge.patches.clear();
        const f = world.decide(...args, learn, arm);
        if (!f) break;
        const noLearn = learn && !ablate ? world.decide(...args, false) : f;
        const c = s.commands[f.i];
        if (!t) {
          assert.equal(f.i, plan.path[0]);
          const launch = await s.run(c);
          d = launch.d;
          b = launch.end;
          assert.equal(digest(b), initial.blocks[0].results[f.i].digest);
        } else b = await step(d, c);
        const after = digest(b);
        const e = world.observe(f, frame, b.frame, after, progress(s.b, b), learn);
        events.push({
          ...e,
          state,
          after,
          alternative: noLearn.i,
          status: [b.level, b.levelsCompleted, b.state],
        });
        if (!comparable(s.b, b)) break;
      }
      runs.push({
        events: ablate ? events.map(({ i, pass, after }) => ({ i, pass, after })) : events,
        pass: events.some((e) => e.pass),
      });
    }
    branches[arm] = { runs, updates: world.knowledge.journal.log.length };
  }
  records.push({ code, fold, split, branches });
}
const id = (recall ? 'AN527-recall-' : ablate ? 'AN527-' : 'AN526-') + shard;
publish(id + '.json', { digest: store(id, records), games: records.length });
console.log(
  id,
  records.length,
  ...arms.map((k) =>
    records
      .filter((t) => t.branches[k].runs.some((r) => r.pass))
      .map((t) => t.code)
      .join(','),
  ),
);
