import test from 'node:test';
import assert from 'node:assert/strict';
import { proofTable } from '../src/gsa/deadlock-proofs.ts';
import { World } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { Geometry } from '../src/gsa/transport/geometry.ts';
import { Subsets } from '../src/gsa/transport/subsets.ts';
import { assignment } from '../src/gsa/transport/distances.ts';
import { RowReach } from '../src/gsa/transport/row-reach.ts';
import { RowProbe } from '../src/gsa/transport/packed-region.ts';

function exhaustive(w, dist, boxes, player, cap) {
  const root = { boxes, player };
  const todo = [[root, 0]],
    seen = new Set([w.key(root)]);
  for (const [state, steps] of todo) {
    if (seen.size > cap) return { dead: false, cost: 0 };
    for (const edge of w.steps(state)) {
      const next = edge.state;
      if (dist[next.boxes[edge.index]] < 0) continue;
      if (next.boxes.every((x) => w.goal[x])) return { dead: false, cost: steps + 1 };
      const k = w.key(next);
      if (!seen.has(k)) {
        seen.add(k);
        todo.push([{ player: next.player, boxes: next.boxes.sort((x, y) => x - y) }, steps + 1]);
      }
    }
  }
  return { dead: true, cost: 0, closed: seen.size <= 64 ? seen : undefined };
}
function lane(w, proof = proofTable('exchange')) {
  const d = assignment(w, w.goals, true).nearest;
  return { d, proof, probe: new Subsets(new Geometry(w), d, proof) };
}

test('Word rows and the scalar legal-state graph agree on costs, closures and inconclusive cutoffs', () => {
  let n = 113;
  const pick = (m) => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) % m;
  const outcomes = new Set();
  for (const width of [16, 33, 68]) {
    const full = ' '.repeat(width);
    const w = new World(
      readGrid([
        '#'.repeat(5) + full.slice(5),
        '@$$$' + full.slice(4),
        full.slice(0, -3) + '...',
        full,
        full,
      ]),
      false,
    );
    assert.ok(w.cells.length > 64);
    const { probe, proof, d } = lane(w);
    assert.ok(probe.arena instanceof RowProbe);
    for (let t = 0; t < 36; t++) {
      const pool = w.cells.slice();
      const take = () => pool.splice(pick(pool.length), 1)[0];
      const boxes =
        t === 0
          ? [width - 7, width - 6, width - 5]
          : Array.from({ length: 2 + (t % 2) }, take).sort((a, b) => a - b);
      const player = take();
      if (boxes.includes(player) || boxes.every((x) => w.goal[x])) continue;
      const cap = [0, 3, 18, 70, 200][t % 5];
      const result = probe.search(boxes, player, cap);
      assert.deepEqual(result, exhaustive(w, d, boxes, player, cap));
      outcomes.add(result.dead ? 'closed' : result.cost ? 'solved' : 'unknown');
      if (!result.dead) assert.deepEqual(proof.flush().proofs, []);
      else proof.flush();
    }
    const near = w.goals.slice(0, 2).map((x) => x + width);
    const operator = near[0] + width;
    const result = probe.search(near, operator, 200);
    assert.deepEqual(result, exhaustive(w, d, near, operator, 200));
    assert.equal(result.cost, 2);
    outcomes.add('solved');
  }
  assert.deepEqual([...outcomes].sort(), ['closed', 'solved', 'unknown']);
});
test('A closed multiword state is replayable by another worker, but a search cap cannot be sent as a proof', () => {
  const w = new World(readGrid(['@ $$' + ' '.repeat(64) + '..']), false);
  const { probe, proof } = lane(w);
  assert.deepEqual(probe.search([2, 3], 0, 0), { dead: false, cost: 0 });
  assert.equal(proof.flush().proofs.length, 0);
  const closure = probe.search([2, 3], 0, 200);
  assert.equal(closure.dead, true);
  const peer = lane(w);
  peer.proof.receive(structuredClone(proof.flush().proofs));
  assert.equal(peer.probe.search([2, 3], 1, 200).dead, true);
  assert.equal(peer.proof.flush().hits, 1);
  const rows = RowReach.create(w);
  assert.equal(rows.normalize(5, Int32Array.of(68, 2, 3, 4), undefined, 1, 2), 4);
});
