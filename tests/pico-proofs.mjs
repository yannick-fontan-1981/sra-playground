import test from 'node:test';
import assert from 'node:assert/strict';
import { proofTable, batchSize } from '../src/gsa/deadlock-proofs.ts';
import { probeProjection } from '../src/gsa/projection.ts';
import { coordinate, serveSearch } from '../src/gsa/search-coordinator.ts';
import { experimentalLanes } from '../src/gsa/parallel-transport.ts';
import { board } from '../src/games/pico/board.ts';
import { projectionRetries } from '../src/gsa/projection-retries.ts';
import { inverseBarriers } from '../src/gsa/inverse-barriers.ts';

const cycle = { a: ['b'], b: ['a'], done: [] };
const probe = (table, limit, graph = cycle, rule = 'delivery', start = 'a') =>
  probeProjection(
    start,
    String,
    (s) => s === 'done',
    (s) => graph[s],
    limit,
    { table, rule },
  );

test('An imported subproof can close a parent within one expansion but cannot leak a partial certificate', () => {
  const table = proofTable('exchange');
  table.receive([{ rule: 'delivery', states: ['a', 'b'] }]);
  assert.equal(probe(table, 1), 'blocked');
  assert.equal(probe(table, 1, { ...cycle, root: ['a', 'b'] }, 'delivery', 'root'), 'blocked');
  assert.equal(probe(table, 1, { ...cycle, root: ['a', 'done'] }, 'delivery', 'root'), 'unknown');
  assert.deepEqual(table.flush(), { proofs: [], accepted: 1, hits: 4, rejected: 0 });
});

test('Recurring uncertain queries receive larger probes without acquiring a verdict', () => {
  const retries = projectionRetries();
  retries.record('x', 12, 'unknown');
  const attempts = [];
  for (let i = 1; i <= 513; i++) {
    const n = retries.allowance('x', 12);
    if (n) attempts.push([i, n]);
  }
  assert.deepEqual(attempts, [
    [8, 48],
    [64, 192],
    [512, 768],
  ]);
  assert.equal(retries.allowance('x', 48), 48);
  retries.record('x', 12, 'open');
  assert.equal(retries.allowance('x', 12), 12);
});

test('Pull barriers keep fixed origins and require a stance to restore a missing one', () => {
  const b = board('#######\n#@$  .#\n#######');
  const [origin] = b.start.boxes;
  const model = inverseBarriers(b, [origin], b.floor);
  assert.equal(model.frozen(b.start), false);
  const trapped = board('######\n#+$$.#\n######');
  assert.ok(inverseBarriers(trapped, trapped.goals, trapped.floor).frozen(trapped.start));
  assert.equal(inverseBarriers(trapped, trapped.start.boxes, trapped.floor).frozen(trapped.start), false);
  assert.deepEqual(
    model.obligations({ boxes: [origin + 1], player: b.start.player }, new Map(), new Set()),
    new Set([origin]),
  );
});

test('A cutoff is neither a proof nor a permanent negative cache entry', () => {
  const from = proofTable('exchange');
  assert.equal(probe(from, 1), 'unknown');
  assert.equal(probe(from, 4, { ...cycle, b: ['done'] }), 'open');
  assert.deepEqual(from.flush().proofs, []);
  assert.equal(probe(from, 2), 'blocked');
  const peer = proofTable('read');
  peer.receive(from.flush().proofs);
  assert.equal(probe(peer, 1, cycle, 'return'), 'unknown');
  assert.equal(probe(peer, 1), 'blocked');
  assert.equal(probe(peer, 1, cycle, 'delivery', 'b'), 'blocked');
  assert.deepEqual(peer.flush(), { proofs: [], accepted: 1, hits: 2, rejected: 0 });
});
test('A foreign closure cannot hide a terminal or omit a legal exit', () => {
  for (const states of [
    ['a', 'b'],
    ['a', 'b', 'done'],
  ]) {
    const peer = proofTable('exchange');
    peer.receive([{ rule: 'delivery', states }]);
    assert.equal(probe(peer, 4, { ...cycle, b: ['done'] }), 'open');
    assert.equal(peer.flush().rejected, 1);
  }
  const table = proofTable('exchange');
  table.receive([{ rule: 'delivery', states: ['a', 'b', 'done'] }]);
  assert.equal(probe(table, 1), 'blocked');
  assert.equal(probe(table, 1, cycle, 'delivery', 'done'), 'open');
});
test('Bounded publications, write-only workers and malformed batches', () => {
  const writer = proofTable('write');
  for (let i = 0; i < 100; i++) writer.publish('t', new Set([String(i)]));
  assert.equal(writer.flush().proofs.length, batchSize);
  writer.receive([{ rule: 'delivery', states: ['a', 'b'] }]);
  assert.equal(probe(writer, 1), 'unknown');
  const peer = proofTable('read');
  peer.receive([null, { rule: 't', states: ['x'.repeat(4096)] }, { rule: 't', states: [] }]);
  assert.equal(peer.flush().rejected, 3);
});
test('The identity of the task includes the origin, goals, floor and movement rules', () => {
  const b = board('#######\n#@ $ .#\n#     #\n#######');
  const scope = (b, s = b.start) => experimentalLanes(b, s, 600)[0].proofScope;
  assert.notEqual(scope(b), scope({ ...b, goals: [b.goals[0] - 1] }));
  assert.notEqual(scope(b), scope(b, { ...b.start, player: b.start.player + 1 }));
  assert.notEqual(scope(b), scope({ ...b, floor: new Set([...b.floor, 99]) }));
  assert.notEqual(scope(b), scope({ ...b, directions: [-1, 1] }));
});
test('A producer can retire while the verifier continues with its proof, independent of path mail', async () => {
  for (const isolated of [false, true]) {
    const lanes = [
      { share: 1, job: 'producer', proofScope: 'one', proofMode: 'write' },
      { share: 1, job: 'consumer', proofScope: isolated ? 'other' : 'one', proofMode: 'read' },
    ];
    const { result, stats } = await coordinate({
      lanes,
      bytes: 1024,
      accept: (v) => v === 'blocked',
      worker() {
        const advance = serveSearch(function* (name, lease) {
          if (name === 'producer') {
            probe(lease.proofs, 2);
            return 'budget';
          }
          yield { expanded: 1, request: 10, stored: 10, witnesses: [] };
          return probe(lease.proofs, 1);
        });
        return {
          postMessage(message) {
            queueMicrotask(() =>
              this.onmessage({ data: structuredClone(advance(structuredClone(message))) }),
            );
          },
          terminate() {},
        };
      },
    });
    assert.equal(result, isolated ? undefined : 'blocked');
    assert.equal(stats.proofsAccepted, Number(!isolated));
    assert.equal(stats.proofsSent, Number(!isolated));
    assert.equal(stats.forwarded, 0);
  }
});
