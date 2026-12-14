import test from 'node:test';
import assert from 'node:assert/strict';
import { MotionKnowledge, visibleMarks, motionFact } from '../src/sic/inner-voice-motion.ts';

const board = (
  x: number,
  color: number,
  shape: number[][] = [
    [0, 0],
    [1, 0],
    [0, 1],
  ],
) => {
  const grid = Array.from({ length: 13 }, () => Array<number>(15).fill(0));
  for (const [dx, dy] of shape) grid[5 + dy!]![x + dx!] = color;
  return grid;
};
const context = { command: 'shift', before: 'zero', after: 'one', episode: 'old', interface: 'axis' };
const first = motionFact(board(1, 4), board(3, 4), context)!;
const changed = board(2, 8, [
  [0, 0],
  [0, 1],
  [0, 2],
  [1, 1],
]);
test('motion rule projects under shape, scale and palette changes, exact root withdrawal removes its command', () => {
  const m = new MotionKnowledge();
  assert.ok(m.acquire(first));
  assert.equal(m.acquire(first), false);
  const read = (mode: 'visual' | 'functional' | 'local', cut?: string) =>
    m.read('axis', 'next', ['shift'], mode, visibleMarks(changed), cut);
  assert.deepEqual(read('visual').commandsFor('[1,0]'), []);
  assert.deepEqual(read('local').commandsFor('[1,0]'), []);
  assert.deepEqual(read('functional').commandsFor('[1,0]'), ['shift']);
  assert.deepEqual(read('functional', first.after).commandsFor('[1,0]'), []);
  const next = motionFact(
    changed,
    board(5, 8, [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 1],
    ]),
    { ...context, before: 'two', after: 'three', episode: 'next' },
  );
  assert.equal(next?.direction, first.direction);
});
test('unchanged appearance, opposite law revises only the tested command', () => {
  const m = new MotionKnowledge();
  m.acquire(first);
  m.acquire({ ...first, command: 'peer', before: 'a', after: 'b' });
  const reverse = motionFact(board(3, 4), board(1, 4), {
    ...context,
    before: 'two',
    after: 'three',
    episode: 'new',
  })!;
  m.acquire(reverse);
  const read = (cut?: string) => m.read('axis', 'new', ['shift', 'peer'], 'functional', new Set(), cut);
  assert.deepEqual(read().commandsFor('[-1,0]'), ['shift']);
  assert.deepEqual(read().commandsFor('[1,0]'), ['peer']);
  assert.deepEqual(read('b').commandsFor('[-1,0]'), ['shift']);
  assert.deepEqual(read('three').commandsFor('[1,0]').sort(), ['peer', 'shift']);
  assert.deepEqual(m.read('other', 'new', ['shift'], 'functional', new Set()).commandsFor('[-1,0]'), []);
});
test('missing motion, mismatched shapes and identical transition identifiers do not create evidence', () => {
  assert.equal(motionFact(changed, changed, context), undefined);
  assert.equal(motionFact(changed, board(4, 4), context), undefined);
  assert.equal(motionFact(board(1, 4), board(2, 4), { ...context, after: 'zero' }), undefined);
});
