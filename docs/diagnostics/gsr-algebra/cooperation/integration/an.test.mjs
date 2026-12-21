import test from 'node:test';
import assert from 'node:assert/strict';
import folds from './I9-training.json' with { type: 'json' };
import samples from '../../../../../src/gsa/witnesses.json' with { type: 'json' };
import { compile, contact, ports } from '../../../../../src/gsa/structural.ts';
import { fact } from '../../../../../src/sic/algebra/inference.ts';
const fold = folds.index.SKBN;
const model = compile(fold);
const renamed = (input = 'rotate') =>
  contact({ rear: 's', middle: 'm', front: 't', axis: 'slope', body: 'disk', actor: 'pawn', input }, 'view');
test('AN1/2 disjoint folds even before generalization', () => {
  assert.throws(() => compile(NaN));
  assert.equal(Object.keys(folds.index).length, 137);
  for (const x of samples) assert.equal(x.group, folds.index[x.source]);
  for (const f of new Set(Object.values(folds.index))) {
    const permitted = samples.filter((x) => x.group !== f);
    assert.deepEqual(compile(f).cases, compile(f, permitted).cases);
    for (const c of compile(f).cases) assert.notEqual(c.group, String(f));
  }
  assert(!compile(folds.index.SS12).project(renamed(), 'displaces', 'rotate'));
  assert(!compile(folds.index.HDL2).project(ports('a', 'b', 'q', 'i', 's'), 'arrives', 'i'));
});
test('AN3/4 change objects, positions, direction and command, preserve incidence', () => {
  for (const args of [
    ['rose', 'disk', 'forward', 'a', 'b', 'c', 'left'],
    ['black', 'rod', 'toggle', '0,9', '0,6', '0,3', 'north'],
  ]) {
    const [actor, body, input, rear, middle, front, axis] = args;
    const p = model.project(
      contact({ actor, body, input, rear, middle, front, axis }, 'view'),
      'displaces',
      input,
    );
    assert.deepEqual({ ...p.values }, { actor, input, body, stand: middle, at: front });
    assert(p.support > 1);
  }
});
test('AN5 missing, contradicted, competing and truncated proofs abstain', () => {
  const facts = renamed();
  const project = (f, n) => model.project(f, 'displaces', 'rotate', n);
  assert(!project(facts.slice(0, -1)));
  assert(!project(facts, 1));
  const other = contact(
    { actor: 'else', input: 'rotate', body: 'dot', axis: 'up', rear: 'x', middle: 'y', front: 'z' },
    'other',
  );
  assert(!project([...facts, ...other]));
  const no = { ...fact('displaces', project(facts).values, 'denial'), negative: true };
  assert(!project([...facts, no]));
  assert(!model.project(facts, 'displaces', 'unseen'));
});
test('AN6/7 abstraction requires variation in eligible sources', () => {
  const sites = ports('new', 'remote', 'guest', 'click', 'target');
  const p = model.project(sites, 'arrives', 'click');
  assert.deepEqual({ ...p.values }, { actor: 'guest', at: 'remote', input: 'click' });
  assert.deepEqual(p.varied.sort(), ['actor', 'cargo']);
  const only = compile(
    fold,
    samples.filter((x) => x.carrier === 'cargo'),
  );
  assert(!only.project([...sites, fact('actor', { actor: 'guest' }, 'target')], 'arrives', 'click'));
  assert(only.project([...sites, fact('cargo', { actor: 'guest' }, 'target')], 'arrives', 'click'));
  assert.deepEqual(model.project(renamed(), 'displaces', 'rotate').varied.sort(), ['horizontal', 'vertical']);
});
