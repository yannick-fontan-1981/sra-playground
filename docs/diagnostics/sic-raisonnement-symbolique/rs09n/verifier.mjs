import assert from 'node:assert/strict';
import { read } from './archive.mjs';
import { answerReaction, chooseReaction } from '../../../../src/sic/inner-voice-reactions.ts';
const [r] = read('parcours'),
  horizons = read('horizons'),
  removals = read('transferts');
assert.deepEqual(
  [r.code, r.target, r.mode, r.parallelWorkers, r.recoveries, r.reason, r.actions],
  ['GARE', 6, 'sic', 1, { reset: 0, undo: 0 }, 'target_levels_completed', 56],
);
assert.deepEqual(r.prior, r.current);
assert.deepEqual(
  r.current.levels.map((x) => x.actions),
  [7, 9, 2, 16, 16, 6],
);
assert.ok(r.current.levels.every((l) => l.won));
assert.equal(r.commands.length, r.actions);
assert.equal(r.rows.length, 20);
assert.equal(new Set(r.rows.map((x) => x.order)).size, 20);
assert.deepEqual(
  r.phases.map((p) => p.order),
  [54, 55, 56],
);
const count = { questions: 0, possible: 0, commands: 0, checked: 0, untested: 0, changed: 0 };
for (const row of r.rows) {
  const {
    source,
    order,
    level,
    gesture,
    command,
    move,
    questions,
    tests,
    responses,
    comparison: c,
    origin,
    choice,
    reactions,
  } = row;
  const input = [move.rail.col, move.rail.row].join(',');
  assert.ok(source.includes(':revision:' + order + ':'));
  assert.ok(row.after.includes(':revision:' + (order + 1) + ':'));
  assert.equal(gesture, order - r.current.levels.slice(0, level - 1).reduce((s, x) => s + x.actions, 0));
  assert.equal(r.commands[order - 1], command.action_ref + ':' + [command.data.x, command.data.y].join(','));
  assert.equal(questions.length, tests.length);
  assert.equal(responses.length, tests.length);
  assert.equal(c.selected.input, input);
  assert.equal(c.options.length, 1);
  const horizon = horizons.find((h) => h.g === order);
  if (horizon) {
    assert.deepEqual(
      tests.map(({ from, to, inputs }) => ({ from, to, inputs })),
      horizon.tests,
    );
    const best = horizon.options.find((p) => p.selected);
    assert.equal(input, best.option);
    assert.ok(horizon.options.every((p) => p.selected || p.firstPath.length > best.firstPath.length));
  }
  for (const [i, q] of questions.entries()) {
    const { from, to, inputs } = tests[i];
    assert.equal(tests[i].source, source);
    assert.notEqual(from, to);
    assert.deepEqual(
      [q.id, q.source, q.status, q.probe, q.forecasts],
      ['C16', source, 'possible', ['solliciter', from], [['effet', from, to]]],
    );
    assert.deepEqual(q.evidence, [
      { source, terms: ['effet', to, from] },
      { source, terms: ['peutAgir', from] },
    ]);
    assert.ok(!inputs.length || horizon);
    count.questions++;
    count.possible += Number(inputs.length > 0);
    count.commands += inputs.length;
    const attempted = inputs.includes(input);
    assert.deepEqual(responses[i], { from, to, status: attempted ? 'observed' : 'untested' });
    if (!attempted) count.untested++;
    else {
      count.checked++;
      assert.equal('train/' + move.train, from);
      const subject = JSON.stringify([from, to]);
      const forecast = c.selected.tests.find((t) => t.subject === subject);
      assert.deepEqual(forecast, {
        source,
        input,
        subject,
        conditional: 'transfer',
        independent: 'absent',
        contrast: true,
      });
      assert.deepEqual(reactions, [
        { subject, result: answerReaction(forecast, source, input, subject, 'transfer') },
      ]);
      assert.equal(reactions[0].result, 'conditional-only');
    }
  }
  const proposals = c.selected.tests.map(({ contrast, ...t }) => t);
  assert.deepEqual(
    chooseReaction(
      source,
      c.options.map((x) => x.input),
      proposals,
    ),
    c,
  );
  count.changed += Number(c.default !== input);
  const p = r.phases.find((p) => p.order === order);
  if (!p) {
    assert.ok(!choice && !origin && !reactions.length && !proposals.length);
    continue;
  }
  assert.deepEqual(
    [p.source, p.at, p.origin, p.after, p.level, p.index, p.phase, p.family, p.command, p.rules],
    [
      source,
      source,
      origin,
      row.after,
      level,
      0,
      'intervention',
      'sic_follow_visible_rail_transfers',
      r.commands[order - 1],
      ['C16', 'C13'],
    ],
  );
  assert.ok(origin.includes(':revision:' + (order - 1) + ':'));
  assert.deepEqual(p.proof, [origin, source]);
  assert.ok(p.closed && p.matched);
  assert.deepEqual(
    [choice.before, choice.at, choice.changed, choice.predictions, choice.recipients.length],
    [origin, source, false, JSON.parse(p.question), 1],
  );
  assert.deepEqual(choice.predictions, c.selected.tests);
}
assert.deepEqual(count, { questions: 21, possible: 4, commands: 9, checked: 3, untested: 18, changed: 0 });
assert.equal(removals.length, 3);
for (const {
  rows: [a, b, c],
} of removals) {
  assert.deepEqual([a.cut, b.cut, c.cut], [null, 'C16', 'C13']);
  assert.notDeepEqual(a.selected, b.selected);
  assert.deepEqual(b.selected, c.selected);
}
for (const id of ['C16', 'C13'])
  assert.deepEqual(r[id], { read: 3, proposed: 3, executed: 3, compared: 0, decisive: 0 });
console.log(count);
