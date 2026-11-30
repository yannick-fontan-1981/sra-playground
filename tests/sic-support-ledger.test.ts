import assert from 'node:assert/strict';
import { test } from 'node:test';
import { revalidateSupport, usableSupport, type SupportProof } from '../src/sic/observed-support-ledger.ts';

function witnessed(): SupportProof {
  return { glyph: 'surface', evidence: 'created', phase: 'open', checked: 'seen', presence: 'visible' };
}

test('selection preserves a covered support under the same circuit phase', () => {
  const selected = revalidateSupport(witnessed(), 'actor', true, 'open', 'selected');
  assert.equal(selected.presence, 'covered');
  assert.ok(usableSupport(selected));
  assert.equal(selected.evidence, 'created');
});

test('a changed circuit withdraws authority for an occluded support', () => {
  const hidden = revalidateSupport(witnessed(), 'actor', true, 'closed', 'switched');
  assert.equal(hidden.presence, 'unknown');
  assert.ok(!usableSupport(revalidateSupport(hidden, 'actor', true, 'closed', 'second-actor')));
  const revealed = revalidateSupport(hidden, 'surface', false, 'closed', 'revealed');
  assert.ok(usableSupport(revealed));
  assert.equal(revealed.checked, 'revealed');
});

test('a restored support requires a matching view or an unchanged phase in its own checkpoint', () => {
  const checkpoint = witnessed();
  const removed = revalidateSupport(checkpoint, 'water', false, 'closed', 'fell');
  assert.equal(removed.presence, 'withdrawn');
  assert.ok(!usableSupport(revalidateSupport(removed, 'actor', true, 'open', 'reset-covered')));
  assert.ok(usableSupport(revalidateSupport(checkpoint, 'surface', false, 'open', 'undo')));
});
