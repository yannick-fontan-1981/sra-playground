import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finish } from '../src/gsa/search-coordinator.ts';
import { boards } from '../src/games/pico/levels.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { assignment } from '../src/gsa/transport/distances.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { full } from '../src/gsa/transport/full.ts';
import { Geometry, Locks } from '../src/gsa/transport/geometry.ts';
import { inward } from '../src/gsa/transport/packing.ts';
import { PackedRegion } from '../src/gsa/transport/packed-region.ts';
import { Subsets } from '../src/gsa/transport/subsets.ts';
import { proofTable } from '../src/gsa/deadlock-proofs.ts';

test('Full queue and cluster costs agree with the independent 8664be2 run', () => {
  const w = new World(readGrid(boards[0].split('\n')));
  const result = finish(full(w, resolveOptions({ strategy: 'full', nodes: 48000, mem: 256 })));
  assert.equal(result.end, 'solved');
  assert.deepEqual(
    [result.stats.nodes, result.stats.stored, result.stats.extra.penalized],
    [19369, 21961, 5374],
  );
  assert.deepEqual([result.route.commands.length, result.route.actions.length], [297, 83]);
  assert.equal(replay(w.problem, result.route.commands).solved, true);
});

test('Bit regions equal graph traversal including the 32nd and 64th bits', () => {
  for (const n of [2, 31, 32, 33, 63, 64]) {
    const p = {
      edges: Array.from({ length: n }, (_, i) => [i > 0 ? i - 1 : -1, i + 1 < n ? i + 1 : -1]),
      opposite: [1, 0],
      start: { boxes: [], player: 0 },
      goals: [],
    };
    const w = new World(p, false),
      bits = new PackedRegion(w);
    for (let i = 0; i < n; i++) {
      const boxes = w.cells.filter((j) => j !== i && (j + i) % 7 === 0);
      const walk = w.walk({ boxes, player: i });
      const low = boxes.reduce((m, b) => m | bits.bitLo[b], 0),
        high = boxes.reduce((m, b) => m | bits.bitHi[b], 0);
      assert.equal(bits.flood(i, low, high), walk.anchor);
      for (const p of w.cells) assert.equal(bits.has(p), walk.has(p));
    }
  }
});

test('A capped projection stays unknown. A closed projection transfers after a local replay', () => {
  const w = new World(readGrid(['########', '#@  $ .#', '########']), false);
  const g = new Geometry(w),
    d = assignment(w, w.goals, true).nearest;
  const table = proofTable('exchange'),
    a = new Subsets(g, d, table);
  assert.deepEqual(a.search(w.start.boxes, w.start.player, 0), { dead: false, cost: 0 });
  assert.equal(table.flush().proofs.length, 0);
  assert.equal(a.search(w.start.boxes, w.start.player).cost, 2);
  const stuck = w.cells[0],
    at = w.cells[2];
  assert.equal(a.search([stuck], at).dead, true);
  const first = table.flush();
  assert.equal(first.proofs.length, 1);
  const b = proofTable('exchange');
  b.receive(first.proofs);
  assert.equal(new Subsets(g, d, b).search([stuck], at).dead, true);
  assert.equal(b.flush().accepted, 1);
  const f = proofTable('exchange');
  f.receive([{ rule: 'items/1', states: [w.key(w.start)] }]);
  assert.equal(new Subsets(g, d, f).search(w.start.boxes, w.start.player).cost, 2);
  assert.equal(f.flush().rejected, 1);
});

test('The only inward barrier remains actionable and a fixed off-target load is rejected', () => {
  const w = new World(readGrid(['########', '#@  $ .#', '########']), false);
  const occ = w.mask(w.start.boxes);
  const d = assignment(w, w.goals, true).nearest;
  assert.deepEqual(
    inward(w, occ, w.walk(w.start), (p) => d[p] >= 0),
    w.start.boxes,
  );
  const locks = new Locks(new Geometry(w), d);
  assert.equal(locks.dead(occ, w.start.boxes[0]), false);
  assert.equal(locks.dead(w.mask([w.cells[0]]), w.cells[0]), true);
});
