import test from 'node:test';
import assert from 'node:assert/strict';
import { contactUse, reuseContact, acquireContact } from '../src/sic/line-contact.ts';
import { cellAt, cellBounds, cellCenter, swapRows } from '../src/sic/axis-grid.ts';
const image = Array.from({ length: 7 }, () => Array(16).fill(0) as number[]);
const grid = { x: 1, y: 2, pitch: 3 };
const control = { col: 4, row: 0 },
  carrier = { col: 0, row: 0, length: 2 };
const contact = { grid, control, carrier, position: 3, connected: new Set(['1,0', '2,0', '3,0', '4,0']) };
image[2]!.splice(13, 3, 1, 1, 1);
image[3]!.splice(13, 3, 2, 0, 2);
image[4]!.splice(13, 3, 1, 1, 1);
const across = { ...grid, columns: true as const };
const turn = swapRows(image).map((line) => line.map((v) => v + 4));
const action = (x: number, y: number) => ({ action_ref: 'ACTION6', data: { x, y } });
test('a screen click anywhere in the marked cell follows its connected axis across a role change', () => {
  const first = contactUse('before', image, action(13, 2), contact)!;
  const rule = acquireContact(first, 'transition')!;
  assert.deepEqual(cellCenter(across, control), [3, 14]);
  assert.deepEqual(cellAt(across, 3, 14), control);
  assert.deepEqual(cellBounds(across, carrier, 2), [2, 1, 4, 6]);
  const next = contactUse('transition', turn, action(3, 14), { ...contact, grid: across })!;
  assert.equal(first.appearance.mark, next.appearance.mark);
  assert.deepEqual(reuseContact(rule, next), ['before', 'transition']);
  assert.equal(reuseContact(rule, { ...next, relations: next.relations.slice(1) }), undefined);
  assert.equal(
    reuseContact(rule, {
      ...next,
      relations: [...next.relations, ['hit', 'another input', next.use.subject]],
    }),
    undefined,
  );
  assert.equal(reuseContact({ ...rule, before: 'other' }, next), undefined);
  assert.equal(reuseContact({ ...rule, after: '' }, next), undefined);
  assert.equal(acquireContact(first, first.source), undefined);
});
test('a broken connection, wrong endpoint or contradictory mark prevents reuse despite unchanged dimensions', () => {
  const acquired = contactUse('a', image, action(14, 3), contact)!;
  const rule = acquireContact(acquired, 'b')!;
  for (const cell of contact.connected) {
    const connected = new Set(contact.connected);
    connected.delete(cell);
    assert.equal(contactUse('c', image, action(14, 3), { ...contact, connected }), undefined);
  }
  assert.equal(contactUse('c', image, action(12, 3), contact), undefined);
  assert.equal(contactUse('c', image, action(14, 3), { ...contact, position: 4 }), undefined);
  assert.equal(
    contactUse('c', image, action(14, 3), { ...contact, carrier: { ...carrier, row: 1 } }),
    undefined,
  );
  const changed = structuredClone(turn);
  changed[13]![3] = 4;
  const next = contactUse('c', changed, action(3, 14), { ...contact, grid: across })!;
  assert.ok(next);
  assert.notEqual(next.appearance.mark, acquired.appearance.mark);
  assert.equal(reuseContact(rule, next), undefined);
});
