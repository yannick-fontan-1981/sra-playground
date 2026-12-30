import test from 'node:test';
import assert from 'node:assert/strict';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { World } from '../src/gsa/transport/world.ts';
import { finish } from '../src/gsa/search-coordinator.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { macroLane } from '../src/gsa/transport/macro.ts';
import { refuteOne, refuteBest, BestDump, snapshot } from '../src/gsa/transport/refute.ts';
import { drawResidual, hasSuppliers, shortage } from '../src/gsa/transport/residual.ts';
import { DeadZones } from '../src/gsa/transport/zones.ts';
import { Geometry, Locks } from '../src/gsa/transport/geometry.ts';
import { relaxedDistances } from '../src/gsa/transport/distances.ts';

const cfg = resolveOptions({
  strategy: 'macro',
  nodes: 400,
  mem: 64,
  'refute-best': 3,
  'refute-cap': 100,
  'best-dump': 'proofs',
});
const row = (text) => new World(readGrid(['#'.repeat(text.length), text, '#'.repeat(text.length)]), false);
test('Refutation distinguishes an immovable load from an operator on the wrong side', () => {
  const fixed = row('#@ .  $#');
  assert.equal(finish(refuteOne(fixed, cfg)).verdict, 'frozen');
  const wrong = row('#@ . $   #');
  const r = finish(refuteOne(wrong, cfg));
  assert.equal(r.verdict, 'hall');
  assert.deepEqual(r.starved, [1, wrong.labels[wrong.goals[0]]]);
  assert.ok(hasSuppliers(wrong, wrong.start.boxes, wrong.goals, []));
  assert.equal(shortage(wrong, wrong.start).def, 1);
  const good = finish(refuteOne(row('#@ $ . #'), cfg));
  assert.equal(good.verdict, '');
  assert.equal(good.nodes, 1);
});
test('Residual projections keep the physical end of the prefix and fixed destinations', () => {
  const w = new World(readGrid(['#########', '#*      #', '# @$ .  #', '#       #', '#########']), false);
  const m = { from: w.start.boxes[1], dir: 3 };
  const s = snapshot(w, cfg, [m]);
  assert.equal(s.state.player, m.from);
  assert.equal(s.sub.start.player, m.from);
  assert.equal(s.sub.goals.length, 1);
  assert.deepEqual(s.fixed, [w.goals[0]]);
  assert.equal(drawResidual(w, s.state, s.fixed).split('\n')[1], '##      #');
  assert.ok(s.live);
  assert.equal(snapshot(w, cfg, [m, m]), undefined);
});
test('Best-node audit is scoped to a single lane and keeps the path to its residual', () => {
  const w = row('#@ $ . #');
  const output = new Map();
  const dump = new BestDump((file, data) => output.set(file, data));
  dump.count = 99999;
  let tree;
  const result = finish(
    macroLane(w, cfg, {
      onTree(t) {
        tree = t;
      },
      onStep(t, n) {
        dump.note(t, n, 2);
      },
    }),
  );
  assert.equal(result.end, 'solved');
  assert.deepEqual(
    [...output.keys()],
    ['proofs/macro-100000.xsb', 'proofs/macro-100000.path', 'proofs/macro-100000.info'],
  );
  assert.match(output.get('proofs/macro-100000.info'), /live true prefix 0 best_at 99999/);
  const report = finish(refuteBest(tree));
  assert.ok(report.at_max > 0);
  assert.equal(report.refuted_at_max, 0);
  assert.equal(report.rows[0].packed, report.max_packed);
});
test('A freeze witness tests only the first blocking neighbour on each axis', () => {
  const w = new World(
    readGrid(['########', '#      #', '#  *   #', '#  *  .#', '#  $ @ #', '########']),
    false,
  );
  const [a, b, c] = w.start.boxes;
  const g = new Geometry(w),
    d = relaxedDistances(w, w.goals, true);
  const locks = new Locks(g, d);
  const walls = w.mask(w.start.boxes.flatMap((p) => [w.next(p, 2), w.next(p, 3)]));
  const occupied = w.mask(w.start.boxes);
  assert.equal(locks.frozen(occupied, b, walls), true);
  assert.equal(locks.dead(occupied, b, walls), false);
  assert.equal(locks.dead(occupied, c, walls), true);
  assert.notEqual(a, b);
  const z = new DeadZones(g, d, cfg);
  assert.equal(typeof z.dead(w.start), 'boolean');
});
