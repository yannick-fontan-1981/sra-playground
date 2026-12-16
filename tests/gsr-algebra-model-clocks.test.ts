import test from 'node:test';
import assert from 'node:assert/strict';
import {
  inferClocks,
  advanceClock,
  observePulse,
  planPulse,
  predictPulse,
  type Event,
} from '../src/sic/algebra/event-clocks.ts';
import { periodicHistories } from '../src/sic/inner-voice-histories.ts';

const control = (a: number, b: number) => ({ input: 'act' + a + b, features: { a, b } });
function sample(schedule: number[], period = 3): Event[] {
  let k = 0;
  return schedule.map((t, i) => ({
    source: 's' + i,
    after: 's' + (i + 1),
    scope: 'room',
    ...control(t, t),
    pulse: !!t && ++k % period === 0,
  }));
}
const history = sample([1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1]);
test('M05 — do not collapse two correlated triggers before an actual discriminating event', () => {
  assert.deepEqual(
    periodicHistories(
      history.map((t) => t.pulse),
      8,
    ),
    [],
  );
  let fit = inferClocks(history)!;
  assert.deepEqual(
    fit.models.map((m) => m.when),
    [{ a: 1 }, { b: 1 }],
  );
  const controls = [control(1, 0), control(0, 1)];
  assert.equal(planPulse(fit, controls, 'identify', 2)?.status, 'no-plan');
  for (let i = 0; i < 3; i++) {
    const plan = planPulse(fit, controls, 'identify', 3 - i);
    assert.equal(plan?.status, 'plan');
    assert.equal(plan.choice.input, controls[0]!.input);
    assert.equal(plan.choice.forecasts.contrast, i === 2);
    const response = observePulse(fit, controls[0]!, {
      ...controls[0]!,
      source: fit.source,
      after: 't' + i,
      scope: fit.scope,
      pulse: i === 2,
    })!;
    assert.equal(response.status, 'updated');
    fit = response.fit;
    assert.equal(fit.models.length, i === 2 ? 1 : 2);
  }
  assert.deepEqual(fit.models[0]!.when, { a: 1 });
  assert.equal(planPulse(fit, controls, 'identify', 3)?.status, 'achieved');
  const p = planPulse(fit, controls, 'pulse', 3)!;
  assert.equal(p.status, 'plan');
  assert.equal(p.choice.worst, 3);
});
test('M05 — missing feedback advances phase but cannot refute or train a missing witness', () => {
  const fit = inferClocks(history)!;
  const cmd = control(1, 0),
    receipt = { ...cmd, scope: fit.scope, source: fit.source, after: 'new', pulse: null };
  const next = observePulse(fit, cmd, receipt)!;
  assert.equal(next.status, 'updated');
  assert.deepEqual(
    next.fit.models.map((m) => m.phase),
    [1, 0],
  );
  assert.deepEqual(
    fit.models.map((m) => m.phase),
    [0, 0],
  );
  assert.equal(predictPulse(fit, { input: 'u', features: { a: 1 } })?.unknown.length, 1);
  assert.equal(advanceClock(fit.models[0]!, {}), undefined);
  for (const edit of [
    { after: 's0' },
    { input: 'bad' },
    { source: 'stale' },
    { scope: 'new' },
    { features: {} },
  ]) {
    assert.equal(observePulse(fit, cmd, { ...receipt, ...edit }), undefined);
  }
  assert.equal(observePulse(fit, cmd, { ...receipt, pulse: true })?.status, 'refit');
  const incomplete = sample([1, 1, 1, 1, 1, 1]);
  incomplete[1]!.pulse = null;
  assert.equal(inferClocks(incomplete)?.models.length, 0);
});
test('M05 — no latent state for visible rules, broken traces or a single cycle', () => {
  assert.equal(inferClocks(history.map((e) => ({ ...e, pulse: e.features.a === 1 }))), undefined);
  assert.equal(inferClocks(history.slice(0, 3)), undefined);
  for (const edit of [{ scope: 'new' }, { source: 'unrelated' }, { after: 's0' }, { features: { a: 0 } }]) {
    assert.equal(inferClocks(history.map((e, i) => (i === 5 ? { ...e, ...edit } : e))), undefined);
  }
  assert.equal(inferClocks(history, 2)?.models.length, 0);
  const plain = inferClocks(sample([1, 1, 1, 1, 1, 1]))!;
  assert.deepEqual(plain.models, [{ when: {}, cycle: [false, false, true], phase: 0 }]);
});
test('M05 — a conjunction advances the clock, other commands leave phase unchanged', () => {
  let k = 0;
  const seq = [3, 2, 0, 3, 1, 3, 3, 2, 3, 0, 2, 1, 1, 3, 1, 3, 3, 0, 3, 3, 2, 1, 0, 3, 1, 3];
  const observations = seq.map((code, i) => ({
    ...control(code >> 1, code & 1),
    source: 'step' + i,
    after: 'step' + (i + 1),
    scope: 'field',
    pulse: code === 3 && ++k % 4 === 0,
  }));
  const fit = inferClocks(observations)!;
  assert.deepEqual(
    fit.models.map((m) => m.when),
    [{ a: 1, b: 1 }],
  );
  assert.equal(fit.models[0]?.cycle.length, 4);
  assert.equal(advanceClock(fit.models[0]!, { a: 1, b: 0 })?.phase, fit.models[0]!.phase);
});
