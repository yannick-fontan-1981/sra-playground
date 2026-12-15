// Third reader, offline only. The code and the unknown meaning of the
// marks must satisfy all observations at once with the same law.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { read } from './replay.mjs';
import { directAnswers } from './direct.mjs';
import { jointAssignments } from '../../../../src/sic/inner-voice-joint-assignments.ts';
import { evaluateFeedbackAccounting } from '../../../../src/logos-engine/v6-feedback-sequences-finite.ts';

const trial = read('frozen')[1];
const encode = (v) => 'value:' + v;
function compare(input, remove = -1) {
  const { revealed, alphabet, length, configuration } = input;
  const rows = input.history.filter((_, i) => i !== remove);
  const labels = new Set(rows.flatMap((r) => r.marks));
  while (labels.size < 3) labels.add('absent-label/' + labels.size);
  const meanings = [];
  for (const exact of labels)
    for (const elsewhere of labels)
      if (exact !== elsewhere) {
        const absent = [...labels].find((t) => t !== exact && t !== elsewhere);
        for (const order of configuration.allocation_orders)
          meanings.push({ exact, elsewhere, absent, order });
      }
  const values = revealed.map((v) => (v === null ? alphabet : [v]));
  const tests = rows.map((row) => ({
    id: row.ref,
    holds: (state) => {
      const expected = evaluateFeedbackAccounting(
        state.slice(0, length).map(encode),
        row.values.map(encode),
        meanings[state[length]],
      );
      return expected.join() === row.marks.join();
    },
  }));
  const answer = jointAssignments(
    values,
    tests.length ? [meanings.map((_, i) => i)] : [],
    tests.length ? tests : [{ id: 'initial-domain', holds: () => true }],
    configuration.maximum_candidates * 2 + configuration.maximum_evaluations,
  );
  assert.equal(answer.status, 'supported');
  const direct = directAnswers(input, remove);
  assert.deepEqual(
    answer.possible.map((p) => p.values.map(encode)),
    direct.candidates,
  );
  const fixed = answer.fixed.map(({ index, value }) => [index, value]);
  assert.deepEqual(fixed, direct.fixed);
  const n = trial.actions.findIndex((t) => t.ref === input.ref) + 1;
  assert.ok(n > 0);
  const derived = fixed.filter(([index]) => revealed[index] === null);
  return { n, count: answer.possible.length, fixed, derived, ...(remove >= 0 ? { remove } : {}) };
}
const tests = trial.feedback.map((input) => compare(input));
const candidate = trial.feedback.find((t) => t.ref === trial.actions[87].ref);
const cuts = candidate.history.map((_, i) => compare(candidate, i));
assert.equal(tests.length, 34);
assert.deepEqual(
  tests.filter((t) => t.count > 1 && t.derived.length).map((t) => [t.n, t.derived]),
  [
    [
      88,
      [
        [0, 5],
        [2, 5],
      ],
    ],
  ],
);
assert.deepEqual(
  cuts.map((t) => t.count),
  [13, 21, 12],
);
assert.ok(cuts.every((t) => !t.derived.length));
writeFileSync(new URL('symboles.json', import.meta.url), JSON.stringify({ tests, cuts }, null, 2) + '\n');
console.log(
  tests.length,
  tests.at(-1),
  cuts.map((c) => c.count),
);
