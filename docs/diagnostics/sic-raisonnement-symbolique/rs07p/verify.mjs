import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { responseTrials, reviewResponses } from '../../../../src/sic/response-trials.ts';
const [archive, dir] = process.argv.slice(2);
const read = (d, f) => JSON.parse(readFileSync(join(d, f + '.jsonl')));
const ref = read(archive, 'GARE'),
  run = read(dir, 'settled');
const step = (e) => Number(e.source.split(':revision:')[1].split(':')[0]);
const key = (p) => [p.col, p.row].join(',');
for (const k of ['trace', 'effects', 'authority', 'actions', 'levels', 'reason'])
  assert.deepEqual(run[k], ref[k]);
assert.equal(run.actions, run.authority);
assert.equal(run.levels, 6);
assert.equal(run.actions, 56);
for (const [i, l] of run.levelStats.entries()) {
  assert.ok(l.won && l.activeMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions);
  assert.equal(l.prefixHash, ref.levelStats[i].prefixHash);
}
const { reports, interactions } = run.experiment;
const results = [];
assert.equal(reports.length, 20);
for (const e of interactions) {
  const qs = e.questions.filter((q) => q.id === 'C16');
  if (!qs.length) continue;
  const r = reports.find((r) => r.source === e.source);
  assert.deepEqual(e.move, r.move);
  // On these boards the independent, single-arm check has access only to the
  // current layout. It cannot certify a transfer through a chain of several arms.
  const { arms, trains } = e.board;
  const options = e.options.map((m) => {
    const actor = 'train/' + m.train,
      a = trains[m.train];
    const projected = trains.flatMap((b, i) =>
      arms.some(
        ({ col, row, dy }) =>
          a.row === row - dy &&
          b.row === row + dy &&
          a.bays[col - m.col - 1]?.box &&
          b.bays[col - b.col - 1]?.box === null,
      )
        ? [{ from: actor, to: 'train/' + i }]
        : [],
    );
    return { input: key(m.rail), actor, projected };
  });
  const tests = responseTrials(e.source, qs, options);
  assert.deepEqual(tests, r.tests);
  assert.deepEqual(responseTrials(e.source, [], options), []);
  assert.deepEqual(
    reviewResponses(e.source, tests, key(e.move.rail), e.settled ? e.effects : null),
    r.review,
  );
  for (const [i, t] of tests.entries()) {
    const { from, to, inputs } = t;
    const selected = key(e.move.rail);
    const status = r.review[i].status;
    if (status === 'observed') {
      assert.ok(e.effects.some((x) => x.from === from && x.to === to));
      assert.equal(reviewResponses(e.source, [t], selected, [])[0].status, 'contradicted');
      assert.equal(reviewResponses(e.source, [t], selected, null)[0].status, 'unknown');
    }
    results.push({
      step: step(e),
      from,
      to,
      inputs,
      selected,
      solicited: from === 'train/' + e.move.train,
      status,
    });
  }
}
assert.equal(results.length, 21);
assert.deepEqual(
  results.filter((r) => r.inputs.length).map((r) => r.step),
  [37, 54, 55, 56],
);
assert.deepEqual(
  results.filter((r) => r.status === 'observed').map((r) => r.step),
  [54, 55, 56],
);
assert.equal(results.filter((r) => r.status === 'untested').length, 18);
assert.equal(results.filter((r) => r.solicited).length, 8);
assert.equal(
  results.reduce((s, r) => s + r.inputs.length, 0),
  9,
);
console.log(
  JSON.stringify(
    { code: run.code, levels: run.levels, actions: run.actions, trace: run.trace, results },
    null,
    2,
  ),
);
