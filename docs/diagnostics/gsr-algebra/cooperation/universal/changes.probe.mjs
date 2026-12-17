import assert from 'node:assert/strict';
import { fact } from '../../../../../src/sic/algebra/inference.ts';
import { rememberChanges } from '../../../../../src/sic/algebra/case-plan.ts';

const see = (p, v, r = 'local') => fact(p, v, r);
const at = (place, r) => see('position', { place }, r);
const on = (lock, r) => see('active', { lock }, r);
const path = (a, b, input, r) => see('link', { a, b, input }, r);
const lever = (lock, input, r) => see('lever', { lock, input }, r);
const gate = (a, b, lock, input, r) => see('guard', { a, b, lock, input }, r);
function fragment(group, receipt, description, before, after) {
  const event = {
    receipt,
    group,
    basis: 'observed',
    premises: [description],
    result: see('worked', { ...description.values }, receipt),
  };
  return { event, before, after };
}
const walk = fragment(
  'rail',
  'rail/3',
  path('dock', 'station', 'lift', 'rail/2'),
  [at('dock', 'rail/2')],
  [at('station', 'rail/3')],
);
const press = fragment(
  'circuit',
  'circuit/7',
  lever('beam', 'touch', 'circuit/6'),
  [],
  [on('beam', 'circuit/7')],
);
const cross = fragment(
  'rail',
  'rail/19',
  gate('hill', 'exit', 'permit', 'board', 'rail/18'),
  [at('hill', 'rail/18'), on('permit', 'rail/18')],
  [at('exit', 'rail/19'), on('permit', 'rail/19')],
);
const history = [walk, press, cross];
export function run(probe) {
  probe(
    'O08 AA05 AA07 AA09 Q01 R01 P03 R08',
    'Combine distant changes, forbid a direct route by one local receipt and regress through a detour',
    () => {
      const edge = path('red', 'blue', 'east');
      const context = [
        edge,
        path('red', 'green', 'north'),
        path('green', 'blue', 'south'),
        lever('light', 'spin'),
        gate('blue', 'gold', 'light', 'enter'),
        path('elsewhere', 'nowhere', 'unused'),
      ];
      const request = (context, cases = history, limit = 2000) =>
        rememberChanges(cases)(context, [at('red')], [at('gold')], limit);
      const initial = request(context);
      assert.equal(initial.steps.length, 3);
      assert.ok(initial.steps.some((t) => t.input === 'east'));
      const blocked = [...context, fact('worked', edge.values, 'rejected', true)];
      const adapted = request(blocked);
      assert.equal(adapted.steps.length, 4);
      const inputs = adapted.steps.map((t) => t.input);
      assert.deepEqual(
        inputs.filter((i) => i !== 'spin'),
        ['north', 'south', 'enter'],
      );
      assert.ok(inputs.indexOf('spin') < inputs.indexOf('enter'));
      assert.deepEqual(adapted.steps.find((t) => t.input === 'spin').receipts, ['circuit/7']);
      assert.deepEqual(adapted.steps.find((t) => t.input === 'enter').receipts, ['rail/19']);
      assert.equal(request(blocked, [walk, cross]).status, 'no-witness');
      assert.equal(request(blocked, [press]).status, 'no-witness');
      const opposite = fact('lever', { lock: 'light', input: 'spin' }, 'missing', true);
      assert.equal(request([...blocked, opposite]).status, 'no-witness');
      assert.equal(request(blocked, history, 1).status, 'incomplete');
      assert.equal(
        request(blocked, [walk, cross, { ...press, event: { ...press.event, basis: 'forecast' } }]).status,
        'no-witness',
      );
      // Independent target. Neither input order nor issuer colour is supplied by the donor.
      let position = 'red',
        lit = false;
      for (const action of inputs) {
        if (action === 'spin') lit = true;
        else if (position === 'red' && action === 'north') position = 'green';
        else if (position === 'green' && action === 'south') position = 'blue';
        else if (position === 'blue' && action === 'enter' && lit) position = 'gold';
        else assert.fail('unsupported step');
      }
      assert.equal(position, 'gold');
      return { inputs, expanded: adapted.expanded };
    },
    'transfer',
    'simulation',
  );
  probe(
    'O09 AA08 R08',
    'Suspend a borrowed control when incompatible effects have the same prerequisites',
    () => {
      const ambiguous = fragment(
        'third',
        'other',
        path('start', 'end', 'go', 'source'),
        [at('start', 'source')],
        [on('end', 'other')],
      );
      const get = rememberChanges([walk, ambiguous]);
      assert.equal(get([path('a', 'b', 'm')], [at('a')], [at('b')], 100).status, 'no-witness');
      assert.throws(() => rememberChanges([{ ...walk, after: [at('leaked', 'elsewhere')] }]), /Unbound/);
      return { state: 'suspended' };
    },
    'robustness',
    'simulation',
  );
}
