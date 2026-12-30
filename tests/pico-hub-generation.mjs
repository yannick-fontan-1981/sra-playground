import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boards } from '../src/games/pico/levels.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { World } from '../src/gsa/transport/world.ts';
import { HubGenerator } from '../src/gsa/transport/hub-generator.ts';
import { HubPool, ledger } from '../src/gsa/transport/hub-pool.ts';
import { SourceCoverage } from '../src/gsa/transport/hub-reach.ts';

const world = (i) => new World(readGrid(boards[i - 1].split('\n')));
function generate(w, n, options = {}) {
  const g = new HubGenerator(w, resolveOptions({ strategy: 'hub-gen', ...options }));
  while (g.pending && g.expanded < n) g.step();
  const p = new HubPool(g);
  p.harvest();
  return p;
}
test('Generated intermediate targets have the reference priority, variety and reversible tails', () => {
  const w = world(1);
  const pool = generate(w, 1024);
  const s = pool.inspect();
  assert.deepEqual(
    [s.gen_nodes, s.gen_dupes, s.gen_best.id, s.scanned, s.eligible, s.pool],
    [1458, 1567, 663, 1314, 1000, 64],
  );
  assert.deepEqual(s.tier_seen, [737, 335, 0, 242, 0]);
  assert.deepEqual(
    s.hubs.map((x) => x.id),
    [1220, 640, 635, 1448, 663],
  );
  assert.equal(new Set(pool.pool.map((c) => c.signature)).size, 64);
  for (const c of pool.pool) {
    const { state, actions } = pool.gen.endpoint(c.id);
    assert.ok(w.solved(w.follow(state, actions).boxes));
  }
  const first = pool.nominate(),
    second = pool.nominate();
  assert.ok(!first.pocket && second.pocket);
  assert.ok(!pool.gen.similar(first.id, second.id));
  pool.drop(first, 0.5);
  assert.deepEqual(pool.ledger.get(first.signature), { tries: 1, best: 0.5 });
});
test('A restricted source set keeps its last reachable slot and can receive a surplus load', () => {
  const w = world(1);
  const r = new SourceCoverage(w);
  assert.deepEqual(r.demand, [5]);
  const inside = w.cells.find((c) => r.classes[0][c]),
    outside = w.cells.find((c) => r.maps.nearest[c] >= 0 && !r.classes[0][c]);
  assert.equal(r.allows(Int32Array.of(5), inside, outside), false);
  assert.equal(r.allows(Int32Array.of(6), inside, outside), true);
  assert.equal(r.allows(Int32Array.of(5), outside, inside), true);
});
test('Limit closed areas or prefer mobility without conflating either with a deadlock', () => {
  const w = world(1);
  const ordinary = generate(w, 750, { 'hub-gen-pockets': 1 });
  const mobile = generate(w, 750, { 'hub-gen-key': 'mf' });
  assert.equal(ordinary.scanned, 16);
  assert.ok(ordinary.pool.every((c) => !c.pocket));
  assert.equal(mobile.gen.best, 710);
  assert.equal(mobile.scanned, 951);
});
test('Independent ledgers cannot mix trials from unrelated problems', () => {
  const a = ledger(),
    b = ledger();
  a.mark('same', 0.75);
  a.mark('same', 0.5);
  assert.deepEqual(a.get('same'), { tries: 2, best: 0.75 });
  assert.equal(b.get('same'), undefined);
});
