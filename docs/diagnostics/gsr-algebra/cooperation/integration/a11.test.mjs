import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Autonomous } from '../../../../../src/gsa/autonomous.ts';
import { TwinModel } from '../../../../../src/gsa/twins.ts';
import { consistent } from '../../../../../src/gsa/permutations.ts';
import { contingency } from '../../../../../src/gsa/contingency.ts';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../../src/logos-engine/v6-native-observer.ts';
import { advance } from '../../../../../src/sic/conditional-choice.ts';

async function board(rows, rev) {
  const refs = [1, 2, 3, 4].map((i) => 'ACTION' + i);
  const o = await measureNativeObservation(
    {
      frame_rows: rows,
      frame_hash: await publicFrameHash(rows),
      level: 1,
      levels_completed: 0,
      state: 'NOT_FINISHED',
      available_action_refs: refs,
    },
    rev,
    'isolated',
  );
  return { o, rows, left: 24 - rev, inputs: refs.map((action_ref) => ({ action_ref, data: {} })) };
}
function square(rows, x, y, n, c) {
  for (let j = 0; j < n; j++) rows[y + j].fill(c, x, x + n);
}
for (const [n, ink, ground, x, y, vertical, buttons] of [
  [2, 3, 0, 12, 10, false, [1, -1, 2, -2]],
  [3, 5, 2, 16, 6, true, [2, -2, -1, 1]],
  [4, 7, 1, 8, 12, false, [-2, -1, 1, 2]],
]) {
  test('learn and recheck coupled displacement ' + buttons, async () => {
    const agent = new Autonomous();
    let a = 0,
      b = 8,
      t = 0,
      u = 0;
    async function frame() {
      const rows = Array.from({ length: 64 }, () => Array(64).fill(ground));
      for (const z of [a, b])
        square(rows, x + (vertical ? u * n : z * n), y + (vertical ? z * n : u * n), n, ink);
      // Changes the surrounding outline and distractor shape.
      for (let i = 0; i < n; i++) rows[55 + i].fill(ink + 1, 50, 51 + i);
      return board(rows, ++t);
    }
    let now = await frame();
    for (let i = 0; i < 6; i++) {
      const vote = await agent.decide(now);
      assert.equal(vote.source, now.o.observation_ref);
      assert.equal(vote.strategy, i < 4 ? 'coupling-probe' : 'rendezvous');
      await assert.rejects(agent.decide(now), /Missing public return/);
      const axis = buttons[+vote.command.slice(6) - 1];
      if (i >= 4) assert.equal(axis, 1);
      if (Math.abs(axis) === 1) {
        a += axis;
        b -= axis;
      } else u += axis / 2;
      now = await frame();
      const result = await agent.feedback(now);
      if (i >= 4) assert.equal(result, 'confirmed');
    }
    const vote = await agent.decide(now);
    assert.equal(vote.strategy, 'rendezvous');
    const still = await frame();
    assert.equal(await agent.feedback(still), 'refuted');
    assert.notEqual((await agent.decide(still))?.strategy, 'rendezvous');
  });
}
test('two indistinguishable pairs do not establish a motion law', async () => {
  const rows = Array.from({ length: 64 }, () => Array(64).fill(0));
  for (const x of [5, 15]) for (const y of [7, 32]) square(rows, x, y, 2, y === 7 ? 4 : 5);
  assert.equal(new TwinModel().predict(await board(rows, 1)), undefined);
});
test('only distinguishable observations can split the remaining plan', () => {
  const scene = {
    values: [0, 0],
    capacity: [1, 1],
    energy: 2,
    offers: [
      [[0], [1]],
      [[0], [0]],
      [[1], [1]],
    ].map((effects) => ({ effects })),
  };
  const split = contingency(scene, [0, 1], 2);
  assert.deepEqual([split.index, split.wins, split.worst, split.branches], [0, 2, 2, 2]);
  for (const m of [0, 1]) {
    const values = advance(scene, scene.values, 0, m);
    const rest = { ...scene, values, energy: 1, offers: scene.offers.slice(1) };
    const next = contingency(rest, [m], 1);
    assert.deepEqual(advance(rest, values, next.index, m), scene.capacity);
  }
  assert.equal(contingency(scene, [0, 1], 1).wins, 0);
});
test('a common observation cannot support two incompatible last moves', () => {
  const scene = {
    values: [0],
    capacity: [1],
    energy: 2,
    offers: [{ effects: [[], []] }, { effects: [[0], []] }, { effects: [[], [0]] }],
  };
  assert.equal(contingency(scene, [0, 1], 1).wins, 1);
  assert.equal(contingency(scene, [0, 1], 2).wins, 2);
});
test('distinguish two candidate cycles and drop a contradicted one', () => {
  const both = [
    [0, 1, 2],
    [1, 0, 2],
  ];
  const kept = consistent(both, [1, 1, 0], [1, 1, 0]);
  assert.equal(kept.length, 2);
  const one = consistent(kept, [2, 1, 0], [1, 2, 0]);
  assert.deepEqual(one, [both[1]]);
  assert.equal(consistent(one, [2, 1, 0], [2, 1, 0]).length, 0);
});

// Oracle for horizon two. It enumerates attainable win sets, keeping a single
// continuation per observation, independent of the dynamic program's ranking.
test('all two-control binary scenarios agree with exhaustive policy enumeration', () => {
  const choices = [[], [0], [1], [0, 1]];
  for (const a of choices)
    for (const b of choices)
      for (const c of choices)
        for (const d of choices) {
          const effects = [
            [a, b],
            [c, d],
          ];
          for (let input = 0; input < 3; input++) {
            const bits = (v) => v.reduce((mask, i) => mask | (1 << i), 0);
            const scene = {
              values: [input & 1, input >> 1],
              capacity: [1, 1],
              energy: 2,
              offers: effects.map((effects) => ({ effects })),
            };
            for (const horizon of [1, 2]) {
              const scores = effects.map(
                (pair, i) =>
                  [0, 1].filter((m) => {
                    const observed = input ^ bits(pair[m]);
                    return observed === 3 || (horizon === 2 && (observed ^ bits(effects[1 - i][m])) === 3);
                  }).length,
              );
              const plan = contingency(scene, [0, 1], horizon);
              assert.equal(plan.wins, Math.max(...scores));
              if (plan.wins) assert.equal(scores[plan.index], plan.wins);
              else assert.equal(plan.index, -1);
            }
          }
        }
});
test('at a blocked probe the arbiter backs off instead of reporting a confirmed translation', async () => {
  const agent = new Autonomous();
  const rows = Array.from({ length: 64 }, () => Array(64).fill(0));
  for (const x of [5, 35]) square(rows, x, 7, 3, 5);
  const a = await board(rows, 1),
    b = await board(rows, 2);
  assert.equal((await agent.decide(a)).strategy, 'coupling-probe');
  assert.equal(await agent.feedback(b), 'still');
  const next = await agent.decide(b);
  assert.notEqual(next?.strategy, 'rendezvous');
  assert.notEqual(next?.strategy, 'coupling-probe');
});
