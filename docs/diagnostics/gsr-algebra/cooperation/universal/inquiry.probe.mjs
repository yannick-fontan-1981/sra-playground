import assert from 'node:assert/strict';
import { inquire, distinguish } from '../../../../../src/sic/algebra/inquiry.ts';
import { advanceBelief } from '../../../../../src/sic/algebra/hidden-states.ts';
import { episodes } from '../../../../../src/sic/algebra/episodes.ts';
import { induce, predict } from '../../../../../src/sic/algebra/conditions.ts';
import { canonical } from '../../../../../src/logos-engine/canonical.ts';
import { fixture, archive, read } from './transfer.probe.mjs';

const initial = () => ({
  scope: 'trial',
  source: 'start',
  subject: 'terminal',
  worlds: ['latch', 'instant', 'clock'].map((id) => ({ id, state: { law: id, age: 0, triggered: false } })),
});
const model = {
  inputs: ['destroy', 'touch', 'wait', 'inspect'],
  key: canonical,
  safe: (_, action) => action !== 'destroy',
  step(s, input) {
    const state = { ...s };
    if (input === 'touch') state.triggered = true;
    if (input === 'wait') state.age = 1 - s.age;
    const on = s.law === 'latch' ? s.triggered : s.law === 'clock' ? s.age === 1 : false;
    return {
      state,
      projection: input === 'inspect' ? (on ? 'lit' : 'dark') : input === 'destroy' ? s.law : 'quiet',
    };
  },
};
// The oracle consumes the actual history, independently of the candidate simulators.
function device(law, history) {
  if (history.at(-1) !== 'inspect') return 'quiet';
  const latch = law === 'latch' && history.includes('touch');
  const timed = law === 'clock' && history.filter((s) => s === 'wait').length % 2 === 1;
  return latch || timed ? 'lit' : 'dark';
}
function reply(b, input, value) {
  return { scope: b.scope, source: b.source, subject: b.subject, input, after: b.source + '+', value };
}
export function run(probe) {
  probe(
    'O09 T03 K04 L02 M08',
    'Check a recalled effect against a rival before reusing it in the same regime',
    () => {
      const bank = archive('events').episodes;
      const report = [];
      for (const reversed of [false, true]) {
        const w = fixture('events', 0),
          hint = read(bank, w);
        const prior = {
          scope: 'batch',
          source: 'first',
          subject: 'orientation',
          worlds: [
            { id: 'same', state: false },
            { id: 'inverted', state: true },
          ],
        };
        const question = inquire(
          prior,
          {
            inputs: ['watch', ...w.controls],
            key: String,
            step: (state, input) => ({
              state,
              projection: input === 'watch' ? 'still' : String((input === hint.input) !== state),
            }),
          },
          1,
          10,
        );
        assert.equal(question.status, 'plan');
        const test = question.choice.input,
          value = String(!w.apply(test, reversed).negative);
        const fit = question.accept(reply(prior, test, value)).belief;
        assert.equal(fit.worlds.length, 1);
        let errors = 0;
        for (let i = 1; i < 16; i++) {
          const other = fixture('events', i),
            prediction = read(bank, other);
          const choice = other.controls.find((input) => (prediction.input === input) !== fit.worlds[0].state);
          errors += Number(other.apply(choice, reversed).negative);
        }
        assert.equal(errors, 0);
        report.push({ reversed, calibration: 1, calibrationMiss: value === 'false', future: 15, errors });
      }
      return report;
    },
    'robustness',
    'simulation',
  );
  probe(
    'F02 F03 K01 K02 K09 L01',
    'Keep an abstaining explanation. Exclude a return from another subject or time',
    () => {
      const b = initial(),
        q = reply(b, 'inspect', 'other');
      assert.equal(advanceBelief(b, { ...q, subject: 'other' }, model.step), undefined);
      assert.equal(advanceBelief(b, { ...q, source: 'future' }, model.step), undefined);
      const outside = advanceBelief(b, q, model.step);
      assert.equal(outside.review.outside, true);
      assert.equal(inquire(outside.belief, model, 2, 40).status, 'outside');
      const waiting = advanceBelief(b, q, (s, i) =>
        s.law === 'latch' ? { state: s, projection: null } : model.step(s, i),
      );
      assert.deepEqual(waiting.review.unknown, ['latch']);
      assert.equal(waiting.review.identified, null);
      assert.deepEqual([...waiting.review.refuted].sort(), ['clock', 'instant']);
      return waiting.review;
    },
  );
  probe(
    'J04 J11 K03 K04 K08 T01 T04 T06 T09',
    'Identify three hidden causes using only safe multi-step observations',
    () => {
      const histories = [];
      for (const secret of ['latch', 'clock', 'instant']) {
        const path = [];
        let b = initial();
        assert.equal(inquire(b, model, 1, 1000).status, 'no-plan');
        assert.equal(inquire(b, model, 3, 1000).status, 'no-plan');
        assert.equal(inquire(b, model, 4, 1).status, 'incomplete');
        while (b.worlds.length > 1) {
          const q = inquire(b, model, 4 - path.length, 5000);
          assert.equal(q.status, 'plan');
          assert.ok(!path.length ? q.choice.worst === 4 : q.choice.worst <= 4 - path.length);
          const { input } = q.choice;
          assert.notEqual(input, 'destroy');
          const prediction = q.choice.forecasts.predictions.find((p) => p.model === secret);
          assert.equal(q.accept(reply(b, 'wrong', 'lit')), undefined);
          path.push(input);
          const result = device(secret, path);
          assert.deepEqual(prediction.values, [result]);
          const reviewed = q.accept(reply(b, input, result));
          b = reviewed.belief;
        }
        assert.equal(b.worlds[0].id, secret);
        histories.push({ secret, path });
      }
      return histories;
    },
    'autonomy',
    'simulation',
  );
  probe(
    'K08 E10 I08',
    'Separate an unreachable observation from a bounded search cut',
    () => {
      const [a, b] = initial().worlds.map((w) => w.state);
      const tests = distinguish(a, b, model, 100);
      assert.deepEqual(tests.path, ['touch', 'inspect']);
      assert.equal(distinguish(a, b, model, 1).status, 'incomplete');
      const reduced = { ...model, inputs: ['wait', 'inspect'] };
      const same = distinguish(a, b, reduced, 100);
      assert.equal(same.status, 'equivalent');
      assert.equal(same.pairs, 2);
      assert.equal(
        distinguish(a, b, { ...reduced, step: (s) => ({ state: s, projection: null }) }, 20).status,
        'unknown',
      );
      return { witness: tests.path, closedPairs: same.pairs };
    },
    'correctness',
    'simulation',
  );
  probe(
    'D01 D02 D03 D04 D05 M01 M02 M03 M04 L08 T03',
    'Derive two explanations, select an unseen disagreement and test a new prediction',
    () => {
      const observations = [
        [false, false],
        [true, true],
        [true, false],
        [false, true],
      ].map(([p, q], i) => ({
        scope: 'valves',
        command: 'try',
        role: 'flow',
        revision: i + 1,
        source: 'sensor' + i,
        before: { p, q },
        outcome: p,
      }));
      const fit = (trials, n) =>
        induce(
          episodes(trials),
          { scope: 'valves', asOf: n, role: 'flow', command: 'try' },
          { maxColumns: 2, maxFeatures: 2, nodes: 60, pairs: 30 },
        );
      const first = fit(observations, 2);
      assert.equal(first.models.length, 2);
      assert.deepEqual(first, fit(observations.slice(0, 2), 2));
      const alternatives = first.models.map((m, i) => ({ id: 'rule' + i, state: m }));
      const possible = observations.map((t) => t.before);
      const b = { scope: 'valves', source: 'two', subject: 'flow', worlds: alternatives };
      const laws = {
        inputs: possible.map((_, i) => String(i)),
        key: (s) => canonical(s.keys),
        step: (state, input) => {
          const result = predict([state], possible[+input]);
          return { state, projection: result.status === 'common' ? String(result.outcome) : null };
        },
      };
      const offer = inquire(b, laws, 1, 10);
      assert.equal(offer.status, 'plan');
      const index = +offer.choice.input;
      assert.ok(index >= 2);
      const actual = observations[index];
      const r = offer.accept(reply(b, offer.choice.input, String(actual.outcome)));
      assert.equal(r.belief.worlds.length, 1);
      const unseen = observations[index === 2 ? 3 : 2];
      const forecast = predict([r.belief.worlds[0].state], unseen.before);
      assert.equal(forecast.outcome, unseen.outcome);
      assert.ok(!forecast.answers[0].sources.includes(unseen.source));
      return {
        before: first.models.map((t) => t.keys),
        ask: actual.before,
        predict: unseen.before,
        answer: forecast.outcome,
      };
    },
    'autonomy',
    'simulation',
  );
}
