import test from 'node:test';
import assert from 'node:assert/strict';
import { projectedCost } from '../src/gsa/projection-cost.ts';
import { proofTable } from '../src/gsa/deadlock-proofs.ts';
import { board } from '../src/games/pico/board.ts';
import { transportGraph } from '../src/gsa/push-portfolio.ts';
import { zoneProofs } from '../src/gsa/transport-zones.ts';

test('Only a complete projected path has a numerical cost', () => {
  const arcs = [[1, 2], [0, 3], [4], [4], []];
  const cost = (end, n) =>
    projectedCost(
      0,
      String,
      (x) => x === end,
      (x) => arcs[x],
      n,
    );
  assert.equal(cost(4, 5), 2);
  assert.equal(cost(4, 2), undefined);
  assert.equal(cost(5, 8), undefined);
});
test('Penalty messages are bounded and cannot certify a closed set', () => {
  const send = proofTable('write'),
    read = proofTable('read');
  send.advise('k', 700);
  const update = send.flush();
  assert.equal(update.proofs.length, 0);
  read.receive([], update.hints.concat([{ key: 'bad', extra: Infinity }]));
  assert.equal(read.penalty('k'), 255);
  assert.equal(read.penalty('bad'), undefined);
  assert.equal(read.known('cluster', 'k'), false);
  read.advise('k', 4);
  assert.equal(read.flush().hints, undefined);
});
test('A cluster needing a more distant goal can share a positive penalty without a deadlock', () => {
  const b = board('#########\n# .     #\n# $$  . #\n# @     #\n#########');
  const graph = transportGraph(b);
  const send = proofTable('write'),
    read = proofTable('read');
  const checks = (table) => zoneProofs(b, b.start, b.floor, graph.reach, graph.edges, undefined, table);
  const estimate = (p) => (p === b.start.boxes[0] ? 1 : 2);
  const producer = checks(send);
  assert.equal(producer.penalty(b.start, 1024, estimate), 1);
  assert.equal(producer.cluster(b.start, 1024), false);
  const update = send.flush();
  assert.equal(update.proofs.length, 0);
  read.receive([], update.hints);
  assert.equal(checks(read).penalty(b.start, 1, estimate), 1);
  assert.equal(checks(undefined).penalty(b.start, 1, estimate), 0);
});
