import test from 'node:test';
import assert from 'node:assert/strict';
import { supplyDeficit, supplySearch } from '../src/gsa/supply-search.ts';
import { supplyTrial, supplyModel } from '../src/gsa/supply-transport.ts';
import { finish } from '../src/gsa/search-coordinator.ts';
import { board } from '../src/games/pico/board.ts';
import { transportGraph } from '../src/gsa/push-portfolio.ts';

const lease = () => ({ bytes: 16 * 1024 * 1024, mail: [] });
test('Supply can reassign a flexible provider and count several unmatched requirements', () => {
  assert.equal(supplyDeficit([['a', 'b'], ['a'], ['c']]), 0);
  assert.equal(supplyDeficit([['a'], ['a'], [], ['b']]), 2);
});
test('A deficient branch can recover after releasing a previously committed provider', () => {
  const visited = [];
  const model = {
    key: String,
    roots: () => ['ready'],
    rank: () => ({ score: 0, remaining: 1 }),
    deficit: (s) => (s === 'ready' ? 2 : 0),
    moves: (s) => {
      visited.push(s);
      return s === 'ready'
        ? [{ state: 'released', actions: ['commit'] }]
        : [{ state: 'raw', actions: ['prepare'] }];
    },
    placements: (s) => {
      assert.notEqual(s, 'ready');
      return [];
    },
  };
  const result = finish(supplySearch(model, 'raw', 4, lease(), { inherit: true }));
  assert.deepEqual(result.actions, ['prepare', 'commit']);
  assert.deepEqual(visited, ['ready', 'released']);
  assert.equal(finish(supplySearch(model, 'raw', 1, lease())).status, 'budget');
  assert.equal(finish(supplySearch(model, 'raw', 10, { bytes: 1, mail: [] })).status, 'budget');
});
test('One-dimensional supply distinguishes the side of the operator', () => {
  const b = board('##########\n#@ $   . #\n##########');
  const model = supplyModel(b, b.start);
  const [goal] = b.goals;
  const correct = { boxes: b.goals, player: goal - 1 };
  assert.equal(model.deficit(correct), 0);
  assert.equal(model.deficit({ ...correct, player: goal + 1 }), 1);
  const placement = [...model.placements(correct)][0];
  assert.equal(placement.actions.length, 4);
  assert.equal(model.key(placement.state), model.key(b.start));
});
test('Inverse operations retain their forward order for every supply switch', () => {
  const b = board('############\n#@ $     . #\n# ##########\n#  $     . #\n############');
  const graph = transportGraph(b);
  for (const options of [{}, { macros: false }, { weight: 0 }, { inherit: true }]) {
    const result = finish(supplyTrial(b, options)(b.start, undefined, 2000, lease()));
    assert.equal(result.status, 'solved');
    let s = b.start;
    for (const p of result.actions)
      s = [...graph.edges(s, false)].find(([a]) => a.from === p.from && a.delta === p.delta)[1];
    assert.ok(b.solved(s));
  }
});
