import test from 'node:test';
import assert from 'node:assert/strict';
import { dependencyQuestion, releaseQuestion } from '../src/sic/control-questions.ts';
import {
  compareSupport,
  releaseAlternatives,
  supportWindow,
  type SupportComparison,
  type SupportStep,
} from '../src/sic/inner-voice-release.ts';

function example(source = 's', control = 'key', effect = 'enabled', mark = 'stripe', operation = 'leave') {
  const linked = (site: string) => dependencyQuestion(source, { site, mark }, { site: effect, mark })!;
  const trial = releaseQuestion(
    source,
    { site: control, active: true },
    { site: effect, active: true },
    { source, control, effect },
    { source, site: control, operation },
  )!;
  const other = 'peer/' + control;
  const initial = [
    { site: control, by: 'a' },
    { site: other, by: 'b' },
  ];
  const steps: SupportStep[] = ['approach', 'pass', 'switch', 'turn', 'pass', 'finish'].map((action) => ({
    action,
    uses: action === 'pass' ? [effect] : [],
    held: initial,
  }));
  return {
    route: { source, effect, initial, steps },
    dependencies: [linked(control), linked(other)],
    release: trial,
    probe: ['approach', 'expose', 'turn', 'reach', 'target', operation],
    origins: ['earlier', source],
  } satisfies SupportComparison;
}
test('C08 and C25 carry aligned roles to C13 without deciding the result of a release', () => {
  for (const args of [
    ['s', 'weight', 'door', 'stripe', 'pull'],
    ['new', 'battery', 'display', 'wave', 'disconnect'],
    ['other', 'contact', 'passage', 'cross', 'swap'],
  ]) {
    const t = example(...args);
    const found = compareSupport(t);
    assert.ok(found?.reason === 'preserved');
    assert.equal(found.choice.test.id, 'C13');
    assert.equal(found.choice.input, args[4]);
    assert.deepEqual(
      found.choice.hypotheses.map((x) => x.outcome),
      ['désactivation', 'maintien'],
    );
    assert.deepEqual(found.window.uses, [2, 5]);
    assert.equal(found.value.saved, 0);
    assert.equal(found.value.decision, 'common');
    assert.deepEqual(
      found.projection.actions,
      t.route.steps.map((x) => x.action),
    );
    for (const cut of t.origins) assert.equal(compareSupport(t, cut), undefined);
    for (const q of [...t.dependencies, t.release.question]) {
      const prior = q.evidence;
      for (let i = 0; i < prior.length; i++) {
        q.evidence = prior.filter((_, j) => j !== i);
        assert.equal(compareSupport(t), undefined);
        q.evidence = prior.map((f, j) => (j === i ? { ...f, source: 'foreign' } : f));
        assert.equal(compareSupport(t), undefined);
      }
      q.evidence = prior;
    }
  }
});
test('detached roles, stale questions and ambiguous holders cannot attest the route', () => {
  const t = example(),
    fixed = t.route.initial[0]!;
  for (const bad of [example('elsewhere'), example('s', 'other'), example('s', 'key', 'other')]) {
    assert.equal(releaseAlternatives('s', t.dependencies[0]!, bad.release), undefined);
    assert.equal(compareSupport({ ...t, release: bad.release }), undefined);
  }
  assert.equal(compareSupport({ ...t, dependencies: [t.dependencies[0]!, t.dependencies[0]!] }), undefined);
  assert.equal(compareSupport({ ...t, probe: ['other'] }), undefined);
  assert.equal(compareSupport({ ...t, origins: ['earlier'] }), undefined);
  assert.equal(supportWindow({ ...t.route, initial: [fixed, fixed] }), undefined);
  assert.equal(supportWindow({ ...t.route, steps: [] }), undefined);
  const bad = structuredClone(t);
  bad.release.question.forecasts[0]![0] = 'maintien';
  assert.equal(compareSupport(bad), undefined);
});
test('an earlier break survives a repaired endpoint, a later break is outside the need', () => {
  const t = example();
  for (let i = 0; i < t.route.steps.length; i++) {
    for (const held of [
      [],
      [...t.route.initial, t.route.initial[0]!],
      t.route.initial.map((x, j) => (j ? x : { ...x, by: null })),
      t.route.initial.map((x, j) => (j ? x : { ...x, by: 'replacement' })),
    ]) {
      const steps = t.route.steps.map((s, j) => (j === i ? { ...s, held } : s));
      const proof = compareSupport({ ...t, route: { ...t.route, steps } });
      assert.equal(proof?.reason, i < 5 ? 'uncovered' : 'preserved');
      assert.equal(proof?.window.firstGap, i < 5 ? i + 1 : null);
    }
  }
  assert.equal(compareSupport({ ...t, probe: ['leave'] })?.reason, 'lower-bound');
  assert.equal(compareSupport({ ...t, probe: ['extra', ...t.probe] })?.value?.saved, -2);
});
test('the symbolic window agrees with direct prefix checks for all short obligations and interruptions', () => {
  const t = example();
  let checks = 0;
  for (let len = 1; len <= 6; len++)
    for (let uses = 0; uses < 2 ** len; uses++)
      for (let lost = 0; lost < 2 ** len; lost++) {
        const steps = t.route.steps
          .slice(0, len)
          .map((s, i) => ({
            ...s,
            uses: uses & (1 << i) ? [t.route.effect] : [],
            held: lost & (1 << i) ? [] : s.held,
          }));
        const actual = supportWindow({ ...t.route, steps });
        let required = true;
        for (let i = 0; i < len; i++)
          if (uses & (1 << i)) for (let j = 0; j <= i; j++) if (lost & (1 << j)) required = false;
        assert.equal(actual?.firstGap === null, required);
        checks++;
      }
  assert.equal(checks, 5460);
});
