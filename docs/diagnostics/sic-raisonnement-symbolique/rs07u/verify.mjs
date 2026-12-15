import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { commonRecommendation } from '../../../../src/sic/inner-voice-rivals.ts';
import { measureLabeledSequence as measure } from '../../../../src/logos-engine/v6-labeled-sequence-observation.ts';
import { measureLabeledSequenceProgress } from '../../../../src/sic/labeled-sequence-explanation.ts';
const [dir, archive] = process.argv.slice(2);
const read = (d, f) => JSON.parse(readFileSync(join(d, f + '.jsonl')));
const mind = read(archive, 'MIND'),
  cat = read(archive, 'CATL-grouped');
const a = read(dir, 'advice'),
  b = read(dir, 'prediction');
const key = (s) => s.slice(s.indexOf(':epoch:'));
const step = (s) => Number(s.split(':revision:')[1].split(':')[0]);
for (const x of [a, b]) assert.equal(x.authority, x.actions);
assert.equal(a.actions, 93);
assert.equal(a.levels, 6);
assert.deepEqual(a.effects, mind.effects);
assert.equal(a.trace, mind.trace);
assert.deepEqual(
  a.levelStats.map((l) => l.prefixHash),
  mind.levelStats.map((l) => l.prefixHash),
);
const agreements = mind.experiment.choices.filter((t) => t.recommendation?.rule === 'C15');
const cuts = a.experiment.withdrawals;
assert.equal(cuts.length, 18);
assert.deepEqual(
  cuts.map((c) => key(c.source)),
  agreements.map((e) => key(e.history)),
);
for (const [i, t] of agreements.entries()) {
  const reduced = a.experiment.choices.find((e) => key(e.history) === key(t.history));
  assert.equal(reduced.recommendation, undefined);
  assert.deepEqual(cuts[i].removed, ['recommande', 'sequence', String(t.selected)]);
  assert.equal(reduced.selected, t.selected);
  assert.equal(a.effects[step(t.history) - 1][6], 'P05');
  const receipt = mind.experiment.placements.find((p) => p.before === t.history);
  const choices = receipt.plan.choices;
  assert.equal(choices.length, 2);
  assert.deepEqual(choices[0].cells, choices[1].cells);
  for (const omit of t.views) {
    const models = t.views.map((v) => v.model);
    const commands = [...new Set(t.views.flatMap((v) => v.allowed))];
    assert.equal(
      commonRecommendation(
        t.history,
        commands,
        models,
        t.views.filter((v) => v !== omit),
      ),
      undefined,
    );
  }
}
assert.equal(b.experiment.withdrawals.length, 1);
assert.equal(key(b.experiment.withdrawals[0].source), key(cat.experiment.choices[0].history));
assert.ok(cat.experiment.choices[0].roots.includes(b.experiment.withdrawals[0].removed));
assert.equal(cat.experiment.choices.filter((e) => e.roots.length === 2).length, 40);
assert.ok(cat.experiment.choices.every((e) => e.recommendation.supports === 1 && !e.recommendation.rule));
assert.equal(b.levels, 0);
assert.equal(b.actions, 13);
assert.equal(b.reason, 'session_action_budget');
assert.deepEqual(
  b.effects.slice(0, 2).map((e) => e.slice(0, 6)),
  cat.effects.slice(0, 2).map((e) => e.slice(0, 6)),
);
assert.notEqual(b.effects[0][7], cat.effects[0][7]);
assert.notDeepEqual(b.effects[2].slice(0, 2), cat.effects[2].slice(0, 2));
const { packets } = JSON.parse(
  gunzipSync(readFileSync('tests/fixtures/v6-labeled-sequence-original-public.json.gz')),
);
const rows = (i) => packets[i].packet.frame_rows;
const origin = measure(rows(0));
for (const i of [0, 1, 2]) {
  assert.equal(key(packets[i].observation.observation_ref), key(cat.experiment.choices[i].history));
  if (i > 0) assert.equal(measure(rows(i)), null);
  assert.equal(measure(rows(i), origin.buttons).context_ref, origin.context_ref);
}
const { x, y } = b.effects[0][1];
const button = origin.buttons.find((b) => b.point[0] === x && b.point[1] === y);
const progress = measureLabeledSequenceProgress(
  rows(0),
  rows(1),
  origin.query.bbox,
  origin.buttons.map((b) => b.label),
  button.label,
);
assert.equal(progress.filled, 1);
console.log(
  JSON.stringify(
    {
      mind: { steps: cuts.map((c) => step(c.source)), trace: a.trace, levels: a.levels, actions: a.actions },
      catl: {
        aliases: 40,
        removedAt: 1,
        reference: cat.levelStats[0].actions,
        levels: b.levels,
        actions: b.actions,
        firstReader: b.effects[0][7],
        firstDifferentCommand: 3,
        progress,
      },
    },
    null,
    2,
  ),
);
