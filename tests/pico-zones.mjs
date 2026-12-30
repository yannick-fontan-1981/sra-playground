import test from 'node:test';
import { diagonalChain } from '../src/gsa/diagonal-chain.ts';
import { closeLeaves } from '../src/gsa/close-leaves.ts';
import { pushStep } from '../src/gsa/push-step.ts';
import assert from 'node:assert/strict';
import { board } from '../src/games/pico/board.ts';
import { distinctSlots, probeProjection } from '../src/gsa/projection.ts';
import { selectCorral, sideTable, zoneProofs } from '../src/gsa/transport-zones.ts';
import { transportGraph, pushSteps } from '../src/gsa/push-portfolio.ts';
import { finish } from '../src/gsa/search-coordinator.ts';
import { displacement, passages } from '../src/gsa/transport-landmarks.ts';

test('A pin can force a displacement without proving the whole puzzle dead', () => {
  const movable = board('#######\n#@    #\n#  $  #\n#    *#\n#   #.#\n#######');
  assert.equal(displacement(movable, movable.goals)(movable.start), 1);
  assert.equal(possible(movable), true);
});

test('A single-file passage distinguishes the operator between loads from an outside approach', () => {
  const b = board('#########\n#@ $ * .#\n#########');
  assert.equal(displacement(b, b.goals)(b.start), 1);
  const flow = passages(b, b.goals);
  assert.equal(flow.blocked(b.start), true);
  assert.equal(flow.blocked({ ...b.start, player: 13 }), false);
  assert.equal(flow.inefficient(b.start, 14, false, new Map()), false);
  const open = board('#########\n#@ $ * .#\n#       #\n#       #\n#########');
  assert.equal(passages(open, open.goals).blocked(open.start), false);
});

test('A capped projection is inconclusive even with a cycle', () => {
  const edges = { idle: ['ready'], ready: ['idle', 'accepted'], accepted: [] };
  const probe = (goal, limit) =>
    probeProjection(
      'idle',
      String,
      (x) => x === goal,
      (x) => edges[x],
      limit,
    );
  assert.equal(probe('accepted', 2), 'unknown');
  assert.equal(probe('accepted', 3), 'open');
  assert.equal(probe('cancelled', 3), 'blocked');
  assert.equal(distinctSlots([3, 1, 6]), true);
  assert.equal(distinctSlots([3, 3, 3, 12]), false);
});

test('A corridor separates operator sides in both directions', () => {
  const b = board('#######\n#@ $ .#\n#######');
  const { reach, edges } = transportGraph(b);
  const wrong = { player: 11, boxes: [10] };
  for (const t of [sideTable(b, b.goals), sideTable(b, b.start.boxes, b.start.player)]) {
    assert.ok(t.possible(b.start));
    assert.equal(t.possible(wrong), false);
  }
  const proofs = zoneProofs(b, b.start, b.floor, reach, edges);
  assert.equal(proofs.inverse(wrong, reach(wrong).parent, 1), false);
  assert.equal(proofs.inverse(wrong, reach(wrong).parent, 24), true);
  const end = { player: 11, boxes: [12] };
  assert.equal(proofs.inverse(end, reach(end).parent, 24), false);
  assert.deepEqual(finish(pushSteps(b, wrong, 100, 'features')), { status: 'exhausted', expanded: 0 });
});

function focus(b, mode) {
  const { reach, edges } = transportGraph(b);
  return selectCorral(b, b.start, b.floor, reach, edges, mode);
}
test('Frontier, union and expansion only restrict compulsory moves', () => {
  const independent = board('#########\n#@ $  . #\n# #######\n#  $  . #\n#########');
  assert.equal(focus(independent, 'off'), undefined);
  assert.equal(focus(independent, 'frontier').choices, 1);
  assert.equal(focus(independent, 'maximal').choices, 2);
  assert.equal(focus(board('########\n#@ *   #\n########'), 'grow'), undefined);
  const joint = board('#######\n## #. #\n## $# #\n# $  .#\n#$  # #\n# . @##\n#######');
  assert.equal(focus(joint, 'frontier'), undefined);
  assert.deepEqual(focus(joint, 'grow'), {
    area: new Set([16, 9, 22]),
    barrier: new Set([17, 23, 29]),
    choices: 3,
  });
});

test('A diagonally bounded pocket requires a proof before pruning', () => {
  const b = board('#######\n#   $ #\n#  .  #\n##@.  #\n##  $##\n#  .$ #\n#######');
  const { reach, edges } = transportGraph(b);
  const proofs = zoneProofs(b, b.start, b.floor, reach, edges);
  assert.equal(proofs.diagonal(b.start, 40, 0), false);
  assert.equal(proofs.diagonal(b.start, 40, 32), true);
  assert.equal(proofs.diagonal(b.start, b.start.player, 32), false);
});

