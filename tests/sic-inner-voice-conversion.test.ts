import test from 'node:test';
import assert from 'node:assert/strict';
import { dependencyQuestion } from '../src/sic/control-questions.ts';
import {
  countBefore,
  conversion,
  protectReserve,
  retainConversion,
  type Change,
} from '../src/sic/inner-voice-conversion.ts';

const start: Change = {
  before: 'start',
  after: 'changed',
  priorImage: 'alpha',
  returnedImage: 'beta',
  kind: 'object',
  action: 'pulse',
  initial: 2,
  remaining: 1,
  product: 'platform',
};
const forecast = countBefore(start.before, start.kind, start.initial, start.action)!;
const fact = conversion(start, forecast)!;
const control = 'relay',
  effect = 'passage';
const demand = {
  control,
  effect,
  dependency: dependencyQuestion(
    start.after,
    { site: control, mark: 'shared' },
    { site: effect, mark: 'shared' },
  )!,
  alternatives: [
    { site: 'north', access: 'needed' as const, withinOne: false },
    { site: 'west', access: 'needed' as const, withinOne: false },
  ],
};

test('C04 commits the measured stock and action before deciding whether an observed change belongs to the trial', () => {
  assert.equal(forecast.id, 'C04');
  assert.deepEqual(forecast.forecasts, [['valeurConservée', 'object', 'count', '2']]);
  assert.ok(fact);
  for (const patch of [
    { remaining: 2 },
    { remaining: 0 },
    { product: '' },
    { product: 'object' },
    { action: 'turn' },
    { kind: 'other' },
    { priorImage: start.returnedImage },
    { before: 'changed' },
    { after: '' },
    { initial: 3, remaining: 2 },
  ]) {
    assert.equal(conversion({ ...start, ...patch }, forecast), undefined);
  }
  for (const n of [0, -1, NaN, 1.5, Infinity]) assert.equal(countBefore('r', 'a', n, 'move'), undefined);
  for (const i of [0, 1])
    assert.equal(conversion(start, { ...forecast, evidence: forecast.evidence.slice(i, i + 1) }), undefined);
});
test('C08 and C26 reject missing, ambiguous or bypassable requirements', () => {
  for (const patch of [
    { effect: 'elsewhere' },
    { control: 'different' },
    { dependency: { ...demand.dependency, source: 'stale' } },
    { alternatives: [] },
    { alternatives: [...demand.alternatives, demand.alternatives[0]!] },
  ]) {
    assert.equal(protectReserve(fact, { ...demand, ...patch }, true, 10), undefined);
  }
  for (const access of ['bypass', undefined] as const)
    assert.equal(
      protectReserve(
        fact,
        { ...demand, alternatives: [...demand.alternatives, { site: 'around', access, withinOne: false }] },
        true,
        10,
      ),
      undefined,
    );
});
test('P13 evaluates both obligations together, before and after. P27 prices undo after the charged experiment', () => {
  const x = protectReserve(fact, demand, true, 4)!;
  assert.deepEqual(
    [x.chosen, x.opening.id, x.keep.status, x.restore.status, x.comparison.undoCost],
    ['undo', 'C26', 'short', 'covered', 1],
  );
  assert.deepEqual(x.keep.suffix, [{ weight: 2 }]);
  assert.deepEqual(x.recovery.sources, [start.before, start.after]);
  for (const n of [1, 3, 4, 20]) {
    const variant = conversion(
      { ...start, initial: n, remaining: n - 1 },
      countBefore(start.before, start.kind, n, start.action)!,
    )!;
    assert.equal(protectReserve(variant, demand, true, 10), undefined);
  }
  assert.equal(protectReserve(fact, demand, false, 10)?.chosen, null);
  assert.equal(protectReserve(fact, demand, true, 1)?.chosen, null);
  assert.equal(protectReserve(fact, demand, true, 0)?.chosen, null);
  const near = protectReserve(
    fact,
    { ...demand, alternatives: demand.alternatives.map((a, i) => ({ ...a, withinOne: i === 1 })) },
    true,
    10,
  )!;
  assert.equal(near.chosen, 'continue');
  assert.equal(near.comparison.reason, 'tie');
});
test('P07 retains the evidenced relation only on reacquiring the right board. One source cannot discharge both claims', () => {
  const { after, before, priorImage } = start;
  const knowledge = retainConversion(fact, after, 'restored', priorImage)!;
  assert.deepEqual(knowledge.refs, [before, after]);
  assert.equal(knowledge.product, start.product);
  assert.ok(!('at' in knowledge) && !('target' in knowledge));
  for (const root of [before, after]) {
    assert.equal(retainConversion(fact, after, 'restored', priorImage, root), undefined);
    const incomplete = { ...fact, uses: fact.uses.filter((q) => q.source !== root) };
    assert.equal(protectReserve(incomplete, demand, true, 10)?.chosen, null);
  }
  assert.equal(retainConversion(fact, after, 'restored', 'other image'), undefined);
  assert.equal(retainConversion(fact, 'other', 'restored', priorImage), undefined);
  assert.equal(retainConversion(fact, after, before, priorImage), undefined);
  assert.equal(retainConversion(fact, after, after, priorImage), undefined);
  assert.equal(
    retainConversion(
      { ...fact, uses: fact.uses.map((q) => ({ ...q, source: after })) },
      after,
      'restored',
      priorImage,
    ),
    undefined,
  );
});
test('A distinct shape, operation and control interface keep the same reasoning when every reference is changed', () => {
  const c = {
    before: 'f0',
    after: 'f1',
    priorImage: 'm',
    returnedImage: 'n',
    kind: '◆',
    action: 'exchange',
    initial: 2,
    remaining: 1,
    product: '+',
  };
  const t = conversion(c, countBefore(c.before, c.kind, c.initial, c.action)!)!;
  const link = dependencyQuestion(c.after, { site: 'tower', mark: '◎' }, { site: 'door', mark: '◎' })!;
  const x = protectReserve(
    t,
    {
      control: 'tower',
      effect: 'door',
      dependency: link,
      alternatives: [{ site: 'bank', access: 'needed', withinOne: false }],
    },
    true,
    2,
  )!;
  assert.equal(x.chosen, 'undo');
  assert.equal(x.opening.probe[1], 'tower');
  assert.equal(retainConversion(t, c.after, 'f2', c.priorImage)?.action, c.action);
});
