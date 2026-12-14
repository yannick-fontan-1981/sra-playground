import assert from 'node:assert/strict';
import test from 'node:test';
import { dependencyQuestion, releaseQuestion, measureRelease } from '../src/sic/control-questions.ts';
import { expectedCoherences } from '../src/sic/expected-coherences.ts';

test('a shared mark can open correspondence and dependency before any intervention', () => {
  for (const [c, p, mark] of [
    ['a', 'b', 'tone'],
    ['x,z', 'r,q', 'ink/0'],
    ['switch', 'indicator', 'striped'],
  ] as const) {
    const a = { site: c, mark },
      b = { site: p, mark };
    const question = dependencyQuestion('t', a, b);
    assert.ok(question);
    assert.equal(question.id, 'C08');
    assert.equal(question.status, 'possible');
    assert.deepEqual(question.probe, ['comparerAppuiEtRelâchement', c]);
    assert.deepEqual(question.forecasts, [
      ['actifSousAppui', p],
      ['inactifSousAppui', p],
      ['inchangé', p],
    ]);
    assert.deepEqual(
      [...expectedCoherences('t', question.evidence)].map((q) => q.id),
      ['C01', 'C01', 'C08'],
    );
    assert.equal(dependencyQuestion('t', a, a), undefined);
    assert.equal(dependencyQuestion('t', a, { site: p }), undefined);
    assert.equal(dependencyQuestion('t', a, { ...b, mark: 'other' }), undefined);
    assert.equal(dependencyQuestion('', a, b), undefined);
  }
});

test('an active effect with an available release opens both outcomes independently of the route cost', () => {
  const control = { site: 'input', active: true },
    effect = { site: 'output', active: true };
  const link = { source: 's', control: 'input', effect: 'output' };
  const release = { source: 's', site: 'input', operation: 'step away' };
  const q = releaseQuestion('s', control, effect, link, release);
  assert.ok(q);
  assert.deepEqual(q.question.probe, ['relâcher', 'input']);
  assert.deepEqual(q.question.forecasts, [
    ['désactivation', 'output'],
    ['maintien', 'output'],
  ]);
  for (const absent of [
    releaseQuestion('s', { ...control, active: false }, effect, link, release),
    releaseQuestion('s', control, { ...effect, active: false }, link, release),
    releaseQuestion('s', control, effect, undefined, release),
    releaseQuestion('s', control, effect, link, undefined),
    ...[{ source: 'other' }, { operation: '' }, { site: 'output' }].map((change) =>
      releaseQuestion('s', control, effect, link, { ...release, ...change }),
    ),
    ...[{ source: 'old' }, { effect: 'elsewhere' }, { effect: 'input', control: 'output' }].map((change) =>
      releaseQuestion('s', control, effect, { ...link, ...change }, release),
    ),
  ])
    assert.equal(absent, undefined);
  const seen = {
    before: 's',
    after: 'next',
    released: ['input'],
    activated: [],
    effect: 'output',
    active: false,
  };
  assert.deepEqual(measureRelease(q, seen), ['désactivation', 'output']);
  assert.deepEqual(measureRelease(q, { ...seen, active: true }), ['maintien', 'output']);
  for (const change of [
    { before: 'prior' },
    { after: 's' },
    { active: undefined },
    { effect: 'other' },
    { released: [] },
    { released: ['other'] },
    { released: ['input', 'other'] },
    { activated: ['other'] },
  ]) {
    assert.equal(measureRelease(q, { ...seen, ...change }), undefined);
  }
});
