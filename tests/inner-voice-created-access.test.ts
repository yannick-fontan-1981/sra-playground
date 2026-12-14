import test from 'node:test';
import assert from 'node:assert/strict';
import { createdAccess, useCreatedAccess, uniqueOpening } from '../src/sic/inner-voice-created-access.ts';

test('newly selected access requires an actual gain, not just a different observation', () => {
  for (const after of [[], ['first'], ['next', 'next'], ['next', 'other']]) {
    assert.equal(createdAccess('one', 'two', 'select', ['first'], after), undefined);
  }
  assert.equal(createdAccess('one', 'one', 'select', [], ['next']), undefined);
  const a = createdAccess('one', 'two', 'select', ['first'], ['next'])!;
  assert.deepEqual(useCreatedAccess(a, 'two', ['next'], 'move'), {
    role: 'next',
    input: 'move',
    producer: 'select',
    refs: ['one', 'two'],
  });
  assert.equal(useCreatedAccess(a, 'two', ['first'], 'move'), undefined);
  assert.equal(useCreatedAccess(a, 'two', ['next', 'next'], 'move'), undefined);
  assert.equal(useCreatedAccess(a, 'three', ['next'], 'move'), undefined);
  for (const missing of ['before', 'after', 'producer', 'role'])
    assert.equal(useCreatedAccess({ ...a, [missing]: '' }, 'two', ['next'], 'move'), undefined);
});

test('a transferred role needs a live match and the independent original effect', () => {
  const a = createdAccess('one', 'two', 'open', [], ['matched'])!;
  const replay = { role: 'matched', learnedAt: 'two' };
  assert.ok(useCreatedAccess(a, 'three', ['matched'], 'compare', replay));
  assert.equal(useCreatedAccess(a, 'three', [], 'compare', replay), undefined);
  assert.equal(
    useCreatedAccess(a, 'three', ['matched'], 'compare', { ...replay, learnedAt: 'other' }),
    undefined,
  );
  assert.equal(useCreatedAccess(a, 'three', ['matched'], 'compare', { ...replay, role: 'other' }), undefined);
  assert.equal(useCreatedAccess(a, 'one', ['matched'], 'compare', replay), undefined);
});

test('only a unique link between disjoint reachable regions can be tried', () => {
  const a = new Set(['east', 'north']),
    b = new Set(['west', 'south']);
  const link = { input: 'join', ends: ['south', 'north'] as const };
  assert.equal(uniqueOpening('obs', a, b, [link]), 'join');
  assert.equal(uniqueOpening('obs', a, b, [link, { input: 'different', ends: ['east', 'west'] }]), undefined);
  assert.equal(uniqueOpening('obs', a, b, [{ input: 'near', ends: ['east', 'north'] }]), undefined);
  assert.equal(uniqueOpening('obs', a, new Set([...b, 'north']), [link]), undefined);
  assert.equal(uniqueOpening('obs', b, a, [link]), 'join');
});
