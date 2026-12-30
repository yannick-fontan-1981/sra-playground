import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGrid, readCollection } from '../src/gsa/transport/collection.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { exactDistances } from '../src/gsa/transport/distances.ts';
import { MotionAudit } from '../src/gsa/transport/motion-audit.ts';
import { checkGridWitness } from '../src/gsa/transport/witness-check.ts';
import { Routes, replaced } from '../src/gsa/transport/routes.ts';
import { boards } from '../src/games/pico/levels.ts';

function checkOracle(problem) {
  const w = new World(problem, false),
    routes = new Routes(w);
  const active = new MotionAudit(problem).alive();
  const d = exactDistances(w, w.goals, true);
  for (const p of w.cells) assert.equal(active.has(p), d[p] >= 0, 'living site ' + p);
  const all = new Int32Array(w.size);
  for (const [i, from] of w.start.boxes.entries()) {
    const oracle = new MotionAudit(
      problem,
      w.start.boxes.filter((p) => p !== from),
    );
    for (const inverse of [false, true])
      for (const mask of [all, d]) {
        const expected = oracle.endpoints(from, w.start.player, inverse, (p) => mask[p] >= 0),
          actual = new Map();
        for (const end of routes.enumerate(w.start, from, inverse, mask)) {
          const anchors = actual.get(end.to) ?? new Set();
          assert.ok(!anchors.has(end.anchor));
          anchors.add(end.anchor);
          actual.set(end.to, anchors);
          const child = { boxes: replaced(w.start.boxes, i, end.to), player: end.player };
          const back = inverse ? child : w.start;
          const target = inverse ? w.start : child;
          assert.equal(w.key(w.follow(back, end.via)), w.key(target));
        }
        assert.deepEqual(actual, expected);
      }
  }
}
test('Physical one-step transitions reproduce both macro directions and dead sites on the full collection', () => {
  for (const rows of boards) checkOracle(readGrid(rows.split('\n')));
});
test('A cyclic graph checks single-load edges without relying on directions, coordinates or history', () => {
  const graph = {
    edges: Array.from({ length: 9 }, (_, i) => [(i + 1) % 9, (i + 8) % 9]),
    opposite: [1, 0],
    start: { boxes: [2, 5], player: 0 },
    goals: [3, 4],
  };
  checkOracle(graph);
  const edge = (boxes, player, inverse = false) =>
    MotionAudit.edge(graph, graph.start, { boxes, player }, inverse);
  assert.deepEqual(edge([2, 5], 6), { from: -1, to: -1, multi: false, ok: true, checked: false });
  assert.equal(edge([3, 4], 2).multi, true);
  assert.equal(edge([4, 5], 2).ok, true);
  assert.equal(edge([3, 5], 4).ok, false);
  assert.equal(edge([4, 5], 2, true).ok, false);
  assert.equal(edge([1, 5], 0, true).ok, true);
});
test('Reversible two-site transfers can enter the cell the operator is vacating', () => {
  const p = {
    edges: [
      [1, 1],
      [0, 0],
    ],
    opposite: [1, 0],
    start: { boxes: [1], player: 0 },
    goals: [0],
  };
  const w = new World(p);
  const final = replay(p, [1]);
  assert.ok(final.solved);
  assert.equal([...w.steps(final.state, true)].length, 2);
  checkOracle(p);
});
test('The independent row verifier rejects malformed pushes and accepts circular and joined witnesses', () => {
  const grid = ['#######', '#     #', '#@$.  #', '#     #', '#######'];
  assert.equal(checkGridWitness(grid, 'RRurrdL'), undefined);
  assert.equal(checkGridWitness(grid, 'rR'), 'move 0: walk into a box (should be a push)');
  assert.equal(checkGridWitness(grid, 'R?'), "move 1: invalid character '?'");
  assert.equal(checkGridWitness(grid, 'R\n'), "move 1: invalid character '\\n'");
  assert.equal(checkGridWitness(grid, 'RRL'), 'move 2: push with no box');
  assert.equal(checkGridWitness(grid, 'RRRR'), 'move 3: box blocked');
  assert.equal(checkGridWitness(grid, 'Rll'), 'move 2: walks into wall');
  assert.equal(checkGridWitness(grid, 'RR'), 'box at (4,2) not on a goal');
  const solved = ['######', '#    #', '#@*  #', '######'];
  assert.equal(checkGridWitness(solved, ''), 'solution has no push');
  assert.equal(checkGridWitness(solved, '', false), undefined);
  assert.equal(checkGridWitness(solved, 'RurrdL'), undefined);
  assert.equal(checkGridWitness(['@.@@$'], 'R'), 'board has 3 players');
  assert.equal(checkGridWitness(['@.$$'], 'R'), 'board has 2 boxes and 1 goals');
});
test('Standalone verification supports ragged collections, alternate floor and one-based selection', () => {
  const folder = mkdtempSync(join(tmpdir(), 'sra-grid-'));
  try {
    const file = join(folder, 'collection.xsb');
    const content = 'Header\r\n######\r\r\n#@$.#\r\n------\n####\n----\nNext\n#######\n#@_$ .#\n#######';
    writeFileSync(file, content);
    assert.equal(readCollection(content)[0].length, 4);
    for (const [index, path, out] of [
      [1, 'R', 'OK'],
      [2, 'rRR', 'OK'],
      [2, 'R', 'FAIL: move 0: push with no box'],
      [0, 'R', 'FAIL: level index out of range'],
    ]) {
      const run = spawnSync(process.execPath, ['scripts/verify-transport.mjs', file, String(index)], {
        input: path + '\n',
        encoding: 'utf8',
      });
      assert.equal(run.status, 0, run.stderr);
      assert.equal(run.stdout.trim(), out);
    }
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
