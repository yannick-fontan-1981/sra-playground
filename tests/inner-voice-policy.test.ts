import test from 'node:test';
import assert from 'node:assert/strict';
import {
  observablePolicies,
  compareProbe,
  comparableRestoration,
  type Option,
} from '../src/sic/inner-voice-policy.ts';

const budget = { steps: 5, nodes: 100, resource: 1, closed: true };
const finish = (command: string, cost = 1, uses = 0): Option => ({ command, cost, uses, outcome: 'credit' });
const next = (command: string, observation: string | undefined, outcome: Option[], cost = 1): Option => ({
  command,
  observation,
  cost,
  outcome,
});

test('T35 and T36: information without a better continuation does not pay for a test', () => {
  const models = ['bright', 'dark'].map((o) => [finish('finish'), next('ask', o, [finish('finish')])]);
  const r = observablePolicies(models, budget);
  const price = compareProbe(r, 'ask');
  assert.equal(price.netSaving, -1);
  assert.equal(price.without?.command, 'finish');
  assert.equal(price.test?.branches.size, 2);
  for (const b of price.test!.branches.values()) assert.equal(b.command, price.without?.command);
  assert.equal(r.residual, 'outside-models-unknown');
  assert.equal(
    compareProbe(observablePolicies(models, { ...budget, closed: false }), 'ask').status,
    'unknown',
  );
  const immediate = observablePolicies(
    [
      [finish('finish', 3), finish('ask')],
      [finish('ask'), finish('finish', 3)],
    ],
    budget,
  );
  assert.equal(compareProbe(immediate, 'ask').netSaving, 2);
});
test('T37: no majority exception to a fatal outcome', () => {
  const a = finish('a');
  const r = observablePolicies([[a], [a], [a], [{ ...a, outcome: 'lost' }]], budget);
  assert.equal(r.options.length, 0);
});
test('T38: unobservable differences cannot select different responses', () => {
  const models = ['left', 'right'].map((c) => [next('ask', undefined, [finish(c)])]);
  assert.equal(observablePolicies(models, budget).options.length, 0);
});
test('T39: a test cannot spend the last mandatory unit', () => {
  const m = [[{ ...next('ask', 'ok', [finish('need-unit', 1, 1)]), uses: 1 }, finish('now', 1, 1)]];
  assert.deepEqual(
    observablePolicies(m, budget).options.map((p) => p.command),
    ['now'],
  );
  assert.equal(observablePolicies(m, { ...budget, resource: 2 }).options.length, 2);
});
test('T40: same pixels after undo do not establish functional restoration', () => {
  const initial = { image: 'same', functionalTests: new Map([['button', 'ready']]), obligations: ['button'] };
  assert.equal(
    comparableRestoration(initial, { ...initial, functionalTests: new Map([['button', 'spent']]) }),
    'incomparable',
  );
  assert.equal(comparableRestoration(initial, { ...initial, functionalTests: new Map() }), 'incomparable');
  assert.equal(comparableRestoration(initial, initial), 'matched-in-scope');
});
test('T41: reaching the search budget does not refute a plan', () => {
  const r = observablePolicies([[finish('yes')]], { ...budget, nodes: 0 });
  assert.equal(r.status, 'truncated');
  assert.equal(compareProbe(r, 'yes').status, 'unknown');
});
test('T57: there is a common first action but no common continuation until a visible separation', () => {
  const worlds = (readable: boolean) =>
    ['b', 'c'].map((c) => [next('a', readable ? c : 'same', [finish(c)])]);
  for (const world of worlds(false))
    assert.equal(observablePolicies([world], budget).options[0]?.command, 'a');
  assert.equal(observablePolicies(worlds(false), budget).status, 'no-policy-in-closed-scope');
  assert.equal(observablePolicies(worlds(false), { ...budget, closed: false }).status, 'unknown');
  const viable = observablePolicies(worlds(true), budget);
  assert.equal(viable.options[0]?.command, 'a');
  for (const signal of ['b', 'c']) assert.equal(viable.options[0]?.branches.get(signal)?.command, signal);
  assert.equal(observablePolicies(worlds(true), { ...budget, nodes: 1 }).status, 'truncated');
});
test('total cost respects the actual expansion path and does not combine incompatible maxima', () => {
  const r = observablePolicies(
    [[next('a', 'small', [finish('b', 1)], 7)], [next('a', 'large', [finish('c', 7)], 1)]],
    budget,
  );
  assert.equal(r.options[0]?.worstCost, 8);
});
