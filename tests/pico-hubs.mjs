import test from 'node:test';
import assert from 'node:assert/strict';
import { generateHubs } from '../src/gsa/hub-generator.ts';
import { transportHubs } from '../src/gsa/hub-transport.ts';
import { finish } from '../src/gsa/search-coordinator.ts';
import { transportGraph } from '../src/gsa/push-portfolio.ts';
import { board } from '../src/games/pico/board.ts';
import { componentCuts } from '../src/gsa/component-cuts.ts';

test('A bridge between cycles leaves intermediate vertices outside every cycle', () => {
  const adjacency = [[1, 2], [0, 2], [0, 1, 3], [2, 4], [3, 5, 6], [4, 6], [4, 5], []];
  const { cyclic, count } = componentCuts(new Set(adjacency.keys()), (i) => adjacency[i]);
  assert.equal(count, 2);
  assert.deepEqual(cyclic, new Set([0, 1, 2, 4, 5, 6]));
});
test('A beam that drops a path cannot prove exhaustion', () => {
  const model = {
    key: String,
    roots: () => ['goal'],
    rank: (s) => ({ cost: 0, group: s, admit: true }),
    moves: (s) =>
      s === 'goal'
        ? [
            { state: 'trap', actions: ['exit'], estimate: 0 },
            { state: 'origin', actions: ['finish'], estimate: 1 },
          ]
        : [],
  };
  const run = (topK) => finish(generateHubs(model, 'origin', 10, { bytes: 10000, mail: [] }, { topK }));
  assert.equal(run(1).status, 'budget');
  assert.deepEqual(run(2).actions, ['finish']);
});
test('All published macro suffixes are replayable from the exact player component', () => {
  const b = board('##########\n#@  $  . #\n#        #\n##########');
  const graph = transportGraph(b);
  let count = 0;
  for (const macro of [1, 8]) {
    const it = transportHubs(b, { macro, period: 1, mobilityFirst: macro === 1, cycles: macro > 1 })(
      b.start,
      undefined,
      80,
      { bytes: 1024 * 1024, mail: [] },
    );
    let point = it.next();
    while (!point.done) {
      for (const w of point.value.witnesses) {
        const [boxes, player] = w.key.split('/');
        let s = { boxes: boxes.split(',').map(Number), player: Number(player) };
        assert.equal(graph.reach(s).anchor, s.player);
        for (const a of w.actions)
          s = [...graph.edges(s, false)].find(([p]) => p.from === a.from && p.delta === a.delta)[1];
        assert.ok(b.solved(s));
        count++;
      }
      point = it.next();
    }
    assert.ok(point.value.expanded <= 80);
  }
  assert.ok(count > 0);
});
