import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anticipateUse, observeUse } from '../src/sic/inner-voice-prerequisite.ts';
const q = { scope: 'a', start: 's1', producer: 'p', consumer: 'u', condition: 'x' };
const common = { contexte: q.scope, roles: { T: 'p', U: 'u', X: 'x' } };
const composition = {
  ...common,
  id: 'C21',
  attendu: ['suitePossible', 'p', 'u'],
  sources: [['produce', 'need']],
};
const order = {
  ...common,
  id: 'C28',
  attendu: ['admisAprès', 'u', 'p'],
  sources: [['need', 'missing', 'produce']],
};
const links = [composition, order];
const p = anticipateUse(q, links)!;
const first = { scope: q.scope, before: q.start, after: 's2', action: 'p', condition: 'x', present: true };
const next = { ...first, before: 's2', after: 's3', action: 'u', effect: true, present: false };
test('composition alone cannot infer a missing prerequisite', () => {
  assert.equal(anticipateUse(q, links, 'need'), undefined);
  assert.equal(anticipateUse(q, links, 'missing')?.priorMissing, false);
  assert.equal(anticipateUse(q, [{ ...composition, attendu: ['suitePossible', 'u', 'p'] }]), undefined);
  assert.equal(anticipateUse({ ...q, scope: 'other' }, links), undefined);
  assert.equal(anticipateUse({ ...q, condition: 'another' }, links), undefined);
});
test('a measured condition can later be consumed and a past loss cannot be erased', () => {
  const active = observeUse(p, first);
  assert.equal(active.status, 'available');
  assert.equal(observeUse(active, next).status, 'used');
  assert.equal(observeUse(active, { ...next, effect: null }).status, 'unknown');
  assert.equal(observeUse(active, { ...next, effect: false }).status, 'failed');
  assert.equal(observeUse(p, { ...first, present: false }).status, 'refuted');
  const expired = observeUse(active, { ...next, action: 'wait' });
  assert.equal(expired.status, 'expired');
  assert.equal(observeUse(expired, { ...next, before: 's3', after: 's4' }).status, 'expired');
});
test('gaps, disguised repeats, unreadable returns and crossed contexts suspend attribution', () => {
  const active = observeUse(p, first);
  assert.equal(observeUse(p, { ...first, present: null }).status, 'unknown');
  for (const change of [
    { action: 'wait', present: null },
    { before: 's0' },
    { after: 's1' },
    { scope: 'b' },
    { condition: 'other' },
  ]) {
    assert.equal(observeUse(active, { ...next, ...change }).status, 'unknown');
  }
});
