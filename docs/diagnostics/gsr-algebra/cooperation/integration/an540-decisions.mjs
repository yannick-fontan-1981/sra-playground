import { start, step, digest, comparable, progress } from './an469-native.mjs';
import { unpack } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import { CausalRevision, bonuses } from '../../../../../src/gsa/causal-revision.mjs';

import assert from 'node:assert/strict';
const data = unpack('AN513'),
  archive = unpack('AN505'),
  effects = unpack('AN510'),
  models = read('AN522.json').models;
const campaigns = [0, 1, 2].flatMap((j) => unpack('AN538-' + j));
const switches = [];
for (const { code, branches, fold } of campaigns) {
  const j = data.findIndex((t) => t.code === code);
  const planIndex = branches.predict.findIndex((r) => r.pass);
  if (planIndex < 0) continue;
  const s = await start(code, 1),
    initial = archive[j];
  const model = models.find((t) => t.exclude === fold) ?? models[0];
  const world = new CausalRevision(
    s.commands,
    { lead: initial.blocks[1].lead, slots: effects[j].blocks, origins: initial.blocks.map((b) => b.origin) },
    model,
    initial.blocks,
    'predict',
  );
  for (let p = 0; p <= planIndex; p++) {
    let d,
      b = s.b;
    world.begin(data[j].plans.causal[p], s.root);
    for (const [t, e] of branches.predict[p].events.entries()) {
      const frame = b.frame,
        state = digest(b),
        args = [frame, b.availableActionIds, state, 8 - t];
      assert.equal(state, e.state);
      const decision = world.planStep(...args);
      assert.equal(decision.f.i, e.i);
      if (e.i !== e.neutral && p === planIndex) {
        const options = s.commands.map((c, i) =>
          b.availableActionIds.includes(c.id)
            ? world.rivals.predict(decision.s, i, state, world.history)
            : null,
        );
        const views = {};
        for (const kind of ['predict', 'anchor', 'local', 'fixed', 'avoidOnly', 'contrastOnly', 'recall']) {
          const weights = bonuses(options, kind, 8 - t);
          const best = world.decide(...args, true, 'recall', weights);
          views[kind] = {
            i: best.i,
            score: best.score,
            selected: weights.get(e.i) ?? 0,
            other: weights.get(e.neutral) ?? 0,
          };
        }
        const summarize = (q) =>
          q && {
            choice: q.choice,
            source: q.source,
            sites: q.best.size,
            alternatives: Object.fromEntries(Object.entries(q.variants).map(([k, m]) => [k, m.size])),
          };
        switches.push({
          code,
          trial: p + 1,
          position: t + 1,
          selected: e.i,
          other: e.neutral,
          novel: e.novel,
          chosen: summarize(options[e.i]),
          rejected: summarize(options[e.neutral]),
          views,
        });
      }
      if (!t) {
        const launch = await s.run(s.commands[e.i]);
        d = launch.d;
        b = launch.end;
      } else b = await step(d, s.commands[e.i]);
      assert.equal(digest(b), e.after);
      world.feedback(decision, frame, b.frame, e.after, progress(s.b, b), comparable(s.b, b));
    }
  }
}
publish('AN540-decisions.json', switches);
for (const e of switches)
  console.log(
    e.code,
    e.position,
    e.chosen?.choice,
    e.chosen?.sites,
    e.rejected?.choice,
    e.rejected?.sites,
    Object.values(e.views)
      .map((t) => t.i)
      .join(','),
  );
