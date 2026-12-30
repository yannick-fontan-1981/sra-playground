import test from 'node:test';
import assert from 'node:assert/strict';
import { proofTable } from '../src/gsa/deadlock-proofs.ts';
import { World } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { reframe } from '../src/gsa/transport/rank.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { assignment } from '../src/gsa/transport/distances.ts';
import { Subsets } from '../src/gsa/transport/subsets.ts';
import { Geometry } from '../src/gsa/transport/geometry.ts';
import { subject, Sharing } from '../src/gsa/transport/sharing.ts';

const cfg = resolveOptions();
const w = new World(readGrid(['########', '#@  $ .#', '########']), false);
const goal = reframe(w, w.start.boxes, w.start.player, [1]);
function check(book, world = w) {
  return new Subsets(new Geometry(world), assignment(world, world.goals, true).nearest, book);
}
test('A received deadlock is proved under the local rules and never crosses a change of goals', () => {
  const a = proofTable('exchange'),
    b = proofTable('exchange');
  const relay = new Sharing(w, cfg);
  relay.enter(0, 'macro', w);
  relay.enter(1, 'fa2', w);
  relay.enter(2, 'novelty', goal);
  const stuck = [0];
  assert.ok(check(a).search(stuck, 2).dead);
  relay.deliver(0, { exchange: a.flush() }, []);
  assert.equal(relay.take(2).proofs.length, 0);
  const news = structuredClone(relay.take(1));
  assert.equal(news.proofs.length, 1);
  b.receive(news.proofs);
  assert.ok(check(b).search(stuck, 2).dead);
  relay.deliver(1, { exchange: b.flush() }, []);
  assert.equal(relay.stats.accepted, 1);
  assert.equal(relay.stats.hits, 1);
  assert.ok(!subject(b, 'new goal').known('items/1', news.proofs[0].states[0]));
  const weaker = proofTable('exchange');
  weaker.receive([{ rule: 'items/1', states: [w.key(w.start)] }]);
  assert.equal(check(weaker).search(w.start.boxes, w.start.player).cost, 2);
  assert.equal(weaker.flush().rejected, 1);
});
test('Corral mode applies independently of cluster sharing and penalty hints', () => {
  for (const mode of ['private', 'read', 'share']) {
    const relay = new Sharing(w, { ...cfg, 'fa2-dz': mode });
    relay.enter(1, 'fa2', w);
    relay.enter(2, 'macro', w);
    for (const [a, b] of [
      [1, 2],
      [2, 1],
    ]) {
      const t = proofTable('exchange');
      t.publish('zone/0,1', new Set(['0/3']));
      t.publish('items/1', new Set(['1/2']));
      t.advise('1/2', 7);
      relay.deliver(a, { exchange: t.flush() }, []);
      const { proofs, hints } = relay.take(b);
      assert.equal(
        proofs.some((p) => p.rule.startsWith('zone/')),
        mode === 'share' || (a === 2 && mode === 'read'),
      );
      assert.equal(
        proofs.some((p) => p.rule.startsWith('items/')),
        true,
      );
      assert.deepEqual(hints, [{ key: '1/2', extra: 7 }]);
    }
  }
});
test('Only validated live inverse targets wake a waiting forward search', () => {
  const bus = new Sharing(w, cfg);
  bus.enter(11, 'toward', w);
  bus.enter(22, 'pull', w);
  bus.enter(33, 'reverse', w);
  const post = {
    reverse: true,
    key: w.key(w.start),
    actions: [
      { from: 3, dir: 3 },
      { from: 4, dir: 3 },
    ],
  };
  bus.deliver(33, {}, [post]);
  bus.deliver(22, {}, [{ ...post, actions: [] }]);
  assert.equal(bus.ready(11), false);
  assert.equal(bus.stats.invalid, 1);
  bus.deliver(22, {}, [post, post]);
  assert.equal(bus.ready(11), true);
  assert.deepEqual(bus.take(11).mail, [post]);
  assert.equal(bus.ready(11), false);
});
