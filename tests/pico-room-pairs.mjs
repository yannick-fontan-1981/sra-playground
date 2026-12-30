import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boards } from '../src/games/pico/levels.ts';
import { World } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { Rooms } from '../src/gsa/transport/rooms.ts';
import { RoomUse, roomPairs } from '../src/gsa/transport/room-pairs.ts';

function verify(layout, masks, sample = 1) {
  const { w } = layout;
  const usage = new RoomUse(layout.groups.length);
  let moves = 0;
  for (const occupied of masks) {
    const reference = layout.score(occupied, true);
    const incremental = roomPairs(layout, occupied, usage);
    const standard = layout.changing(occupied);
    assert.equal(standard.parent, layout.score(occupied));
    const selected = layout.changing(occupied, true);
    assert.equal(incremental.parent, reference);
    assert.equal(selected.parent, reference);
    for (const from of w.cells) {
      if (!occupied[from]) continue;
      const changed = occupied.slice();
      assert.equal(incremental.child(changed, from, from), reference);
      changed[from] = 0;
      for (const to of w.cells) {
        if (occupied[to] || (to + from) % sample) continue;
        changed[to] = 1;
        const expected = layout.score(changed, true);
        assert.equal(incremental.child(changed, from, to), expected, `pair update at ${from} -> ${to}`);
        assert.equal(selected.child(changed, from, to), expected);
        assert.equal(
          standard.child(changed, from, to),
          layout.score(changed),
          `component score at ${from} -> ${to}`,
        );
        changed[to] = 0;
        moves++;
      }
      assert.deepEqual(occupied, w.mask(w.cells.filter((p) => p === from || changed[p])));
    }
  }
  return {
    moves,
    hits: usage.hit.reduce((a, b) => a + b, 0),
    builds: usage.built.reduce((a, b) => a + b, 0),
  };
}

function samples(w, n) {
  let s = 15227;
  const masks = [w.mask(w.start.boxes)];
  for (let k = 0; k < n; k++)
    masks.push(
      w.mask(
        w.cells.filter(() => {
          s = (Math.imul(1664525, s) + 1013904223) >>> 0;
          return s % 7 <= k % 6;
        }),
      ),
    );
  return masks;
}

test('Affected room pairs agree with independent floods for every relocation, including blocked contacts and cut vertices', () => {
  let hits = 0,
    builds = 0,
    moves = 0;
  for (const n of [1, 3, 9, 13, 14]) {
    const w = new World(readGrid(boards[n - 1].split('\n')), false);
    const result = verify(new Rooms(w), samples(w, 10));
    hits += result.hits;
    builds += result.builds;
    moves += result.moves;
  }
  assert.ok(hits > 0 && builds > 0 && moves > 1000);
});

test('The last room of a single word retains both incoming and outgoing contacts', () => {
  const top = ['@ *', ...Array(31).fill('   ')].join('#');
  const w = new World(readGrid([top, ' '.repeat(top.length)]), false);
  const layout = new Rooms(w);
  assert.equal(layout.groups.length, 32);
  const mask = w.mask(layout.groups.flatMap((cells, i) => (i >= 29 || i === 0 || i === 14 ? cells : [])));
  assert.ok(verify(layout, [mask], 13).moves > 0);
});

test('Losses across multiple 32-bit words count a disconnected pair once, even when both directions change', () => {
  const top = ['@ *', ...Array(72).fill('   ')].join('#');
  const w = new World(readGrid([top, ' '.repeat(top.length)]), false);
  const layout = new Rooms(w);
  assert.equal(layout.groups.length, 73);
  const mask = w.mask(
    layout.groups.flatMap((cells, i) => ([30, 31, 32, 33, 62, 63, 64, 65, 71].includes(i) ? cells : [])),
  );
  assert.ok(verify(layout, [mask], 13).moves > 500);
});

test('The same pair index accepts non-geometric reciprocal ports and parallel passage connections', () => {
  const { edges, start, goals } = readGrid(['@ *#   #   ', '           ', '   #   #   ']);
  const links = edges.map((row) => [...row, -1, -1]);
  for (const [a, b] of [
    [0, 6],
    [1, 7],
    [12, 16],
    [9, 15],
    [3, 11],
  ]) {
    links[a][4] = b;
    links[b][5] = a;
  }
  const w = new World({ edges: links, start, goals, opposite: [1, 0, 3, 2, 5, 4] }, false);
  const layout = new Rooms(w);
  assert.ok(layout.groups.length >= 2);
  assert.ok(verify(layout, samples(w, 18)).moves > 500);
});

test('Cold per-room accelerators are periodically reconsidered', () => {
  const costs = new RoomUse(3);
  for (let k = 0; k < 8; k++) assert.equal(costs.worthwhile(0), true);
  for (let k = 1; k <= 32; k++) assert.equal(costs.worthwhile(0), k === 32);
  assert.equal(costs.worthwhile(1), true);
  costs.hit[0] = 24;
  assert.equal(costs.worthwhile(0), true);
});

test('Opening and splitting a corridor restores every unrelated component before the next sibling', () => {
  const w = new World(
    readGrid([
      '@   #    #   *',
      '    #    #    ',
      '              ',
      '    #    #    ',
      '## #### #### #',
      '              ',
      '## #### #### #',
      '    #    #    ',
      '    #    #    ',
      '              ',
      '    #    #    ',
    ]),
    false,
  );
  const layout = new Rooms(w);
  assert.ok(layout.groups.length >= 4);
  assert.ok(verify(layout, samples(w, 6), 5).moves > 1600);
});
