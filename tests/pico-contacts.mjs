import test from 'node:test';
import assert from 'node:assert/strict';
import { World, replay } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { Journal, Meetings } from '../src/gsa/transport/contacts.ts';
import { MiB } from '../src/gsa/transport/memory.ts';

const w = new World(readGrid(['########', '#      #', '#@ $ . #', '#      #', '########']));
const a = w.start.boxes[0],
  front = [{ from: a, dir: 3 }],
  back = [{ from: a + 1, dir: 3 }];
const middle = w.follow(w.start, front);
middle.player = w.walk(middle).anchor;
function teams() {
  const board = new Meetings(w, 64 * MiB);
  const f = new Journal(w, MiB),
    b = new Journal(w, MiB);
  board.enter(11);
  board.enter(25);
  return { board, f, b };
}
test('A candidate can meet a committed inverse state without publishing either route up front', () => {
  const { board, f, b } = teams();
  let reconstructions = 0;
  const x = f.open(w, false, () => {
    reconstructions++;
    return [];
  });
  const y = b.open(w, true, () => {
    reconstructions++;
    return back;
  });
  x.record(32, w.start, front, 0, a + 1, middle.player);
  y.record(42, middle);
  board.publish(11, structuredClone(f.flush()));
  board.publish(25, structuredClone(b.flush()));
  assert.equal(reconstructions, 0);
  assert.equal(board.report().posted, 1);
  assert.equal(board.accept(11, f.answer(board.take(11))), undefined);
  board.leave(11);
  const route = board.accept(25, b.answer(board.take(25)));
  assert.deepEqual(route.actions, front.concat(back));
  assert.equal(reconstructions, 2);
  assert.ok(replay(w.problem, route.commands).solved);
  assert.equal(board.report().confirmed, 1);
});
test('A spurious match or an obsolete tree never certifies a path', () => {
  for (const stale of [true, false]) {
    const { board, f, b } = teams();
    const x = f.open(w, false, () => front),
      y = b.open(w, true, () => front);
    x.record(0, middle);
    y.record(0, middle);
    board.publish(11, f.flush());
    board.publish(25, b.flush());
    x.close();
    if (stale) f.release();
    assert.equal(board.accept(11, f.answer(board.take(11))), undefined);
    assert.equal(board.accept(25, b.answer(board.take(25))), undefined);
    assert.equal(board.report().confirmed, 0);
    assert.equal(board.report()[stale ? 'expired' : 'rejected'], 1);
  }
});
test('A bridge always includes the physical prefix of its rerooted worker', () => {
  const { board, b } = teams();
  const f = new Journal(w, MiB, front);
  f.open(w, false, () => []).record(0, middle);
  b.open(w, true, () => []).record(0, middle, back);
  board.publish(25, b.flush());
  board.publish(11, f.flush());
  board.accept(25, b.answer(board.take(25)));
  assert.deepEqual(board.accept(11, f.answer(board.take(11))).actions, front.concat(back));
});
test('The player component is part of the index and different local models never share a tree', () => {
  const { board, f, b } = teams();
  assert.equal(
    f.open(new World(w.problem), false, () => []),
    undefined,
  );
  f.open(w, false, () => front).record(0, middle);
  b.open(w, true, () => back).record(0, { ...middle, player: middle.player + 1 });
  board.publish(11, f.flush());
  board.publish(25, b.flush());
  assert.equal(board.report().posted, 0);
});