test('Touching loads and linked pockets can fail despite a feasible one-load matching', () => {
  for (const [variant, text] of [
    ['cluster', '#######\n#@ # .#\n#     #\n#.$# .#\n# $$  #\n#     #\n#######'],
    ['linked', '#######\n#  # .#\n#  .#$#\n#  .$ #\n#   $ #\n#  #@##\n#######'],
  ]) {
    const b = board(text);
    const { reach, edges } = transportGraph(b);
    const proofs = zoneProofs(b, b.start, b.floor, reach, edges);
    assert.ok(sideTable(b, b.goals).possible(b.start));
    assert.equal(proofs[variant](b.start, 0), false);
    assert.equal(proofs[variant](b.start, 32), true);
    assert.equal(possible(b), false);
  }
});

// Primitive walks and pushes, without component keys, projections or macros.
function possible(b) {
  const seen = new Set(),
    queue = [b.start];
  for (const state of queue) {
    if (b.solved(state)) return true;
    for (let id = 1; id <= 4; id++) {
      const next = b.step(state, id);
      const key = [next.player, ...[...next.boxes].sort((a, b) => a - b)].join(',');
      if (!seen.has(key)) {
        seen.add(key);
        queue.push(next);
      }
    }
  }
  return false;
}

test('Projected forward and inverse searches agree with exhaustive play', (t) => {
  let seed = 309,
    satisfiable = 0,
    selected = 0;
  const pick = (n) => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8) % n;
  for (let i = 0; i < 600; i++) {
    const cells = Array.from({ length: 16 }, () => (pick(7) ? ' ' : '#'));
    const free = cells.flatMap((x, j) => (x === ' ' ? [j] : []));
    if (free.length < 7) {
      i--;
      continue;
    }
    for (const c of i % 2 ? '@$$..' : '@$$$...') cells[free.splice(pick(free.length), 1)[0]] = c;
    const text = [
      '######',
      ...cells
        .join('')
        .match(/.{4}/g)
        .map((s) => '#' + s + '#'),
      '######',
    ].join('\n');
    const b = board(text);
    if (![...b.start.boxes, ...b.goals].every((p) => b.floor.has(p))) {
      i--;
      continue;
    }
    if (i % 3 === 0) {
      // Generate witnesses too, including boxes that start on a target.
      const { edges } = transportGraph(b);
      b.start.boxes = [...b.goals];
      for (let j = 0; j < 6; j++) {
        const pulls = [...edges(b.start, true)];
        if (!pulls.length) break;
        b.start = pulls[pick(pulls.length)][1];
      }
      if (b.solved(b.start)) {
        i--;
        continue;
      }
    }
    const expected = possible(b);
    const trimmed = closeLeaves(b.floor, (p) => b.directions.map((d) => p + d), [
      b.start.player,
      ...b.start.boxes,
      ...b.goals,
    ]);
    if (trimmed.size !== b.floor.size)
      assert.equal(possible({ ...b, step: pushStep(trimmed, b.directions) }), expected, text);
    if (expected) assert.equal(diagonalChain(b)(b.start), false, text);
    if (expected) satisfiable++;
    const corral = ['frontier', 'grow', 'maximal'][Math.floor(i / 3) % 3];
    if (expected && focus(b, corral)) selected++;
    for (const policy of ['macro', 'reverse']) {
      const plan = finish(
        pushSteps(b, b.start, 5000, 'features', {
          policies: [policy],
          experiments: {
            corral,
            diagonal: true,
            lazyCluster: true,
            clusterCorners: true,
            pullBarrier: true,
            adaptiveProbes: true,
            corridorFlow: true,
            displacement: true,
            rootPullLimit: 16,
            freeStart: true,
            freeGoal: true,
            reverseNovelty: true,
            reverseTypesEvery: 4,
            reverseWalks: { after: 2, count: 2, length: 3 },
            pairNovelty: true,
            jumpNewCell: true,
            inefficient: true,
            linkedZones: true,
            pullZone: true,
            sideMatching: true,
            projectionLimit: 24,
          },
        }),
      );
      assert.equal(
        plan.status,
        expected ? 'solved' : 'exhausted',
        JSON.stringify({ i, text, start: b.start, policy, corral }),
      );
      if (expected) assert.ok(b.solved(plan.moves.reduce((s, id) => b.step(s, id), b.start)));
    }
  }
  t.diagnostic(JSON.stringify({ satisfiable, selected }));
  assert.ok(satisfiable >= 200 && selected > 0);
});

test('Empty leaves close recursively up to a protected location without changing the original graph', () => {
  const path = new Set([1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual([...closeLeaves(path, (n) => [n - 1, n + 1], [3, 5])], [3, 4, 5]);
  assert.equal(path.size, 7);
});

test('Capped diagonal chains allow a legal inward goal and both mirror orientations', () => {
  for (const flip of [false, true]) {
    for (const row of ['#@ $ #', '#@ $.#']) {
      const text = ['######', '######', row, '######', '######']
        .map((line) => (flip ? [...line].reverse().join('') : line))
        .join('\n');
      const b = board(row.includes('.') ? text : text.replace('@', '+'));
      assert.equal(diagonalChain(b)(b.start), !possible(b));
      assert.equal(possible(b), row.includes('.'));
    }
  }
});
