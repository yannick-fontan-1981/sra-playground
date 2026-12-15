import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  askDelay,
  noteStep,
  delayPlan,
  settleDelay,
  type DelayQuestion,
  type DelayedStep,
} from '../src/sic/inner-voice-delayed-effect.ts';
import { DecisionPhases } from '../src/sic/decision-phases.ts';
import type { NativeCommand } from '../src/logos-engine/v6-native-types.ts';
const stamp = (revision: number, epoch = 1, scope = 'run') => ({
  level_epoch: epoch,
  revision,
  levels_completed: epoch - 1,
  observation_ref: scope + ':epoch:' + epoch + ':revision:' + revision + ':frame:same',
});
const act = (n: number): NativeCommand => ({ action_ref: 'ACTION' + n, data: {} });
function history() {
  let trail: DelayedStep[] = [];
  for (const [i, command] of [1, 2, 3, 4].entries()) {
    const site = i === 0 ? 'first' : i === 3 ? 'second' : null;
    trail = noteStep(
      trail,
      stamp(i),
      stamp(i + 1),
      act(command),
      act(command),
      site ? 'preparation' : i === 1 ? 'selection' : 'intervention',
      site ? { site, from: 'empty', to: site, watch: 'opening' } : undefined,
    );
  }
  return trail;
}
const q: DelayQuestion = {
  subject: 'region',
  event: 'opening',
  needs: [
    { site: 'first', command: 'ACTION1', to: 'first' },
    { site: 'second', command: 'ACTION4', to: 'second' },
  ],
  alternatives: [
    { model: 'joint', value: 'lit' },
    { model: 'first', value: 'dark' },
    { model: 'second', value: 'dark' },
  ],
};
test('P25 · a measured change is distinct from selecting a control or credit alone', () => {
  const trail = history(),
    tested = askDelay(stamp(4), 0, act(5), trail, q)!;
  assert.deepEqual(tested.supports, [stamp(1).observation_ref, stamp(4).observation_ref]);
  assert.deepEqual(
    tested.proof,
    [0, 1, 2, 3, 4].map((i) => stamp(i).observation_ref),
  );
  const check = (v: string | null) =>
    settleDelay(tested, trail, q, tested.proof, stamp(4), stamp(5, 2), 0, act(5), v)!;
  assert.equal(check('lit').unique, 'joint');
  assert.deepEqual(check('lit').intervening, ['ACTION2', 'ACTION3']);
  assert.equal(check('dark').unique, null);
  assert.equal(check(null).unique, null);
  assert.ok(check(null).answers.every((r) => r.status === 'unknown'));
  assert.ok(check('different').answers.every((r) => r.status === 'refuted'));
  for (const phase of ['selection', 'preparation'] as const) {
    const change = {
      site: 'watch',
      from: 'blank',
      to: phase === 'selection' ? 'active' : 'blank',
      watch: 'later',
    };
    assert.deepEqual(noteStep(trail, stamp(4), stamp(5), act(2), act(2), phase, change), []);
  }
});
test('P25 · the later test cannot recover a missing preparation or an expired interval', () => {
  const trail = history(),
    t = askDelay(stamp(4), 0, act(5), trail, q)!;
  const settle = (tape: DelayedStep[], proof = t.proof, right = stamp(5), command = act(5), question = q) =>
    settleDelay(t, tape, question, proof, stamp(4), right, 0, command, 'lit');
  for (const [i, r] of trail.entries()) {
    assert.equal(settle(trail.filter((_, j) => j !== i)), undefined);
    assert.equal(
      settle(
        trail,
        t.proof.filter((v) => v !== r.after),
      ),
      undefined,
    );
    assert.equal(settle(trail.map((s, j) => (j === i ? { ...s, command: 'ACTION5' } : s))), undefined);
  }
  for (const right of [stamp(4), stamp(6), stamp(5, 1, 'stale')])
    assert.equal(settle(trail, t.proof, right), undefined);
  assert.equal(settle(trail, t.proof, stamp(5), act(4)), undefined);
  for (const question of [
    { ...q, event: 'different' },
    { ...q, needs: q.needs.slice(1) },
    { ...q, alternatives: q.alternatives.slice(1) },
  ])
    assert.equal(settle(trail, t.proof, stamp(5), act(5), question), undefined);
  assert.equal(askDelay(stamp(4), 0, act(5), trail, { ...q, needs: [q.needs[0]!, q.needs[0]!] }), undefined);
  assert.equal(
    askDelay(stamp(4), 0, act(5), trail, { ...q, alternatives: q.alternatives.slice(0, 1) }),
    undefined,
  );
  assert.deepEqual(noteStep(trail, stamp(4), stamp(5), act(1), act(2), 'preparation'), []);
  assert.equal(askDelay(stamp(4), 0, act(5), [...trail].reverse(), q), undefined);
  assert.equal(
    askDelay(
      stamp(4),
      0,
      act(5),
      trail.map((s, i) => (i === 0 ? { ...s, phase: 'selection' } : s)),
      q,
    ),
    undefined,
  );
  assert.equal(askDelay(stamp(4, 2), 0, act(5), trail, q), undefined);
  assert.equal(askDelay(stamp(4, 1, 'foreign'), 0, act(5), trail, q), undefined);
});
test('P25 · every agreement pattern among three rival predictions preserves ambiguity', () => {
  const trail = history();
  for (let mask = 0; mask < 8; mask++) {
    const question = {
      ...q,
      alternatives: q.alternatives.map((p, i) => ({ ...p, value: (mask >> i) & 1 ? 'lit' : 'dark' })),
    };
    const t = askDelay(stamp(4), 0, act(5), trail, question)!;
    for (const value of ['lit', 'dark']) {
      const result = settleDelay(t, trail, question, t.proof, stamp(4), stamp(5), 0, act(5), value)!;
      const possible = question.alternatives.filter((a) => a.value === value);
      assert.equal(result.unique, possible.length === 1 ? possible[0]!.model : null);
    }
  }
});
test('P09 + P25 · the prefix cannot promote a change it has not yet acquired', () => {
  const trail = history(),
    steps = [act(2), act(5), act(4)];
  const t = askDelay(stamp(4), 1, steps[1]!, trail, q)!;
  const plan = delayPlan('family', steps, [undefined, t, undefined])!;
  assert.equal(plan.steps[0]?.phase, 'preparation');
  assert.equal(plan.steps[1]?.phase, 'intervention');
  assert.equal(plan.steps[2], null);
  assert.equal(askDelay(stamp(4), 16, act(5), trail, q), undefined);
  const phases = new DecisionPhases();
  for (let i = 0; i < 4; i++) phases.release(stamp(i), { status: 'absent' } as never, 'other', 0, i + 1);
  for (const [i, issued] of steps.entries()) {
    phases.release(
      stamp(i + 4),
      {
        kind: 'family',
        status: 'proposed',
        actions: steps,
        route_refs: t.proof,
        binding: stamp(4),
        phasePlan: plan,
      },
      'family',
      i,
      i + 5,
    );
    phases.returned(stamp(i + 4), stamp(i + 5), issued, i, { matched: true, seal_prefix: false });
  }
  assert.deepEqual(
    phases.report().map((r) => [r.index, r.phase, r.rules]),
    [
      [0, 'preparation', ['C24']],
      [1, 'intervention', ['C24']],
    ],
  );
  const evaluate = (steps: DelayedStep[]) =>
    settleDelay(t, steps, q, t.proof, stamp(5), stamp(6), 1, act(5), 'lit');
  assert.equal(evaluate(trail), undefined);
  const appended = noteStep(trail, stamp(4), stamp(5), act(2), act(2), 'preparation');
  assert.equal(evaluate(appended)?.unique, 'joint');
  const replaced = noteStep(trail, stamp(4), stamp(5), act(2), act(2), 'preparation', {
    site: 'first',
    watch: 'opening',
    from: 'first',
    to: 'another',
  });
  assert.equal(evaluate(replaced), undefined);
  assert.equal(askDelay(stamp(5), 0, act(5), replaced, q), undefined);
  const fresh = noteStep(trail, stamp(7), stamp(8), act(2), act(2), 'preparation', {
    site: 'fresh',
    from: 'a',
    to: 'b',
    watch: 'later',
  });
  assert.equal(fresh.length, 1);
});
